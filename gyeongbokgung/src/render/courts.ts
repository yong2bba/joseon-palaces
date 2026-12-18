import {at,rad,type Building,type Court} from '../plan'
import {stepsById,type Ramp} from '../sections'
import type {Brush} from './brush'
import {stair} from './masonry'
import {paint as p,Tex,tint} from './palette'
import type {Level} from './roofs'

type Bed=Court['beds'][number]
// The paving and capstones have a small but visible fall to the court.
// Columns stand on the separate horizontal sill. Skew the granite
// courses with the paving so the top does not step at a mortar joint.
function grade(g:Brush,[u,v,w,d,h,n,fall]:Bed,bottom:number,lod:Level){
 const slope=-fall!/d,top=(z:number)=>h+slope*(z-v+d*.5)
 const block=(x:number,y:number,z:number,width:number,height:number,depth:number,col:number)=>{
    g.stamp('cube',[x,top(z)-y-height/2,z],[width,0,0],[0,height,0],[0,slope*depth,depth],col,Tex.Granite,width*.541,height*.569)
 }
 if(!lod){
    block(u,0,v,w,h-bottom,d,p.stone)
    return
 }
 block(u,.039,v,w-.16,h-bottom,d-.16,p.shadeStone)
 const side=.596
 for(const t of [-1,1])for(let i=0;i<n;i++){
    const ledge=i===0?side:.168,count=lod===2?Math.round(w/(i===1?1.447:2.107)):1
    const span=lod===2?Math.round((d-2*ledge)/(i===1?1.773:1.952)):1
    const dy=i===0?0:i===1?.365:.91,thick=[.361,.54,.468][i]??.41
    const joint=(start:number,length:number,j:number,k:number)=>start+length*
       (j===0?0:j===k?1:(j+(i%2?.258:-.174)+.09*Math.sin(j*1.912+i*3+t*4))/k)
    for(let j=0;j<count;j++){
       const a=joint(u-w*.5,w,j,count),b=joint(u-w*.5,w,j+1,count)
       const col=tint(i===1?p.slab:p.stone,.982+.045*Math.sin(j*5.33+i+t))
       const z=v+t*(d*.5-ledge*.5-(i?.029:0))
       block((a+b)/2,dy,z,b-a-.008,thick,ledge,col)
       if(!i&&lod===2)block((a+b)/2,.043,z+t*.295,b-a-.017,.063,.028,p.stone)
    }
    for(let j=0;j<span;j++){
       const a=joint(v-d*.5+ledge,d-2*ledge,j,span),b=joint(v-d*.5+ledge,d-2*ledge,j+1,span)
       const col=tint(i===1?p.slab:p.stone,.973+.036*Math.sin(j*2.936+i*6.22+t))
       const x=u+t*(w*.5-ledge*.5-(i?.032:0))
       block(x,dy,(a+b)/2,ledge,thick,b-a-.008,col)
       if(!i&&lod===2)block(x+t*.295,.043,(a+b)/2,.028,.063,b-a-.017,p.stone)
    }
 }
 const x=(w-2*side)/2,z=(d-2*side)/2
 g.quad([u-x,top(v+z),v+z],[u+x,top(v+z),v+z],[u+x,top(v-z),v-z],[u-x,top(v-z),v-z],
   0xdad0bc,Tex.Paving,Math.round(x*.547),Math.round(z*.429))
}
// The top inset is paved. A narrow outer course of flat stones turns at
// the corner and projects in front of alternating joints in the ashlar.
function bed(g:Brush,b:Building,q:Bed,bottom:number,lod:Level){
 const [u,v,w,d,h,n]=q,height=h-bottom
 g.origin(b)
 if(q[6])return grade(g,q,bottom,lod)
 if(!lod){
    g.box(u,(bottom+h)/2,v,w,height,d,p.stone,Tex.Blocks,w*.257,height*.68)
    return
 }
 const step=height/n,ledge=Math.min(w*.125,d*.125,.536)
 const edge=rim(b,u,v,w,d)
 g.pin(u,(h+bottom)/2-.022,v,w-.068,height-.032,d-.068,p.shadeStone,Tex.Granite)
 g.floor(u,h,v,w-ledge*2+.012,d-ledge*2+.012,p.stone,Tex.Paving,w*.236,d*.236)
 for(let k=0;k<4;k++){
    const width=edge(g,k)
    for(let j=0;j<n;j++){
       const cap=j===n-1,x0=cap?-ledge*.5:0
       const thick=cap?ledge:Math.min(.235,ledge*.75)
       const left=-width/2+(cap?ledge:thick)-.005,right=width/2+.005,l=right-left
       const count=lod===2?Math.max(1,Math.round(l/(cap?1.894:1.477))):1
       for(let m=0;m<count;m++){
          const joint=(i:number)=>i===0?left:i===count?right:
             left+(i+(j%2?.22:-.22)+.083*Math.sin(2.71*i+3.85*j))*l/count
          const a=joint(m),r=joint(m+1),depth=cap?x0:.006-thick/2-.02
          const col=tint(cap?p.stone:p.slab,.968+.034*Math.sin(j*2.86+k*11.51+m*4.91))
          g.pin((a+r)/2,bottom+(j+.5)*step,depth,r-a-.011,step-.008,thick,col,Tex.Granite,(r-a)*.497,step*.823)
          if(cap&&lod===2&&step>.115)g.pin((a+r)/2,h-.046,.001,r-a-.016,.081,.036,p.stone,Tex.Granite)
       }
    }
 }
 g.origin(b)
}
export function rim(b:Building,u:number,v:number,w:number,d:number){
 return (g:Brush,side:number)=>{
   const s=side<2?1:-1
   const [x,z]=at(b,u+(side%2?s*w/2:0),v+(side%2?0:s*d/2))
   g.set(x,0,z,b.orientation*rad+side*Math.PI/2)
   return side%2?d:w
 }
}
// A slightly crowned ceremonial strip, flush at all the landings.
function avenue(g:Brush,u:number,v:number,w:number,d:number,h:number,lod:Level){
 const border=Math.min(w*.109,.328),inner=w-2*border
 g.floor(u,h+.014,v,w,d,0xb7aa91,Tex.Granite,w*.299,d*.195)
 if(!lod)return
 for(const s of [-1,1]){
    g.pin(u+(w-border)*s*.5,h+.024,v,border,.046,d,0xe6dcc7,Tex.Granite,.213,d*.395)
 }
 const n=Math.max(1,Math.round(d/1.475))
 for(let j=0;j<n;j++){
    const m=j%2?3:2,dz=d/n,dx=inner/m
    for(let k=0;k<m;k++){
       g.pin(u+(k+.5-m/2)*dx,h+.018,v+(j+.5-n/2)*dz,dx-.022,.032,dz-.021,
         tint(0xe1d6bc,.98+.037*Math.cos(k+j*14.713)),Tex.Granite,dx*.501,dz*.49)
    }
 }
}
export function court(g:Brush,b:Building,lod:Level,flight:(g:Brush,s:Ramp,lod:Level)=>void=stair){
 const {beds,drive,raised}=b.survey!.court!
 for(const q of beds){
    const [x,z,w,d,h]=q
    if(h===raised)continue // Deck on posts. Only the floor polygon is shared with collision.
    const lower=beds.filter(([u,v,r,t,k])=>k<h&&Math.abs(x-u)+w/2<=r/2+.001&&Math.abs(z-v)+d/2<=t/2+.001)
    bed(g,b,q,Math.max(0,...lower.map(k=>k[4]-(k[6]??0)))-.013,lod)
 }
 for(const p of drive??[])avenue(g,...p,lod)
 for(const s of stepsById.get(b.id)!)flight(g,s,lod)
 g.origin(b)
}
