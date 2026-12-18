// Dimensions of the front slope, terminal and exposed frame from the
// survey of 2010, pp.151–169, 194–195, 469. Positive z faces south.
import {span,type Building,type V3} from '../plan'
import type {Ramp} from '../sections'
import type {Brush} from './brush'
import {jaw,airLight} from './carvings/threshold'
import {doorRing} from './carvings/hardware'
import {court} from './courts'
import {Tex,paint as p,tint} from './palette'
import {underGable,overhang,roof,type Level} from './roofs'
import {frame,type Frame} from './timber'

function stair(g:Brush,s:Ramp,lod:Level){
 const {x,z,w,angle,top,bottom,n}=s
 g.set(x,0,z,angle)
 let a=0
 for(let i=0;i<n;i++){
    const y=top-i*(top-bottom)/n,d=[.347,.355,.353,.351][i],mid=n===3
    const sections=lod===2?(mid?i%2?[1.46,1.69,1.764]:[2.377,2.537]:
      i%2?[1.914,1.384,2.204]:[1.124,1.204,1.693,1.465]):[w]
    let u=-w/2
    for(const l of sections){
       const width=l*w/sections.reduce((a,b)=>a+b)
       g.pin(u+width/2,(bottom+y)*.5,a+d/2,width-.006,y-bottom,d+.003,tint(p.stone,1+.038*Math.sin(l*6.699)),Tex.Granite,width*.494,.37)
       if(lod===2)g.pin(u+width/2,y-.014,a+d,width-.012,.027,.022,p.slab,Tex.Granite)
       u+=width
    }
    a+=d
 }
}
function curb(g:Brush,x:number,w:number,reach:number,base:number,l:number,h:number,lod:Level){
 const slab=.225,hi=slab+h,from=5.112
 const pt=(a:number,y:number,z:number):V3=>[x+a*.5*w,y,from+z]
 const edge=(z:number)=>.974-(.974-hi)*(z/base)**1.844
 for(let j=1;j<=6;j++){
    const i=(j-1)*base/6,k=j*base/6,y=edge(i),r=edge(k)
    g.quad(pt(-1,y,i),pt(1,y,i),pt(1,r,k),pt(-1,r,k),p.stone,Tex.Granite,.19,.102)
    for(const a of [-1,1])g.quad(pt(a,y,i),pt(a,.334,i),pt(a,.334,k),pt(a,r,k),p.slab,Tex.Granite,.116,.299)
 }
 g.pin(x,.492,from+base-.027,w,.351,.083,p.granite,Tex.Granite)
 const y=slab-.001,q=from+reach-l/2
 if(lod)g.part(lod===2?jaw.near:jaw.far,x,y,q,x<0?.399:.344,h,l,0xddd5c5)
 else g.pin(x,y+h/2,q,w,h,l,p.stone)
}
const panels:NonNullable<Frame['face']>=(g,b,f,xs,side,lod,c)=>{
 if(!(side%2))return
 const y=f.base,h=f.crown-y
 for(let i=1;i<xs.length;i++){
    const w=xs[i]-xs[i-1],m=(xs[i]+xs[i-1])/2
    g.box(m,y+h/2,0,w,h,.106,0xa44735,Tex.Wood,w*.563,h*.295)
    if(!lod)continue
    for(let j=0;j<5;j++){
       const t=y+.213+j*(h-.407)/4
       g.pin(m,t,0,w,j&&j<4?.266:.339,.184,p.red2,Tex.Wood)
       if(lod===2)for(const k of [-1,1]){
          g.pin(m,t+k*.108,-.1,w,.022,.034,0xcf795a)
          g.pin(m,t+k*.135,-.1,w,.023,.034,0x56251c)
       }
    }
    if(lod===2)for(let j=1;j<9;j++)g.pin(xs[i-1]+c*.496+(w-c)*j/9,y+h/2,-.053,.009,h,.013,p.red2)
 }
}
function screen(g:Brush,b:Building,xs:number[],lod:Level){
 const purlin=7.052,y=b.platform,diam=b.survey!.postWidth!
 for(const x of xs)doorRing(g,x,y+1.518,b.depth/2+diam*.496,.824,0,lod===2)
 for(let j=0;j<3;j++){
    const [w,h]=b.survey!.leaves![j],x=(xs[j]+xs[j+1])/2,central=j===1
    const u=w+.085,z=.012,lo=y+h+.02,t=lo+.267,cap=t+.509
    g.pin(x,lo+.123,z,u+.162,.266,.351,p.red2,Tex.Wood)
    const n=central?3:2,dx=u/n
    for(let i=0;i<n;i++){
       const k=x-u/2+(i+.5)*dx
       g.part(lod===2?airLight.near:airLight.far,k,t+.201,z,dx,1,1,0xffffff)
       if(i)g.pin(k-dx/2,t+.204,z,.162,.416,.196,p.red,Tex.Wood)
    }
    g.pin(x,cap-.058,z,u,.149,.181,p.red,Tex.Wood)
    for(const a of [-1,1]){
       g.pin(x+(u+.167)*.5*a,(y+lo)/2,z,.164,lo-y,.249,p.red2,Tex.Wood)
       g.pin(x+(u-.053)*.5*a,cap-.189,z,.141,.643,.165,p.red,Tex.Wood)
    }
    const bars=central?17:10
    for(let i=0;i<bars;i++){
       const f=(i+.5)/bars,m=x+(f-.5)*u,tall=central&&i===8
       const height=(central?1.63:.90)+.055*Math.sin(f*Math.PI)
       g.pin(m,cap+height/2,z,tall?.115:.061,height,.06,p.red2,Tex.Wood)
       if(lod===2)g.ball(m,cap+height,z,tall?.129:.062,tall?.218:.107,.066,p.red)
    }
    g.pin(x,cap+.461,z,u,.128,.172,p.rust,Tex.Wood)
    g.pin(x,purlin+.06,z,u,.249,.284,0x6b2e24,Tex.Wood)
 }
}
// Seven lines of purlins. Rafters run across the tie beams and can be
// seen between the high posts through the gaps in the spiked screen.
function rafters(g:Brush,b:Building,xs:number[],lod:Level){
 const w=2*(underGable(b)-.178),d=b.depth,c=b.platform+b.columnHeight
 for(const x of xs.slice(1,-1)){
    g.part('pillar',x,c+.585,0,.513,1.41,.513,p.red,Tex.Post)
    g.pin(x,7.191,0,.471,.456,d+.384,p.rust,Tex.Wood)
    g.box(x,7.211,0,.488,.398,d+.143,0xffffff,Tex.HeadBeam,.042,1,1,1)
    for(const a of [-1,1]){
       g.pin(x,7.712,a*1.202,.426,.697,.395,p.red2,Tex.Wood)
       g.pin(x,8.003,a*1.202,.463,.211,.846,0x296656,Tex.Wood)
    }
    g.pin(x,8.254,0,.32,.341,3.548,p.green,Tex.Wood)
    g.pin(x,8.625,0,.316,.661,.359,p.red,Tex.Wood)
 }
 const stations=[[0,9.192],[.955,8.734],[2.181,8.142],[d/2,7.776]]
 for(const sign of [-1,1])for(let j=0;j<stations.length;j++){
    const [v,q]=stations[j],a=sign*v
    if(j||sign===1){
       g.pin(0,q-.231,a,w+.35,.231,.142,p.green,Tex.Wood)
       g.beam([-w/2-.17,q,a],[w/2+.17,q,a],.305,.305,0x9f4337,'roll',Tex.Wood)
    }
    if(!j)continue
    const [t,h]=stations[j-1],z=sign*t
    g.quad([-w/2-.054,q+.243,a],[w/2+.054,q+.243,a],[w/2+.054,h+.243,z],[-w/2-.054,h+.243,z],0x8a5c42,Tex.Wood,w*.54,.53)
    for(const x of [-w/2,w/2])g.quad([x,q+.245,a],[x,c,a],[x,c,z],[x,h+.245,z],p.red2,Tex.Wood,.749,.84)
    if(lod===2)for(let i=0;i<35;i++){
       const x=(i-17)*w/35
       g.beam([x,q+.168,a],[x,h+.168,z],.19,.193,0x71a382,'rafter',Tex.Wood)
    }
 }
}
export function* injeongmun(g:Brush,b:Building,lod:Level){
 const x=span(b.grid[0]),z=span(b.grid[1]),base=b.platform,s=b.survey!
 court(g,b,lod,stair)
 curb(g,-2.473,.299,1.427,.969,.458,.447,lod)
 curb(g,2.441,.307,1.398,.942,.456,.449,lod)
 if(lod)g.floor(0,.903,0,15.32,9.59,0xffffff,Tex.BlackBrick,15.32/2.4,9.59/2.4)
 yield
 frame(g,b,{x,z,base,crown:base+b.columnHeight,eave:s.eave!,mode:'passage',face:panels,sign:true},lod)
 if(lod){
    screen(g,b,x,lod)
    rafters(g,b,x,lod)
 }
 yield
 roof(g,b,{w:b.width,d:b.depth,y:s.eave!,top:b.height,e:overhang(b),inset:s.inset,gable:s.gable},lod)
}
