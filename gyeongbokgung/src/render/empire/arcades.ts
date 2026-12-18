import type {Building,Rect,V3} from '../../plan'
import type {Brush} from '../brush'
import {Tex,tint} from '../palette'
import type {Level} from '../roofs'
import {arch,ashlar,block,casement,cornice,edge,light,limestone,oak,plane,podium,slate,windows,zinc} from './joinery'
import {hip} from './zinc'
import {turnedRail} from './balcony'
import {tablet} from './rounded'

const {PI,min,abs}=Math
const pale=0xf9f1dc,offWhite=0xe7ddcb,metal=0xb0b1a9

// Five broad bays and the narrow opening between the third and fourth
// of them. The two stacks and the eastern gable show above the tree
// line on the postcard. Width and detailing are taken as estimates.
function gables(g:Brush,b:Building,lod:Level){
 const eave=b.platform+2*b.columnHeight+.146
 const ridge=b.height-.471,span=b.width*.5+.167,L=b.depth*.5+.296
 g.origin(b)
 g.pin(0,eave-.088,0,2*span,.176,2*L,offWhite,Tex.Plaster)
 for(const s of [-1,1]){
    const a:V3=[-span*s,ridge,0],h:V3=[span*s,ridge,0]
    const l:V3=[-span*s,eave,s*L],r:V3=[span*s,eave,s*L]
    g.quad(l,r,h,a,metal,Tex.Iron,11.46,6.149)
    g.beam(l,r,.138,.103,0x69645b,'cube',Tex.Iron)
    g.tri([span*s,eave,L*s],[span*s,eave,-L*s],h,limestone,Tex.Plaster,6.53,1.839)
    for(const end of [-L,L]){
       const q:V3=[span*s,eave,end]
       g.beam(q,h,.184,.214,light,'cube',Tex.Granite)
       if(lod)g.beam([span*s,eave+.074,end],[span*s,ridge+.079,0],.273,.074,zinc,'cube',Tex.Iron)
    }
    if(lod===2)for(let i=-12;i<=12;i++){
       g.beam([.423*i,eave,s*L],[.423*i,ridge,0],.028,.039,0x8f8a7b,'cube',Tex.Iron)
    }
    const x=s<0?-2.347:5.296,d=s<0?-.483:0
    g.box(x,ridge-.63,d,.485,1.987,.573,limestone,Tex.Plaster)
    g.pin(x,ridge+.344,d,.636,.202,.743,light,Tex.Granite)
    g.pin(x,ridge+.449,d,.356,.025,.389,0x3f3833)
    if(lod){
       g.pin(x,ridge+.178,d,.591,.072,.684,offWhite,Tex.Granite)
       g.pin(5.341*s,4.001,5.106,.077,7.412,.077,0x6e6050,Tex.Iron)
    }
 }
 g.pin(0,ridge,0,b.width+.553,.135,.128,zinc,Tex.Iron)
}

export function* brickGallery(g:Brush,b:Building,lod:Level){
 const s=b.survey!.portico!,y=b.platform,h=b.columnHeight
 const width=b.width,front=b.depth*.5
 const posts=s.posts,corner=posts.filter(q=>abs(q[1]-front)<.01)
 const sides=[-1,1].map(d=>posts.filter(q=>abs(q[0]-d*width*.5)<.013).sort((a,b)=>d*(b[1]-a[1])))
 podium(g,b,lod)
 for(const rect of s.rooms)block(g,rect,y,y+2*h,pale,Tex.Plaster)
 yield
 for(let j=0;j<2;j++){
    const low=y+j*h,top=low+h
    g.origin(b)
    for(const q of s.slabs)cornice(g,q,top-.041,.108,.245,ashlar,lod)
    for(const [x,z,w,d] of posts){
       const q:Rect=[x-w*.5,z-d*.5,x+w*.5,z+d*.5]
       block(g,q,low,top,pale,Tex.Plaster)
       block(g,q,low,low+.234,tint(offWhite,.936),Tex.Granite,.039)
       if(lod)cornice(g,q,top-1.063,.045,.126,limestone,lod)
    }
    for(const row of [corner,...sides]){
       for(let i=1;i<row.length;i++){
          const [x,z,w]=row[i-1],[u,v,d]=row[i]
          const gap=edge(g,b,[x,z,u,v])-(d+w)*.5
          const rise=min(.712,gap*.471)
          const spring=top-rise-(gap<.636?.792:.329)
          arch(g,0,0,gap,spring,top,.999*rise,.382,lod,pale,Tex.Plaster,light)
          if(row!==corner||j||i!==3)turnedRail(g,gap+.019,low,lod)
       }
    }
    plane(g,b,0,3.463)
    for(const i of [1,2,3,5,6]){
       const mid=(corner[i-1][0]+corner[i][0])*.5
       const x=i===1?mid+.665:i===6?mid-.643:mid
       const entry=!j&&i===3
       casement(g,x,.017,low+(entry?.038:.831),entry?1.302:.766,entry?2.281:1.453,lod,oak,entry,2,3,offWhite)
       if(entry)tablet(g,b,lod,x,low+2.558,.284,0x8d482c)
    }
    for(const k of [-1,1]){
       plane(g,b,k===1?4.283:-4.243,-.77,k*PI/2)
       windows(g,8.317,4,low,h,lod,oak)
    }
    plane(g,b,.018,-5.013,PI)
    windows(g,8.41,5,low,h,lod,oak)
    yield
 }
 gables(g,b,lod)
}

export function villa(g:Brush,b:Building,lod:Level){
 const s=b.survey!.portico!,y=b.platform,hi=y+b.columnHeight
 podium(g,b,lod)
 for(const rect of s.rooms){
    block(g,rect,y,hi,0xe2d3b9,Tex.Plaster)
    cornice(g,rect,hi,.185,.213,light,lod)
 }
 hip(g,10.897,11.412,hi+.156,b.height,lod,slate,3.06)
 for(const k of [-1,1]){
    g.origin(b)
    hip(g,3.707,5.1,hi+.081,hi+1.407,lod,zinc,1.84,4.573*k)
    plane(g,b,6.176*k,0,k*PI/2)
    windows(g,4.025,2,y,hi-y,lod,oak)
    plane(g,b,0,5.24*k,k===1?0:PI)
    windows(g,9.577,5,y,hi-y,lod,oak,k===1?2:-1,ashlar)
    for(const i of [-1,1]){
       plane(g,b,k*4.845,3.592*i,k*PI/2)
       windows(g,2.888,1,y,hi-y,lod,oak)
    }
 }
 g.origin(b)
}
