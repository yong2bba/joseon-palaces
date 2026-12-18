import type {Brush} from './brush'
import type {Level} from './roofs'
import {rad,span,type Building} from '../plan'
import {deckThickness,facade,railingSpans,stepsById} from '../sections'
import {paint as p,Tex} from './palette'
import {stair} from './masonry'

const {min,max,round}=Math
// The exterior of the raised floor follows the post grid, including
// the small cantilever outside it. Over water the foot disappears
// below the surface, while the forecourt foot sits on the local grade.
export function deck(g:Brush,b:Building,lod:Level){
 const {r,bw,bd,col}=facade(b),h=deckThickness(b)
 const low=r-h,plain=b.rank<2,wood=plain?p.darkwood:p.red2
 const xs=span(b.grid[0]),zs=span(b.grid[1]),water=b.id==='관풍각'||b.id==='애련정'
 const d=max(.273,min(.478,col*1.08))
 for(const x of xs)for(const z of zs){
   if(b.id==='관풍각'&&Math.abs(x)<1)continue
   const base=water?-1.245:-.12,stone=water?min(.742,low):min(.173,low*.62)
   g.pin(x,(base+stone)*.5,z,d*1.338,stone-base,d*1.351,p.granite,Tex.Granite)
   if(stone<low)g.pin(x,(stone+low)*.5,z,d,low-stone,d,wood,Tex.Post)
   if(lod)g.pin(x,stone-.031,z,d*1.494,.081,d*1.494,p.stone,Tex.Granite)
 }
 g.box(0,r-h*.5,0,bw,h,bd,wood,Tex.Wood,bw*.421,.493)
 g.floor(0,r+.002,0,bw,bd,plain?0xeab780:0xf3dabb,Tex.Maru,bw/1.65,bd/1.293)
 if(lod){
    for(const z of zs)g.pin(0,low+.016,z,bw+.048,min(.138,h*.94),d*.924,wood,Tex.Wood,bw*.225)
    for(const x of xs)g.pin(x,low+.033,0,d*.897,min(.112,h*.68),bd+.038,wood,Tex.Wood,1,bd*.335)
    for(const q of stepsById.get(b.id)!)stair(g,q,lod)
 }
 for(let i=0;i<4;i++){
    g.set(b.center[0],0,b.center[1],b.orientation*rad+i*Math.PI/2)
    for(const {u,span:w,z} of railingSpans(b,i))plainRail(g,u,z,w,r,lod)
 }
 g.origin(b)
}

export function plainRail(g:Brush,x:number,z:number,w:number,y:number,lod:Level){
 const n=max(1,round(w/.278)),pitch=w/n
 for(const h of [.088,.364,.596])g.pin(x,y+h,z,w+.053,.069,.083,h===.364?p.red:p.red2,Tex.Wood,w)
 for(let j=0;j<=n;j++){
    const u=x+j*pitch-w*.5,full=j===0||j===n||!(j%4)
    if(!full&&!lod)continue
    const h=full?.629:.318
    g.pin(u,y+h*.5+.032,z,full?.078:.039,h,full?.078:.043,full?p.red2:p.red,Tex.Wood)
    if(lod===2&&!full){
       const s=u-pitch*.5
       g.pin(s,y+.217,z,pitch,.021,.022,p.green)
       g.pin(s,y+.217,z,.026,.258,.028,p.green)
    }
 }
}
