import type {rails} from '../../sections'
import type {Brush} from '../brush'
import {paint,Tex} from '../palette'
import {carving} from './chisel'
import {fluting,squareTurn} from './stone-bands'
import {lotusRail} from './bridge-rail'

const {PI,sin,cos}=Math

// A square post with twin grooves outside each bevel and a central
// group of three. The narrow band of beads separates two flared blocks.
// The crown and shoulder are cut differently (plates 008667 and 017691).
const upright=carving('월대 엄지기둥',(g,fine)=>{
   squareTurn(g,[
      [.177,-.008],[.177,.649],[.183,.661],[.196,.67],[.2,.684],[.197,.705],
      [.156,.749],[.149,.763],[.148,.799],[.159,.802],[.199,.867],[.201,.898],[.195,.911]
   ],.018)
   if(!fine)return
   for(let k=0;k<4;k++){
      const a=k*PI/2
      g.set(.177*sin(a),0,.177*cos(a),a)
      for(const x of [-.151,-.14,-.018,0,.018,.14,.151]){
         fluting(g,t=>[x,.006+.649*t],.0068,5,.065,.917)
      }
      g.set(0,0,0,a)
      for(let j=0;j<9;j++){
         const x=(j-4)*.033
         g.lathe(x,.78,.148,[[.008,-.018],[.018,-.01],[.017,.011],[.009,.018]],6,0xfffdf9,Tex.Granite,.782)
      }
   }
   g.set()
},10)
export function post(g:Brush,lod:1|2){
   g.part(lod===2?upright.near:upright.far,0,0,0,1,1,1,paint.stone)
}

// Full leaves between the posts in sheets 219–226. Each run has
// two additional half-leaves keyed into the faces of the uprights.
// North to south, the two side stairs divide the rail into three runs.
type Rail=typeof rails[number]
function supports({w,side,y,z}:Rail){
   const high=y>2
   if(side)return w<11.8?11:z<-290?(high?15:21):(high?11:19)
   if(z<-290)return high?21:25
   return high?19:23
}
export function terraceRail(g:Brush,r:Rail,lod:1|2){
   const {x,z,y,w,side}=r
   g.set(x,y,z,side?-PI/2:0)
   g.pin(0,-.074,0,w,.152,.476,paint.slab,Tex.Granite,w*.722)
   lotusRail(g,w,supports(r),lod===2,.616,.553)
}
