import type {Brush} from '../brush'
import {towerChute} from './tower-figures'
import {Stone} from '../sculpt'
import {Tex,paint} from '../palette'
import {carving,frame,finishBlock,ridge,curl} from './chisel'
import {fluting} from './stone-bands'

const {abs,max,sin,cos,PI,hypot}=Math

// Front and back of Gwanghwamun. The projecting heads have a real
// channel, turned lips, long whiskers swept back against the block.
const head=carving('광화문 용두 누조',(g,fine)=>{
   const s=new Stone([-.36,-.1,-.163],[.722,.739,.933],fine?.0126:.047)
   const h=frame(s),{oval:e,pen}=h
   s.tool([-.236,0,-.052],[.236,.472,.391],.006,(x,y,z)=>
      max(abs(x)-.236,.009-y,y-.472,-.052-z,z-.391,z-.242-.673*y))
   e(0,.331,.323,.244,.145,.149,.053)
   e(0,.189,.366,.22,.133,.125,.053)
   e(0,.392,.494,.213,.134,.116,.036)
   for(const d of [-1,1]){
      e(d*.116,.379,.497,.116,.129,.103,.019)
      e(d*.16,.426,.293,.093,.094,.116,.018)
      e(d*.214,.443,.346,.053,.061,.058,-.008)
      e(d*.207,.44,.338,.049,.047,.054,.015)
      pen(.021,[d*.189,.446,.425,.034],[d*.168,.501,.365,.039],[d*.162,.508,.253,.039],[d*.215,.46,.129,.018])
      pen(.026,[0,.105,.402,.089],[d*.158,.139,.384,.084],[d*.207,.149,.274,.036],[d*.216,.247,.126,.028])
   }
   e(0,.264,.469,.327,.071,.115,-.008)
   // The bottom lip is considerably shorter than the nose.
   for(const d of [-1,1]){
      pen(.016,[0,.14,.468,.049],[d*.158,.153,.414,.041],[d*.219,.162,.365,.039],
        [d*.234,.185,.314,.03],[d*.236,.247,.287,.022])
      pen(.018,[0,.335,.584,.049],[d*.113,.321,.544,.041],[d*.201,.32,.441,.04],
        [d*.247,.284,.317,.031],[d*.25,.303,.204,.025],[d*.218,.396,.068,.018])
      pen(.017,[d*.231,.178,.047,.006],[d*.237,.183,.224,.026],[d*.23,.224,.304,.026],
         [d*.223,.255,.334,.019],[d*.209,.291,.468,.025])
      pen(.011,[d*.235,.11,.103,.009],[d*.247,.131,.201,.017],[d*.241,.183,.293,.011])
      pen(.012,[d*.163,.323,.468,.037],[d*.163,.223,.437,.023],[d*.148,.201,.419,.01])
      if(fine)for(let k=0;k<3;k++){
         const z=.366+.033*k
         pen(.0035,[.191*d,.178,z,.018],[.196*d,.229,z,.017])
      }
      if(fine)for(let j=0;j<3;j++){
         const x=d*(.028+.046*j)
         pen(.006,[x,.312,.47,.034],[x,.249,.454-.01*j,.024])
         pen(.006,[x,.16,.431,.034],[x,.217,.434-.009*j,.025])
      }
      e(.107*d,.432,.572,.035,.031,.031,-.006,.27*d)
   }
   s.tool([-.09,.22,-.056],[.095,.301,.44],-.006,(x,y,z)=>max(abs(x)-.09,.22-y,y-.301,-.1-z,z-.44))
   // The round outlet runs through the lips on the restored stone.
   s.stroke([0,.269,.107],[0,.258,.671],.067,.079,-.007)
   if(fine)s.reduction=(x,y,z)=>z<.185?3:z<.297||y<.128?2:1
   g.box(0,.26,.082,.209,.173,.03,0x241d17,Tex.Granite)
   finishBlock(g,s,fine,g=>{
      for(const d of [-1,1]){
         for(let j=0;j<4;j++){
            ridge(g,s,t=>{
               const [a,b]=curl(t,.56,1.36)
               return h.side(d,.071+j*.103+.052*b,.057+.057*a,.315,.176)
            },.013,21,.897,.341)
         }
         for(let j=0;j<3;j++){
            ridge(g,s,t=>h.side(d,.365+.021*j+.087*t-.124*sin(t*3.56),.501-.398*t,.319,.243),.012,18,.836,.259)
            ridge(g,s,t=>h.side(d,.053+.032*j+.101*t-.053*sin(PI*t),.148-.091*t,.321,.184),.014,13,.917,.282)
            ridge(g,s,t=>h.side(d,.209+.038*j+.048*sin(4.7*t),.274-.183*t,.313,.145),.013,12,.936,.382)
         }
         ridge(g,s,t=>h.side(d,.441+.047*sin(6.282*t),.344+.043*cos(6.282*t),.357,.177),.012,16,.939,.173)
         ridge(g,s,t=>h.front(d*(.105+.118*t),.416-.11*sin(t*2.44),.689,.282),.018,14,.902,.137)
      }
      for(let j=-3;j<=3;j++){
         ridge(g,s,t=>h.front(.039*j*(1-t*.288),.359+.108*t,.678,.289),.008,8,.847,.306)
      }
   },([x,y,z])=>{
      if(abs(x)<.221&&y>.188&&y<.302&&z<.452)return .365
      if(abs(abs(x)-.11)<.051&&z>.51&&abs(y-.437)<.044)return .569
      if(y>.422&&z>.323&&z<.374&&abs(x)>.243)return .635
      return 1
   })
},9)

// A drooping leaf grows from the square foot. Around the bottom run a
// string of pearls and a lower interlocking chain. The underside bears
// the water trigram, broken bars on either side of the unbroken one.
const folded=carving('광화문 연잎 누조',(g,fine)=>{
   const s=new Stone([-.357,-.142,-.168],[.726,.811,.951],fine?.0139:.054)
   const q=frame(s)
   s.tool([-.211,.013,-.058],[.211,.472,.4],.015,(x,y,z)=>
      max(abs(x)-(.178+.033*y/.472),.015-y,y-.47,-.058-z,z-.251-.351*y))
   s.tool([-.238,.147,-.018],[.238,.532,.64],.051,(x,y,z)=>{
      const t=max(0,z-.29)
      const y0=.506-1.83*t*t+.019*cos(x*27)-.024*abs(x)
      return max(abs(x)-.216-.041*(y-.20)+.11*t,.178-y-.013*cos(45*x),y-y0,-.017-z,
         z-.633+.551*x*x,.262-hypot(z-.661,y-.087))
   })
   q.oval(0,.309,.577,.178,.078,.072,.028,0,.418)
   s.stroke([0,.409,-.052],[0,.256,.686],.092,.104,-.016)
   if(fine){
      for(let i=0;i<5;i++){
         const a=i*.066
         for(const d of [-1,1])q.oval(d*.197,.153,a,.034,.036,.031,.006)
         q.oval(.083*(i-2),.154,.312,.042,.035,.035,.008)
      }
      s.reduction=(x,y,z)=>y<.195&&y>.121?1:2
   }
   finishBlock(g,s,fine,g=>{
      const face=(x:number,y:number)=>q.front(x,y,.694,.532)
      for(const d of [-1,1]){
         for(let j=0;j<4;j++){
            const z=.023+.081*j
            ridge(g,s,t=>q.side(d,.187+.174*t,z+.047*t*t),.013,12,.862,.194)
            for(const a of [-1,1]){
               ridge(g,s,t=>q.side(d,.361+.111*t,z+.047+.046*a*t),.012,9,.839,.311)
            }
            ridge(g,s,t=>q.side(d,.099+.036*cos(t*2*PI),z+.026+.058*sin(t*2*PI)),.0086,15,.975,.106)
         }
         for(let j=0;j<3;j++){
            ridge(g,s,t=>q.side(d,.192+.05*j+.19*t-.082*t*t,.357+.235*t),.0115,11,.886,.21)
         }
         ridge(g,s,t=>q.side(d,.187+.055*t,.017+.333*t),.009,15,.94,.053)
      }
      for(let j=-2;j<=2;j++){
         ridge(g,s,t=>face(.067*j+.047*cos(PI*2*t),.099+.032*sin(PI*2*t)),.009,18,.947,.067)
         ridge(g,s,t=>face(j*(.061+.019*t),.166+.152*t),.009,11,.888,.37)
      }
      g.set(0,.014,.117,0)
      const bar=(x:number,z:number,w:number)=>g.box(x,-.006,z,w,.014,.029,0xe1d9c9,Tex.Granite)
      bar(0,0,.223)
      for(const a of [-1,1])for(const b of [-1,1])bar(.07*a,.056*b,.077)
      g.set()
   })
},8.5)

// Open channel at Geonchunmun. The north and west gates have a
// forward face over the opening, with a shallow framed floral cut.
function plain(closed:boolean){
   return carving(closed?'궁문 꽃 누조':'건춘문 홈 누조',(g,fine)=>{
      const w=.243,y=.454,z=.531,n=fine?17:6
      const section=(i:number)=>{
         const a=i/n*PI
         return [-.102*cos(a),y-.288*sin(a)]
      }
      for(const d of [-1,1])g.box(d*(w+.102)*.5,y*.5,z*.5,w-.102,y,z,0xffffff,Tex.Granite)
      for(let j=0;j<n;j++){
         const [x,u]=section(j),[b,v]=section(j+1)
         g.quad([x,u,0],[x,u,z],[b,v,z],[b,v,0],0xe2dfd9,Tex.Granite)
         if(!closed)g.quad([x,0,z],[b,0,z],[b,v,z],[x,u,z],0xffffff,Tex.Granite)
      }
      g.floor(0,0,z*.5,.204,z,0xfaf9f4,Tex.Granite)
      if(closed){
         g.box(0,y*.493,z+.015,.486,y,.042,0xffffff,Tex.Granite)
         g.set(0,0,z+.036)
         for(const d of [-1,1]){
            fluting(g,t=>[.214*d,.034+.377*t],.018,5,.027)
            fluting(g,t=>[-.21+.42*t,.221+d*.187],.018,5,.027)
            fluting(g,t=>[d*(.139-.111*t),.071+.086*t],.02,5,.196)
         }
         for(let j=0;j<6;j++){
            const a=j*PI/3
            fluting(g,t=>{
               const u=.073+.057*sin(PI*2*t),v=.047*cos(PI*2*t)
               return [u*cos(a)-v*sin(a),.251+v*cos(a)+u*sin(a)]
            },.022,fine?12:5,.083)
         }
         fluting(g,t=>[.037*cos(t*2*PI),.251+.037*sin(t*2*PI)],.026,9,.05)
         g.set()
      }
      g.unitBlock()
   },7)
}
const open=plain(false),flower=plain(true)
const spouts={head,folded,open,flower,towerChute}
export function waterSpout(g:Brush,k:keyof typeof spouts,x:number,y:number,z:number,w:number,h:number,d:number,a:number,fine:boolean){
   const block=spouts[k]
   g.part(fine?block.near:block.far,x+sin(a)*d*.458,y,z+cos(a)*d*.458,w,h,d,paint.stone,Tex.White,1,1,a)
}
