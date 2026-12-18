import type {Carving} from '../brush'
import {tau} from '../../measure'

// Three interlocking painted lobes on the removable red shutters. Each
// boundary is used by both adjacent colours, so there is no depth bias.
export const samtaegeuk:Carving={name:'판문 삼태극',make(g){
   const colours=[0xe8b635,0xd3321f,0x214e7b],rays=10,n=10
   const index=(r:number,i:number)=>r===0?0:1+(r-1)*(rays+1)+i
   for(let k=0;k<3;k++){
      const base=g.count,c=colours[k]
      g.vertex([0,0,0],[0,0,1],c,0,.5,.5)
      for(let r=1;r<=n;r++){
         const t=r/n
         const phase=-1.64+tau/3*k+2.54*(1-t)
         for(let i=0;i<=rays;i++){
            const theta=phase+tau/3*i/rays
            const x=t*Math.cos(theta),y=t*Math.sin(theta)
            g.vertex([x,y,0],[0,0,1],c,0,.5*x+.5,.5*y+.5)
            if(!i)continue
            const a=base+index(r-1,i-1),b=base+index(r,i-1)
            g.face(a,b,b+1,r>1?a+1:undefined)
         }
      }
   }
}}
