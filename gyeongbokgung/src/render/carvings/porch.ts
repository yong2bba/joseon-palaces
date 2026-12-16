import type {Brush,Carving} from '../brush'
import type {V3} from '../../plan'
import {paint,Tex} from '../palette'
import {carving} from './chisel'
import type {Ramp} from '../../sections'

const wine=0x8b392a,pale=0xf8e8c9,blue=0x478675,green=0x6cb696

// The pale vertical and horizontal bars run right through one another.
// A small spread lotus takes the load of the upper rail (plate 017766).
const screen=carving('교태전 난간 살과 하엽',(g,fine)=>{
   const wood=Tex.Wood
   const bar=(x:number,y:number,w:number,h:number,d:number,c:number,z=0)=>
      g.box(x,y,z,w,h,d,c,wood,.211,.177,.833,1,3)
   bar(0,.024,.36,.049,.084,wine)
   bar(0,.253,.36,.039,.071,wine)
   bar(0,.368,.36,.038,.083,0x974132)
   bar(0,.301,.035,.066,.051,blue)
   bar(.162,.141,.036,.196,.063,wine)
   if(fine){
      for(const x of [-.149,-.071,.04,.119])bar(x,.139,.024,.189,.038,pale)
      for(const y of [.094,.191])bar(-.017,y,.327,.024,.045,pale)
      for(const d of [-1,1]){
         bar(-.015,.141+d*.07,.022,.044,.046,pale)
         bar(-.015+d*.13,.143,.054,.022,.043,pale)
      }
   }else{
      bar(-.016,.14,.307,.157,.04,0x452a23)
      bar(-.016,.14,.257,.135,.045,pale)
      bar(-.016,.14,.091,.09,.05,0x422b24)
   }
   const n=fine?5:3
   for(let i=0;i<n;i++){
      const a=i/(n-1)*2-1,b=a*.086
      const low:V3=[a*.026,.287,.028],top:V3=[b,.345-.023*a*a,.04]
      const L:V3=[b-.028,top[1]-.012,.03],R:V3=[b+.028,top[1]-.012,.03]
      g.tri(low,R,top,i%2?blue:green,wood)
      g.tri(low,top,L,green,wood)
      if(!fine)continue
      const v:V3=[a*.048,.319-.018*a*a,.047]
      g.tri(low,v,L,blue,wood)
      g.tri(v,top,L,pale,wood)
      g.tri(low,R,v,0x205f56,wood)
      g.tri(v,R,top,0x97cea6,wood)
   }
   if(fine){
      bar(0,.276,.063,.016,.071,0xd87b4a)
      bar(0,.289,.058,.015,.075,pale)
      bar(0,.354,.186,.012,.084,0x5c261b)
   }
},7)
const band:Carving={name:'교태전 난간 장주',make(g){
   g.box(0,.151,0,.063,.346,.103,wine,Tex.Wood)
   for(const y of [.012,.242])g.box(0,y,0,.073,.036,.116,0x464338,Tex.Iron)
   for(const y of [.009,.242])g.box(0,y,.06,.043,.019,.016,pale)
}}
export function gallery(g:Brush,l:number,r:number,y:number,z:number,fine:boolean){
   const count=Math.max(1,Math.round((r-l)/.358)),width=(r-l)/count
   for(let i=0;i<count;i++){
      g.part(fine?screen.near:screen.far,l+(i+.5)*width,y,z,width/.36,1,1,0xffffff)
      if(i%4===0)g.part(band,l+i*width,y,z,1,1,1,0xffffff)
   }
   g.part(band,r,y,z,1,1,1,0xffffff)
}

// A full quarter turn in section, two fine ribs following the roll
// and a rounded lip on the second riser. The first tread lies in front.
const edge=carving('보계 소맷돌',(g,fine)=>{
   const top=fine?[[0,1],[.147,.998],[.246,.967],[.338,.931],[.417,.875],
      [.52,.796],[.59,.715],[.665,.627],[.748,.502],[.808,.374],[.87,.322],
      [.934,.316],[.966,.287],[.995,.219],[1,.127],[1.002,.069],[1.004,.021]]:
      [[0,1],[.244,.969],[.442,.86],[.645,.648],[.807,.377],[.94,.317],[1,.17],[1.003,.021]]
   const cross=fine?[[-.5,-.021],[-.467,0],[-.28,.001],[-.266,-.01],[-.23,0],[-.203,.008],
      [-.164,0],[.164,0],[.203,.008],[.23,0],[.266,-.01],[.28,.001],[.467,0],[.5,-.021]]:
      [[-.5,-.021],[-.46,0],[.46,0],[.5,-.021]]
   for(let i=1;i<top.length;i++){
      const [a,h]=top[i-1],[b,k]=top[i]
      for(const d of [-.5,.5]){
         const A:V3=[d,0,a],B:V3=[d,0,b],C:V3=[d,k-.021,b],D:V3=[d,h-.021,a]
         if(d<0)g.quad(A,B,C,D,0xffffff,Tex.Granite,.088,.495,.77,1)
         else g.quad(B,A,D,C,0xffffff,Tex.Granite,.088,.495,.77,1)
      }
      for(let j=1;j<cross.length;j++){
         const [u,v]=cross[j-1],[x,y]=cross[j]
         g.quad([u,h+v,a],[u,k+v,b],[x,k+y,b],[x,h+y,a],0xffffff,Tex.Granite,.048,.067)
      }
   }
},11)

export function porchEdges(g:Brush,s:Ramp,width:number,fine:boolean){
   const rise=(s.top-s.bottom)/s.n,run=s.length/s.n
   for(const sign of [-1,1]){
      const x=sign*(s.w-width)*.5
      g.pin(x,s.bottom+rise*.996,run*(s.n-1)*.5,width,2*rise,run*(s.n-1),paint.slab,Tex.Granite)
      g.part(fine?edge.near:edge.far,x,s.bottom+rise*1.99,0,width,(s.n-1.96)*rise,run*(s.n-1),paint.stone)
   }
}
