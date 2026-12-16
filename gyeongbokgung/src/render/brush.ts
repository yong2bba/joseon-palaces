import * as THREE from 'three'
import {rad,tau,type V3,type Building} from '../plan'
import {Tex, tint} from './paint'
import {antefix,onggi,ornament,type RoofOrnament} from './ceramics'
import {stonePost,woldaeSupport} from './stone-posts'
import {doubleRafter,gongpo,dapo} from './joinery'
type Shape='stonePost'|'woldaeSupport'|'onggi'|'smallJar'|'baluster'|'cube'|'pillar'|'oct'|'wood'|'rafter'|'roll'|'bracket'|'dapo3'|'dapo2'|'dapo1'|'step'|'blob'|RoofOrnament|'doubleRafter'|'antefix'
export const vadd=(a:V3,b:V3):V3=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]]
export const sub=(a:V3,b:V3):V3=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
export const mul=(a:V3,m:number):V3=>[a[0]*m,a[1]*m,a[2]*m]
export const unit=(a:V3):V3=>mul(a,1/(Math.hypot(...a)||1))
export const cross=(a:V3,b:V3):V3=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const shapes=new Map<string,THREE.BufferGeometry>()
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
   case 'onggi':
   case 'smallJar':
   case 'baluster':
   case 'antefix':
   case 'doubleRafter':
   case 'bracket':
   case 'step':
   case 'dapo3':
   case 'dapo2':
   case 'dapo1':
   case 'pilgrim':
   case 'dragon':
   case 'prancing':
   case 'crouching':{
     const a=new Brush(false)
     if(shape==='stonePost')stonePost(a)
     else if(shape==='woldaeSupport')woldaeSupport(a)
     else if(shape==='onggi'||shape==='smallJar')onggi(a,shape==='onggi')
     else if(shape==='baluster'){
       // Lotus leaves cup the narrow shaft on the two terrace balustrades.
       a.lathe(0,0,0,[[.207,-.014],[.253,.061],[.171,.112],[.104,.186],[.094,.317],
         [.221,.425],[.243,.488],[.126,.596]],7,0xffffff,Tex.Granite)
     }else if(shape==='doubleRafter')doubleRafter(a)
     else if(shape==='antefix')antefix(a)
     else if(shape==='bracket'||shape==='step')gongpo(a,shape==='bracket')
     else if(shape==='dapo3'||shape==='dapo2'||shape==='dapo1')dapo(a,Number(shape.at(-1)))
     else ornament(a,shape)
     g=a.geometry()
     break
   }
   default:throw Error(shape)
 }
 if(!g.hasAttribute('ink')){
   const ink=new Uint8Array(g.getAttribute('position').count*4).fill(255)
   for(let i=3;i<ink.length;i+=4)ink[i]=0
   g.setAttribute('ink',new THREE.BufferAttribute(ink,4,true))
 }
 shapes.set(shape,g);return g
}
type Instances={matrices:number[],paint:number[],uv:number[]}
export class Brush {
  // Most static surfaces are batched in one local parcel. Repeated small parts share primitives.
  private pos:number[]=[]
  private normal:number[]=[]
  private colors:number[]=[]
  private uv:number[]=[]
  private indices:number[]=[]
  private caps:number[]=[]
  tileRise(i:number,rise:number){
     this.caps[i]=Math.round(2550*rise)
  }
  private instances=new Map<Shape,Instances>()
  private c=1
  private s=0
  private x=0
  private y=0
  private z=0
  constructor(public detailed=true){}
  get triangles(){return this.indices.length/3}
  get count(){return this.pos.length/3}
  set(x=0,y=0,z=0,angle=0){
    this.x=x;this.y=y;this.z=z;this.c=Math.cos(angle);this.s=Math.sin(angle)
    return this
  }
  origin(b:Building,y=0){return this.set(b.center[0],y,b.center[1],b.orientation*rad)}
  place(p:V3):V3{return [this.x+this.c*p[0]+this.s*p[2],this.y+p[1],this.z+this.c*p[2]-this.s*p[0]]}
  vector(p:V3):V3{return [this.c*p[0]+this.s*p[2],p[1],this.c*p[2]-this.s*p[0]]}
  vertex(a:V3,n:V3,col:number,tex:number,u:number,v:number,ao=1){
    const i=this.count
    this.pos.push(this.x+this.c*a[0]+this.s*a[2],this.y+a[1],this.z+this.c*a[2]-this.s*a[0])
    this.normal.push(Math.round((this.c*n[0]+this.s*n[2])*127),Math.round(n[1]*127),Math.round((this.c*n[2]-this.s*n[0])*127))
    this.colors.push(Math.min(255,(col>>>16)*ao),Math.min(255,((col>>>8)&255)*ao),Math.min(255,(col&255)*ao),tex)
    this.uv.push(u,v)
    return i
  }
  face(a:number,b:number,c:number,d?:number){
    this.indices.push(a,b,c)
    if(d!==undefined)this.indices.push(a,c,d)
  }
  quad(a:V3,b:V3,c:V3,d:V3,col:number,tex=Tex.White,u=1,v=1,bottom=1,top=1,u0=0,v0=0){
    const n=unit(cross(sub(b,a),sub(d,a)))
    const i=this.vertex(a,n,col,tex,u0,v0,bottom)
    this.vertex(b,n,col,tex,u0+u,v0,bottom);this.vertex(c,n,col,tex,u0+u,v0+v,top);this.vertex(d,n,col,tex,u0,v0+v,top)
    this.face(i,i+1,i+2,i+3)
  }
  tri(a:V3,b:V3,c:V3,col:number,tex=Tex.White,u=1,v=1){
    const n=unit(cross(sub(b,a),sub(c,a)))
    const i=this.vertex(a,n,col,tex,0,0);this.vertex(b,n,col,tex,u,0);this.vertex(c,n,col,tex,u*.5,v)
    this.face(i,i+1,i+2)
  }
  floor(x:number,y:number,z:number,w:number,d:number,col:number,tex=Tex.White,u=1,v=1){
    const l=x-w/2,r=x+w/2,b=z+d/2,t=z-d/2
    this.quad([l,y,b],[r,y,b],[r,y,t],[l,y,t],col,tex,u,v)
  }
  // flags 1 = skip bottom, 2 = skip top, 4 = skip the ends
  box(x:number,y:number,z:number,w:number,h:number,d:number,col:number,tex=Tex.White,u=1,v=1,bottom=1,top=1,flags=0){
    if(w<=.0001||h<=.0001||d<=.0001)return
    const l=x-w/2,r=x+w/2,f=z+d/2,t=z-d/2,b=y-h/2,a=y+h/2
    const ends=tex===Tex.Wood||tex===Tex.Beam||tex===Tex.Eave
    const q=ends?1:u*d/w
    const low:V3[]=[[l,b,f],[r,b,f],[r,b,t],[l,b,t]],high:V3[]=[[l,a,f],[r,a,f],[r,a,t],[l,a,t]]
    this.quad(low[0],low[1],high[1],high[0],col,tex,u,v,bottom,top)
    this.quad(low[2],low[3],high[3],high[2],col,tex,u,v,bottom,top)
    if(!(flags&4)){
      this.quad(low[1],low[2],high[2],high[1],col,tex,q,v,bottom,top)
      this.quad(low[3],low[0],high[0],high[3],col,tex,q,v,bottom,top)
    }
    if(!(flags&2))this.quad(high[0],high[1],high[2],high[3],col,tex,u,q,top,top)
    if(!(flags&1))this.quad(low[3],low[2],low[1],low[0],col,tex,u,q,bottom,bottom)
  }
  stamp(shape:Shape,p:V3,axisX:V3,axisY:V3,axisZ:V3,col:number,tex=Tex.White,u=1,v=1){
    let batch=this.instances.get(shape)
    if(!batch){batch={matrices:[],paint:[],uv:[]};this.instances.set(shape,batch)}
    const a=this.vector(axisX),b=this.vector(axisY),c=this.vector(axisZ),t=this.place(p)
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
  // Rotational profile with a smooth normal along the parallels. Coordinates are radius, height.
  lathe(x:number,y:number,z:number,profile:number[][],segments:number,col:number,tex=Tex.White,zScale=1){
    let start=this.count
    for(let j=0;j<profile.length;j++){
      const [r,h]=profile[j],prev=profile[Math.max(0,j-1)],next=profile[Math.min(profile.length-1,j+1)]
      const dy=next[1]-prev[1],dr=next[0]-prev[0]
      for(let i=0;i<=segments;i++){
        const angle=tau*i/segments,c=Math.sin(angle),s=Math.cos(angle)
        this.vertex([x+c*r,y+h,z+s*r*zScale],unit([c*dy,-dr,s*dy/zScale]),col,tex,i/segments,j/(profile.length-1))
        if(i<segments&&j){
          const k=start+i+(j-1)*(segments+1)
          this.face(k,k+1,k+segments+2,k+segments+1)
        }
      }
    }
  }
  geometry(){
    const g=new THREE.BufferGeometry()
    g.setAttribute('position',new THREE.Float32BufferAttribute(this.pos,3))
    g.setAttribute('normal',new THREE.Int8BufferAttribute(this.normal,3,true))
    g.setAttribute('ink',new THREE.Uint8BufferAttribute(this.colors,4,true))
    g.setAttribute('uv',new THREE.Float32BufferAttribute(this.uv,2))
    if(this.caps.length){
       const lift=new Uint8Array(this.count)
       lift.set(this.caps)
       g.setAttribute('lift',new THREE.BufferAttribute(lift,1,true))
    }
    g.setIndex(this.indices)
    g.computeBoundingSphere()
    return g
  }
  finish(material:THREE.Material,name=''){
    const group=new THREE.Group()
    group.name=name
    if(this.indices.length){
      const surface=new THREE.Mesh(this.geometry(),material)
      surface.name=name+' 외피';group.add(surface)
    }
    for(const [shape,data] of this.instances){
      const base=prototype(shape)
      const geom=new THREE.BufferGeometry()
      geom.setIndex(base.getIndex())
      for(const key of Object.keys(base.attributes))geom.setAttribute(key,base.getAttribute(key))
      geom.setAttribute('iInk',new THREE.InstancedBufferAttribute(Uint8Array.from(data.paint),4,true))
      geom.setAttribute('iUv',new THREE.InstancedBufferAttribute(Float32Array.from(data.uv),2))
      const mesh=new THREE.InstancedMesh(geom,material,data.paint.length/4)
      mesh.instanceMatrix.array.set(data.matrices)
      mesh.computeBoundingSphere()
      mesh.name=name+' · '+shape
      group.add(mesh)
    }
    return group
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
