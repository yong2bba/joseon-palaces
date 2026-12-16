import {block} from './amisan'
import {brickTile,flowerFrame,masonryRows} from './pattern-wall'
import type {Brush} from '../brush'
import type {Building} from '../../plan'
import {Tex,paint} from '../palette'

const plant=block('자경전 꽃나무',256,256,41,47)
const seal=block('자경전 문자전',170,170,27,29)
const {PI}=Math

// Insert a strip of stamped patterns in the key border. Negative numbers
// select the older geometric bricks. 20 and up are individual flower panels.
function strip(g:Brush,x:number,y:number,z:number,w:number,h:number,r:number,fine:boolean,pattern:number[],weights?:number[]){
   flowerFrame(g,x,y,z,w,h+2*r,r,fine)
   const unit=(w-2*r)/(weights?weights.reduce((a,b)=>a+b,0):pattern.length)
   let start=x-w/2+r
   for(const [j,id] of pattern.entries()){
      const span=unit*(weights?.[j]??1),u=start+span/2
      if(id<0){
         const n=Math.max(1,Math.round(span/h))
         for(let t=0;t<n;t++)brickTile(g,-id-1,fine,start+span*(t+.5)/n,y,z,span/n,h)
      }else{
         const tree=id>=20,k=tree?id-20:id,n=tree?2:3
         const raw=tree?plant:seal,idx=(tree?Tex.FlowerTree:Tex.WallScript)+Math.floor(k/(n*n))
         const v=tree?.5:170/512
         g.part(fine?raw.near:raw.far,u,y,z,span,h,1,tree?0xf7eddb:0xfff3de,
            idx,(k%n)*v,1-(Math.floor(k/n)%n+1)*v)
      }
      if(j)g.pin(start,y,z+.005,.028,h,.031,0xae6343,Tex.Granite)
      start+=span
   }
}

export function queenWall(g:Brush,b:Building,lod:number,t:number){
   const {width:w,depth:d}=b,z=d*.5,fine=lod===2
   const west=b.form==='flowerWest',north=b.form==='flowerChimney',inset=b.form==='flowerInset',plain=!west&&!north&&!inset
   const base=west?.595:plain?1.406:.636
   g.box(0,.044,0,w+.051,.093,d+.086,paint.stone,Tex.Granite,w,.134)
   g.box(0,(base+.089)/2,0,w+.011,base-.089,d,0xeaddcb,Tex.Blocks,w/1.561,(base-.089)*1.413)
   g.box(0,(base+t)*.5,0,w+.018,t-base,d-.019,0xffefdc,Tex.BrickRed,w/1.712,(t-base)/.733,.917,1,3)
   g.pin(0,t-.061,0,w+.029,.128,d+.151,0xc7997e,Tex.Granite,w,.124)
   g.pin(0,t-.137,0,w+.027,.044,d+.07,0xac694c,Tex.Granite,w,.042)
   for(const side of [1,-1]){
      g.set(b.center[0],0,b.center[1],b.orientation*PI/180+(side<0?PI:0))
      if(fine)masonryRows(g,z,w,.091,base-.091,plain?7:3,0xc4ad9a)
      if(west){
         const h=.763,r=.278,y=1.303
         if(side===1){
            // Nine paintings and eight inscriptions, including both
            // tablets known only from the glass plates of the west wall.
            // Yuhamun abuts this face. Its cheek occupies 3.80 m of the
            // strip on the Gojong plan. Do not hide panels behind its boards.
            strip(g,-5.031,y,z,6.162,.701,.245,fine,[15,20,0,16,21,1,17,22,2,-4,23,3])
            strip(g,5.137,y,z,5.954,.681,.245,fine,[24,4,-4,25,5,-1,26,6,27,16,7,28],
               [1.078,1,.772,1.078,1,.772,1.078,1,1.078,.772,1,1.078])
         }else{
            strip(g,0,y,z,w-.076,h,r,fine,[-1,9,-4,10,-1,9,-4,8,-1],[3,1,3,1,3,1,3,1,3])
         }
      }else if(north&&side>0){
         // The projecting chimney interrupts the key fret itself. The
         // western panel is shorter, with no animal or written characters.
         const a=-w*.5+.033,l=2.943,b=a+l+3.786,u=w*.5-b-.039
         strip(g,a+l/2,1.353,z,l,.887,.246,fine,[-1])
         strip(g,b+u/2,1.353,z,u,.887,.246,fine,[-1,11,-4,12,-1,13,-4,14,-1],[2,1,2,1,2,1,2,1,2])
      }else if(inset&&side>0){
         strip(g,0,1.324,z,w-.097,.94,.278,fine,[29])
      }
   }
   g.origin(b)
}
