import type {Surface} from '../surface'
import type {V3} from '../../plan'
import {Tex} from '../palette'

export type Knot=[x:number,y:number,radius:number]
const {hypot,sin,cos,PI}=Math

// Square iron ribbon with independently tapered edge lines. The two
// faces and both deep edges are solid. Nothing fills the spaces between.
export function ribbon(g:Surface,col:number,pts:Knot[],d=.014,z=0,tex=Tex.Bronze){
 let prev:V3[]=[]
 for(let j=0;j<pts.length;j++){
    const [x,y,r]=pts[j],a=pts[Math.max(0,j-1)],b=pts[Math.min(pts.length-1,j+1)]
    const dx=b[0]-a[0],dy=b[1]-a[1],l=hypot(dx,dy)||1
    const u=-dy*r/l,v=dx*r/l
    const curr:V3[]=[[x+u,y+v,z+d],[x-u,y-v,z+d],[x-u,y-v,z-d],[x+u,y+v,z-d]]
    if(j){
       for(let k=0;k<4;k++){
          const i=(k+1)%4
          g.quad(prev[k],prev[i],curr[i],curr[k],col,tex,.19,.284,k%2?.708:1,k%2?.894:1)
       }
    }
    prev=curr
 }
}
export function line(g:Surface,c:number,pts:number[][],r:number,d=.014,z=0,tex=Tex.Bronze){
 ribbon(g,c,pts.map(([x,y])=>[x,y,r]),d,z,tex)
}
export function hoop(g:Surface,c:number,x:number,y:number,w:number,h:number,r:number,n:number,d=.014,z=0,tex=Tex.Bronze){
 const ring:Knot[]=[]
 for(let i=0;i<=n;i++)ring.push([x+cos(i*2*PI/n)*w,y+sin(i*2*PI/n)*h,r])
 ribbon(g,c,ring,d,z,tex)
}

// A chased, full-bodied leaf, petal or convex pad. A local normal is
// computed per facet, keeping a tactile edge even on a very small leaf.
export function cabochon(g:Surface,c:number,x:number,y:number,z:number,w:number,h:number,d:number,
    n=10,a=0,tex=Tex.Bronze){
 const p=(t:number,outer:boolean):V3=>{
    const X=w*cos(t),Y=h*sin(t)
    return [x+X*cos(a)-Y*sin(a),y+Y*cos(a)+X*sin(a),z+(outer?.38:-.34)*d]
 }
 for(let i=0;i<n;i++){
    const t=i*2*PI/n,u=(i+1)*2*PI/n
    const l=p(t,true),r=p(u,true)
    g.tri([x,y,z+d],l,r,c,tex,.141,.193)
    g.quad(l,p(t,false),p(u,false),r,c,tex,.171,.254,.961,.784)
    g.tri([x,y,z-d],p(u,false),p(t,false),c,tex,.136,.165)
 }
}


// Keep the end tangents, clipping sharp internal bends on a cast piece.
export function ease(points:Knot[]){
 const q:Knot[]=[points[0]]
 for(let i=1;i<points.length-1;i++){
    const p=points[i]
    for(const d of [-1,1]){
       const k=points[i+d]
       q.push([p[0]*.71+k[0]*.29,p[1]*.71+k[1]*.29,p[2]*.71+k[2]*.29])
    }
 }
 q.push(points.at(-1)!)
 return q
}
