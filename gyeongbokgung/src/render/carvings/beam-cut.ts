import type {V3} from '../../plan'
import {Tex} from '../palette'
import type {Surface} from '../surface'
import {curl} from './chisel'

export type Section=[number,number,number]
const wh=0xffffff

// Rip a board along two curved profiles. Front boards run along x,
// projecting ones along z. Heights are absolute in the parent template.
export function board(g:Surface,sections:Section[],mid:number,width:number,
      lateral:boolean,face=Tex.ArmSide,edge=Tex.ArmEdge,colour=wh,shade=1,top=0x295344,end=lateral?face:edge){
   const q=(i:number,j:number,d:number):V3=>{
      const a=sections[i],k=mid+d*width*.5
      return lateral?[a[0],a[1+j],k]:[k,a[1+j],a[0]]
   }
   let low=Infinity,high=-Infinity
   for(const [,a,b] of sections){low=Math.min(low,a);high=Math.max(high,b)}
   const n=sections.length-1
   const lo=sections[0][0],length=sections[n][0]-lo
   const vert=(i:number,j:number,d:number)=>{
      const u=(sections[i][0]-lo)/length,v=(sections[i][j+1]-low)/(high-low)
      const N:V3=lateral?[0,0,d]:[d,0,0]
      return g.vertex(q(i,j,d),N,colour,face,u,v,(.89+.11*v)*shade)
   }
   for(const d of [-1,1]){
      for(let i=0;i<=n;i++){
         const a=vert(i,0,d)
         vert(i,1,d)
         if(!i)continue
         if(lateral===(d>0))g.face(a-2,a,a+1,a-1)
         else g.face(a-1,a+1,a,a-2)
      }
   }
   for(let i=0;i<n;i++){
      const k=i+1
      if(lateral){
         g.quad(q(i,0,1),q(i,0,-1),q(k,0,-1),q(k,0,1),colour,edge,1,1,.796*shade,shade)
         g.quad(q(i,1,1),q(k,1,1),q(k,1,-1),q(i,1,-1),top)
      }else{
         g.quad(q(i,0,-1),q(i,0,1),q(k,0,1),q(k,0,-1),colour,edge,1,1,.851*shade,shade)
         g.quad(q(k,1,-1),q(k,1,1),q(i,1,1),q(i,1,-1),top)
      }
   }
   for(const i of [0,n]){
      const s=(i===0)!==lateral?1:-1
      g.quad(q(i,0,s),q(i,0,-s),q(i,1,-s),q(i,1,s),colour,i?end:(lateral?face:edge),1,1,.841*shade,shade)
   }
}

// Curved and interleaved cheek line in relief. The two sides are
// incident on the board, so even the thin return throws a shadow.
export function bead(g:Surface,path:(t:number)=>V3,direction:V3,r:number,n:number,colour:number,taper=.31,depth=.688){
   const [u,v,w]=direction
   for(let i=0;i<=n;i++){
      const t=i/n,[x,y,z]=path(t),a=path(Math.max(t-.001,0)),b=path(Math.min(t+.001,1))
      const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2]
      const h=Math.hypot(dx,dy,dz)||1,rad=r*(1-t*t*t*taper)
      const c=(v*dz-w*dy)/h,k=(w*dx-u*dz)/h,m=(u*dy-v*dx)/h
      for(const s of [-1,0,1]){
         const p=s*rad,q=s?0:depth*rad
         const j=g.vertex([x+c*p+u*q,y+k*p+v*q,z+m*p+w*q],s?[(u+s*c)*.703,(v+s*k)*.703,(w+s*m)*.703]:direction,
            colour,Tex.White,t,s*.5+.5,s?.64:1)
         if(i&&s!==-1)g.face(j-4,j-1,j,j-3)
      }
   }
}
export function ear(g:Surface,x:number,y:number,z:number,ry:number,rz:number,k:number,c:number,rad:number,turn=1.17,raised=.688){
   bead(g,t=>{
      const [a,b]=curl(t,-1.743,turn)
      return [k*x,y+b*ry,z+a*rz]
   },[k,0,0],rad,16,c,.46,raised)
}
