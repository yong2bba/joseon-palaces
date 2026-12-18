import type {Surface} from '../surface'
import {Tex} from '../palette'
import {carving} from './chisel'
import {latticeBar} from './library-wood'
import {boss} from './hardware'

const {min,max,sqrt}=Math
const ink=0x292829,gold=0xf8bb44,bar=0xf2ad37,edge=0xffcd66

// Each bar is cut at the edge of the sash. Six clear triangles across
// the centre door and the same three directions on a window leaf.
// A thin iron strip holds the bars at each intersection on sheet 139.
function bars(g:Surface,w:number,h:number,bottom:number,door:boolean,light:boolean,fine:boolean){
 const pitch=light?.054:w/6,angle=light?1:1/sqrt(3),a=pitch*angle*2
 const y=bottom
 const z=fine?-.017:.009
 const black=door&&!light?.224*h:0
 if(black)g.quad([-w/2,y,z],[w/2,y,z],[w/2,y+black,z],[-w/2,y+black,z],0x3c2a22,Tex.White)
 g.quad([-w/2,y+black,z],[w/2,y+black,z],[w/2,y+h,z],[-w/2,y+h,z],0xffebc3,Tex.Hanji,1,1,.871,.984)
 const length=(x:number,u:number,r:number,t:number,d:number)=>{
    const sw=light?.016:.026
    if(fine){
       latticeBar(g,x,y+u,r,y+t,d,sw,.041,bar)
       const move=sw*.257
       latticeBar(g,x+move,y+u,r+move,y+t,d+.002,.004,.003,edge)
    }else{
       const q=sw*.54
       if(r===x)g.quad([x-q,y+u,d],[x+q,y+u,d],[r+q,y+t,d],[r-q,y+t,d],bar)
       else g.quad([x,y+u-q,d],[r,y+t-q,d],[r,y+t+q,d],[x,y+u+q,d],bar)
    }
 }
 if(!light)for(let j=1;j<6;j++)length((j-3)*pitch,0,(j-3)*pitch,h,.019)
 for(const k of [-1,1])for(let j=0;j<=(h+w*angle)/a+1;j++){
    const r=a*(j+.118)
    const left=max(0,(r-h)/angle),right=min(w,r/angle)
    if(right-left<.014)continue
    length(k*(left-w/2),r-left*angle,k*(right-w/2),r-right*angle,.022+k*.002)
 }
}

// Black scalloped returns, with square rather than round leaves on the
// two blue-green panels. The upright folds are paired across the stile.
function fittings(g:Surface,x:number,y:number,k:number,l:number,r:number,fine:boolean){
 const plate=(u:number,v:number,w:number,h:number,d:number)=>{
    const a=x+k*u,b=y+l*v,c=x+k*(u+w),e=y+l*(v+h)
    g.quad([a,b,d],[c,b,d],[c,e,d],[a,e,d],ink,Tex.Iron,.353,.24)
 }
 plate(.002,0,r*.973,r*.402,.057)
 plate(0,.001,r*.403,r*.976,.057)
 if(!fine)return
 plate(.017,.014,r*.642,r*.643,.058)
 for(const [u,v] of [[.216,.951],[.932,.212],[.616,.617]]){
    const a=x+u*k*r,b=y+v*l*r
    for(let j=0;j<10;j++){
       const p=(t:number):[number,number,number]=>[a+.18*r*Math.cos(t*.2*Math.PI),b+.18*r*Math.sin(t*.2*Math.PI),.059]
       g.tri([a,b,.059],p(j),p(j+1),ink,Tex.Iron)
    }
    boss(g,a,b,.058,.009,.006,6)
 }
}

function sash(kind:'교창'|'삼분합창'|'청판분합'){
 return carving('중화전 황색 '+kind,(g,fine)=>{
    const light=kind==='교창',door=kind==='청판분합'
    const W=1.11,H=light?.688:door?3.028:2.228
    const width=light?.973:.855,h=light?.529:1.945,low=door?.938:light?.073:.142
    const panel=(x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>{
       if(fine)g.box(x,y,z,w,h,d,c,Tex.Wood,w*.479,h*.521)
       else g.quad([x-w/2,y-h/2,z+d*.5],[x+w/2,y-h/2,z+d*.5],
          [x+w/2,y+h/2,z+d*.5],[x-w/2,y+h/2,z+d*.5],c)
    }
    bars(g,width,h,low,door,light,fine)
    panel(0,low/2,0,width,low,.091,gold)
    panel(0,(low+h+H)/2,0,width,H-low-h,.092,gold)
    for(const k of [-1,1]){
       const w=(W-width)*.5
       panel(k*(W-w)*.5,H/2,0,w,H,.096,gold)
       if(fine){
          panel(k*(width+.015)*.5,low+h/2,.038,.015,h+.005,.021,edge)
          panel(0,low+(k+1)*h*.5,.043,width,.012,.016,edge)
       }
       for(const l of [-1,1])fittings(g,k*W*.5,l<0?H:0,-k,l,light?.111:.196,fine)
       if(!light&&fine)boss(g,k*.264,H-.071,.05,.039,.019,8)
    }
    if(door)for(let j=0;j<2;j++){
       const y=.141+j*.368
       panel(0,y+.122,.049,.897,.255,.009,0x3b7772)
       if(fine)panel(0,y+.135,.055,.84,.212,.014,0x48857d)
       for(const k of [-1,1]){
          const u=k*.463
          panel(u,y+.118,.061,.027,.265,.027,edge)
          for(const v of [y-.002,y+.253]){
             panel(k*.481,v,.069,.141,.132,.009,ink)
             panel(k*.447,v,.069,.191,.071,.009,ink)
             if(fine)boss(g,k*.501,v,.073,.013,.007,7)
          }
       }
    }
 },13)
}
export const goldLight=sash('교창')
export const goldWindow=sash('삼분합창')
export const goldDoor=sash('청판분합')
