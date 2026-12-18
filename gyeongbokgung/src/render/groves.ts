import * as THREE from 'three'
import {random,tau,type V3} from '../plan'
import type {Planting,Shrub,Tree} from '../garden'
import {Brush,disposeGroup,cross,sub,mul,unit,vadd} from './brush'
import {casts,type Daylight} from './light'
import {Tex,tint} from './paint'
import type {Level} from './roofs'
import type {Job} from './parcels'
import {finish} from './pixels'

const {sin,cos,hypot,max,min,abs,floor}=Math
const foliage={
 bamboo:[0x54844f,0x709647,0x74a756],
 flower:[0x95aa53,0x869c40,0x78a241],
 jujube:[0x778d36,0x729143,0x739240],
 pine:[0x47713f,0x5f8046,0x486f45,0x3b6842],
 elm:[0x91ad47,0x73933e,0x95ab4c,0x75963e,0x627f39],
 willow:[0x879f3e,0x9aa84c,0x90b14c],
 maple:[0x96a93d,0x809c42,0xc17332,0xa03e28,0x729640,0x949949],
 ginkgo:[0x9ca83f,0xb7b83a,0x9fb240,0xc9b439],
}
type Rand=()=>number
const Y:V3=[0,1,0]

// Independent vertex normals around a crown keep crossed branchlets shaded
// like a volume, including when seen across a pond or from above.
export function fan(g:Brush,x:number,y:number,z:number,w:number,h:number,angle:number,tip:number,col:number,tx:Tex,light=1){
  const a=sin(angle),b=cos(angle),t=cos(tip),r=sin(tip)
  const dx=w*.5*b,dz=-w*.5*a
  const u=a*r*h*.5,v=t*h*.5,k=b*r*h*.5
  const axis:V3=[-a*r,.67+t*.34,-b*r]
  const n=unit([axis[0]*.73,.27,axis[2]*.73])
  const j=g.vertex([x-dx-u,y-v,z-dz-k],unit([n[0]-b,.285,n[2]+a]),col,tx,0,0,.75*light)
  g.vertex([x+dx-u,y-v,z+dz-k],unit([n[0]+b,.285,n[2]-a]),col,tx,1,0,.806*light)
  g.vertex([x+dx+u,y+v,z+dz+k],unit([a*r+b,1.15,b*r-a]),col,tx,1,1,1.107*light)
  g.vertex([x-dx+u,y+v,z-dz+k],unit([a*r-b,1.15,b*r+a]),col,tx,0,1,1.14*light)
  g.face(j,j+1,j+2,j+3)
}
function bough(g:Brush,start:V3,end:V3,r1:number,r2:number,col:number,n=6){
 const axis=unit(sub(end,start))
 const right=abs(axis[1])>.998?([1,0,0] as V3):unit(cross(Y,axis))
 const other=unit(cross(right,axis))
 const sec=g.count
 const span=hypot(...sub(end,start))
 for(let j=0;j<=n;j++){
    const a=j/n*tau,m=vadd(mul(right,sin(a)),mul(other,cos(a)))
    const i=sec+j*2
    g.vertex(vadd(start,mul(m,r1)),m,col,Tex.Bark,j/n,0,.838)
    g.vertex(vadd(end,mul(m,r2)),m,col,Tex.Bark,j/n,span/(r1*4.7),1.016)
    if(j)g.face(i-2,i,i+1,i-1)
 }
}
function spray(g:Brush,seed:Rand,lod:Level,x:number,y:number,z:number,w:number,h:number,col:number,tx:Tex){
 const angle=seed()*tau
 const detail=lod===2?10:lod?4:3
 for(let j=0;j<detail;j++){
   const a=angle+j*2.39996,d=j<3?0:w*(.168+.167*seed())
   const tilt=j===0?.324:j===1?-.385:j===2?1.408:seed()*.98+.26
   const width=j<3?w:(.365+.21*seed())*w
   const height=j===2?w:j<2?h:h*(.34+.48*seed())
   const u=x+cos(a)*d,v=z+sin(a)*d,k=y+(seed()-.52)*h*(j<3?.165:.69)
   fan(g,u,k,v,width,height,a,tilt,col,tx,.926+.197*seed())
 }
}
function grow(g:Brush,item:Tree,lod:Level){
 const {x,y,z,height:h,spread:w,diameter:d,kind,seed}=item
 const rand=random(seed),detail=random(seed+270),a=rand()*tau,angles=rand()*tau
 const pine=kind==='pine',willow=kind==='willow',tall=kind==='ginkgo'
 g.set(x,y,z,a)
 const base=foliage[kind]
 const col=base[floor(rand()*base.length)],tx=pine?Tex.Needles:Tex.Leaves,bark=pine?0x865433:0x68503b
 if(kind==='bamboo'){
   const n=lod===2?11:lod?6:3
   for(let j=0;j<n;j++){
      const t=j*2.399,cs=cos(t),sn=sin(t),r=w*.182*(.4+rand()*.6)
      const size=h*(.783+.234*rand()),start:V3=[cs*r,-.1,sn*r]
      const end:V3=[cs*r*1.68,size,sn*r*1.68]
      bough(g,start,end,.049,.016,tint(0x779348,.865+rand()*.245),lod===2?6:4)
      if(lod===2)for(let i=1;i<=8;i++){
         const y=i*.103
         const point=(v:number)=>vadd(mul(start,1-v),mul(end,v))
         g.beam(point(y),point(y+.004),.102-.045*y,.104-.047*y,0x526b33,'oct')
      }
      for(const m of lod?[.52,.7,.91]:[.76])spray(g,detail,lod,end[0]*m,size*m,end[2]*m,w*.688,size*.288,col,Tex.Willow)
   }
   return
 }
 const lean=(pine?.158:.078)*h*(.11+rand()*.89)
 if(!lod){
   g.quad([-d*.5,-.04,0],[d*.5,-.04,0],[lean+d*.18,h*.696,0],[lean-d*.177,h*.696,0],bark,Tex.Bark)
   g.quad([0,-.04,d*.5],[0,-.04,-d*.5],[lean,h*.696,-d*.18],[lean,h*.696,d*.18],bark,Tex.Bark)
   spray(g,detail,lod,lean*.82,h*.67,.03,w*.97,h*(pine?.43:.64),col,tx)
   for(let i=0;i<4;i++){
     const t=angles+i*2.39996,b=i/4
     spray(g,detail,lod,lean*.78+cos(t)*w*.244,h*(.53+.39*b),sin(t)*w*.242,w*(.61-.15*b),h*(pine?.205:.365),tint(col,.841+.24*b),tx)
   }
   return
 }
 const m=pine?1.46:.74
 const stem:V3[]=[[0,-.09,0],[h*-.013*m,h*.151,h*.009],[lean*.674,h*.326,-h*.018*m],[lean*.51,h*.573,h*.041*m],[lean,h*.737,-h*.014],[lean*.87,h*.934,h*.012]]
 const radii=[.636,.431,.361,.283,.193,.05]
 for(let j=1;j<stem.length;j++)bough(g,stem[j-1],stem[j],d*radii[j-1],d*radii[j],bark,lod===2?8:5)
 if(lod===2)for(let i=0;i<5;i++){
   const a=i/5*tau+.262*detail()
   bough(g,[d*cos(a)*1.72,-.041,d*sin(a)*1.72],[0,d*.952,.012],d*.069,d*.321,bark,5)
 }
 const n=pine?13:tall?14:12
 for(let j=0;j<n;j++){
   const v=(j+rand()*.5)/n,a=angles+2.39996*j+rand()*.418
   const t=sin(a),u=cos(a)
   const level=min(4,2+floor(v*3.7))
   const start=stem[level]
   const elev=(.45+v*.515+(rand()-.5)*.162)*h
   const factor=(pine?.427:tall?.394:.426)*(1-.69*v*v)*(.894+rand()*.216)
   const r=factor*w
   const target:V3=[lean*v+t*r,elev,u*r]
   const knee:V3=[(start[0]+target[0])*.5+t*.29,(start[1]+elev)*.5-(pine?.061:.024)*h,(start[2]+target[2])*.5+u*.116]
   const k=d*(.145-.09*v)
   if(lod===2){
     bough(g,start,knee,k*1.338,k*.66,bark)
     bough(g,knee,target,k*.82,k*.146,bark,4)
   }else bough(g,start,target,k,k*.15,bark,4)
   const col1=tint(col,.79+.195*v+.159*rand())
   const width=w*(.267+.14*rand())*(1-.143*v)
   const height=h*(pine?.18:tall?.366:.324)*(.86+rand()*.363)
   spray(g,detail,lod,...target,width,height,col1,tx)
   if(kind==='flower'&&j%3===0)spray(g,detail,lod,target[0]*1.09,elev+.153,target[2]*1.09,
      width*.79,height*.501,0xffb5b1,Tex.Bloom)
   if(kind==='jujube'&&lod===2)for(let i=-1;i<=1;i++)
     g.ball(target[0]+i*.051,elev-.17+.095*cos(i+j),target[2],.052,.082,.056,0x9a4929)
   if(lod===2||j%2){
     const side=j%2?1:-1
     const point:V3=[knee[0]+u*w*.136*side+t*w*.061,elev+h*(detail()-.682)*.156,knee[2]-t*w*.151*side+u*w*.08]
     if(lod===2)bough(g,knee,point,k*.71,.008,bark,4)
     spray(g,detail,lod,...point,width*.75,height*.689,tint(col1,.844+.217*detail()),tx)
   }
   if(willow&&j<9){
     for(let i=0;i<(lod===2?8:3);i++){
       const f=a+(detail()-.5)*2.17
       const h1=elev*(.354+detail()*.54)
       fan(g,target[0]+sin(f)*w*.091,elev-h1*.447,target[2]+cos(f)*w*.124,w*(.103+detail()*.106),h1,f,-.11-.105*detail(),col1,Tex.Willow)
     }
   }
 }
 spray(g,detail,lod,...stem[5],w*.41,h*(pine?.207:.32),tint(col,1.035),tx)
 if(lod===2)for(let j=0;j<11;j++){
   const a=tau*detail(),r=d*.69+detail()*1.73,h=.108+.236*detail()
   fan(g,cos(a)*r,h*.4,sin(a)*r,.452+detail()*.53,h,a,.22,0x9fa85b,Tex.Grass)
 }
}
function shrub(g:Brush,t:Shrub,lod:Level){
 if(!lod&&t.w<1.47)return
 const r=random(t.seed)
 g.set(t.x,t.y,t.z)
 const tx=t.flower?Tex.Bloom:Tex.Leaves
 const azalea=t.flower&&t.y>.37
 const base=azalea?[0xcc4776,0xc74668,0xef6891,0xd9819c][t.seed%4]:0xd99578
 const col=tint(t.flower?base:0x80943f,.781+r()*.336)
 spray(g,r,lod,0,t.h*.412,0,t.w,t.h,col,tx)
 if(lod===2){
   const color=t.flower?base:0x889541
   for(let i=0;i<5;i++){
     const a=r()*tau
     fan(g,cos(a)*t.w*.232,t.h*(.47+.279*r()),sin(a)*t.w*.232,t.w*.443,t.h*.617,a,r()-.621,i%2&&azalea?0x779438:color,i%2?Tex.Leaves:tx)
   }
 }
}
type Block=Planting&{
 x:number;z:number;detail?:Level;mesh?:THREE.Group
 prepared:Map<Level,THREE.Group>;pending:Map<Level,Job['steps']>
}
const distance=(cell:Block,x:number,z:number)=>hypot(max(0,abs(x-cell.x)-side/2),max(0,abs(z-cell.z)-side/2))
const detail=(d:number,k?:Level):Level=>d<(k===2?48:39)?2:d<(k===1?126:114)?1:0
const side=57
export class Groves {
 readonly group=new THREE.Group()
 private cells=new Map<number,Block>()
 private lastX=Infinity;private lastZ=Infinity;private high=false
 constructor(private light:Daylight,plants:Planting){
   const cell=(x:number,z:number)=>{
     const i=floor(x/side),j=floor(z/side),key=i+j*100
     if(!this.cells.has(key))this.cells.set(key,{x:(i+.5)*side,z:(j+.5)*side,trees:[],shrubs:[],prepared:new Map(),pending:new Map()})
     return this.cells.get(key)!
   }
   for(const t of plants.trees)cell(t.x,t.z).trees.push(t)
   for(const t of plants.shrubs)cell(t.x,t.z).shrubs.push(t)
   this.group.name='궁궐의 나무와 꽃'
 }
 private *generate(cell:Block,level:Level){
   const g=new Brush()
   for(const t of cell.trees){grow(g,t,level);yield}
   for(const s of cell.shrubs){shrub(g,s,level);yield}
   const mesh=g.finish(this.light.material,'수목')
   for(const c of mesh.children)c.renderOrder=1
   casts(mesh)
   cell.prepared.set(level,mesh)
   cell.pending.delete(level)
 }
 reserve(x:number,z:number,jobs:Job[],destination:boolean){
   const lead=destination?8:12
   for(const cell of this.cells.values()){
     const d=distance(cell,x,z)
     const level=destination?detail(d,cell.detail):cell.detail!
     const needed=new Set([level,detail(d-lead,level),detail(d+lead,level)])
     for(const k of cell.pending.keys())if(!needed.has(k))cell.pending.delete(k)
     for(const [k,mesh] of cell.prepared)if(!needed.has(k)){
        cell.prepared.delete(k)
        disposeGroup(mesh)
     }
     for(const k of needed){
        if(k===cell.detail||cell.prepared.has(k))continue
        const edge=level===2?48:level===0?114:k===2?39:126
        const steps=cell.pending.get(k)??this.generate(cell,k)
        cell.pending.set(k,steps)
        jobs.push({distance:k===level?-1:abs(d-edge),steps})
     }
   }
 }
 synchronous=0;
 *standby(){
   for(const cell of this.cells.values())yield* cell.prepared.values()
 }
 update(x:number,z:number,overview:boolean){
   if(this.high===overview&&hypot(x-this.lastX,z-this.lastZ)<2.83)return false
   this.high=overview;this.lastX=x;this.lastZ=z
   for(const cell of this.cells.values()){
     const d=distance(cell,x,z)
     const level:Level=overview?0:detail(d,cell.detail)
     if(cell.mesh&&cell.detail===level){cell.mesh.visible=overview||d<493;continue}
     if(cell.mesh)disposeGroup(cell.mesh)
     if(!cell.prepared.has(level)){
       this.synchronous++
       finish(cell.pending.get(level)??this.generate(cell,level))
     }
     const mesh=cell.prepared.get(level)!
     cell.prepared.delete(level)
     mesh.visible=overview||d<493
     cell.mesh=mesh;cell.detail=level
     this.group.add(mesh)
   }
   return true
 }
}

export function* distantGroves(parent:THREE.Group,light:Daylight){
   for(const [i,group] of light.woodland.entries()){
      yield i/light.woodland.length
      const g=new Brush()
      for(const tree of group)grow(g,tree,0)
      const trees=g.finish(light.material,'산자락 숲')
      for(const obj of trees.children)obj.renderOrder=3
      parent.add(trees)
   }
}
