import {clamp,type Building} from '../plan'
import {orders,spandrel,libraryBud} from './carvings/brackets'
import {scrollBoard} from './carvings/wings'
import type {Brush} from './brush'
import {paint as p,Tex} from './paint'
import type {Level} from './roofs'

const white=0xffffff
const {abs,min,max}=Math

export function reaches(b:Building){
   if(b.survey?.reach)return b.survey.reach
   return b.id==='근정전'?1.003:b.id==='집옥재'?.396:b.id==='사정전'?.695:.719
}
function head(g:Brush,l:number,r:number,y:number,z:number,h:number){
   const d=min((r-l)*.472,max((r-l)*.312,h*3.7))
   const panel=(a:number,b:number,tex:number,flip=false)=>{
     g.quad([a,y,z],[b,y,z],[b,y+h,z],[a,y+h,z],white,tex,flip?-1:1,1,.836,1,flip?1:0)
   }
   panel(l,l+d,Tex.Meoricho)
   panel(l+d,r-d,Tex.BeamMiddle)
   panel(r-d,r,Tex.Meoricho,true)
}
// Geunjeongjeon 166/167 and Sajeongjeon 006 count the runs between
// two posts separately on each floor. The end facades do not share the
// spacing of the front. All positions are relative to the column grid.
export function interlocked(g:Brush,b:Building,xs:number[],w:number,hi:number,eave:number,c:number,lod:Level,lateral:boolean){
   const upper=hi===b.survey?.upperCrown
   const count=(upper?b.survey?.upperGanpo:b.survey?.ganpo)?.[lateral?1:0]
   const throne=b.id==='근정전',library=b.id==='집옥재',bay=xs.length-1
   const group=orders[b.survey?.dapo?b.survey.dapo-1:library?0:throne?2:1]
   const module=lod===2?group.near:group.far
   const reach=reaches(b)
   const H=eave-hi,scale=clamp(c/.559,.732,1.184)
   const t=min(.309*scale,.196*H),bottom=hi-.754*t,seat=bottom+1.936*t
   // Let the lateral beams meet the main ones cleanly at the four corners.
   const depth=c*.52,a=w+(lateral?0:depth*2)
   const cap=eave-min(.322,.185*H),rise=cap-seat
   const height=min(.293,.179*H)
   const projection=reach+.352
   g.box(0,(seat+cap)*.5,-.117,w+.185,cap-seat,.313,throne?0xffffff:0xecff94,Tex.BluePanel,w*.721,4,.974,.744,3)
   g.box(0,(bottom+seat)*.5,0,a,seat-bottom,depth*2,0x76a38c,Tex.BeamMiddle,w*.419,2,.71,.953,3)
   if(!lod)return
   g.box(0,seat-t*.371,depth*.217,a+t*.26,t*.813,depth*1.764,white,Tex.BeamMiddle,w*.452,1)
   const face=depth*1.121
   for(let j=1;j<=bay;j++){
      const l=xs[j-1]+depth*.53,r=xs[j]-depth*.53
      head(g,l,r,bottom,face,t*1.113)
      head(g,l,r,bottom+1.141*t,face+.036,t*.798)
   }
   // Long external purlin and dark undersides, interrupted by projecting
   // painted ends. Keep these separate from the transverse arms.
   const ext=w+2*reach+(lateral?-.13:.335)
   g.box(0,cap+.134,reach,ext,.32,.29,0x87b89b,Tex.Wood,ext*.375,.74,.893,.628,1)
   g.box(0,cap-.101,reach,ext+.055,height*.686,.198,white,Tex.Cheomcha,ext*1.31,1,.765,.995)
   g.box(0,cap-height-.068,reach*.586,ext-.613*reach,height*.623,reach*.489,throne?0x37506e:0x366657,Tex.Wood,w)
   const arms=(x:number,post:boolean,corner=false)=>{
     const y=seat+(lateral?.002:0)
     const width=(throne?1.037:library?.656:.98)*(upper?.936:1)
     const tone=post?white:0xf1f3eb
     g.part(module,x,y,0,width,rise,reach,tone)
     // Honghwamun, lower-storey inner arms above the open passages.
     // The outer projection has two steps, the inner has three.
     const inside=b.survey?.innerDapo
     if(!post&&inside&&!upper&&!lateral){
        const inward=orders[inside-1]
        g.part(lod===2?inward.near:inward.far,x,y+.006,-.054,width*.96,rise,reach*inside/b.survey!.dapo!,white,Tex.White,1,1,Math.PI)
     }
     if(!post)return
     // At the returned end there is a third, diagonal bearing line.
     if(corner&&!lateral&&!library){
       const dir=Math.sign(x),angle=dir*Math.PI/4
       g.part(module,x,y+.004,0,width*.612,rise,reach*Math.SQRT2,0xede1c3,Tex.White,1,1,angle)
       if(lod===2){
         g.beam([x,seat+.19,0],[x+dir*projection,cap+.116,projection],.198,.249,p.deep)
         g.pin(x+dir*projection,cap+.036,projection,.235,.265,.057,white,Tex.ArmTip,1,1,angle)
       }
     }
     if(lod===2){
       g.box(x,hi+.157*t,depth*1.024,.208*scale,2.472*t,.376*scale,white,Tex.CloudFace)
       g.pin(x,hi+.156*t,depth*1.024+.196*scale,.203*scale,2.417*t,.031,white,Tex.ArmTip)
     }
   }
   for(let i=0;i<=bay;i++){
     arms(xs[i],true,i===0||i===bay)
     if(!i)continue
     const len=xs[i]-xs[i-1]
     const n=(count?.[i-1]??clamp(Math.round(len/1.51)-1,1,5))+1
     const detail=library?libraryBud:b.id==='사정전'?scrollBoard:spandrel
     const plaque=lod===2?detail.near:detail.far
     let previous=xs[i-1]
     for(let j=1;j<=n;j++){
        let fraction=j/n
        if(j<n&&b.id==='근정문'&&upper&&lateral&&n===2){
          // Drawing 125 locates these slightly nearer the corner.
          fraction=i===1?1.279/2.755:1.476/2.755
        }
        const x=j===n?xs[i]:xs[i-1]+fraction*len
        if(j<n)arms(x,false)
        const span=x-previous
        g.part(plaque,(previous+x)*.5,seat,.109,min(span*(library?.831:.604),.894),min(.565,rise*(library?.478:.415)),1,white)
        previous=x
     }
   }
   if(lod===2&&!library){
      // A painted spacer at the very top of each span. A thin shadow line
      // underneath keeps the fascia distinct from the round rafter ends.
      for(let j=1;j<=bay;j++){
         head(g,xs[j-1]+.065,xs[j]-.065,cap-.046,reach+.154,.231)
      }
   }
}
