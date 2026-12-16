import {brickPortal} from './carvings/brick-arch'
import {parapetBeast} from './carvings/haechi'
import {waterSpout} from './carvings/spout'
import {at,rad,type Building,type V3} from '../plan'
import {lintelRelief,rampart} from './carvings/arch'
import {interiorStairs} from '../sections'
import type {Brush} from './brush'
import {paint as p,Tex,tint} from './paint'
import type {Level} from './roofs'

type Stairs=ReturnType<typeof interiorStairs>[number]
const {PI,sin,cos}=Math

// The little arched side doors are perpendicular to the vaulted gate below.
function sideDoor(g:Brush,b:Building,q:Stairs,lod:Level){
 const grand=b.id==='광화문',r=grand?.638:.533,h=grand?1.453:1.337,top=grand?h+.945:h+r+.442
 const w=grand?2.34:2.091
 const [x,z]=at(b,q.s*(q.start-.09),q.z0)
 g.set(x,b.platform,z,b.orientation*rad+q.s*PI/2)
 if(b.id==='영추문'||b.id==='신무문')return brickPortal(g,b.id,q.s,lod)
 if(!lod)return g.box(0,top/2,0,w,top,.71,p.stone,Tex.Blocks)
 for(const s of [-1,1]){
   g.box(s*(w/2+r)*.5,top/2,0,w/2-r,top,.68,0xdccfbc,Tex.Blocks,.21,1.14)
   g.pin(s*(w/2-.081),.49,0,.34,.981,.929,p.stone,Tex.Granite)
 }
 const n=lod===1?7:13
 for(let i=0;i<n;i++){
   const arc=(j:number,t:number,a=0):V3=>[-(r+a)*cos(j*PI/n),h+(r+a)*sin(j*PI/n),t]
   const c=tint(p.stone,.984+.057*cos(i*3.788))
   g.quad(arc(i,-.341),arc(i+1,-.341),arc(i+1,.341),arc(i,.341),p.slab,Tex.Granite)
   for(const s of [-1,1]){
      const A=arc(i,s*.34),B=arc(i+1,s*.34)
      g.quad(A,B,[B[0],top,B[2]],[A[0],top,A[2]],p.stone,Tex.Granite)
      if(grand&&s===1)continue
      const k=s*.352
      g.quad(arc(i+.014,k),arc(i+.986,k),arc(i+.986,k,.21),arc(i+.014,k,.21),c,Tex.Granite)
   }
 }
 if(grand||b.name==='건춘문')lintelRelief(g,grand,h,lod===2)
 g.pin(0,(top-.053)/2,0,2*r+.013,top-.053,.179,0xebdbd0,Tex.Door,1,1)
 g.pin(0,top+.048,0,w+.158,.128,.787,p.slab,Tex.Granite)
 if(lod===2){
   // A rolled stone cap, and a scroll projecting above the inner cheek.
   g.pin(0,top+.157,0,w+.134,.136,.836,0xb1a99c,Tex.Granite)
   g.pin(0,top+.254,0,w+.238,.077,.892,0xafa594,Tex.Granite)
   const u=q.s*(q.w/2-.192)
   g.pin(u,.132,.277,.349,.32,.594,p.stone,Tex.Granite)
   g.beam([u-.187,.33,.493],[u+.187,.33,.493],.365,.365,p.stone,'wood',Tex.Granite)
   g.ball(u+q.s*.194,.33,.493,.042,.299,.299,p.granite)
   g.ball(u+q.s*.215,.342,.48,.038,.228,.228,p.slab)
 }
}

function flight(g:Brush,b:Building,q:Stairs,lod:Level){
 const {w,angle,run,level,landing,n}=q
 const [x,z]=at(b,q.s*q.start,q.z0),h=b.platform,rise=h-level,dz=run/n
 g.set(x,0,z,angle)
 const stone=0xd7ccbb
 // Ascending masonry with long, uninterrupted courses on the outside.
 const cheek=(t:number,z:number):V3=>[t*w*.5,h+.092-z*rise/run,z]
 for(const s of [-1,1]){
   const u=s*w/2
   const face=g.count
   for(const v of [[u,0,0],[u,0,run],cheek(s,run),cheek(s,0)] as V3[])
      g.vertex(v,[s,0,0],stone,Tex.Blocks,v[2]/3.7,v[1]/2.65,v[1]>.09?.965:.752)
   g.face(face,face+1,face+2,face+3)
   const a=s*(w-.314)/2
   g.beam([a,h+.131,-.082],[a,level+.151,run+.054],.383,.283,p.stone,'cube',Tex.Granite,1,run*.54)
 }
 if(!lod)g.quad(cheek(-1,run),cheek(1,run),cheek(1,0),cheek(-1,0),p.stone,Tex.Paving)
 else for(let j=0;j<n;j++){
   const a=j*dz,y=h-rise*j/n
   g.pin(0,y-rise/n*.642,a+dz*.5,w-.291,1.284*rise/n,dz+.004,stone,Tex.Granite,w/2.163)
 }
 if(level){
   // The lines on either side of Sinmumun continue into low, flat landings.
   const d=w-1.182
   g.box(-q.s*.591,level/2,run+landing/2,d,level,landing,stone,Tex.Blocks,d/3.7,level/2.65)
   const count=6
   for(let i=0;i<count;i++){
     const h=level*(count-i)/count
     g.pin(q.s*(w/2-1.182+(i+.5)*1.182/count),h/2,run+landing/2,1.182/count,h,landing,p.slab,Tex.Granite)
   }
   g.pin(0,level/2,run-.09,w-.032,level,.18,stone,Tex.Blocks)
 }
 if(!lod)return
 // The two sides of the stair enclosure have solid stone cheeks.
 for(const s of [-1,1]){
    const u=s*(w/2-.082)
    g.quad([u,level,run],[u,level,0],[u,h,0],[u,level+.013,run],p.stone,Tex.Granite,run*.52,2.72)
 }
}

export function gateCrown(g:Brush,b:Building,lod:Level){
 const w=b.width,d=b.depth,h=b.platform,wide=b.name==='광화문'
 const parapet=(x:number,z:number,w:number)=>{
   if(w<.02)return
   g.box(x,h+.447,z,w,.863,.378,wide?0x8b8a8a:0xb9ac98,lod?Tex.Brick:Tex.Course,w/1.447,.758,.95,1,3)
   if(wide&&x===0&&lod)rampart(g,z,h,w,lod===2)
   g.pin(x,h+.893,z,w+.011,.099,.465,0xbcb6a2,Tex.Granite)
 }
 parapet(0,d*.5-.148,w-.124)
 parapet(0,-d*.5+.149,w-.123)
 for(const q of interiorStairs(b)){
    const {s,start,outer,front,extension,back}=q
    // Wall-facing stone wing alongside the stair.
    // The masonry covers the end of the wall coping where it meets the stairs.
    const inner=outer-.214
    const x=s*(start+extension/2),z=(inner+front)/2,l=front-inner
    g.box(x,h/2,z,extension,h,l,0xe6d8c2,Tex.Blocks,extension/3.7,h/2.65,.73,1,1)
    g.pin(x,h-.106,z,extension+.102,.214,l+.128,p.stone,Tex.Granite,extension*.29)
    parapet(x,front-.148,extension+.024)
    parapet(x,inner+.15,extension-.063)
    g.pin(s*(start+extension-.17),h+.439,z,.349,.887,l-.248,0xb6ab94,Tex.Brick)
    g.pin(s*(start+extension-.17),h+.89,z,.458,.109,l-.249,0xbcb6a2)
    if(wide){
      const m=d/2-front,n=back+d/2
      for(const [v,span] of [[front+m/2,m],[-d/2+n/2,n]]){
        g.pin(s*(start-.17),h+.437,v,.349,.879,span,0xb6ab94,Tex.Course)
        g.pin(s*(start-.17),h+.888,v,.458,.105,span+.079,0xbcb6a2)
      }
    }
    if(q.shoulder){
       const {x,z,w,d,top}=q.shoulder
       g.box(x,(top-.169)/2,z,w,top-.169,d,0xe3d6bf,Tex.Blocks,w/3.7,(top-.169)/2.65,.732,1,3)
       g.pin(x,top-.093,z,w+.073,.186,d+.111,p.stone,Tex.Granite)
       if(lod)g.part(lod===2?parapetBeast.near:parapetBeast.far,x,top,z+d*.5-.733,s*1.145,.989,1.604,0xd4bf9c)
    }
    flight(g,b,q,lod)
    sideDoor(g,b,q,lod)
    g.origin(b)
 }
 if(!lod)return
 const east=b.name==='건춘문',north=b.name==='신무문'
 for(const dir of [-1,1])for(const s of [-1,1]){
    const angle=dir>0?0:PI,z=dir*d/2
    if(wide)for(const j of [3.01,6.584,11.847]){
       waterSpout(g,dir>0?'head':'folded',s*j,h-.67,z,.466,.467,.577,angle,lod===2)
    }else{
       waterSpout(g,east?'open':'flower',s*(north?4.577:4.76),h-.755,z,.485,.45,.652,angle,lod===2)
    }
 }
}
