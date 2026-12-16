import type {V3} from '../../plan'
import {type Surface,unit} from '../surface'
import {Stone} from '../sculpt'
import {carving,curl,frame,finishBlock,ridge} from './chisel'
import {dragonInk,dragonLines,dragonMask} from './dragon'

const {sin,cos,PI,abs,sqrt,atan2,max}=Math
// The shell is a flattened, scallop-edged dome with nested, double-cut
// scutes. A ribbed neck rises on the outside and the head turns across it.
function blackTortoise(g:Surface,fine:boolean){
   const s=new Stone([-.734,-.124,-.733],[1.468,1.566,1.466],fine?.0178:.071)
   const b=frame(s)
   b.oval(-.028,.242,.006,.418,.257,.375,.07)
   for(const d of [-1,1]){
      b.oval(.248,.201,d*.285,.156,.237,.121,.028,-d*.48,.19)
      b.oval(-.243,.24,d*.262,.196,.268,.151,.044,-d*.23)
      b.pen(.036,[-.319,.224,d*.31,.093],[-.34,.101,d*.367,.112],[-.269,.024,d*.361,.087])
      b.pen(.058,[.341,.055,d*.331,.108],[.131,.095,d*.396,.072],[-.094,.069,d*.381,.061])
      for(let j=0;j<4;j++){
         b.pen(.014,[-.289,.137,d*(.126+.073*j),.054],[-.398,.082,d*(.128+.081*j),.047],
            [-.424,.012,d*(.124+.079*j),.039])
      }
   }
   b.pen(.049,[.347,.091,-.114,.135],[.436,.334,-.245,.129],[.426,.571,-.224,.145],
      [.416,.776,-.133,.153],[.345,.85,-.047,.165])
   const cx=-.037,cy=.413,cz=.023,rx=.52,rz=.525,ry=.361
   // The low shoulder has a deep undercut at the edge of the plates.
   s.tool([-.66,.343,-.557],[.572,.846,.584],.019,(u,y,v)=>{
      const x=(u-cx)/rx,z=(v-cz)/rz,r=x*x+z*z
      const k=r>.81?cos(atan2(x,z)*16)*.048:0
      const w=max(0,(y-cy)/ry)
      return max((sqrt(r+w*w)-1-k*.288)*ry,.389+.184*k-y)
   })
   const h=frame(s,[.29,.873,.145],-.309,-.068,.871)
   dragonMask(h,fine,true)
   h.oval(0,-.182,.202,.151,.123,.123,.012)
   if(fine)s.reduction=(x,y,z)=>x>.077&&y>.59&&z>-.101?1:2
   finishBlock(g,s,fine,g=>{
      const dome=(a:number,d:number)=>{
         // d is measured down from the crown, in radians.
         const u=sin(a)*sin(d),v=cos(a)*sin(d),w=cos(d)
         const n=unit([u/rx,w/ry,v/rz])
         const start:V3=[cx+rx*u+n[0]*.052,cy+ry*w+n[1]*.052,cz+rz*v+n[2]*.052]
         return s.surface(start,n,.1)
      }
      for(const [n,off,d0,d1] of [[5,0,.09,.528],[10,.29,.486,1.011],[16,0,.978,1.589]]){
         for(let i=0;i<n;i++)for(const depth of [0,.077]){
            const a0=off+(i+.5)*PI*2/n+.046*Number(depth>0),width=PI*2/n-.092*Number(depth>0)
            ridge(g,s,t=>{
               const a=(t<.22?0:t>.78?1:(t-.22)/.56)
               const d=d1-depth-(d1-d0-depth)*max(0,1-Math.min(t,1-t)/.22)**1.55
               return dome(a0+width*a,d+.046*sin(PI*a))
            },depth?.012:.017,19,.884,.048)
         }
      }
      for(const d of [-1,1]){
         const side=(x:number,y:number)=>s.surface([x,y,.58*d],[0,0,d],.298)
         ridge(g,s,t=>{
            const [x,y]=curl(t,-2.31,1.31)
            return side(-.321+.102*x,.112+.114*y)
         },.024,21,.937,.44)
         for(const [x,y] of [[.109,.154],[.092,.194],[.151,.248]]){
            ridge(g,s,t=>side(x-.222*t,y+.099*t+.026*sin(5.38*t)),.02,11,.87,.51)
         }
      }
      for(let j=0;j<12;j++){
         const y=.183+j*.054,z=-.232+.168*(y-.321)**2
         ridge(g,s,t=>b.side(1,y+.043*t-.025*sin(t*PI),z+.135-.283*t),.016,12,.92,.072)
      }
      dragonLines(g,s,h)
   },dragonInk(h))
}
export const hyeonmu=carving('월대 현무',blackTortoise,7.5)
