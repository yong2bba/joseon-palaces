// Myeongjeongmun, 2010 survey, tables 4-37/38 and plates 542–544.
// The dimensions are kept in the order SE, NE, NW, SW. In particular
// the second dragon above a hip is not a copy of the one on the hip.
import type {V3,Building} from '../../plan'
import type {Brush} from '../brush'
import {Stone} from '../sculpt'
import {Tex} from '../palette'
import {carving,curl,frame,finishBlock,ridge} from './chisel'
import {chase} from './bronze'
import {subjects} from './japsang'
import {squat} from './honghwa-figures'
import {tablet} from './chwidu'
import {windHole} from './banquet-rail'
import type {Ceramics} from '../roofs'

const {master,monkey}=subjects
// Plate 542. The four animals have an open triangular web and a
// continuous foot. The third figure leans down over its front leg.
// The fourth carries a row of rounded bosses and the last a low crest.
function leaning(type:3|4|5){
 return carving('명정문 잡상 '+type,(g,fine)=>{
    const s=new Stone([-.247,-.127,-.576],[.494,1.284,1.203],fine?.013:.055)
    const h=frame(s),pig=type===3,dots=type===4
    const z=pig?.206:dots?.174:.216
    h.pen(.021,[0,.024,-.271,.117],[0,.038,-.406,.091])
    h.pen(.011,[0,.017,-.32,.056],[0,.014,.357,.061])
    h.pen(.023,[0,.059,-.355,.154],[0,.425,dots?-.297:-.278,.136],
      [0,.688,-.091,.126],[0,.878,z,.14])
    h.pen(.016,[0,.023,.349,.064],[0,.466,.283,.056],[0,.839,z+.023,.059])
    const head=frame(s,[0,.891,z+.063],0,pig?.827:dots?.283:.134)
    head.oval(0,.014,.01,.146,.129,.116,.017)
    head.oval(0,-.046,.104,.105,.088,.094,.013)
    head.oval(0,-.106,.139,.101,.011,.078,-.008)
    if(pig){
       head.oval(0,-.041,.17,.129,.046,.047,.009)
       for(const k of [-1,1])head.oval(k*.049,-.033,.217,.019,.026,.021,-.008)
    }else if(dots){
       for(let i=0;i<3;i++){
          const a=.883-i*.147,v=.044-i*.16
          h.oval(0,a,v,.053,.062,.048,.016)
       }
    }else{
       for(let j=0;j<3;j++)head.pen(.014,[0,.084,-.11*j,.043],[0,.15-.062*j,-.11*j-.036,.019])
    }
    for(const k of [-1,1]){
       head.oval(k*.104,.043,.054,.034,.041,.039,-.009)
       head.oval(k*.122,.043,.054,.023,.023,.024,.004)
       if(pig)head.oval(k*.092,.081,-.053,.043,.067,.051,.009)
    }
    finishBlock(g,s,fine,()=>{
       for(const k of [-1,1]){
          const face=(a:number,z:number)=>h.side(k,a,z,.302,.316)
          if(dots)for(const [a,v] of [[.824,.129],[.717,-.066],[.566,-.227]]){
             ridge(g,s,t=>face(a+.046*sin(PI*2*t),v+.048*cos(PI*2*t)),.012,19,.918,.042)
          }
          else for(let j=0;j<3;j++){
             ridge(g,s,t=>face(.051+j*.032+.021*sin(PI*t),-.393+.13*t),.007,10)
          }
       }
    })
 },10.4)
}
const turned=leaning(3),triangle=leaning(4),high=leaning(5),low=high
const hips:Ceramics[]=[
 {line:[[master,340,452,175],[monkey,102,331,300],[turned,105,333,270],[triangle,108,346,274],[high,113,360,270]],
  dragon:[.188,.415,.49],oldDragon:[.195,.345,.51],tosu:[.32,.36,.465]},
 {line:[[master,305,420,165],[monkey,104,360,277],[turned,110,348,273],[triangle,90,311,275],[low,88,345,263]],
  dragon:[.18,.383,.237],oldDragon:[.204,.35,.535],tosu:[.28,.32,.475]},
 {line:[[squat,270,388,303],[monkey,90,322,296],[turned,108,326,276],[triangle,95,322,280],[high,95,361,273]],
  dragon:[.17,.378,.407],oldDragon:[.187,.37,.48],tosu:[.288,.433,.458]},
 {line:[[squat,280,398,300],[monkey,110,338,276],[turned,110,348,274],[triangle,102,310,274],[high,106,370,276]],
  dragon:[.248,.367,.474],oldDragon:[.2,.325,.62],tosu:[.368,.402,.454]}
]
export const tiles=(x:number,z:number)=>hips[z>0?(x>0?1:0):(x>0?2:3)]

const {PI,sin,cos,abs}=Math
// The lower jaw runs down the white ridge. Above it a long, open
// mouth, a helical ear and a low horizontal ledge are all distinct.
const mask=carving('취두 명정문 운룡문',(g,fine)=>{
 const s=new Stone([-.21,-.081,-.571],[.42,1.267,1.18],fine?.0089:.041)
 if(fine)s.reduction=(x,y)=>abs(x)<.073||y<.115?3:y>.711?2:1
 const h=frame(s)
 tablet(s,.474,-.187,.224,.287,.601,.023)
 tablet(s,.735,-.158,.211,.233,.631,.017)
 tablet(s,.824,-.146,.216,.056,.637,.019)
 tablet(s,.837,.104,.204,.239,.21,.044)
 h.oval(0,.992,.096,.101,.146,.115,.057)
 h.oval(0,1.015,.194,.094,.111,.117,.009,0,.246)
 h.oval(0,.974,.213,.071,.043,.049,-.011)
 // A curled band projects from both cheeks of the central block.
 h.oval(0,.272,-.119,.118,.249,.141,.041,0,-.263)
 h.oval(0,.051,-.024,.105,.065,.162,.016,0,-.256)
 h.oval(0,.111,.119,.083,.066,.084,.018)
 h.oval(0,.488,.098,.131,.156,.218,.026)
 h.oval(0,.527,.303,.082,.064,.175,.027,0,.094)
 h.oval(0,.541,.446,.072,.053,.06,.008)
 h.oval(0,.396,.279,.132,.054,.252,-.009,0,.059)
 for(const a of [-1,1]){
    h.pen(.012,[a*.087,.562,-.011,.036],[a*.103,.665,-.041,.026],[a*.104,.702,-.114,.014])
    h.oval(a*.124,.538,.126,.031,.067,.081,-.009)
    h.oval(a*.128,.537,.126,.029,.05,.061,.008)
    h.oval(a*.149,.535,.147,.019,.027,.024,.004)
    h.pen(.008,[a*.119,.567,.234,.021],[a*.118,.619,.101,.031],[a*.108,.593,-.012,.027],
      [a*.103,.562,-.161,.019],[a*.101,.623,-.288,.009])
    h.pen(.012,[a*.107,.444,-.32,.021],[a*.116,.368,-.107,.028],[a*.122,.413,.019,.031],
      [a*.116,.454,.153,.023],[a*.086,.456,.322,.018],[a*.039,.45,.46,.014])
    h.oval(a*.047,.568,.399,.016,.017,.022,-.006)
    h.oval(a*.081,.443,.28,.017,.058,.019,.004)
    if(fine){
       for(let j=0;j<5;j++)h.oval(a*.061,.465,.203+.034*j,.013,.021,.012,.001)
       h.oval(a*.096,.248,-.079,.012,.04,.037,-.004)
    }
 }
 finishBlock(g,s,fine,()=>{
    for(const a of [-1,1]){
       const wall=(y:number,z:number)=>h.side(a,y,z,.222,.292)
       for(const [y,z,r] of [[1.016,.183,.122],[.533,.124,.067],[.417,-.138,.062],[.101,.047,.043]]){
          ridge(g,s,t=>{
             const [x,u]=curl(t,y>.8?-2.713:.31,y>.8?1.438:1.05)
             return wall(y+r*u,z+r*x)
          },.0086,29,.882,.25)
       }
       for(let i=0;i<4;i++){
          ridge(g,s,t=>wall(.347+.043*i+.158*t+.019*sin(7*t+i*.71),-.089-.371*t),.009,14,.846,.214)
          ridge(g,s,t=>wall(.177+.027*i-.117*t+.017*sin(t*PI),-.155+.288*t),.009,14)
       }
       ridge(g,s,t=>wall(.753+.028*sin(PI*t),-.449+.486*t),.009)
       ridge(g,s,t=>wall(.847+.211*t-.052*sin(t*PI),-.139+.2*t),.011,18)
       ridge(g,s,t=>wall(.609+.056*t-.036*sin(6*t),.174-.422*t),.0092,18)
       ridge(g,s,t=>wall(.534+.048*sin(t*PI*2),.128+.061*cos(t*PI*2)),.0076,18)
    }
 },([x,y,z])=>y>.338&&y<.465&&z>.185?.57:y>.496&&y<.57&&abs(x)>.137?.714:.986)
},14)
export function guard(g:Brush,b:Building,p:V3,side:number,_:number,fine:boolean){
 const hall=b.id==='명정전',s=b.survey!
 const [x,y,z]=p,w=hall?.315:side<0?.27:.285,h=hall?s.chwidu!:side<0?1.06:1.1
 const foot=s.ridgeSection![1]-(hall?h:1.1)
 g.pin(x-side*.294,(foot+y+.119)/2,z,.654,foot-y+.245,.262,0xaba69b,Tex.Granite)
 g.pin(x-side*.259,foot+.038,z,.477,.118,.294,0xa09985,Tex.Granite)
 // Connect the returning jaw to the descending ridge on each side.
 // The white plaster rises between the ridge end and the cheek.
 g.pin(x-side*.323,foot+.181,z,.274,.352,.308,0xbeb6a5,Tex.Granite)
 g.pin(x-side*.451,foot+.361,z,.318,.049,.337,0xaaa08e,Tex.Granite)
 g.part(fine?mask.near:mask.far,x-side*.141,foot,z,w,h,hall?s.crestDepth!:.96,0x777671,Tex.White,1,1,-side*PI/2)
}
export const vents=carving('명정문 궁창 풍혈',(g,fine)=>{
 windHole(g,1,.393,.105,.344,.093,fine,0x923d2e)
},13)

// Dong-A 2277 shows a curved outside cheek with a cloud in the hollow.
// The cheek itself is missing in 2010. The shape within it is conjectural.
export const clouds=carving('명정문 외소맷돌 구름',(g,fine)=>{
 const stone=0xe1d9c9,granite=0xd5cfbf,n=fine?16:6
 const arc=(t:number)=>.133+.861*Math.sqrt(1-.976*t*t)
 const face=(a:number,t:number,y:number):V3=>[a*.5,y,t-.5]
 for(let j=0;j<n;j++){
    const t=j/n,u=(j+1)/n,y=arc(t),z=arc(u)
    g.quad(face(-1,t,y),face(1,t,y),face(1,u,z),face(-1,u,z),stone,Tex.Granite,.285,.288)
    for(const a of [-1,1]){
       g.quad(face(a,t,.071),face(a,u,.071),face(a,u,z),face(a,t,y),granite,Tex.Granite,.132,.857)
    }
 }
 g.box(0,.077,0,1.126,.154,1.041,stone,Tex.Granite,.231,.174)
 const end=arc(1)
 g.box(0,end/2,.483,1,end,.038,stone,Tex.Granite,.411,.196)
 for(const a of [-1,1]){
    const line=(path:(t:number)=>number[],r=.018)=>{
       chase(g,t=>{const [z,y]=path(t);return [a*.509,y,z-.5]},r,n,0xada492,4,.114,Tex.Granite)
       if(fine)chase(g,t=>{const [z,y]=path(t);return [a*.531,y,z-.498]},r*.771,n,stone,5,.254,Tex.Granite)
    }
    line(t=>[t*.934,arc(t*.934)-.089],.012)
    for(const [z,y,r] of [[.326,.473,.126],[.516,.419,.108],[.238,.35,.071]]){
       line(t=>{const [x,v]=curl(t,.41,1.247);return [z+r*x,y+r*v]},.023)
    }
    line(t=>[.071+.198*t,.786-.203*t-.042*sin(5.18*t)],.025)
    line(t=>[.154+.222*t,.724-.166*t-.042*sin(3.94*t)],.018)
    line(t=>[.38+.441*t,.314-.088*t-.031*sin(8.311*t)],.025)
    line(t=>[.442+.363*t,.452-.147*t+.034*sin(8.183*t)],.013)
 }
},10)
