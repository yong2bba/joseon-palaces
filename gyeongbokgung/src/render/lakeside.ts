import {type Building} from '../plan'
import {banquetIsland,islandRails,jetty,lakeBridges,bridge,raisedSpan} from '../sections'
import {lotusRail} from './carvings/bridge-rail'
import {lakePost} from './carvings/lake-figures'
import type {Brush} from './brush'
import {paint as p,Tex,tint} from './paint'
import {type Level} from './roofs'

// The handrail follows one continuous level over the parapet and
// the three crossings. 111/114 split the long elevations in two.
function rail(g:Brush,x:number,z:number,side:boolean,w:number,count:number,fine:boolean){
 g.set(x,.31,z,side?Math.PI/2:0)
 g.pin(0,-.068,0,w,.136,.367,p.slab,Tex.Granite,w/2.947,.14)
 lotusRail(g,w,count,fine,.556,.598,0,[-w/2,0,0],.222)
}

// The small projection in the original drawing is read as the western
// boarding steps. The lower stones continue below the water.
export function lakeside(g:Brush,lod:1|2){
 const q=banquetIsland
 const count=[39,39,23,23,5,15,17,1]
 for(const [i,r] of islandRails.entries())rail(g,r.x,r.z,r.side,r.w,count[i],lod===2)
 for(const sx of [-1,1])for(const sz of [-1,1]){
    lakePost(g,q.x+(q.w*.5-.18)*sx,.31,q.z+(q.d*.5-.18)*sz,lod===2,sx>0?6:7,sz)
 }
 for(const d of [-1,1])lakePost(g,q.l+.18,.31,jetty.z+d*jetty.d*.5,lod===2,8,d)
 g.set(q.l,0,jetty.z)
 const l=jetty.w/jetty.steps
 for(let j=0;j<jetty.steps;j++){
   const y=.18-j*.167
   g.box(-l*(j+.5),y/2-.616,0,l,y+1.232,jetty.d-.23,p.slab,Tex.Blocks,1,1,.8,1,1)
   const d=jetty.d*.5-.08,cut=j%3===0?[-d,-.612,.851,d]:[-d,j%3===1?.282:-.248,d]
   for(let i=1;i<cut.length;i++)g.pin(-l*(j+.528),y-.044,(cut[i]+cut[i-1])*.5,
      l+.037,.091,cut[i]-cut[i-1]-.016,tint(p.stone,.931+.012*(j+2*i)%0.073),Tex.Granite,.421,.827)
 }
 g.set()
}

// Cross sections 108-110 show four shafts on each southern pier,
// three under the two narrower decks, three rows on the north bridge.
export function lakeBridge(g:Brush,b:Building,lod:Level){
 const {width:w,length:l,angle,surface}=bridge(b),special=raisedSpan(b)
 const L=l/2,h=b.height
 g.set(b.center[0],0,b.center[1],angle)
 const cut=special?[-w/2,-special/2,special/2,w/2]:[-w/2,0,w/2]
 const index=lakeBridges.indexOf(b)
 const segments=lod?[21,23,25][index]:5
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
 const rows=index===0?3:2,cols=index===2?4:3
 for(let j=0;j<rows;j++){
    const z=l*((j+1)/(rows+1)-.5)
    g.pin(0,h-.466,z,w+.328,.368,.603,p.slab,Tex.Granite,2)
    for(let i=0;i<cols;i++){
       const x=(w-.674)*(i/(cols-1)-.5)
       const radius=index===0?.237:.211
       g.lathe(x,h-.65,z,[[radius*1.22,-1.835],[radius*1.14,-1.131],[radius,-.731],[radius,0]],4,p.granite,Tex.Granite)
       g.pin(x,-1.15,z,.741,.179,.722,p.slab,Tex.Granite)
    }
 }
 for(const sz of [-1,1]){
    const [x,v]=b.center,z=v+sz*(w*.5-.19)
    rail(g,x,z,false,l-.384,9,lod===2)
    for(const sx of [-1,1])lakePost(g,x+sx*(L-.192),h,z,lod===2,4-index*2+(sx===1?0:1),sz)
 }
 g.set()
}
