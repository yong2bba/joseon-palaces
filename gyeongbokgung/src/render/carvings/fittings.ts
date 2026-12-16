import type {Brush} from '../brush'
import type {V2,V3} from '../../plan'
import type {Surface} from '../surface'
import {Tex} from '../palette'
import {carving} from './chisel'
import {doorRing} from './hardware'

const iron=0x37342d,edge=0x423e34,rust=0x594937
const {cos,sin,PI}=Math
function stud(g:Surface,x:number,y:number,z:number,r=.008,colour=rust,n=5){
   const k=g.vertex([x,y,z+.514*r],[0,0,1],colour,Tex.Iron,0,0)
   for(let i=0;i<n;i++){
      const a=i*2*PI/n,u=cos(a),v=sin(a)
      g.vertex([x+u*r,y+v*r,z],[.68*u,.68*v,.733],edge,Tex.Iron,0,0)
      g.face(k,k+i+1,k+(i+1)%n+1)
   }
}
// Roll a narrow edge around a pierced strap. The fan origin is the
// inside heel of the fitting. It lies inside each individual leaf.
function strap(g:Surface,line:V2[],x:number,y:number,z:number,col:number,thick=.006){
   const c:V3=[x,y,z]
   for(let j=0;j<line.length;j++){
      const [u,v]=line[j],[a,b]=line[(j+1)%line.length]
      const p:V3=[u,v,z],q:V3=[a,b,z]
      g.tri(c,p,q,col,Tex.Iron)
      g.quad([u,v,z-thick],[a,b,z-thick],q,p,iron,Tex.Iron)
   }
}
const corner=carving('창호 새발 귀장식',(g,fine)=>{
   // 2003 Geunjeongjeon 123 and 2014 Sajeongjeon 139.
   if(!fine){
      g.quad([0,0,0],[.228,0,0],[.064,.066,0],[0,.228,0],edge)
      return
   }
   const shape:V2[]=[[.232,0],[.23,.017],[.224,.028],[.211,.037],[.198,.04],
      [.2,.051],[.196,.062],[.186,.076],[.171,.085],[.156,.087],[.143,.08],[.137,.074],[.126,.083],[.091,.083]]
   strap(g,[[0,0],...shape,...shape.slice().reverse().map(([a,b]):V2=>[b,a])],.027,.027,.006,edge)
   for(const s of [-1,1])for(const [u,v] of [[.17,.058],[.107,.023]]){
      stud(g,s<0?u:v,s<0?v:u,.006,u>.12?.012:.007)
   }
   stud(g,.029,.023,.006)
},7)

const hinge=carving('창호 두 짝 경첩',(g,fine)=>{
   if(!fine){
      g.box(0,0,0,.187,.166,.016,iron)
      return
   }
   for(const s of [-1,1]){
      const k=s*.095
      const pts:V2[]=[[0,-.085],[k,-.091],[k,.091],[0,.085]]
      strap(g,s>0?pts:pts.reverse(),k*.532,0,.007,edge)
      for(const u of [.027,.073])for(const h of [-.064,.063])stud(g,s*u,h,.007)
   }
   g.lathe(0,0,.023,[[.001,-.102],[.012,-.101],[.012,.101],[.001,.102]],8,edge,Tex.Iron)
   for(let i=0;i<3;i++){
      const y=.057*(i-1)
      g.lathe(0,y,.023,[[.017,-.028],[.022,-.024],[.022,.025],[.017,.028]],8,i===1?rust:iron,Tex.Iron)
   }
},6)
const tee=carving('창호 가운데 새발장식',(g,fine)=>{
   if(!fine){
      g.box(.029,0,0,.058,.216,.008,iron)
      g.box(.116,0,0,.116,.056,.009,iron)
      return
   }
   const a:V2[]=[[0,-.125],[.035,-.106],[.07,-.125],[.07,-.035],[.176,-.035],[.157,0]]
   const line:V2[]=[...a,...a.slice(0,-1).reverse().map(([x,y]):V2=>[x,-y])]
   strap(g,line,.042,0,.006,iron)
   for(const x of [.016,.055])for(const y of [-.089,-.043,.043,.089])stud(g,x,y,.006,.005)
   for(const x of [.081,.135])for(const y of [-.019,.019])stud(g,x,y,.006,.005)
},6)

// A dished iron rosette, the eye and the loose pull are separate.
// The arrises and the edge of each petal remain visible in profile.
const flower=carving('국화 바탕쇠',(g,fine)=>{
   const n=fine?48:10
   for(let j=0;j<=n;j++){
      const a=j*PI*2/n,x=cos(a),y=sin(a)
      const scallop=.046+.0054*cos(a*12)
      const cuts=fine?[[.011,.019],[.023,.014],[.035,.009],[scallop,.007],[scallop,0]]:[[.01,.014],[.044,.004]]
      for(const [i,[r,z]] of cuts.entries()){
         const k=g.vertex([x*r,y*r,z],[x*.47,y*.47,.882],i%2?edge:rust,Tex.Iron,0,0)
         const stride=cuts.length
         if(i&&j)g.face(k-stride-1,k-stride,k,k-1)
      }
   }
   if(fine)for(let i=0;i<8;i++)stud(g,.033*cos(i*PI/4),.033*sin(i*PI/4),.01,.0049,0x93805e)
},6)
export function windowPull(g:Brush,x:number,y:number,z:number,k:number,fine:boolean,ring=true,angle=0){
   g.part(fine?flower.near:flower.far,x,y,z,k,k,k,0xffffff,Tex.White,1,1,angle)
   if(ring)doorRing(g,x+sin(angle)*.012*k,y,z+cos(angle)*.012*k,.521*k,angle,fine)
}
export function cornerIron(g:Brush,x:number,y:number,z:number,sx:number,sy:number,k:number,fine:boolean){
   g.part(fine?corner.near:corner.far,x,y,z,k*sx,k*sy,1,0xffffff)
}
export function crossIron(g:Brush,x:number,y:number,z:number,s:number,k:number,fine:boolean){
   g.part(fine?tee.near:tee.far,x,y,z,k*s,k,1,0xffffff)
}
export function pinHinge(g:Brush,x:number,y:number,z:number,k:number,fine:boolean){
   g.part(fine?hinge.near:hinge.far,x,y,z,k,k,k,0xffffff)
}
