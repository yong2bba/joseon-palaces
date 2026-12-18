import {apron} from './apron'
import type {Building,Rect,V3} from '../../plan'
import type {Brush} from '../brush'
import {Tex} from '../palette'
import type {Level} from '../roofs'
import {block,plane} from './joinery'
import {vent,listeningLamp} from '../carvings/green-porch'
import {tabletField} from '../carvings/tablet-cut'
import {plaque} from '../paint'
import {stepsById} from '../../sections'
import {stair} from '../masonry'
import {shutters,doors,stone} from './shutters'
import {canopy} from './canopy'
import {deerPanel} from '../carvings/stag'

const {PI,sin,cos}=Math
const hearth=0x39736a,aged=0x28584e
function fretwork(g:Brush,b:Building,y:number,lod:Level){
 const {posts}=b.survey!.portico!
 // Each panel faces the garden. From the walk inside the veranda the
 // deer looks the other way through the two branches of the same tree.
 const bay=(a:Rect,d:Rect,side:number)=>{
    const [l,t]=a,[r,f]=d
    const front=!side
    if(front?l*r<0:t*f<0)return
    const w=Math.hypot(r-l,f-t)-.234
    plane(g,b,(l+r)*.5,(t+f)*.5,side*PI/2)
    g.pin(0,y+.034,0,w,.07,.08,aged,Tex.Wood)
    g.pin(0,y+.958,0,w,.071,.098,hearth,Tex.Wood)
    if(!lod){
       g.pin(0,y+.463,0,w,.271,.058,0x9d763c)
       return
    }
    g.pin(0,y+.991,0,w,.024,.119,0x498070,Tex.Wood)
    const n=Math.round(w/.816)
    for(let i=0;i<n;i++){
       const x=((i+.5)/n-.5)*w
       g.part(lod===2?deerPanel.near:deerPanel.far,x,y+.493,0,(w/n-.027)/.8,1.024,1,0xffffff)
       if(i)g.pin(x-w/n*.5,y+.487,0,.044,.922,.053,hearth,Tex.Wood)
    }
 }
 for(let i=1;i<8;i++)bay(posts[i-1],posts[i],0)
 for(const s of [-1,1]){
    const i=s>0?13:8
    for(let j=0;j<5;j++)bay(posts[i+j],j===4?posts[s>0?7:0]:posts[i+j+1],s)
 }
}

const granite=0xe1ceb4
function deck(g:Brush,b:Building,lod:Level){
 const y=b.platform,s=b.survey!.portico!
 const [l,t,r,f]=s.slabs[0]
 g.origin(b)
 block(g,s.slabs[1],-.14,y-.014,granite,Tex.Blocks)
 g.box(0,.241,(f+t)/2,r-l-.086,1.19,f-t-.081,0xbda384,Tex.Granite,8,1)
 if(lod){
    // Stagger the perimeter blocks in three courses. At the vent
    // positions the grilles sit within the middle row of stonework.
    const face=(x:number,z:number,a:number,w:number,n:number,at:number[])=>{
       plane(g,b,x,z,a)
       for(let j=0;j<3;j++){
          const shift=j%2?.307:-.216,d=w/n
          for(let i=0;i<=n;i++){
             const left=Math.max(-.5*w,-.5*w+d*(i+shift-.5))
             const right=Math.min(.5*w,-.5*w+d*(i+shift+.5))
             const c=0xcfb79d
             g.pin((left+right)*.5,.099+.335*j,-.055,right-left-.008,.328,.107,c,Tex.Granite,.467,.441)
          }
       }
       for(const u of at)g.part(lod===2?vent.near:vent.far,u,.434,.009,1,1,1,0xffffff)
    }
    face(0,f,0,r-l,23,[-5.858,-2.184,2.217,5.76])
    for(const k of [-1,1])face(r*k,(f+t)*.5,k*PI/2,f-t,16,[-4.196,4.263])
    face(0,t,PI,r-l,23,[-5.964,-1.715,2.541,7.993])
    g.origin(b)
 }
 block(g,s.slabs[0],.932,y-.012,granite,Tex.Granite,.034)
 g.floor(0,y,(f+t)/2,r-l,f-t,0xf2dfc5,Tex.SquarePaver,5.833,3.941)
 g.floor(-.055,y+.006,5.611,2.19,2.438,0xffffff,Tex.StarFloor,7,8)
 for(const k of [-1,1])g.floor(8.645*k,y+.006,.01,2.087,2.115,0xffffff,Tex.StarFloor,7,7)
 const [left,back,right,edge,h]=s.plinths![0]
 // The rear staircase to the cellar is covered, not a second access.
 const x=(right+left)/2,z=(back+edge)/2,w=right-left,d=edge-back
 g.box(x,h*.5-.052,z,w-.069,h+.007,d-.022,0xfffff4,Tex.EmpireBrick,2.5,.353)
 g.pin(x,h-.035,z,w,.07,d,0x626a65,Tex.Iron,w,d)
 if(lod)for(const k of [-1,1]){
    g.pin(x+.366*k,h,z,.021,.021,d,0x494c49,Tex.Iron)
    g.pin(x+w*k*.467,h,z,.047,.027,d,0x464b4d,Tex.Iron)
    g.pin(x,h-.033,z+k*(d/2-.013),w,.083,.031,0x464b4d,Tex.Iron)
    g.pin(x+.532*k,h+.017,z-.4,.146,.018,.043,0x564836,Tex.Iron)
 }
 for(const [i,q] of stepsById.get(b.id)!.entries()){
    stair(g,q,lod)
    if(!lod||i===3)continue
    const {w,length:d,bottom:base,top,n}=q,dy=(top-base)/n
    // The inclined cheeks finish on the projecting starting step.
    g.pin(0,base+dy*.451,d-.132,w+.574,dy*.892,.406,granite,Tex.Granite)
    for(const k of [-1,1]){
       const x=k*(w*.5+.119)
       const a:V3=[x,top+.04,0],end:V3=[x,base+dy+.081,d-.135]
       g.beam(a,end,.259,.148,stone,'cube',Tex.Granite)
       for(const s of [-1,1]){
          const u=x+s*.103
          g.quad([u,base,0],[u,base,d-.135],[u,end[1],end[2]],[u,a[1],0],granite,Tex.Granite,.833,.753)
       }
    }
 }
 g.origin(b)
}

function nameplate(g:Brush,b:Building,lod:Level){
 const t=plaque(b.hanja)!
 const {field:[w,h],frame:[a,d]}=b.survey!.tablet!,c=cos(.684),s=sin(.684)
 const center=4.009
 g.stamp('cube',[-.024,center,.271],[a,0,0],[0,d*c,d*s],[0,-s*.062,c*.062],0x44362b,Tex.Wood)
 g.stamp(lod===2?tabletField.near:tabletField.far,[-.024,center-.033*s,.271+.033*c],
    [w,0,0],[0,h*c,h*s],[0,-s,c],0xffffff,t.tex,t.u0,t.v0)
}

function brickwork(g:Brush,b:Building,lod:Level){
 const [l,t,r,f]=b.survey!.portico!.rooms[0],top=5.332,y=b.platform
 const x=(l+r)*.5,z=(t+f)*.5
 g.box(x,(top+y)/2,z,r-l,top-y,f-t,0xe7e2dd,Tex.EmpireBrick,(r-l)/1.26,(top-y)/.66,.89,.999,3)
 if(lod)for(const k of [-1,1]){
    // Dark, interlocked quoin brick at each rear corner.
    for(let i=0;i<13;i++){
       const d=i%2?.681:.543,u=k<0?l+.5*d:r-.5*d
       g.box(u,y+(i+.5)*.33,t+.5*d,d+.016,.329,d+.015,0xffefe5,Tex.EmpireHeader,d/1.26,.499,.954,1,3)
    }
 }
 const pair=(u:number,one=false)=>shutters(g,u,y+.827,one?.647:1.09,1.797,lod,one)
 plane(g,b,0,f)
 for(const a of [-5.537,-3.087,3.041,5.491])pair(a)
 doors(g,x,y,lod)
 if(lod)nameplate(g,b,lod)
 for(const s of [-1,1]){
    plane(g,b,s<0?l:r,0,s*PI/2)
    for(const a of [-5.31,-2.401,2.244])pair(-s*a)
    doors(g,-s*.01,y,lod)
 }
 plane(g,b,0,t,PI)
 for(const a of [-6.035,-3.223,3.34,5.817])pair(a)
 pair(-.679,true)
 doors(g,.616,y,lod,false)
 g.origin(b)
}

function ceiling(g:Brush,b:Building,lod:Level){
 const y=b.platform+b.columnHeight
 const green=0x719883
 // Ceiling boards have a separate grid of narrow battens. The cells
 // turn through a right angle on each return to the end of the wall.
 function panels(x:number,z:number,w:number,d:number,n:number,m:number){
    g.pin(x,y+.033,z,w,.076,d,green,Tex.Wood,w,2*d)
    if(!lod)return
    for(let i=0;i<=n;i++)g.pin(x+w*(i/n-.5),y-.026,z,.044,.048,d,hearth,Tex.Wood)
    for(let j=0;j<=m;j++)g.pin(x,y-.024,z+d*(j/m-.5),w,.047,.05,hearth,Tex.Wood)
    if(lod===2)for(let j=0;j<4*m;j++){
       if(j%4)g.pin(x,y-.009,z+d*(j/(m*4)-.5),w,.009,.009,0x4f685b)
    }
 }
 panels(0,5.647,19.832,2.558,36,4)
 for(const k of [-1,1]){
    panels(k*8.744,-1.267,2.344,11.269,4,20)
    if(lod)for(const [a,z] of [[2.483,5.332],[7.435,5.332],[8.451,.143],[8.451,-4.946]]){
       g.part(lod===2?listeningLamp.near:listeningLamp.far,k*a,y-.007,z,1,1,1,0xffffff)
    }
 }
}

// The street-facing room is closed in the 1915 inventory. Fourteen
// double shutters and one narrow shutter front the rooms, not the rail.
export function* veranda(g:Brush,b:Building,lod:Level){
 deck(g,b,lod)
 brickwork(g,b,lod)
 yield
 apron(g,b,lod)
 fretwork(g,b,b.platform,lod)
 g.origin(b)
 ceiling(g,b,lod)
 yield
 canopy(g,b,lod)
}
