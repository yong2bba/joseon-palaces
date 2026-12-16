import type {Brush} from '../brush'
import {Tex} from '../palette'
import {carving} from './chisel'
import {boss} from './hardware'

// Four opposed rectangular spirals in each half, divided by a single
// little square. The same bars generate the distant diffuse layer.
export function windowBars(draw:(x:number,y:number,u:number,v:number)=>void){
   for(const d of [-1,1]){
      for(const y of [7,91])draw(-66,d*y,66,d*y)
      for(const s of [-1,1]){
         const line=(x:number,y:number,u:number,v:number)=>draw(x*s,y*d,u*s,v*d)
         line(6,0,6,7)
         line(17,7,17,62)
         line(0,43,17,43)
         line(0,62,31,62)
         line(31,62,31,42)
         line(31,42,54,42)
         line(54,42,54,7)
         line(17,24,41,24)
         line(41,7,41,77)
         line(17,62,17,91)
         line(6,62,6,91)
         line(0,77,6,77)
         line(31,77,67,77)
         line(31,77,31,91)
         line(54,77,54,91)
         line(41,59,67,59)
         line(54,24,67,24)
         line(17,91,17,121)
         line(43,91,43,121)
         line(0,106,17,106)
         line(43,106,67,106)
         line(54,106,54,137)
         line(6,106,6,137)
         line(17,121,43,121)
         line(33,121,33,137)
      }
   }
}

const frame=0x8fb374
const casement=carving('향원정 완자살',(g,fine)=>{
   if(!fine){
      g.quad([-.32,0,0],[.32,0,0],[.32,1.1,0],[-.32,1.1,0],0xffffff,Tex.LakeLattice)
      return
   }
   g.quad([-.283,.018,-.023],[.283,.018,-.023],[.283,1.07,-.023],[-.283,1.07,-.023],0xfff9ee,Tex.Hanji,1,1,.854,.856)
   for(const d of [-1,1]){
      g.box(d*.287,.547,0,.061,1.103,.059,frame,Tex.Wood)
      g.box(0,.55+.521*d,0,.525,.061,.058,frame,Tex.Wood)
   }
   windowBars((x,y,u,v)=>{
      const w=.012+Math.abs(u-x)*.003885,h=.012+Math.abs(y-v)*.003628
      const z=x===u?-.004:-.0035
      g.box((x+u)*.0019425,(y+v)*.001814+.55,z,w,h,.039,0x99b67f,Tex.Wood,.081,.145,.748,.982,1)
   })
},9)
const pane=carving('향원정 창호 연화 머름',(g,fine)=>{
   g.quad([-.319,0,.001],[.319,0,.001],[.319,.355,.001],[-.319,.355,.001],0xffffff,Tex.LakePanel)
   if(fine)for(const d of [-1,1]){
      g.box(d*.286,.177,0,.061,.353,.059,frame,Tex.Wood)
      g.box(0,.178+.157*d,0,.527,.046,.057,frame,Tex.Wood)
   }
},9)
const button=carving('향원정 창호 국화정',(g,fine)=>{
   boss(g,0,0,0,.018,.009,fine?12:5)
   if(fine)for(let i=0;i<8;i++){
      const a=i*Math.PI/4
      boss(g,.018*Math.sin(a),.018*Math.cos(a),0,.0076,.006,5)
   }
},5)
export function pavilionLeaf(g:Brush,i:number,l:number,w:number,lo:number,head:number,entry:boolean,lod:number){
   const x=l+w/2,h=w*.546,y=lo+2*h
   const stamp=(q:typeof casement,v:number,k:number)=>g.part(lod===2?q.near:q.far,x,v,0,w/.64,k,1,0xffffff)
   stamp(casement,y,(head-y)/1.1)
   stamp(pane,y-h,h/.355)
   if(entry)stamp(pane,lo,h/.355)
   else g.pin(x,lo+h/2,-.038,w,h,.058,0x863726,Tex.Wood)
   if(lod===2){
      const s=entry?(i===1?1:-1):i%2===0?1:-1
      for(const v of [head-.061,y+(head-y)*.544,y-.17]){
         g.part(button.near,x+s*(w*.5-.031),v,.029,1,1,1,0xffffff)
      }
      for(const v of [head-.193,y-.123]){
         g.pin(x-s*(w*.5-.006),v,.031,.018,.093,.016,0x4b3327,Tex.Iron)
      }
   }
}
