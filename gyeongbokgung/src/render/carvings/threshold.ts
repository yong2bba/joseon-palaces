// Injeongmun, 2010 survey p.469. The animal is the short, deep terminal
// on the end of a sloping coping. Its paws bear on the lowest riser.
// A deep gap below a projecting upper lip, small flattened teeth,
// a rolled mane, and three blunt toes on each foot (KHS im‑8‑1).
import {windHole} from './banquet-rail'
import {Stone} from '../sculpt'
import {carving,frame,ridge,curl,finishBlock} from './chisel'
const {sin,cos,abs,max,PI}=Math

export const airLight=carving('인정문 판문 위 머름',(g,fine)=>{
 windHole(g,1,.414,.102,.352,.103,fine,0x803528,true)
},10)

export const jaw=carving('인정문 소맷돌 서수',(g,fine)=>{
 const s=new Stone([-.514,-.115,-.576],[1.028,1.254,1.289],fine?.016:.058)
 const v=frame(s)
 s.tool([-.425,-.071,-.52],[.425,1.035,.132],.023,(x,y,z)=>
   max(abs(x)-.195,abs(y-.432)-.271,abs(z+.266)-.104)-.161)
 v.oval(0,.562,-.073,.354,.408,.294,.043)
 v.oval(0,.551,.113,.328,.312,.214,.047)
 v.oval(0,.617,.297,.36,.169,.255,.033,0,-.126)
 v.oval(0,.32,.266,.364,.127,.308,.018,0,-.084)
 v.oval(0,.211,.075,.285,.148,.317,.03)
 v.oval(0,.501,.389,.294,.057,.219,-.025)
 for(const a of [-1,1]){
   v.oval(.221*a,.715,.074,.14,.132,.13,.024)
   v.pen(.022,[a*.039,.721,.149,.064],[a*.113,.802,.116,.082],
     [a*.236,.825,.054,.074],[a*.308,.786,-.064,.043])
   v.oval(.117*a,.712,.428,.142,.099,.121,.019)
   v.oval(.229*a,.13,.117,.183,.14,.408,.042)
   v.oval(.221*a,.108,.41,.173,.135,.143,.027)
   v.oval(.298*a,.641,-.123,.095,.186,.146,.021)
   for(let j=0;j<3;j++){
      v.oval(a*.317,.296+j*.213,-.216+j*.041,.095,.131,.11,.032)
      v.oval(a*(.122+.104*j),.095,.466-.023*j,.063,.121,.115,.011)
   }
   if(!fine)continue
   v.oval(.135*a,.736,.519,.057,.034,.048,-.012,-a*.237)
   v.oval(.252*a,.713,.153,.083,.052,.073,-.011)
   v.oval(.247*a,.709,.129,.055,.047,.06,.009)
   v.oval(.246*a,.709,.182,.021,.02,.02,-.007)
   v.oval(.279*a,.484,.357,.037,.086,.047,.013)
   for(let i=0;i<3;i++)v.oval(a*(.047+.089*i),.54,.451-.018*i,.046,.062,.047,.009)
   for(let i=1;i<3;i++)v.oval(.104*a*i,.406,.417,.04,.043,.05,.007)
   for(let i=0;i<2;i++){
      const x=a*(.17+.105*i)
      v.pen(-.008,[x,.166,.548-.022*i,.015],[x,.118,.56-.022*i,.015],[x,.01,.538-.022*i,.014])
   }
 }
 if(fine)s.reduction=(_x,y,z)=>z>.376&&y>.362&&y<.59?1:2
 finishBlock(g,s,fine,()=>{
    for(const a of [-1,1]){
       // Swirling locks beside the cheek and below the ear.
       for(const [u,h,r] of [[-.226,.319,.113],[-.14,.534,.103],[-.234,.756,.104],[.072,.589,.101]])
          ridge(g,s,t=>{
             const [p,q]=curl(t,PI*.451,1.27)
             return v.side(a,h+p*r,u+q*r)
          },.021,25,.843,.34)
       for(let j=0;j<2;j++){
          ridge(g,s,t=>v.side(a,.317+.04*j+.054*sin(t*PI),.117+t*.361),.016,16)
          ridge(g,s,t=>v.side(a,.07+.064*j+.047*sin(t*PI),-.121+t*.403),.015,14)
          ridge(g,s,t=>v.top(a*(.019+.067*j+.073*sin(PI*t)),-.327+.434*t),.016,17)
       }
       for(let i=0;i<4;i++){
          ridge(g,s,t=>v.side(a,.064+.126*t,-.07+.098*i+.037*t),.017,8)
       }
       ridge(g,s,t=>v.front(a*(.076+.234*t),.371-.061*sin(t*PI),.657),.016,13)
       ridge(g,s,t=>v.front(a*(.031+.262*t),.565-.023*sin(t*PI),.644),.013,13)
    }
 },([x,y,z])=>y>.407&&y<.547&&z>.156&&z<.46&&abs(x)<.323?.571:y<.21&&abs(x)<.071?.611:.979)
},7.5)
