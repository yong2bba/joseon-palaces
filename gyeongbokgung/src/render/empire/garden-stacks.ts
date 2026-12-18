import type {Building} from '../../plan'
import type {Brush} from '../brush'
import type {Level} from '../roofs'
import {flueLetters,headers,hippedPans} from '../carvings/brick-seals'
import {panTiles,flue} from '../carvings/flue'
import {Tex,paint} from '../palette'

const sizes=[[.415,.56],[.615,.72],[.455,.555]]
export function ondol(g:Brush,b:Building,lod:Level){
 const {panel,pots}=b.survey!.stack!,w=b.width
 const pair=panel<2,h=b.height,base=pair?.948:.519
 const cap=h-.296,scale=(cap-base)/3.282
 const fine=lod===2
 if(pair){
    const east=panel===0,d=east?-1:1
    // A common stepped granite bed closes the slot below the two stacks.
    for(let j=0;j<2;j++){
       const pad=(1.374-w-.003)/2
       g.box(d*pad/2,.14+.273*j,0,w+pad,.266+j*.011,w+.069-j*.051,
          j?0xc6ac8b:0xb79773,Tex.Granite,.951,.362,.841,.976)
    }
    if(!east)g.box(.739,.523,-.158,.59,.482,.458,paint.granite,Tex.Blocks,.42,.33)
 }
 g.box(0,base-.412,0,w,.314,w,paint.granite,Tex.Granite,.73,.32,.85,.962)
 g.box(0,base-.145,0,w-.013,.298,w-.026,pair?0x786f65:0xb59782,Tex.Brick,1,.452)
 g.part(fine?headers.near:headers.far,0,base,0,w-.035,scale,w-.035,0xffffff)
 if(panel){
    const [u,v]=sizes[panel-1],shape=flueLetters[panel-1]
    g.part(fine?shape.near:shape.far,0,base+1.089*scale,w*.5-.013,u,v,1,0xffffff)
 }
 const edge=w*1.37
 for(let j=0;j<4;j++){
    const a=j*Math.PI*.5
    if(panel===2)panTiles(g,edge,cap-.34,6,fine,a)
    else{
       const tiles=hippedPans[panel===1?1:0]
       g.part(fine?tiles.near:tiles.far,0,cap-.34,0,edge,1,edge,0xffffff,Tex.White,1,1,a)
    }
 }
 const pot=pots===2?.869:.932
 for(let j=0;j<pots;j++){
    const x=(j+.5-pots/2)*.328,height=.354*pot
    if(lod){
       g.pin(x,cap-.021,0,.366,.064,.355,paint.stone,Tex.Granite)
       g.pin(x,cap+.018,0,.313,.04,.314,0x574943,Tex.Granite)
    }
    flue(g,x,h-height,0,pot,fine)
 }
}
