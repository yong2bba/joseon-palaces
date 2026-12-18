import * as THREE from 'three'
import type {V3} from '../plan'
import {Tex} from './paint'
import {stonePost,woldaeSupport} from './stone-posts'
import {doubleRafter} from './joinery'
// One object per sculpted prototype. The object, not its display name,
// identifies the shared buffers across every parcel and orientation.
export type Carving={name:string,make:(g:Surface)=>void,coarse?:Carving,range?:number}
type Shape=Carving|'stonePost'|'woldaeSupport'|'cube'|'pillar'|'oct'|'wood'|'rafter'|'roll'|'blob'|'doubleRafter'
import {Surface,sub,cross,unit,vadd,mul,type Packed} from './surface'
export {sub,cross,unit,vadd,mul} from './surface'

function geometry(data:Packed){
   const g=new THREE.BufferGeometry()
   g.setAttribute('position',new THREE.BufferAttribute(data.position,3))
   g.setAttribute('normal',new THREE.BufferAttribute(data.normal,3,true))
   g.setAttribute('ink',new THREE.BufferAttribute(data.ink,4,true))
   g.setAttribute('uv',new THREE.BufferAttribute(data.uv,2))
   if(data.lift)g.setAttribute('lift',new THREE.BufferAttribute(data.lift,1,true))
   g.setIndex(new THREE.BufferAttribute(data.index,1))
   g.computeBoundingSphere()
   return g
}
const shapes=new Map<Shape,THREE.BufferGeometry>()
export const templateGeometries=()=>shapes.values()
export function prepareShape(shape:Carving,data:Packed){
   const g=geometry(data)
   if(!g.index?.count||!Number.isFinite(g.boundingSphere!.radius))throw Error(shape.name)
   shapes.set(shape,g)
}

type Pair={near:THREE.InstancedMesh,far:THREE.InstancedMesh,range:number}
const details=new WeakMap<THREE.Group,Pair[]>()
// Independently culled placements (e.g. the facing haechi outside
// Gwanghwamun) have local matrices and the same underlying buffers.
export function repeatGroup(source:THREE.Group){
   const clone=source.clone()
   const node=(m:THREE.InstancedMesh)=>clone.children[source.children.indexOf(m)] as THREE.InstancedMesh
   for(const child of source.children){
      if(child instanceof THREE.InstancedMesh)node(child).instanceMatrix=child.instanceMatrix
   }
   const list=details.get(source)
   if(list)details.set(clone,list.map(({near,far,range})=>({near:node(near),far:node(far),range})))
   return clone
}
export function carvingDistance(group:THREE.Group,x:number,z:number){
   const list=details.get(group)
   if(!list)return
   const {position,rotation,scale}=group
   if(position.x||position.z||rotation.y||scale.x!==1||scale.z!==1){
      const a=x-position.x,b=z-position.z,c=Math.cos(rotation.y),s=Math.sin(rotation.y)
      x=(a*c-b*s)/scale.x
      z=(b*c+a*s)/scale.z
   }
   for(const {near,far,range} of list){
      const {center:c,radius}=near.boundingSphere!
      near.visible=(x-c.x)**2+(z-c.z)**2<(range+radius)**2
      far.visible=!near.visible
   }
}
const Y:V3=[0,1,0]
function prototype(shape:Shape){
 const stored=shapes.get(shape)
 if(stored)return stored
 let g:THREE.BufferGeometry
 switch(shape){
   case 'cube':g=new THREE.BoxGeometry();break
   case 'blob':g=new THREE.SphereGeometry(.5,7,5);break
   case 'oct':g=new THREE.CylinderGeometry(.5,.5,1,8,1,false,Math.PI/8);break
   case 'pillar':g=new THREE.CylinderGeometry(.476,.5,1,14,1,true);break
   case 'roll':g=new THREE.CylinderGeometry(.5,.5,1,6,1,true);break
   case 'wood':g=new THREE.CylinderGeometry(.5,.5,1,9);break
   case 'rafter':g=new THREE.CylinderGeometry(.5,.5,1,7,1,true);break
   case 'stonePost':
   case 'woldaeSupport':
   case 'doubleRafter':{
     const a=new Brush(false)
     if(shape==='stonePost')stonePost(a)
     else if(shape==='woldaeSupport')woldaeSupport(a)
     else doubleRafter(a)
     g=a.geometry()
     break
   }
   default:{
     const a=new Brush(false)
     shape.make(a)
     g=a.geometry()
     if(!a.triangles||!Number.isFinite(g.boundingSphere!.radius))throw Error(shape.name)
   }
 }
 if(!g.hasAttribute('ink')){
   const ink=new Uint8Array(g.getAttribute('position').count*4).fill(255)
   for(let i=3;i<ink.length;i+=4)ink[i]=0
   g.setAttribute('ink',new THREE.BufferAttribute(ink,4,true))
 }
 shapes.set(shape,g);return g
}
type Instances={matrices:number[],paint:number[],uv:number[]}
// Many small sculptures on one continuous terrace would all be
// selected by a single, building-sized sphere. Split expensive rows
// spatially. Each placement still has exactly one transform, one set
// of attributes and one shared pair of vertex/index buffers.
function batches(shape:Shape,data:Instances,triangles:number):Instances[]{
   const n=data.paint.length/4
   if(typeof shape==='string'||!shape.coarse||n<2||n*triangles<30000)return [data]
   const {matrices:m}=data,dx=shape.range!+3
   // A close pair can straddle a grid line at the axis. Only split
   // two copies when their actual separation warrants another draw.
   if(n===2&&Math.hypot(m[12]-m[28],m[14]-m[30])<=dx)return [data]
   const groups=new Map<number,Instances>()
   for(let i=0;i<n;i++){
      const key=Math.floor(m[i*16+12]/dx)*65536+Math.floor(m[i*16+14]/dx)
      let to=groups.get(key)
      if(!to){to={matrices:[],paint:[],uv:[]};groups.set(key,to)}
      for(let j=0;j<16;j++)to.matrices.push(m[i*16+j])
      for(let j=0;j<4;j++)to.paint.push(data.paint[i*4+j])
      to.uv.push(data.uv[i*2],data.uv[i*2+1])
   }
   return groups.size>1?[...groups.values()]:[data]
}
export class Brush extends Surface {
  // Most static surfaces are batched in one local parcel. Repeated small parts share primitives.
  private instances=new Map<Shape,Instances>()
  private objects=0
  // Some planked crossings use instances exclusively at every distance.
  get parts(){return this.triangles+this.objects}
  // Parcel records use elevations relative to each building's platform.
  // Keep the common origin when a wall or a roof turns a corner.
  datum=0
  set(x=0,y=0,z=0,angle=0){return super.set(x,this.datum+y,z,angle)}
  stamp(shape:Shape,p:V3,axisX:V3,axisY:V3,axisZ:V3,col:number,tex=Tex.White,u=1,v=1){
    let batch=this.instances.get(shape)
    if(!batch){batch={matrices:[],paint:[],uv:[]};this.instances.set(shape,batch)}
    const a=this.vector(axisX),b=this.vector(axisY),c=this.vector(axisZ),t=this.place(p)
    this.objects++
    batch.matrices.push(...a,0,...b,0,...c,0,...t,1)
    batch.paint.push(col>>>16,(col>>>8)&255,col&255,tex)
    batch.uv.push(u,v)
  }
  part(shape:Shape,x:number,y:number,z:number,w:number,h:number,d:number,col:number,tex=Tex.White,u=1,v=1,angle=0){
    const c=Math.cos(angle),s=Math.sin(angle)
    this.stamp(shape,[x,y,z],[w*c,0,-w*s],[0,h,0],[d*s,0,d*c],col,tex,u,v)
  }
  pin(x:number,y:number,z:number,w:number,h:number,d:number,col:number,tex=Tex.White,u=1,v=1,angle=0){
    this.part('cube',x,y,z,w,h,d,col,tex,u,v,angle)
  }
  beam(a:V3,b:V3,w:number,d:number,col:number,shape:Shape='cube',tex=Tex.White,u=1,v=1){
    const vec=sub(b,a),m=Math.hypot(...vec)
    if(m<.00005)return
    const dir=mul(vec,1/m)
    const right:V3=Math.abs(dir[1])>.999?[1,0,0]:unit(cross(Y,dir))
    const back=unit(cross(right,dir))
    this.stamp(shape,mul(vadd(a,b),.5),mul(right,w),vec,mul(back,d),col,tex,u,v)
  }
  ball(x:number,y:number,z:number,w:number,h:number,d:number,col:number,tex=Tex.White){
    this.part('blob',x,y,z,w,h,d,col,tex)
  }
  geometry(){return geometry(this.pack())}
  finish(material:THREE.Material,name=''){
    const group=new THREE.Group()
    group.name=name
    if(this.triangles){
      const surface=new THREE.Mesh(this.geometry(),material)
      surface.name=name+' 외피';group.add(surface)
    }
    for(const [shape,all] of this.instances){
      const base=prototype(shape)
      for(const data of batches(shape,all,base.getIndex()!.count/3)){
         this.addInstances(group,material,name,shape,base,data)
      }
    }
    return group
  }
  private addInstances(group:THREE.Group,material:THREE.Material,name:string,shape:Shape,base:THREE.BufferGeometry,data:Instances){
      const geom=new THREE.BufferGeometry()
      geom.setIndex(base.getIndex())
      for(const key of Object.keys(base.attributes))geom.setAttribute(key,base.getAttribute(key))
      geom.setAttribute('iInk',new THREE.InstancedBufferAttribute(Uint8Array.from(data.paint),4,true))
      geom.setAttribute('iUv',new THREE.InstancedBufferAttribute(Float32Array.from(data.uv),2))
      const mesh=new THREE.InstancedMesh(geom,material,data.paint.length/4)
      mesh.instanceMatrix.array.set(data.matrices)
      mesh.computeBoundingSphere()
      mesh.name=name+' · '+(typeof shape==='string'?shape:shape.name)
      group.add(mesh)
      if(typeof shape==='object'&&shape.coarse){
         const coarse=prototype(shape.coarse),other=new THREE.BufferGeometry()
         other.setIndex(coarse.index)
         for(const [key,value] of Object.entries(coarse.attributes))other.setAttribute(key,value)
         for(const key of ['iInk','iUv'])other.setAttribute(key,geom.getAttribute(key))
         const far=new THREE.InstancedMesh(other,material,mesh.count)
         far.instanceMatrix=mesh.instanceMatrix
         far.name=name+' · '+shape.coarse.name
         far.computeBoundingSphere()
         far.visible=false
         group.add(far)
         const list=details.get(group)??[]
         list.push({near:mesh,far,range:shape.range!})
         details.set(group,list)
      }
  }
}
export function disposeGroup(g:THREE.Group){
  g.removeFromParent()
  g.traverse(o=>{
    if(o instanceof THREE.Mesh){
      if(o instanceof THREE.InstancedMesh){
        // The template vertex/index buffers still belong to all the other parcels.
        // Only instance attributes and the VAO are local to this mesh.
        o.dispose()
        o.geometry.setIndex(null)
        for(const key of Object.keys(o.geometry.attributes)){
          if(key!=='iInk'&&key!=='iUv')o.geometry.deleteAttribute(key)
        }
      }
      o.geometry.dispose()
    }
  })
}
