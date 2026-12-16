import type {V3} from '../../plan'
import type {Brush} from '../brush'
import {Tex,paint,tint} from '../palette'
import {carving} from './chisel'
import {squareTurn} from './stone-bands'

// The small crossings are known in plan, not in elevation. No evidence
// for a procession of carved animals, or a second row of lotus drums.
const post=carving('어구 돌다리 모접은 난간주',(g,fine)=>{
   squareTurn(g,fine?[
      [.142,-.088],[.142,.187],[.138,.204],[.116,.229],[.106,.246,.023],
      [.099,.712,.021],[.118,.731],[.123,.776],[.112,.797],
      [.094,.802,.029],[.092,.823,.028],[.082,.842,.026],[.053,.857,.023]
   ]:[[.134,-.06],[.136,.207],[.102,.237],[.099,.704],[.117,.743],[.093,.842]])
},11)

// All gradients are cut at the actual change in bearing. In particular
// the continuous kerb goes down to the bank, under the end posts.
export function crossing(g:Brush,lod:number,w:number,d:number,y:(z:number)=>number,
                         runs:number,slabs:number,rails:boolean){
   const half=d/2,l=half-.7/1.35
   function along(x:number,v:number,h:number,b:number,depth:number,z:number,t:number,col:number){
      const Z=[z,...[-l,l].filter(u=>z<u&&u<t),t]
      for(let j=1;j<Z.length;j++){
         const a=Z[j-1],e=Z[j],p=y(a)+v,q=y(e)+v
         g.stamp('cube',[x,(p+q)*.5,(a+e)*.5],[b,0,0],[0,h,0],[0,q-p,e-a],col,Tex.Granite,b,depth)
      }
   }
   // The continuous bedding and underside close the joints between slabs.
   for(const [a,b] of [[-half,-l],[-l,l],[l,half]]){
      const p=(s:number,z:number,t:number):V3=>[w*.5*s,y(z)-t,z]
      g.quad(p(-1,b,.011),p(1,b,.011),p(1,a,.011),p(-1,a,.011),paint.shadeStone,Tex.Granite)
      g.quad(p(-1,a,.237),p(1,a,.237),p(1,b,.237),p(-1,b,.237),paint.slab,Tex.Granite)
      for(const s of [-1,1]){
         g.quad(p(s,a,.238),p(s,b,.238),p(s,b,.012),p(s,a,.012),paint.granite,Tex.Granite)
      }
   }
   const wide=runs>0,m=Math.max(1,runs)
   const count=lod===2?slabs:1
   const countRuns=wide?m:Math.max(1,Math.round(d/5.2))
   const border=wide?.24:.27
   const length=wide?w:d
   const step=length/countRuns
   for(let r=0;r<countRuns;r++){
      const u=r*step-length/2
      if(r&&wide)along(u,-.128,.261,border*2-.006,2,-half,half,paint.slab)
      if(r&&!wide)g.pin(0,y(u)-.128,u,w-.006,.261,border*2-.006,paint.slab,Tex.Granite,1.5,.41)
      const a=u+(r?border:0),b=u+step-(r<countRuns-1?border:0)
      for(let i=0;i<count;i++){
         const c=tint(paint.stone,.943+.06*Math.cos((r+.35)*31.75+i*16.71))
         const k=wide?b-a:w/count,x=wide?(b+a)/2:k*(i+.5)-w/2
         const s=wide?d/count:b-a,z=wide?i*s-half:a
         along(x,-.125,.25,k-.009,.598,z+.004,z+s-.004,c)
      }
   }
   if(!lod)return
   if(wide){
      for(let i=0;i<=m;i++){
         const x=(w-.27)*(i/m-.5)
         along(x,-.314,.174,.275,1.468,-half,half,paint.granite)
      }
   }
   for(let i=1;i<countRuns;i++){
      const n=Math.max(2,Math.ceil(w/1.873)),z=d*(i/countRuns-.5)
      g.pin(0,y(z)-.456,z,w-.127,.315,.592,paint.slab,Tex.Granite)
      for(let j=0;j<n;j++){
         const x=(w-.79)*(j/(n-1)-.5)
         g.part('oct',x,y(z)-1.712,z,.49,2.387,.561,paint.granite,Tex.Granite)
         g.pin(x,y(z)-.598,z,.618,.229,.659,paint.stone,Tex.Granite)
      }
   }
   for(const side of [-1,1]){
      const x=side*(w-(rails?.286:.182))/2
      along(x,rails?.038:.012,rails?.168:.071,rails?.262:.182,2,-half,half,paint.slab)
      if(!rails)continue
      const n=Math.max(2,Math.round(2*l/1.901))
      for(let i=0;i<=n;i++){
         const t=l*(i*2/n-1)
         g.part(lod===2?post.near:post.far,x,y(t),t,1,1,1,paint.stone)
         if(!i)continue
         const u=t-2*l/n
         const end=(s:number):V3=>[x,y(s)+.613,s]
         g.beam(end(u),end(t),.16,.16,paint.stone,'wood',Tex.Granite)
         g.pin(x,y(t)+.241,t-l/n,.135,.286,2*l/n-.177,paint.granite,Tex.Granite,.341,1.203)
         g.pin(x,y(t)+.413,t-l/n,.143,.316,.161,paint.stone,Tex.Granite)
      }
   }
}
