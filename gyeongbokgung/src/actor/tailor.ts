import * as THREE from 'three'
import {tau,type V3,clamp,mix} from '../plan'
import {Brush,unit,sub,cross,mul,vadd} from '../render/brush'
import {Tex,tint} from '../render/paint'

export const silk={
  jade:0xb1d5ce,light:0xbdded5,ivory:0xfff8e5,shade:0x6f9f9c,white:0xfffef7,
  edge:0x8abaa9,skin:0xe9ac81,ear:0xc58060,dark:0x75392a,hair:0x201c1c,
  horse:0x11151b,blue:0x233756,cord:0x733334,cord2:0x50222c,bronze:0xbd9054,
  black:0x151922,slate:0x2a3340,stocking:0xfff4da,shoe:0x202a32,
}
export type Section=[number,number,number,number?,number?]
export type Profile=(t:number,a:number)=>V3
const {sin,cos,PI}=Math
export function section(rows:Section[],y:number){
 let j=1
 while(j<rows.length-1&&rows[j][0]<y)j++
 const a=rows[j-1],b=rows[j],f=clamp((y-a[0])/(b[0]-a[0]))
 return [mix(a[1],b[1],f),mix(a[2],b[2],f),mix(a[3]||0,b[3]||0,f),mix(a[4]||0,b[4]||0,f)]
}
export class Tailor extends Brush{
 cloth(p:Profile,col:number,numU:number,numV:number,tex=Tex.Cloth,u=1,v=1,occ?:(u:number,v:number)=>number){
    const first=this.count
    for(let j=0;j<=numV;j++){
      const t=j/numV
      for(let i=0;i<=numU;i++){
        const a=i/numU,k=first+j*(numU+1)+i
        const x=sub(p(t,Math.min(a+.0001,1)),p(t,Math.max(a-.0001,0)))
        const y=sub(p(Math.min(t+.0001,1),a),p(Math.max(t-.0001,0),a))
        this.vertex(p(t,a),unit(cross(x,y)),col,tex,a*u,t*v,occ?.(a,t)??1)
        if(i&&j)this.face(k-numU-2,k-numU-1,k,k-1)
      }
    }
 }
 // Sections from bottom to top, with relative z and x offsets
 form(rows:Section[],c:number,n=24,tex=Tex.White,pleats=0,shape?:(y:number,a:number,p:V3)=>V3){
    const first=this.count
    for(let i=0;i<rows.length;i++){
      const [y,w,d,z=0,x=0]=rows[i],lo=rows[Math.max(0,i-1)],hi=rows[Math.min(i+1,rows.length-1)]
      const point=(q:Section,a:number):V3=>{
        const f=1+pleats*(.68*Math.sin(9*a+q[0]*1.6)+.34*Math.sin(17*a+.3))
        const val:V3=[(q[4]||0)+f*q[1]*sin(a),q[0],(q[3]||0)+q[2]*f*cos(a)]
        return shape?shape(q[0],a,val):val
      }
      for(let j=0;j<=n;j++){
        const a=tau*j/n,P=point(rows[i],a)
        const normal=unit(cross(sub(point(rows[i],a+.008),point(rows[i],a-.008)),sub(point(hi,a),point(lo,a))))
        this.vertex(P,normal,c,tex,j/n*1.8,i/(rows.length-1),1-pleats*.53*(1+sin(9*a+PI)))
        if(i&&j){
          const k=first+i*(n+1)+j
          this.face(k-n-2,k-n-1,k,k-1)
        }
      }
    }
 }
 oval(x:number,y:number,z:number,w:number,h:number,d:number,col:number,n=12){
    const p:Section[]=[]
    for(let j=0;j<=8;j++){
       const a=PI*(.5-j/8),r=Math.max(.002,cos(a))
       p.push([y-sin(a)*h*.5,w*r*.5,d*r*.5,z,x])
    }
    this.form(p,col,n)
 }
 tube(line:V3[],r:number|number[],col:number,n=7){
   const start=this.count
   let sideways:V3=[1,0,0]
   for(let i=0;i<line.length;i++){
      const P=line[i],D=unit(sub(line[Math.min(i+1,line.length-1)],line[Math.max(0,i-1)]))
      if(i===0&&Math.abs(D[0])>.8)sideways=[0,1,0]
      const a=unit(cross(D,sideways)),b=unit(cross(a,D))
      sideways=b
      const radius=Array.isArray(r)?r[i]:r
      for(let j=0;j<=n;j++){
         const t=tau*j/n,normal=vadd(mul(a,cos(t)),mul(b,-sin(t)))
         this.vertex(vadd(P,mul(normal,radius)),normal,col,Tex.White,j/n,i/(line.length-1))
         if(i&&j){
           const k=start+i*(n+1)+j
           this.face(k-n-2,k-n-1,k,k-1)
         }
      }
   }
 }
 ribbon(line:V3[],left:V3[],color:number,tex=Tex.Cloth){
   for(let i=1;i<line.length;i++){
      this.quad(line[i-1],line[i],left[i],left[i-1],color,tex)
   }
 }
 ring(y:number,w:number,d:number,thickness:number,c:number,z=0){
    const line:V3[]=[]
    for(let i=0;i<=56;i++){
      const a=tau*i/56
      line.push([w*sin(a),y,z+d*cos(a)])
    }
    this.tube(line,thickness,c)
 }
 item(mat:THREE.Material,name:string){
   const obj=new THREE.Mesh(this.geometry(),mat)
   obj.name=name
   return obj
 }
}
export function adjust(mesh:THREE.Mesh){
 const g=mesh.geometry,attr=g.getAttribute('position') as THREE.BufferAttribute
 const p=attr.array as Float32Array,origin=new Float32Array(p)
 attr.setUsage(THREE.DynamicDrawUsage)
 // Accumulating tiny triangles in an 8-bit normalized attribute would round
 // the contributions away before the normal is normalised.
 g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(p.length),3).setUsage(THREE.DynamicDrawUsage))
 if(g.boundingSphere)g.boundingSphere.radius+=.41
 return (move:(j:number,x:number,y:number,z:number)=>void)=>{
   for(let i=0;i<p.length;i+=3)move(i,origin[i],origin[i+1],origin[i+2])
   attr.needsUpdate=true
 }
}
