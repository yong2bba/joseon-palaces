import type {Brush,Carving} from '../brush'
import {type V3} from '../../plan'
import {paint,Tex} from '../palette'
import {carving} from './chisel'
import {rankLetters} from './rank-art'
import {squareTurn} from './stone-bands'
import type {rankStones} from '../../sections'

const {PI,sin,cos,abs}=Math

const seat:Carving={name:'품계석 지대석',make:g=>{
   squareTurn(g,[[.493,0],[.5,.046],[.5,.939],[.478,1]],.025)
}}
const tablet:Carving={name:'품계석 비신',make:g=>{
   // Long arrises with soft lower shoulders. Omit the rectangular
   // area for the three incised glyphs, which supply the front surface.
   const k=.442
   const rim:V3[]=[[k,0,.5],[.5,0,.424],[.5,0,-.458],[k,0,-.5],[-k,0,-.5],
      [-.5,0,-.458],[-.5,0,.424],[-k,0,.5]]
   for(let i=0;i<7;i++){
      const [x,,z]=rim[i],[u,,v]=rim[i+1]
      g.quad([x,0,z],[u,0,v],[u,.912,v],[x,.912,z],0xffffff,Tex.Granite,.181,.338,.743,.974)
   }
   g.quad([-k,0,.5],[k,0,.5],[k,.072,.5],[-k,.072,.5],0xffffff,Tex.Granite,.145,.021,.774,1)
   // The upper edge is almost level, with a tighter rounding at the
   // ends. Leave a shallow roll to catch light along both top corners.
   const pt=(i:number,z:number):V3=>{
      const a=PI*(i/16-.5),x=sin(a)
      return [x*(abs(z)>.48?k:.5),.912+.088*cos(a)**.8*(1-.44*(2*abs(z))**12),z]
   }
   const zs=[-.5,-.458,0,.424,.5]
   for(let i=0;i<16;i++){
      for(const t of [-.5,.5])g.tri([0,.912,t],pt(t>0?i+1:i,t),pt(t>0?i:i+1,t),0xffffff,Tex.Granite,.125,.071)
      for(let j=0;j<4;j++){
         const a=zs[j],b=zs[j+1]
         g.quad(pt(i,a),pt(i,b),pt(i+1,b),pt(i+1,a),0xffffff,Tex.Granite,.082,.063)
      }
   }
}}
export const engravedLetter=carving('품계석 음각',(g,fine)=>{
   const n=fine?29:1
   for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
      const u=i/n,v=j/n
      const k=g.vertex([u-.5,v,0],[0,0,1],0xffffff,Tex.Rank,.25*u,.25*v)
      if(i&&j)g.face(k-n-2,k-n-1,k,k-1)
   }
},4)

export function rank(g:Brush,q:typeof rankStones[number],fine:boolean){
   const {sill,width,depth,sw,sd,stone,title}=q
   g.part(seat,0,0,0,width,sill,depth,paint.slab)
   const grey=0xc1bcb1
   g.part(tablet,0,sill,0,sw,stone,sd,grey)
   for(const [i,ch] of [...title].entries()){
      const k=rankLetters.indexOf(ch)
      if(k<0)throw Error('품계석 글자 '+ch)
      g.part(fine?engravedLetter.near:engravedLetter.far,0,sill+(.632-.28*i)*stone,sd*.5,
         .884*sw,.28*stone,1,grey,Tex.White,k%4*.25,(3-Math.floor(k/4))*.25)
   }
}

// The larger link lies almost flat. Its inner edge passes through an
// upright staple on the corner nearest the rope, not under the slab.
const tie=carving('조정 차일고리',(g,fine)=>{
   const metal=0x332e27
   g.box(0,-.017,0,.561,.04,.505,0xbfb8a9,Tex.Granite,.543,.399)
   g.lathe(0,.002,-.088,[[.032,0],[.024,.01],[.015,.021]],10,metal,Tex.Iron)
   for(const upright of [true,false]){
      const r=upright?.022:.094,n=fine?upright?15:29:9,m=fine?7:4
      for(let j=0;j<=n;j++){
         const a=2*PI*j/n,c=cos(a),s=sin(a)
         for(let k=0;k<=m;k++){
            const b=2*PI*k/m,u=cos(b),v=sin(b),d=upright?.01:.011,w=r+d*u
            const id=upright?
               g.vertex([d*v,.026+c*w,-.088+s*w],[v,c*u,s*u],metal,Tex.Iron,0,0,.911):
               g.vertex([s*w,.023+d*v-.07*c*w,c*w+.006],[s*u,v,c*u],metal,Tex.Iron,0,0,.927)
            if(j&&k)g.face(id-m-2,id-m-1,id,id-1)
         }
      }
   }
},7)
export function tieDown(g:Brush,fine:boolean){
   g.part(fine?tie.near:tie.far,0,0,0,1,1,1,0xffffff)
}
