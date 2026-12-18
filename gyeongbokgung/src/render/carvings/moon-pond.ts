import type {V2,V3} from '../../plan'
import type {Surface} from '../surface'
import {Tex} from '../palette'
import {chase} from './bronze'
import {carving} from './chisel'
import {squareTurn} from './stone-bands'
const {PI,cos,sin,sqrt}=Math,tau=2*PI
const bone=0xe7dcce,mid=0xd5cab7,low=0xb3a38e

function cord(g:Surface,line:(t:number)=>V3,r:number,n=14,c=bone,end=.08){
   chase(g,line,r,n,c,4,end,Tex.Granite)
}
function leaf(g:Surface,x:number,y:number,z:number,w:number,l:number,a:number,h:number,split=false){
   const tip=(s:number,t:number):V3=>{
      const v=t*(l-(split?.092:.022)*l*cos(s*tau*1.75)*t**4)
      const u=w*s*(.046+sin(PI*t)**.454)*(.77+.32*t),d=h*(1-s*s)*sin(t*PI)-.0032*(s**4+cos(t*PI)**8)
      return [x+v*sin(a)+u*cos(a),y+v*cos(a)-u*sin(a),z+d]
   }
   for(let i=0;i<7;i++)for(let j=-2;j<2;j++){
      const u=j/2,v=u+.5,q=i/7,t=(i+1)/7
      g.quad(tip(u,q),tip(v,q),tip(v,t),tip(u,t),j<0?bone:mid,Tex.Granite,.027,.024,.807,.991)
   }
   if(split)cord(g,t=>tip(0,.924*t),w*.106,7,0xded0ba)
}
function rim(g:Surface,w:number,y:number,z:number,h:number){
   for(const s of [-1,1]){
      g.box(0,y+s*h*.5,z,w+.004,.011,.01,mid,Tex.Granite)
      g.box(.5*s*w,y,z,.013,h,.009,mid,Tex.Granite)
   }
}

// Panels 978, 1184. Follow the upright centre and the fan of notched
// petals in front of four leaves. The lower loops actually change places
// above and below one another where they meet.
export const peonyFoot=carving('존덕정 괴석받침 모란과 사슬',(g,fine)=>{
   const k=1/cos(PI/8)
   g.set(0,0,0,-PI/8)
   g.lathe(0,0,0,[[.271,0],[.279,.026],[.278,.069],[.237,.082],[.231,.103],[.244,.115],
      [.246,.245],[.268,.26],[.271,.282],[.315,.31],[.318,.33],[.318,.545],[.334,.564],
      [.335,.601],[.328,.626],[.266,.63],[.246,.613],[.219,.514],[.008,.514]].map(([r,y])=>[r*k,y]),8,mid,Tex.Granite)
   for(let i=0;i<8;i++){
      const a=i*PI/4
      g.set(0,0,0,a)
      rim(g,.231,.437,.318,.184)
      if(!fine)continue
      for(const d of [-1,1]){
         leaf(g,d*.041,.476,.319,.014,.059,d*.951,.009,true)
         leaf(g,d*.048,.422,.319,.016,.061,d*2.116,.011,true)
         for(let j=0;j<3;j++){
            leaf(g,0,.412,.319,.03,.1-j*.015,d*(.297+.456*j),.018,true)
         }
         leaf(g,0,.397,.321,.016,.059,d*1.94,.017,true)
         cord(g,t=>{
            const b=t*tau,r=.0024*sin(b*2.713)
            return [d*(.022+.042*cos(b)),.177+.027*sin(b),.248+r]
         },.0063,20)
         cord(g,t=>[d*(.086-.172*t),.217-.081*t,.246+.006*cos(t*PI*4+d)],.0055,10)
      }
      leaf(g,0,.391,.328,.028,.069,0,.013,true)
      leaf(g,0,.352,.322,.016,.041,0,.012)
      for(let j=-2;j<=2;j++)leaf(g,j*.052,.611,.334,.021,.03,PI,.008)
      rim(g,.176,.179,.245,.099)
   }
   g.set()
},8)

// Upper lotus tendrils, lower cloud panel, as on the two details of the
// stone identified as a dial support by Korea Culture Information Service.
export const gardenDial=carving('존덕정 일영대 연덩굴과 구름',(g,fine)=>{
   squareTurn(g,[[.326,-.042],[.335,.021],[.326,.089],[.201,.128],[.174,.183],[.17,.612],
      [.197,.643],[.223,.659],[.233,.69,.014],[.233,.899,.014],[.27,.909],[.307,.955],[.307,1.157],
      [.283,1.189]],.041)
   for(let j=0;j<4;j++){
      g.set(0,0,0,j*PI/2)
      rim(g,.414,1.052,.307,.144)
      rim(g,.321,.791,.233,.162)
      if(!fine)continue
      for(const s of [-1,1]){
         // Alternating broad and pointed leaves on the ends of a vine.
         for(const d of [-1,1])leaf(g,s*.139,1.045,.307,.026,.056,s*(.825+d*.764),.013,true)
         cord(g,t=>[s*(.155-.091*t),1.046-.049*sin(t*PI),.309],.01,14)
         cord(g,t=>{
            const a=PI*(1.967*t-.954),r=.067-.05*t
            return [s*(.068+r*cos(a)),1.046+.75*r*sin(a),.31]
         },.013,17)
         for(const d of [-1,1])cord(g,t=>{
            const a=PI*(1.964*t+.814),r=.045-.034*t
            return [s*(.042+r*cos(a)),.789+d*(.024+.699*r*sin(a)),.234]
         },.0074,18)
         for(const d of [-1,1])cord(g,t=>{
            const a=PI*(2.13*t-.362),r=.038-.029*t
            return [s*(.104+r*cos(a)),.789+d*(.037+.823*r*sin(a)),.233]
         },.0076,17)
         for(let j=0;j<4;j++){
            cord(g,t=>{
               const a=2*PI*(t-.119),r=.023-.014*t
               return [s*(.193+r*cos(a)),.717+j*.047+r*sin(a),.233]
            },.0057,13)
            cord(g,t=>[s*(j*.059+.053*t),.937+.017*sin(5.719*t),.294-.014*t],.0084,11)
         }
         cord(g,t=>[s*(.026+.073*sin(t*PI)),.237+.354*t,.17],.01,12)
      }
   }
   g.set()
},8)

// The bridge's horizontal rails are supported by open lotus cups.
export const railCup=carving('존덕정 홍예교 하엽',(g,fine)=>{
   g.lathe(0,0,0,[[.074,0],[.089,.016],[.119,.046],[.158,.096],[.18,.149],[.181,.164]],fine?14:8,mid,Tex.Granite,.54)
   if(fine)for(const s of [0,PI]){
      g.set(0,0,0,s)
      for(const k of [-1,1]){
         leaf(g,0,.024,.065,.023,.058,k*.504,.026)
         cord(g,t=>[k*(.008+.121*t),.054+.071*t*t,.074-.016*t*t],.012,10)
         cord(g,t=>[k*(.047+.08*t),.02+.101*t,.066-.023*t*t],.0094,10)
         cord(g,t=>[k*(-.036+.091*t),.092+.043*t,.085],.0077,5)
      }
   }
   g.set()
},11)

// NRICH 1182. The lateral face curls down into a rounded lip. A channel
// between two carved cheeks opens onto the stream at local +Z.
export const cloudSpout=carving('존덕정 석누조 구름',(g,fine)=>{
   const sill:V2[]=[[-.215,.284],[-.013,.284],[.061,.278],[.121,.248],[.171,.207],
     [.207,.155],[.215,.094],[.196,.039],[.162,.004],[.126,0],[.08,.017],[.041,.036],
     [-.045,.049],[-.215,.049]]
   for(const s of [-1,1]){
      for(let j=0;j<sill.length;j++){
         const xyz=(i:number,d:number):V3=>[d*s,sill[i][1],sill[i][0]]
         const k=(j+1)%sill.length
         g.quad(xyz(j,.079),xyz(k,.079),xyz(k,.158),xyz(j,.158),mid,Tex.Granite,.166,.07)
         for(const x of [.079,.158])g.tri(xyz(j,x),xyz(k,x),[s*x,.131,0],x<.1?low:mid,Tex.Granite,.262,.171)
         if(j<6)g.quad(xyz(j,.079),xyz(k,.079),xyz(k,.073),xyz(j,.073),bone,Tex.Granite)
      }
      if(fine)for(const [z,y,r] of [[-.156,.106,.049],[-.048,.121,.056],[.069,.16,.04],[.137,.092,.048],[-.041,.202,.05],[-.151,.207,.054]])
         cord(g,t=>{
            const a=(t*2.334-.604)*PI,h=r*(1-t*.721)
            return [.159*s,y+h*sin(a),z+h*cos(a)]
         },.009,18,bone,.379)
   }
   g.box(0,.109,-.037,.161,.115,.356,low,Tex.Granite)
   for(let i=0;i<5;i++){
      const pt=(x:number,k:number):V3=>[x,.164-.069*(k/5)**2,.121+.078*k/5]
      g.quad(pt(-.081,i),pt(.081,i),pt(.081,i+1),pt(-.081,i+1),mid,Tex.Granite)
   }
},9)
