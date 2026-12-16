import type {V3} from '../../plan'
import type {Surface} from '../surface'
import {Tex} from '../palette'
import {carving} from './chisel'
import {chase} from './bronze'

const {sin,cos,PI}=Math
const tile=0x494745,lip=0x676665
// The eaves of these very small courses are real half-rounds, distinct
// from the deeply flared bells shown above them in Hyangwonjeon 060.
function collar(g:Surface,n:number,y:number,r:number,fine:boolean){
   const pitch=r*PI*2/n,w=.515*pitch
   g.lathe(0,0,0,[[r*.764,y-.162],[r*.877,y-.099],[r*.848,y+.139],[.047,y+.155]],n,tile)
   const steps=fine?8:4
   for(let i=0;i<n;i++){
      const a=2*PI*(i+.5)/n
      g.set(r*sin(a),y,r*cos(a),a)
      const edge=(t:number,back:boolean):V3=>[w*t,-.126+.104*t*t+(back?.082:0),-r*(back?.33:.016*t*t)]
      let prev=edge(-1,false),heel=edge(-1,true)
      for(let j=1;j<=steps;j++){
         const u=2*j/steps-1
         const q=edge(u,false),k=edge(u,true)
         g.quad(prev,q,k,heel,0x696663)
         g.quad([prev[0],prev[1]-.029,prev[2]],[q[0],q[1]-.029,q[2]],q,prev,lip)
         heel=k;prev=q
      }
      const t=2*PI*i/n
      g.set(r*sin(t),y,r*cos(t),t)
      const center=g.vertex([0,0,.043],[0,0,1],lip,Tex.White,0,0)
      for(let j=0;j<=steps;j++){
         const f=PI*2*j/steps,u=sin(f),v=cos(f),x=w*.52*u
         const k=g.vertex([x,.072*v,.016-.031*v],[u*.45,v*.45,.892],lip,Tex.White,0,0)
         g.vertex([x,.072*v,.015-.031*v],[u,v,0],tile,Tex.White,0,0)
         g.vertex([x,.072*v+.118,-.262],[u,v,0],tile,Tex.White,0,0)
         if(j){
            g.face(center,k,k-3)
            g.face(k-2,k-1,k+2,k+1)
         }
      }
      if(fine){
         chase(g,t=>[w*.431*sin(t*PI*2),.057*cos(t*PI*2),.025-.026*cos(t*PI*2)],.0067,13,lip,4,0,Tex.White)
         for(let j=0;j<6;j++){
            const a=j*PI/3
            chase(g,t=>[w*.355*t*sin(a),.052*t*cos(a),.041-.023*t*cos(a)-.008*t],.007,3,0x58504a,4,.54,Tex.White)
         }
      }
   }
   g.set()
}

// Absolute heights from the measured point at 11.154. The roof joint is
// higher than the bottom of the two courses of small earthenware tiles.
export const greenPot=carving('절병통 향원정 육모',(g,fine)=>{
   const dark=0x414745,patina=0x58766a
   g.lathe(0,0,0,[[.451,-.134],[.614,-.091],[.647,-.052],[.621,.056],[.546,.437],[.526,.513]],12,dark)
   collar(g,18,.128,.694,fine)
   collar(g,18,.324,.644,fine)
   // Hexagonal transverse sections 1120, 679 and 393 mm. Round off
   // each fold with a narrow bevel but keep each face separately legible.
   const bands=[
      [.61,.435],[.646,.453],[.646,.473],[.641,.569],[.621,.713],[.584,.807],
      [.515,.916],[.435,.99],[.348,1.043],[.377,1.06],[.372,1.081],[.35,1.092],
      [.379,1.114],[.372,1.132],[.338,1.143],
      [.373,1.191],[.392,1.263],[.381,1.338],[.346,1.404],[.285,1.462],[.265,1.49],
      [.291,1.51],[.288,1.528],[.265,1.54],[.295,1.557],[.275,1.579],
      [.27,1.632],[.195,1.707],[.144,1.769],[.122,1.862],[.139,1.961],
      [.182,2.041],[.227,2.09],[.001,2.437]
   ]
   for(let i=0;i<6;i++){
      const point=(j:number,t:number):V3=>{
         const [r,y]=bands[j]
         return [(t-.5)*r,y,r*.8660254]
      }
      const turn=i*PI/3
      g.set(0,0,0,turn)
      for(let j=1;j<bands.length;j++){
         const col=j===1||j===9||j===12||j===20||j===23?0x374b44:patina
         g.quad(point(j-1,0),point(j-1,1),point(j,1),point(j,0),col,Tex.Bronze)
      }
      if(fine)for(let j=1;j<bands.length;j++){
         const a=point(j-1,0),b=point(j,0)
         chase(g,t=>[a[0]*(1-t)+b[0]*t,a[1]*(1-t)+b[1]*t,a[2]*(1-t)+b[2]*t],.006,1,0x486557,5,j===bands.length-1?.998:0)
      }
   }
   g.set()
},16)

export const narrowPot=carving('절병통 팔우정',(g,fine)=>{
   const n=fine?16:8
   g.lathe(0,0,0,[[.344,-.117],[.336,.07],[.241,.22],[.194,.274]],n,0x696767)
   collar(g,12,.104,.351,fine)
   g.lathe(0,0,0,[[.29,.192],[.298,.237],[.268,.268],[.169,.284],[.141,.327],
      [.132,.401],[.095,.483],[.07,.624],[.059,.782],[.067,.808],[.044,.837],[.03,.879],[.001,.904]],n,0x465651,Tex.Bronze)
   if(fine)for(let j=0;j<8;j++){
      const a=PI*j/4
      g.set(0,0,0,a)
      chase(g,t=>[0,.25+t*.153,.271-.139*t**.5],.009,6,0x303c36,5,.354)
   }
   g.set()
},12)

export const towerPot=carving('절병통 십자각',(g,fine)=>{
   const n=fine?20:10
   g.lathe(0,0,0,[[.372,-.088],[.411,.031],[.298,.131],[.247,.21],[.187,.247],[.15,.278],
      [.154,.303],[.177,.317],[.211,.36],[.32,.392],[.388,.454],[.377,.535],
      [.353,.572],[.263,.643],[.179,.681],[.119,.72],[.106,.766],[.049,.855],[.076,.884],
      [.049,.904],[.042,1.034],[.002,1.043]],n,0x454547,Tex.Granite)
   for(const y of [.278,.445,.587,.841]) {
      const r=y<.4?.18:y<.5?.388:y<.61?.349:.092
      g.lathe(0,y,0,[[r-.032,-.036],[r+.008,0],[r,.023],[r-.033,.03]],n,0x343639)
   }
   if(fine)for(let j=0;j<8;j++){
      g.set(0,0,0,j*PI/4)
      chase(g,t=>[0,.778+.097*t,.079+.05*sin(PI*t)-.013*t],.011,6,0x57564c,4,0,Tex.Iron)
   }
   g.set()
},11)
