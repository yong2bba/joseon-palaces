import type {Brush} from '../brush'
import {Tex,paint} from '../palette'
import type {Building} from '../../plan'
import {block,beast} from './amisan'
import {clayArm,flue,panTiles} from './flue'

const scene=block('자경전 십장생',502,427.6,86,72)
const {PI}=Math
// Mortise for the two low bulgasari bricks. The animals look in towards
// each other. Their backs sit well below the mitred brick arrises.
function socket(g:Brush,x:number,y:number,z:number,s:number,fine:boolean){
   const w=.217,h=.154,c=0xb68262
   g.pin(x,y,z-.058,.576,.422,.016,0x63504a,Tex.Granite)
   g.part(fine?beast.near:beast.far,x,y,z-.043,-s*w*2,h*2,1,0xc4aa90,Tex.GardenTile3,.5,0)
   for(const d of [-1,1]){
      const a=x-d*w,b=x+d*w,r=y+d*h,t=y-d*h
      const l=x-d*(w+.077),u=x+d*(w+.077),v=y+d*(h+.067),m=y-d*(h+.067)
      g.quad([a,r,z-.061],[b,r,z-.061],[b,r,z],[a,r,z],c,Tex.Granite)
      g.quad([b,t,z],[b,r,z],[b,r,z-.061],[b,t,z-.061],c,Tex.Granite)
      g.quad([a,r,z],[b,r,z],[u,v,z+.016],[l,v,z+.016],d>0?c:0xbb896c,Tex.Granite)
      g.quad([b,r,z],[b,t,z],[u,m,z+.016],[u,v,z+.016],d>0?0xb0846a:0xc59470,Tex.Granite)
   }
}
// Long wall chimney with a tiled roof on both faces. KHS 5756, 5757.
export function longevity(g:Brush,b:Building,lod:number){
   const w=b.width,d=b.depth,f=d/2,h=b.height,fine=lod===2
   const brick=0xffe7d6,bed=0xc8845c
   for(let k=0;k<4;k++)g.pin((k-1.5)*w/4,.083,0,w/4-.005,.172,d+.025,k%2?paint.slab:paint.stone,Tex.Granite)
   // Eight courses below and 31 above the pair of recesses.
   g.box(0,1.138,-.046,w,1.94,d-.092,brick,Tex.BrickRed,4.56,4.875,.86,.977,3)
   g.box(0,1.337,f-.046,w,1.542,.092,brick,Tex.BrickRed,4.56,3.875,.932,.984,3)
   for(const x of [-1,0,1]){
      const span=x===0?1.042:w/2-1.109
      g.box(x*(1.109+span/2),.367,f-.046,span,.398,.092,brick,Tex.BrickRed,span/.831,1,.81,.91,3)
   }
   for(const s of [-1,1])g.pin(s*.815,.197,f-.045,.594,.056,.089,bed,Tex.Granite)
   g.pin(0,2.133,0,w,.05,d,0xe7c9a2,Tex.Granite)
   g.pin(0,2.188,0,w+.027,.062,d+.059,bed,Tex.Granite)
   g.pin(0,2.335,0,w,.235,d,0xad6646,Tex.Granite)
   g.pin(0,2.408,0,w+.166,.089,d+.239,0xa06644,Tex.Granite)
   g.pin(0,2.451,0,w+.247,.073,d+.356,0x623c30,Tex.Granite)
   g.pin(0,2.783,0,w+.013,.163,.437,paint.tile)
   if(lod){
      for(let j=-1;j<=1;j++)g.part(fine?scene.near:scene.far,j*1.008,1.147,f+.0085,1.008,.851,1,
          0xe9d6b1,Tex.Life2+j,5/512,42.2/512)
      const tablet=(x:number,y:number,w:number,h:number,k:number)=>{
         g.pin(x,y,f+.001,w+.012,h+.012,.012,0x775445,Tex.Granite)
         g.part(fine?beast.near:beast.far,x,y,f+.009,w,h,1,0xa89987,
                Tex.GardenTile+Math.floor(k/2),.5*(k%2),0)
      }
      tablet(0,1.825,.432,.305,0)
      for(const s of [-1,1]){
         g.pin(1.567*s,1.148,f+.003,.021,.859,.022,0xe1c7aa,Tex.Granite)
         socket(g,.815*s,.43,f,s,fine)
         tablet(1.068*s,1.813,.351,.244,s<0?7:2)
         g.beam([-w/2,2.226,s*(f+.033)],[w/2,2.226,s*(f+.033)],.057,.057,bed,'wood',Tex.Granite)
         panTiles(g,1,2.385,14,fine,s<0?PI:0)
         for(const a of [-1,1]){
            g.beam([s*2.021,2.589,a*.822],[s*1.762,2.88,a*.12],.137,.14,paint.cap,'wood',Tex.Granite)
            g.beam([s*1.931,2.393,a*.668],[s*2.021,2.525,a*.817],.122,.061,0x88503b)
         }
         for(let k=-3;k<=3;k++){
            const z=k*.226
            g.beam([s*1.993,2.51,z],[s*1.757,2.838,z*.27],.142,.131,paint.cap,'wood',Tex.Granite)
         }
         g.quad([s*2.04,2.471,-s*.837],[s*2.04,2.471,s*.837],[s*1.822,2.81,s*.198],[s*1.822,2.81,-s*.198],paint.tile)
         for(let i=0;i<18;i++){
            const x=(i-8.5)*w/18
            clayArm(g,x,2.24,s*f,1.012*s,fine)
            g.pin(x,2.134,s*f,.07,.05,.071,bed,Tex.Granite)
         }
         g.beam([-1.863,2.857,s*.201],[1.863,2.857,s*.201],.056,.075,paint.cap,'wood')
      }
   }else{
      g.pin(0,1.147,f+.005,3.024,.851,.014,0xdbbea2,Tex.Granite)
      g.pin(0,2.58,0,w+.32,.212,d+.423,paint.tile)
      for(const s of [-1,1])g.pin(.815*s,.43,f-.03,.59,.42,.034,bed)
   }
   for(let j=0;j<10;j++)flue(g,(j-4.5)*.353,h-.355,0,1,fine)
}
