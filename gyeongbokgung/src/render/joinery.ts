import {tau,type V3} from '../plan'
import type {Brush} from './brush'
import {paint as p,Tex} from './paint'

const white=0xffffff
// The y axis points towards the building, z faces down. The short square
// buyeon rests on the round end of a longer seokkarae on a separate axis.
export function doubleRafter(g:Brush){
 const a=.373
 const s:V3[]=[[-a,-.5,-a],[a,-.5,-a],[a,-.5,a],[-a,-.5,a]]
 const back=s.map(([x,,z]):V3=>[x,-.036,z-.104])
 g.quad(s[0],s[1],s[2],s[3],white,Tex.SquareEnd)
 for(let j=0;j<4;j++){
   const k=(j+1)%4
   g.quad(s[k],s[j],back[j],back[k],white,Tex.Rafter)
 }
 const n=9,r=.489,z=.579,front=-.304
 const centre=g.vertex([0,front,z],[0,-1,0],white,Tex.Lotus,.5,.5)
 for(let i=0;i<=n;i++){
   const a=tau*i/n,c=Math.cos(a),s=Math.sin(a)
   const point:V3=[r*c,front,z+r*s]
   const index=g.vertex(point,[0,-1,0],white,Tex.Lotus,.5+.498*c,.5+.498*s)
   const normal:V3=[c,0,s]
   g.vertex(point,normal,white,Tex.Rafter,i*2/n,0,1)
   g.vertex([point[0],.5,point[2]-.091],normal,white,Tex.Rafter,i*2/n,1,.764)
   if(i){
     g.face(centre,index-3,index)
     g.face(index-2,index-1,index+2,index+1)
   }
 }
}

// Chamfered blocks set between the projecting arms and the lateral beams.
// The post axis is at z = -.285 of an instance's local depth.
function block(g:Brush,x:number,y:number,z:number,w:number,h:number,d:number){
 const corners=[[-1,1],[1,1],[1,-1],[-1,-1]]
 const outline=(s:number,k:number)=>corners.map(([a,b]):V3=>[x+a*w*.5*k,y+h*s,z+b*d*.5*k])
 const base=outline(-.5,.61),waist=outline(.098,1),rim=outline(.5,1)
 for(let j=0;j<4;j++){
   const k=(j+1)%4
   g.quad(base[j],base[k],waist[k],waist[j],0x8bb698,Tex.Wood)
   g.quad(waist[j],waist[k],rim[k],rim[j],0xde7643)
 }
 g.quad(rim[0],rim[1],rim[2],rim[3],p.green)
 g.quad(base[3],base[2],base[1],base[0],p.red2)
}
// Salmi with a stepped, scooped lower edge and a projecting tip. Two
// parallel cuts share the same painted outline, with a separate end motif.
function arm(g:Brush,y:number,z0:number,z1:number,w:number,h:number,raised:boolean){
 const sections=raised?
   [[0,0,1],[.51,.021,1],[.68,.36,1],[.85,.54,1.11],[1,.55,1.51]]:
   [[0,0,1],[.62,0,1],[.76,.29,1],[.94,-.162,.97],[1,-.41,.588]]
 const cut=(side:number)=>sections.map(([s,lo,hi])=>{
   const v=(t:number):V3=>[w*side/2,y+h*t,z0+(z1-z0)*s]
   return [v(lo),v(hi)]
 })
 const l=cut(-1),r=cut(1),end=l.length-1
 for(let i=0;i<end;i++){
    const k=i+1,du=sections[k][0]-sections[i][0]
    for(const side of [l,r])g.quad(side[i][0],side[k][0],side[k][1],side[i][1],white,Tex.CloudArm,du,1,1,1,sections[i][0])
    g.quad(l[i][0],r[i][0],r[k][0],l[k][0],white,Tex.Rafter,1,du,1,1,0,sections[i][0])
    g.quad(l[k][1],r[k][1],r[i][1],l[i][1],0x377969)
 }
 g.quad(l[end][0],r[end][0],r[end][1],l[end][1],white,Tex.Lotus)
}
export function gongpo(g:Brush,rich:boolean){
 block(g,0,-.415,-.232,.382,.224,.36)
 if(rich){
   arm(g,-.354,-.415,.035,.214,.19,true)
   g.box(0,-.258,-.171,.529,.122,.169,white,Tex.Beam)
   block(g,0,-.149,-.045,.298,.165,.259)
   arm(g,-.119,-.382,.32,.192,.198,true)
   g.box(0,-.034,.003,.768,.133,.173,white,Tex.Beam)
   for(const t of [-1,1]){
     block(g,.297*t,.055,0,.18,.139,.204)
     g.box(.297*t,.197,.087,.164,.161,.627,white,Tex.CloudArm)
   }
   arm(g,.094,-.363,.563,.161,.182,true)
   g.box(0,.204,.215,.983,.155,.14,white,Tex.Beam)
   for(const t of [-1,0,1])block(g,.351*t,.333,.225,.202,.142,.21)
   g.box(0,.427,.293,.989,.133,.171,white,Tex.Eave)
 }else{
   arm(g,-.36,-.383,.274,.226,.328,true)
   g.box(0,-.077,-.17,.874,.147,.279,white,Tex.Beam)
   block(g,0,.017,.053,.345,.21,.383)
   arm(g,.097,-.377,.472,.256,.263,false)
   g.box(0,.405,.185,.926,.194,.246,white,Tex.Beam)
 }
}

// Exterior of the high-ranked dapo. The local z axis runs from the post
// to the last bearing line. The long salmi and short transverse cheomcha
// interlock at right angles. The recessed pieces are darkened in the
// prototype so all instances share the same soft contact shadows.
export function dapo(g:Brush,steps:number){
 const tier=.621/(steps+1),lo=.137
 const brass=0xffca75,tip=0xffefd7
 const bearing=(y:number,z:number,width:number,x=0)=>{
   const l=x-width*.5,r=x+width*.5,u=width*.179
   const a=y-tier*.397,b=y-tier*.013,half=.301/steps
   const front=z+half,back=z-half
   for(const [s,t] of [[front,back],[back,front]]){
     g.quad([l+u,a,s],[r-u,a,s],[r,b,s],[l,b,s],0x7ac49f,Tex.White,1,1,.49,1)
     const q=s===front?l:r,v=s===front?l+u:r-u
     g.quad([v,a,t],[v,a,s],[q,b,s],[q,b,t],0x578c78,Tex.White,1,1,.519,.879)
   }
   g.box(x,y-.032*tier,z,width,.27*tier,half*2.093,white,Tex.Cheomcha,1,1,.77,.96,3)
 }
 const crossbar=(y:number,z:number,w:number,shade:number)=>{
    const d=.43/steps,h=tier*.679
    // The lower edge is shouldered and bevelled on both sides.
    const f=z+d*.5,t=z-d*.5
    const left=w*-.5,right=-left,v=w*.146
    g.quad([left+v,y,f],[right-v,y,f],[right,y+h,f],[left,y+h,f],white,Tex.Cheomcha,1,1,.66*shade,shade)
    g.quad([left,y+h,t],[right,y+h,t],[right-v,y,t],[left+v,y,t],p.deep)
    g.quad([left+v,y,t],[right-v,y,t],[right-v,y,f],[left+v,y,f],white,Tex.CloudFace,1,1,.57,.8*shade)
    for(const s of [-1,1]){
       const x=right*s,o=x-v*s
       g.quad([o,y,t],[o,y,f],[x,y+h,f],[x,y+h,t],tip,Tex.ArmTip,1,1,.62,shade)
    }
    g.quad([left,y+h,f],[right,y+h,f],[right,y+h,t],[left,y+h,t],p.deep)
 }
 const curl=(y:number,z:number,last:boolean)=>{
   const x=.067,h=tier*.92
   // The slim outside end folds upward, level with the next block.
   const cut=(s:number,dy:number,dx:number):V3=>[s*x,y+dy*h,z+dx/steps]
   const a=cut(-1,.001,-.86),b=cut(1,.001,-.86)
   const c=cut(-1,.218,.662),d=cut(1,.218,.662)
   const e=cut(-1,.776,1.039),f=cut(1,.776,1.039)
   const k=cut(-1,1.171,.929),l=cut(1,1.171,.929)
   const start=cut(-1,1,-.86),end=cut(1,1,-.86)
   g.quad(a,b,d,c,white,Tex.CloudFace,1,1,.561,.989)
   g.quad(c,d,f,e,white,Tex.ArmTip,1,1,.932,1)
   g.quad(e,f,l,k,last?brass:tip,Tex.CloudFace)
   g.quad(k,l,end,start,p.deep)
   for(const [u,v,w,o,t] of [[a,c,e,k,start],[b,d,f,l,end]]){
     g.quad(u,v,o,t,white,Tex.CloudArm,1,1,.693,.89)
     g.tri(v,w,o,p.green)
   }
 }
 g.box(0,.043,.041,.451,.097,.93/steps,white,Tex.Cheomcha,1,1,.613,.932)
 crossbar(.093,.035,.596,.81)
 for(let i=0;i<steps;i++){
   const at=(i+.183)/steps,y=lo+i*tier
   curl(y,at,false)
   // The earlier arms sit behind the outer layer. They are visible as
   // a staggered row of short dark tails from an oblique direction.
   for(let j=0;j<=i;j++){
     const z=(j+.795)/steps
     const w=i===j?.638:.923
     crossbar(y+tier*.513,z,w,i===j?.972:.643)
     if(i===j){
       for(const s of [-1,1])bearing(y+tier*1.539,z,.176,s*.209)
     }
   }
 }
 crossbar(lo+tier*(steps+.481),1,.948,1)
 for(const s of [-1,1])bearing(lo+tier*(steps+1.482),1,.166,s*.345)
 curl(lo+tier*steps,1.02,true)
 g.box(0,.878,1,.146,.246,.413/steps,white,Tex.CloudFace,1,1,.817,.916)
 g.box(0,.851,1+.279/steps,.171,.217,.244/steps,white,Tex.ArmTip,1,1,.76,1)
}
