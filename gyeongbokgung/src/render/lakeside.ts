import {type Building} from '../plan'
import {banquetIsland,islandRails,jetty,lakeBridges,bridge,raisedSpan} from '../sections'
import {carve,type Animal} from './court-figures'
import {terraceRail} from './terrace'
import type {Brush} from './brush'
import {paint as p,Tex,tint} from './paint'
import {type Level} from './roofs'

function endPost(g:Brush,x:number,y:number,z:number,lod:1|2,animal:Animal,angle:number){
 g.set(x,y,z,angle)
 g.part('oct',0,.438,0,.388,.877,.388,p.stone,Tex.Granite)
 g.part('oct',0,.081,0,.476,.168,.476,p.slab,Tex.Granite)
 g.part('oct',0,.877,0,.422,.078,.422,p.slab,Tex.Granite)
 if(lod===2)carve(g,animal,.916)
 else g.ball(0,1.068,0,.302,.346,.328,p.stone,Tex.Granite)
}
// The small projection in the original drawing is read as the western
// boarding steps. The lower stones continue below the water.
export function lakeside(g:Brush,lod:1|2){
 const q=banquetIsland
 for(const r of islandRails)terraceRail(g,r,lod)
 const signs:Animal[]=['소','토끼','쥐','닭','말','양']
 let i=0
 for(const sx of [-1,1])for(const sz of [-1,1]){
    endPost(g,q.x+(q.w*.5-.18)*sx,.18,q.z+(q.d*.5-.18)*sz,lod,signs[i++],Math.atan2(sx,sz))
 }
 for(const d of [-1,1])endPost(g,q.l+.18,.18,jetty.z+d*jetty.d*.5,lod,signs[i++],-Math.PI*.5+d*.674)
 g.set(q.l,0,jetty.z)
 const l=jetty.w/6
 for(let j=0;j<6;j++){
   const y=.18-j*.167
   g.box(-l*(j+.5),y/2-.477,0,l,y+.954,jetty.d-.23,p.slab,Tex.Blocks,1,1,.8,1,1)
   g.pin(-l*(j+.528),y-.046,0,l+.049,.092,jetty.d-.16,p.stone,Tex.Granite,.421,1.446)
 }
 g.set()
}

// All three bridges lie east-west. Two rows of stone piers support
// large transverse slabs. Only the southern bridge has a raised way.
export function lakeBridge(g:Brush,b:Building,lod:Level){
 const {width:w,length:l,angle,surface}=bridge(b),special=raisedSpan(b)
 const L=l/2,h=b.height
 g.set(b.center[0],0,b.center[1],angle)
 const cut=special?[-w/2,-special/2,special/2,w/2]:[-w/2,0,w/2]
 const segments=lod?19:5
 for(let j=0;j<segments;j++){
   const z=-L+l*j/segments,q=z+l/segments,y=surface(z),y2=surface(q)
   for(let k=1;k<cut.length;k++){
     const a=cut[k-1],d=cut[k],dh=special&&k===2?.052:0
     const c=tint(p.stone,1-.014*((j*3+k)%5))
     g.quad([a,y2+dh,q],[d,y2+dh,q],[d,y+dh,z],[a,y+dh,z],c,Tex.Granite,.793,.354)
     if(lod===2&&j<segments-1)g.pin((a+d)/2,y2+dh-.003,q,d-a,.01,.014,p.shadeStone)
   }
   for(const x of [-w/2,w/2])g.quad([x,y-.286,z],[x,y2-.286,q],[x,y2,q],[x,y,z],p.slab,Tex.Granite,1,.521)
   if(special)for(const x of [-special*.5,special*.5])
     g.beam([x,y+.026,z],[x,y2+.026,q],.206,.067,p.stone,'cube',Tex.Granite)
 }
 if(!lod)return
 for(const d of [-1,1]){
    const z=l*d/6
    g.pin(0,h-.353,z,w-.233,.29,.591,p.slab,Tex.Granite,2)
    for(const x of [-.31*w,.31*w]){
       g.part('oct',x,-.52,z,.545,1.25,.545,p.granite,Tex.Granite)
       g.pin(x,-.135,z,.722,.176,.737,p.slab,Tex.Granite)
    }
 }
 for(const sz of [-1,1]){
    const index=lakeBridges.indexOf(b)
    const animals:Animal[]=['토끼','범','소','쥐','원숭이','양']
    const x=b.center[0],z=b.center[1]+sz*(w*.5-.157)
    terraceRail(g,{x,y:h,z,side:false,w:l-.374},lod)
    for(const sx of [-1,1])endPost(g,x+sx*(L-.187),h,z,lod,animals[index*2+(sx===1?1:0)],Math.atan2(sx*.753,-sz))
 }
 g.set()
}
