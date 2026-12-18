import type {Building,Rect} from '../../plan'
import type {Brush} from '../brush'
import {Tex,tint} from '../palette'
import type {Level} from '../roofs'
import {galleryBottle,redArch,teeth,brassLight} from '../carvings/moulded-brick'
import {edge,plane} from './joinery'
const {PI,round,max}=Math
export const red=0xfff4e8,gray=0xfff1e3,slab=0xf5ebdc
const marble=0xe3d7c6,white=0xffffff

export function bricks(g:Brush,[l,t,r,d]:Rect,y:number,h:number,dark=false,pad=0){
 const w=r-l+2*pad
 g.box((l+r)*.5,y+h*.5,(d+t)*.5,w,h,d-t+2*pad,dark?gray:red,
    dark?Tex.EmpireHeader:Tex.EmpireBrick,w/1.26,h/.66,.935,1,3)
}

function moulding(g:Brush,x:number,y:number,z:number,w:number,d:number,lod:Level){
 const t=Tex.Granite
 g.pin(x,y-.063,z,w+.127,.119,d+.127,0xaa9282,t)
 if(lod){
    g.pin(x,y-.157,z,w+.059,.068,d+.059,0xafa599,t)
    g.pin(x,y-.113,z,w+.084,.047,d+.084,0xccbba6,t)
    g.pin(x,y-.038,z,w+.153,.035,d+.153,0xdbc1a1,t)
 }
}

export function turnedRail(g:Brush,w:number,y:number,lod:Level){
 g.pin(0,y+.067,0,w,.134,.351,marble,Tex.Granite,w*.527,.184)
 g.pin(0,y+.801,0,w,.12,.266,slab,Tex.Granite,w*.462,.157)
 if(!lod){
    g.pin(0,y+.407,0,w,.571,.079,0xb1a398)
    return
 }
 g.pin(0,y+.753,0,w,.046,.216,marble,Tex.Granite)
 g.pin(0,y+.847,0,w,.026,.277,slab,Tex.Granite)
 const n=max(1,round(w/.345))
 for(let j=0;j<n;j++){
    const x=w*((j+.5)/n-.5)
    g.part(lod===2?galleryBottle.near:galleryBottle.far,x,y+.134,0,1,1,1,white)
    if(lod===2&&j%2)g.pin(x,y+.016,0,.124,.039,.36,0x4c3e34)
 }
}

// The lintels are open profiles on both faces, not painted recesses.
// Two piers stand forward of the colonnade on both levels (1905).
export function loggia(g:Brush,b:Building,y:number,j:number,lod:Level){
 const s=b.survey!.portico!,posts=s.posts
 const lintel=y+(j?2.324:2.497),height=j?3.3:3.47
 g.origin(b)
 for(const [x,z,w,d] of posts){
    const r:Rect=[x-w*.5,z-d*.5,x+w*.5,z+d*.5]
    bricks(g,r,y,.854,true)
    bricks(g,r,y+.854,height-.851)
    moulding(g,x,lintel,z,w,d,lod)
    if(lod)g.pin(x,y+.829,z,w+.071,.068,d+.071,0xb2a99d,Tex.Granite)
 }
 const between=(a:Rect,d:Rect,fence=true,open=false)=>{
    const [x,z,wa,da]=a,[u,v,wb,db]=d
    const side=x===u,l=side?da:wa,r=side?db:wb,depth=side?wa:da
    const n=edge(g,b,[x,z,u,v]),w=n-.5*(l+r)
    if(w<=.027)return
    g.part(lod===2?redArch.near:redArch.far,(l-r)*.25,lintel,0,w/2.28,y+height-lintel,
       depth/.606,open?0xbfc4bf:white)
    if(fence)turnedRail(g,w+.033,y,lod)
 }
 for(let i=1;i<=7;i++)if(i!==4)between(posts[i-1],posts[i])
 between(posts[8],posts[9],!!j,true)
 for(let i=0;i<=1;i++){
    const k=i?1:-1,m=i?8:6
    between(posts[3+i],posts[8+i])
    if(!j)between(posts[3+i],[posts[3+i][0],8.977,.494,.42],false,true)
    const corner=posts[i?7:0]
    const list=[corner,...posts.slice(i?16:10,i?24:16)]
    for(let t=1;t<=m;t++)between(list[t-1],list[t])
    const u=k<0?-8.101:8.145
    // Small returns to the wall. The west stair reaches this bay.
    between(list[m],[u,list[m][1],.461,.597],!!i||!!j)
    between(list[1],[u,list[1][1],.461,.597],false)
 }
 g.origin(b)
 if(lod)for(const [x,z] of [[-5.312,9.188],[5.226,9.188],[-9.228,4.34],[-9.228,-2.476],
       [9.231,4.117],[9.231,-1.878],[9.231,-7.621],[-.052,10.467]]){
    g.part(lod===2?brassLight.near:brassLight.far,x,y+height-.019,z,j?.877:1,j?.877:1,j?.877:1,white)
 }
 for(const [l,t,r,f] of s.slabs){
    g.box((l+r)/2,y+height+.16,(t+f)/2,r-l,.327,f-t,0xffefd8,Tex.Plaster,(r-l)*.482,.281)
    bricks(g,[l,t,r,f],y+height+.026,j?.358:.615,false,.022)
 }
 const cornice=(x:number,z:number,a:number,w:number)=>{
    plane(g,b,x,z,a)
    const k=y+(j?3.665:4.11)
    if(!j){
       g.pin(0,k-.066,.035,w+.067,.125,.152,0xa06150,Tex.Granite)
       if(lod){
          const n=round(w/1.26)
          for(let i=0;i<n;i++)g.part(lod===2?teeth.near:teeth.far,w*((i+.5)/n-.5),k-.079,.026,w/n/1.26,1,1,white)
       }
       g.pin(0,k-.302,.026,w+.113,.033,.103,0x994c3c,Tex.Granite)
    }
    g.pin(0,k-.018,.042,w+.098,.057,.218,j?0x713e2a:0xc98765,j?Tex.Wood:Tex.Granite)
 }
 cornice(0,11.046,0,21.252)
 cornice(-.048,12.561,0,3.685)
 cornice(-10.626,2.62,-PI/2,16.851)
 cornice(10.626,0,PI/2,22.094)
 cornice(2.687,-11.048,PI,15.879)
 cornice(-7.939,-5.805,PI,5.373)
 cornice(-5.253,-8.421,-PI/2,5.244)
 for(const k of [-1,1])cornice(-.048+k*1.842,11.801,k*PI/2,1.516)
 g.origin(b)
}

function floorboards(g:Brush,w:number,d:number,height:number,lod:Level){
 g.floor(0,height,0,w,d,lod===2?0xe4b993:0x905739,Tex.Wood,.458*w,1.532*d)
 if(!lod)return
 const n=round(w/.137),m=round(d/.71)
 for(let j=0;j<m;j++){
    const v=d*((j+.5)/m-.5)
    if(lod===2)for(let i=0;i<n;i++){
       const x=w*((i+.5)/n-.5)
       g.floor(x,height+.004,v,w/n-.011,d/m-.016,tint(0x935131,.991+.104*Math.sin(i*13.326+j*4.517)),Tex.Post,.845,.611)
    }
    g.pin(0,height+.003,v-.5*d/m,w,.017,.073,0x8f523b,Tex.Wood)
    if(lod===2)for(const s of [-1,1])g.pin(0,height+.007,v-.5*d/m+.038*s,w,.012,.011,0xe7ba93,Tex.Wood)
 }
}

export function boardedFloor(g:Brush,b:Building,y:number,lod:Level,above=false){
 for(const s of [-1,1]){
    plane(g,b,s*6.085-.041,9.404)
    floorboards(g,8.877,3.014,y,lod)
    const end=s<0?-5.785:-11.006
    plane(g,b,s*9.419,(7.904+end)*.5,s*PI/2)
    floorboards(g,7.904-end,2.267,y+.002,lod)
 }
 g.origin(b)
 const x=-.052
 if(above){
    g.floor(x,y+.003,10.188,3.284,4.612,0x985f42,Tex.Wood,3,6)
    return
 }
 // 250 mm stars and the Greek key on the vestibule threshold, as
 // photographed before the addition of the protective glass squares.
 g.floor(x,y+.013,10.861,3.239,3.385,white,Tex.Encaustic,13,13.5)
 g.floor(x,y+.018,10.641,3.239,.251,white,Tex.Meander,13,1)
 g.floor(x,y+.018,12.427,3.239,.259,0xeadfd3,Tex.Encaustic,13,1)
 g.pin(x,y+.002,12.561,3.62,.034,.071,slab,Tex.Granite)
}
