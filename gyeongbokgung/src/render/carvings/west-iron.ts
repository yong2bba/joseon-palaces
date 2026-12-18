import {Tex} from '../palette'
import {carving} from './chisel'
import {chase} from './bronze'
import {boss} from './hardware'

const {PI,sin,cos,abs}=Math
const rust=0x553534,metal=0x343833,edge=0x505651
// yt-22/23. Two five-lobed flowers carry a pin, link and round eye.
// The pin at the leaf is just below the one in the jamb.
export const catchRing=carving('숭정전 문고리와 배목',(g,fine)=>{
 for(const k of [-1,1]){
    const x=k*.046,y=-k*.004
    if(fine)for(let j=0;j<5;j++){
       const a=j*PI*.4
       boss(g,x+.016*sin(a),y+.016*cos(a),.002,.0086,.005,7)
    }
    boss(g,x,y,.004,.015,.013,fine?13:6)
    boss(g,x,y,.01,.01,.014,fine?11:6)
 }
 const n=fine?27:11
 chase(g,t=>[-.037+.041*cos(2*PI*t),-.011+.041*sin(2*PI*t),.023-.009*cos(2*PI*t)],.005,n,rust,6,.046,Tex.Iron)
 chase(g,t=>[.044+.013*sin(t*PI*1.5)-t*.066,-.008-.011*cos(t*PI*2.3),.013+.007*sin(t*PI*3.7)],.0027,n,metal,5,.056,Tex.Iron)
},7)

function vessel(lower:boolean){
 return carving('숭정전 '+(lower?'하':'상')+'월대 무쇠 드므',(g,fine)=>{
    const n=fine?52:21
    const section=lower?
       [[.338,.084],[.371,.095],[.417,.159],[.447,.247],[.481,.367],[.49,.466],
        [.482,.512],[.435,.56],[.374,.603],[.36,.615],[.362,.629],[.332,.629],[.334,.604],
        [.352,.582],[.436,.514],[.453,.466],[.399,.214],[.345,.142]]:
       [[.336,.1],[.36,.114],[.383,.171],[.457,.538],[.466,.558],[.484,.568],
        [.481,.582],[.458,.591],[.443,.585],[.434,.564],[.349,.166],[.317,.142]]
    g.lathe(0,0,0,[[.313,0],[.29,.061],[.282,.11],[0,.111]],n,metal,Tex.Iron)
    g.lathe(0,0,0,[[0,.079],...section,[0,.143]],n,metal,Tex.Iron)
    // A narrow strip of still water well below the out-turned lip.
    g.lathe(0,lower?.47:.48,0,[[lower?.451:.42,0],[0,0]],n,0x344440,Tex.Basin)
    for(let j=0;j<4;j++){
       const a=j*PI*.5+PI/4,h=lower?.39:.376,d=lower?.474:.427
       const point=(x:number,y:number,z:number):[number,number,number]=>[x*cos(a)+z*sin(a),y,z*cos(a)-x*sin(a)]
       const w=lower?.14:.086
       for(const s of [-1,1]){
          const x=w*s
          const top=point(x,h+.075,d-.002),base=point(x,h-.089,d-.025)
          for(const k of [-1,1]){
             const l=point(x+k*.041,h+.004,d+.003)
             g.tri(base,l,top,edge,Tex.Bronze)
             if(fine)chase(g,t=>point(x+.038*k*sin(PI*t),h+.074-.163*t,d+.002-.024*t),.007,7,edge)
          }
          chase(g,t=>point(x,h-.012+.038*cos(PI*2*t),d+.016+.042*sin(PI*2*t)),.011,fine?17:8,edge,6,0,Tex.Iron)
          chase(g,t=>point(x,h+.027,d-.051+.083*t),.016,4,metal,6,.1,Tex.Iron)
       }
       // Bent square lower handles, U-shaped upper ones.
       chase(g,t=>{
          const v=1-2*t
          const step=Math.max(0,Math.min(1,(abs(v)-.699)*6))
          return point(w*(lower?v*.798+Math.sign(v)*.211*step:v),h-.015-.114*(1-abs(v)**(lower?6:2)),d+.031+.024*(1-v*v))
       },.015,fine?31:12,0x494b43,7,.036,Tex.Iron)
    }
 },10)
}
export const shallow=vessel(false),round=vessel(true)
