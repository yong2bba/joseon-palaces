import type {V3} from '../../plan'
import type {Brush} from '../brush'
import {broadHead,liftedHead} from '../carvings/imperial-beast'
import {paint as p,Tex} from '../palette'

const {PI,sin,cos,sqrt,max}=Math
const shell=0xd2c8b6,rim=0xbcb3a2,cut=0x9b8f7e
const granite=Tex.Granite
type Rail={x:number;from:number;l:number;w:number}

// Lower stair, sheet 154. The long descending coping finishes on a
// blunt, much broader dragon. Its head projects below the last riser.
// Three bedding stones have a rounded return towards the animal.
export function lowerCheek(g:Brush,q:Rail,base:number,fine:boolean){
 const {x,w,from,l}=q,z=from+l
 const place=(u:number,y:number,depth:number,h:number,c:number,width=w)=>
   g.pin(x,base+y,z-u,width,h,depth,c,granite,width*.55,depth*.451)
 place(.229,.044,.449,.094,p.stone,.601)
 place(1.766,.265,1.126,.532,p.slab)
 place(2.873,.265,1.075,.532,p.slab)
 place(1.007,.255,.515,.513,p.slab,.541)
 place(3.41,.609,.216,1.19,p.slab)
 const a=.743,b=3.281
 const y=(u:number)=>.704+.696*(u-a)/(b-a)
 const pt=(k:number,u:number,h:number):V3=>[x+w*k*.5,base+h,z-u]
 for(const k of [-1,1]){
    g.quad(pt(k,a,.545),pt(k,b,.545),pt(k,b,y(b)),pt(k,a,y(a)),p.stone,granite,1.67,.513,.906,1)
    if(fine)g.beam(pt(k,a,.546),pt(k,b,.546),.015,.017,cut,'cube',granite)
 }
 g.quad(pt(1,a,y(a)),pt(1,b,y(b)),pt(-1,b,y(b)),pt(-1,a,y(a)),p.stone,granite,1.734,.316)
 place(3.484,1.347,.42,.124,p.stone)
 place(3.308,1.185,.316,.246,p.stone)
 if(fine){
    for(const k of [-1,1]){
       g.beam(pt(k,a,y(a)-.009),pt(k,b,y(b)-.009),.032,.029,shell,'wood',granite)
       const u=z-.745,v=x+k*w*.5
       const path=(t:number):V3=>[v,base+.039+.498*cos(t*PI*.5),u-.557*sin(t*PI*.5)]
       for(let i=0;i<9;i++)g.beam(path(i/9),path((i+1)/9),.049,.046,p.stone,'wood',granite)
    }
 }
 g.part(fine?broadHead.near:broadHead.far,x,base+.084,z-.38,.61,.676,.759,shell)
}

// Upper outer rails and the three subsidiary flights. Their sides
// carry concentric quarter arcs above a row of recessed cartouches.
// Only the two ends at the upper dragon panel have a muzzle.
export function roundCheek(g:Brush,q:Rail,base:number,fine:boolean,face:boolean){
 const {x,w,from,l}=q,end=from+l
 const y=face?1.044:.95,axis=face?.212:.078
 const lip=face?.159:.035,seat=face?.298:.24
 const d=face?1.118:1.08,tip=axis+d
 const pos=(k:number,v:number,h:number,edge=0):V3=>[x+k*(w*.5+edge),base+h,from+v]
 const curve=(t:number,inset=0)=>[axis+(d-inset)*sin(t*PI*.5),seat+(y-seat-inset)*cos(t*PI*.5)]
 const height=(z:number)=>seat+(y-seat)*sqrt(max(0,1-((z-axis)/d)**2))
 const box=(a:number,b:number,h:number,H:number,c:number,width=w)=>{
    g.pin(x,base+(H+h)/2,from+(a+b)/2,width,H-h,b-a,c,granite,width*.651,(b-a)*.68)
 }
 box(lip,face?tip-.081:l,-.046,seat,shell)
 if(face)box(tip-.115,l,.012,.149,shell)
 if(face)box(0,lip+.047,seat+.471,y-.126,p.stone)
 const n=fine?18:8
 for(let j=0;j<n;j++){
    const [a,h]=curve(j/n),[b,t]=curve((j+1)/n)
    for(const k of [-1,1]){
       g.quad(pos(k,a,seat),pos(k,b,seat),pos(k,b,t),pos(k,a,h),shell,granite,(b-a)*.707,.369,.957,1)
    }
    g.quad(pos(-1,a,h),pos(1,a,h),pos(1,b,t),pos(-1,b,t),p.stone,granite,.214,.706*(b-a))
    if(!fine)continue
    // Narrow ridge down the centre of the rounded crest.
    g.beam(pos(0,a,h),pos(0,b,t),.026,.035,p.stone,'roll',granite)
    for(const k of [-1,1]){
       for(const offset of [.028,.055,.083]){
          const [a,h]=curve(j/n,offset),[b,t]=curve((j+1)/n,offset)
          if(a<lip)continue
          g.beam(pos(k,a,h),pos(k,b,t),.017,.018,offset===.055?cut:p.stone,'roll',granite)
       }
    }
 }
 // Round end of the stone above the landing.
 const tail=Math.max(.07,axis-lip)
 box(lip,axis,seat,y,shell)
 const lo=face?y-.221:seat
 for(let j=0;j<n;j++){
    const h=j/n*PI*.5,t=(j+1)/n*PI*.5
    const a=axis-axis*sin(h),b=axis-axis*sin(t),v=lo+(y-lo)*cos(h),u=lo+(y-lo)*cos(t)
    for(const k of [-1,1]){
       g.quad(pos(k,a,lo),pos(k,b,lo),pos(k,b,u),pos(k,a,v),shell,granite,.036,.16)
    }
    g.quad(pos(-1,a,v),pos(1,a,v),pos(1,b,u),pos(-1,b,u),shell,granite,.207,.041)
 }
 box(axis-tail,axis,seat,lo+.057,shell,w-.018)
 if(fine)for(const k of [-1,1]){
    const parts=face?3:4,start=face?.286:lip,m=((face?tip-.108:tip+.231)-start)/parts
    for(let i=0;i<parts;i++){
       const a=start+m*i+.025,b=a+m-.05,h=seat-.049,z=h-.105,r=.019
       const edge=[[a+r,h],[a,h-r],[a,z+r],[a+r,z],[b-r,z],[b,z+r],[b,h-r],[b-r,h]]
       for(let j=0;j<8;j++){
          const [x1,y1]=edge[j],[x2,y2]=edge[(j+1)%8]
          g.beam(pos(k,x1,y1),pos(k,x2,y2),.012,.01,rim,'cube',granite)
       }
    }
    for(const a of [lip+.022,lip+.048]){
       g.beam(pos(k,a,seat),pos(k,a,height(max(axis,a))-.052),.011,.012,cut,'cube',granite)
    }
 }
 if(face){
    g.part(fine?liftedHead.near:liftedHead.far,x,base+.13,end-.236,w,.512,.472,shell)
 }else{
    const r=.167,z=l-r,h=seat+r
    // A tightly rolled end, raised equally on the two flanks.
    g.beam(pos(-1,z,h),pos(1,z,h),r*2,r*2,p.stone,'wood',granite)
    box(tip-.144,z,seat,seat+.131,p.stone,w-.004)
    if(fine)for(const side of [-1,1]){
       const arc=(t:number):V3=>{
          const a=PI*(1.86-2.903*t),d=r*(1-.837*t)
          return pos(side,z+cos(a)*d,h+sin(a)*d,.003)
       }
       for(let j=0;j<30;j++)g.beam(arc(j/30),arc((j+1)/30),.029,.025,shell,'roll',granite)
    }
 }
}
