import type {Building,V3} from '../../plan'
import type {Brush} from '../brush'
import {Tex,paint,tint} from '../palette'
import {engravedLetter} from './ranks'
import {northLetters} from './rank-art'
import {carving} from './chisel'
import {boss,doorRing} from './hardware'

const {PI,sin,cos,abs,sqrt}=Math
const R=1.118,outer=1.591,chalk=0xe1d6c6,clay=0x6e5d54
// Nine voussoirs, each broken into short edges on the working surface.
// End faces meet in radial planes. The central stone has no animal head.
const ring=carving('북궁장 홍예',(g,fine)=>{
   const n=fine?7:2
   const arc=(j:number,t:number,r:number):V3=>[-r*cos(PI*j/9),r*sin(PI*j/9),t]
   for(let i=0;i<9;i++){
      const ink=tint(0xffffff,.938+.06*cos(i*4.816))
      for(let j=0;j<n;j++){
         const a=i+.007+.986*j/n,b=i+.007+.986*(j+1)/n
         const p=(k:number,d:number)=>arc(k,d,R)
         g.quad(p(a,.5),p(b,.5),p(b,-.5),p(a,-.5),ink,Tex.Granite,.085,1,.97,.741)
         for(const side of [-1,1]){
            const z=side*.5
            g.quad(p(a,z),p(b,z),arc(b,z,outer),arc(a,z,outer),ink,Tex.Granite,.097,.441)
            g.quad(arc(a,z,outer),arc(b,z,outer),arc(b,z*.883,outer),arc(a,z*.883,outer),ink,Tex.Granite)
         }
      }
      for(const k of [i+.007,i+.993])g.quad(arc(k,.5,R),arc(k,.5,outer),arc(k,-.5,outer),arc(k,-.5,R),0x665f58,Tex.Granite)
   }
},13)
const plate=carving('북궁장 판문 장석',(g,fine)=>{
   g.box(0,0,0,.172,.316,.012,0x353434,Tex.Iron)
   g.box(0,0,.001,.21,.27,.014,0x393936,Tex.Iron)
   if(fine)for(const side of [-1,1]){
      for(const y of [-.118,0,.118])boss(g,side*.078,y,.011,.011,.009,7)
   }
},7)
const rivets=carving('북궁장 판문 문정',(g,fine)=>{
   for(let j=0;j<14;j++){
      boss(g,(j-6.5)*.153,0,0,.019,.018,fine?10:5)
   }
},7)

export function postern(g:Brush,b:Building,h:number,door:number,lod:number){
   const fine=lod===2,west=b.id==='계무문',stone=west?chalk:0xd9cbb8
   const d=b.depth,z=d*.5,t=b.height-.55,w=west?3.872:3.739,jamb=west?.671:.593
   const y=h+outer+.368
   g.part(fine?ring.near:ring.far,0,h,0,1,1,d+.104,stone)
   for(const s of [-1,1]){
      const x=(R+jamb/2)*s,x1=R+jamb
      const levels=west?[0,.41,h]:[0,.456,1.141,h]
      for(let j=1;j<levels.length;j++){
         const u=levels[j-1],v=levels[j]
         g.box(x,(u+v)/2,0,jamb-.005,v-u-.006,d+.108,j===1?paint.granite:stone,Tex.Granite,.6,v-u,.86,1)
      }
      g.box((w*.5+x1)*s*.5,h*.5,0,w*.5-x1,h,d,paint.slab,Tex.Blocks,.137,.637)
      // Behind the ring, continuous fired brickwork closes the spandrel.
      g.box((w*.5+R)*s*.5,(t+h)/2,0,w*.5-R,t-h,d,clay,Tex.Brick,.487,1.91)
      for(let j=1;j<=14;j++){
         const x=R*(j/7-1),u=x-R/7
         const v=(x:number)=>h+sqrt(Math.max(0,(R+.043)**2-x*x))
         const pt=(x:number,y:number):V3=>[x,y,s*z]
         const q=g.count
         for(const p of [pt(u,v(u)),pt(x,v(x)),pt(x,t),pt(u,t)])
            g.vertex(p,[0,0,s],clay,Tex.Brick,(p[0]+R)*.602,p[1]*.847)
         if(s>0)g.face(q,q+1,q+2,q+3)
         else g.face(q+3,q+2,q+1,q)
      }
   }
   const nameWidth=west?1.27:1.159,cw=nameWidth*.28
   g.pin(0,y-.275,z+.008,nameWidth,.55,.065,chalk,Tex.Granite,.93,.451)
   g.pin(0,t-.06,0,b.width+.178,.159,d+.25,paint.granite,Tex.Granite)
   g.pin(0,.058,0,2*R,.116,1.279,paint.slab,Tex.Granite)
   g.box(0,(h+R)/2,door-.04,2*R-.006,h+R,.095,0x593125,Tex.RedPlanks)
   if(!lod)return
   for(const [i,ch] of [...b.hanja].entries()){
      const k=northLetters.indexOf(ch)
      g.part(fine?engravedLetter.near:engravedLetter.far,(1-i)*cw,y-.31,z+.048,cw,.303,1,chalk,Tex.White,k*.25,0)
   }
   const oak=0x863d2a,front=door+.092
   for(let j=0;j<8;j++){
      const k=2*R/8,x=k*(j-3.5)
      const hi=h+sqrt(Math.max(0,R*R-(abs(x)-k*.5)**2))
      g.box(x,hi*.5,door+.047,k-.006,hi,.09,tint(oak,.953+.089*sin(19.67*j)),Tex.Wood,.3,1.96,.899,1)
   }
   for(const side of [-1,1]){
      for(const h of [.2,.91,1.625,2.241])g.pin(side*R*.5,h,door-.124,R-.03,.133,.076,paint.red2,Tex.Wood)
      for(const a of [.647,1.243])g.part(fine?plate.near:plate.far,side*.139,a,front+.011,1,1,1,0xffffff)
      doorRing(g,side*.061,.995,front+.014,.501,0,fine)
   }
   for(const y of [.191,.901,1.557])g.part(fine?rivets.near:rivets.far,0,y,front+.002,1,1,1,0xffffff)
}
