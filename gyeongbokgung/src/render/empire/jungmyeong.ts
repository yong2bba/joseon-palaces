import type {Building,V3} from '../../plan'
import type {Brush} from '../brush'
import type {Level} from '../roofs'
import {Tex,tint} from '../palette'
import {stair} from '../masonry'
import {stepsById} from '../../sections'
import {plane} from './joinery'
import {bricks,loggia,boardedFloor,slab} from './balcony'
import {windowsOfLibrary} from './sashes'
import {libraryRoof} from './library-roof'
import {tablet} from './rounded'

const {PI,cos,sin}=Math

function cellarGrille(g:Brush,x:number,y:number,lod:Level){
 const n=lod===2?22:12,black=0x171917,metal=0x433c34
 const p=(j:number,d:number):V3=>[x+d*cos(j*PI/n),y+d*sin(j*PI/n),.017]
 g.pin(x,(y+.114)*.5,.009,1.166,y-.114,.018,black)
 for(let i=0;i<n;i++){
    const a=p(i,.587),b=p(i+1,.587)
    g.tri([x,y,.014],a,b,black)
    const c=p(i+1,.816),d=p(i,.816)
    g.quad(a,b,c,d,tint(0xbd7358,1+.123*sin(13.67*i)),Tex.Granite)
    if(lod)g.beam(a,d,.016,.019,0xd1b8a3)
 }
 if(lod){
    for(let i=-6;i<=6;i++){
       const u=i*.087,h=y-.143+Math.sqrt(.587**2-u*u)
       g.pin(x+u,.143+h*.5,.056,.021,h,.033,metal,Tex.Iron)
    }
    g.pin(x,y+.039,.072,1.173,.041,.043,metal,Tex.Iron)
 }
}

function foundation(g:Brush,b:Building,lod:Level){
 const s=b.survey!.portico!,y=b.platform
 g.origin(b)
 for(const [l,t,r,f] of s.slabs){
    bricks(g,[l,t,r,f],-.291,y+.038)
    g.pin((l+r)*.5,y-.138,(t+f)*.5,r-l+.053,.238,f-t+.023,0xe2c7b3,Tex.Granite,(r-l)*.442,.31)
    g.floor((l+r)*.5,y-.018,(t+f)*.5,r-l,f-t,0x70412a,Tex.Wood)
 }
 for(const [x,z,w,d] of s.posts){
    bricks(g,[x-w*.5,z-d*.5,x+w*.5,z+d*.5],-.145,y+.153,true,.019)
 }
 const air=(u:number,v:number)=>{
    g.pin(u,v,.048,.755,.508,.072,0x734d40,Tex.Granite)
    g.pin(u,v,.092,.656,.429,.046,0x23211d)
    if(lod)for(let i=-2;i<=2;i++)g.pin(u+.118*i,v,.126,.033,.439,.059,0x5c5044,Tex.Iron)
 }
 plane(g,b,0,11.046)
 for(const x of [-8.94,-3.108,2.962,8.913])air(x,.514)
 plane(g,b,0,-5.805,PI)
 cellarGrille(g,6.959,.513,lod)
 plane(g,b,10.626,0,PI/2)
 for(let i=0;i<2;i++)air(-6.736+i*5.37,.74)
 for(const [i,s] of stepsById.get(b.id)!.entries()){
    stair(g,s,lod)
    const {w,bottom:base,top,length:d,n}=s
    const dy=(top-base)/n
    for(const k of [-1,1]){
       if(i){
          g.beam([k*(w*.5+.069),top+.058,0],[k*(w*.5+.069),base+.119,d],.153,.171,slab,'cube',Tex.Granite)
       }else{
          g.pin(k*1.466,(top+base)*.5,.231,.25,top-base,.541,slab,Tex.Granite)
          for(let j=0;j<n;j++){
             const h=top-j*dy-base,a=(j+.5)*d/n
             g.pin(k*(w*.5+.038*j),base+h*.5,a,.086+j*.077,h,d/n+.005,slab,Tex.Granite)
          }
       }
    }
 }
 g.origin(b)
}

export function* jungmyeong(g:Brush,b:Building,lod:Level){
 foundation(g,b,lod)
 for(const j of [0,1]){
    const y=b.platform+b.columnHeight*j
    loggia(g,b,y,j,lod)
    boardedFloor(g,b,y,lod,j===1)
    yield
    windowsOfLibrary(g,b,y,j,lod)
    yield
 }
 libraryRoof(g,b,lod)
 tablet(g,b,lod,-.052,4.824,12.793)
}
