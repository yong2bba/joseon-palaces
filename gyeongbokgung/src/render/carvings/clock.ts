import type {Brush} from '../brush'
import {Tex} from '../palette'
import {carving} from './chisel'
import {chase} from './bronze'

const {cos,sin,PI}=Math
const trim=0x504335,gilt=0xb89861,ink=0x372d26
// 1894 sketch. The long hand points up. Four o'clock is illustrative.
// Turn the local wheel (axis y) to face out along the facade normal.
const ring=carving('종각 시계 테와 바늘',(g,fine)=>{
   const n=fine?72:32
   g.lathe(0,0,0,fine?[[1.318,-.021],[1.319,.056],[1.304,.078],[1.275,.084],[1.235,.072],
      [1.19,.091],[1.15,.083],[1.135,.068],[1.135,-.008],[1.313,-.014]]:[
      [1.314,-.024],[1.314,.067],[1.131,.066],[1.131,-.008]],n,trim,Tex.Bronze)
   if(fine)g.lathe(0,0,0,[[1.226,.07],[1.218,.096],[1.197,.098],[1.183,.078]],n,gilt,Tex.Bronze)
   for(const [a,length,r,y] of [[0,1.011,.026,.083],[2*PI/3,.688,.049,.039]]){
      const c=cos(a),s=sin(a)
      chase(g,t=>[(t*length-.152*(1-t))*s,y,(-t*length+.152*(1-t))*c],r,fine?6:1,ink,fine?8:4,.526)
      if(fine)chase(g,t=>{
         const b=2*PI*t,h=length*.681+.102*sin(b),w=r*1.39*cos(b)
         return [s*h+c*w,y,s*w-c*h]
      },r*.45,20,ink,6,0)
   }
   g.lathe(0,0,0,[[.083,.001],[.096,.097],[.081,.124],[0,.124]],fine?30:9,ink,Tex.Bronze)
   if(fine)g.lathe(0,0,0,[[.047,.12],[.051,.132],[.029,.148],[0,.149]],24,gilt,Tex.Bronze)
},25)
const knob=carving('종각 모서리 장식',(g,fine)=>{
   g.lathe(0,0,0,fine?[[.071,0],[.08,.064],[.061,.097],[.056,.139],[.031,.177],[.026,.384],
      [.046,.395],[.05,.429],[.035,.435],[.081,.488],[.073,.537],[.038,.576],[0,.603]]:
      [[.069,0],[.028,.326],[.078,.503],[0,.59]],fine?16:8,trim,Tex.Bronze)
},20)
export function dial(g:Brush,y:number,fine:boolean){
   g.stamp(fine?ring.near:ring.far,[0,y,-.062],[1,0,0],[0,0,1],[0,-1,0],0xffffff)
}
export function clockCorner(g:Brush,x:number,y:number,z:number,fine:boolean){
   g.part(fine?knob.near:knob.far,x,y,z,1,1,1,0xffffff)
}
