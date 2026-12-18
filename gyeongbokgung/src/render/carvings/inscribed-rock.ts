import type {Surface} from '../surface'
import type {V3} from '../../plan'
import {squareTurn} from './stone-bands'
import {Tex} from '../palette'
import {carving} from './chisel'
import {reliefGrid} from './dapdo'

export const stoneName=carving('불로문 상단 음각',(g,f)=>reliefGrid(g,Tex.Life1,f?132:27,f?28:6),7)

// Keep the sloping sides, top and footprint at both distances.
// The shallow chamfers only need separate faces at arm's length.
function post(g:Surface,fine:boolean,base:number,toe:number,crown:number,top:number,stone=true){
   if(fine)return squareTurn(g,[[toe,base],[crown,top]],stone?.075:.009,true,stone?Tex.Granite:Tex.Post)
   const ring=(r:number,h:number):V3[]=>[[-r,h,r],[r,h,r],[r,h,-r],[-r,h,-r]]
   const a=ring(toe,base),b=ring(crown,top),tex=stone?Tex.Granite:Tex.Post
   for(let j=0;j<4;j++){
      const k=(j+1)%4
      g.quad(a[j],a[k],b[k],b[j],0xffffff,tex,1,1,.78,1)
   }
   g.quad(b[0],b[1],b[2],b[3],0xffffff,tex)
}
export const footLong=carving('애련정 장주초석',(g,f)=>post(g,f,-1.681,.235,.19,.35),11)
export const footShort=carving('애련정 보통초석',(g,f)=>post(g,f,0,.1925,.184,.35),11)
export const squared=carving('애련정 민흘림 방주',(g,f)=>post(g,f,0,.120,.1085,2.493,false),11)
