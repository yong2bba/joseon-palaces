import type {V2,V3} from '../../plan'
import {Tex} from '../palette'
import {carving,curl} from './chisel'
import {fluting} from './stone-bands'
import {chase} from './bronze'

const {PI,cos,sin,sqrt}=Math
const stone=0xffffff,half=.1725

// Central stair, 2016 sheets 460, 462. Local Z points down the stair.
// The lower step continues underneath the entire patterned stone.
// One relief turned left or right, leaving the plain spiral in the passage.
export const bookScroll=carving('주합루 계단 소맷돌 구름과 연화 법수',(g,fine)=>{
   const z=1.326,r=.171,n=fine?34:13
   const h=(t:number)=>.339+.869*sqrt(1-t*t)
   const P=(s:number,t:number,v:number):V3=>[s*half,h(t)-v,t*1.176]
   g.box(0,.094,.746,2*half,.188,1.492,stone,Tex.Granite,.118,.68)
   g.box(0,.255,.747,2*half+.007,.172,1.495,stone,Tex.Granite,.147,.64)
   for(let j=0;j<n;j++){
      const a=sin(.5*PI*j/n),b=sin(.5*PI*(j+1)/n)
      g.quad(P(-1,a,0),P(-1,b,0),P(1,b,0),P(1,a,0),stone,Tex.Granite,.081,.195)
      for(const s of [-1,1]){
         g.quad(P(s,a,h(a)-.327),P(s,b,h(b)-.327),P(s,b,0),P(s,a,0),stone,Tex.Granite,.062,.623)
      }
      const m=(s:number,t:number):V3=>[s*half,.513+r*sin(t),z+r*cos(t)]
      const u=2*PI*j/n,v=2*PI*(j+1)/n
      g.quad(m(1,u),m(1,v),m(-1,v),m(-1,u),stone,Tex.Granite,.057,.154)
      for(const s of [-1,1])g.tri([s*half,.513,z],m(s,u),m(s,v),stone,Tex.Granite,.139,.139)
   }
   const roll=(a:number,x:number,radius:number):V3=>[x,.513+radius*sin(a),z+radius*cos(a)]
   if(fine)for(const k of [-1,1]){
      for(let j=0;j<8;j++){
         const lo=(j+1)*.169-.532
         chase(g,t=>roll(lo+.282*t,k*.052*cos(PI*(t+j)),.175+.005*sin(2*PI*t)*k),.012,8,stone,4,.056,Tex.Granite)
      }
      for(const x of [.067,.125,.143])
        chase(g,t=>roll(2*PI*t,k*x,r+.001),.0064,27,stone,4,0,Tex.Granite)
   }
   const pen=(f:(t:number)=>V2,w:number,m=14,q=.08)=>fluting(g,f,w,fine?m:Math.max(5,Math.ceil(m*.47)),q,.924,Tex.Granite,fine?4:3)
   g.set(0,.174,1.496)
   // Blossom on the head of the post. Long and short petals alternate.
   for(let j=0;j<16;j++){
      const a=PI*j/8
      const len=j%2?.094:.127
      pen(t=>{
        const d=.021+len*sin(PI*t),x=.011*sin(2*PI*t)
        return [d*sin(a)+x*cos(a),d*cos(a)-x*sin(a)]
      },.009,12)
   }
   if(fine)for(const k of [-1,1]){
      pen(t=>[(t-.5)*.634*.5,k*.148],.01,2);pen(t=>[k*.155,(t-.5)*.302],.01,2)
   }
   for(const k of [-1,1]){
      g.set(k*half,0,0,k*PI/2)
      pen(t=>[-k*1.15*sin(t*PI/2),.34+.846*cos(t*PI/2)],.011,24)
      pen(t=>{
         const [u,v]=curl(t,0,1.29)
         return [-k*(z+.151*u),.511+.148*v]
      },.017,32,.217)
      if(k<0||!fine)continue
      const edge=(f:(t:number)=>V2,r=.01,m=14)=>pen(t=>{const [u,y]=f(t);return [-u,y]},r,m)
      for(const y of [.157,.337])edge(t=>[1.487*t,y],.012,4)
      for(let j=0;j<4;j++){
         const c=(j+.5)*.292
         for(const s of [-1,1])edge(t=>[c+.119*cos(PI*t),.251+s*.064*sin(PI*t)],.009)
         for(const s of [-1,1])edge(t=>[c+.04*s+.032*cos(2*PI*t),.248+.028*sin(2*PI*t)],.008)
         edge(t=>[(j+1)*.292,.156+.181*t],.011,3)
      }
      for(let j=0;j<5;j++)edge(t=>{
         const a=.4*PI*j+.99*PI*(t-.5),m=.058+.052*sin(PI*t)
         return [1.332+m*sin(a),.17+m*cos(a)]
      },.014)
      // Irregular staggered banks of ruyi clouds. Clip the peripheral
      // lobes at the offset line just inside the curved top rail.
      for(let row=0;row<5;row++)for(let j=0;j<6;j++){
         const u=.121+j*.186+.052*(row%2)+.013*sin(j+row*32)
         const y=.431+row*.156+.009*cos(j*24+row),a=(j+row)*2.67
         if(h((u+.056)/1.176)<y+.09)continue
         for(let k=0;k<3;k++)edge(t=>{
            const phi=a+2*PI*k/3
            const [x,v]=curl(t,phi-1.512,1.187)
            return [u+.051*cos(phi)+x*.052,y+.044*sin(phi)+v*.041]
         },.0095,17)
      }
   }
   g.set()
},9)

// Eosumun. Flat shoe under a slightly narrower upright stone. The three
// comma tails on the round end radiate from a small, six-petalled flower.
// The scroll and the cloud belong to different fields of the same slab.
export const fishGateScroll=carving('어수문 방승과 구름·삼태극',(g,fine)=>{
   const n=fine?32:13,r=.161
   const dz=(u:number)=>u-.91
   const roll=.69,h=.402,y=h+.204,top=(t:number)=>h+.998*Math.pow(1-t**2.6,.892)
   const P=(k:number,u:number,v:number):V3=>[k*r,v,dz(u*1.465)]
   g.box(0,.078,0,.351,.156,1.82,stone,Tex.Granite,.135,.762)
   g.box(0,.272,0,.343,.245,1.817,stone,Tex.Granite,.135,.769)
   g.box(0,.394,-.003,.332,.021,1.808,stone,Tex.Granite,.135,.827)
   for(let i=0;i<n;i++){
      const a=i/n,b=(i+1)/n
      g.quad(P(-1,a,top(a)),P(-1,b,top(b)),P(1,b,top(b)),P(1,a,top(a)),stone,Tex.Granite,.151,.057)
      for(const k of [-1,1])g.quad(P(k,a,h),P(k,a,top(a)),P(k,b,top(b)),P(k,b,h),stone,Tex.Granite,.079,.71)
      const e=(k:number,t:number):V3=>[k*r,y+.204*sin(t*2*PI),roll+.204*cos(t*2*PI)]
      g.quad(e(1,a),e(1,b),e(-1,b),e(-1,a),stone,Tex.Granite,.04,.141)
      for(const k of [-1,1])g.tri([k*r,y,roll],e(k,a),e(k,b),stone,Tex.Granite,.12,.169)
   }
   g.quad(P(-1,0,h),P(1,0,h),P(1,0,top(0)),P(-1,0,top(0)),stone,Tex.Granite)
   for(const k of [-1,1]){
      g.set(r*k,0,0,k*PI*.5)
      const pen=(f:(t:number)=>V2,w=.014,m=14,taper=.091)=>{
         fluting(g,t=>{const [z,y]=f(t);return [-k*z,y]},w,fine?m:Math.ceil(m*.47),taper,1,Tex.Granite,fine?4:3)
      }
      for(let j=0;j<3;j++){
         const a=j*PI*2/3
         pen(t=>{const q=a+t*PI*1.841,b=.079
            return [roll+b*(cos(a)+cos(q)),y+b*(sin(a)+sin(q))]},.014,23)
      }
      pen(t=>[roll+.176*cos(2*PI*t),y+.176*sin(2*PI*t)],.012,27,.012)
      pen(t=>[dz(.054+t*1.337),top(t*.956)-.041],.014,23)
      pen(t=>[dz(.053),.453+t*.903],.012,3)
      if(fine)for(let j=0;j<6;j++)pen(t=>{
         const a=j*PI/3+t*PI*2
         return [roll+.027*cos(j*PI/3)+.013*cos(a),y+.027*sin(j*PI/3)+.013*sin(a)]
      },.007,10)
      if(k<0)continue
      for(const [dx,dy] of [[0,.076],[0,-.074],[.141,.003],[-.141,.003],[.179,.105],[-.179,.105],[.217,-.127],[-.217,-.127]]){
         if(!fine&&Math.abs(dx)>.159)continue
         const m=Math.abs(dx)>.165?.069:.094
         pen(t=>{const [u,v]=curl(t,dx>=0?2.6:.54,dx>=0?1.357:-1.357)
            return [dx-.344+m*u,.881+dy+m*v]},fine?.024:.029,19,.29)
      }
      for(const s of [-1,1])for(const j of [-1,1]){
         pen(t=>[-.344+s*(.175+.213*t-.045*t*j),.886+j*(.14-.022*t+.062*sin(PI*t))],.017,13,.646)
         pen(t=>[-.344+s*(.116+.262*t-.045*t*j),.886+j*(.06-.09*sin(t*PI)+.053*t)],.018,13,.66)
      }
      if(fine)for(const [u,v,s] of [[.063,1.345,-1],[.063,.457,1],[1.293,.457,1]]){
         pen(t=>[dz(u)+(.142+.025*sin(3*PI*t))*cos(t*PI/2)*(u<1?1:-1),v+(.144+.026*sin(3*PI*t))*sin(t*PI/2)*s],.012)
      }
      // A band of interlaced lozenges (bangseung), echoed on the
      // narrow front. Leave the bed below it undecorated.
      g.set(k*.172,0,0,k*PI/2)
      for(const h of [.166,.382])pen(t=>[dz(.013+1.787*t),h],.009,3)
      for(let j=0;j<7;j++){
         const u=-.772+j*.257
         for(const a of [-1,1])for(const b of [-1,1]){
             pen(t=>[u+a*(.012+.122*t),.275+b*(.104-.104*t)],.017,3)
             if(fine)pen(t=>{
                const [x,y]=curl(t,.633,1.144)
                return [u+a*(.053+.044*x),.275+b*(.032+.024*y)]
             },.01,13)
         }
      }
   }
   g.set(0,0,.91)
   for(const a of [-1,1])for(const s of [-1,1])fluting(g,t=>[a*(.004+.154*t),.272+s*(.111-.104*t)],.016,3)
   g.set()
},11)
