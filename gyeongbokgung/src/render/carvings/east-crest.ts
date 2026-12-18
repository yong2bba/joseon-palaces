import type {Building,V3} from '../../plan'
import type {Brush} from '../brush'
import {Tex} from '../palette'
import {Stone} from '../sculpt'
import {carving,curl,frame,finishBlock,ridge} from './chisel'
import {tablet} from './chwidu'
import {mask} from './tosu'

export const seonjeongSocket=mask(false,true)

const {abs,sin,cos,PI}=Math

// Injeongjeon 1998, fig.55. The base, fierce mask and upright scroll
// measure 435, 430 and 620 mm respectively. The scroll rises behind the
// muzzle. It returns to the middle of each side face in a tight curl.
const guard=carving('취두 인정전 권운과 용면',(g,fine)=>{
   const s=new Stone([-.286,-.084,-.566],[.572,1.674,1.155],fine?.012:.049)
   if(fine)s.reduction=(x,y)=>abs(x)<.087||y<.341?3:y>.929?2:1
   const h=frame(s)
   tablet(s,.218,-.262,.341,.45,.411,.017)
   tablet(s,.639,-.204,.342,.431,.521,.029)
   tablet(s,.85,-.194,.365,.033,.549,.011)
   h.oval(0,.173,-.048,.15,.247,.085,.03)
   for(let j=0;j<4;j++)h.oval(0,.384-.076*j,.019-.017*j,.163-.009*j,.069,.132-.021*j,.011)
   h.oval(0,.649,.049,.213,.219,.264,.034)
   h.oval(0,.777,.289,.137,.091,.225,.03,0,-.055)
   h.oval(0,.811,.417,.108,.069,.093,.019)
   h.oval(0,.505,.156,.172,.069,.214,.024)
   h.oval(0,.614,.286,.232,.076,.166,-.018,0,.123)
   h.oval(0,.579,.299,.196,.046,.094,-.009)
   // Clay coil and square iron fixing through its foot.
   tablet(s,.982,.069,.281,.261,.343,.037)
   h.oval(0,1.244,.134,.155,.237,.257,.094,0,-.165)
   h.oval(0,1.163,-.037,.159,.221,.163,.065,0,-.287)
   h.pen(.017,[0,.821,-.294,.027],[0,1.158,-.31,.021])
   h.oval(0,.939,-.319,.067,.047,.047,.015)
   for(const a of [-1,1]){
      h.oval(a*.192,.716,.047,.047,.073,.079,-.012)
      h.oval(a*.198,.708,.071,.037,.041,.041,.008)
      h.oval(a*.222,.717,.083,.014,.018,.017,.004)
      h.pen(.014,[a*.146,.729,.176,.027],[a*.185,.804,.117,.031],[a*.171,.778,-.053,.034],
       [a*.166,.821,-.191,.041],[a*.156,.854,-.176,.022])
      h.oval(a*.155,.75,-.155,.042,.101,.079,.017,.153*a,-.428)
      h.oval(a*.113,.808,.372,.048,.033,.047,-.008)
      h.pen(.011,[a*.162,.602,-.183,.031],[a*.182,.638,-.111,.032],[a*.182,.596,-.017,.034],[a*.17,.582,.127,.019])
      h.oval(a*.117,.686,.269,.012,.06,.016,.009)
      if(fine)for(let j=0;j<5;j++)h.pen(.004,[a*.124,.751,.23+j*.041,.011],[a*.105,.7,.225+j*.041,.005])
   }
   finishBlock(g,s,fine,g=>{
      for(const a of [-1,1]){
         const face=(y:number,z:number)=>h.side(a,y,z,.31,.346)
         for(let j=0;j<3;j++){
            ridge(g,s,t=>{
               const [x,y]=curl(t,-1.997,1.209)
               return face(1.208+y*(.273-j*.016)+x*.041,.121+x*(.233-j*.013))
            },.013,34,.936,.19)
            ridge(g,s,t=>face(.661-.025*j+.021*sin(PI*t*1.76),.028-.22*t),.009,16,.926,.234)
            ridge(g,s,t=>face(.799+.015*j-.038*sin(PI*t),.182-.211*t),.009,16)
            ridge(g,s,t=>face(.733+.019*j+.013*sin(t*PI),.261+.162*t),.01,12)
         }
         for(const [z,y,r] of [[.056,.699,.057],[.292,.796,.048],[-.117,.561,.043],[.024,.587,.043]]){
            ridge(g,s,t=>{
               const [x,v]=curl(t,1.228,1.18)
               return face(y+r*v,z+r*x)
            },.01,19,.888,.234)
         }
         for(const y of [.431,.863])ridge(g,s,t=>face(y,-.45+.526*t),.008,13,.721,.13)
         ridge(g,s,t=>face(.698+.039*sin(t*PI*2),.056+.054*cos(t*PI*2)),.009,18,.879,.071)
      }
   },([x,y,z])=>y>.541&&y<.712&&z>.127&&z<.287?.561:y>.683&&y<.731&&abs(x)>.17?.652:1)
},15)
export function easternGuard(g:Brush,b:Building,p:V3,side:number,_:number,fine:boolean){
 const {ridgeSection,chwidu,crestDepth}=b.survey!
 const [x,y,z]=p,foot=ridgeSection![1]-chwidu!
 g.pin(x-side*.067,(foot+y)*.5,z,.75,foot-y+.034,.323,0xc5bdaa,Tex.Granite)
 g.part(fine?guard.near:guard.far,x-side*.129,foot,z,.431,chwidu!,crestDepth!,0x686860,Tex.White,1,1,-side*PI/2)
}
