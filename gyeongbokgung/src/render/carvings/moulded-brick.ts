import {carving} from './chisel'
import {line} from './ironwork'
import {tint,Tex} from '../palette'
import type {V3} from '../../plan'

const {sin,cos,asin,PI}=Math

// 2009 restoration drawing of the stone parapet at Jungmyeongjeon.
// Plinth and rail are continuous. Only the bottle repeats per gap.
export const galleryBottle=carving('중명전 회랑 돌난간 동자',(g,fine)=>{
 const c=0xe5ddd3
 g.box(0,.028,0,.177,.061,.194,c,Tex.Granite)
 g.box(0,.578,0,.154,.044,.189,c,Tex.Granite)
 g.lathe(0,0,0,fine?[
  [.083,.052],[.079,.069],[.068,.075],[.068,.092],[.055,.097],[.052,.132],
  [.058,.159],[.075,.187],[.082,.211],[.083,.233],[.079,.257],[.069,.291],
  [.06,.316],[.052,.352],[.048,.394],[.047,.449],[.052,.476],[.067,.489],
  [.068,.502],[.056,.516],[.054,.53],[.069,.535],[.077,.567]
 ]:[[.082,.046],[.052,.13],[.084,.213],[.069,.29],[.045,.427],[.073,.565]],
 fine?14:8,c,Tex.Granite)
},9)

// Fixed spring, open soffit and stepped brick arrises. The shell
// is dimensioned to suit the centre bays. A little anisotropy in the
// outer bays follows the closing distances in the measured plan.
export const redArch=carving('중명전 회랑 세 겹 이형벽돌 아치',(g,fine)=>{
 const a=1.14,rise=.574,rad=(a*a+rise*rise)/(2*rise),ang=asin(a/rad)
 const n=fine?37:14,d=.303
 const stone=0xd88769
 const pt=(i:number,j:number,z:number):V3=>{
    const theta=ang*(i*2/n-1)
    return [(rad+j)*sin(theta),rise-rad+(rad+j)*cos(theta),z]
 }
 const v=(p:V3)=>g.vertex(p,[0,0,1],0xfff6e7,Tex.EmpireBrick,p[0]/1.26,p[1]/.66)
 const profile=fine?[[0,0],[.008,.033],[.021,.043],[.039,.044],[.048,.026],
   [.059,.011],[.12,.011],[.133,.021],[.152,.031],[.177,.031],[.196,.019],[.217,.016],[.218,0]]:
   [[0,0],[.028,.029],[.186,.029],[.219,0]]
 for(const s of [0,1]){
    g.set(0,0,0,PI*s)
    for(let i=0;i<n;i++){
       const p=pt(i,0,d),q=pt(i+1,0,d),top=1
       const k=v(p)
       v(q);v([q[0],top,d]);v([p[0],top,d])
       g.face(k,k+1,k+2,k+3)
       const tone=tint(stone,.943+.104*sin(i*6.9687))
       if(!s){
          g.quad(p,q,pt(i+1,0,-d),pt(i,0,-d),tone,Tex.Granite,.133,.646,.889,.828)
          if(fine)g.quad(pt(i,-.002,d),pt(i+.102,-.002,d),pt(i+.102,-.002,-d),pt(i,-.002,-d),0xc3b2a2,Tex.Granite)
       }
       for(let j=1;j<profile.length;j++){
          const [l,u]=profile[j-1],[r,t]=profile[j]
          const joint=fine?.083:0
          const band=(from:number,to:number,c:number)=>{
             g.quad(pt(from,l,u+d),pt(to,l,u+d),pt(to,r,t+d),pt(from,r,t+d),
                c,Tex.Granite,.135,.18,.952,1)
          }
          band(i+joint,i+1,fine?tint(tone,j===5||j===7?.807:j===2||j===9?1.144:1):tone)
          if(fine)band(i,i+joint,0xd2bcaa)
       }
    }
 }
},13)

export const teeth=carving('중명전 1층 처마 아래 내쌓기',(g,fine)=>{
 const r=0xbc6650
 g.box(0,-.049,.043,1.26,.098,.127,r,Tex.Granite,1.26,.103)
 g.box(0,-.171,0,1.26,.151,.083,r,Tex.EmpireBrick,1,.231)
 if(!fine)return
 for(let j=0;j<10;j++){
    const x=(j-4.5)*.126
    g.box(x,-.116,.074,.06,.093,.057,tint(0xd88664,1+.103*sin(j)),Tex.Granite,.072,.136)
    g.box(x,-.091,.084,.063,.033,.06,r,Tex.Granite,.072,.071)
 }
 g.box(0,-.21,.031,1.26,.055,.103,0xb9654b,Tex.Granite)
},10)

export const brassLight=carving('중명전 회랑 세 갈래 등',(g,fine)=>{
 const c=0x82613b
 g.lathe(0,0,0,[[.092,.002],[.089,-.021],[.048,-.048],[.01,-.066],[.011,-.251],
     [.036,-.274],[.043,-.317],[.024,-.36],[.039,-.372],[.008,-.398]],fine?12:7,c,Tex.Bronze)
 for(let i=0;i<3;i++){
    g.set(0,0,0,i*PI*2/3)
    line(g,c,fine?[[0,-.295],[.051,-.306],[.091,-.302],[.128,-.275],[.16,-.269],
       [.186,-.282],[.194,-.303],[.194,-.341]]:[[0,-.294],[.194,-.302],[.194,-.342]],.011,.011)
    if(fine)line(g,c,[[.014,-.328],[.027,-.276],[.077,-.241],[.113,-.25],[.12,-.274],
       [.108,-.282],[.093,-.278],[.091,-.262]],.007,.008)
    g.lathe(.194,0,0,[[.019,-.323],[.03,-.348],[.044,-.352],[.042,-.374]],8,c,Tex.Bronze)
    g.lathe(.194,0,0,[[.037,-.369],[.043,-.40],[.056,-.43],[.084,-.455],
       [.079,-.46],[.039,-.449],[.008,-.453]],fine?14:8,0xf7e8cd)
 }
},9)

