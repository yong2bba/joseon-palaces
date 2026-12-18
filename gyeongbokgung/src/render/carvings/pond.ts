import type {V2,V3} from '../../plan'
import {mix} from '../../measure'
import {Tex} from '../palette'
import {Stone} from '../sculpt'
import {chase} from './bronze'
import {carving,profile,frame,ridge,finishBlock} from './chisel'

const {sin,cos,PI,sqrt,max}=Math
const stone=0xdbcdb8,cut=0xb9aa91,bright=0xede1cb

// Side elevation of the south-east carp. The shallow dome over the
// belly is one continuous surface, underneath the seven rows of scales.
export const carp=carving('부용지 잉어 비늘과 지느러미',(g,fine)=>{
   const n=fine?38:18,m=fine?14:7
   const stations=profile([[0,-.031,.002,.001],[.023,-.008,.038,.018],[.061,.004,.048,.025],
      [.112,-.004,.052,.027],[.168,-.001,.049,.024],[.208,.008,.035,.019],[.245,.026,.02,.013],[.268,.021,.008,.003]])
   // Normalised ordinate -1..1. The weight at each scale takes
   // account of both the arch of the body and its longitudinal taper.
   const at=(u:number,t:number):V3=>{
      const [y,h,z]=stations(u)
      return [u-.165,y+h*t,z*sqrt(max(0,1-t*t))]
   }
   for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const u=i*.268/n,v=(i+1)*.268/n,a=j*2/m-1,b=a+2/m
      g.quad(at(u,a),at(v,a),at(v,b),at(u,b),stone,Tex.Granite,.006,.007)
   }
   const ray=(f:(t:number)=>V3,r:number,c=bright,s=9,k=.117)=>chase(g,f,r,fine?s:4,c,fine?5:3,k,Tex.Granite)
   const fin=(root:V2,edges:V2[],height:number)=>{
      for(let j=0;j<edges.length;j++){
         const a=edges[j],b=edges[(j+1)%edges.length]
         g.tri([root[0],root[1],height],[...a,.001],[...b,.001],cut,Tex.Granite,.025,.026)
         ray(t=>[mix(root[0],a[0],t),mix(root[1],a[1],t),height*(1-t)],j%2?.0018:.0024,stone,2,.7)
      }
   }
   fin([.077,.029],[[.079,.036],[.089,.066],[.103,.094],[.119,.072],[.128,.046],[.141,.029],[.156,.022],[.165,.007],[.123,.008],[.093,-.001]],.019)
   fin([-.041,.034],[[-.101,.039],[-.067,.051],[-.022,.059],[.001,.072],[.009,.05],[.017,.047],[.045,.058],[.05,.034]],.016)
   fin([-.054,-.044],[[-.104,-.038],[-.067,-.069],[-.047,-.083],[-.026,-.094],[-.017,-.084],[-.007,-.089],[-.008,-.073],[-.023,-.051]],.016)
   fin([.037,-.024],[[.009,-.046],[.056,-.04],[.084,-.024],[.091,-.004]],.01)
   for(let i=0;i<9;i++)for(let j=-3;j<=3;j++){
      const start=.057+.021*i+(j%2?.008:0),h=j*.26
      ray(t=>at(start+.009*sin(PI*t),h+.196*cos(PI*t)),.00174,0xc5b69a,7)
   }
   const eye=at(.039,.539)
   ray(t=>[eye[0]+.007*cos(2*PI*t),eye[1]+.007*sin(2*PI*t),eye[2]+.001],.00185,bright,16)
   ray(t=>[eye[0]-.003+.006*t,eye[1],eye[2]+.001],.004,cut,3)
   ray(t=>at(.048+.011*sin(PI*t),.91-1.814*t),.0029,stone,15)
   ray(t=>at(.002+.039*t,-.314+.093*cos(PI*t)),.00193,0x9d8a75)
   for(let k=0;k<4;k++)ray(t=>at(.098+.032*t,-.566+.116*k+.261*t),.0037,k%2?bright:stone)
   g.unitBlock()
},6)

// Western inlet. The granite animal is a waterspout. A channel runs
// longitudinally through the open mouth above a flat projecting lip.
export const outlet=carving('부용지 서쪽 이무기 입수구',(g,fine)=>{
   const s=new Stone([-.39,-.133,-.532],[.78,1.289,1.411],fine?.013:.05)
   if(fine)s.reduction=(_,y,z)=>y>.619&&z>.163?1:z>-.067?2:3
   const h=frame(s)
   h.oval(0,.361,-.262,.269,.64,.235,.032)
   h.oval(0,.796,-.012,.303,.294,.353,.039)
   h.oval(0,.769,.282,.248,.21,.398,.064,0,-.186)
   h.oval(0,.833,.564,.266,.151,.201,.052)
   h.oval(0,.956,.488,.156,.097,.132,.036)
   h.oval(0,.309,.206,.252,.097,.483,.054,0,-.008)
   h.oval(0,.326,.515,.241,.066,.171,.024)
   h.oval(0,.5,.397,.195,.147,.582,-.014,0,-.103)
   for(const a of [-1,1]){
      h.pen(.022,[a*.189,.362,-.073,.075],[a*.196,.383,.347,.046],[a*.181,.374,.608,.025])
      h.pen(.01,[a*.225,.632,.043,.058],[a*.208,.736,.392,.041],[a*.197,.708,.69,.019])
      h.pen(.03,[a*.26,.825,-.19,.051],[a*.268,.879,.105,.045],[a*.209,.89,.335,.033])
      h.oval(a*.223,.911,.182,.065,.052,.108,-.014)
      h.oval(a*.232,.916,.188,.049,.044,.064,.018)
      h.oval(a*.146,.913,.619,.096,.069,.108,.024)
      h.oval(a*.165,.962,.659,.064,.043,.061,-.009)
      for(let j=0;j<3;j++)h.pen(.009,[a*.172,.835-.046*j,.519,.033],[a*.228,.881-.053*j,.676,.031],[a*.177,.852-.052*j,.732,.024])
   }
   finishBlock(g,s,fine,g=>{
      for(const a of [-1,1]){
         for(let j=0;j<5;j++)ridge(g,s,t=>h.side(a,.44+.067*j+.089*t,-.371+.542*t,.47,.352),.012,14)
         for(let j=0;j<3;j++)ridge(g,s,t=>h.side(a,.835-.062*j+.018*sin(7*t),.014+.435*t,.457,.348),.015,12)
         for(let j=0;j<2;j++)ridge(g,s,t=>h.side(a,.916+.116*t-.027*j,.294-.412*t,.496,.357),.014,10)
         ridge(g,s,t=>h.side(a,.747+.086*sin(PI*t*1.8),-.063+.103*cos(PI*t*1.8),.45,.34),.017,17)
         for(let j=0;j<3;j++){
            const z=.064+.211*j,y=.72+.036*j
            ridge(g,s,t=>h.side(a,y+.044*sin(PI*t*2.5)*(1-t),z+.079*cos(PI*t*2.5)*(1-t),.541,.45),.021,19,.94,.45)
         }
         ridge(g,s,t=>h.side(a,.913+.053*sin(PI*t*2),.19+.074*cos(PI*t*2),.457,.349),.016,23,.89,0)
         ridge(g,s,t=>h.side(a,.917+.015*sin(PI*t*2),.175+.017*cos(PI*t*2),.457,.349),.012,12,.91,0,0x514b42)
      }
   },([,y,z])=>y>.327&&y<.669&&z>0?.736:.966)
},7)

// Five round petals enclosed in two ascending acanthus sprays.
export const inletBloom=carving('부용지 석누조 위 꽃과 넝쿨',(g,fine)=>{
   const line=(f:(t:number)=>V2,r:number,n:number,taper=0)=>{
      chase(g,t=>[...f(t),.005],r,fine?n:Math.ceil(n*.55),stone,fine?5:3,taper,Tex.Granite)
   }
   for(let k=0;k<5;k++){
      const a=.4*PI*k,b=a+PI*.5
      const f=(t:number):V2=>{
         const r=.054+.033*cos(t*PI*1.406-.703*PI),u=.037*sin(t*PI*1.406-.703*PI)
         return [r*sin(a)+u*sin(b),r*cos(a)+u*cos(b)]
      }
      line(f,.006,17)
      for(let j=1;j<=7;j++)g.tri([0,0,.01],[...f((j-1)/7),.01],[...f(j/7),.01],cut,Tex.Granite,.04,.035)
   }
   line(t=>[.013*cos(2*PI*t),.013*sin(2*PI*t)],.007,12)
   for(const a of [-1,1]){
      line(t=>[a*.137*sin(t*PI),-.155*cos(t*PI)],.008,27)
      for(let j=0;j<6;j++){
         const v=(j+.5)*PI/6,x=.137*sin(v),z=-.155*cos(v)
         line(t=>{
            const r=.039*(1-t*.794),q=v+2*PI*t*1.22
            return [a*(x+.019*cos(v)-r*cos(q)),z+.018*sin(v)-r*sin(q)]
         },.007,16,.316)
      }
   }
   g.unitBlock()
},8)
