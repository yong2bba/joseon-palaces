import type {Brush} from '../brush'
import type {Surface} from '../surface'
import type {V2} from '../../plan'
import {Tex,paint as p} from '../palette'
import {carving,curl} from './chisel'
import {windHole} from './banquet-rail'
import {fluting,squareTurn} from './stone-bands'
import {chase} from './bronze'

const {cos,sin,PI,abs,min,max}=Math
const red=0x954735,rust=0x8d3321,pine=0x31624e,jade=0x45805d,grass=0x78a287,gold=0xe3b56c,pearl=0xe6daa3
type Piece=ReturnType<typeof carving>
const use=(m:Piece,lod:number)=>lod===2?m.near:m.far

// 2012 sheets 003, 007 and the view through the north door (5780).
// The through-cut sprig is only 254 mm long. Both faces are visible.
const sprig=carving('향원정 궁판 꽃과 잎',(g,fine)=>{
   windHole(g,.326,.134,.018,.128,.049,fine,0x849b73)
   const line=(curve:(t:number)=>V2,col:number,r:number,n:number,z=0,taper=.114)=>{
      chase(g,t=>[...curve(t),z],r,n,col,fine?5:3,taper,Tex.Wood)
   }
   for(const d of [-1,1]){
      line(t=>[d*(.022*t-.017*sin(3.017*t)),t*.096-.047],0xb16a39,.009,fine?7:3)
      line(t=>[d*(.016+.073*t),.019-.067*t+.011*sin(5.592*t)],pine,.009,fine?7:4)
      line(t=>[d*(.015+.089*t),.023+.023*sin(t*2*PI)-.017*t],pearl,.009,fine?10:5)
      line(t=>[d*(.067+.063*t),-.029+.047*t-.014*sin(7*t)],0x815442,.008,fine?8:3)
      if(!fine)continue
      for(const [u,v,q,r,a] of [[.042,.022,.02,.016,1.846],[.042,-.023,.016,.015,.3],[.085,.007,.022,.021,.477]]){
         line(t=>{
            const [x,y]=curl(t,a,1.146)
            return [d*(u+q*x),v+r*y]
         },u>.065?0xd8c69e:jade,.008,11,.001,.319)
      }
      line(t=>[d*(.09+.043*t),.036-.043*t+.009*sin(5.342*t)],grass,.006,7)
      line(t=>[d*(.032*t),.039-.009*sin(PI*t)],0x9f4938,.009,5,.006)
      line(t=>[d*(.019+.041*t),.016-.058*t+.009*sin(t*4.33)],gold,.004,6,.007,.51)
   }
   if(fine)line(t=>[.013*cos(2*PI*t),.025+.014*sin(t*2*PI)],0xe0a690,.007,9,.007)
},8)

const support=carving('향원정 하엽',(g,fine)=>{
   g.lathe(0,0,0,[[.019,0],[.026,.017],[.041,.039],[.056,.054],[.052,.063]],fine?12:6,grass,Tex.Wood,.712)
   for(const d of [-1,1]){
      g.set(0,0,d*.03,d===1?0:PI)
      for(const k of fine?[-1,0,1]:[0]){
         const r=k*.032
         fluting(g,t=>[r*(.33+t*.67)+k*.014*sin(PI*t),.005+.054*t],.013,5,.449,1,Tex.Wood,3,k?jade:pearl)
      }
      if(!fine)break
   }
},6)
const bracket=carving('향원정 계자 넝쿨',(g,fine)=>{
   const section=fine?
      [[-.157,.025],[-.113,.047],[-.058,.038],[.016,.074],[.077,.07],[.107,.108],
       [.167,.109],[.198,.086],[.249,.134],[.291,.14],[.327,.112],[.349,.174],[.409,.198],
       [.456,.202],[.5,.21],[.562,.218],[.599,.221]]:
      [[-.157,.028],[.139,.088],[.402,.19],[.596,.222]]
   const back=(y:number)=>y<.405?.017:.017+.186*(1-(1-(y-.405)/.21)**3)
   for(let i=1;i<section.length;i++){
      const [y,z]=section[i-1],[v,u]=section[i],l=back(y),m=back(v),r=.021
      for(const d of [-r,r])g.quad([d,y,l],[d,y,z],[d,v,u],[d,v,m],pine,Tex.Wood,.119,.198)
      g.quad([-r,y,z],[r,y,z],[r,v,u],[-r,v,u],red,Tex.Wood,.156,.198)
      g.quad([-r,y,l],[-r,v,m],[r,v,m],[r,y,l],red,Tex.Wood,.172,.117)
   }
   if(fine)for(const d of [1,-1]){
      g.set(.021*d,0,0,d*PI/2)
      for(const [z,y,r,a] of [[.043,.014,.031,.375],[.064,.143,.048,-.32],[.077,.269,.063,1.971],
           [.101,.411,.085,1.237],[.039,.439,.021,.872],[.157,.467,.038,.253]]){
         fluting(g,t=>{
            const [u,v]=curl(t,a,1.364)
            return [-d*(z+r*u),y+v*r]
         },.011,15,.348,.974,Tex.Wood,3,grass)
      }
      fluting(g,t=>[-d*(.038+.027*sin(PI*t*5)+.039*t),-.102+.474*t],.009,13,.16,.95,Tex.Wood,3,pearl)
   }
},8)

// Three large hanging points, smaller scallops, a yellow border and
// a white thread. The lower edge casts its own shadow on the shutters.
const skirt=carving('향원정 낙양 물결',(g,fine)=>{
   const n=fine?162:42
   const depth=(u:number)=>{
      const large=abs(cos(PI*(u-.5)*2))
      const t=max(0,(1-min(abs(u-.236),abs(u-.764))*18))
      return .046+.043*(1-abs(sin(u*PI*16)))+.094*t+.02*large+.026*(1-abs(cos(u*PI*8)))
   }
   const count=fine?4:1
   const col=[0xcbd89d,0x30573c,0xffedab,0x25694f]
   const yy=(t:number)=>[0,.029-depth(t),.02-depth(t),.006-depth(t),-depth(t)]
   for(let j=0;j<n;j++){
      const a=j/n,b=(j+1)/n,left=yy(a),right=yy(b),x=(a-.5)*3.711,l=(b-.5)*3.711
      for(let i=0;i<count;i++){
         const k=fine?i+1:4
         g.quad([x,left[k],0],[l,right[k],0],[l,right[i],0],[x,left[i],0],col[i],Tex.Wood,.116,.307,.94,.718)
      }
      if(fine)g.quad([x,left[4],0],[x,left[4],-.041],[l,right[4],-.041],[l,right[4],0],pine,Tex.Wood)
   }
},12)
const corner=carving('향원정 모서리 난간기둥',(g,fine)=>{
   g.box(0,.061,0,.091,.922,.087,red,Tex.Wood)
   g.lathe(0,0,0,[[.01,-.533],[.037,-.517],[.049,-.484],[.043,-.451],[.024,-.425],[.052,-.406],
      [.052,-.388],[.043,-.363]],fine?12:6,0xb85b35,Tex.Wood)
   if(fine){
      g.box(0,-.131,0,.136,.167,.127,0x493f38,Tex.Iron)
      for(let j=0;j<3;j++)g.box(0,j*.037-.184,.066,.135,.009,.011,0x726046,Tex.Iron)
   }
},9)

export function pavilionRail(g:Brush,y:number,r:number,z:number,portal:boolean,high:boolean,lod:number){
   const top=high?.681:.277
   const span=(l:number,r:number,n:number)=>{
      const length=r-l,x=(r+l)*.5,step=length/n,offset=high?.206:0
      if(!lod){g.pin(x,y+top*.421,z,length,.847*top,.081,red,Tex.Wood);return}
      for(const [v,h] of high?[[.013,.066],[.206,.063],[.408,.056]]:[[.006,.046],[.172,.036]]){
         g.pin(x,y+v,z,length,h,.069,red,Tex.Wood,length,.169)
      }
      const extra=high?.137:.007
      g.beam([l-extra,y+top,z+offset],[r+extra,y+top,z+offset],high?.063:.038,high?.063:.038,p.rust,'wood',Tex.Wood)
      for(let i=0;i<n;i++){
         const u=l+(i+.5)*step
         for(const h of high?[.111,.307]:[.093]){
            g.part(use(sprig,lod),u,y+h,z,(step-.044)/.326,high?1.1:.973,1,0xffffff)
         }
      }
      for(let j=0;j<=n;j++){
         const u=l+step*j
         g.pin(u,y+(high?.206:.089),z,.048,high?.447:.187,.073,red,Tex.Wood)
         if(high&&j<n)g.part(use(bracket,lod),u,y,z,1,1,1,0xffffff)
         if(high?j<n:j>0&&j<n)g.part(use(support,lod),u,y+top-.074,z+offset,1,1,1,0xffffff)
         if(lod===2){
            for(const h of high?[.012,.205,.411]:[.008,.186]){
               g.pin(u,y+h,z-.04,.139,high?.039:.031,.009,0x3f342f,Tex.Iron)
            }
         }
      }
   }
   if(high){
      g.part(use(skirt,lod),0,y-.197,z+.046,r/3.711,1,1,0xffffff)
      g.part(use(corner,lod),-r/2,y,z,1,1,1,0xffffff)
      g.pin(0,y-.101,z,r,.199,.095,red,Tex.Wood)
   }else for(const x of portal?[-r/2,-.644,.644]:[-r/2]){
      g.pin(x,y+.113,z,.116,.531,.116,red,Tex.Wood)
      g.pin(x,y+.357,z,.124,.066,.124,0x753529,Tex.Wood)
   }
   if(portal&&!high){
      span(-r/2,-.644,4);span(.644,r/2,4)
   }else span(-r/2,r/2,10)
}

export function stairSprig(g:Brush,x:number,y:number,z:number,lod:number){
   // Two pairs of flowers follow the slope of the narrow stair.
   for(let i=0;i<3;i++){
      const u=x+i*.226
      g.pin(u,y+.46+i*.406,z,.044,.727,.043,red,Tex.Wood)
      if(i<2)for(const v of [0,.226]){
         g.stamp(use(sprig,lod),[u+.113,y+.486+i*.406+v,z],[.566,1.021,0],[0,1.302,0],[0,0,1],0xffffff)
      }
   }
   for(const h of [.402,.65,.848])g.beam([x,y+h,z],[x+.459,y+h+.823,z],.042,.041,rust,'cube',Tex.Wood)
}

// The early bridge has pale X braces. No ornamental animal or
// green-and-red panels like those of the later southern bridge.
const endPost=carving('취향교 흰 엄지기둥',(g,fine)=>{
   const wood=0xf6efdb
   squareTurn(g,fine?[[.087,-.035],[.083,.068],[.069,.084],[.066,.762],[.073,.803],
      [.078,.849],[.074,.872],[.059,.88]]:[[.078,-.035],[.072,.749],[.076,.87]],.008,true,Tex.Wood)
   if(fine){
      for(const y of [.073,.845])g.box(0,y,0,.158,.017,.16,wood,Tex.Wood)
      for(const y of [.043,.794])for(const d of [-1,1]){
         g.box(.07*d,y,0,.014,.014,.02,0x82796a,Tex.Iron)
      }
   }
},7)
export function timberEnd(g:Brush,x:number,z:number,lod:number){
   g.part(use(endPost,lod),x,.24,z,1,1,1,0xeee7d5)
}
