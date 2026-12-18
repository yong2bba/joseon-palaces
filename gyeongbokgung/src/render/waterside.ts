import type {Ground,V3} from '../plan'
import type {Brush} from './brush'
import {Tex,paint as p} from './palette'
import {cascade} from './carvings/cascade'
import {rocks} from './carvings/garden-stone'
import {dialBowl} from './carvings/sundial'
import {gardenDial,peonyFoot,cloudSpout} from './carvings/moon-pond'
import {dragonHead} from './carvings/yongdu'
import {fishGateScroll} from './carvings/library-stone'
import {carp,inletBloom,outlet} from './carvings/pond'
const {sin,cos,PI}=Math
const red=0xb53825,oak=0x895335
const select=(piece:typeof dragonHead,fine:boolean)=>fine?piece.near:piece.far

// Dong-A panel 2280. The short shelter is towards the prow.
// A gold dragon with two green swept horns tops the built-up bow.
function royalBoat(g:Brush,q:Ground,fine:boolean){
   const [a,b]=q.points,w=Math.hypot(a[0]-b[0],a[1]-b[1]),r=w/2
   const x=-w*.167,l=w*.103,d=.619
   for(const k of [-1,1]){
      const m=x+l*k,n=d*k
      for(const s of [-1,1]){
         g.pin(m,1.183,d*s,.075,1.807,.075,red,Tex.Wood)
         g.pin(x+l*.38*k,.441,d*s,.049,.541,.042,red)
         g.pin(m,.441,d*.32*s,.043,.557,.046,red)
      }
      for(const y of [.328,.714,2.054]){
         g.pin(m,y,0,.073,.076,d*2,red,Tex.Wood)
         g.pin(x,y,n,2*l+.068,.076,.073,red,Tex.Wood)
      }
      const edge=(u:number,v:number):V3=>{
         const h=2.091+.317*v-.029*v*v
         return [x+(l+.124)*u*(1-.777*v),h,n*1.196*(1-.84*v)]
      }
      g.quad(edge(-1,0),edge(1,0),edge(1,1),edge(-1,1),0xb68757,Tex.Straw,3,1)
      g.quad([m+.124*k,2.091,-.742],[m+.124*k,2.091,.742],[x+.185*k,2.379,.118],[x+.185*k,2.379,-.118],0xb68757,Tex.Straw,3,1)
   }
   g.pin(x,2.372,0,.383,.047,.261,p.umber)
   g.lathe(x,2.389,0,[[.106,0],[.069,.046],[.082,.087],[.048,.134],[.002,.153]],8,0xd1ac64)
   for(let j=0;j<3;j++){
      g.pin(-r+.088-j*.047,.86+j*.119,0,.461,.163,.867,oak,Tex.Wood)
      g.pin(-r+.087-j*.047,.896+j*.119,0,.49,.033,.883,0xc39154,Tex.Wood)
   }
   g.part(select(dragonHead,fine),-r-.086,1.04,0,.739,.793,1.382,0xefbd62,Tex.White,1,1,-PI/2)
   if(fine)for(const s of [-1,1]){
      for(let j=0;j<5;j++){
         let prev:V3=[-r+.131,1.27,s*.243]
         for(let k=1;k<=5;k++){
            const u=k/5,t:V3=[-r+.131+.491*sin(u*1.974)+.043*j*u,1.27+u*(.873-.097*j),s*(.243+.139*u+.035*j*u)]
            g.beam(prev,t,.147-.141*u,.156-.152*u,j===0?0x4c7c61:0x287361,'wood');prev=t
         }
      }
      g.ball(-r-.143,1.462,s*.319,.076,.073,.054,0x8a4a23)
      g.ball(-r-.157,1.469,s*.344,.053,.059,.041,0xf9dd83)
      g.ball(-r-.17,1.465,s*.373,.032,.03,.016,p.ink)
      for(let i=0;i<4;i++){
         const x=-r-.612+.066*i
         g.beam([x,1.525,s*.199],[x-.033,1.403,s*.193],.023,.026,0xf5d899,'wood')
      }
      let prev:V3=[-r-.52,1.503,s*.142]
      for(let j=1;j<=12;j++){
         const u=j/12,t:V3=[-r-.52-u*.474,1.512+.113*sin(5.88*u),s*(.142+.336*u)]
         g.beam(prev,t,.021,.021,0x833d2d,'wood');prev=t
      }
      g.ball(-r-.573,1.534,s*.139,.056,.061,.046,red)
      g.ball(-r-.966,1.46,s*.48,.054,.056,.053,0xe0ad53)
   }
}

export function ornament(g:Brush,q:Ground,fine:boolean){
   if(q.kind==='cascade'){
      g.part(select(cascade,fine),0,0,0,q.width!/6.89,q.height!/2.74,1,0xffffff,Tex.White,0,0)
      return
   }
   if(q.kind==='boat')return royalBoat(g,q,fine)
   if(q.style==='time'){
      g.part(select(gardenDial,fine),0,0,0,1,1,1,0xc5b593)
      return dialBowl(g,fine)
   }
   if(q.style==='moon'){
      const north=q.name!.includes('북')
      g.part(select(peonyFoot,fine),0,0,0,1,1,1,0xf0eadf)
      g.part(select(rocks[north?0:1],fine),0,.544,0,.821,north?1.263:1.112,.737,0x817669,Tex.White,1,1,north?-1.149:2.183)
      return
   }
   if(q.style==='cloud'){
      for(const s of [-1,1])g.pin(.117*s,.185,-.384,.079,.198,.37,p.granite,Tex.Granite)
      g.pin(0,.131,-.384,.167,.069,.371,p.shadeStone,Tex.Granite)
      g.part(select(cloudSpout,fine),0,.001,0,1,1,1,0xe9dec3)
      return
   }
   if(q.style==='aeryeon'){
      // Double ledges below the two very tall, rough stones.
      for(const [w,h,y] of [[1.013,.14,.062],[.967,.121,.188],[.792,.292,.361],[.968,.098,.546],[1.017,.177,.672]]){
         g.pin(0,y,0,w,h,w*.916,y>.6?p.stone:p.granite,Tex.Granite,.723,.18)
      }
      const east=q.name?.includes('동')
      g.part(select(rocks[1],fine),0,.703,0,east?.838:.746,east?1.649:1.56,.941,0x8b806e,Tex.White,1,1,east?.646:3.345)
      g.part(select(rocks[1],fine),east?-.148:.158,.718,0,.438,1.036,.621,0x837c70)
      return
   }
   if(q.style==='eosu'){
      // The two carved outer faces are handed, the backs are plain.
      g.part(select(fishGateScroll,fine),0,0,0,q.facing!,1,1,p.stone)
      g.pin(0,-.118,.995,.35,.235,.458,p.stone,Tex.Granite)
      g.pin(0,-.187,-.008,.344,.362,1.793,p.shadeStone,Tex.Granite)
      return
   }
   if(q.style==='fish'){
      g.pin(0,.213,0,q.width!,.341,.462,p.granite,Tex.Granite,.79,.341)
      g.part(select(carp,fine),0,.107,.252,.33,.2,.046,0xffffff)
      return
   }
   if(q.style==='dragon'){
      for(const s of [-1,1])g.pin(s*.327,.138,0,.278,.271,.567,p.granite,Tex.Granite)
      g.pin(0,.251,.017,.396,.41,.396,p.granite,Tex.Granite)
      g.part(select(inletBloom,fine),0,.059,.226,.345,.39,.025,0xffffff)
      g.part(select(outlet,fine),0,-.55,.519,.442,.587,.783,p.granite)
      g.pin(0,-.335,.194,.277,.412,.105,p.shadeStone,Tex.Granite)
      g.pin(0,-.244,.267,.218,.077,.033,p.dark)
      g.pin(0,-.331,.601,.206,.017,.426,p.shadeStone,Tex.Granite)
      return
   }
   if(q.style!=='landing')return
   g.lathe(0,0,0,[[2.622,-.071],[2.622,.268],[2.637,.275],[2.637,.319],[.004,.326]],8,p.stone,Tex.Granite)
   g.lathe(0,.33,0,[[2.211,-.019],[2.216,.008],[2.216,.026],[.001,.026]],8,0x979059,Tex.Moss)
   for(let j=0;j<8;j++){
      const a=(j+.5)*PI/4,b=a+PI/4
      const xy=(t:number,y:number):V3=>[2.104*sin(t),y,2.104*cos(t)]
      for(const h of [.412,.938])g.beam(xy(a,h),xy(b,h),.092,.102,red,'cube',Tex.Wood)
      g.beam(xy(a,.319),xy(a,1.042),.109,.109,p.red,'cube',Tex.Wood)
      if(fine)g.lathe(2.104*sin(a),1.029,2.104*cos(a),[[.071,0],[.079,.018],[.051,.053],[.009,.104]],8,red)
   }
}
