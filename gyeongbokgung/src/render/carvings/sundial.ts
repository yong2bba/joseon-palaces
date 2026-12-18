import type {Brush} from '../brush'
import type {Building,V3} from '../../plan'
import {clamp} from '../../measure'
import {type Surface,sub,mul,unit,cross} from '../surface'
import {Tex,paint} from '../palette'
import {chase} from './bronze'
import {carving} from './chisel'
import {dial} from './garden-stone'

const {cos,sin,PI,tan,acos,asin}=Math
const rad=PI/180,latitude=(37+39/60+15/3600)*rad,obliquity=23.46*rad
const brass=0xb48247,copper=0x895337,brown=0x623f2c,silver=0x61574b
const lip=.121,R=.095

// The gnomon terminates at the centre. Follow the opposite of the
// sun vector to the inside of the hemisphere in palace coordinates.
// Date curves coincide in pairs, with one at each of the solstices.
function lining(g:Surface){
   const paint=(path:(t:number)=>V3,width:number,n:number)=>{
      for(let j=0;j<=n;j++){
         const t=j/n,a=path(t),p=path(clamp(t-.001)),q=path(clamp(t+.001))
         const v=unit(cross(sub(q,p),a)),normal=mul(a,-1)
         for(const d of [-1,1]){
            const r=R-.00034
            const k=g.vertex([r*a[0]+v[0]*d*width,lip+r*a[1]+v[1]*d*width,r*a[2]+v[2]*d*width],normal,silver,Tex.White,t,d)
            if(j&&d===1)g.face(k-3,k-1,k,k-2)
         }
      }
   }
   function shadow(hour:number,dec:number):V3{
      const v=cos(dec)*cos(hour)
      return [cos(dec)*sin(hour),-cos(latitude)*v-sin(latitude)*sin(dec),-sin(latitude)*v+cos(latitude)*sin(dec)]
   }
   const sunset=(d:number)=>acos(-tan(latitude)*tan(d))
   for(let i=0;i<13;i++){
      const dec=asin(sin(obliquity)*cos(PI*i/12))
      paint(t=>shadow((2*t-1)*sunset(dec),dec),i===0||i===6||i===12?.00037:.000235,56)
   }
   for(let k=-29;k<=29;k++){
      const angle=k*PI/48,low=Math.max(-obliquity,Math.atan(-cos(angle)/tan(latitude)))
      if(low<obliquity)paint(t=>shadow(angle,low+(obliquity-low)*t),k%4===0?.00033:.000215,14)
   }
}

const bowl=carving('일영대 앙부일구',(g,fine)=>{
   const n=fine?80:20,steps=fine?24:7
   const profile:number[][]=[]
   for(let j=0;j<=steps;j++){
      const a=.008+(1.513-.008)*j/steps
      profile.push([.099*sin(a),lip-.099*cos(a)])
   }
   profile.push([.12,.1155],[.122,.117],[.122,lip])
   g.lathe(0,0,0,profile,n,brass,Tex.Bronze)
   const inside:number[][]=[]
   for(let j=steps;j>=0;j--){
      const a=.017+(PI/2-.017)*j/steps
      inside.push([R*sin(a),lip-R*cos(a)])
   }
   g.lathe(0,0,0,inside,n,brass,Tex.Bronze)
   for(let i=0;i<=n;i++){
      const a=2*PI*i/n
      for(const r of [.122,R]){
         const x=r*sin(a),z=r*cos(a)
         const k=g.vertex([x,lip,z],[0,1,0],0xffffff,Tex.Compass,.5+x*4,.5-z*4)
         if(i&&r===R)g.face(k-3,k-1,k,k-2)
      }
   }
   if(fine)lining(g)
   const axis=(t:number):V3=>[0,lip-R*(1-t)*sin(latitude),R*(1-t)*cos(latitude)]
   chase(g,axis,.0048,8,0xd7a368,6,.961)
   if(fine)for(const side of [-1,1]){
      chase(g,t=>{
         const a=PI*(1.132-1.805*t),r=.0153*(1-.699*t)
         const z=.057+r*sin(a)
         return [side*(.0145+r*cos(a)),lip-.774*z,z]
      },.0034,23,brass,5,.28)
      chase(g,t=>{
         const z=.061-.054*t
         return [.028*(1-t)*side*(1+.159*sin(t*11)),lip-.779*z,z]
      },.0032,16,brass,6,.41)
   }
   g.lathe(0,0,0,[[.002,.01],[.013,.01],[.012,.016],[.005,.019]],fine?14:7,copper,Tex.Bronze)
},5)

const leg=carving('앙부일구 운룡각',(g,fine)=>{
   // Bent braces meeting under the drain and an oval mask at each foot.
   g.lathe(0,0,.109,[[.009,0],[.012,.001],[.012,.004],[.01,.007],[.003,.009]],fine?18:8,copper,Tex.Bronze,1.04)
   for(let i=0;i<10;i++){
      const p=(k:number,d:number,y:number):V3=>{
         const t=k/10
         return [d*(.006+.003*t),.014-.011*t**4+.003*y,.109*t]
      }
      g.quad(p(i,-1,1),p(i+1,-1,1),p(i+1,1,1),p(i,1,1),copper,Tex.Bronze)
      g.quad(p(i,1,0),p(i+1,1,0),p(i+1,-1,0),p(i,-1,0),brown,Tex.Bronze)
      g.quad(p(i,1,0),p(i,1,1),p(i+1,1,1),p(i+1,1,0),brown,Tex.Bronze)
      g.quad(p(i,-1,0),p(i+1,-1,0),p(i+1,-1,1),p(i,-1,1),brown,Tex.Bronze)
   }
   const z=.11
   g.box(0,.06,z,.019,.11,.009,copper,Tex.Bronze)
   g.box(0,.073,z-.002,.025,.079,.008,copper,Tex.Bronze)
   if(!fine)return
   for(const d of [-1,1]){
      chase(g,t=>[d*(.003+.0038*sin(t*18)),.013+.095*t,z+.0053],.0016,28,brown,4,.22)
      chase(g,t=>[d*(.012+.003*sin(t*21)),.019+.093*t,z+.003],.002,27,brass)
      chase(g,t=>[d*(.003+.006*cos(PI*t)),.004+.004*sin(t*PI),z+.011],.0017,9,brown)
      g.lathe(.005*d,.006,z+.004,[[.001,0],[.002,.002],[.001,.0027]],7,0xce955d,Tex.Bronze)
      chase(g,t=>[d*(.005+.004*cos(t*PI*1.5)),.006,z+.004+.004*sin(t*PI*1.5)],.0011,10,brass)
      chase(g,t=>[d*(.0064+.002*sin(14*t)),.012+.102*t,z+.0046],.0024,22,brass)
      chase(g,t=>[d*(.009+.0025*sin(22*t)),.008+.102*t,z+.0037],.0022,26,copper)
      chase(g,t=>[d*.004*sin(t*PI),.011+.009*t,z+.0054],.0018,10,copper)
      for(let i=0;i<2;i++)chase(g,t=>{
         const a=PI*(1.091+1.63*t),r=.008-.006*t
         return [d*(.01+r*cos(a)),.056+.037*i+r*sin(a),z+.0041]
      },.0022,18,brass)
      for(let i=0;i<3;i++)chase(g,t=>{
         const a=PI*(1.25*t-.271),r=.006+.004*t
         return [d*(.013+r*cos(a)),.047+.022*i+r*sin(a),z-.001]
      },.0032,14,brown)
      for(let j=0;j<4;j++){
         const start=.042+.019*j
         chase(g,t=>{
            const a=PI*(1.56*t-.47),r=.012-.008*t
            return [d*(.011+r*cos(a)),start+r*sin(a),z-.002]
         },.0033,14,copper,4,.31)
      }
      for(let i=0;i<2;i++)chase(g,t=>[d*(.004+.069*t),.114-.04*(1-t)**(2+i*2),z-.027*t*t],.0028,14,copper)
      chase(g,t=>[d*(.037+.016*cos(2*PI*t)),.106+.006*sin(t*2*PI),z-.005],.002,14,brass)
   }
},4)

export function sundial(g:Brush,b:Building,near:boolean){
   const [x,z]=b.center,h=b.platform
   g.origin(b)
   g.box(0,(h-.151)*.5,0,b.width-.09,h-.151,b.depth-.09,paint.stone,Tex.Blocks,1.88,.71)
   g.pin(0,h-.078,0,b.width,.151,b.depth,paint.stone,Tex.Paving,2,2)
   g.set(x,h,z)
   dial(g,{x,y:h,z,w:.395},near,true)
   g.set(x,h,z)
   dialBowl(g,near)
}

export function dialBowl(g:Brush,near:boolean){
   g.part(near?bowl.near:bowl.far,0,1.19,0,1,1,1,0xffffff)
   for(let i=0;i<4;i++)g.part(near?leg.near:leg.far,0,1.19,0,1,1,1,0xffffff,Tex.White,1,1,PI*(i+.5)/2)
}
