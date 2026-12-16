import type {V3} from '../../plan'
import {type Surface,sub,cross,unit} from '../surface'
import {Tex} from '../palette'
const {PI,sin,cos}=Math
export const bronze=0x484540,old=0x302d28,high=0x5a554a
// Round relief on a cast vessel. The path can run around a leg,
// cross the lip or follow the changing slope on the shoulder.
export function chase(g:Surface,path:(t:number)=>V3,r:number,steps=10,col=high,sides=4,taper=.1,tex=Tex.Bronze){
   let last:V3=[0,1,0]
   for(let j=0;j<=steps;j++){
      const t=j/steps,[x,y,z]=path(t),v=unit(sub(path(Math.min(1,t+.001)),path(Math.max(0,t-.001))))
      if(!j)last=Math.abs(v[1])>.92?[0,0,1]:[0,1,0]
      const a=unit(cross(v,last)),b=unit(cross(a,v))
      last=b
      const rad=r*(1-taper*t)
      for(let i=0;i<=sides;i++){
         const h=i*PI*2/sides,c=cos(h),s=sin(h)
         const u=a[0]*c+b[0]*s,w=a[1]*c+b[1]*s,k=a[2]*c+b[2]*s
         const idx=g.vertex([x+u*rad,y+w*rad,z+k*rad],[u,w,k],col,tex,0,0,.951)
         if(i&&j)g.face(idx-sides-2,idx-1,idx,idx-sides-1)
      }
   }
}
export function roundPoint(a:number,r:number,y:number):V3{
   return [r*sin(a),y,r*cos(a)]
}
export function band(g:Surface,n:number,y:number,r:number,k=.006,col=high){
   g.lathe(0,y,0,[[r-.004,-k],[r+k,0],[r-.004,k]],n,col,Tex.Bronze)
}
