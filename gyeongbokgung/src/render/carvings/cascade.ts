import type {V3} from '../../plan'
import {cross,sub,unit,type Surface} from '../surface'
import {clamp,mix,smoothstep,tau} from '../../measure'
import {Tex,tint} from '../palette'
import {carving} from './chisel'

const {abs,cos,sin,exp,min,max,sqrt}=Math
const granite=0xb6ac9b,wet=0x887963,moss=0x737344,water=0x766e54
const crack=(a:number,b:number)=>.039*sin(7.3*a+1.48*b)*sin(6.1*b-1.03*a)+.009*sin(31*a+17*b)
const patches=(x:number,y:number)=>.5+.25*sin(4*x-7*y)+.15*cos(13*y-7*x)+.11*sin(30*y+33*x)+.13*cos(43*x-16*y)

// Sections along the groove. Coordinates relative to the centre of
// the rock (east, south, local half-width), with a broad shallow pool
// below the writing, a U bend in front of the sill and a narrow outlet.
const cut:V3[]=[
   [-3.68,-1.25,.325],[-2.145,-1.04,.288],[-1.146,-.845,.299],
   [.072,-.827,.518],[1.146,-.789,.507],[1.54,-.552,.395],[1.517,-.212,.252],
   [1.054,-.105,.198],[.446,-.132,.162],[-.326,-.237,.194],[-1.19,-.325,.219],
   [-1.687,-.182,.175],[-1.958,.166,.182],[-2.035,.571,.21],[-1.882,1.024,.177],
   [-1.456,1.317,.184],[-.937,1.472,.212],[-.371,1.466,.223],[.312,1.413,.19],
   [.681,1.603,.174],[.698,1.812,.175],[.548,1.948,.145],[.219,2.013,.133],
   [.077,2.186,.103],[.079,2.573,.091],
]
function groove(x:number,z:number){
   let d=4
   for(let i=1;i<cut.length;i++){
      const [a,b,w]=cut[i-1],[c,e,r]=cut[i],u=c-a,v=e-b
      const t=clamp(((x-a)*u+(z-b)*v)/(u*u+v*v))
      d=min(d,sqrt((x-a-t*u)**2+(z-b-t*v)**2)-mix(w,r,t))
   }
   return d
}
const surface=(z:number)=>.277-.0225*z
const lip=2.36
function flat(g:Surface,fine:boolean){
   const n=fine?100:40,m=fine?66:26
   const points:V3[][]=[]
   for(let i=0;i<=n;i++){
      const x=6.89*(i/n-.5),row:V3[]=[]
      for(let j=0;j<=m;j++){
         const z=mix(-lip,lip,j/m),r=groove(x,z)
         const dx=x+.105*smoothstep(2.35,3.45,abs(x))*sin(14*x+13*z)
         const e=smoothstep(.44,1.26,abs(x)),v=z+.102*e*(z/lip)**5*sin(x*17)
         const rugged=.045+.088*r+.073*(abs(x)/3.445)**2+.049*cos(x+z*6.341)
         const h=surface(z)-.093+smoothstep(-.068,.081,r)*(.154+smoothstep(.033,.27,r)*(rugged+crack(dx,v)))
         row.push([dx,h,v])
      }
      points.push(row)
   }
   const inner=(i:number,j:number)=>points[clamp(i,0,n)][clamp(j,0,m)]
   for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
      const p=inner(i,j),[x,h,z]=p
      const normal=unit(cross(sub(inner(i,j+1),inner(i,j-1)),sub(inner(i+1,j),inner(i-1,j))))
      const k=g.vertex(p,normal,h<surface(z)+.047?wet:abs(x)>2.241&&patches(x,z)>.673?moss:granite,
         Tex.Granite,x*.38,z*.38,.971+.069*sin(x*3.012+z*6.133))
      if(i&&j)g.face(k-m-2,k-m-1,k,k-1)
   }
   const side=(a:V3,b:V3,front=false)=>{
      const [x,y,z]=a,[u,t,v]=b,k=front&&abs(x)<1.255?-1.519:-.74
      const ca:V3=[x,y,z],cb:V3=[u,t,v],da:V3=[x,k,z],db:V3=[u,k,v]
      g.quad(da,db,cb,ca,abs(x)<.244?0x7c7162:tint(granite,.931+.064*cos(x*6.277)),Tex.Granite,(abs(u-x)+abs(v-z))*.61,1,.485,.969)
   }
   for(let i=1;i<=n;i++){
      side(inner(i-1,m),inner(i,m),true)
      side(inner(i,0),inner(i-1,0))
   }
   for(let j=1;j<=m;j++){
      side(inner(0,j-1),inner(0,j))
      side(inner(n,j),inner(n,j-1))
   }
   // The water is clipped by the actual edges of the carved channel.
   // Keep a full margin beneath the surface even at the coarsest LOD.
   g.quad([-3.432,surface(lip),lip],[3.432,surface(lip),lip],[3.432,surface(-2.05),-2.05],[-3.432,surface(-2.05),-2.05],water,Tex.Basin)
}

// A long transverse fault separates Injo's large horizontal inscription
// from Sukjong's four columns. Both are cut directly into the same sloping
// face. The relief layer is confined to its centre to retain the fine strokes.
function inscription(g:Surface,fine:boolean){
   function front(x:number,v:number):V3{
      const t=abs(x)/1.43,e=t**2
      const y=.294+(.997-.388*e**1.2)*v*2.437
      const fault=v-.406+.017*cos(2.91*x)
      const streaks=exp(-((x+.529)**2)/.0014)+exp(-((x-.866)**2)/.0025)
      const z=-.737-.498*v-.186*v**8-.5*e**2-.047*exp(-(fault**2)/.00037)
         -.032*streaks+(.227+.769*e)*crack(x,y)
      return [x+.374,y,z]
   }
   const tile=(l:number,r:number,b:number,t:number,n:number,m:number,ink=false)=>{
      for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
         const u=i/n,v=j/m,x=mix(l,r,u),y=mix(b,t,v)
         const normal=unit(cross(sub(front(x+.01,y),front(x-.01,y)),sub(front(x,y+.004),front(x,y-.004))))
         const q=front(x,y),f=patches(x,q[1]),cut=abs(y-.406+.017*cos(2.91*x))<.012
         const grey=abs(x)>.964&&y<.361?0xd9cbb3:0xad998d
         const cover=smoothstep(.618,1.043,f)*smoothstep(.337,.819,abs(x)+abs(y-.51))
         const stone=tint(grey,1.022+.088*cos(17*x+y)+.059*sin(7*x)+.131*(f-.48))
         const col=[16,8,0].reduce((c,p)=>c+(Math.round(mix(stone>>p&255,moss>>p&255,cover))<<p),0)
         const k=g.vertex(q,normal,col,ink?Tex.Life2:Tex.Granite,ink?u:x*.422,ink?v:q[1]*.42,cut?.837:1)
         if(i&&j)g.face(k-m-2,k-1,k,k-m-1)
      }
   }
   const side=fine?18:6,m=fine?92:20,n=fine?82:17,k=fine?11:4
   for(const [l,r,d] of [[-1.43,-.564,side],[-.564,.564,n],[.564,1.43,side]]){
      tile(l,r,.091,.723,d,m,l===-.564)
      tile(l,r,-.042,.091,d,k)
      tile(l,r,.723,1,d,k)
      // Close the crown into the natural back of the rock.
      for(let j=0;j<d;j++){
         const x=mix(l,r,j/d),u=mix(l,r,(j+1)/d)
         const back=(q:number,v:number):V3=>{
            const [a,h,z]=front(q,1)
            return [a,h-v*v*(h-.057),mix(z,-2.405,sin(v*tau*.25))]
         }
         for(let j=0,N=fine?8:4;j<N;j++){
            const a=j/N,b=(j+1)/N
            g.quad(back(x,a),back(u,a),back(u,b),back(x,b),patches(u,b)>.612?moss:0x9c9383,Tex.Granite,.115,.198)
         }
      }
   }
   for(const s of [-1,1]){
      const root:V3=[.374+s*1.279,.432,-2.25]
      for(let i=0;i<m;i++)g.tri(front(s*1.43,i/m),front(s*1.43,(i+1)/m),root,granite,Tex.Granite)
      const [x,y]=front(1.43*s,1)
      g.quad(front(s*1.43,1),[x,y-.161,-2.41],[x,-.09,-2.407],root,moss,Tex.Granite)
      g.tri(root,front(1.43*s,0),[x,.137,-2.43],granite,Tex.Granite)
   }
}

// Low sloping shoulders. A second row of irregular boulders hides the
// masonry cheeks of the trench. Green patches collect in the low joints.
function shoulder(g:Surface,fine:boolean,x:number,y:number,z:number,w:number,h:number,d:number,green=false){
   const n=fine?15:8
   const at=(i:number,j:number):V3=>{
      const a=i*tau/n,t=1-(1-j/5)**1.525,q=(1-t**3)**.375
      const r=q*(1+.072*sin(a*5.074+z+j))
      return [x+w*(cos(a)*r+.115*t),y+h*(t-.082*q*cos(a*3+x)),z+d*(sin(a)*r-.063*t)]
   }
   for(let i=0;i<n;i++)for(let j=0;j<5;j++){
      const a=at(i,j),b=at((i+1)%n,j),c=at((i+1)%n,j+1),l=at(i,j+1)
      const col=patches(a[0],a[1])>(green?.395:.727)?moss:tint(granite,.873+.093*cos(j*2.465+i))
      if(j===4)g.tri(a,c,b,col,Tex.Granite,.31,.277)
      else g.quad(a,l,c,b,col,Tex.Granite,.261,.227,.813,.982)
   }
}

export const cascade=carving('옥류천 소요암 어필과 유상곡수',(g,fine)=>{
   flat(g,fine)
   inscription(g,fine)
   shoulder(g,fine,-1.779,.095,-1.767,1.373,1.327,.775)
   shoulder(g,fine,-2.717,.187,-1.586,.756,.957,.647,true)
   shoulder(g,fine,1.967,.091,-1.581,.916,1.51,.868)
   shoulder(g,fine,2.743,-.033,-1.62,.718,1.213,.927)
   for(const k of [-1,1]){
      for(let i=0;i<6;i++){
         const x=3.028+.144*cos(i*8.847+k),h=.47+.26*cos(i*6.162+k*x)
         shoulder(g,fine,x*k,-.052,-.514+i*.487,.399,h+.379,.49,i%2===0)
      }
      shoulder(g,fine,k*1.282,-1.394,2.269,.428,1.811,.317,k===-1)
   }
   // The Donggwoldo rock predates the late 19th century vertical cut.
   // A run of irregular sloping granite carries the stream down to the
   // plunge pool. The two rough cheeks remain higher than the water.
   const fall=(u:number,t:number,channel=false):V3=>{
      const h=surface(lip)-1.553*t**1.42+.022*t*sin(t*3*tau)
      const w=.087+.384*t+.047*sin(8.1*t),bank=abs(u)
      const x=.079-.178*sin(4.21*t)+.067*sin(3*tau*t)+u*w
      return [x,channel?h+.003*sin(48*t+u*13):
         h-.073+smoothstep(.64,1.18,bank)*(.184+bank*.05+.089*cos(t*10.133+u)+.067*sin(u*4.14+t*14)),
         lip-.045+1.706*t+.05*sin(u*3.7)*t]
   }
   const n=fine?48:17,m=fine?15:6
   for(let j=0;j<n;j++){
      const a=j/n,b=(j+1)/n
      for(let i=-m;i<m;i++){
         const u=i*2.64/m,v=(i+1)*2.64/m
         const stone=tint(abs(u)<1.294?wet:granite,.935+.137*cos(j*.51+u*2.1))
         g.quad(fall(u,b),fall(v,b),fall(v,a),fall(u,a),stone,Tex.Granite,.038,.102)
      }
      for(let i=-3;i<3;i++){
         const u=i*.319,v=(i+1)*.319
         const bright=cos((j/n)*53.1+i*1.6)+.4*sin(i*8.214)
         g.quad(fall(u,b,true),fall(v,b,true),fall(v,a,true),fall(u,a,true),
            bright>1.07?0xbfd7d1:bright>.16?0x8ea7a0:0x7e9692,Tex.Basin,.224,.293)
      }
      for(const s of [-1,1]){
         const u=fall(s*2.64,a),v=fall(s*2.64,b)
         g.quad(u,v,[v[0],-1.462,v[2]],[u[0],-1.462,u[2]],wet,Tex.Granite,.216,.845)
      }
   }
   for(let j=0;j<5;j++){
      const t=j*.188
      for(const s of [-1,1]){
         const [x,h,z]=fall(s*1.615,t)
         shoulder(g,fine,x+s*.343,-1.412,z,.411,h+1.454,.414,(s+j)%3===0)
      }
   }
   for(let j=0;j<(fine?24:7);j++){
      const r=.26+.198*sin(j),a=j*2.397
      g.lathe(.212+r*cos(a),-1.324,lip+1.684+r*sin(a),[[.013,-.026],[.066,.009],[.038,.031],[.001,.049]],6,0xd4e2d9,Tex.Basin)
   }
},20)
