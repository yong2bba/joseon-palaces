import type {V2,V3} from '../../plan'
import {Tex} from '../palette'
import type {Surface} from '../surface'
import {carving,curl} from './chisel'
import {fluting} from './stone-bands'

const {sin,cos,sqrt,PI}=Math
type Carve='slope'|'lotus'|'ribbon'|'arc'

// NRICH 1170, 1171 and 1172. A fillet follows the sloping or quarter-
// elliptical coping. Each side receives its own outward-facing relief.
// In plan the paw and the end of the supporting stone overlap.
function side(g:Surface,shape:Carve,fine:boolean){
 const taper=shape==='slope',h=taper?.854:.687
 const n=fine?26:9,breadth=.125,length=taper?1.122:1.006
 const cut=(t:number)=>taper?h-.552*t-.031*t*t:
   h-.471*(1-sqrt(1-.91*t*t))/.70
 const top=fine?[[0,0],[.35,0],[.423,-.008],[.51,-.007],[.616,.001],[.865,0],[1,-.014]]:
    [[0,0],[.88,0],[1,-.014]]
 for(const s of [-1,1]){
    for(let j=0;j<n;j++){
       const a=j/n,b=(j+1)/n
       const p=(t:number,k:number):V3=>[s*top[k][0]*breadth,cut(t)+top[k][1],length*t]
       for(let k=1;k<top.length;k++){
          const q:[V3,V3,V3,V3]=[p(a,k-1),p(b,k-1),p(b,k),p(a,k)]
          if(s<0)q.reverse()
          g.quad(...q,0xffffff,Tex.Granite,.049,.126,top[k][1]<-.006?.707:1,top[k-1][1]<-.006?.72:1)
       }
       const k=top.length-1
       g.quad([s*breadth,0,a*length],[s*breadth,0,b*length],p(b,k),p(a,k),0xffffff,Tex.Granite,.205,.419,.864,1)
    }
 }
 g.box(0,.003,length/2,.242,.007,length,0xffffff,Tex.Granite)
 g.box(0,.099,length-.003,.251,.197,.027,0xffffff,Tex.Granite)
 if(!taper){
    const r=.157,z=length+.089
    g.box(0,.066,z-.067,.249,.132,.269,0xffffff,Tex.Granite)
    const m=fine?28:12
    for(let j=0;j<m;j++){
       const a=j*2*PI/m,b=(j+1)*2*PI/m
       const v=(s:number,t:number):V3=>[s*breadth,r+r*cos(t),z+r*sin(t)]
       g.quad(v(-1,a),v(-1,b),v(1,b),v(1,a),0xffffff,Tex.Granite,.067,.213)
       for(const s of [-1,1])g.tri([s*breadth,r,z],v(s,a),v(s,b),0xffffff,Tex.Granite,.218,.213)
    }
 }
 if(fine)for(const s of [-1,1]){
    g.set(s*breadth,0,0,s*PI/2)
    const tool=(fn:(t:number)=>V2,r=.009,n=16,taper=.056)=>{
       fluting(g,t=>{
          const [z,y]=fn(t)
          return [-s*z,y]
       },r,n,taper)
    }
    const spiral=(z:number,y:number,r:number,start:number,turn:number)=>{
       tool(t=>{
          const [x,v]=curl(t,start,turn)
          return [z+x*r,y+v*r]
       },r*.218,24,.256)
    }
    for(const y of taper?[.04,.061]:[.035,.147,.169]){
       tool(t=>[t*length*.93,cut(t*.93)-y],.0093,18)
    }
    if(taper){
       for(const [z,y,r] of [[.31,.266,.094],[.459,.414,.08],[.484,.204,.073],[.669,.284,.072],[.85,.228,.074]]){
          spiral(z,y,r,.264,1.187)
       }
       tool(t=>[.149+t*.76,.538-.461*t+.058*sin(PI*t*5)],.018,26,.591)
       tool(t=>[.162+t*.61,.171+.048*cos(t*PI*4.12)],.012,23,.346)
       tool(t=>[t*length,.128],.009,7)
    }else if(shape!=='arc'){
       for(const a of [0,1,2])spiral(length+.08+.057*cos(PI*2*a/3),.169+.064*sin(PI*2*a/3),.066,PI/2+a*2*PI/3,1.147)
       const count=shape==='lotus'?6:4
       const z=count===6?.333:.272,y=.274
       for(let j=0;j<count;j++){
          const a=j*2*PI/count
          tool(t=>{
             const x=.083+.058*sin(2*PI*t),v=.048*cos(2*PI*t)
             return [z+x*cos(a)-v*sin(a),y+x*sin(a)+v*cos(a)]
          },.014,14)
       }
       spiral(z,y,.049,.88,-1.27)
       for(const d of [-1,1])tool(t=>[z+d*(.063+t*(d<0?.171:.298)),y+.077*sin(PI*t*1.72)*d],.022,17,.76)
       tool(t=>[t*.773,.128],.01,10)
    }
 }
 g.set()
 g.unitBlock()
}
export const sides={
 slope:carving('인정전 운문 빗소매',(g,f)=>side(g,'slope',f),8),
 lotus:carving('인정전 육엽문',(g,f)=>side(g,'lotus',f),7),
 ribbon:carving('인정전 사엽문',(g,f)=>side(g,'ribbon',f),7),
 arc:carving('인정전 하월대 둥근 소매',(g,f)=>side(g,'arc',f),6)
}
