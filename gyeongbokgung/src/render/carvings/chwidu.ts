import type {V3,Building} from '../../plan'
import type {Brush} from '../brush'
import {Stone} from '../sculpt'
import {Tex} from '../palette'
import {carving,curl,finishBlock,frame,ridge} from './chisel'

const {min,max,hypot,sin,cos,PI,abs}=Math

// Three pieces of dark fired clay embracing the meeting of the two roof
// ridges. The face on the side looks back at the centre of the roof (+z).
export function tablet(s:Stone,y:number,z:number,w:number,h:number,d:number,r:number){
   s.tool([-w/2,y-h/2,z-d/2],[w/2,y+h/2,z+d/2],.003,(X,Y,Z)=>{
      const a=abs(X)-w/2+r,b=abs(Y-y)-h/2+r,c=abs(Z-z)-d/2+r
      return hypot(max(0,a),max(0,b),max(0,c))+min(0,max(a,b,c))-r
   })
}
type Span=[number,number,number,number,number,number,number,number]
const body:Span[]=[
   [.242,.755, .032,.801,-.179,.685, .18,.472],
   [.18,.472, .414,.328,.235,.199,-.082,.445],
   [-.082,.445,-.258,.583,-.319,.77,-.2,.988],
   [-.2,.988,-.063,1.212,-.29,1.277,-.307,1.459],
   [-.307,1.459,-.341,1.719,-.133,1.592,-.043,1.453]
]
function curve([x,y,a,b,c,d,u,v]:Span,t:number){
   const f=1-t,p=f*f*f,q=3*f*f*t,r=3*f*t*t,h=t*t*t
   return [p*x+q*a+r*c+h*u,p*y+q*b+r*d+h*v]
}
const pos=(u:number)=>{
   const i=max(0,min(body.length-1,Math.floor(u)))
   const [z,y]=curve(body[i],u-i)
   const [a,b]=curve(body[i],u-i+.004),len=hypot(a-z,b-y)||1
   const r=(.101+.009*sin(PI*u))*(1-.71*(u/5)**3)
   return {z,y,r,dx:(a-z)/len,dy:(b-y)/len}
}
const great=carving('취두 삼단',(g,fine)=>{
   const s=new Stone([-.396,-.106,-.663],[.792,1.95,1.342],fine?.0142:.058)
   if(fine)s.reduction=(x,y,z)=>abs(x)<.142||z<-.352||y<.162?3:y<.595||y>1.25?2:1
   const h=frame(s)
   // Rebate under the ridge, outlined roll on the foot and the two
   // horizontal seams. The third part has its own return at the back.
   tablet(s,.35,.195,.382,.699,.727,.029)
   tablet(s,.087,.195,.432,.053,.727,.019)
   tablet(s,.966,-.214,.387,.535,.667,.043)
   tablet(s,.769,.037,.389,.16,.923,.037)
   tablet(s,1.483,-.103,.392,.446,.684,.053)
   tablet(s,1.237,-.161,.315,.093,.477,.027)
   h.oval(0,.812,.301,.18,.13,.128,.049,0,-.287)
   h.oval(0,.801,.426,.145,.079,.133,.034,0,-.168)
   h.oval(0,.866,.514,.139,.082,.071,.024)
   h.oval(0,.715,.348,.311,.051,.203,-.009,0,-.072)
   h.pen(.023,[0,.566,.299,.062],[0,.587,.467,.052],[0,.631,.527,.034])
   h.pen(.014,[0,.868,.123,.073],[0,.98,.047,.042],[0,1.125,.063,.025])
   h.oval(0,1.135,.059,.088,.064,.071,.021)
   for(const k of [-1,1]){
      h.oval(k*.166,.877,.329,.063,.077,.08,.023)
      h.oval(k*.209,.877,.333,.048,.054,.059,-.009)
      h.oval(k*.204,.871,.332,.043,.04,.04,.012)
      h.oval(k*.244,.878,.339,.014,.017,.016,.003)
      h.oval(k*.124,.861,.539,.042,.035,.035,-.006)
      h.pen(.018,[k*.178,.917,.381,.031],[k*.179,.966,.297,.036],[k*.184,.897,.178,.022])
      h.pen(.011,[k*.146,.631,.462,.028],[k*.154,.78,.47,.011])
      h.pen(.007,[k*.137,.801,.277,.026],[k*.149,.656,.296,.008])
      h.pen(.014,[k*.172,.822,.216,.029],[k*.203,.934,.031,.024],
         [k*.206,1.011,-.018,.015],[k*.195,1.12,.02,.006])
      for(let j=0;j<5;j++){
         const n=fine?11:4
         for(let i=1;i<=n;i++){
            const a=pos(j+(i-1)/n),b=pos(j+i/n)
            h.pen(.014,[k*.171,a.y,a.z,a.r],[k*.171,b.y,b.z,b.r])
         }
      }
      if(!fine)continue
      for(let i=0;i<4;i++){
         const z=.232+.065*i
         h.pen(.006,[k*.142,.76,z,.016],[k*.148,.706,z,.012])
         h.pen(.006,[k*.139,.622,z,.019],[k*.137,.676,z,.011])
      }
      for(let i=0;i<6;i++){
         const z=-.118+.122*i
         h.oval(.205*k,.043,z,.022,.022,.022,.007)
      }
      h.oval(k*.191,1.515,.094,.043,.057,.056,.014)
      h.pen(.008,[k*.194,1.561,.097,.021],[k*.195,1.601,.051,.014],[k*.193,1.581,.006,.006])
      for(let j=0;j<2;j++){
         const y=.636+.209*j,z=.11-.367*j
         const knee=j?-.384:.232
         h.pen(.017,[k*.233,y,z,.05],[k*.227,y+.159,knee,.046],
            [k*.229,y+.207,knee+.011,.039])
         for(const v of [-1,0,1]){
            h.pen(.004,[k*.23,y+.204,knee,.026],[k*.252,y+.267,knee+.041*v,.016],[k*.189,y+.302,knee+.076*v,.006])
         }
      }
   }
   if(fine)for(const x of [-.13,0,.13])h.oval(x,.044,.555,.019,.019,.017,.007)
   finishBlock(g,s,fine,g=>{
      for(const k of [-1,1]){
         const side=(y:number,z:number)=>h.side(k,y,z,.361,.355)
         // Alternating scalloped rows of scales, laid normal to the spine.
         for(let i=0;i<51;i++){
            const station=.119+i*.094
            for(let j=0;j<(i%2?4:3);j++){
               const w=i%2?.208:.268,f=(j-(i%2?1.5:1))*2*w
               ridge(g,s,t=>{
                  const {z,y,dx,dy,r}=pos(station-.043*sin(t*PI))
                  const b=r*(f+w*(t*2-1))
                  return side(y-dx*b,z+dy*b)
               },.0095,5,.928,.036)
            }
         }
         for(let i=0;i<5;i++){
            for(const edge of [-1,1])ridge(g,s,t=>{
               const {z,y,dx,dy,r}=pos(i+t)
               return side(y-dx*r*edge*.796,z+dy*r*edge*.796)
            },.011,24,.846,.13)
         }
         for(const [y,z,R] of [[.181,.443,.094],[.231,.186,.111],[.177,-.064,.092],[1.131,.031,.058],[1.361,.058,.089],[1.519,.134,.056],[1.161,-.411,.072]]){
            ridge(g,s,t=>{
               const [u,v]=curl(t,-1.39,1.208)
               return side(y+R*v,z+R*u)
            },.017,18,.911,.41)
         }
         for(let j=0;j<3;j++)ridge(g,s,t=>side(.802+.028*j-.067*sin(PI*t),.533-.33*t),.013,20,1.01,.408)
         ridge(g,s,t=>side(.865+.059*sin(2*PI*t),.334+.066*cos(2*PI*t)),.012,18,.886,.081)
         ridge(g,s,t=>side(.709,.551-.851*t),.014,38,.957,.082)
         for(let j=0;j<10;j++){
            const {z,y,dx,dy,r}=pos(.406+j*.279)
            for(const edge of [-1,1])ridge(g,s,t=>{
               const u=edge*r*(.826+.565*t+.104*sin(t*5))
               return side(y+dy*.136*t-u*dx,z+dx*.136*t+u*dy)
            },.017,8,.942,.908)
         }
         for(let j=0;j<3;j++)ridge(g,s,t=>side(.113+.021*j+.031*sin(t*PI*5.7),.536-.671*t),.011,22,.99,.079)
         for(let j=0;j<3;j++)ridge(g,s,t=>side(.621-.032*j-.03*sin(PI*t),.511-.229*t),.011,18)
         for(let j=0;j<3;j++)ridge(g,s,t=>side(.811+j*.033+.141*t,.208-.263*t+.021*sin(t*11.56)),.012,17)
         for(let j=0;j<3;j++)ridge(g,s,t=>side(1.407+.061*j+.055*sin(PI*t),.022-.233*t),.012,19)
         for(const [z,y,u,v] of [[-.395,1.232,-.391,1.056],[.214,1.46,.173,1.269],[.214,1.663,-.395,1.663]]){
            ridge(g,s,t=>side(y+(v-y)*t,z+(u-z)*t),.014,14,.989,.17)
         }
         for(let j=0;j<3;j++)ridge(g,s,t=>h.front(k*(.146*t+.023),.161+j*.044+.026*sin(PI*2*t)),.011,18)
      }
   },([x,y,z])=>y>.638&&y<.768&&z>.217||abs(x)<.176&&y>.112?.761:.986)
},17)

// Sajeongjeon, 162. A low saddle with the tightly rolled end pointing
// toward the middle. The western face retains a fuller scaly design.
function rolled(scales:boolean){
   return carving(scales?'취두 말림 비늘':'취두 말림 선각',(g,fine)=>{
      const s=new Stone([-.194,-.101,-.472],[.388,.996,.921],fine?.0086:.038)
      if(fine)s.reduction=(x,y)=>abs(x)<.063||y<.337?3:1
      const h=frame(s)
      tablet(s,.173,-.05,.194,.351,.619,.019)
      tablet(s,.41,-.131,.199,.246,.479,.043)
      h.oval(0,.541,.133,.117,.186,.219,.038,0,-.271)
      h.oval(0,.471,.044,.11,.124,.223,.061,0,-.441)
      h.oval(0,.002,-.125,.223,.106,.141,-.011)
      for(const k of [-1,1]){
         h.pen(.007,[.096*k,.45,-.279,.018],[.101*k,.444,-.086,.03],
             [.096*k,.509,.039,.038],[.105*k,.602,.113,.039],[.09*k,.616,.197,.033])
         h.oval(.103*k,.535,.214,.036,.058,.062,.009)
         if(scales){
            h.oval(.099*k,.232,.061,.041,.064,.12,.014)
            h.oval(.126*k,.246,.099,.023,.021,.026,-.004)
            h.pen(.006,[k*.091,.274,.159,.021],[k*.106,.312,.079,.027],[k*.117,.304,.015,.012])
            h.pen(.011,[k*.098,.221,.025,.019],[k*.119,.298,-.059,.016],[k*.103,.273,-.173,.012])
         }
      }
      finishBlock(g,s,fine,g=>{
         for(const k of [-1,1]){
            const side=(y:number,z:number)=>h.side(k,y,z,.193,.191)
            for(const a of [.347,.372])ridge(g,s,t=>side(a-.016*sin(t*PI),-.337+t*.548),.009,13,.926,.06)
            ridge(g,s,t=>{
               const [x,y]=curl(t,-1.71,-1.218)
               return side(.546+y*.16,.162+.168*x)
            },.013,26,.946,.202)
            for(let j=0;j<2;j++)ridge(g,s,t=>side(.505+.021*j-.092*cos(PI*t),-.306+t*.426),.011,22,.994,.427)
            if(scales){
               for(let j=0;j<15;j++){
                  const a=j/15
                  ridge(g,s,t=>side(.446-.037*cos(a*PI)+.136*a**2+.061*(t-.5),
                      -.294+a*.434-.014*sin(PI*t)),.005,7,.908,.11)
               }
               for(let j=0;j<4;j++)ridge(g,s,t=>side(.187+.033*j-.031*sin(PI*t),-.284+t*.476),.011,19,.9,.118)
            }
            for(let j=0;j<3;j++)ridge(g,s,t=>side(.283+t*.11,-.296+j*.233),.009,9,.974,.271)
         }
      })
   },12)
}
const curling=rolled(true),plain=rolled(false)
export function chwidu(g:Brush,b:Building,p:V3,side:number,ridge:number,fine:boolean){
   const full=b.id==='근정전'||b.id==='경회루'
   const height=b.survey?.chwidu??(full?1.716:b.id==='사정전'?.732:b.form==='arch'||b.form==='stacked'?.812:.632)
   const crest=full?great:side<0?curling:plain
   const d=b.survey?.crestDepth??(full?1.121:.982*height),w=b.survey?.crestWidth??(full?.5:.32*height)
   const angle=-side*PI/2
   const [x,y,z]=p
   const bottom=b.survey?.ridgeSection?b.survey.ridgeSection[1]-height:y+(full?-.363:.329)*ridge
   const apron=bottom-y+.173
   g.pin(x-side*d*.408,(bottom+y-.133)*.5,z,d*.746,apron,w*.697,0x54544e,Tex.Granite)
   g.part(fine?crest.near:crest.far,x-side*d*.294,bottom,z,w,height,d,b.survey?.glaze?0x315a5c:0x686961,Tex.White,1,1,angle)
}
