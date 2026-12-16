import type {Brush} from '../brush'
import {Tex} from '../palette'
import {carving} from './chisel'

// Tables 12 and 13, 2003 measured survey pp.114–118. Face 1 points
// south. Looking down on the garden, 2 is SW and 6 is SE. Keep each
// plate's own size, even where two plates carry the same subject.
export const clayAnimals=['나티','봉황','학','박쥐','해태','불가사리','박쥐 반대쪽','학 반대쪽']
export const clayPlants=['대와 불로초','매화와 새','국화','만자','꽃과 대','소나무와 사슴·불로초','대와 바위',
   '국화와 나비','꽃과 나비','소나무와 사슴']
// Upper figure, main field, lower figure. Width × height (mm) of the
// vine, upper tablet, main panel and lower tablet. Lower 1–4 lost,
// use the mean dimensions of the remaining stones in chimney no. 1.
export const gardenPanels=[
   [[0,0,4,504,124,228,205,493,707,260,190],
    [1,1,5,532,126,265,175,481,710,259,174],
    [7,2,5,535,127,243,172,531,704,250,183],
    [6,3,5,531,121,261,166,567,706,255,182],
    [2,4,5,514,140,288,172,464,710,253,175],
    [1,5,5,509,123,267,174,501,695,252,188]],
   [[0,1,5,507,132,258,208,414,709,257,182],
    [2,6,5,514,137,232,152,459,711,263,172],
    [6,7,3,514,140,239,156,459,712,242,102],
    [2,3,5,495,136,232,153,569,698,285,185],
    [3,5,6,524,146,225,148,474,729,242,182],
    [7,8,5,526,134,227,155,427,705,269,179]],
   [[0,9,4,594,117,274,206,477,730,262,185],
    [7,4,5,583,114,262,156,450,720,258,175],
    [6,7,3,566,115,217,162,469,705,239,163],
    [2,3,5,588,116,332,167,595,722,266,187],
    [3,1,6,591,115,217,163,463,701,190,160],
    [2,6,5,590,180,264,159,410,718,279,168]],
   [[0,9,4,510,121,300,214,464,739,229,199],
    [2,4,5,495,123,250,184,446,722,270,154],
    [1,2,3,500,124,300,185,455,713,230,169],
    [1,3,4,495,128,244,217,582,695,239,196],
    [3,1,6,488,123,233,186,440,742,198,162],
    [7,0,5,496,118,278,178,459,731,243,157]]
]

// Grid shared between all main panels, all small stamped animal bricks
// and the long scrolling strip. The layer and cell travel in iInk and iUv.
export function block(label:string,w:number,h:number,nx:number,ny:number){
   return carving(label,(g,fine)=>{
      const m=fine?nx:3,n=fine?ny:2
      for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){
         const u=i/m,v=j/n
         const k=g.vertex([u-.5,v-.5,0],[0,0,1],0xffffff,Tex.White,
            (u*(w-6)+3)/512,(v*(h-6)+3)/512)
         if(j&&i)g.face(k-m-2,k-m-1,k,k-1)
      }
   },8)
}
const panel=block('아미산 중앙 부조',256,336,42,60)
export const beast=block('아미산 벽사상',256,176,36,25)
const scroll=block('아미산 당초문',512,128,61,13)

export function gardenFace(g:Brush,which:number,face:number,y:number,h:number,z:number,fine:boolean){
   const dims=gardenPanels[which][face]
   const [top,flower,bottom]=dims
   // Centre the group in the brick courses. Slight compression of the
   // joints on chimney no. 2 is visible on the south elevation.
   const space=(h-(dims[4]+dims[6]+dims[8]+dims[10])*.001)/5
   let height=y+space
   function set(shape:typeof panel,k:number,at:number){
      const w=dims[at]*.001,b=dims[at+1]*.001,m=height+b/2
      const main=shape===panel,animal=shape===beast
      const color=animal?(k===0?0x8a7867:0xb09681):0xfff8e9
      // Fired in a mould, pressed into a white lime bed.
      g.pin(0,m,z-.001,w+.009,b+.009,.014,animal?0x795641:0xc6bba9,Tex.Granite)
      g.part(fine?shape.near:shape.far,0,m,z+.009,w,b,1,color,Tex.GardenTile+Math.floor(k/2),
         .5*(k%2),main?176/512:0)
      height+=space+b
   }
   set(beast,bottom,9)
   set(panel,flower,7)
   set(beast,top,5)
   set(scroll,8,3)
}
