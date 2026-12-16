import {Stone,stampStone} from '../sculpt'
import {carving,curl,frame,ridge} from './chisel'
import {chase} from './bronze'

const {abs,cos,sin,hypot,PI}=Math
// Jibokjae. Two bends in the neck and the strip of fins are free of
// the roof. Orient the nose towards the tiles at the centre of the ridge.
const turns=[
   [.015,.094,-.221,.093,-.322,.181,-.262,.307,.108,.09],
   [-.262,.307,-.183,.487,-.104,.535,.096,.513,.09,.082],
   [.096,.513,.276,.491,.348,.72,.161,.691,.082,.059],
   [.161,.691,.057,.673,-.005,.665,-.024,.726,.059,.057]
]
function point(station:number){
   const i=Math.floor(station)
   const [a,b,c,d,e,f,g,h,r,q]=turns[Math.min(3,i)]
   const t=station-Math.min(3,i),p=1-t
   const u=3*p*t
   const z=a*p**3+c*p*u+e*t*u+g*t**3
   const y=b*p**3+d*p*u+f*t*u+h*t**3
   const dx=(c-a)*p*p+2*p*t*(e-c)+(g-e)*t*t
   const dy=(d-b)*p*p+2*p*t*(f-d)+(h-f)*t*t
   const len=hypot(dx,dy)
   return {z,y,nz:-dy/len,ny:dx/len,r:r*p+q*t}
}
export const ridgeDragon=carving('집옥재 용마루 녹청룡',(g,fine)=>{
   const s=new Stone([-.231,-.071,-.462],[.462,.971,.951],fine?.0082:.026)
   if(fine)s.reduction=(x,y)=>abs(x)<.056&&y<.424?2:1
   const h=frame(s)
   const n=fine?48:16
   for(let i=1;i<=n;i++){
      const a=point((i-1)*4/n),b=point(i*4/n)
      h.pen(.011,[0,a.y,a.z,a.r],[0,b.y,b.z,b.r])
   }
   // Horned and bearded face, open mouth and underslung chin.
   h.oval(0,.268,-.027,.139,.151,.136,.033)
   h.oval(0,.305,.071,.127,.095,.133,.013,0,-.216)
   h.oval(0,.311,.201,.103,.067,.133,.025,0,-.342)
   h.oval(0,.343,.294,.099,.057,.064,.018)
   h.oval(0,.067,.064,.121,.092,.168,.019)
   h.oval(0,.121,.181,.117,.073,.068,.026,0,.282)
   h.oval(0,.208,.167,.198,.059,.12,-.006,0,.007)
   for(const k of [-1,1]){
      h.oval(k*.105,.341,.091,.036,.04,.045,-.003)
      h.oval(k*.117,.341,.091,.03,.031,.031,.004)
      h.oval(k*.143,.351,.096,.011,.011,.011,.001)
      h.oval(k*.099,.328,.273,.023,.012,.019,-.003)
      h.oval(k*.119,.262,-.042,.038,.097,.082,.017)
      h.pen(.01,[k*.073,.356,.174,.024],[k*.089,.393,.127,.032],[k*.114,.382,.038,.018])
      h.pen(.014,[k*.078,.355,-.003,.036],[k*.103,.409,-.056,.025],[k*.153,.575,-.024,.016])
      h.pen(.01,[k*.109,.435,-.037,.024],[k*.158,.537,.024,.016],[k*.16,.579,.061,.007])
      h.pen(.015,[k*.089,.206,-.088,.044],[k*.115,.122,.024,.026],[k*.087,.104,.201,.012])
      for(let j=0;j<3;j++){
         const z=.098+.059*j
         h.pen(.009,[k*.06,.129,z,.021],[k*.058,.193-.008*j,z+.013,.006])
         h.pen(.007,[k*.068,.29,z,.02],[k*.073,.232+.011*j,z-.007,.008])
      }
   }
   // Back fins follow the outside edge of the upper bend.
   for(let i=0;i<12;i++){
      const a=point(1.96+.097*i)
      const x=a.z-a.nz*a.r,y=a.y-a.ny*a.r
      h.pen(.008,[0,y+.015*a.ny,x+.015*a.nz,.024],
         [0,y-.022*a.ny-.015*a.nz,x-.022*a.nz+.015*a.ny,.019],
         [0,y-.029*a.ny-.039*a.nz,x-.029*a.nz+.039*a.ny,.007])
   }
   for(let j=0;j<6;j++){
      const a=(j*.179-.257)*PI,u=cos(a),v=sin(a),len=.184+.031*cos(1.364*j)
      h.pen(.012,[0,.707,-.026,.021],[0,.707+v*.073,-.026-u*.073,.017],
            [0,.707+v*.119+.019*u,-.026-u*.119+.019*v,fine?.014:.021],
            [0,.707+v*len,-.026-u*len,fine?.004:.012])
   }
   s.plane(0)
   stampStone(g,s.mesh(([x,y,z])=>y<.278&&y>.094&&z>.039?.715:1),1,([x,y,z])=>{
      if(abs(x)>.124&&hypot(y-.341,z-.091)<.035)return abs(x)>.15?0xb5ece1:0xb38a62
      if(y<.128||abs(x)>.094&&z<.044&&y<.294)return 0x5b5748
      return y>.389||z>.172?0x6c9584:0x577368
   })
   for(const k of [-1,1]){
      // Two slim wire whiskers. Only the near view resolves the coil.
      chase(g,t=>[k*(.075+.044*t),.296+.054*sin(PI*t)-.031*t*t,.166+.238*t],
         .0054,fine?16:5,0x9aab90,5,.278)
      if(!fine)continue
      chase(g,t=>[k*.119,.292-.03*(1-.68*t)*cos(8*t),.404+.034*(1-.68*t)*sin(8*t)],
         .0037,19,0x9aab90,5,.426)
      const side=(y:number,z:number)=>h.side(k,y,z,.224,.228)
      const green=0x6e978a
      for(let i=0;i<44;i++){
         const f=i%2?.263:.208
         for(let j=0;j<(i%2?3:4);j++){
            ridge(g,s,t=>{
               const a=point(.429+i*.079-.056*sin(PI*t))
               const u=(j-(i%2?1:1.5)+t-.5)*2*f*a.r
               return side(a.y+u*a.ny,a.z+u*a.nz)
            },.0059,6,.714,.187,green)
         }
      }
      for(let j=0;j<3;j++){
         ridge(g,s,t=>side(.317+j*.017+.032*sin(t*PI),.314-.139*t),.007,19,1,.113,green)
         ridge(g,s,t=>side(.095-.046*sin(PI*t)-.016*j,.225-.16*t),.009,17,.911,.346,0x7b755d)
         ridge(g,s,t=>side(.333+.061*t+.017*j,.025-.079*t),.009,13,.957,.621,green)
      }
      for(const [y,z,r] of [[.335,.091,.042],[.274,-.044,.07],[.081,.01,.039],[.065,-.068,.031]]){
         ridge(g,s,t=>{
            const [u,v]=curl(t,-1.87,1.493)
            return side(y+r*v,z+u*r)
         },.008,23,.864,.082,0x758b77)
      }
      ridge(g,s,t=>side(.345+.031*cos(t*6.282),.089+.033*sin(t*6.282)),.007,19,.83,.18,0x4c473d)
   }
   g.unitBlock()
},13)
