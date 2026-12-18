// Okcheongyo. See survey pp. 104, 118–124 (electronic pagination) and
// NRICH 1139. The faces are sunk in the stone where the vaults meet.
import type {V3} from '../../plan'
import {Stone} from '../sculpt'
import {Tex} from '../palette'
import {carving,finishBlock,frame,ridge,curl} from './chisel'
import {squareTurn} from './stone-bands'
import {openings} from './watergate'
export {shaft,pedestal} from './watergate'

const {sin,cos,PI,abs,max}=Math
const stone=0xffffff
function mask(north:boolean){
 return carving('옥천교 청정무사 '+(north?'북':'남'),(g,fine)=>{
    const s=new Stone([-.607,-.095,-.182],[1.214,.91,.465],fine?.0086:.04)
    if(fine)s.reduction=(x,y,z)=>z<.004?3:abs(x)>.33||y<.119?2:1
    const b=frame(s)
    s.tool([-.537,0,-.086],[.537,.722,.012],.002,(x,y,z)=>{
       const edge=.087+.433*(max(0,y)/.722)**1.422
       const u=abs(x)-edge+.018,v=abs(y-.361)-.343,w=abs(z+.037)-.031
       return Math.hypot(max(0,u),max(0,v),max(0,w))+Math.min(0,max(u,v,w))-.018
    })
    b.oval(0,.414,.008,.193,.172,.042,.019)
    b.oval(0,.382,.074,.066,.04,.032,.009)
    b.oval(0,.433,.048,.035,.081,.041,.012)
    b.oval(0,.538,.046,.035,.038,.04,.013)
    for(const k of [-1,1]){
       const a=k
       b.oval(k*.151,.361,.035,.049,.095,.023,.015,0,.154)
       b.oval(k*.172,.443,.023,.069,.081,.032,.011)
       b.oval(k*.081,.461,.053,.049,.047,.038,.018)
       b.oval(k*.081,.465,.081,.035,.029,.029,-.008)
       b.oval(k*.081,.461,.08,.02,.02,.019,.003)
       b.oval(k*.052,.385,.069,.035,.032,.029,.013)
       b.oval(k*.05,.379,.097,.018,.012,.012,-.002)
       b.pen(.012,[a*.018,.507,.081,.028],[a*.143,.559,.057,.039],[a*.222,.552,.03,.011])
       b.pen(.016,[a*.022,.547,.033,.019],[a*.067,.601,.04,.024],[a*.168,.639,.042,.018],[a*.252,.686,.026,.007])
       b.pen(.007,[a*.035,.318,.045,.021],[a*.129,.32,.047,.019],[a*.184,.357,.044,.012])
       b.pen(.008,[a*.002,.261,.031,.014],[a*.089,.261,.041,.021],[a*.152,.298,.042,.014])
       if(north){
          b.oval(k*.197,.495,.04,.048,.024,.019,.006)
          b.pen(.009,[a*.119,.302,.059,.018],[a*.126,.37,.067,.011],[a*.119,.418,.051,.006])
       }else{
          b.oval(k*.113,.345,.051,.043,.033,.026,.013)
          b.oval(k*.218,.519,.031,.05,.041,.03,.024)
          b.pen(.011,[0,.263,.04,.026],[a*.094,.303,.048,.026],[a*.146,.332,.052,.012])
       }
       if(fine){
          for(let i=0;i<3;i++){
             b.oval(a*(.016+.032*i),.288+.008*i,.056,.014,.027,.01,.003)
          }
       }
    }
    for(let i=north?-3:-6;i<=(north?3:6);i++){
       const j=abs(i),x=i*(north?.042:.036),y=.121+(north?.008:.009)*j*j
       b.oval(x,y,.028,.028,.032,.026,.013)
    }
    finishBlock(g,s,fine,()=>{
       const face=(x:number,y:number)=>b.front(x,y,.236,.256)
       for(const k of [-1,1]){
          for(let j=0;j<9;j++){
             const a=.203+.031*j
             ridge(g,s,t=>face(k*(a-.126*t-.017*sin(t*2.845+j*.36)),.709-.196*t-.016*j*t),.0079,15,.86,.099)
          }
          for(let j=0;j<3;j++){
             ridge(g,s,t=>face(k*(.027+.137*t),.537+.015*j+.043*sin(1.802*t)),.008,10,.71,.09)
          }
          for(const [x,y,r] of [[.054,.526,.029],[.081,.462,.045],[.186,.465,.04],[.164,.364,.034]]){
             ridge(g,s,t=>{
                const [u,v]=curl(t,.331,-1.32)
                return face(k*(x+u*r),y+v*r)
             },.009,23,.861,.162)
          }
          ridge(g,s,t=>face(k*(.01+.165*t),.323-.016*sin(t*PI)+.023*t),.009,11)
       }
       for(let i=north?-3:-6;i<=(north?3:6);i++){
          const j=abs(i),x=i*(north?.042:.036),y=.121+(north?.008:.009)*j*j
          ridge(g,s,t=>{
             const [q,w]=curl(t,1.326,1.36)
             return face(x+q*.031,y+w*.042)
          },.008,16,.821,.183)
          if(j<4)ridge(g,s,t=>face(x+(i*.002)*t,y+.021+.076*t),.009,8,.861,.22)
       }
    },([x,y,z])=>z<.052&&y>.258&&y<.316&&abs(x)<.16?.691:z<.018?.899:1)
 },10)
}
export const upstream=mask(true),downstream=mask(false)


export const jewel=carving('옥천교 복발 보주',(g,fine)=>{
 squareTurn(g,[[.174,0,.038],[.173,.039,.043],[.164,.067,.052],[.123,.106,.055],[.072,.129,.043]])
 g.lathe(0,0,0,[[.085,.104],[.073,.123],[.06,.14],[.078,.164],[.081,.202],[.068,.244],
   [.046,.263],[.005,.298]],fine?16:8,stone,Tex.Granite)
 if(fine){
    for(let a=0;a<4;a++){
       g.set(0,0,0,a*PI/2)
       for(let i=-1;i<=1;i++){
          const b=i*.09
          for(let j=0;j<4;j++)for(let k=0;k<=6;k++){
             const t=j/3,u=(k/3-1)*PI/2
             const x=(b+.046*sin(u))*(1-.49*t),y=.017+.109*t+.008*cos(u)
             const z=.174+.015*cos(u)-.099*t*t
             const v=g.vertex([x,y,z],[sin(u)*.707,t*.66,cos(u)*.708],stone,Tex.Granite,k/6,t,.82+.176*cos(u))
             if(k&&j)g.face(v-8,v-7,v,v-1)
          }
       }
    }
 }
 g.unitBlock()
},9)

// A continuous handrail with an octagonal top, two pierced diamonds
// in a recessed rectangular field and three positions of lotus leaves.
// At the outer ends of each panel only half of a stem is exposed.
export const panel=carving('옥천교 풍혈과 하엽동자',(g,fine)=>{
 openings(g,fine,true)
 const pt=(t:number,x:number):V3=>[x,.953+.118*cos(t),.084*sin(t)]
 for(let j=0;j<8;j++){
    const a=(j+.5)*PI/4,b=a+PI/4
    g.quad(pt(a,.502),pt(a,-.502),pt(b,-.502),pt(b,.502),stone,Tex.Granite,1,.122)
 }
 g.box(0,.038,0,1.008,.088,.128,stone,Tex.Granite)
 for(const k of [-1,1]){
    g.set(0,0,0,k<0?PI:0)
    for(const x of [-.494,0,.494]){
       g.lathe(x,0,.05,[[.102,.043],[.117,.121],[.084,.206],[.097,.272],[.101,.409],
         [.087,.638],[.094,.691],[.117,.816],[.097,.849]],fine?16:8,0xfaf7f0,Tex.Granite,.553)
       if(!fine)continue
       for(let j=-2;j<=2;j++){
          const z=.104-.017*j*j/4
          g.lathe(x+j*.037,.697,z-.027,[[.009,-.029],[.019,.004],[.013,.053],
             [.018,.084],[.003,.129]],8,0xfffbf2,Tex.Granite,1.171)
          g.lathe(x+j*.033,.209,z-.009,[[.004,-.048],[.017,-.016],[.013,.016],
             [.003,.034]],8,stone,Tex.Granite,.534)
       }
    }
    if(fine)for(const cx of [-.25,.25]){
       for(const d of [-1,1]){
          g.box(cx+d*.151,.453,.053,.005,.706,.009,0xb7aa9d,Tex.Granite)
          g.box(cx,.447+.355*d,.053,.304,.013,.009,0xb5ab9e,Tex.Granite)
       }
    }
 }
},10)

