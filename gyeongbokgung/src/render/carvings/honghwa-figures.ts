import type {Brush} from '../brush'
import {Tex} from '../palette'
import {tablet} from './chwidu'
import type {V3,Building} from '../../plan'
import {Stone} from '../sculpt'
import {carving,curl,frame,finishBlock,ridge,type Local} from './chisel'
import {animalFace,face,subjects,type Doll} from './japsang'
import type {Ceramics} from '../roofs'

const {sin,cos}=Math
// Honghwamun, measured plates 463 and 464. The foremost figure on
// each of the four upper hips is the tall type with an open seat and
// a long train down the spine. The NE lower figure crouches much lower.
function monk(tall:boolean){
 return carving('홍화문 대당사부 '+(tall?'마':'나'),(g,fine)=>{
    const s=new Stone([-.58,-.211,-.644],[1.16,1.622,1.322],fine?.0152:.082)
    if(fine)s.reduction=(_x,y)=>y<.611?2:1
    const b=frame(s)
    const size=tall?1.031:1.18
    const skull=frame(s,[0,tall?.831:.734,tall?.045:-.016],0,tall?.072:-.071,size)
    face(skull,fine,true)
    if(tall){
       // Upturned brim and two little tabs, knotted tunic and bare legs.
       skull.oval(0,.145,.052,.199,.023,.18,.004,0,-.133)
       for(const k of [-1,1]){
          skull.oval(k*.072,.193,0,.044,.047,.054,.002)
          b.pen(.018,[k*.103,.708,-.061,.055],[k*.179,.592,-.221,.048],[k*.159,.45,-.214,.056])
       }
       b.pen(.047,[0,.28,-.15,.123],[0,.608,-.163,.178],[0,.733,-.098,.147])
       b.oval(0,.582,-.025,.214,.159,.154,.033)
       b.pen(.014,[0,.486,-.237,.098],[0,.032,-.271,.071])
       b.oval(0,.046,-.262,.182,.056,.118,.007)
       for(const k of [-1,1]){
          const a=frame(s,[k*.143,0,0])
          a.pen(.014,[0,.054,.157,.069],[0,.333,.126,.089],[-.034*k,.371,-.114,.1])
          a.oval(0,.036,.206,.087,.061,.124,.013)
          a.pen(.03,[.044*k,.649,-.026,.092],[.063*k,.449,-.053,.064],
            [.044*k,.403,.118,.047],[.039*k,.283,.188,.051])
          a.oval(.06*k,.491,-.019,.087,.028,.098,.004)
          if(!fine)continue
          for(let j=-1;j<=1;j++){
             const x=(.037+.026*j)*k
             a.pen(.002,[x,.337,.214,.015],[x,.244+.016*j*j,.213,.012])
          }
          for(let i=0;i<3;i++)a.oval(-k*(.021+i*.043),.675-.015*i,-.008,.02,.019,.021,-.002)
       }
    }else{
       b.oval(0,.261,.023,.342,.233,.328,.026)
       b.oval(0,.44,-.037,.364,.238,.193,.045)
       b.oval(0,.095,-.084,.377,.118,.241,.019)
       for(const k of [-1,1]){
          b.pen(.057,[k*.109,.599,-.031,.132],[k*.352,.45,-.014,.133],[k*.416,.316,.098,.061])
          b.pen(.041,[k*.119,.22,-.11,.12],[k*.277,.182,.134,.1],[k*.277,.066,.277,.086])
          b.oval(k*.303,.053,.231,.128,.072,.131,.021)
          if(fine){
             for(let j=0;j<3;j++)b.pen(.003,[k*(.351+.031*j),.337,.102,.018],[k*(.357+.031*j),.261,.166,.014])
             for(let j=0;j<2;j++)b.oval(k*.143,.416-.086*j,.221,.102,.019,.074,.002)
          }
       }
    }
    finishBlock(g,s,fine,()=>{
       const max=tall?.125:.232
       for(let i=0;i<4;i++)ridge(g,s,t=>b.front(max*(2*t-1),(tall?.633:.39)-i*.067+.029*cos(9.7*t)),.011,12,.85,.081)
       for(let j=-2;j<=2;j++)ridge(g,s,t=>b.front(.043*j,(tall?.614:.604)-.171*t),.011,9,.89,.13)
    })
 },10.5)
}
const tall=monk(true)
export const squat=monk(false)


function spots(h:Local,y:number,z:number,r:number){
 for(const k of [-1,1]){
    h.oval(k*r,y,z,.033,.043,.037,.006)
    h.oval(k*(r+.027),y,z,.021,.024,.018,-.004)
 }
}
function beast(back:boolean,low=false){
 return carving('홍화문 '+(back?'저팔계 마':'사화상 '+(low?'가':'나')),(g,fine)=>{
    const s=new Stone([-.332,-.186,-.731],[.664,1.512,1.48],fine?.0139:.078)
    const b=frame(s)
    const z=back?-.087:low?.112:.197,h=back?.604:.471
    const head=frame(s,[0,back?.788:low?.674:.623,z],0,back?-2.369:low?-.229:.601,low?1.372:1.161)
    animalFace(head,fine,back?.13:.092,-.103)
    b.oval(0,.135,-.216,.134,.19,.144,.028)
    b.oval(0,.048,-.228,.146,.09,.199,.016)
    b.pen(.046,[0,.125,-.229,.129],[0,h*.831,-.189,.146],[0,h,.011,.161])
    b.pen(.038,[0,h-.084,.017,.144],[0,h*.563,.148,.079],[0,.032,.316,low?.046:.071])
    b.oval(0,.036,.309,.093,.065,.089,.008)
    if(back){
       b.oval(0,.721,.066,.159,.176,.161,.034)
       b.pen(.021,[0,.849,-.024,.064],[0,.776,.137,.105],[0,.609,.165,.104])
       b.pen(.044,[0,.646,.138,.087],[0,.132,.309,.052])
    }else{
       b.pen(.042,[0,h-.063,-.219,.127],[0,h+.081,-.076,.147],[0,h+.162,z,.143])
       for(let j=0;j<6;j++){
          const a=.24+j*.555
          head.oval(0,.161*sin(a),.145*cos(a),.061,.047,.045,.009)
       }
    }
    if(fine){
       for(const [y,z,r] of [[.191,-.214,.126],[.295,-.219,.126],[h*.869,-.076,.13],[h+.038,.021,.141]])spots(b,y,z,r)
       for(let i=0;i<4;i++)b.oval(0,.112+.102*i,-.353+.018*i,.068,.034,.037,.007)
    }
    finishBlock(g,s,fine,()=>{
       for(const k of [-1,1]){
          ridge(g,s,t=>b.side(k,h*(1-.88*t),.038+.241*t+.029*cos(t*8.92),.366,.367),.014,11)
          ridge(g,s,t=>{
             const [x,y]=curl(t,-.421)
             return b.side(k,.214+.092*y,-.249+.114*x,.377,.379)
          },.014,16,.789,.244)
       }
    })
 },10.5)
}
const pig=beast(true),lion=beast(false),lionUp=beast(false,true)

// Tables 4-65 and 4-66 in SE, NE, NW, SW order. Width (the short
// transverse axis), height and longitudinal length, in millimetres.
// Table 4-65 prints 1,246 for the NW dragon thickness. p.248 gives
// 212–266 for the whole set. Use 246 as a conjectural reading.
const {master,monkey,turned,high,low,bent,chest}=subjects
const row=(line:Doll[],dragon:V3,tosu:V3):Ceramics=>({line,dragon,tosu})
const lower=[
  row([[master,292,329,161],[monkey,73,267,242],[turned,78,232,183],[lionUp,96,230,220],[chest,73,276,185]],
    [.241,.316,.603],[.345,.37,.463]),
  row([[squat,297,293,204],[monkey,129,325,217],[turned,78,267,183],[lion,104,242,209],[high,68,319,229]],
    [.235,.318,.612],[.36,.28,.51]),
  row([[master,267,399,208],[monkey,73,267,242],[turned,78,267,183],[lion,104,242,209],[low,74,321,278]],
    [.246,.302,.506],[.326,.36,.495]),
  row([[master,310,387,161],[monkey,73,267,242],[turned,78,267,183],[lion,104,242,209],[low,74,321,278]],
    [.266,.25,.594],[.365,.33,.545])
]
const upper=[
  row([[tall,236,470,215],[monkey,85,310,240],[pig,138,399,272],[lion,104,242,209],[bent,134,281,227]],
    [.24,.335,.63],[.345,.345,.49]),
  row([[tall,236,470,215],[monkey,73,267,242],[turned,78,232,183],[lion,104,242,209],[low,104,267,253]],
    [.23,.38,.51],[.338,.325,.501]),
  row([[tall,236,470,215],[monkey,73,267,242],[pig,138,399,272],[lion,104,242,209],[high,68,319,229]],
    [.25,.34,.5],[.355,.325,.53]),
  row([[tall,236,470,215],[monkey,73,267,242],[pig,138,399,272],[lion,104,242,209],[high,85,295,230]],
    [.25,.38,.59],[.3,.31,.48])
]
// +z faces E and +x N in the gate frame.
const index=(x:number,z:number)=>z>0?x>0?1:0:x>0?2:3
export const lowerTiles=(x:number,z:number)=>lower[index(x,z)]
export const upperTiles=(x:number,z:number)=>upper[index(x,z)]


// Plate 465 shows two courses wrapping the roof and a rolled end
// reaching down over the ridge. A low dragon turns down the outer edge
// of the cheek. The spiral alone occupies most of the upper ear.
const dragonScroll=carving('취두 홍화문 용문과 말림',(g,fine)=>{
 const s=new Stone([-.224,-.113,-.636],[.448,1.172,1.212],fine?.0091:.042)
 if(fine)s.reduction=(x,y)=>Math.abs(x)<.085||y<.15?3:1
 const h=frame(s)
 tablet(s,.136,-.226,.256,.281,.557,.022)
 tablet(s,.408,-.211,.273,.291,.529,.032)
 h.oval(0,-.012,-.227,.327,.108,.219,-.015)
 h.oval(0,.512,.213,.128,.244,.201,.018,0,.247)
 h.oval(0,.718,.301,.137,.197,.173,.038,0,.168)
 h.oval(0,.551,.169,.122,.127,.239,.016,0,-.577)
 h.oval(0,.358,.256,.11,.077,.138,.017)
 for(const a of [-1,1]){
    // Raised sinuous body and the foot crossing the joint.
    const x=a*.124
    h.pen(.008,[x,.052,-.443,.052],[x,.189,-.364,.064],
       [x,.383,-.362,.053],[x,.431,-.302,.05],[x,.398,-.169,.05],[x,.417,-.013,.036])
    h.oval(x,.16,-.12,.049,.056,.082,.01,0,.234)
    h.oval(x+a*.036,.169,-.117,.021,.015,.014,-.004)
    h.pen(.004,[x,.136,-.108,.017],[x,.157,-.022,.023],[x,.131,.025,.009])
    h.pen(.006,[x,.404,-.269,.031],[x,.342,-.262,.031],[x,.303,-.288,.019],[x,.19,-.277,.02],[x,.179,-.244,.018])
    h.pen(.011,[x,.532,.17,.016],[x,.664,.11,.017],[x,.815,.179,.017],[x,.878,.311,.019])
 }
 finishBlock(g,s,fine,()=>{
    for(const a of [-1,1]){
       const side=(y:number,z:number)=>h.side(a,y,z,.213,.208)
       for(let j=0;j<2;j++)ridge(g,s,t=>{
          const [u,v]=curl(t,-1.58,1.637)
          return side(.734+v*(.181-.017*j),.311+u*(.168-.016*j))
       },.01,38,.885,.133)
       for(let i=0;i<3;i++){
          ridge(g,s,t=>side(.286+.14*t,.241+.04*i-.078*sin(t*1.77)),.013,10,.878,.193)
          ridge(g,s,t=>side(.158+.091*t+.052*i,-.183+.174*t+.019*sin(t*5.223)),.011,9)
          ridge(g,s,t=>side(.194-.063*t,-.257+.093*t-(.016+.066*t)*i),.011,8)
          ridge(g,s,t=>side(.181+.173*t+.027*i,-.402-.058*sin(2.92*t)),.01,9,.893,.1)
          for(let j=0;j<6;j++){
             const z=-.298+j*.045+.016*(i%2)
             ridge(g,s,t=>side(.407+.032*cos(z*17)+.026*(i+t-1.5),z-.019*sin(t*Math.PI)),.008,6)
             ridge(g,s,t=>side(.137+j*.048+.011*sin(t*Math.PI),-.369+.027*(i+t-1.5)),.008,6)
          }
       }
       ridge(g,s,t=>side(.274-.006*sin(t*Math.PI),-.486+.515*t),.008,19,.936,.046)
    }
 })
},13)
export function honghwaGuard(g:Brush,b:Building,p:V3,side:number,_:number,fine:boolean){
 const [x,y,z]=p
 const [w,h,d]=side<0?[.282,.92,.987]:[.276,.805,.927]
 const foot=b.survey!.ridgeSection![1]-h
 g.pin(x-side*.218,(foot+y)/2+.032,z,.68,Math.abs(foot-y)+.276,.204,0xaba497,Tex.Granite)
 g.pin(x-side*.451,foot+.157,z,.255,.431,.232,0xb8afa1,Tex.Granite)
 g.part(fine?dragonScroll.near:dragonScroll.far,x-side*d*.227,foot,z,w,h,d,0x89877d,Tex.White,1,1,-side*Math.PI/2)
}

