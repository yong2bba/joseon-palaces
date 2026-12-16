import type {Brush} from '../brush'
import type {Surface} from '../surface'
import {Tex} from '../palette'
import {carving} from './chisel'

const {sin,cos,sqrt,asin}=Math
// Three different trapezoids. Register the relief to the archivolt
// centre rather than to the rectangular extent of its bounding box.
const diameters=[.645,.51,.545]
const keys=diameters.map((width,i)=>{
   const r=i===0?2.5:1.75
   const angle=asin(width*.5/(r+.625))
   const shape=carving(['정면 용 종석','서협문 용 종석','동협문 용 종석'][i],(g,fine)=>{
      cell(g,fine?59:8,fine?56:8,Tex.KeyStone,i,(u,v)=>{
         const t=(u*2-1)*(angle-.001),q=r+.625*v
         return [q*sin(t),q*cos(t)-r]
      })
   },10)
   return {angle,shape}
})
export function keyWidth(x:number){return keys[x<0?1:x>0?2:0].angle}
export function archKey(g:Brush,x:number,h:number,z:number,fine:boolean){
   const {shape}=keys[x<0?1:x>0?2:0]
   g.part(fine?shape.near:shape.far,x,h,z+.016,1,1,1,0xdecfb7)
}

// Atlas coordinates are local to each cell. The half-width reveal of
// the lintel is .638 m and the whole slab measures 1.88 by .945 m.
function cell(g:Surface,m:number,n:number,layer:Tex,index:number,
   plan?:(u:number,v:number)=>[number,number]){
   const lintel=index<0
   for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
      const u=j/m,v=i/n
      const [x,y]=plan?plan(u,v):[u-.5,v]
      const s=lintel?x/1.88+.5:(index%2+.016+.968*u)*.5
      const t=lintel?.5+y/1.89:1-(Math.floor(index/2)+.984-.968*v)*.5
      const k=g.vertex([x,y,0],[0,0,1],0xffffff,layer,s,t)
      if(i&&j)g.face(k-m-2,k-m-1,k,k-1)
   }
}
const lintel=carving('광화문 협문 구름',(g,fine)=>{
   const q=fine?112:28
   cell(g,q,fine?32:7,Tex.StoneDoor,-1,(u,v)=>{
      // Parameterise the central part as an arc for a vertical tangent
      // at both springings. The two outer wings terminate on a flat bed.
      const t=(u-.5)*2
      const mid=Math.abs(t)<.75
      const x=mid?.638*sin(t*Math.PI/1.5):Math.sign(t)*(.638+(Math.abs(t)-.75)*1.208)
      return [x,.945*v+(1-v)*sqrt(Math.max(0,.638**2-x*x))]
   })
},12)
const fired=carving('건춘문 협문 용전돌',(g,fine)=>cell(g,fine?31:6,fine?19:4,Tex.KeyStone,3),11)
export function lintelRelief(g:Brush,grand:boolean,h:number,fine:boolean){
   if(grand)g.part(fine?lintel.near:lintel.far,0,h,.373,1,1,1,0xded4c2)
   else g.part(fine?fired.near:fired.far,0,h+.774,.371,.315,.197,1,0xc4ad91)
}
const fire=carving('광화문 여장 화문',(g,fine)=>cell(g,fine?43:5,fine?43:5,Tex.StoneDoor,2),10)
const lime=carving('광화문 여장 격자',(g,fine)=>cell(g,fine?23:5,fine?38:5,Tex.StoneDoor,3),10)
export function rampart(g:Brush,z:number,h:number,w:number,fine:boolean){
   const q=w/27
   for(let i=-6;i<=6;i++){
      const block=i%4===0?lime:fire
      g.part(fine?block.near:block.far,i*q*2,h+.019,z+Math.sign(z)*.208,q,.851,1,
        0xe1d7c5,Tex.White,1,1,z>0?0:Math.PI)
   }
}
