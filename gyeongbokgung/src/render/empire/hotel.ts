import type {Building,Rect,V3} from '../../plan'
import {tau} from '../../plan'
import type {Brush} from '../brush'
import {Tex,tint} from '../palette'
import type {Level} from '../roofs'
import {ashlar,block,edge,glass,plane,railing,slate} from './joinery'
import {bricks} from './balcony'
import {flue} from './zinc'
import {guestArcade,lozenge,stoneSteps,tallLight} from './guest-front'

const {PI,sin,cos}=Math
const burnt=0x784c3b,copper=0x797574,patina=0x346c66,metal=0x55484a
const red=0xfff4e7,grey=0xeedecf,cream=0xfeeacf
function roundEnd(g:Brush,b:Building,x:number,z:number,r:number,dir:number,lod:Level){
 const n=12,a=tau/n,base=b.platform,half=b.columnHeight,roof=base+half*2,cap=b.height-1.131
 const point=(u:number,d:number,y:number):V3=>[x+d*sin(u),y,z+d*cos(u)]
 for(let i=0;i<n;i++){
    g.origin(b)
    const l=a*i,h=a*(i+1),middle=(l+h)/2
    const band=(d:number,t:number,y:number,c:number,tex:Tex)=>{
       g.quad(point(l,d,t),point(h,d,t),point(h,d,y),point(l,d,y),c,tex,1.251,(y-t)/.66)
    }
    const L=point(l,r+.29,roof+.222),H=point(h,r+.29,roof+.222)
    g.tri(L,H,[x,cap,z],i%2?copper:tint(copper,.964),Tex.Iron,2.71,4.134)
    if(lod){
       g.beam(L,[x,cap,z],.061,.072,metal,'cube',Tex.Iron)
       g.beam(L,H,.129,.108,burnt,'cube',Tex.Iron)
       if(lod===2)for(let j=1;j<6;j++){
          const f=.129*j,R=r+.282-(r+.29)*f,y=roof+.223+(cap-roof-.218)*f
          g.beam(point(l,R,y),point(h,R,y),.012,.02,tint(copper,.832),'cube',Tex.Iron)
       }
    }
    if(dir*sin(middle)<-.01)continue
    band(r+.067,-.257,base,ashlar,Tex.Blocks)
    band(r+.257,roof-.049,roof+.219,burnt,Tex.Iron)
    for(const j of [0,1]){
       const y=base+j*half
       band(r,y,y+half,red,Tex.EmpireBrick)
       band(r+.029,y-.024,y+.836,grey,Tex.EmpireHeader)
       band(r+.029,y+half-.548,y+half,grey,Tex.EmpireHeader)
       band(r+.122,y+half-.133,y+half+.024,burnt,Tex.EmpireBrick)
       if(lod)for(const v of [.302,.808,3.117,3.561])band(r+.041,y+v,y+v+.075,grey,Tex.EmpireHeader)
    }
    const [u,,v]=point(middle,r*cos(a*.5),0)
    plane(g,b,u,v,middle)
    for(const j of [0,1]){
       const y=base+half*j
       tallLight(g,lod,0,y,1.012,false,3.264,true)
       lozenge(g,lod,0,y+.418,.043,true,.829)
    }
 }
 g.origin(b)
 const bronze=0x534d43
 g.lathe(x,cap,z,[[.198,-.268],[.144,-.018],[.164,.064],[.092,.137],[.056,.197],[.013,1.088],[.003,1.115]],lod?12:7,bronze,Tex.Bronze)
 if(lod){
    g.ball(x,cap+.359,z,.074,.103,.074,bronze,Tex.Bronze)
    for(let j=0;j<8;j++)g.beam([x,cap+.746,z],
       [x+.379*sin(j*PI/4),cap+.746+.356*cos(j*PI/4),z],.021,.02,bronze,'cube',Tex.Iron)
 }
}

// Sill in the plane of the copper slope, curved cap over two leaves.
function lucarne(g:Brush,b:Building,lod:Level,x:number,z:number,angle:number){
 const y=12.117,top=y+.926,w=.544
 plane(g,b,x,z,angle)
 g.box(0,(y+top)/2,-1.041,w*2,.926,2.082,copper,Tex.Iron)
 const n=lod===2?16:6
 const point=(i:number,r:number,z:number):V3=>[(w+r)*cos(i*PI/n),top+(.225+r)*sin(i*PI/n),z]
 for(let i=0;i<n;i++){
    const l=point(i,.073,.109),t=point(i+1,.073,.109)
    g.quad(t,l,point(i,.073,-2.178),point(i+1,.073,-2.178),copper,Tex.Iron,.372,1.513)
    g.tri([0,top-.003,.015],point(i,0,.015),point(i+1,0,.015),patina,Tex.Wood)
    g.quad(point(i,0,.017),l,t,point(i+1,0,.017),metal,Tex.Iron)
    if(lod===2)g.beam(l,t,.029,.033,metal,'cube',Tex.Iron)
 }
 glass(g,0,y+.046,.023,.803,.899,0xbfbdae)
 for(const u of [-1,0,1]){
    g.pin(.448*u,y+.472,.037,u?.161:.07,.991,.097,patina,Tex.Wood)
    g.pin(0,y+.452*(u+1),.034,.91,.068,.092,patina,Tex.Wood)
 }
 g.pin(0,y,.091,1.17,.139,.226,metal,Tex.Iron)
}

// The right-hand (north-east) service wing is shorter. Carry its
// re-entrant corner up to the gallery on the crown. This keeps all six
// falls in the same plane as their seams, including the valley at the step.
function galleryRoof(g:Brush,b:Building,foot:number,lod:Level){
 const y=15.067,w=16.334,x=9.819
 const lower:V3[]=[[-w,foot,17.96],[w,foot,17.96],[w,foot,-15.956],[5.9,foot,-15.956],[5.9,foot,-19.919],[-w,foot,-19.919]]
 const upper:V3[]=[[-x,y,10.471],[x,y,10.471],[x,y,-8.466],[-.615,y,-8.466],[-.615,y,-12.429],[-x,y,-12.429]]
 const deck=(q:Rect,h:number,d:number)=>block(g,q,h-d,h,slate,Tex.Iron)
 g.origin(b)
 deck([-w,-15.956,w,17.96],foot,.163)
 deck([-w,-19.919,5.9,-15.956],foot,.163)
 deck([-x,-8.466,x,10.471],y+.064,.164)
 deck([-x,-12.429,-.615,-8.466],y+.064,.164)
 for(let j=0;j<6;j++){
   const k=(j+1)%6
   const a=lower[j],b0=lower[k],c=upper[k],d=upper[j]
   g.origin(b)
   const side=j%2,axis=side?2:0
   const len=Math.abs(b0[axis]-a[axis])
   g.quad(a,b0,c,d,side?0x737379:copper,Tex.Iron,len,7.33)
   if(!lod)continue
   g.beam(a,d,.123,.128,slate,'cube',Tex.Iron)
   g.beam(a,b0,.153,.133,slate,'wood',Tex.Iron)
   if(lod===2){
      // Trim the standing seams at a hip or valley before running the
      // full-width panels. Parameter v follows the slope, not site north.
      const lo=Math.min(a[axis],b0[axis],c[axis],d[axis])
      const hi=Math.max(a[axis],b0[axis],c[axis],d[axis])
      for(let u=lo+.25;u<hi;u+=.522){
         const v0=(u-a[axis])/(d[axis]-a[axis]),v1=(u-b0[axis])/(c[axis]-b0[axis])
         const parallel=(c[axis]-b0[axis])*(d[axis]-a[axis])>0
         const t=parallel?Math.max(0,Math.min(v0,v1)):0
         const s=Math.min(1,parallel?Math.max(v0,v1):Math.min(v0,v1))
         const point=(v:number):V3=>side?[a[0]+(d[0]-a[0])*v,foot+(y-foot)*v,u]:
            [u,foot+(y-foot)*v,a[2]+(d[2]-a[2])*v]
         if(s>t+.014)g.beam(point(t),point(s),.033,.064,slate,'cube',Tex.Iron)
      }
   }
   railing(g,edge(g,b,[d[0],d[2],c[0],c[2]]),y+.05,0,lod,slate,.41)
 }
 g.origin(b)
 flue(g,6.77,-6.238,y,16.476,1.18,lod)
 for(const x of [-6.841,0,6.841])lucarne(g,b,lod,x,14.979,0)
 for(const k of [-1,1])lucarne(g,b,lod,13.762*k,-.97,k*PI/2)
}

// The polygonal room on the east projects beyond the covered walk.
// A blind central arch and two narrow lights appear in the elevation.
function eastWindow(g:Brush,b:Building,lod:Level){
 const edges=[[15.75,7.13],[17.51,7.13],[18.8,8.64],[18.8,13.04],[17.51,14.55],[15.75,14.55]]
 const y=b.platform,h=b.columnHeight,top=y+2*h
 for(let i=1;i<edges.length;i++){
    const [x,z]=edges[i-1],[u,v]=edges[i]
    g.origin(b)
    const span=Math.hypot(x-u,z-v)
    const panel=(lo:number,hi:number,c:number,tex:Tex)=>
       g.quad([u,lo,v],[x,lo,z],[x,hi,z],[u,hi,v],c,tex,span/1.26,(hi-lo)/.66)
    panel(-.37,y,ashlar,Tex.Blocks)
    for(const t of [y,y+h]){
       panel(t,t+.852,grey,Tex.EmpireHeader)
       panel(t+.852,t+3.62,red,Tex.EmpireBrick)
       panel(t+3.62,t+h,grey,Tex.EmpireHeader)
    }
    const l:V3=[x,top+.12,z],r:V3=[u,top+.12,v],tip:V3=[14.233,14.173,10.84]
    g.tri(l,r,tip,copper,Tex.Iron)
    if(lod){
       g.beam(l,tip,.106,.074,metal,'cube',Tex.Iron)
       if(i===3)for(let j=1;j<8;j++)g.beam([x,top+.12,z+(v-z)*j/8],tip,.043,.041,metal,'cube',Tex.Iron)
    }
    const w=edge(g,b,[u,v,x,z])
    g.pin(0,top,.019,w+.241,.29,.462,burnt,Tex.Iron)
    for(const t of [y,y+h]){
       for(const d of [.016,.831,3.551])g.pin(0,t+d,.017,w+.058,.127,.143,0xbbb1a1,Tex.EmpireHeader)
       if(i!==3){
          tallLight(g,lod,0,t,w*.562,false,3.202,true)
          lozenge(g,lod,0,t+.396,.014,true)
          continue
       }
       g.box(0,t+1.896,.006,2.664,3.462,.036,0xece1d6,Tex.EmpireHeader,2.126,5.247)
       const p=(j:number,d:number,deep:number):V3=>{
          const a=(j/16-.5)*1.71
          return [(1.637+d)*sin(a),t+2.337+(1.17+d)*cos(a),deep]
       }
       for(let j=0;j<16;j++)g.quad(p(j,0,.047),p(j+1,0,.047),p(j+1,.244,.047),p(j,.244,.047),
          j===7||j===8?cream:0xc6744e,Tex.Granite,.12,.163)
       for(const u of [-1,1]){
          g.pin(u*1.4,t+1.799,.035,.223,3.538,.159,0xefebe0,Tex.EmpireHeader,.177,5.33)
          lozenge(g,lod,.814*u,t+2.087,.048,true,.92)
          lozenge(g,lod,0,t+2.087+.807*u,.048,true,.92)
          lozenge(g,lod,1.859*u,t+.419,.034,true,.926)
       }
       lozenge(g,lod,0,t+2.087,.051,true,1.967)
    }
 }
}

// The two plans of 1907 and 1908 show towers on opposite corners,
// a pentagonal projection and a setback on the north. The upper
// dining wing is enclosed where the open lower gallery turns west.
export function* guestHall(g:Brush,b:Building,lod:Level){
 const y=b.platform,h=b.columnHeight,top=y+h*2,s=b.survey!.portico!
 stoneSteps(g,b,lod)
 const northeast:Rect=[13.652,-13.46,15.741,-7.34]
 block(g,northeast,-.23,y,ashlar,Tex.Blocks)
 for(const q of [...s.rooms.slice(0,5),northeast])bricks(g,q,y,h*2)
 yield
 for(let i=0;i<2;i++){
    const low=y+i*h
    g.origin(b)
    // Returns of the two wings at the ends of the dining gallery.
    if(i)bricks(g,[-15.92,-19.51,-1.77,-17.29],low,h)
    for(const q of s.slabs.slice(0,i?5:6)){
       block(g,q,low+h-.097,low+h+.018,burnt,Tex.Iron,.16)
       block(g,q,low+h-.139,low+h-.093,0xc26f4d,Tex.Granite,.057)
    }
    for(const q of s.slabs.slice(0,5))block(g,q,low+h-.172,low+h-.149,0xc8b39f,Tex.Plaster)
    guestArcade(g,b,lod,i)
    yield
    for(const [l,t,r,d,n,entry,exterior] of [
       [-13.61,-7.34,-13.61,9.32,5,2,0],[13.69,4.65,13.69,-7.34,5,2,0],
       [5.49,-17.29,i?-1.77:-15.92,-17.29,i?2:6,0,0],
       [13.69,-15.54,5.49,-15.54,3,-1,1],[-15.92,i?-19.51:-17.29,-15.92,-7.34,i?4:3,-1,1],
       [-15.92,-7.34,-13.61,-7.34,1,-1,1],[15.92,4.65,13.69,4.65,1,-1,1],
       [13.69,-7.34,15.74,-7.34,1,-1,1],[15.74,-13.46,13.69,-13.46,1,-1,1],
       ...(i?[[-1.77,-19.51,-15.92,-19.51,4,-1,1]]:[])
    ]){
       const w=edge(g,b,[l,t,r,d]),pitch=w/n
       for(let j=0;j<n;j++){
          const x=pitch*(j+.5-n/2)
          tallLight(g,lod,x,low,exterior?Math.min(1.435,pitch*.537):pitch*.712,j===entry&&!i,3.162,!!exterior)
          if(!exterior)continue
          lozenge(g,lod,x,low+.449,.023,false,.944)
          if(j)for(const h of [1.348,2.145,2.942])lozenge(g,lod,x-pitch/2,low+h,.023,false)
       }
       if(lod&&exterior)for(const a of [.078,.786,3.436,3.844])g.box(0,low+a,.013,w,.122,.063,grey,Tex.EmpireHeader,w/1.26,.199)
    }
    yield
 }
 for(const k of [-1,1]){
    g.origin(b)
    for(const u of [3.736,15.892]){
       const x=k*u,z=17.649
       g.pin(x,5.07,z,.117,9.864,.117,0x907866,Tex.Bronze)
       g.beam([x,.199,z],[x,.123,z+.127],.127,.123,0x675747,'cube',Tex.Iron)
       g.pin(x,top-.128,z,.215,.303,.208,0x917969,Tex.Iron)
       if(lod)for(let j=0;j<7;j++)g.pin(x,1.143+j*1.358,z,.165,.056,.165,metal,Tex.Iron)
    }
 }
 g.origin(b)
 galleryRoof(g,b,top+.145,lod)
 yield
 g.origin(b)
 eastWindow(g,b,lod)
 roundEnd(g,b,-15.74,12.38,3.06,-1,lod)
 yield
 roundEnd(g,b,15.74,-10.4,3.06,1,lod)
}
