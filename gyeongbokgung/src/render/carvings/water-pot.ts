import type {Brush} from '../brush'
import {Tex,paint} from '../palette'
import {type Surface,unit} from '../surface'
import {carving} from './chisel'
import {chase,roundPoint} from './bronze'

const {sin,cos,PI}=Math
const copper=0x4f4037,lip=0x5c4c3e,edge=0x645044
// The three cut stones have broad feet and narrower seats. The rear
// ones are offset by about 108 degrees rather than an equal division.
export const pad=carving('드므 굄돌',(g,fine)=>{
   const n=fine?19:9
   const levels=[[.155,0],[.165,.016],[.167,.072],[.158,.17],[.147,.23],[.139,.246],[.021,.248]]
   for(const [j,[r,y]] of levels.entries()){
      for(let i=0;i<=n;i++){
         const a=i*2*PI/n
         const w=r*(1+.049*sin(3*a+.417)+.025*sin(5*a+13*y))
         const u=sin(a),v=cos(a)
         const k=g.vertex([u*w,y+(.012*v+.006*sin(a*3))*j/6,v*w*.901],
            unit([u,j<2?-.174:j<5?.172:j===5?.943:9,v]),0xfffbef,Tex.Granite,u*.12,v*.12+y*.7,j?.976-.241*j/6:.665)
         if(i&&j)g.face(k-n-2,k-n-1,k,k-1)
      }
   }
},8)
const pot=carving('드므 몸체',(g,fine)=>{
   const n=fine?72:26
   g.lathe(0,0,0,[[0,.11],[.164,.123],[.24,.139],[.326,.171],[.419,.213],[.473,.245],
      [.507,.265],[.52,.274],[.517,.294],[.517,.721],[.522,.731],[.52,.738],
      [.511,.741],[.487,.74],[.481,.736],[.48,.711],[.479,.297],[.462,.271],[.381,.232],
      [.231,.171],[.145,.156],[.073,.146],[0,.146]],n,copper,Tex.Bronze)
   for(const y of [.284,.391,.496,.583,.633,.656]){
      g.lathe(0,y,0,[[.516,-.008],[.522,-.005],[.524,.002],[.522,.006],[.515,.009]],n,lip,Tex.Iron)
   }
   g.lathe(0,0,0,[[.516,.735],[.513,.741],[.489,.741],[.48,.736]],n,edge,Tex.Iron)
   // Water below the rim. No modern cover or information board.
   g.lathe(0,.691,0,[[.481,0],[.475,-.002],[0,-.002]],n,0x363a35,Tex.Basin)
},10)
function patterned(g:Surface,goodFortune:boolean,fine:boolean){
   const line=(a:number,y:number,b:number,h:number,r=.0053)=>{
      const n=fine?Math.ceil(Math.abs(a-b)*12)+2:1
      chase(g,t=>roundPoint(a+(b-a)*t,.519,y+(h-y)*t),r,n,lip,fine?5:3,.033)
   }
   const disc=(y:number)=>chase(g,t=>roundPoint(.057*sin(2*PI*t),.519,y+.028*cos(2*PI*t)),.005,fine?15:7,lip)
   line(-PI/8,.581,-PI/8,.498)
   // The two rings of triangles are offset by a half step.
   for(const d of [-1,1]){
      line(d*.204,.392,d*.363,.496)
      line(d*.029,.283,d*.204,.391)
      line(d*.204,.391,d*.359,.284)
      if(!goodFortune)line(d*.052,.565,-d*.054,.511,.0046)
      if(goodFortune)line(d*.117,.495,d*.204,.391)
   }
   if(goodFortune)disc(.538)
   else disc(.441)
   if(goodFortune){
      // Traditional manji in the narrower panel interrupted by the
      // two dividing lines. The old casting is clearer in P7164849.
      for(const d of [-1,1]){
         line(d*.091,.392,d*.091,.494)
         line(0,.444,0,.444+d*.04,.0062)
         line(0,.444,d*.069,.444,.0062)
         line(0,.444+d*.04,d*.069,.444+d*.04,.0062)
         line(d*.069,.444,d*.069,.444-d*.04,.0062)
      }
   }
}
const rings=[
   carving('드므 원문',(g,fine)=>patterned(g,false,fine),7),
   carving('드므 만자문',(g,fine)=>patterned(g,true,fine),7)
]
export function waterPot(g:Brush,fine:boolean,west:boolean){
   g.part(fine?pot.near:pot.far,0,0,0,1,1,1,0xffffff)
   for(let j=-1;j<=1;j++){
      const a=j*1.884,r=j?.432:.439
      g.part(fine?pad.near:pad.far,r*sin(a),0,r*cos(a),1,j?1.03:.974,1,paint.slab,Tex.Granite,1,1,a)
   }
   for(let j=0;j<8;j++){
      const shape=rings[(j+(west?1:0))%2]
      g.part(fine?shape.near:shape.far,0,0,0,1,1,1,0xffffff,Tex.White,1,1,PI*(j/4-.125))
   }
}
