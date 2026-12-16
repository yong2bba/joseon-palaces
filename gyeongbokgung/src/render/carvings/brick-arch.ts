import type {V3} from '../../plan'
import type {Brush} from '../brush'
import type {Surface} from '../surface'
import {Tex,paint,tint} from '../palette'
import {carving} from './chisel'
import {patternTile} from './pattern-wall'
import {boss,doorRing} from './hardware'
import {fluting} from './stone-bands'
const {sin,cos,PI,sqrt}=Math
type Door='영추문'|'신무문'|'연휘문'
const forms={
   영추문:{w:2.581,d:1.097,r:.533,h:1.337,t:2.285,c:0xa68473},
   신무문:{w:2.091,d:.689,r:.533,h:1.337,t:2.258,c:0xb59d80},
   연휘문:{w:1.74,d:1.074,r:.54,h:1.59,t:2.478,c:0xc87854}
}
const brick=0xaf6040
function arch(g:Surface,id:Door,fine:boolean){
   const {w,d,r,h,t,c}=forms[id],west=id==='영추문',garden=id==='연휘문',half=d/2
   const stone=0xd8cdbb,pier=garden?.33:west?.372:.299,outline=garden?.137:.156
   const n=fine?(garden?35:17):9
   const u=w*.5
   const rim=r+outline+.043
   const tex=garden?Tex.BrickRed:Tex.Brick
   const slab=(x:number,y:number,z:number,a:number,b:number,q:number,ink:number)=>{
      g.box(x,y,z,a,b,q,ink,Tex.Granite,a*.733,b*.701)
   }
   for(const side of [-1,1]){
      slab((r+pier*.5)*side,h/2,0,pier,h,d+.004,stone)
      if(!garden){
         const v=u-r-pier
         slab(side*(u-v*.5),.09,0,v,.18,d,stone)
         g.box(side*(u-v*.5),(h+.18)/2,0,v,h-.18,d,c,tex,v/1.52,.903)
      }
      if(fine&&!garden){
         const u0=r+pier
         for(let j=0;j<19;j++){
            const w=(u-u0),h0=(h-.18)/19
            const q=j%2?w*.334:w*.678
            const a=.18+h0*(j+.5)
            for(const x of [-1,1]){
               slab(side*(u0+q*.5),a,x*(half+.001),q-.005,h0-.005,.015,tint(c,.944+.107*sin(9.23*j)))
               slab(side*(u0+(w+q)*.5),a,x*(half+.001),w-q-.005,h0-.005,.015,tint(c,.927+.114*cos(7.78*j)))
            }
         }
      }
      // A solid backing. Each exposed face receives courses that
      // stop at the rising ring and interlock at the next joint.
      g.box(side*(r+u)/2,(h+t)/2,0,u-r,t-h,d-.005,c,tex,(u-r)*.62,.853)
      if(!fine)continue
      g.set(0,0,0,side<0?PI:0)
      const rows=garden?14:16,q=(t-h)/rows
      for(let j=0;j<rows;j++){
         const edge=sqrt(Math.max(0,rim**2-(j*q)**2))
         for(const sign of [-1,1]){
            const count=Math.round(u/.267),p=u/count
            for(let k=0;k<count+1;k++){
               const x=Math.max(edge,(k-(j%2)*.5)*p),y=Math.min(u,(k+1-(j%2)*.5)*p)
               if(y-x<.012)continue
               const col=tint(c,.912+.11*cos(j*52.71+k*9.11)+.026*sign)
               slab(sign*(x+y)*.5,h+q*(j+.5),half+.001,y-x-.005,q-.005,.021,col)
            }
         }
      }
      g.set()
   }
   for(let i=0;i<n;i++){
      const pt=(j:number,z:number,rad=r):V3=>[-rad*cos(PI*j/n),h+rad*sin(PI*j/n),z]
      g.quad(pt(i,half),pt(i+1,half),pt(i+1,-half),pt(i,-half),tint(c,.86),Tex.Granite)
      for(const s of [-1,1]){
         const z=s*half,A=pt(i,z),B=pt(i+1,z)
         g.quad(A,B,[B[0],t,z],[A[0],t,z],tint(c,.941),Tex.Granite)
         const face=(start:number,end:number,offset:number,color:number)=>{
            const a=i+.021,b=i+.979,v=z+s*offset
            g.quad(pt(a,v,start),pt(b,v,start),pt(b,v,end),pt(a,v,end),color,Tex.Granite,.182,.121)
            g.quad(pt(a,z,start),pt(b,z,start),pt(b,v,start),pt(a,v,start),color,Tex.Granite)
            g.quad(pt(a,v,end),pt(b,v,end),pt(b,z,end),pt(a,z,end),color,Tex.Granite)
         }
         face(r,r+outline,.021,tint(c,1+.139*sin(9.61*i)))
         if(fine)face(r+outline,rim,.018,garden?0xc98452:west?0xac6247:0xba9d7c)
      }
   }
   const band=garden?.179:.121
   for(let j=0;j<4;j++){
      const q=j*.048+(j===1?.036:.024)
      slab(0,t+band*(j+.5)*.25,0,w+q,band*.244,d+q,j%2?c:tint(c,1.114))
   }
   if(fine)for(let k=0;k<4;k++){
      const side=k%2?w:d
      const n=Math.round((k%2?d:w)/.18)
      g.set(0,0,0,k*PI/2)
      for(let i=0;i<n;i++){
         const x=(k%2?d:w)*((i+.5)/n-.5)
         slab(x,t+.026,side*.5+.067,.076,.067,.119,tint(c,.859))
         if(west||garden)slab(x+.058,t+.099,side*.5+.104,.068,.066,.153,tint(c,1.084))
      }
   }
   g.set()
   slab(0,t+band+.026,0,w+.227,.056,d+.229,garden?0xac6449:0xb5a18a)
   if(garden)return
   slab(0,t+band+.064,0,w+.242,.058,d+.24,0xa3907d)
   const cap=t+band+.145
   for(const k of [-1,1]){
      g.quad([-u-.124,cap-.08,k*(half+.121)],[u+.124,cap-.08,k*(half+.121)],
         [u+.124,cap,0],[-u-.124,cap,0],0xbaaf9e,Tex.Granite)
      g.tri([k*(u+.124),cap-.08,half+.121],[k*(u+.124),cap-.08,-half-.121],[k*(u+.124),cap,0],0xb0a28d,Tex.Granite)
   }
   // Arched plank leaves. The door stops just below the brick crown.
   for(let i=0;i<8;i++){
      const l=-r+i*r/4+.002,v=l+r/4-.004
      const top=(x:number)=>h+sqrt(r*r-x*x)
      for(const side of [-1,1]){
         const z=side*.052
         g.quad([l,.087,z],[v,.087,z],[v,top(v),z],[l,top(l),z],tint(paint.rust,1+.054*sin(i*7)),Tex.Wood,.177,2)
      }
      if(fine)for(const y of [.199,.914,1.501])boss(g,(l+v)/2,y,.051,.018,.014,8)
   }
   g.box(0,h*.71,-.017,2*r-.017,1.411*h,.082,0x351f18)
   slab(0,.078,0,2*r,.156,.285,stone)
   if(west&&fine){
      // Turned red bricks form a broken key around the outer corners.
      for(const side of [-1,1]){
         const v=half+.018
         for(let j=0;j<5;j++){
            const x=side*(u-.055-j*.058)
            slab(x,h+.063+(j===1||j===3?.083:0),v,.053,j===1||j===3?.165:.067,.021,brick)
         }
         for(let j=0;j<7;j++){
            const y=h+.05+j*.13
            slab(side*(u-.086),y,v,.05,.125,.021,brick)
            if(j%2===1)slab(side*(u-.169),y,v,.113,.052,.021,brick)
         }
      }
   }
}
const portals={
   영추문:carving('영추문 소문',(g,fine)=>arch(g,'영추문',fine),11),
   신무문:carving('신무문 소문',(g,fine)=>arch(g,'신무문',fine),10),
   연휘문:carving('연휘문 월문',(g,fine)=>arch(g,'연휘문',fine),9)
}

const westKey=carving('영추문 월문 꺾인 띠',(g,fine)=>{
   const f=(x:number,y:number,w:number,h:number)=>{
      g.box(x,y,0,w,h,.018,fine?tint(brick,1+.135*cos(x*138)):brick,Tex.Granite,.092,.07)
   }
   for(let i=0;i<5;i++){
      const x=(i-2)*.424
      f(x-.151,.021,.059,.174);f(x-.045,.075,.145,.052)
      f(x-.048,-.012,.056,.116);f(x+.054,-.049,.142,.055)
      f(x+.156,.011,.056,.171)
      if(fine)f(x+.219,.068,.059,.052)
   }
},8)
const volute=carving('협문 소맷돌 소용돌이',(g,fine)=>{
   fluting(g,t=>{
      const r=.153-.144*t,a=PI*(.33+3.55*t)
      return [r*sin(a),r*cos(a)]
   },.024,fine?49:17,.38)
},9)

function motif(g:Brush,id:number,x:number,y:number,w:number,h:number,z:number,ink:number,fine:boolean){
   g.part(fine?patternTile.near:patternTile.far,x,y,z,w,h,1,ink,Tex.MoonTile,(id%2)*.5,(1-(id>>1))*.5)
}
export function brickPortal(g:Brush,id:Door,side:number,level:number){
   const {w,h,d}=forms[id],fine=level===2,portal=portals[id]
   g.part(fine?portal.near:portal.far,0,0,0,1,1,1,0xffffff)
   const face=d*.5+.031
   if(!level)return
   if(id==='신무문')motif(g,1,0,h+.778,.215,.12,face,0xb69a78,fine)
   if(id==='영추문'){
      for(const k of [-1,1]){
         const flip=k===1&&side===-1
         motif(g,0,k*.939,h+.435,flip?-.324:.324,.329,face,0x9f7763,fine)
      }
      if(side>0)g.part(fine?westKey.near:westKey.far,0,2.142,face-.006,1,1,1,0xffffff)
   }
   if(id==='연휘문'){
      for(const k of [-1,1])motif(g,2,k*.606,h+.569,-k*.307,.224,face,0x8e6957,fine)
      motif(g,3,0,h+.781,.448,.189,face,0x957969,fine)
      // The survey shows an unadorned rear. The two 2014 views
      // from opposite sides both show three portrait tiles.
      for(const k of [-1,0,1])g.part(fine?patternTile.near:patternTile.far,k*.606,h+(k?.569:.781),-face,
         k?k*.307:.448,k?.224:.189,1,k?0x8e6957:0x957969,Tex.MoonTile,k?0:.5,0,PI)
      return
   }
   for(const s of [-1,1])doorRing(g,s*.079,.924,.054,.353,0,fine)
   if(id==='신무문'){
      g.pin(side*1.313,.369,0,.559,.738,d,0xc4b59f,Tex.Brick,.389,.63)
      g.pin(side*1.313,.774,0,.571,.092,d+.076,0xcabea9,Tex.Granite)
      const x=side*(w/2-.114),z=face+.216
      g.pin(x,.146,z,.329,.293,.393,paint.stone,Tex.Granite)
      g.beam([x-.169,.34,z],[x+.169,.34,z],.354,.354,paint.stone,'wood',Tex.Granite)
      g.stamp(fine?volute.near:volute.far,[x+.17*side,.34,z],[0,0,-side],[0,1,0],[side,0,0],0xc7b9a4)
   }
}
