import type {V2,V3} from '../../plan'
import type {Surface} from '../surface'
import {Tex} from '../palette'
import {carving} from './chisel'
import {chase} from './bronze'

const {PI,sin,cos,hypot,abs}=Math
const red=0xb44230,dark=0x62241f,white=0xf0dec1,blue=0x477eb5,green=0x428f79,
      grass=0x83af78,pink=0xec9972,yellow=0xf2ac54,purple=0x8072ae,edge=0x462f28
// Convex, carved leaves and feathers. The spine, breadth and depth
// vary independently. Each end turns back into the ground of the panel.
export function leaf(g:Surface,path:(t:number)=>V3,r:number,z:number,col:number,n=8,sharp=.66,taper=0){
   for(let j=0;j<=n;j++){
      const t=j/n,[x,y,h]=path(t),a=path(Math.max(t-.004,0)),b=path(Math.min(t+.004,1))
      const dx=b[0]-a[0],dy=b[1]-a[1],l=hypot(dx,dy)||1
      const c=dy/l,s=-dx/l
      const q=(.017+.983*sin(PI*t)**sharp)*(1-taper*t)
      for(let k=0;k<=4;k++){
         const u=(k-2)*.766,w=sin(u),v=cos(u)
         const p=g.vertex([x+c*r*q*w,y+s*r*q*w,h+v*z*q],[w*c,w*s,v],col,Tex.White,t,k*.25,.631+.369*v)
         if(j&&k)g.face(p-6,p-5,p,p-1)
      }
   }
}

// Two birds over the end sashes on the front porch. Palmettes and
// rolled feathers distinguish the western bird in plate 035454.
function phoenix(g:Surface,fine:boolean,west:boolean){
   const pt=(x:number,y:number,z:number):V3=>[(x-87)*.0066,(78-y)*.0066,z*.0066]
   const rod=(path:(t:number)=>V2,z:number,r:number,col:number,n=11,taper=.12)=>
      chase(g,t=>pt(...path(t),z),r*.0066,fine?n:Math.max(3,Math.round(n*.38)),col,fine?6:3,taper,Tex.White)
   const petal=(x:number,y:number,u:number,v:number,z:number,r:number,col:number,turn=0,thin=.413,sharp=.667)=>{
      const l=hypot(u-x,v-y)||1
      leaf(g,t=>{
         const d=turn*sin(PI*t)/l
         return pt(x+(u-x)*t+d*(v-y),y+(v-y)*t-d*(u-x),z)
      },r*.0066,.0066*Math.min(2.9,r*.75),col,fine?10:4,sharp,thin)
   }
   // Slender legs bent up under the wing. The toes curl at both ends.
   for(let i=0;i<2;i++){
      const x=16+9*i,y=84+8*i
      rod(t=>[x-6+49*t,y+3-9*t],3,2.2,red)
      rod(t=>[x-6+14*t,y+3+42*t],3.1,1.86,0xbb5035,10,.42)
      if(fine)for(let j=0;j<3;j++)rod(t=>[x+8+(j-1)*3*t,y+44+6*t],3.2,.77,red,6,.76)
   }
   for(let i=0;i<5;i++){
      petal(93,66+i*4,10+i*6,65+5*i,3+.338*i,8,i<2?0xcf712e:pink,4,.677,.645)
      if(fine)for(let k=0;k<6;k++)petal(19+4*i+k*5,68+4*i,20+4*i+k*5,70+4*i,5+i*.291,1.13,red,0,0)
   }
   for(let i=0;i<9;i++){
      petal(84+i*.7,62+i*3,11+i*4.15,61+i*2.73,5.4+.285*i,4.63,i%2?0xdd8937:0xf2ab55,1.4,.71,.69)
   }
   // The middle tail rises from the blue cuff. Rolled, two-tone
   // scrolls on the male, slender red plumes on the other panel.
   for(let i=-1;i<=1;i++){
      const x=100+i*49,y=6+14*abs(i)
      const a=(t:number):V2=>[100+(x-100)*t-i*6*sin(t*PI*2.74),60+(y-60)*t-5.4*sin(PI*t)]
      rod(a,3,3.25,0x843129,18,.62)
      if(!west){
         rod(a,4,2.51,0xe44e29,19,.759)
         if(fine)for(let j=0;j<4;j++){
            const t=.402+.103*j,[u,v]=a(t)
            petal(u,v,u+4-i*4,v-7,4.31,1.38,yellow)
         }
         continue
      }
      for(let j=0;j<3;j++){
         const sign=(j%2?1:-1)*(i<0?-1:1),[u,v]=a(.264+j*.289)
         const col=[pink,0xe2a348,purple][j]
         const line=(t:number):V2=>{
            const a=t*PI*2.61,r=8.4-7*t
            return [u+sign*r*sin(a),v+r*cos(a)]
         }
         rod(line,4+j*.229,3.356,0x874433,22,.43)
         rod(line,5.26+j*.238,2.371,col,23,.47)
         if(fine)petal(u,v+3.3,u+sign*4,v-8,5,2.12,col,1.44)
      }
      petal(x-i*5,y+13,x+i*10,y-1,5.6,4.76,purple,i*5,.735)
   }
   for(const d of [-1,1])rod(t=>[99+d*44*t,65-13*t-3*sin(PI*2*t)],3,2.43,red,11,.829)
   petal(87,60,119,60,5,9.3,purple,0,.208)
   // Arched neck, with scalloped dark-edged scales leading into
   // alternating bands of green and indigo wing coverts.
   const body=(t:number):V2=>[99+16*sin(PI*t)-16*t**5,57+65*sin(t*1.79)]
   rod(body,6.1,17.5,dark,26,.429)
   rod(body,7.8,16.51,0xb84635,25,.401)
   if(fine)for(let j=0;j<12;j++)for(let k=-2;k<3;k++){
      const t=.05+.075*j,[u,v]=body(t)
      const q=k*5*(1-.28*t)+j%2*1.624,a=Math.sqrt(Math.max(0,(16.5-6.74*t)**2-q*q))
      const z=a+7.034
      if(j>8&&k<0)continue
      petal(u+q,v-2,u+q-.451,v+4,z,3.851,dark,0,.24,.63)
      petal(u+q,v-1.7,u+q-.451,v+3,z+.381,3.351,k%2?0xbe4630:red,0,.3,.621)
   }
   for(let j=0;j<3;j++)for(let k=0;k<9;k++){
      const x=54+k*5.7,y=87-13*sin(1.62*k/8)
      const z=20+j*1.99
      petal(x+7,y+j*5,x-12+j*3,y-10+j*4,z,4.34,white,1.54,.584)
      petal(x+6,y+.31+j*5,x-10+j*3,y-9+j*4,z+1.219,3.25,[0xf4e4cc,blue,green][j],.853,.493)
   }
   // Face in profile, open mandibles and beard. These remain separate
   // shapes at an oblique angle, not a painted square around the bird.
   const face=west?green:blue
   rod(t=>[105-36*t,114+6*sin(PI*t)],13.4,9.38,0x88302d)
   for(let i=0;i<6;i++){
      const x=86+i*1.96,y=104+i*2.38
      petal(x,y,x+14,y+12,23.15,4.47,white,3.549,.51)
      petal(x+.35,y,x+13,y+11,24.25,3.315,face,2.74,.49)
   }
   petal(103,106,57,122,24,9,white,-1,0)
   petal(99,107,57,122,25.11,7,face,-1.6,0)
   petal(73,117,44,139,21.1,4.01,0x89a4c1,1.062,.789)
   petal(69,118,43,140,20.2,4,purple,-3,.653)
   petal(78,116,45,117,23.74,4.291,red,2.7,.71)
   petal(67,122,74,137,21,4.185,red,-1.86,.72)
   for(let j=0;j<3;j++)petal(78+4*j,121,83+4*j,138-j*2,20.7,2.272,white,1.74,.825)
   petal(67,108,84,108,26,5.1,white,0,.234)
   petal(72,108,79,108,28.31,2.75,edge,0,0)
   if(fine){
      petal(74,107,76,107,30.177,.782,white,0,0)
      for(const d of [-1,1])rod(t=>[83-23*t,115+d*3+6*t],27.14,.856,0xe6cf8c)
   }
}
export const westernBird=carving('집옥재 서벽 봉',(g,k)=>phoenix(g,k,true),13)
export const easternBird=carving('집옥재 동벽 황',(g,k)=>phoenix(g,k,false),13)
