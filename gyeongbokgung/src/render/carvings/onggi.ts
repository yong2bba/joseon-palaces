import type {Brush} from '../brush'
import {Tex} from '../palette'
import {carving} from './chisel'
import {chase} from './bronze'

const {sin,cos,PI}=Math
// Preserve the measured footprint used by the jar terraces. A covered
// mouth, thrown foot and two possible cordon positions define the profile.
const jars=['긴독','넓은독','무늬독'].map((name,i)=>carving('옹기 '+name,(g,fine)=>{
  const n=fine?32:12,r=i?.31:.274,lip=i?.364:.317
  const lower=i?.357:.345
  const body=fine?[
    [r-.024,0],[r,.009],[r+.002,.045],[lower-.028,.122],[lower+.031,.218],
    [.448,.342],[.483,.461],[.491,.523],[.493,.551],[.491,.584],[.487,.629],
    [.479,.648],[.471,.672],[.442,.709],[.397,.741],[lip-.013,.781],[lip-.013,.812],
    [lip+.013,.826],[lip+.012,.846],[0,.846]
  ]:[[r,0],[lower-.015,.151],[.442,.34],[.499,.523],[.483,.645],[.444,.704],[lip,.786],[0,.847]]
  g.lathe(0,0,0,body,n,0xf6f4f2,Tex.Glaze)
  if(fine){
     for(const [h,b] of (i===1?[[.622,.487]]:[[.483,.487],[.674,.469]])){
        g.lathe(0,h,0,[[b-.007,-.011],[b+.007,-.006],[b+.008,.004],[b-.006,.011]],n,0xe8d1ac,Tex.Glaze)
     }
     // Soft, finger-wide marks through the glaze. Vary their orientation
     // with the whole pot. These are a sample, not individual provenances.
     if(i===2)for(let j=0;j<6;j++){
        chase(g,t=>{
           const a=j*PI/3-.387+.774*t+.014*sin(t*8),y=.507+(.111+.004*sin(j))*sin(PI*t)**.814
           const r=.495-.005*Math.abs(y-.555)*16
           return [r*sin(a),y,r*cos(a)]
        },.008,14,0xffd693,4,.657,Tex.Glaze)
     }
  }
  const rim=lip+.04,flat=i?.212:.171
  const lid=fine?[
     [lip+.012,.779],[rim-.012,.779],[rim,.791],[rim,.811],[rim-.011,.815],
     [rim-.024,.866],[rim-.049,.931],[flat+.074,.97],[flat+.026,.979],
     [flat+.013,.995],[flat,.998],[flat-.012,.995],[flat-.023,.979],[0,.976]
  ]:[[rim,.78],[rim-.041,.926],[flat,.984],[0,.979]]
  g.lathe(0,0,0,lid,n,i===1?0xdecdc3:0xdad4d8,Tex.Glaze)
},9))

export function onggi(g:Brush,x:number,y:number,z:number,w:number,h:number,color:number,fine:boolean,turn=0){
   const jar=jars[w/h<.761?0:turn>4.191?2:1]
   g.part(fine?jar.near:jar.far,x,y,z,w,h,w,color,Tex.White,1,1,turn)
}
