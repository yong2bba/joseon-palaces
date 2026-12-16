import type {Brush} from '../brush'
import {Tex,paint,tint} from '../palette'
import {carving} from './chisel'
import {panTiles,flue} from './flue'

// Perforated coping over offset headers, unlike the decorative panels
// of the garden stacks. The two surveyed shafts differ slightly in height.
const shaft=carving('편전 전돌 굴뚝',(g,fine)=>{
   const brick=0x897868,stone=paint.granite
   g.box(0,.187,.545,1.052,.374,2.102,stone,Tex.Blocks,.397,.221,.663,.97)
   for(let k=0;k<3;k++)g.box(0,.493,k*.703-.156,1.088,.249,.698,paint.stone,Tex.Granite,.537,.229,.862,.985)
   const top=3.626,y=.617,n=46
   g.box(0,(top+y)*.5,0,.901,top-y,.901,fine?0xd6bfa4:0xb19f88,fine?Tex.Granite:Tex.Brick,.546,3.82,.84,.972,3)
   for(let i=0;i<4;i++){
      g.set(0,0,0,i*Math.PI/2)
      if(fine)for(let j=0;j<n;j++){
         const shift=j%2*.5,v=y+(j+.5)*(top-y)/n
         for(let a=0;a<4+shift;a++){
            const l=Math.max(0,a-shift),r=Math.min(4,a-shift+1)
            const q=Math.sin(24.179*a+j*48.273+i*74.12)
            g.box((l+r-4)*.1145,v,.449+.0012*q,.229*(r-l)-.011,.048,.016,
               tint(brick,1+.186*q),Tex.Granite,.162,.041,.784,1)
         }
      }
      // The overhanging toothed course is a row of bricks set diagonally.
      for(let j=0;j<7;j++){
         g.set(0,0,0,i*Math.PI/2)
         g.set(...g.place([.142*(j-3),3.932,.493]),i*Math.PI/2+Math.PI*.25)
         g.box(0,0,0,.097,.099,.097,j%2?0x814f36:0x935a3f,Tex.Granite,.074,.085,.594,.911)
      }
   }
   g.set()
   for(const [w,b,t,col] of [
      [.94,3.621,3.684,0x927d68],[.952,3.684,3.749,0x746459],[.981,3.749,3.799,0xc29e80],
      [1.012,3.799,3.888,0x905941],[.964,3.888,3.977,0x4a352a],
      [1.113,3.977,4.052,0x8d5943],[1.151,4.052,4.136,0x584035],[.829,4.136,4.231,0x63574c],
      [.469,4.231,4.322,0x675348],[.332,4.322,4.41,0x3b3630]
   ])g.box(0,(b+t)*.5,0,w,t-b,w,col,Tex.Granite,.784,.073,.709,.965)
},13)
export function stack(g:Brush,h:number,fine:boolean){
   const scale=1.122,cap=h-.355*scale
   g.part(fine?shaft.near:shaft.far,0,0,0,1,cap/4.4,1,0xffffff)
   for(let k=0;k<4;k++)panTiles(g,1.246,cap-.341,6,fine,k*Math.PI/2)
   flue(g,0,cap,0,scale,fine)
}
