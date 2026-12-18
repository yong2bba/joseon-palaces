import type {V3} from '../../plan'
import {Tex} from '../palette'
import {carving,curl} from './chisel'
import {chase} from './bronze'
const {PI,sin,cos}=Math
const vermilion=0xbc4b32,white=0xe7d5ae,green=0x408571,gold=0xd69f48,navy=0x484e8a

// The strip is not a painted board. Space between the bodies and clouds
// stays open to the underside of the court gate. References 4-333..337.
export const pearl=carving('어수문 여의주와 청룡·황룡 투각',(g,fine)=>{
   const ray=(f:(t:number)=>V3,r:number,c:number,n=12,taper=.18)=>
       chase(g,f,r,fine?n:Math.ceil(n*.48),c,fine?6:4,taper,Tex.Wood)
   const ring=(x:number,y:number,z:number,r:number,rx:number,ry:number,c:number)=>
       ray(t=>[x+rx*cos(t*PI*2),y+ry*sin(t*PI*2),z],r,c,18,0)
   const eye=(x:number,y:number,z:number,r:number,c:number)=>{
       ray(t=>[x,y,z+.013*t],r,c,2,.194)
       ring(x,y,z+.015,r*.646,.52*r,.47*r,c)
   }
   // A flaming jewel hangs between the lifted muzzles.
   eye(0,.137,.034,.052,vermilion)
   ring(0,.137,.067,.009,.048,.044,gold)
   for(const k of [-1,1]){
      ray(t=>[k*(.039+.029*sin(t*PI)+.017*t),.147+t*.104,.053],.016,vermilion,10,.89)
      ray(t=>[k*(.022+.016*sin(PI*2*t)),.17+t*.091,.06],.011,gold,8,.97)
      const scale=k===1?0x3a76a3:0xce9143
      for(let i=0;i<10;i++){
         const x=k*(.074+i*.105),y=i%2?.219:.067
         const c=[0xb58252,green,0x97ad8a,navy,0x488497][i%5]
         ray(t=>{
            const [u,v]=curl(t,.183*i,1.361)
            return [x+.119*k*u,y+.072*v,-.025]
         },.032,c,19)
         if(fine)ray(t=>{
            const [u,v]=curl(t,.183*i,1.361)
            return [x+.119*k*u,y+.072*v+.012,.005]
         },.007,white,16,.81)
      }
      const body=(t:number):V3=>[k*(.203+.838*t),.153+.117*sin(PI*(4.228*t-.548))+.019*t,.021+.023*cos(9*t)]
      ray(body,.065,scale,39,.59)
      ray(t=>{const [x,y,z]=body(t);return [x,y-.036*(1-.657*t),z+.036*(1-.556*t)]},.016,vermilion,39,.49)
      if(fine)for(let j=0;j<17;j++)ray(t=>{
         const v=(j+.219+.55*t)/17,[x,y,z]=body(v),d=1-.621*v
         return [x+.022*k*sin(PI*t)*d,y+.039*d*cos(PI*t),z+.056*d]
      },.0041,white,6,.114)
      // Brow, snout, lower jaw, fangs, branching antler and flowing mane.
      ray(t=>[k*(.228-.099*t),.086+.149*t-.057*t*t,.072],.057,green,11,.063)
      ray(t=>[k*(.166-.081*t),.151+.016*sin(t*PI),.071],.038,vermilion)
      ray(t=>[k*(.187-.095*t),.107-.031*sin(PI*t),.061],.018,white)
      eye(k*.165,.166,.116,.024,white)
      eye(k*.158,.164,.134,.013,0x241e28)
      for(let j=0;j<5;j++){
         const y=.153+.016*j
         ray(t=>[k*(.184+.153*t+.013*sin(PI*2*t)),y+.081*t-.032*j*t,.061],.017,j%2?0x518599:0x72a589,9,.873)
      }
      ray(t=>[k*(.174+.137*t),.193+.113*t*t,.072],.014,white,9,.808)
      ray(t=>[k*(.188+.148*t),.213+.046*t,.076],.014,white,7,.829)
      ray(t=>[k*(.092+.108*t),.143-.097*t+.044*sin(2.91*t*PI),.114],.007,gold,16,.642)
      if(fine){
         for(let j=0;j<3;j++)ray(t=>[k*(.109+j*.019-.006*t),.133-.031*t,.099],.007,white,3,.923)
         ray(t=>[k*(.128+.109*t),.182+.027*sin(t*PI),.134],.009,navy,9,.858)
         for(const i of [0,1]){
             const u=.361+i*.39
             ray(t=>[k*(u+.093*t),.238-.175*t,.055],.019,green)
             for(let j=0;j<4;j++)ray(t=>[k*(u+.093+.043*t*cos(j*1.34)),.063-.036*t+.036*t*sin(j*1.34),.061+.013*t],.007,white,5,.897)
         }
      }
   }
},8)

// A paired S scroll springs from the centre rail of the openwork
// reinforcement on both faces of a post. Local X is across the panel.
export const brace=carving('어수문 용지판 당초',(g,fine)=>{
   for(const k of [-1,1]){
      const stem=(t:number):V3=>{
         const [x,y]=curl(t,k<0?.777:2.365,k*1.271)
         return [k*.108+.141*x,.09*y-.006,0]
      }
      chase(g,stem,.023,fine?27:13,green,fine?6:4,.198,Tex.Wood)
      for(const s of [-1,1]){
         if(fine)chase(g,t=>{const [u,v]=stem(t);return [u,v,s*.021]},.004,24,0x9ac59a,4,.076,Tex.Wood)
         chase(g,t=>[k*.141*sin(t*PI),s*(.047+.084*t),0],.014,9,green,5,.47,Tex.Wood)
      }
   }
   chase(g,t=>[0,-.142+.284*t,0],.019,3,0x588d6e,5,.098,Tex.Wood)
},8)
