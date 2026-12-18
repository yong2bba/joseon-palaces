import {carving} from './chisel'
import {banded,flower,paper,weave} from './sash'
import {Tex} from '../palette'
import type {Brush} from '../brush'

// The red lattice of the eastern throne room, painted on both copies
// of Donggwoldo. A three-way grid is interrupted at the transom.
const leaf=(n:number,m:number)=>carving('인정전 붉은 꽃살 '+n,(g,fine)=>{
   if(fine)flower(g,n,m,true)
   else paper(g,.179*Math.sqrt(.75)*n,.179*m,.009,Tex.ThroneLattice,0xffffff,n/2,m)
},5.5)
const plum=carving('명정전 둥근 꽃살',(g,fine)=>{
   if(fine)flower(g,5,11,true,true)
   else paper(g,.179*Math.sqrt(.75)*5,.179*11,.009,Tex.ThroneLattice,0xffffff,2.5,11)
},6.5)
const narrow=leaf(6,13),wide=leaf(8,13)
const light=(top:boolean)=>carving('인정전 '+(top?'상층':'하층')+' 교창',(g,fine)=>{
    const w=top?1.04:1.172,h=top?.931:.437
    if(!fine)return paper(g,w,h,0,top?Tex.UpperLight:Tex.ThroneLight,0xffffff)
    paper(g,w,h,-.025,Tex.Hanji,0xfdf1d3)
    weave(g,w,h,top?.161:.118,top?.023:.017,0x933e2f,.041,top)
},8)
const high=light(true),low=light(false)
export function redLattice(g:Brush,x:number,y:number,z:number,w:number,h:number,kind:'sash'|'light'|'top'|'plum',near:boolean){
 if(kind==='plum'){
    g.part(near?plum.near:plum.far,x,y,z,w/(.179*Math.sqrt(.75)*5),h/(.179*11),1,0xffffff)
    return
 }
 const n=w>1.094?8:6,top=kind==='top',sash=kind==='sash'
 const W=sash?.179*Math.sqrt(.75)*n:top?1.04:1.172,H=sash?.179*13:top?.931:.437
 const l=sash?n===8?wide:narrow:top?high:low
 g.part(near?l.near:l.far,x,y,z,w/W,h/H,1,0xffffff)
}

const band=banded('선정전 붉은 띠살',11,.781,true)
export function redBars(g:Brush,x:number,y:number,z:number,w:number,h:number,near:boolean){
   g.part(near?band.near:band.far,x,y,z,w/.781,h/1.815,1,0xffffff)
}

// Huijeongdang and the flanking galleries have a regular red square
// grid where the throne hall has a flower pattern. The mortises are
// flush on the face, with a slight bead on each vertical bar.
const square=carving('희정당 붉은 정자살',(g,fine)=>{
  const w=.63,h=2.15,paint=0xad3c29
  paper(g,w,h,-.021,Tex.Hanji,0xffeac9)
  const stick=(x:number,y:number,a:number,b:number,z:number)=>{
    if(fine)g.box(x,y,z,a,b,.035,paint,Tex.Wood,a,b)
    else g.quad([x-a/2,y-b/2,z],[x+a/2,y-b/2,z],[x+a/2,y+b/2,z],[x-a/2,y+b/2,z],paint)
  }
  for(let j=1;j<6;j++){
    const x=w*(j/6-.5)
    stick(x,h/2,.019,h,.005)
    if(fine)g.box(x-.003,h/2,.023,.006,h,.004,0xcf6545,Tex.Wood,.03,1.19,3)
  }
  for(let j=1;j<20;j++)stick(0,h*j/20,w,.017,0)
},7)
export function redSquares(g:Brush,x:number,y:number,z:number,w:number,h:number,near:boolean){
 g.part(near?square.near:square.far,x,y,z,w/.63,h/2.15,1,0xffffff)
}
