import type {Building,V3} from '../../plan'
import type {Brush} from '../brush'
import {Tex} from '../palette'
import {Stone} from '../sculpt'
import {carving,curl,finishBlock,frame,ridge} from './chisel'

const {sin,cos,abs,PI}=Math
// Iron socket cast like a head looking up, with the rear folded over the
// timber. Its underside, not just its profile, is visible from the ground.
function mask(pearl:boolean){
   return carving(pearl?'토수 여의주':'토수 치켜든 코',(g,fine)=>{
      const s=new Stone([-.179,-.079,-.278],[.358,.474,.553],fine?.0053:.031)
      if(fine)s.reduction=(_x,y,z)=>z<.011||y<.086?2:1
      const b=frame(s)
      // Tapering courses round the socket and a recessed, rounded chin.
      b.oval(0,.144,-.184,.133,.149,.026,.007)
      b.oval(0,.141,-.097,.122,.135,.144,.013)
      b.oval(0,.13,-.014,.111,.118,.119,.018)
      b.oval(0,.112,.093,.089,.093,.093,.016)
      b.oval(0,.188,.044,.109,.091,.108,.016)
      b.oval(0,.153,.128,.085,.057,.085,.013)
      b.pen(.012,[0,.146,.117,.067],[0,.204,.184,.035])
      b.pen(.007,[0,.168,.084,.036],[0,.232,.196,.019])
      // Long tip of tongue curved down over the lower lip.
      const h=frame(s,[0,.175,.14],0,-.333)
      h.oval(0,.018,.071,.102,.022,.081,-.006)
      h.oval(0,.014,.024,.071,.046,.021,.009)
      h.pen(.006,[0,.041,.046,.019],[0,.008,.079,.016],[0,-.038,.076,.011])
      for(const k of [-1,1]){
         h.pen(.006,[k*.038,.052,.063,.021],[k*.067,.055,.03,.021],
              [k*.087,.043,-.016,.012],[k*.099,.036,-.052,.011])
         h.pen(.006,[k*.043,-.016,.048,.017],[k*.068,-.021,.021,.013],
              [k*.088,-.007,-.027,.008])
         b.pen(.009,[k*.054,.234,.113,.042],[k*.086,.246,.048,.024],[k*.097,.255,.03,.012])
         b.oval(k*.096,.216,.101,.037,.032,.044,-.004)
         b.oval(k*.078,.217,.098,.031,.027,.028,.007)
         b.oval(k*.092,.146,.06,.027,.042,.045,.009)
         b.pen(.011,[k*.094,.194,.076,.024],[k*.104,.19,.0,.016],[k*.117,.221,-.105,.016])
         b.pen(.01,[k*.081,.175,.027,.036],[k*.116,.174,-.039,.024],[k*.112,.126,-.069,.012])
         if(fine){
            b.oval(k*.105,.218,.102,.012,.016,.017,.004)
            b.oval(k*.114,.219,.106,.005,.008,.008,-.002)
            for(let j=0;j<4;j++){
               const x=.022+j*.016
               h.oval(k*x,.033,.066-j*.009,.009,.019,.01,.002)
               h.oval(k*x,-.002,.063-j*.008,.008,.013,.009,.002)
            }
            h.pen(.003,[k*.049,.048,.047,.009],[k*.056,.018,.06,.006],[k*.043,.003,.059,.002])
            for(let j=0;j<3;j++)for(let i=0;i<3;i++){
               const x=k*(.018+i*.023),z=.027+j*.031
               b.oval(x,.279-abs(x)*.308-j*.006,z,.008,.011,.009,.002)
            }
         }
      }
      if(pearl)b.oval(0,.28,.159,.041,.039,.041,.005)
      else{
         b.oval(0,.243,.161,.058,.035,.041,.006)
         for(const k of [-1,1])b.oval(k*.03,.261,.192,.012,.014,.015,-.003)
      }
      finishBlock(g,s,fine,g=>{
         for(const k of [-1,1]){
            const side=(y:number,z:number)=>b.side(k,y,z,.161,.155)
            for(let j=0;j<4;j++)ridge(g,s,t=>{
               const a=.053+j*.034
               return side(a+t*.027-.021*sin((t+.293)*PI*1.344),-.164+t*.205)
            },.006,14,.91,.432)
            for(let j=0;j<2;j++)ridge(g,s,t=>side(.073+.139*t,-.141+j*.028-.008*cos(t*11.34)),.005,17,.922,.17)
            ridge(g,s,t=>{
               const [z,y]=curl(t,1.43,-1.196)
               return side(.149+y*.036,.053+z*.038)
            },.0071,19,.98,.26)
            for(const u of [0,.016])ridge(g,s,t=>side(.102+.097*t+u+.009*sin(t*6.28),.032+.173*t),.0074,16,1.164,.27)
            ridge(g,s,t=>side(.216+.037*sin(t*PI),.143-.088*t),.007,14,.91,.148)
            for(let j=0;j<3;j++)ridge(g,s,t=>side(.115+.027*j+.021*sin(PI*t),.147-.09*t),.005,9,.937)
            ridge(g,s,t=>side(.201+.039*sin(PI*t),.118-.161*t),.0067,17)
            for(let j=0;j<4;j++){
               ridge(g,s,t=>b.front(k*(.018*j+.019*sin(t*3.66)+.013),.024+.086*t+.002*j,.281,.276),.0064,15,1.082,.514)
            }
            // Rolled edges, all the way under the socket.
            for(let j=0;j<3;j++)ridge(g,s,t=>{
               const a=(.023+.953*t)*PI
               return s.surface([k*.21*sin(a),.14-.21*cos(a),-.168+.066*j],[k*sin(a),-cos(a),0],.188)
            },.005,22,.836,.01)
         }
      },([x,y,z])=>z<-.014||y<.036?.775:.934+.063*cos(52*x))
   },9)
}
const pearl=mask(true),nose=mask(false)

const collar=carving('토수 뒤 감잡이',(g,fine)=>{
   const c=0x737265
   g.box(0,0,-.087,.214,.251,.207,c,Tex.Iron)
   for(const k of [-1,1]){
      g.box(.107*k,-.089,-.143,.011,.084,.157,c,Tex.Iron)
      if(fine){
         for(const y of [-.089,-.011,.079])for(const z of [-.056,-.141]){
            g.lathe(k*.11,y,z,[[.003,-.008],[.008,0],[.002,.006]],7,0x534a41,Tex.Iron)
         }
      }
   }
},8)
export function tosu(g:Brush,b:Building,a:V3,u:number,v:number,thick:number,scale:number,fine:boolean){
   const top=b.id==='근정전'||b.id==='경회루',socket=top?pearl:nose
   const size=top?1:b.id==='광화문'||b.form==='stacked'?.919:Math.min(1,.655+scale*.189)
   const [w,h,d]=top?[.233,.328,.404]:[.24,.301,.399]
   const ang=.219,r=cos(ang),t=sin(ang),dx=u/Math.SQRT2,dz=v/Math.SQRT2
   const base:V3=[a[0]+dx*.181*size,a[1]-thick*1.399,a[2]+dz*.181*size]
   const axis=(x:number,y:number,z:number):V3=>[dz*x+dx*(z*r-y*t),y*r+z*t,-dx*x+dz*(z*r-y*t)]
   const p=(y:number,z:number):V3=>{
      const q=axis(0,y*size,z*size)
      return [q[0]+base[0],q[1]+base[1],q[2]+base[2]]
   }
   g.stamp(fine?socket.near:socket.far,p(-.46*h,.192),axis(w*size,0,0),axis(0,h*size,0),axis(0,0,d*size),0x696458,Tex.Iron)
   g.stamp(fine?collar.near:collar.far,base,axis(size,0,0),axis(0,size,0),axis(0,0,size),0xffffff)
}
