import type {Brush} from '../brush'
import type {V3} from '../../plan'
import {unit} from '../surface'
import {Tex,paint} from '../palette'
import {carving} from './chisel'
import {fluting} from './stone-bands'

const {PI,sin,cos,abs,hypot}=Math
const fired=0x45434a,cap=0x56555a

// 277 mm square, four rectangular openings below a 366 mm hipped
// cover. The circular opening is clear through the centre (fig.41).
const pipe=carving('연가',(g,fine)=>{
   const n=fine?36:8
   for(let i=0;i<4;i++){
      g.set(0,0,0,i*PI/2)
      g.box(0,.1015,.1335,.277,.203,.01,0x807771,Tex.Granite,.194,.124,.681,.944,3)
      g.box(0,.22,.082,.17,.064,.01,0x171419)
      g.box(0,.2565,.1335,.277,.027,.01,0x938578,Tex.Granite,.194,.05)
      for(const s of [-1,1])g.box(s*.09975,.223,.1335,.0775,.04,.01,0x857f77,Tex.Granite,.068,.028)
      const point=(a:number,t:number):V3=>{
         const r=.06/hypot(a,1),z=r+(.183-r)*t
         return [a*z,.333-.054*t+.038*t**3*abs(a)**5+(fine?.004*t**.7*cos(a*PI*8):0),z]
      }
      for(let j=0;j<n;j++){
         const a=j*2/n-1,b=a+2/n,k=fine?4:1
         for(let m=0;m<k;m++){
            const t=m/k,u=(m+1)/k
            g.quad(point(a,t),point(a,u),point(b,u),point(b,t),j%3?cap:fired)
         }
         const [x,y,z]=point(a,1),[u,v,w]=point(b,1)
         g.quad([x,y-.019,z],[u,v-.019,w],[u,v,w],[x,y,z],fired)
         const [r,,h]=point(a,0),[s,,l]=point(b,0)
         g.quad([r,.295,h],[s,.295,l],[u,v-.019,w],[x,y-.019,z],paint.edge)
      }
   }
   g.set()
   g.lathe(0,0,0,[[.06,.303],[.062,.349],[.058,.355],[.05,.355],[.05,.24]],fine?28:12,
     0x5d5c5a,Tex.Granite)
   g.lathe(0,0,0,[[.102,.071],[.001,.071]],9,0x1c1917)
},11)
export function flue(g:Brush,x:number,y:number,z:number,scale:number,fine:boolean){
   g.part(fine?pipe.near:pipe.far,x,y,z,scale,scale,scale,0xffffff)
}

const cheek=carving('아미산 익공',(g,fine)=>{
   // S-cut ceramic projection beneath the mock timber cornice.
   const p=fine?[[0,.005],[.057,.005],[.079,.016],[.086,.034],[.092,.046],[.105,.047],
      [.122,.045],[.14,.058],[.144,.078],[.156,.094],[.193,.116],[.2,.133],[.193,.15],[0,.15]]:
      [[0,.005],[.087,.019],[.14,.057],[.2,.122],[.2,.149],[0,.15]]
   const red=0xaa6041
   for(let j=0;j<p.length-1;j++){
      const [z,y]=p[j],[w,v]=p[j+1]
      for(const x of [-.039,.039])g.tri([x,.121,.02],[x,y,z],[x,v,w],red,Tex.Granite,.151,.101)
      g.quad([-.039,y,z],[.039,y,z],[.039,v,w],[-.039,v,w],red,Tex.Granite,.08,.061,.796,1)
   }
},10)
export function clayArm(g:Brush,x:number,y:number,z:number,scale:number,fine:boolean){
   g.part(fine?cheek.near:cheek.far,x,y,z,1,1,scale,0xffffff)
}

// A five-roll tile fan, except for the short run on 3-5. A shallow
// curve at the corners raises the outside tips above the centre.
export function tileFan(n:number,name:string,square=n===6){
 return carving(name,(g,fine)=>{
   const w=n===14?4.082:1
   const T=(x:number,z:number,dy=0):V3=>n===14?
      [x*(1-.089*z),.077+.026*(x*2/w)**6+z*.302+dy,.857-.672*z]:
      square?[x*(1-.76*z),.077+(n===6?.046:.088)*(x*2)**4+z*.257+dy,.5-.38*z]:
      [x*(1-.525*z),.077+.049*(x*2)**2+z*.257+dy,.866-.455*z]
   const m=fine?8:3,steps=fine?4:2
   for(let i=0;i<n+1;i++){
      const left=((i-.5)/n-.5)*w
      const a=i?left:-.5*w,b=i<n?left+w/n:.5*w
      for(let j=0;j<m;j++){
         const u=a+(b-a)*j/m,v=a+(b-a)*(j+1)/m
         const h=(x:number)=>.025*(1+cos((x-left)*n*PI*2/w))
         g.quad(T(u,0,h(u)),T(v,0,h(v)),T(v,1,h(v)*.55),T(u,1,h(u)*.55),cap)
         g.quad(T(u,0,-.029),T(v,0,-.029),T(v,0,h(v)),T(u,0,h(u)),fired)
      }
   }
   // Convex half-round rolls, including the pendent oval end tile.
   for(let i=0;i<n;i++){
      const x=((i+.5)/n-.5)*w
      for(let j=0;j<=steps;j++)for(let k=0;k<=m;k++){
         const a=k*PI/m,c=cos(a),s=sin(a),t=j/steps
         const pt=T(x+.055*c,t,.031+s*.061*(1-.332*t))
         const idx=g.vertex(pt,unit([c,s,.52*s]),k<2?fired:cap,Tex.White,0,0)
         if(j&&k)g.face(idx-m-2,idx-m-1,idx,idx-1)
      }
      const [,y,z]=T(x,0)
      const num=m*2
      for(let j=0;j<=num;j++){
         const a=2*PI*j/num,s=sin(a),c=cos(a)
         const dy=.036+.056*s-.023*Math.max(-s,0)**6
         const index=g.vertex([x+.055*c,y+dy,z-.002],[c,s,0],cap,Tex.White,0,0)
         g.vertex([x+.054*c,y+dy,z+.035],[c*.68,s*.67,.733],cap,Tex.White,0,0)
         g.vertex([x+.038*c,y+.037+.039*s,z+.039],[c*.43,s*.43,.907],0x767370,Tex.White,0,0)
         g.vertex([x+.03*c,y+.037+.031*s,z+.035],[0,0,1],fired,Tex.White,0,0)
         g.vertex([x,y+.038,z+.035],[0,0,1],0x525154,Tex.White,0,0)
         if(j){
            for(let h=0;h<3;h++)g.face(index+h-5,index+h,index+h+1,index+h-4)
            g.face(index-2,index+3,index+4)
         }
      }
      if(fine){
         // Plate 26, pointed tile with a central bud in two bent petals.
         g.set(x,y+.037,z+.035)
         if(n===14){
            for(let j=-2;j<=2;j++)fluting(g,t=>[.058*(t-.5),j*.011+.01*t],.0028,3,.13,1,Tex.White,3,0xaaa596)
            fluting(g,t=>[.006-.012*t,.032-.067*t],.0036,5,.21,1,Tex.White,3,0xa49f93)
         }else for(const s of [-1,1]){
            fluting(g,t=>[s*(.008+.018*sin(t*2.17)),.028-.056*t],.0037,8,.42,1,Tex.White,3,0x908c89)
            fluting(g,t=>[s*(.003+.009*sin(t*2.395)),.019-.026*t],.0036,6,.09,1,Tex.White,3,0x99948c)
         }
         fluting(g,t=>[0,.021-.027*t],.0036,4,.29,1,Tex.White,3,0x99938b)
         fluting(g,t=>[0,-.017-.017*t],.007,4,.61,1,Tex.White,4,0x98948c)
         g.set()
      }
   }
   // The lower tile is a curved crescent, bearing two leaning sheaves.
   for(let i=1;i<n;i++){
      const x=(i/n-.5)*w,[,y,z]=T(x,0),dx=.5*w/n
      for(let j=0;j<=m;j++){
         const t=j/m*2-1,u=x+dx*t,q=y+.054*t*t
         const k=g.vertex([u,q-.029,z+.017],[0,0,1],cap,Tex.White,0,0,.87)
         g.vertex([u,q+.005,z+.017],[0,0,1],0x75726e,Tex.White,0,0)
         if(j)g.face(k-2,k,k+1,k-1)
      }
      if(fine){
         g.set(x,y,z+.017)
         for(const d of [-1,1]){
            for(const v of [-.002,.005])fluting(g,t=>[d*dx*(.08+.649*t),-.014+v+.03*t*t],.0037,7,.473,.984,Tex.White,3,0xa29e98)
         }
         g.set()
      }
   }
 },11)
}
const pans=[4,5,6,14].map(n=>tileFan(n,n===14?'십장생 처마':n===6?'편전 연통 기와':'아미산 처마 '+n))
export function panTiles(g:Brush,w:number,y:number,n:number,fine:boolean,angle=0){
   const shape=pans[n===14?3:n-4]
   g.part(fine?shape.near:shape.far,0,y,0,w,1,w,0xffffff,Tex.White,1,1,angle)
}
