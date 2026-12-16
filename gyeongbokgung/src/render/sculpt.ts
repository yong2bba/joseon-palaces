import {clamp,mix,type V3} from '../plan'
import {type Brush,cross,mul,sub,unit,vadd} from './brush'
import {finish} from './pixels'
import {Tex} from './paint'

// A small, temporary scalar field for the single-block stone carvings. Combine
// volumes before meshing, so the joints continue smoothly into the torso.
type Model={p:V3[];normal:V3[];colors:number[];faces:number[]}
const {abs,min,max,ceil,floor,sqrt,sin,cos}=Math
export class Stone {
 private nx:number
 private ny:number
 private nz:number
 private slab:number
 private field:Float32Array
 constructor(private origin:V3,extent:V3,readonly pitch:number){
    const [w,h,d]=extent.map(n=>ceil(n/pitch)+1)
    this.nx=w;this.ny=h;this.nz=d;this.slab=w*h
    this.field=new Float32Array(w*h*d).fill(10)
 }
 // A yawed ellipsoid, optionally leaned about local x. Negative blend cuts a hollow.
 volume(q:V3,r:V3,blend:number,yaw=0,lean=0){
   const [x,y,z]=q,[a,b,c]=r,{slab,nx,ny,nz,pitch,field:v,origin:o}=this
   const p=cos(yaw),s=sin(yaw),u=cos(lean),t=sin(lean),k=abs(blend)
   const f=k+pitch*2.5,short=min(a,b,c)
   const w=a*abs(p)+(b*abs(t)+c*abs(u))*abs(s)+f
   const h=b*abs(u)+c*abs(t)+f
   const d=(b*abs(t)+c*abs(u))*abs(p)+a*abs(s)+f
   const l=max(0,floor((x-o[0]-w)/pitch)),e=min(nx-1,ceil((x-o[0]+w)/pitch))
   const lo=max(0,floor((y-o[1]-h)/pitch)),hi=min(ny-1,ceil((y-o[1]+h)/pitch))
   const near=max(0,floor((z-o[2]-d)/pitch)),far=min(nz-1,ceil((z-o[2]+d)/pitch))
   const sign=blend<0?-1:1
   for(let m=near;m<=far;m++){
     const Z=o[2]+m*pitch-z
     for(let j=lo;j<=hi;j++){
       const Y=o[1]+j*pitch-y
       let id=m*slab+j*nx+l
       for(let i=l;i<=e;i++,id++){
         const X=o[0]+i*pitch-x
         const U=(p*X-s*Z)/a,A=s*X+p*Z,V=(u*Y+t*A)/b,W=(u*A-t*Y)/c
         const v1=(sqrt(U*U+V*V+W*W)-1)*short
         const v0=v[id]*sign
         const r=max(k-abs(v1-v0),0)
         v[id]=sign*(min(v0,v1)-r*r*.25/k)
       }
     }
   }
 }
 plane(y:number){
   for(let i=0;i<this.field.length;i++){
     this.field[i]=max(this.field[i],y-this.origin[1]-((i%this.slab/this.nx)|0)*this.pitch)
   }
 }
 private value(x:number,y:number,z:number){
   const {pitch:r,field:v,origin:o,nx,ny,nz,slab}=this
   const u=clamp((x-o[0])/r,0,nx-1.001),w=clamp((y-o[1])/r,0,ny-1.001),t=clamp((z-o[2])/r,0,nz-1.001)
   const at=(u|0)+nx*(w|0)+slab*(t|0)
   const sl=(i:number)=>mix(mix(v[i],v[i+1],u%1),mix(v[i+nx],v[i+nx+1],u%1),w%1)
   return mix(sl(at),sl(at+slab),t%1)
 }
 // Project a motif along a local carving axis, then bend the ridge
 // around the surface. This keeps the lines embedded on sloping cheeks.
 surface(start:V3,out:V3,limit:number){
   const pos=(t:number)=>vadd(start,mul(out,-t))
   const step=this.pitch*.65
   let d=0
   while(d<limit&&this.value(...pos(d))>0)d+=step
   if(d>=limit)return
   let w=step
   for(let i=0;i<7;i++){
      w*=.5
      if(this.value(...pos(d-w))<0)d-=w
   }
   return pos(d)
 }
 relief(count:number,trace:(t:number)=>V3|undefined,radius:number,depth=.74,taper=.31):Model{
   const p:V3[]=[],normal:V3[]=[],colors:number[]=[],faces:number[]=[]
   const path=Array.from({length:count+1},(_,i)=>trace(i/count))
   const near=(a:V3|undefined,b:V3)=>a&&Math.hypot(...sub(a,b))<.112?a:undefined
   const w=this.pitch*.63
   for(let i=0;i<=count;i++){
     const q=path[i]
     if(!q)continue
     const [x,y,z]=q,prev=near(path[i-1],q),next=near(path[i+1],q)
     if(!prev&&!next)continue
     const v=unit([
       this.value(x+w,y,z)-this.value(x-w,y,z),
       this.value(x,y+w,z)-this.value(x,y-w,z),
       this.value(x,y,z+w)-this.value(x,y,z-w)
     ])
     const u=unit(cross(sub(next??q,prev??q),v))
     const r=radius*(1-taper*i/count)
     for(let k=0;k<=4;k++){
       const b=(k-2)*.848,side=sin(b),h=cos(b)
       const at=p.length
       const base=!prev||!next?-.51:-.103
       p.push(vadd(q,vadd(mul(u,r*side),mul(v,r*(h*depth+base)))))
       normal.push(unit(vadd(mul(u,side*depth),mul(v,h))))
       colors.push(.747+.283*h)
       if(prev&&k)faces.push(at-6,at-5,at,at-1)
     }
   }
   return {p,normal,colors,faces}
 }
 // Surface nets. A cell that crosses the surface contributes a single vertex,
 // shared by the quads transverse to each intersected lattice edge.
 mesh(detail?:(p:V3,n:V3)=>number,displaced=false):Model{
    return finish(this.planes(detail,displaced))
 }
 *planes(detail?:(p:V3,n:V3)=>number,displaced=false):Generator<void,Model>{
    const {field:v,pitch:r,origin:o,nx,ny,nz,slab:k}=this
    const cells=new Int32Array(v.length)
    const p:V3[]=[],normal:V3[]=[],colors:number[]=[],faces:number[]=[]
    const fx=[0,1,0,1,0,1,0,1],fy=[0,0,1,1,0,0,1,1],fz=[0,0,0,0,1,1,1,1]
    const edges=[0,1,2,3,4,5,6,7,0,2,1,3,4,6,5,7,0,4,1,5,2,6,3,7],q=new Float32Array(8)
    for(let z=0;z<nz-1;z++)for(let y=0;y<ny-1;y++){
      if(y===0&&z%8===0)yield
      for(let x=0,id=y*nx+z*k;x<nx-1;x++,id++){
        const sign=v[id]<0
        if(sign===(v[id+1]<0)&&sign===(v[id+nx]<0)&&sign===(v[id+nx+1]<0)&&sign===(v[id+k]<0)
          &&sign===(v[id+k+1]<0)&&sign===(v[id+k+nx]<0)&&sign===(v[id+k+nx+1]<0))continue
        q[0]=v[id];q[1]=v[id+1];q[2]=v[id+nx];q[3]=v[id+nx+1]
        q[4]=v[id+k];q[5]=v[id+k+1];q[6]=v[id+k+nx];q[7]=v[id+k+nx+1]
        let m=0,a=0,b=0,c=0
        for(let j=0;j<24;j+=2){
           const i=edges[j],h=edges[j+1]
           if((q[i]<0)===(q[h]<0))continue
           const f=q[i]/(q[i]-q[h])
           a+=mix(fx[i],fx[h],f);b+=mix(fy[i],fy[h],f);c+=mix(fz[i],fz[h],f);m++
        }
        const here:V3=[o[0]+r*(x+a/m),o[1]+r*(y+b/m),o[2]+r*(z+c/m)]
        const n=unit([q[1]+q[3]+q[5]+q[7]-q[0]-q[2]-q[4]-q[6],
          q[2]+q[3]+q[6]+q[7]-q[0]-q[1]-q[4]-q[5],q[4]+q[5]+q[6]+q[7]-q[0]-q[1]-q[2]-q[3]])
        const shade=this.value(here[0]+n[0]*.09,here[1]+n[1]*.09,here[2]+n[2]*.09)
        const occlusion=clamp(.755+shade*3.853,.568,1.028)*clamp(.61+here[1]*2.7,.61,1)
        const ink=detail?.(here,n)??1
        cells[id]=p.length;p.push(here);normal.push(n);colors.push(occlusion*ink)
        if(!x||!y||!z)continue
        const cross=(u:number,w:number)=>faces.push(cells[id],cells[id-u],cells[id-u-w],cells[id-w])
        if(sign!==(q[1]<0))sign?cross(nx,k):cross(k,nx)
        if(sign!==(q[2]<0))sign?cross(k,1):cross(1,k)
        if(sign!==(q[4]<0))sign?cross(1,nx):cross(nx,1)
      }
    }
    if(displaced){
       yield
       // Recalculate normals from the deformed quads, giving tiny cells
       // proportionally less weight. Keep the field gradient on singularities.
       const sums:V3[]=p.map(()=>[0,0,0])
       for(let j=0;j<faces.length;j+=4){
          const n=cross(sub(p[faces[j+2]],p[faces[j]]),sub(p[faces[j+3]],p[faces[j+1]]))
          for(let i=j;i<j+4;i++){
            const a=sums[faces[i]]
            a[0]+=n[0];a[1]+=n[1];a[2]+=n[2]
          }
       }
       for(let j=0;j<p.length;j++){
          const a=normal[j],b=unit(sums[j])
          if(a[0]*b[0]+a[1]*b[1]+a[2]*b[2]>.16)normal[j]=b
       }
    }
    return {p,normal,colors,faces}
 }
}
export function stampStone(g:Brush,model:Model,direction:number,col:number,Y=0,scale=1){
 const start=g.count
 for(let i=0;i<model.p.length;i++){
   const [x,y,z]=model.p[i],[u,v,w]=model.normal[i]
   g.vertex([x*direction*scale,Y+y*scale,z*scale],[u*direction,v,w],col,Tex.Granite,(x+z)*2.28,(y-.46*x)*2.49,model.colors[i])
 }
 const f=model.faces
 for(let i=0;i<f.length;i+=4){
    const a=f[i]+start,b=f[i+1]+start,c=f[i+2]+start,d=f[i+3]+start
    if(direction>0)g.face(a,b,c,d)
    else g.face(a,d,c,b)
 }
}
