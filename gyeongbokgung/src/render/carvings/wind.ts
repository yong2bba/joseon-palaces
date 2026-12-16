import type {V3} from '../../plan'
import type {Brush} from '../brush'
import type {Surface} from '../surface'
import {Tex} from '../palette'
import {carving} from './chisel'
import {fluting,squareTurn} from './stone-bands'
const {cos,sin,PI,tan}=Math
const chalk=0xd2c6b7,high=.808,top=2.243,R=.095/tan(PI/8),bore=.071,drain=top-.377

// The feet sit a little proud of the waisted panels on four sides.
// The valance is cut away below an undulating edge with a centre drop.
const table=carving('풍기대 상다리',(g,fine)=>{
  squareTurn(g,[[.339,0],[.344,.023],[.331,.045],[.266,.058],[.249,.101],[.252,.336],[.284,.39],
    [.328,.427],[.34,.466],[.338,.488],[.316,.534],[.281,.568],[.271,.592],[.271,.637],[.286,.648],
    [.285,.666],[.301,.68],[.332,.727],[.345,.766],[.344,.797],[.331,high]],.018)
  for(let i=0;i<4;i++){
    g.set(0,0,0,i*PI/2)
    for(let k=0;k<10;k++){
       const v=k/10,u=(k+1)/10
       const pt=(t:number,outer:boolean):V3=>{
          const r=outer?.264+.075*(1-t)**2.4+.069*t**6:.208+.005*sin(t*PI)
          const z=r-.009+(outer?0:.044+.068*(1-t)**2+.055*t**6)
          return [r,.042+.36*t,z]
       }
       const a=pt(v,true),b=pt(v,false),c=pt(u,true),d=pt(u,false)
       const flip=([x,y,z]:V3):V3=>[-x,y,z]
       const copy=([x,y,z]:V3):V3=>[z,y,x]
       const inside=([x,y]:V3):V3=>[x,y,.223]
       g.quad(b,a,c,d,0xffffff,Tex.Granite)
       g.quad(flip(a),flip(b),flip(d),flip(c),0xffffff,Tex.Granite)
       g.quad(inside(b),b,d,inside(d),0xcfcac6,Tex.Granite)
       g.quad(flip(b),flip(inside(b)),flip(inside(d)),flip(d),0xcfcac6,Tex.Granite)
       g.quad(copy(a),a,c,copy(c),0xffffff,Tex.Granite)
    }
    if(!fine)continue
    const point=(t:number,level:number):V3=>{
       const x=.563*(t-.5)
       const y=.394-.021*cos(t*PI*10+PI)-.024*cos(x*13)
       return [x,level===2?.451:y,level===2?.339:level===1?.319:.249]
    }
    for(let j=1;j<=40;j++)for(const k of [0,1]){
       const a=(j-1)/40,b=j/40
       g.quad(point(a,k),point(b,k),point(b,k+1),point(a,k+1),0xffffff,Tex.Granite,1,1,k?.86:.73,k?1:.886)
    }
    g.set(.252*sin(i*PI/2),0,.252*cos(i*PI/2),i*PI/2)
    for(const d of [-1,1]){
       for(const y of [.09,.135,.18,.225])fluting(g,t=>[d*(.046+.166*t),y+.135*t**.89],.008,14,.27)
       for(const y of [.108,.213,.294]){
         fluting(g,t=>{
            const a=PI*(.22+t*2.23),r=.052-.044*t
            return [d*(.044+r*cos(a)),y+r*sin(a)]
         },.009,17,.29)
       }
    }
  }
  g.set()
},9)

const scroll=carving('풍기대 기둥 구름',(g,fine)=>{
  const n=fine?29:12
  fluting(g,t=>{
     const a=(.54-2.45*t)*PI
     return [(.081-.073*t)*cos(a),(.073-.065*t)*sin(a)]
  },.0086,n,.41,.87,Tex.Granite,fine?4:2)
  if(fine){
     fluting(g,t=>[.079-.147*t,-.052-.016*sin(t*PI)+.002*sin(t*PI*3)],.0066,12,.61)
     fluting(g,t=>[-.085+.073*t,.007+.061*t**.6],.0074,8,.63)
  }
},8)

// Join the actual socket and the smaller side opening. The hidden end
// of the drain dies in the dark wall of the vertical bore.
function opening(g:Surface,z:number,back:number,r:number,fine:boolean){
 const n=fine?24:8
 const pt=(i:number,j:number):V3=>{
    const a=PI*2*i/n,x=cos(a),y=sin(a),s=j===0?.095/Math.max(Math.abs(x),Math.abs(y)):r
    return [x*s,drain+y*s,j<2?z:back]
 }
 for(let i=0;i<n;i++)for(let j=0;j<2;j++){
    g.quad(pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1),j?0x595450:0xffffff,Tex.Granite,1,1,1,j?.45:.84)
 }
}
const pillar=carving('풍기대 팔각돌',(g,fine)=>{
   for(let k=0;k<8;k++){
      const a=k*PI/4
      g.set(0,0,0,a)
      const face=(u:number,v:number,d:number,w=.095)=>{
         g.quad([-w,u,d],[w,u,d],[w,v,d],[-w,v,d],0xffffff,Tex.Granite,.201,.78,.94)
      }
      if(k===2){
         face(high,drain-.095,R)
         opening(g,R,bore-.002,.022,fine)
         face(drain+.095,top,R)
      }else face(high,top,R)
      const r=bore*tan(PI/8)
      g.quad([-.095,top,R],[.095,top,R],[r,top,bore],[-r,top,bore],0xffffff,Tex.Granite,.113,.129)
      g.quad([-r,top,bore],[r,top,bore],[r,drain-.04,bore],[-r,drain-.04,bore],0x918a81,Tex.Granite,.107,.317,.839,.27)
      g.tri([-r,drain-.04,bore],[r,drain-.04,bore],[0,drain-.04,0],0x211f1b)
   }
   g.set()
},7)
export function windStone(g:Brush,x:number,z:number,near:boolean){
   g.set(x,0,z)
   g.part(near?table.near:table.far,0,0,0,1,1,.68/.69,chalk)
   g.part(near?pillar.near:pillar.far,0,0,0,1,1,1,chalk)
   if(near)for(let i=0;i<8;i++){
      const a=i*PI/4
      for(let j=0;j<10;j++){
         const y=top-.078-j*.142
         if(i===2&&Math.abs(y-drain)<.069)continue
         g.part(scroll.near,(R+.0008)*sin(a),y,(R+.0008)*cos(a),j%2?-1:1,.97,1,chalk,Tex.White,1,1,a)
      }
   }
   g.set()
}
