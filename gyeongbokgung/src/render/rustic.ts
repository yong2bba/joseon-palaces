import {facade,stepsById} from '../sections'
import {span,hash,random,tau,type Building,type V2,type V3} from '../plan'
import type {Brush} from './brush'
import {paint as p,Tex,tint} from './palette'
import {stair} from './masonry'
import {cheongui} from './sangnim'
import {frame,platform} from './timber'
import {overhang,type Level} from './roofs'

const {cos,sin,abs,min,max,pow,round}=Math
// The reed dome has a square floor below an octagonal ceiling.
// The farm sheds have a short longitudinal ridge, a rounded rectangular
// skirt and lengths of tie rope laid down the fall of the roof.
export function rustic(g:Brush,b:Building,lod:Level){
 if(b.roof==='bamboo')return bamboo(g,b,lod)
 const {r,hi,eave}=facade(b),x=span(b.grid[0]),z=span(b.grid[1])
 const gate=b.structure==='gate',roundHouse=b.form==='straw'
 if(roundHouse)cheongui(g,b,lod)
 else{
   platform(g,b,lod)
   frame(g,b,{x,z,base:r,crown:hi,eave,mode:gate?'passage':b.open?'open':'shed',sign:true},lod)
 }
 const e=overhang(b)
 const a=b.width*.5+e,d=roundHouse?a:b.depth*.5+e
 const ridge=roundHouse?0:max(.081,a-.831*d)
 const rng=random(hash(b.id))
 const base=roundHouse?hi+.437:hi+.291
 const height=b.height-base-(roundHouse?.217:.048)
 const straw=roundHouse?0xe5ceb4:0xffe29e,rope=roundHouse?0x795941:0x92613a
 const n=lod===2?roundHouse?88:64:lod?roundHouse?44:36:16,m=lod===2?9:lod?5:3
 const vec=(v:number)=>roundHouse?v:v>=0?pow(v,.35):-pow(-v,.35)
 const pt=(i:number,t:number,dy=0,dh=0):V3=>{
   const u=i*tau/n,c=vec(sin(u)),s=vec(cos(u))
   const f=1-t,warp=.984+.014*cos(8*u)+.007*sin(17*u+1.55*t)
   const rad=f*warp*(1+.09*t)
   const rx=(a-ridge)*rad+dh
   const X=c*(rx+ridge)
   const rise=t*(1.212-.212*t)
   const y=base+height*rise+dy+.019*cos(15*u+.822)*f+.016*sin(3*u+t)*f
   return [X,y,s*(d*rad+dh)]
 }
 const cord=(a:V3,b:V3,w:number,c=rope)=>g.beam(a,b,w,w,c,'rafter',Tex.Wood)
 for(let i=0;i<n;i++){
    const j=i+1,du=(a+d)*4/n,tone=tint(straw,1.023-.126*rng())
    const A=pt(i,0,-.206-.02*sin(i*2.357),-.033),B=pt(j,0,-.206-.02*sin(j*2.357),-.033)
    g.tri([0,hi+(roundHouse?.571:-.051),0],A,B,roundHouse?0xffefd6:0xb97d4b,roundHouse?Tex.Plaster:Tex.Wood,du,2.79)
    g.quad(A,B,pt(j,0),pt(i,0),tint(tone,.872),Tex.Straw,du*2,.357,.761,1)
    if(lod){
       const [u,v,w]=pt(i+.5,0,-.249,-.059)
       if(roundHouse){
          const tip:V3=[u*.985,v-.024,w*.985],foot:V3=[u*.081,hi+.48,w*.081]
          // A constant-width member would turn the middle of this
          // fan into a solid disc. Each tail narrows towards the hub.
          const a=sin(tau*(i+.5)/n),b=cos(tau*(i+.5)/n)
          const side=(q:V3,t:number,s:number):V3=>[q[0]+t*b,q[1]+s,q[2]-t*a]
          for(const k of [-1,1]){
             g.quad(side(foot,k*.004,.044),side(tip,k*.042,.044),
                side(tip,k*.042,-.039),side(foot,k*.004,-.039),0x669355,Tex.Wood,1.88,.08)
          }
          g.quad(side(foot,-.004,-.039),side(foot,.004,-.039),side(tip,.042,-.039),
             side(tip,-.042,-.039),0x7ca466,Tex.Wood,.087,1.993)
          if(lod===2){
             g.beam(tip,[u*.79,v+.018,w*.79],.081,.097,0xffffff,'cube',Tex.Rafter,1,.984)
             g.pin(tip[0]+a*.005,tip[1],tip[2]+b*.005,.082,.098,.012,0xffffff,Tex.SquareEnd,1,1,tau*(i+.5)/n)
          }
       }else g.beam([u*.365,hi-.097,w*.365],[u,v,w],.098,.098,p.cedar,'wood',Tex.Wood)
    }
    for(let k=0;k<m;k++){
       const t=k/m,v=(k+1)/m
       // Join both slopes at a single ridge even where the plan
       // collapses onto a line. Fields on the steep ends converge.
       const l=pt(i,t),h=pt(j,t),q=pt(j,v),r=pt(i,v)
       if(k+1===m&&abs(r[0]-q[0])<.0001)g.tri(l,h,q,tone,Tex.Straw,du,.54)
       else g.quad(l,h,q,r,tone,Tex.Straw,du,2.41/m,.965,1,0,2.41*t)
       if(lod&&k+1<m&&(k%2===1||k===0))cord(pt(i,t,.013),pt(j,t,.013),.026)
       if(lod&&i%(lod===2?4:3)===0)cord(pt(i,t,.025),pt(i,v,.025),.026)
    }
    if(lod===2){
       const count=7
       for(let k=0;k<count;k++){
          const u=i+(k+rng()*.659)/count
          const len=roundHouse?.017:.026
          const fringe=roundHouse?.116:.078
          cord(pt(u,0,-.194-rng()*fringe,.019),pt(u,.184,.013),len,tint(tone,(roundHouse?.596:.887)+.186*rng()))
       }
    }
 }
 if(roundHouse){
   g.lathe(0,b.height,0,[[.306,-.317],[.185,-.139],[.122,-.097],[.104,-.026],[.01,0]],lod?19:8,straw,Tex.Straw)
   if(lod)g.lathe(0,b.height,0,[[.196,-.164],[.196,-.139],[.169,-.117]],16,rope,Tex.Wood)
 }else{
   const h=b.height-.094
   cord([-ridge-.03,h,0],[ridge+.03,h,0],.194,straw)
   if(lod)for(let i=0,w=round(ridge*3.2);i<w;i++){
     const x=ridge*((i+.5)*2/w-1)
     cord([x,h+.017,-.192],[x,h+.017,.192],.029)
   }
 }
}

// Donggwoldo, Dong-A 2281, and the description of the bamboo roof
// in Gunggwolji, pt 2 pp.235–236. One closed room, an open central
// square and another open square returning to the south.
function bamboo(g:Brush,b:Building,lod:Level){
 const p0=b.survey!.portico!,y=b.platform,top=y+b.columnHeight
 const dark=0x784828,wood=0x96552e,cream=0xf3d197,r=2.42
 for(const [l,t,v,u] of p0.slabs){
    const x=(l+v)*.5,z=(t+u)*.5,w=v-l,d=u-t
    g.box(x,(y-.23)/2,z,w,y+.17,d,p.stone,Tex.Blocks,w/2.335,(y+.17)*.624,.741,1)
    g.pin(x,y-.062,z,w+.03,.124,d+.005,p.granite,Tex.Granite,w*.51,d*.412)
    g.floor(x,y+.002,z,w,d,0xd7bb92,Tex.Earth,w*.311,d*.284)
 }
 for(const [x,z,w,d] of [[0,-1.21,r*2,r],[1.21,1.21,r,r]]){
    g.pin(x,y+.046,z,w,.089,d,wood,Tex.Wood,w*.48,.1)
    g.floor(x,y+.091,z,w,d,0xf0c582,Tex.Maru,w*.592,d*.572)
 }
 g.box(-1.21,(top+y)*.5,-1.21,r-.051,top-y-.013,r-.051,cream,Tex.Plaster,1.423,1)
 for(const [x,z] of [[-r,-r],[-r,0],[0,0],[0,-r],...p0.posts]){
    g.pin(x,y+.103,z,.277,.212,.277,p.granite,Tex.Granite)
    g.pin(x,(y+top)*.5+.091,z,.143,top-y-.148,.143,dark,Tex.Post)
    if(lod)g.pin(x,top-.024,z,.206,.179,.192,wood,Tex.Wood)
 }
 const edges=[[-r,-r,r,-r],[r,-r,r,r],[r,r,0,r],[0,r,0,0],[0,0,-r,0],[-r,0,-r,-r]]
 for(const [x,z,a,c] of edges){
    g.beam([x,top-.05,z],[a,top-.05,c],.164,.163,dark,'cube',Tex.Wood)
    if(lod)g.beam([x,y+.096,z],[a,y+.096,c],.137,.121,wood,'cube',Tex.Wood)
 }
 if(lod){
    for(const [x,z,a,c] of p0.rails){
       const n=Math.ceil(Math.hypot(a-x,c-z)/.413)
       for(const h of [.154,.532])g.beam([x,y+h,z],[a,y+h,c],.074,.082,wood)
       for(let j=0;j<=n;j++){
          const u=x+(a-x)*j/n,v=z+(c-z)*j/n
          g.pin(u,y+.344,v,.051,.435,.051,dark,Tex.Wood)
          if(j)g.beam([u,y+.462,v],[u-(a-x)/n,y+.229,v-(c-z)/n],.027,.04,dark)
       }
    }
    // A small south window, above the first pair of risers.
    const x=-1.727,h=y+1.037
    g.pin(x,h,0,.798,1.109,.077,p.darkwood,Tex.Wood)
    g.pin(x,h,.014,.698,1.007,.069,p.paper,Tex.Sash)
    for(const u of [-1.237,-1.61])g.pin(.015,y+.972,u,.081,1.886,.716,p.umber,Tex.WarmScreen)
    g.pin(-1.215,y+.19,-r,r-.143,.234,.117,wood,Tex.Wood)
 }
 for(const q of stepsById.get(b.id)!)stair(g,q,lod)
 g.origin(b)

 // Mitred split culms. All five fans share their adjoining boundaries,
 // even on the concave fold between the two arms of the pavilion.
 const h=b.height-.088,e=b.survey!.eave!,k=1.21,a=r+b.survey!.overhang!,d=k+b.survey!.overhang!
 const lerp=(p:V2,q:V2,t:number):V2=>[p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]
 const line=(l:V2,u:V2,b:V2,c:V2)=>{
    const n=max(9,round(Math.hypot(b[0]-c[0],b[1]-c[1])/.102))
    const width=Math.hypot(b[0]-c[0],b[1]-c[1])/n
    const pt=(t:number,v:number,dy=0):V3=>{
       const [x,z]=lerp(lerp(l,u,t),lerp(b,c,t),v)
       return [x,h+(e-h)*v+.215*sin(v*3.142)+dy,z]
    }
    const steps=lod===2?6:lod?4:2
    for(let i=0;i<steps;i++){
       const v=i/steps,w=(i+1)/steps
       const a=pt(0,v),r=pt(1,v),s=pt(1,w),q=pt(0,w)
       if(!i&&l[0]===u[0]&&l[1]===u[1])g.tri(a,s,q,0x97713c,Tex.Wood,n*.182,2)
       else g.quad(a,r,s,q,0xba8b4d,Tex.Wood,n*.182,2/steps)
       if(!lod)continue
       for(let j=0;j<n;j++){
          const x=(j+.5)/n,t=j%2?.034:.067
          const A=pt(x,v,t),B=pt(x,w,t)
          g.beam(A,B,width*.981,.108,j%2?0xc69654:0xe0bb75,'rafter',Tex.Wood)
          if(lod===2&&(i+j)%2===0)g.beam(A,pt(x,v+.009,t),width*1.014,.118,0x976634,'rafter')
       }
    }
    for(const v of [.46,.937])g.beam(pt(0,v,-.062),pt(1,v,-.062),.117,.108,dark,'wood',Tex.Wood)
    g.beam(pt(0,0,.051),pt(0,1,.059),.156,.142,0x966d35,'wood',Tex.Wood)
 }
 const o:V2=[k,-k],w:V2=[-a,-k],s:V2=[k,k],q=k-d
 line(w,o,[-a,-a],[a,-a])
 line(o,s,[a,-a],[a,a])
 line(s,s,[a,a],[q,a])
 line(s,o,[q,a],[q,-q])
 line(o,w,[q,-q],[-a,-q])
 g.beam([-a,h+.055,-k],[k,h+.055,-k],.194,.192,0xb68a48,'wood',Tex.Wood)
 g.beam([k,h+.055,-k],[k,h+.055,k],.194,.192,0xb68a48,'wood',Tex.Wood)
 g.tri([-a,e,-a],[-a,h,-k],[-a,e,-q],0x986945,Tex.Wood,2,1)
}
