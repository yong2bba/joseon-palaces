import {cheomcha,stool} from './brackets'
import {bead,board,ear,type Section} from './beam-cut'
import {Tex} from '../palette'
import {carving} from './chisel'
import {boss} from './hardware'
import {latticeBar} from './library-wood'

const {sin,cos,max,min,sqrt}=Math
const jade=0x83b4a6,light=0xadd0bc,deep=0x377e72,ink=0x242423

// The glass plate shows a wide four-lobed crown over a narrower,
// pierced foot. A pair of small volutes curls around the red heart.
export const fret=carving('숭정전 화반',(g,fine)=>{
 const section:Section[]=fine?[
    [0,.186,1],[.066,.145,1],[.104,.036,1],[.171,0,.906],[.206,.027,.879],
    [.213,.124,.919],[.216,.205,.957],[.217,.294,.935],[.218,.369,.901],[.219,.396,.787],
    [.227,.411,.903],[.251,.476,.944],[.316,.537,.951],[.365,.565,.919],
    [.43,.611,.959],[.481,.69,.932],[.508,.79,.811]
 ]:[[0,.168,1],[.2,0,.894],[.16,.434,.864],[.495,.726,.93]]
 // The waist connects the lower curls to the shoulders.
 const both=[...section.slice(1).reverse().map(([x,v,h]):Section=>[-x,v,h]),...section]
 board(g,both,0,.189,true,Tex.Wood,Tex.CrossEnd,0x24846d,.948,0x16392e)
 if(!fine)return
 for(const k of [-1,1]){
    const line=(x:number,y:number,r:number,a:number,l:number)=>{
       const arc=(t:number)=>[k*(x+r*(1-.822*t)*cos(a+t*l)),y+r*1.5*(1-.822*t)*sin(a+t*l)]
       bead(g,t=>{const [u,v]=arc(t);return [u,v,.094]},[0,0,1],.033,21,0x224a42)
       bead(g,t=>{const [u,v]=arc(t);return [u,v,.11]},[0,0,1],.018,21,0xa6c298)
    }
    line(.131,.171,.139,1.67,-7.659)
    line(.255,.681,.155,3.004,-7.094)
    line(.423,.814,.09,3.54,-6.497)
    bead(g,t=>[k*(.092-.074*t+.029*sin(5*t)),.327+.583*t,.096],[0,0,1],.024,19,0x8abda5)
 }
 for(const v of [.326,.603,.864])g.box(0,v,.099,.077,.105,.038,0xb84532,Tex.Wood)
},14)

// Four vertical divisions in each leaf. The lower two diamonds
// appear dark and unpapered in front view, above a pair of planks.
// The transom is a separate finer diagonally crossed lattice.
function screen(high:boolean){
 return carving(high?'숭정전 빗교창':'숭정전 솟을빗살 분합',(g,fine)=>{
    const W=.938,H=high?.437:2.496,w=high?.846:.773,h=high?.335:1.889
    const y=high?.051:.524,r=high?.015:.026,strip=high?0:.266
    if(strip)g.box(0,y+strip*.5,-.038,w,strip,.032,0x2e2521)
    g.box(0,y+(h+strip)*.5,-.034,w,h-strip,.03,high?0xd6cead:0xfff8e7,Tex.Hanji)
    for(const k of [-1,1]){
       const x=k*(W+w)/4
       g.box(x,H/2,.003,(W-w)/2,H,.089,jade,Tex.Wood)
       const sy=k===-1?0:y+h,hi=k===-1?y:H-h-y
       g.box(0,sy+hi/2,.002,w+.004,hi,.081,jade,Tex.Wood)
       if(fine){
          g.box(k*(w+.01)*.5,H*.5,.048,.011,H,.012,light,Tex.Wood)
          g.box(0,k===-1?y-.005:y+h+.005,.044,w,.012,.012,light)
       }
       if(high)continue
       const u=k*(W/2-.058)
       for(const v of [.048,.251,.466,H-.052]){
          g.box(u,v,.052,.115,.067,.014,ink,Tex.Iron)
          g.box(k*(W/2-.035),v,.054,.068,.09,.014,ink,Tex.Iron)
          if(fine){
             boss(g,u,v,.063,.008,.004,6)
             g.box(u-k*.032,v,.053,.094,.027,.013,ink,Tex.Iron)
          }
       }
       if(fine){
          g.box(k*(W/2-.024),1.103,.056,.038,.119,.014,ink,Tex.Iron)
          boss(g,k*(W/2-.023),1.105,.064,.018,.019,9)
       }
    }
    if(!high)for(const v of [.15,.358]){
       g.box(0,v,.044,w-.02,.149,.013,deep,Tex.Wood)
       g.box(0,v,.051,w-.046,.13,.018,0x89bcaf,Tex.Wood)
       if(fine)g.box(0,v+.052,.063,w-.052,.016,.009,light)
    }
    const q=high?1:1/sqrt(3),pitch=high?.063:w*.25
    if(!high)for(let j=-1;j<=1;j++)latticeBar(g,j*pitch,y,j*pitch,y+h,.026,r,.039,jade)
    for(const k of [-1,1])for(let i=0;i<(h+w*q)/(2*q*pitch);i++){
       const a=2*q*pitch*(i+.321)
       const l=max(0,(a-h)/q),u=min(w,a/q)
       if(u-l<.017)continue
       const x=k*(l-w/2),v=y+a-q*l,t=k*(u-w/2),b=y+a-q*u
       latticeBar(g,x,v,t,b,.027+.002*k,r,.039,jade)
       if(fine&&!high)latticeBar(g,x,v+.007,t,b+.007,.031,.005,.006,light)
    }
 },10)
}
export const division=screen(false),transom=screen(true)

// A-102 gives both diameters and the height of the square base.
// The frustum starts where the 200 mm stone ends.
export const privyPost=carving('자정전 평주와 방형 초석',(g,near)=>{
   g.box(0,.1,0,.837,.2,.837,0xd1c6b2,Tex.Granite,.59,.203)
   g.lathe(0,0,0,[[.217,.198],[.202,4.23]],near?24:10,0xa43d2e,Tex.Post)
   if(!near)return
   g.lathe(0,0,0,[[.221,.2],[.22,.258]],24,0x80372e,Tex.Wood)
   g.lathe(0,0,0,[[.209,3.845],[.208,4.152]],24,0xffffff,Tex.Eave)
},15)

// A-103. One wide recessed panel with a single joint. Five bars
// across the width give six lights. Leave the lowest three rows dark.
export const straightLeaf=carving('자정전 네 짝 띠살문',(g,fine)=>{
   const W=.8,H=3.131,low=.611,high=3.039,a=.325,h=high-low,v=low+h*3/20
   g.box(0,(high+v)/2,-.029,a*2,high-v,.017,0xfff8db,Tex.Hanji)
   g.box(0,(v+low)/2,-.026,2*a,v-low,.019,0x2e2621,Tex.Wood)
   const color=0x84b594
   for(const y of [.041,.554,H-.046])g.box(0,y,0,2*a,.106,.084,color,Tex.Wood)
   for(const y of [.176,.396])g.box(0,y,.023,2*a,.218,.024,0x8cba9a,Tex.Wood)
   if(fine)for(const r of [.074,.51,.607,high])g.box(0,r,.045,2*a,.013,.011,light)
   for(const k of [-1,1]){
      const x=k*(W/2+a)/2
      g.box(x,H*.5,0,W/2-a,H,.088,color,Tex.Wood)
      if(fine){
         g.box(k*a,H/2,.044,.014,H-.13,.013,light)
         for(const y of [.038,.568,H-.045]){
            g.box(k*.212,y,.048,.117,.016,.019,ink,Tex.Iron)
            boss(g,k*.206,y,.059,.021,.009,7)
         }
         for(const y of [.286,1.826]){
            const len=y<1?.261:1.184
            g.box(x,y,.049,.014,len,.009,deep,Tex.Iron)
            for(const sign of [-1,1])boss(g,x,y+sign*len*.37,.054,.012,.008,6)
         }
      }
   }
   for(let i=1;i<6;i++)g.box(a*(i/3-1),(low+high)/2,.013,.022,h+.02,.059,jade,Tex.Wood)
   for(let j=1;j<20;j++){
      const y=low+j*h/20
      g.box(0,y,.014,2*a,.023,.054,color,Tex.Wood)
      if(fine)g.box(0,y+.009,.043,2*a,.006,.005,light)
   }
},12)

// A-111. Two tiers at 310 mm intervals between the outer purlin
// and the post axis. The apron is almost white in the corner photo.
export const sweptWing=carving('자정전 쇠서와 흰 보아지',(g,fine)=>{
   const frost=0xd4ede1,blue=0x2a4d53,dark=0x294638,sage=0x66a488
   const foot:Section[]=[[.05,-.365,.032],[.174,-.356,.032],[.319,-.329,.032],
     [.364,-.259,.032],[.376,-.209,.032],[.446,-.201,.032],[.531,-.147,.032],
     [.543,-.079,.032],[.511,-.018,.032]]
   board(g,foot,0,.163,false,Tex.Wood,Tex.ArmEdge,frost,.99,blue)
   if(fine)for(const k of [-1,1]){
      ear(g,.082,-.168,.271,.137,.109,k,blue,.012,1.237)
      ear(g,.082,-.095,.448,.098,.082,k,blue,.009,1.254)
   }
   stool(g,0,-.028,.004,.444,.217,.389,fine)
   for(let i=0;i<2;i++){
      const y=.131+.294*i,z=.873+.105*i
      const src:Section[]=[[-.243,.003,.289],[.235,.003,.289],[.345,0,.288],
           [.477,.033,.274],[.552,.093,.249],[.605,.126,.23],[.694,.141,.221],
           [.774,.149,.226],[.841,.167,.237],[.921,.214,.27],[.963,.25,.318],[1,.331,.351]]
      const part=src.filter((_,i)=>fine||i===0||i===11||i%2===0).map(([u,a,b]):Section=>[z*u,y+a,y+b])
      board(g,part,0,.141,false,Tex.Wood,Tex.ArmEdge,sage,1,dark)
      const u=.312*(i+1)
      cheomcha(g,y+.137,u,.843+.259*i,.164,.161,fine)
      if(fine)for(const k of [-1,1]){
         stool(g,k*(.295+i*.147),y+.27,u,.177,.125,.176,true)
         ear(g,.071,y+.142,.44,.084,.095,k,dark,.013,1.195)
         bead(g,t=>[k*.071,y+.23-.066*sin(2.756*t)+.112*t**4,z*(.446+.539*t)],[k,0,0],.012,18,dark)
         bead(g,t=>[k*.071,y+.076+.058*t+.174*t**3,z*(.464+.513*t)],[k,0,0],.01,16,0xf4bc86)
         g.box(k*(.31+i*.09),y+.201,u+.083,.083,.119,.011,0xffffff,Tex.CrossEnd)
      }
   }
   cheomcha(g,.688,.033,1.183,.168,.209,fine)
   g.box(0,.74,.339,.183,.159,.904,0xffffff,Tex.Cheomcha)
   g.box(0,.813,.528,.896,.091,.326,0xffffff,Tex.CrossEnd)
},13)

// The green lattices in the portrait hall have three closely spaced
// bands of horizontal bars and two kick panels, unlike the privy hall.
export const sash=carving('태령전 띠살과 두 궁창',(g,near)=>{
   const sea=0x519d86,rim=0x78cbb1,W=.593,H=2.053,a=.241,low=.631,high=2.008
   const strip=(x:number,y:number,z:number,w:number,h:number,d:number,col:number)=>
      g.box(x,y,z,w,h,d,col,Tex.Wood)
   g.box(0,(high+.881)/2,-.029,2*a,high-.881,.025,0xe9eedb,Tex.Hanji)
   strip(0,(low+.881)/2,-.028,2*a,.25,.028,0x281e1c)
   for(const k of [-1,1]){
      strip(k*(W/2+a)/2,H/2,.001,W/2-a,H,.082,sea)
      if(near)strip(k*a,H/2,.04,.008,H-.097,.016,rim)
      for(const h of [.031,.312,.592,H-.032]){
         // Small butterfly hinges straddle pairs of stiles.
         g.box(k*(W*.5-.034),h,.048,.065,.079,.022,ink,Tex.Iron)
         g.box(k*(W*.5-.065),h,.05,.087,.048,.019,ink,Tex.Iron)
         if(near)for(const u of [.027,.097])boss(g,k*(W/2-u),h,.059,.009,.005,6)
      }
   }
   for(const v of [.035,.303,.594,H-.024])strip(0,v,0,2*a+.002,.068,.081,sea)
   for(const y of [.165,.442]){
      strip(0,y,.011,2*a,.238,.035,deep)
      strip(0,y,.024,2*a-.047,.186,.024,0x76bc9b)
      if(near)strip(0,y+.094,.034,2*a-.044,.014,.015,rim)
   }
   for(let i=-4;i<=4;i++)strip(i*.0482,(low+high)/2,.018,.016,high-low,.049,sea)
   for(const y of [low,1.191,1.736])for(let j=0;j<6;j++){
      strip(0,y+.048*j,.018,2*a,.017,.048,sea)
      if(near&&j===5)strip(0,y+.048*j+.007,.042,.482,.009,.008,rim)
   }
},11)

// Square timber, squared-off shoulder, two rising tips. The edge of
// the long upper arm is red and the tip is picked out in blue.
export const shrineWing=carving('태령전 익공 채화',(g,near)=>{
   const edge=0x294d42,green=0x52aa84
   const bottom:Section[]=[[.12,-.47,.097],[.219,-.45,.116],[.257,-.304,.137],[.263,-.264,.148],
     [.321,-.21,.137],[.412,-.067,.137],[.45,.062,.111]]
   board(g,bottom,0,.134,false,Tex.CloudArm,Tex.ArmEdge,0xffffff,.93,edge)
   stool(g,0,-.052,.022,.365,.197,.358,near)
   for(const j of [0,1]){
      const y=j*.277-.078
      const run:Section[]=[[-.16,y,y+.29],[.228,y-.011,y+.31],[.296,y-.032,y+.28],
         [.331,y+.023,y+.248],[.386,y+.054,y+.253],[.441,y+.096,y+.26],
         [.48,y+.104,y+.266],[.532,y+.178,y+.308],[.586,y+.267,y+.352],[.601,y+.322,y+.368]]
      board(g,run,0,.126,false,Tex.ArmSide,Tex.ArmEdge,0xffffff,.988,edge)
      if(near)for(const k of [-1,1]){
         ear(g,.064,y+.114,.258,.114,.104,k,edge,.024,1.244)
         ear(g,.065,y+.114,.258,.114,.104,k,green,.013,1.244)
         bead(g,t=>[k*.063,y+.152+.144*t*t,.318+.244*t],[k,0,0],.024,14,0x507daa)
      }
   }
   cheomcha(g,.128,.033,.917,.155,.165,near)
   for(const k of [-1,1])stool(g,k*.311,.244,.013,.151,.111,.173,near)
   cheomcha(g,.355,.061,1.104,.166,.189,near)
   g.box(0,.548,.165,.21,.159,.74,0xffffff,Tex.Cheomcha)
   if(near)g.box(0,.554,.538,.206,.183,.031,0xffffff,Tex.CrossEnd)
},11)
