import type {Building,V3} from '../plan'
import {rad,tau} from '../measure'
import {Tex} from './palette'

export const vadd=(a:V3,b:V3):V3=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]]
export const sub=(a:V3,b:V3):V3=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
export const mul=(a:V3,m:number):V3=>[a[0]*m,a[1]*m,a[2]*m]
export const unit=(a:V3):V3=>mul(a,1/(Math.hypot(...a)||1))
export const cross=(a:V3,b:V3):V3=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]

// Typed arrays cross the worker boundary by ownership transfer. The
// vertex format is identical for asynchronous and synchronous construction.
export type Packed=ReturnType<Surface['pack']>
export class Surface {
  private pos:number[]=[]
  private normal:number[]=[]
  private colors:number[]=[]
  private uv:number[]=[]
  private indices:number[]=[]
  private caps:number[]=[]
  tileRise(i:number,rise:number){
     this.caps[i]=Math.round(2550*rise)
  }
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
  // Fit a finished sculpture to a surveyed bounding box at placement
  // time. Centre its footprint and leave the bedding plane at y=0.
  unitBlock(){
    const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity]
    const p=this.pos,n=this.normal
    for(let i=0;i<p.length;i++){
       const k=i%3
       lo[k]=Math.min(lo[k],p[i])
       hi[k]=Math.max(hi[k],p[i])
    }
    const l=hi.map((v,i)=>v-lo[i])
    for(let i=0;i<p.length;i+=3){
       const v=unit([n[i]*l[0],n[i+1]*l[1],n[i+2]*l[2]])
       for(let k=0;k<3;k++){
          p[i+k]=(p[i+k]-lo[k])/l[k]-(k===1?0:.5)
          n[i+k]=Math.round(v[k]*127)
       }
    }
  }
  pack(){
    return {
       position:Float32Array.from(this.pos),normal:Int8Array.from(this.normal),
       ink:Uint8Array.from(this.colors),uv:Float32Array.from(this.uv),
       index:this.count>=65535?Uint32Array.from(this.indices):Uint16Array.from(this.indices),
       lift:this.caps.length?Uint8Array.from({length:this.count},(_,i)=>this.caps[i]||0):undefined
    }
  }
}
