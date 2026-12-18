import {span,type Building,type V3} from '../../plan'
import type {Ramp} from '../../sections'
import type {Brush} from '../brush'
import {court} from '../courts'
import {frame,type Frame} from '../timber'
import {roof,type Level} from '../roofs'
import {stair} from '../masonry'
import {treads} from '../treads'
import {paint as p,Tex} from '../palette'
import {sash,transom} from '../carvings/west-joinery'
import {doorRing} from '../carvings/hardware'
import {boards,upperFrame} from './privy'

const white=0xffffff

// Plain granite cheek with a recessed triangular field and projecting
// square toe, present on both tiers and on the narrower east flight.
function flight(g:Brush,s:Ramp,lod:Level){
 if(!s.stone||!lod)return stair(g,s,lod)
 const {posts,top,bottom,near}=treads(g,s,lod)
 const h=top-bottom
 for(const {x,w,l} of posts){
    const level=bottom+h*.256,peak=top+.081
    const a=(k:number,y:number,z:number):V3=>[x+k*w*.5,y,z]
    g.box(x,(level+bottom)/2,0.5*l,w,level-bottom,l,p.slab,Tex.Granite,.161,l*.417)
    const z=l-.132,t=level+.064
    g.quad(a(-1,peak,0),a(-1,t,z),a(1,t,z),a(1,peak,0),p.stone,Tex.Granite,.526,.233)
    g.box(x,(t+level)/2,l-.066,w,t-level,.132,p.stone,Tex.Granite)
    for(const k of [-1,1]){
       const u=a(k,peak,0),v=a(k,t,z)
       g.quad(u,v,a(k,level-.017,z),a(k,level-.017,0),p.slab,Tex.Granite,.384,.304)
       if(!near)continue
       // The sloping cap is proud of the set-back side stone.
       g.beam(u,v,.081,.053,0xd5caba,'cube',Tex.Granite)
       g.pin(x+k*(w*.5+.004),level-.034,l*.5,.031,.121,l,0xd1c2a9,Tex.Granite)
       g.pin(x+k*(w*.5+.003),bottom+h*.579,.047,.032,h*.832,.097,p.stone,Tex.Granite)
       const r=k*1.023,u1=a(r,peak-.158,.121),v1=a(r,level+.063,z-.131),w1=a(r,level+.063,.121)
       g.tri(u1,v1,w1,0x998e7f,Tex.Granite,.423,.231)
       g.beam(u1,v1,.022,.026,0x716759,'cube',Tex.Granite)
       g.beam(w1,v1,.037,.022,0xd1c9b8,'cube',Tex.Granite)
    }
    g.quad(a(-1,peak,0),a(1,peak,0),a(1,level,0),a(-1,level,0),p.stone,Tex.Granite)
 }
}

// The back has just two windows, at the ends. Each end elevation
// carries two four-leaf doors under separate diamond lights.
const infill:NonNullable<Frame['face']>=(g,b,f,xs,i,lod,c)=>{
 const near=lod===2,base=f.base,h=b.columnHeight
 const red=0x9a4034
 for(const [j,x] of xs.entries()){
    if(!(i%2)||j&&j<xs.length-1){
       g.box(x,base+.124,0,.626,.248,.625,0xd1c5b2,Tex.Granite)
       g.box(x,base+(h+.234)/2,0,c,h-.216,c,red,Tex.Post)
    }
    if(!j)continue
    const w=x-xs[j-1],m=x-w/2
    const a=w-c-.168,n=!(i%2)&&(j===1||j===5)?2:4,q=a/n
    const shut=i===2&&n>2
    g.box(m,base+h*.5,-.121,w,h,.126,shut?0xba6051:0x382623,shut?Tex.Plaster:Tex.Wood)
    g.box(m,base+.113,0,w-c,.229,.347,p.stone,Tex.Granite,w*.48,.268)
    g.box(m,base+.304,0,w,.157,.236,red,Tex.Wood)
    if(shut){
       g.box(m,base+1.667,0,w,.135,.231,p.red2,Tex.Wood)
       if(near)for(const y of [.436,1.774,1.568,2.912]){
          g.pin(m,base+y,-.047,w,.027,.042,0xf4bc91)
          g.pin(m,base+y+.028,-.049,w,.022,.043,0x803d31)
       }
       continue
    }
    if(!lod){
       g.box(m,base+1.403,.021,a,2.045,.124,0x83bcab,Tex.Lattice,n,2)
       g.box(m,base+2.697,.021,a,.417,.124,0x619784,Tex.Transom,n/2,1)
       continue
    }
    g.box(m,base+2.484,0,w,.127,.253,p.red2,Tex.Wood)
    g.box(m,base+2.971,0,w,.14,.24,p.red2,Tex.Wood)
    for(const k of [-1,1]){
       g.pin(m+k*(a+.084)/2,base+1.667,0,.084,2.637,.18,red,Tex.Wood)
       if(near)g.pin(m+k*a/2,base+1.661,.103,.021,2.638,.022,p.red2,Tex.Wood)
    }
    for(let r=0;r<n;r++){
       const u=m+q*(r+.5-n*.5)
       g.part(near?sash.near:sash.far,u,base+.373,.051,(q-.01)/.593,1,1,white)
       if(r%2===0){
          g.part(near?transom.near:transom.far,u+q*.5,base+2.52,.049,(2*q-.008)/.938,.927,1,0xb6ecda)
       }
    }
    if(near)doorRing(g,m-.027,base+1.332,.126,.37)
 }
}

export function* taeryeongjeon(g:Brush,b:Building,lod:Level){
 const s=b.survey!
 court(g,b,lod,flight)
 yield
 frame(g,b,{x:span(b.grid[0]),z:span(b.grid[1]),mode:'hall',base:b.platform,crown:b.platform+b.columnHeight,
    eave:s.eave!,customPosts:true,face:infill,support:upperFrame,sign:true},lod)
 yield
 roof(g,b,{w:b.width,d:b.depth,e:s.overhang!,y:s.eave!,top:s.ridgeSection![0]-.436,
    inset:s.inset,gable:.421,spring:.218,gablePanel:boards},lod)
}
