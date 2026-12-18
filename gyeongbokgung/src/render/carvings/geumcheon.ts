// Changdeokgung. KHS whole elevations (gc‑8 and gc‑10) and details of
// individual carvings (gc‑12). All the block dimensions are estimates
// from the post pitch. The axes of the carvings face out along +z.
import type {V3} from '../../plan'
import {Stone} from '../sculpt'
import {Tex} from '../palette'
import {carving,finishBlock,frame,ridge,curl} from './chisel'
import {squareTurn} from './stone-bands'
import {smile,beast,openings} from './watergate'
export {goblin} from './watergate'
const {PI,cos,sin,abs,max}=Math
const tau=PI*2,stone=0xffffff
// The tortoise is very low. There are three irregular sets of concentric
// incisions in the scutes. The outer row bends around the flank and the
// low hem, never floating on a separate plane above the shell.
export const terrapin=carving('금천교 북면 거북',(g,fine)=>{
 const s=new Stone([-.562,-.166,-.716],[1.124,.945,1.635],fine?.012:.052)
 const v=frame(s)
 v.oval(0,.212,-.014,.387,.226,.543,.026)
 v.oval(0,.298,-.124,.408,.297,.535,.04)
 v.oval(0,.253,-.107,.431,.109,.549,.031)
 v.oval(0,.092,-.064,.363,.175,.477,.045)
 v.pen(.057,[0,.23,.214,.206],[0,.259,.442,.157])
 v.oval(.009,.281,.539,.199,.16,.235,.024)
 v.oval(.011,.313,.688,.131,.103,.114,.026)
 for(const t of [-1,1]){
    v.oval(.291*t,.076,.269,.116,.118,.215,.039,t*.335)
    v.oval(.281*t,.075,-.339,.115,.153,.194,.043)
    if(!fine)continue
    v.oval(.157*t,.332,.656,.049,.039,.036,-.009)
    v.oval(.143*t,.331,.654,.026,.023,.025,.009)
    v.oval(t*.063,.361,.778,.017,.018,.022,-.009)
 }
 if(fine)smile(s,.177,.854,.33,.259,.015)
 if(fine)s.reduction=(_x,y,z)=>z>.483&&y>.164?1:2
 finishBlock(g,s,fine,()=>{
    const shell=(u:number,v:number)=>{
       const a=u*.826,b=v*.824
       const x=.573*sin(a),y=.612*cos(a)
       return s.surface([x,.292+y,-.115+b],[sin(a),cos(a),0],.63)
    }
    for(let j=-2;j<=2;j++)for(let k=-2;k<=2;k++){
       const x=(j+(abs(k)%2)*.5)*.613,z=k*.21
       if(abs(x)>1.365||abs(z)>.36&&abs(x)>.736)continue
       for(const size of [1,.704,.391]){
          ridge(g,s,t=>{
            const q=t*6,i=Math.floor(q),a=i*PI/3,b=a+PI/3
            const f=q-i
            const u=x+((1-f)*sin(a)+f*sin(b))*.341*size
            const v=z+((1-f)*cos(a)+f*cos(b))*.136*size
            return shell(u,v)
          },.0081,24,.68,.06,0xf8ede2)
       }
    }
    for(const t of [-1,1]){
       ridge(g,s,k=>v.side(t,.229+.008*cos(6*k),.305-.776*k,.542,.46),.0122,15,.741,.11)
       ridge(g,s,k=>v.front(t*(.079+.071*k),.376+.026*sin(k*PI),.848,.342),.012,7)
       ridge(g,s,k=>v.front(t*(.001+.169*k),.224+.028*k*k,.87,.385),.009,12)
    }
 },([x,y,z])=>z>.64&&y<.285&&y>.238&&abs(x)<.151?.684:1)
},8)

export const bridgeHaetae=beast(true),endLion=beast(false),okcheonHaetae=beast(false,true)

// The short, projecting beam ends have animal faces of their own. The
// ears and neck are cut from one block which runs back into the masonry.
export const beamHead=carving('금천교 멍엣돌 짐승머리',(g,fine)=>{
 const s=new Stone([-.57,-.151,-.842],[1.14,1.208,1.764],fine?.0168:.067)
 const h=frame(s)
 s.tool([-.415,0,-.706],[.415,.772,.194],.019,(x,y,z)=>max(abs(x)-.344,abs(y-.39)-.319,abs(z+.237)-.381)-.065)
 h.oval(0,.441,.249,.435,.408,.356,.033)
 h.oval(0,.263,.471,.361,.207,.217,.064)
 h.oval(0,.411,.697,.211,.114,.119,.026)
 h.oval(0,.468,.515,.289,.138,.197,.021)
 for(const t of [-1,1]){
    h.pen(.014,[t*.013,.646,.543,.078],[t*.206,.704,.498,.094],
      [t*.346,.686,.385,.065],[t*.41,.723,.297,.041])
    h.oval(t*.174,.552,.519,.093,.094,.085,.009)
    h.oval(t*.099,.432,.792,.047,.036,.036,-.013)
    h.pen(-.016,[0,.295,.721,.029],[t*.187,.285,.632,.025],[t*.336,.329,.521,.036])
    h.oval(t*.391,.444,.237,.064,.126,.143,.026)
 }
 if(fine)s.reduction=(_x,_y,z)=>z>.438?1:z<.106?3:2
 finishBlock(g,s,fine,()=>{
    for(const t of [-1,1]){
       ridge(g,s,k=>h.front(t*(.008+k*.326),.731+.046*sin(k*PI)+.026*k,.912,.806),.019,11)
       ridge(g,s,k=>h.front(t*(.193+.087*cos(k*tau)),.576+.063*sin(k*tau),.891,.75),.016,15)
    }
 })
},6)

export const jewelPost=carving('금천교 연화보주 법수',(g,fine)=>{
 squareTurn(g,[[.183,-.042,.043],[.183,.723,.045],[.179,.741,.038],[.161,.785,.055],[.145,.824,.067]])
 g.lathe(0,0,0,fine?[[.166,.788],[.191,.812],[.177,.866],[.137,.913],[.087,.924],
    [.106,.963],[.112,1.019],[.081,1.067],[.009,1.089]]:[[.169,.789],[.175,.862],[.104,.919],[.106,1.049],[.001,1.09]],
    fine?16:8,stone,Tex.Granite)
 if(fine)for(let i=0;i<12;i++){
   const a=tau*i/12,point=(r:number,h:number,s:number):V3=>[r*sin(a+s),h,r*cos(a+s)]
   const x=point(.196,.816,0),y=point(.145,.92,0)
   const l=point(.185,.86,-.273),r=point(.185,.86,.273),m=point(.204,.867,0)
   for(const [A,B] of [[x,r],[r,y],[y,l],[l,x]])g.tri(A,B,m,0xe5e1dc,Tex.Granite)
 }
},8)

export const openwork=carving('금천교 네잎 안상 난간',(g,fine)=>{
 openings(g,fine)
 for(const t of [-1,1]){
   for(const x of [-.49,0,.49]){
      const z=t*.048
      // The paired lotus collars and five-boss bands are 47 × 57 cm
      // overall in NRICH 971. The carved front is much shallower
      // than the width of the post measured along the parapet.
      g.lathe(x,.048,z,[[.099,.002],[.109,.085],[.053,.231],[.072,.349],[.073,.434],[.052,.606],
        [.106,.739],[.109,.799],[.098,.833]],fine?12:6,stone,Tex.Granite,.391)
      if(!fine)continue
      if(x===0)for(const h of [.277,.638])for(let i=-2;i<=2;i++){
         g.lathe(x+i*.024,h,t*(.062+.0035*(5-i*i)),[[.002,-.023],[.011,0],[.002,.024]],7,0xf5efe6,Tex.Granite,.937)
      }
      for(const s of [-1,1]){
         const l=x+s*.042
         g.box(l,.442,z,.015,.431,.022,0xf7f5ec,Tex.Granite)
         for(let i=0;i<4;i++){
            const u=x+s*.024*(i+.5)
            const A:V3=[u-.014,.806,t*.077],B:V3=[u+.014,.806,t*.077]
            const C:V3=[u,.681+.008*i*i,t*.086],m:V3=[u,.742+.004*i*i,t*.105]
            for(const [a,b] of [[B,A],[A,C],[C,B]])g.tri(a,b,m,stone,Tex.Granite)
         }
      }
   }
 }
 g.box(0,.923,0,1.006,.154,.137,stone,Tex.Granite,.856,.118)
 g.box(0,.062,0,1.006,.127,.123,0xf4f0ec,Tex.Granite,1,.174)
 if(fine)g.box(0,.854,0,1.006,.034,.155,0xfffaef,Tex.Granite)
},9)
