import type {V3} from '../../plan'
import {Tex,tint} from '../palette'
import {carving} from './chisel'
import {line,hoop,cabochon} from './ironwork'

const {PI,sin,cos,abs,asin,pow}=Math
const enamel=0x81b39f,pale=0xb1cfb1,petal=0x81c0aa,edge=0x44766b,gilt=0xc3974e
const red=0xba6147,black=0x514845,fired=0xc97254,granite=0xf2e0c7

// Cast openwork. The diagonals run behind the petals. They meet the
// short horizontal and vertical ties between successive roundels.
// The reverse can be seen from the covered walk.
export const plumScreen=carving('돈덕전 철제 난간 오얏꽃',(g,fine)=>{
 for(const k of [-1,1]){
    line(g,enamel,[[.47*k,0],[0,.464*k],[-.47*k,0]],.013,.012)
    line(g,edge,[[k*.46,-.451],[k*.46,.451]],.014,.015)
    if(fine){
       line(g,enamel,[[-.46,.455*k],[.46,.455*k]],.014)
       for(const s of [-1,1])line(g,pale,[[.46*k,.455*s],[.173*k,.174*s]],.01,.013)
    }
 }
 line(g,enamel,[[-.459,0],[.459,0]],.014)
 const n=fine?50:25
 const rim=(t:number,d:number,z:number):V3=>{
    const r=d*(.317-.089*pow(.5-.5*cos(t*5),3.74))
    return [r*sin(t),r*cos(t),z]
 }
 for(let i=0;i<n;i++){
    const a=2*PI*i/n,b=2*PI*(i+1)/n
    g.quad(rim(a,1,-.022),rim(b,1,-.022),rim(b,1,.022),rim(a,1,.022),edge,Tex.Bronze)
    for(const k of [-1,1]){
       const x=k*a,y=k*b
       const l=rim(x,fine?.926:1,.034*k),r=rim(y,fine?.926:1,.034*k)
       g.tri([0,0,.014*k],r,l,petal,Tex.Bronze,.2,.21)
       if(fine)g.quad(rim(x,1,.022*k),rim(y,1,.022*k),r,l,pale,Tex.Bronze)
    }
 }
 if(!fine){
    cabochon(g,0xe5c67f,0,0,0,.086,.086,.049,10)
    return
 }
 // Fifteen stamens round the large centre, five long, ten short.
 hoop(g,edge,0,0,.313,.313,.011,32,.018)
 for(const z of [-1,1]){
    hoop(g,gilt,0,0,.058,.058,.012,18,.016,z*.034)
    for(let j=0;j<15;j++){
       const a=PI*j*2/15,r=j%3?.138:.169,u=r*sin(a),v=r*cos(a)
       line(g,0xcda65b,[[.05*sin(a),.05*cos(a)],[u,v]],.006,.006,z*.033)
       cabochon(g,0xe0b368,u,v,z*.034,.014,.014,.011,6)
    }
 }
 cabochon(g,pale,0,0,0,.051,.051,.107,14)
},10.4)

// These diamonds are laid in the bond, with the brick colours exchanged
// on the dark socle and on the line of the springing. The outer colour
// is supplied by the receiving pier, including the bed joints.
export const brickLozenge=carving('돈덕전 기둥 마름모 맞쌓기',(g,fine)=>{
 for(let i=-2;i<=2;i++){
    const n=3-abs(i),w=.119
    if(fine)for(let j=0;j<n;j++){
       const x=w*(j+.5-n/2)
       g.quad([x-.059,i*.0825-.041,0],[x+.059,i*.0825-.041,0],
         [x+.059,i*.0825+.041,0],[x-.059,i*.0825+.041,0],0xffffff,Tex.Granite,.153,.089)
       g.box(x,i*.0825,0,.113,.074,.014,tint(0xc8c7bc,.947+.155*sin(7.15*i+4.2*j)),Tex.Granite,.147,.082)
    }else g.box(0,i*.0825,0,n*w,.078,.008,0xcdc7b9,Tex.Granite,.19,.119,.93,1,3)
 }
},9)

// The red arch rises less than a semicircle. Keep a continuous grey
// spandrel and use three courses of radiating headers on the face. A
// light stone key runs through the whole soffit.
export const brickKey=carving('돈덕전 아치와 쐐기돌',(g,fine)=>{
 const gap=2.31,h=.46,cap=.944,w=.691,a=gap*.5,r=a*a/(2*h)+h*.5
 const angle=asin(a/r),n=fine?31:12
 const p=(j:number,d:number,z:number):V3=>{
    const t=angle*(j*2/n-1)
    return [(r+d)*sin(t),h-r+(r+d)*cos(t),z]
 }
 const vertex=(q:V3)=>g.vertex(q,[0,0,1],0xfff4e8,Tex.EmpireHeader,q[0]/1.26,(q[1]-cap)/.66,.969)
 for(const k of [0,1]){
    g.set(0,0,0,k*PI)
    for(let i=0;i<n;i++){
       const l=p(i,0,w/2),q=p(i+1,0,w/2),id=vertex(l)
       vertex(q);vertex([q[0],cap,q[2]]);vertex([l[0],cap,l[2]])
       g.face(id,id+1,id+2,id+3)
       if(!k){
          g.quad(l,q,p(i+1,0,-w/2),p(i,0,-w/2),0xffe1c3,Tex.EmpireBrick,.091,.533,.958,.818)
       }
       const steps=fine?3:1
       for(let j=0;j<steps;j++){
          const t=(i+j*2)*7.494
          const c=fine?tint(j===1?red:fired,.939+.117*sin(t)):red
          const z=.356+.009*j,b=j*.091,e=fine?b+.091:.276
          const band=(f:number,gap:number,from:number,to:number,y:number,col:number)=>{
             g.quad(p(i+f,from,y),p(i+gap,from,y),p(i+gap,to,y),p(i+f,to,y),col,Tex.Granite,.12,.091)
          }
          if(fine){
             band(0,.093,b,e,z,0xb89684)
             band(.093,1,b,b+.008,z,0xe0b9a1)
          }
          band(fine?.093:0,1,fine?b+.008:b,e,z,c)
          g.quad(p(i,b,z-.011),p(i+1,b,z-.011),p(i+1,b,z),p(i,b,z),red,Tex.Granite)
          if(j===steps-1)g.quad(p(i,e,z),p(i+1,e,z),p(i+1,e,w/2),p(i,e,w/2),black,Tex.Granite)
       }
    }
    const left=p(n*.465,-.017,.411),right=p(n*.535,-.017,.411)
    const u=p(n*.543,.299,.432),v=p(n*.457,.299,.432)
    g.quad(left,right,u,v,granite,Tex.Granite,.228,.261)
    for(const [l,r] of [[right,u],[v,left],[u,v]])g.quad(l,[l[0],l[1],.312],[r[0],r[1],.312],r,granite,Tex.Granite)
    if(!k)g.quad([left[0],left[1],-.411],[right[0],right[1],-.411],right,left,0xf0d2ab,Tex.Granite)
 }
},15)

