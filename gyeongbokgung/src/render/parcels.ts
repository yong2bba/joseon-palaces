import {edition} from '../edition'
import type {Groves} from './groves'
import * as THREE from 'three'
import {buildings,type Building} from '../plan'
import {buildParts} from './architecture'
import {finish} from './pixels'
import {Brush,carvingDistance,disposeGroup} from './brush'
import {casts,type Daylight} from './light'
import type {Level} from './roofs'

type Holder={group:THREE.Group,level:Level,age:number,ids:string[],bytes:number,reserved:boolean}
function localBytes(group:THREE.Group){
  // Template buffers are shared and stay alive across all cells.
  let n=0
  for(const mesh of group.children){
    if(mesh instanceof THREE.InstancedMesh){
       n+=mesh.instanceMatrix.array.byteLength
       for(const attr of ['iInk','iUv'])n+=mesh.geometry.getAttribute(attr).array.byteLength
    }else if(mesh instanceof THREE.Mesh){
       const shape=mesh.geometry as THREE.BufferGeometry
       for(const attr of Object.values(shape.attributes))n+=attr.array.byteLength
       n+=shape.index?.array.byteLength??0
    }
  }
  return n
}
type Parcel={
 key:string
 items:Building[]
 minX:number;maxX:number;minZ:number;maxZ:number
 versions:Map<number,Holder>
 pending:Map<Level,Job['steps']>
 active?:Holder
 hero:boolean
}
function collect(){
 const cells=new Map<string,Parcel>()
 for(const b of buildings){
   const [x,z]=b.center
   const hero=b.tier==='A'||b.form==='arch'
   const id=hero?b.id:[Math.floor((x+19.5)/39),Math.floor((z+19.5)/39),Math.max(b.width,b.depth)>55?'L':''].join('_')
   let cell=cells.get(id)
   if(!cell){
      cell={key:id,items:[],minX:Infinity,maxX:-Infinity,minZ:Infinity,maxZ:-Infinity,versions:new Map(),pending:new Map(),hero}
      cells.set(id,cell)
   }
   for(const [u,v] of b.footprint){
      cell.minX=Math.min(cell.minX,u);cell.minZ=Math.min(cell.minZ,v)
      cell.maxX=Math.max(cell.maxX,u);cell.maxZ=Math.max(cell.maxZ,v)
   }
   cell.items.push(b)
 }
 return [...cells.values()]
}
function dist(cell:Parcel,x:number,z:number){
 const dx=Math.max(0,cell.minX-x,x-cell.maxX),dz=Math.max(0,cell.minZ-z,z-cell.maxZ)
 return Math.sqrt(dx*dx+dz*dz)
}
// The render distance rules stay in one place. A reservation is never
// visible. It just makes the next level available before a boundary crossing.
export type Job={distance:number;steps:Generator<void,void>}
export class Preparation{
  private next=0
  constructor(private jobs:Job[],private completed?:()=>void){
    jobs.sort((a,b)=>a.distance-b.distance)
  }
  get done(){return this.next===this.jobs.length}
  get progress(){return this.done?1:this.next/this.jobs.length}
  spend(ms:number){
    if(this.done)return
    const until=performance.now()+ms
    do{
      if(this.jobs[this.next].steps.next().done)this.next++
    }while(!this.done&&performance.now()<until)
    if(this.done)this.completed?.()
  }
}

function detail(cell:Parcel,d:number,old?:Level):Level{
 const inner=cell.hero?78:30,outer=cell.hero?214:92
 return d<inner+(old===2?6:0)?2:d<outer+(old===1?9:0)?1:0
}

export class Palace {
  group=new THREE.Group()
  cells=collect()
  private tick=0
  private x=Infinity
  private z=Infinity
  private overview=false
  constructor(private light:Daylight){
    this.group.name=edition.name
  }
  private *generate(cell:Parcel,level:Level,reserved=true){
    if(cell.versions.has(level))return
    const g=new Brush(level!==0)
    const ids:string[]=[]
    for(const b of cell.items){
       const before=g.parts
       yield* buildParts(g,b,level)
       if(g.parts===before)throw Error('누락된 부재 '+b.id)
       ids.push(b.id)
       yield
    }
    if(cell.versions.has(level))return
    const group=g.finish(this.light.material,cell.key+' / '+level)
    group.userData.ids=ids
    group.matrixAutoUpdate=false
    for(const c of group.children)c.matrixAutoUpdate=false
    casts(group)
    const made={group,level,age:this.tick,ids,reserved,bytes:level?localBytes(group):0}
    cell.versions.set(level,made)
    cell.pending.delete(level)
  }
  // Keep an extra band on both sides of a threshold, so even walking
  // backwards or turning abruptly can use an already completed group.
  reserve(x:number,z:number,jobs:Job[],destination:boolean){
    const force=this.overview||Math.hypot(x-this.x,z-this.z)>23
    for(const cell of this.cells){
      const d=dist(cell,x,z)
      const level=destination?detail(cell,d,force?undefined:cell.active?.level):cell.active!.level
      // A dense parcel needs more work before it crosses the same LOD
      // boundary. Start it sooner while walking, with a bounded lead.
      const lead=destination?6:10+Math.min(8,cell.items.length*.3)
      const near=detail(cell,d-lead,level),far=detail(cell,d+lead,level)
      for(const h of cell.versions.values()){
        h.reserved=h.level===level||h.level===near||h.level===far
      }
      // Walking can reorder this queue before a large building finishes.
      // Keep its generator, including its partial Brush, across reorders.
      const needed=new Set([level,near,far])
      for(const k of cell.pending.keys())if(!needed.has(k))cell.pending.delete(k)
      for(const k of needed){
        if(cell.versions.has(k))continue
        const threshold=k===2||level===2?(cell.hero?78:30):(cell.hero?214:92)
        const edge=threshold+(k<level?(level===2?6:9):0)
        const steps=cell.pending.get(k)??this.generate(cell,k)
        cell.pending.set(k,steps)
        jobs.push({distance:k===level?-1:Math.abs(d-edge),steps})
      }
    }
  }
  synchronous=0
  update(x:number,z:number,overview=false){
    if(this.overview===overview&&(x-this.x)**2+(z-this.z)**2<1.02)return false
    const force=this.overview!==overview||Math.hypot(x-this.x,z-this.z)>23
    this.x=x;this.z=z;this.overview=overview
    this.tick++
    for(const cell of this.cells){
      const d=dist(cell,x,z)
      const old=cell.active
      const level:Level=overview?(cell.hero?1:0):detail(cell,d,force?undefined:old?.level)
      if(old?.level===level){
        if(level===2)carvingDistance(old.group,x,z)
        old.age=this.tick
        old.group.visible=overview||d<(cell.hero?508:390)
        continue
      }
      // Explicit snapshot visits may be hundreds of metres apart in
      // a single tick. Real walking and map travel reserve these first.
      if(!cell.versions.has(level)){
        this.synchronous++
        finish(cell.pending.get(level)??this.generate(cell,level,false))
      }
      const h=cell.versions.get(level)!
      if(old)this.group.remove(old.group)
      cell.active=h
      h.age=this.tick
      h.group.visible=overview||d<(cell.hero?508:390)
      if(level===2)carvingDistance(h.group,x,z)
      this.group.add(h.group)
    }
    this.trim(x,z)
    return true
  }
  trim(x:number,z:number){
    // Only dormant, replaceable medium/near meshes count towards the
    // cache. A single map jump may retire dozens of expensive parcels at
    // once. Retain recently used neighbours first, within a byte budget.
    const unused:{cell:Parcel;value:Holder;score:number}[]=[]
    for(const cell of this.cells){
       for(const [k,value] of cell.versions){
          if(k===0||value===cell.active)continue
          const score=value.reserved?-1:(this.tick-value.age)*35+dist(cell,x,z)
          unused.push({cell,value,score})
       }
    }
    let remaining=6*1024*1024
    unused.sort((a,b)=>a.score-b.score)
    for(const {cell,value} of unused){
       if(value.reserved||value.age>=this.tick-13&&value.bytes<=remaining){
          remaining-=value.bytes
       }else{
          cell.versions.delete(value.level)
          disposeGroup(value.group)
       }
    }
  }
  ids():string[]{
    return this.group.children.flatMap(g=>g.userData.ids)
  }
  stats(){
    const levels=[0,0,0]
    let cached=0
    for(const c of this.cells){
      if(c.active)levels[c.active.level]+=c.active.ids.length
      cached+=c.versions.size-Number(c.versions.has(0))
    }
    return {levels,cells:this.cells.length,cached}
  }
}

export function reserve(palace:Palace,groves:Groves,x:number,z:number,destination:boolean){
  const jobs:Job[]=[]
  palace.reserve(x,z,jobs,destination)
  groves.reserve(x,z,jobs,destination)
  // The immediate switch trims the old scene. The wider walking band can
  // subsequently add more meshes, even when the player stands still. Trim
  // once when that work finishes, retaining everything still reserved.
  return new Preparation(jobs,destination?undefined:()=>palace.trim(x,z))
}
