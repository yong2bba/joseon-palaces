// The council room has its own staircase under a long screened link.
// This link and the open gallery across its entrance no longer exist.
// Keep the 7 bays in the picture, with shorter spans over the steps.
import {span,rad,at,type Building} from '../plan'
import {court} from './courts'
import {ceremonialStair} from './ceremony'
import {column,frame,type Frame} from './timber'
import {squareDoors} from './huijeongdang'
import {Tex,paint as p} from './palette'
import {roof,overhang,type Level} from './roofs'
import type {Brush} from './brush'

const brick=0x9c3928
const openings:NonNullable<Frame['face']>=(g,b,f,xs,side,lod,c)=>{
 const {base,crown}=f,W=xs.at(-1)!-xs[0]
 const level=crown-.473,lateral=side%2!==0
 g.box(0,(base+level)/2,-.134,W,level-base,.123,p.red2,Tex.Wood,W*.726,1.931)
 g.pin(0,crown-.264,.022,W,.381,.279,0xfff5ed,Tex.HeadBeam,W*.371)
 g.pin(0,base+.138,.008,W,.279,.284,p.red2,Tex.Wood,W*.618,.395)
 for(let i=0;i<xs.length-1;i++){
    const w=xs[i+1]-xs[i]-c*.973,x=(xs[i]+xs[i+1])*.5,edge=lateral&&i!==1
    const y=base+.273+(edge?.527:0),h=level-y
    if(edge){
       for(let j=0;j<6;j++){
          const u=x+(j-2.5)*w/6
          g.pin(u,base+.514,.046,w/6-.016,.489,.145,brick,Tex.Wood)
          if(lod)g.pin(u,base+.521,.111,w/6-.074,.37,.043,0x853127,Tex.Wood)
       }
       g.pin(x,y-.062,.132,w,.125,.123,p.red2,Tex.Wood)
    }
    squareDoors(g,x,y+.159,w,h-.159,edge?3:4,lod)
    g.pin(x,y+.08,0,w,.158,.11,brick,Tex.Wood)
    if(!lateral&&lod){
       g.pin(x,base+.06,.291,w-.178,.125,.623,0xd7ccba,Tex.Granite,w*.425,.442)
       g.pin(x,base+.081,.127,w-.238,.173,.291,p.slab,Tex.Granite,w*.488,.283)
    }
 }
 if(!lod)for(const x of xs)g.pin(x,(crown+base)/2,0,c,crown-base,c,p.red,Tex.Wood)
}
export function* munjeong(g:Brush,b:Building,lod:Level){
 const {width:w,depth:d,platform:base}=b,s=b.survey!
 court(g,b,lod,ceremonialStair)
 if(lod){
    g.floor(0,1.252,-.157,16.43,13.285,0xe4d8c6,Tex.BlackBrick,6.476,5.238)
    g.floor(0,base+.006,-.145,13.593,10.675,0xece5cc,Tex.BlackBrick,5.363,4.202)
 }
 yield
 frame(g,b,{x:span(b.grid[0]),z:span(b.grid[1]),base,crown:base+b.columnHeight,eave:s.eave!,mode:'hall',sign:true,face:openings},lod)
 yield
 roof(g,b,{w,d,y:s.eave!,top:b.height,e:overhang(b),inset:s.inset,gable:s.gable},lod)
}
// One horizontal ridge. The upper face of the sill rises in short
// sections with each bed of granite. The last bay frames the centre door.
export function* screenRoad(g:Brush,b:Building,lod:Level){
 const {width:w,depth:d,platform:r}=b,s=b.survey!,top=r+b.columnHeight
 court(g,b,lod)
 const xs=span(b.grid[0]),z=d/2,c=s.postWidth!,h=top-.225
 const floor=(x:number)=>x>=w/2-.05?1.675:x>7?1.245:x>2?.835:r
 for(const x of xs){
    const y=floor(x)
    for(const k of [-1,1])column(g,x,k*z,y,top-y,c,false,lod,true,false,false,.21)
    g.pin(x,top-.094,0,c+.054,.232,d+.294,brick,Tex.Wood,.311,.824)
    if(lod)g.pin(x,top-.129,0,c+.066,.141,d-.228,0xfff4eb,Tex.Eave)
 }
 if(lod){
   const n=64
   for(let i=0;i<n;i++)g.pin(w*((i+.5)/n-.5),top+.084,0,.133,.132,d+.172,p.green,Tex.Wood)
   for(const k of [-1,1])g.pin(0,top+.035,k*.411,w,.153,.157,p.green,Tex.Wood,w*.521)
 }
 for(const k of [-1,1]){
    const [x,v]=at(b,0,k*z)
    g.set(x,0,v,b.orientation*rad+(k<0?Math.PI:0))
    g.pin(0,top-.119,0,w+.136,.251,.235,brick,Tex.Wood,w*.398)
    for(let i=1;i<xs.length;i++){
       const u=(xs[i]+xs[i-1])*.5*k,width=xs[i]-xs[i-1]-c+.022
       const y=Math.min(floor(xs[i-1]),floor(xs[i]))
       const base=Math.max(floor(xs[i]),y)+.185
       g.pin(u,(y+base)/2,0,width,base-y,.176,p.red2,Tex.Wood,width*.89)
       const head=h-.164
       squareDoors(g,u,base,width,head-base,width<2.1?3:4,lod)
       if(lod){
          // The inner leaves face the walker, with the paper towards
          // the first lattice. An interior traveller sees the same red bars.
          g.set(x,0,v,b.orientation*rad+(k<0?0:Math.PI))
          squareDoors(g,-u,base,width,head-base,width<2.1?3:4,lod)
          g.set(x,0,v,b.orientation*rad+(k<0?Math.PI:0))
       }
       g.pin(u,h-.082,.004,width,.175,.205,0xfff7ed,Tex.HeadBeam,width*.482)
    }
    yield
 }
 g.origin(b)
 roof(g,b,{w,d,y:s.eave!,top:b.height,e:overhang(b),up:.121,sweep:.091},lod)
}
