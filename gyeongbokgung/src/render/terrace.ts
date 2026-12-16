import {carvedRise,dapdo} from './carvings/dapdo'
import {sideCheek} from './carvings/side-cheek'
import {lotusRail} from './carvings/bridge-rail'
import {post} from './carvings/terrace-rail'
import {cheeks,cheekEdge,innerCheek,platforms,hallSteps,type Ramp} from '../sections'
import type {Brush} from './brush'
import {paint as p,Tex,tint} from './paint'
import {finial,type Finial} from './carvings/finial'
import {stairBeast} from './carvings/stair-beast'
import {cornerGuard,family} from './carvings/corners'

export {terraceRail} from './carvings/terrace-rail'

const {cos,sin}=Math
const limestone=0xd2c7b4
const postY=.911

function centralCheek(g:Brush,x:number,base:number,top:number,l:number,lod:1|2){
 const end=l+.112,run=end+.205,low=base+.70,rise=top-low
 g.pin(x,base+.348,l*.53,.428,.704,l*1.081,p.slab,Tex.Granite)
 const seat=low+.037,back=top+.037
 for(const side of [-1,1]){
    const u=x+side*.207
    g.quad([u,low-.011,end],[u,low-.011,-.205],[u,back,-.205],[u,seat,end],
       p.stone,Tex.Granite,1.7,.97)
 }
 g.beam([x,seat-.086,end],[x,back-.086,-.205],.419,.169,p.stone,'cube',Tex.Granite)
 lotusRail(g,run,2,lod===2,.534,.512,rise,[x,seat+.033,end-.106])
 // Plinth under the outward-facing head.
 g.pin(x,base+.031,l+.629,.694,.084,1.194,p.granite,Tex.Granite)
}

export function terraceStair(g:Brush,s:Ramp,lod:1|2){
 const {w,length:l,bottom:base,top,n,kind}=s
 const carved=kind==='carved',h=(top-base)/n
 const c=cheeks(s)
 const flight=carved?hallSteps(s):null
 for(let i=0;i<n;i++){
   const y=top-i*h,gap=flight&&i<4?flight.half*2:0
   const start=flight?.edge(i)??cheekEdge(s,i),z=flight?.edge(i+1)??cheekEdge(s,i+1)
   const full=!carved&&i>=n-(kind==='council'?1:2)
   const width=full?w:w-2*c
   const dx=gap?(width-gap)/2:width
   for(const x of gap?[-(dx+gap)/2,(dx+gap)/2]:[0]){
      g.box(x,(base+y)*.5,(z+start)*.5,dx,y-base,z-start+.003,tint(p.stone,1-.014*(i%3)),Tex.Granite,dx*.682,.549,.869,1,1)
      if(gap){
         const w=innerCheek-.1635-gap*.5
         carvedRise(g,i,Math.sign(x)*(w+gap)/2,y,z,w,h,lod===2)
      }
      if(lod===2&&!carved)g.pin(x,y-.014,z,dx,.03,.033,p.stone,Tex.Granite)
   }
 }
 for(const side of [-1,1]){
   const x=(w-c)*.5*side
   if(flight){
      centralCheek(g,x,base,top,l,lod)
      const {span,foot,tail}=flight
      stairBeast(g,'throne',side*innerCheek,foot,tail+span/2,lod===2,[.332,top-foot+.174,span],0,limestone)
      stairBeast(g,'foot',x,base+.073,l+.615,lod===2,[.57,.668,1.107],0,limestone)
   }
   else sideCheek(g,s,x,lod===2)
 }
 if(!flight)return
 const {start,end,half:u}=flight,lower=top-3*h
 g.box(0,(base+lower)*.5-.008,end*.5,2*u,lower-base-.016,end,p.stone,Tex.Granite)
 dapdo(g,base?'upper':'lower',u,start,top,end,lower,lod===2)
 carvedRise(g,3,0,lower,end,2*u,h,lod===2)
}

// Each level has 18 posts: twelve beside the stairs, four corners,
// plus the two lower posts of the south staircase. The corner pairs
// are supported on separate projecting stones below the finials.
export function terraceFigures(g:Brush,lod:1|2,face:number){
 for(const q of platforms.filter(q=>q.kind==='terrace')){
   const high=Boolean(q.base)
   for(const [i,s] of q.ramps.entries()){
     const {x,z,angle,w,top,bottom,length:l}=s
     if((i<2?i:i<4?2:3)!==face)continue
     for(const d of [-1,1]){
       const u=(w-cheeks(s))*.5*d,ca=cos(angle),sa=sin(angle)
       const animal:Finial=high?
          i===0?'주작':i===1?'현무':i===2?'백호':i===4?'청룡':i===3?'양':'뱀':
          i===0?'범':i===1?'쥐':i===2?'닭':i===4?'토끼':i===3?'원숭이':'소'
       const X=x+ca*u-sa*.205,Z=z-sa*u-ca*.205
       g.set(X,top,Z,angle)
       post(g,lod)
       finial(g,animal,postY,d,lod===2)
       if(i===0){
         g.set(x+u,bottom+.70,z+l+.112)
         post(g,lod)
         finial(g,high?'말':'해치',postY,d,lod===2)
       }
     }
   }
   for(const sx of [-1,1])for(const sz of [-1,1]){
      if(face!==(sz===1?0:1))continue
      const x=q.x+sx*(q.w*.5-.205),z=q.z+sz*(q.d*.5-.205)
      g.set(x,q.y,z)
      post(g,lod)
      cornerGuard(g,sx,sz,high,postY,lod===2)
      if(sz===1){
         g.set(x,q.y,z,Math.atan2(sx,sz))
         family(g,sx,high,lod===2)
      }
   }
 }
 g.set()
}
