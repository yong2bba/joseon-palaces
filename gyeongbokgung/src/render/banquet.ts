import {type Building} from '../plan'
import {banquetRect,banquetStairs,facade} from '../sections'
import type {Brush} from './brush'
import {paint as p,Tex,tint} from './paint'
import type {Level} from './roofs'

const white=0xffffff,stone=0xe1d5c1
// Four-sided tapered shafts on the outside. The upper pillars also
// taper, with a square foot on the wooden sill rather than a plinth.
export function squarePost(g:Brush,x:number,z:number,y:number,h:number,d:number,wood:boolean){
 const top=d*(wood?.423:.383),r=d*.5,col=wood?p.red:stone,pattern=wood?Tex.Post:Tex.Granite,v=wood?1:2.314
 for(const s of [-1,1]){
   g.quad([x-s*r,y,z+s*r],[x+s*r,y,z+s*r],[x+s*top,y+h,z+s*top],[x-s*top,y+h,z+s*top],col,pattern,1,v,.824,.891)
   g.quad([x+s*r,y,z+s*r],[x+s*r,y,z-s*r],[x+s*top,y+h,z-s*top],[x+s*top,y+h,z+s*top],col,pattern,1,v,.824,.891)
 }
}
function interior(g:Brush,x:number[],z:number[],base:number,top:number,lod:Level){
 // Inner ring and six central posts on two progressively raised floors.
 const W=x[6]-x[1],D=z[4]-z[1],h=base+.311,high=base+.567
 const stepped=(y:number,w:number,d:number)=>{
   g.box(0,y-.146,0,w,.291,d,p.rust,Tex.Wood,w*.533)
   g.floor(0,y+.002,0,w,d,white,Tex.Maru,w*.415,d*.424)
 }
 stepped(h,W,D);stepped(high,x[5]-x[2],z[3]-z[2])
 for(let i=1;i<=6;i++)for(let j=1;j<=4;j++){
    const X=x[i],Z=z[j],outer=i===1||i===6||j===1||j===4
    g.part('pillar',X,(base+top)/2,Z,.491,top-base,.491,p.red,Tex.Post)
    if(!lod)continue
    if(outer)g.pin(X,h+.105,Z,.525,.239,.514,p.red2,Tex.Wood)
    if(lod===2)g.part('roll',X,top-.367,Z,.53,.513,.53,white,Tex.Eave)
 }
 for(const s of [-1,1]){
   // Closed fretwork around the innermost raised centre. Farther out,
   // hinged panels are lifted clear of the gallery at the eaves.
   const d=z[3]-z[2],w=x[5]-x[2]
   const y=high+(top-high)*.518
   g.box(0,y,s*d/2,w,top-high,.066,0xeebd86,Tex.Fret,w*1.41,3)
   g.box(s*w/2,y,0,.066,top-high,d,0xeebd86,Tex.Fret,1,3)
   for(const t of [-.89,.89]){
      g.pin(0,y+t,s*d/2,w,.157,.146,p.rust)
      g.pin(s*w/2,y+t,0,.146,.157,d,p.rust)
   }
   if(!lod)continue
   for(const lateral of [true,false]){
     const a=lateral?z:x
     const cross=s*(lateral?W:D)*.5
     for(let j=2;j<a.length-1;j++){
       const u=(a[j]+a[j-1])*.5,size=a[j]-a[j-1]-.421
       const beam=(along:number,y:number,offset:number,w:number,h:number,d:number,col:number,tex:Tex=Tex.Wood)=>{
          if(lateral)g.pin(cross+offset,y,u+along,d,h,w,col,tex,1,2)
          else g.pin(u+along,y,cross+offset,w,h,d,col,tex,2)
       }
       beam(0,top-.392,0,size,.866,.18,0xf6dab0,Tex.Paper)
       beam(0,top-.838,0,size,.184,.216,p.red)
       beam(0,top-.564,-s*.748,size,.086,1.647,p.jade,Tex.JadeWindow)
       if(lod===2)for(const t of [-1,1])beam(size*.43*t,top-.562,-s*.657,.062,.099,1.803,p.deep)
     }
   }
 }
}
function undercroft(g:Brush,b:Building,x:number[],z:number[],lod:Level){
 const {bw,bd,r,t}=facade(b),h=r-t
 const {w,d,lift}=banquetRect
 g.box(0,r-h*.5,0,bw,h,bd,p.slab,Tex.Blocks,bw*.274,h*.26,.711,1,3)
 g.floor(0,r,0,bw,bd,0xf0e9df,Tex.Bang,18,15)
 g.box(0,r+lift*.5,0,w,lift,d,p.slab,Tex.Granite,w*.59,1,.771,1,3)
 g.floor(0,r+lift,0,w,d,0xf1edeb,Tex.Bang,12,8)
 if(lod)for(const dir of [-1,1]){
    g.pin(dir*bw/2,r-.052,0,.418,.123,bd+.429,p.stone,Tex.Granite)
    g.pin(0,r-.052,dir*bd/2,bw+.415,.123,.418,p.stone,Tex.Granite)
    g.pin(dir*w/2,r+lift-.043,0,.179,.096,d,p.slab,Tex.Granite)
    g.pin(0,r+lift-.043,dir*d/2,w,.096,.179,p.slab,Tex.Granite)
 }
 const y=r+b.survey!.stoneShaft!
 for(let i=0;i<x.length;i++)for(let j=0;j<z.length;j++){
   const u=x[i],v=z[j],outer=!i||!j||i===x.length-1||j===z.length-1
   const foot=outer?r:r+lift
   if(outer)squarePost(g,u,v,foot,y-foot,.841,false)
   else if(lod===2)g.lathe(u,foot,v,[[.429,.005],[.434,.452],[.388,(y-foot)*.471],[.343,y-foot]],16,stone,Tex.Granite)
   else g.part('pillar',u,(foot+y)*.5,v,.778,y-foot,.778,stone,Tex.Granite,1,3)
   if(!lod)continue
   g.box(u,foot+.229,v,.916,.461,.918,p.stone,Tex.Granite,1,1,.79,.961,1)
   g.pin(u,y-.047,v,outer?.715:.781,.112,outer?.716:.785,0xbcad96,Tex.Granite)
 }
}
function stairs(g:Brush,r:number,base:number,lod:Level){
 for(const {x,near,far,w} of banquetStairs){
   const n=20,dh=(base-r)/n,dz=(near-far)/n
   const shade=0x763023
   // A shallow first stone step, followed by two sloping wooden strings.
   g.pin(x,r+.126,near+.148,w+.214,.248,.472,p.stone,Tex.Granite)
   for(let j=0;j<n;j++){
     const y=r+(j+1)*dh,z=near-(j+.5)*dz
     g.pin(x,y-.044,z,w,.094,dz+.037,tint(p.rust,.957+.035*(j%3)),Tex.Wood)
     if(lod===2)g.pin(x,y-.147,z+dz*.43,w,.216,.041,shade,Tex.Wood)
   }
   for(const dir of [-1,1]){
     const u=x+dir*(w-.096)*.5
     g.beam([u,r,near],[u,base,far],.163,.284,shade,'cube',Tex.Wood)
     g.beam([u,r+.332,near],[u,base+.332,far],.18,.129,p.red2,'cube',Tex.Wood)
     if(lod===2)g.beam([u,r+.489,near],[u,base+.489,far],.096,.083,p.rust,'wood',Tex.Wood)
   }
 }
}

export function banquet(g:Brush,b:Building,x:number[],z:number[],lod:Level){
 const m=b.survey!,r=b.platform
 const bottom=r+m.stoneShaft!,base=m.upperBase!
 undercroft(g,b,x,z,lod)
 // Avoid a solid, unbroken surface across either stairwell. Interlock
 // patterned boards along a global grid even at the opening edges.
 const deck=(x:number,z:number,w:number,d:number)=>{
    const h=base-bottom,l=x-w/2,a=x+w/2,t=z-d/2,s=z+d/2
    g.box(x,bottom+h*.5,z,w,h,d,white,Tex.Beam,w*.466,1,.82,1,3)
    g.quad([l,bottom,s],[l,bottom,t],[a,bottom,t],[a,bottom,s],white,Tex.Coffer,d/.581,w/.581,1,1,-s/.581,l/.581)
    g.floor(x,base,z,w,d,white,Tex.Maru,w*.412,d*.483)
 }
 const length=b.depth/2+.47,half=b.width/2+.47
 if(!lod)deck(0,0,half*2,length*2)
 else{
   const {far,near,w,x:u}=banquetStairs[1],v=(near+far)/2
   deck(0,(far-length)/2,half*2,far+length)
   deck(0,(near+length)/2,half*2,length-near)
   deck(0,v,2*u-w,near-far)
   for(const dir of [-1,1])deck(dir*(half+u+w/2)*.5,v,half-u-w/2,near-far)
   stairs(g,r,base,lod)
 }
 interior(g,x,z,base,m.upperCrown!+.072,lod)
}

// Open gallery with gyegan brackets that curve outwards to carry the
// round handrail. The little flared ends are visible against the sky.
export function banquetGallery(g:Brush,xs:number[],base:number,crown:number,lod:Level){
 const w=xs.at(-1)!-xs[0],red=0x983826
 g.pin(0,base+.098,.372,w+.848,.212,.155,p.red2,Tex.Wood)
 g.pin(0,base+.407,.464,w+.912,.074,.132,red,Tex.Wood)
 g.beam([-w/2-.619,base+.962,.589],[w/2+.619,base+.962,.589],.139,.139,p.red,lod?'wood':'cube')
 if(!lod)return
 for(let j=1;j<xs.length;j++){
    const left=xs[j-1],d=xs[j]-left,n=Math.round(d/.568)
    const top=crown-.383
    g.pin(left+d*.5,top,.048,d-.318,.171,.205,p.deep,Tex.Eave,d*.562)
    for(const s of [-1,1]){
       const x=left+d*(s<0?0:1)
       g.beam([x,top-.491,.037],[x-s*.61,top,.034],.122,.126,p.deep,'cube',Tex.Eave)
    }
    for(let i=0;i<n;i++){
       const x=left+d*i/n
       g.pin(x,base+.276,.383,.105,.575,.14,red)
       g.beam([x,base+.462,.386],[x,base+.837,.589],.121,.142,p.red2)
       if(lod===2){
         g.beam([x,base+.253,.414],[x,base+.072,.742],.101,.138,red)
         g.pin(x,base+.572,.471,.156,.116,.312,p.rust)
         g.part('oct',x,base+.847,.589,.197,.148,.197,p.red)
       }
    }
 }
}
