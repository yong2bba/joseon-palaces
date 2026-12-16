import type {Brush} from '../brush'
import {paint,Tex} from '../palette'
import {carving} from './chisel'
import {windHole} from './banquet-rail'
import {latticeBar} from './library-wood'

const wh=0xffffff
// Clip the crossed battens to the inner face of the timber surround.
// The lattice sits forward of the light-coloured backing (5671, 5674).
function light(broad:boolean){
   return carving(broad?'광화문 빗살창':'중문 빗살창',(g,fine)=>{
      const w=broad?1.32:1,a=w/2,b=.467
      if(!fine){
         g.quad([-a,0,0],[a,0,0],[a,1,0],[-a,1,0],wh,Tex.GateLattice,1,1)
         return
      }
      g.quad([-a,0,-.039],[a,0,-.039],[a,1,-.039],[-a,1,-.039],broad?0x6a886d:0xfff1cb,Tex.Hanji)
      const pine=broad?0x25503a:0x49765a
      for(let j=-9;j<=9;j++){
         const k=j*(broad?.119:.103)
         const l=Math.max(-a+.027,k-b),r=Math.min(a-.027,k+b)
         if(l+.018>=r)continue
         for(const s of [-1,1]){
            latticeBar(g,s*l,.5+k-l,s*r,.5+k-r,.024+s*.005,.019,.037,pine)
         }
      }
      for(const s of [-1,1]){
         g.box(s*(a-.019),.5,.024,.057,1,.079,paint.deep,Tex.Wood)
         g.box(0,.5+s*.475,.024,w,.058,.081,paint.deep,Tex.Wood)
         g.box(s*(a-.047),.5,.051,.016,.92,.038,0xb4965c,Tex.Wood)
         g.box(0,.5+s*.449,.053,w-.089,.017,.039,0xb4965c,Tex.Wood)
      }
   },18)
}
const broad=light(true),gate=light(false)
export function highLight(g:Brush,x:number,y:number,z:number,w:number,h:number,colour:number,lod:number,outer:boolean){
   const model=outer?broad:gate
   g.part(lod===2?model.near:model.far,x,y,z,w/(outer?1.32:1),h,1,colour)
}

// Both faces have a cream edge and a dark inner arris. The clear
// opening remains empty and carries the sky or the next courtyard.
const hollow=carving('협문 인방 풍혈',(g,fine)=>{
   windHole(g,.54,.366,.102,.173,.103,fine,0xdcc694)
   for(const s of [-1,1]){
      g.box(s*.25,0,0,.05,.366,.123,paint.red2,Tex.Wood)
      g.box(0,s*.156,0,.509,.063,.124,paint.red2,Tex.Wood)
      g.box(s*.205,0,0,.04,.274,.112,0x62806a,Tex.Wood)
      g.box(0,s*.12,0,.402,.023,.112,0x62806a,Tex.Wood)
      if(fine){
         g.box(0,s*.137,0,.463,.016,.128,0x5e2820,Tex.Wood)
         g.box(s*.232,0,0,.013,.273,.127,0x5e2820,Tex.Wood)
      }
   }
},11)
export function ventBand(g:Brush,x:number,y:number,w:number,h:number,lod:number){
   const n=8
   for(let i=0;i<n;i++)for(const k of [-1,1]){
      g.part(lod===2?hollow.near:hollow.far,x+((i+.5)/n-.5)*w,y+k*h*.25,0,w/(n*.54),h/.732,1,wh)
   }
}
