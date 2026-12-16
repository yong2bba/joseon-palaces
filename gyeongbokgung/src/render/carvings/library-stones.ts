import {Tex} from '../palette'
import {reliefGrid} from './dapdo'
import {Stone} from '../sculpt'
import type {V3} from '../../plan'
import type {Surface} from '../surface'
import {carving,curl,finishBlock,frame,profile,ridge,type Local} from './chisel'

const {abs,sin,cos,PI,max,sqrt}=Math

// Jibokjae. The outer haetae is a single stone from the hip at the
// top of the wall to the lower jaw. Stations in the vertical plane
// follow the surviving side profile (NRICH 1113).
const flank=profile([
  [0,.153,1.301,1.248],[.029,.196,1.393,1.237],[.121,.231,1.458,1.233],
  [.237,.242,1.448,1.207],[.532,.253,1.298,1.062],[.787,.251,1.143,.932],
  [1.038,.245,1.037,.812],[1.366,.249,.862,.621],[1.633,.235,.681,.454],
  [1.819,.21,.504,.322],[1.905,.164,.285,.13],[2.006,.11,.137,.051]
])
const belly=(z:number)=>max(0,.625-.442*z)
function trunk(s:Stone){
   let last=-1,w=0,crown=0,bend=0
   s.tool([-.29,-.02,0],[.29,1.47,2.018],.002,(x,y,z)=>{
      if(z!==last){last=z;[w,crown,bend]=flank(z)}
      const a=x/w,b=max(0,y-bend)/(crown-bend)
      return max((sqrt(a*a+b*b)-1)*w,-z,z-2.006,belly(z)-y)
   })
   // Curls above the folded knees, an elbow and a full paw laid along
   // the horizontal bed. Leave the spotted shoulder between them clear.
   for(const d of [-1,1]){
      const {oval,pen}=frame(s)
      oval(d*.195,.902,.491,.078,.245,.29,.052,0,-.153)
      pen(.013,[d*.207,.697,.184,.056],[d*.217,.604,.384,.072],[d*.22,.517,.574,.057])
      pen(.037,[d*.185,.557,1.338,.081],[d*.201,.445,1.516,.092],
         [d*.201,.153,1.568,.081],[d*.208,.082,1.72,.082],[d*.19,.073,1.86,.069])
      for(let j=0;j<4;j++){
         const x=d*(.126+.038*j)
         pen(.005,[x,.102,1.776,.036],[x,.082,1.866,.036],[x,.031,1.903,.024],[x,.004,1.901,.022])
      }
   }
   s.support=(_,z)=>belly(z)
}

// A broad, almost level closed mouth and a very prominent nose. The
// two heads at the inner kerbs have the same muzzle, but no long body.
function head(s:Stone,h:Local,fine:boolean,inner:boolean){
   const {oval:e,pen}=h
   e(0,.043,.01,.236,.243,.267,.047)
   e(0,-.053,.093,.236,.18,.226,.031)
   e(0,-.167,.155,.208,.142,.23,.03)
   e(0,-.149,.265,.177,.083,.121,.017)
   e(0,-.053,.22,.199,.082,.173,.026)
   e(0,.039,.312,.124,.073,.081,.019)
   if(inner)e(0,.178,-.014,.077,.133,.227,.024,0,.377)
   e(0,-.129,.372,.172,.015,.069,-.003)
   for(const d of [-1,1]){
      e(d*.083,.026,.341,.046,.049,.068,.014)
      e(d*.085,.005,.402,.021,.015,.022,-.003,.17*d,-.112)
      e(d*.117,.125,.181,.067,.06,.051,-.012,.524*d)
      e(d*.117,.132,.177,.076,.066,.041,.023,.491*d)
      e(d*.114,.129,.193,.041,.037,.04,.009)
      e(d*.137,-.116,.194,.076,.064,.113,.012,.251*d)
      pen(.009,[.012*d,.149,.174,.026],[.073*d,.19,.193,.023],
         [.13*d,.216,.139,.038],[.197*d,.169,.089,.033],[.221*d,.123,.044,.022])
      pen(.01,[.027*d,.133,.242,.011],[.087*d,.19,.213,.014],
         [.143*d,.198,.168,.012],[.179*d,.158,.142,.008])
      // The lip sweeps up into the cheek, where the two mouldings
      // separate. The rolled corner at the back points downwards.
      pen(.009,[0,-.1,.393,.016],[.083*d,-.084,.371,.021],[.152*d,-.077,.329,.022],
        [.19*d,-.068,.249,.024],[.221*d,-.058,.159,.021],[.238*d,-.032,.098,.022],[.224*d,-.056,.048,.014])
      pen(.01,[0,-.163,.383,.017],[.101*d,-.163,.349,.019],[.18*d,-.158,.273,.018],
         [.201*d,-.136,.22,.019],[.213*d,-.151,.161,.018])
      if(!inner)pen(.009,[d*.181,-.085,.292,.025],[d*.193,-.145,.259,.017],[d*.195,-.152,.243,.009])
      if(fine)for(let j=0;j<4;j++){
         const x=d*(.016+j*.032),z=.347-.0035*j*j
         pen(.002,[x,-.117,z,.015],[x,-.149,z,.014],[x,-.177,z-.003,.016])
      }
      if(inner){
         e(.156*d,-.214,-.051,.08,.108,.133,.024)
         for(let j=0;j<3;j++){
            pen(.004,[d*.19,-.158-j*.042,.009,.034],[d*.215,-.177-j*.039,.105,.026],
              [d*.199,-.194-j*.038,.166,.016])
         }
         for(let i=0;i<4;i++){
            pen(.018,[d*.184,.16-.051*i,.05,.041],[d*.229,.104-.049*i,-.033,.035],
               [d*.215,.184-.056*i,-.121,.035],[d*.173,.282-.073*i,-.211,.016])
         }
      }
   }
   if(inner)s.tool([-.179,0,-.25],[.179,.528,.139],.034,(x,y,z)=>
       max(abs(x)-.17,-y,.022-z-y*.55,y-.501+z*.731,z-.106))
}
function chin(g:Surface,s:Stone,h:Local,inner:boolean){
   for(const d of [-1,1]){
      for(let i=0;i<5;i++){
         const a=.019+.031*i
         ridge(g,s,t=>h.front(d*(a+.011*sin(4*t)),-.207-.084*t,.477,.365),.008,9,.942,.242)
         ridge(g,s,t=>h.side(d,.114-i*.031+.051*sin(3.207*t),.062-.225*t,.35,.232),.012,12,.924,.126)
      }
      if(inner)for(let j=0;j<3;j++){
         ridge(g,s,t=>{
            const [u,v]=curl(t,1.06,1.39)
            return h.side(d,.022+j*.055+.041*v,-.027-.036*j+.043*u,.341,.207)
         },.01,16,.96,.41)
      }
      ridge(g,s,t=>h.front(d*(.113+.053*cos(PI*t)),.123-.04*sin(PI*t),.302,.219),.009,12,.762,.18)
      ridge(g,s,t=>h.front(d*(.033+.151*t),.133+.056*sin(PI*t),.302,.219),.009,12,.847,.18)
      ridge(g,s,t=>h.front(d*(.001+.195*t),-.068+.022*t-.011*sin(t*4.891),.494,.305),.01,12,.941,.182)
      ridge(g,s,t=>h.side(d,-.081+.048*t+.024*sin(t*6.494),.264-.242*t,.349,.274),.014,15,.929,.108)
      for(let j=0;j<3;j++){
         ridge(g,s,t=>h.side(d,.141-.045*j+.103*t,.048-.198*t,.349,.272),.014,14,.928,.153)
         ridge(g,s,t=>h.front(d*(.127+.046*t),.01-.022*j+.022*sin(PI*t),.477,.33),.009,8,.862,.234)
      }
      ridge(g,s,t=>h.front(d*(.021+.179*t),-.102+.037*t-.015*sin(2*PI*t),.492,.302),.012,11,.88,.34)
   }
}
const mouth=(h:Local)=>(p:V3)=>{
   const [x,y,z]=h.inverse(p)
   if(z>.209&&abs(x)<.184&&abs(y+.136)<.032)return z<.32?.638:.812
   if(z>.123&&y>.063&&abs(abs(x)-.117)<.066&&abs(y-.132)<.067)return z<.188?.681:1
   return 1
}

function rosettes(s:Stone,h:Local){
   // Convex spots on the flanks are distinct from the scalloped scales
   // on the two seated animals. Displace the same field as the belly.
   for(const d of [-1,1]){
      for(let j=0;j<11;j++)for(let i=0;i<22;i++){
         const z=.108+i*.081+j%2*.038+.006*sin(j*73+i*601),r=.036+.004*cos(317*i+j*33)
         const y=belly(z)+.052+j*.069+.006*sin(7*i+j)
         const [,a,b]=flank(z)
         if(y>a-.011||z>1.397&&y>.16||z<.696&&y<.958-.152*z)continue
         const f=2.203*max(0,(y-b)/(a-b)),u=d*cos(f*.562),v=sin(f*.562)
         const dir:V3=[u,v,0]
         const q=s.surface([d*(.366-.151*f*.5),y+.184*v,z],dir,.395)
         if(!q||q[1]>a+.022)continue
         s.volume([q[0]-.018*u,q[1]-.018*v,z],[r,r,r],.006)
      }
      for(let j=0;j<3;j++)for(let i=0;i<6;i++){
         const z=.067+i*.046-.012*(j%2),y=j*.048-.247
         const p=h.side(d,y,z,.35,.204)
         if(p)s.volume([p[0]-.015*d,p[1],p[2]],[.028,.027,.027],.006)
      }
   }
}
function tendrils(g:Surface,s:Stone){
   for(const d of [-1,1]){
      const side=(y:number,z:number)=>s.surface([d*.364,y,z],[d,0,0],.244)
      for(let i=0;i<4;i++){
         const z=1.268+.048*i,y=.529-.118*i
         ridge(g,s,t=>side(y+.157-.193*t-.029*sin(4*t),z-.064+.158*t),.018,16,.94,.269)
         ridge(g,s,t=>{
            const [u,v]=curl(t,.272,1.54)
            return side(y+.036*v,z+.071+.039*u)
         },.015,15,.87,.46)
         ridge(g,s,t=>side(.882+.054*i+.193*t-.041*sin(PI*t),.415+.076*i+.009*t),.015,13,.813,.32)
         ridge(g,s,t=>{
            const [a,b]=curl(t,-1.662,1.39)
            return side(.817+.046*i+.051*a,.39+.071*i+.045*b)
         },.013,17,.948,.18)
      }
      for(let i=0;i<11;i++){
         const z=1.372+i*.032
         ridge(g,s,t=>side(.548-.013*i+.198*t, z+.082*t-.118*t*t),.009,10,.97,.24)
         ridge(g,s,t=>side(1.051-.02*i+.258*t,.107+.036*i+.079*sin(2.94*t)),.009,11,.932,.147)
      }
      for(let j=0;j<4;j++){
         ridge(g,s,t=>side(.617+.045*j-.196*t,.134+.483*t),.013,16,.94,.259)
      }
   }
   for(let j=-4;j<=4;j++){
      const z=.274+j*.031
      ridge(g,s,t=>{
         const x=(t-.5)*.48,h=z+.073*cos(PI*2*t)
         return s.surface([x,1.541,h],[0,1,0],.491)
      },.009,18,.882,.25)
   }
}
export const longCat=carving('집옥재 반점 해태',(g,fine)=>{
   const s=new Stone([-.343,-.133,-.082],[.686,1.693,2.461],fine?.0118:.042)
   trunk(s)
   const h=frame(s,[0,.293,1.846])
   head(s,h,fine,false)
   if(fine){
      rosettes(s,h)
      s.reduction=(_,y,z)=>z<1.32&&y>.359?2:1
   }
   finishBlock(g,s,fine,g=>{chin(g,s,h,false);tendrils(g,s)},mouth(h))
},11)
export const shortCat=carving('집옥재 안쪽 소맷돌 머리',(g,fine)=>{
   const s=new Stone([-.287,-.42,-.356],[.587,1.106,.837],fine?.0079:.031)
   const h=frame(s,[0,.293,0])
   head(s,h,fine,true)
   if(fine)s.reduction=(x,y,z)=>z<.074||y<.093?2:1
   finishBlock(g,s,fine,g=>chin(g,s,h,true),mouth(h))
},7)

// NRICH 1114. The forepaws rest on the next stone down. The mane runs
// all the way around the turned neck, with the face towards the stair.
export const libraryPost=carving('집옥재 비늘 법수석',(g,fine)=>{
   const s=new Stone([-.471,-.131,-.475],[.975,.948,.989],fine?.0088:.032)
   const body=frame(s)
   const h=frame(s,[-.143,.404,.178],-1.359,.041,.543)
   const {oval:e,pen}=body
   e(.021,.301,-.074,.251,.229,.298,.038,0,-.07)
   e(.043,.218,-.169,.234,.249,.19,.039)
   pen(.046,[0,.266,-.112,.193],[.014,.339,.052,.198],[-.084,.396,.167,.156])
   for(const d of [-1,1]){
      e(d*.163,.199,-.141,.138,.168,.155,.036)
      e(d*.18,.074,-.052,.11,.099,.163,.015)
      pen(.014,[d*.223,.074,-.146,.068],[d*.224,.066,-.014,.071],[d*.181,.051,.031,.04])
      pen(.026,[d*.195,.286,-.197,.069],[d*.194,.153,-.182,.086],
          [d*.207,.139,-.051,.059],[d*.19,.126,.022,.038])
      pen(.032,[d*.123,.274,.061,.106],[d*.162,.177,.142,.074],[d*.17,.092,.234,.061])
      e(d*.157,.045,.26,.086,.077,.104,.019)
      for(let i=0;i<4;i++){
         const x=d*(.108+.036*i),k=abs(i-1.47)*.011
         pen(.004,[x,.063,.289,.026],[x,.042,.347-k,.024],[x,.006,.361-k,.02])
         pen(.004,[x,.146,.002,.027],[x,.133,.046-k,.018])
      }
   }
   // Tear-drop outline of the haunch, weight on both back legs.
   pen(.019,[.074,.482,-.074,.045],[.137,.441,-.21,.044],[.174,.381,-.279,.038],[.191,.324,-.297,.02])
   const o=h.oval
   o(0,.016,0,.246,.253,.22,.045)
   o(0,-.036,.094,.229,.197,.188,.029)
   o(0,-.149,.178,.196,.132,.149,.014)
   o(0,-.124,.194,.183,.091,.108,.017)
   o(0,-.053,.226,.192,.063,.101,.011)
   o(0,-.116,.329,.151,.021,.071,-.005)
   o(0,.036,.267,.053,.06,.072,.023)
   for(const d of [-1,1]){
      const p=h.pen
      o(d*.057,.017,.289,.051,.048,.064,.006)
      o(d*.058,.014,.354,.026,.021,.026,-.006)
      o(d*.101,.092,.207,.072,.066,.051,-.008)
      o(d*.102,.094,.2,.052,.048,.053,.013)
      p(.016,[0,-.061,.319,.016],[d*.084,-.069,.321,.017],[d*.148,-.048,.29,.018],
         [d*.176,-.047,.219,.024],[d*.213,-.058,.18,.027])
      p(.01,[0,-.15,.316,.021],[d*.104,-.151,.29,.023],[d*.146,-.123,.258,.017])
      p(.019,[0,.131,.223,.03],[d*.072,.168,.198,.038],[d*.119,.168,.179,.034],
         [d*.173,.143,.115,.037],[d*.212,.08,.048,.019])
      p(.011,[0,-.044,.323,.021],[d*.107,-.064,.306,.021],[d*.176,-.046,.257,.017],[d*.196,-.074,.219,.021])
      p(.011,[d*.147,-.068,.292,.022],[d*.145,-.113,.306,.018],[d*.128,-.153,.305,.008])
      o(d*.235,.037,.018,.044,.093,.104,.016)
      o(d*.271,.035,.059,.022,.063,.056,-.006)
      for(let i=0;i<3;i++){
         const x=d*(.018+i*.038),z=.291-i*i*.006
         p(.005,[x,-.079,z,.021],[x,-.145,z,.021])
      }
   }
   if(fine)s.reduction=(x,y,z)=>z>.235||x<-.171&&z>.03&&y>.22?1:2
   finishBlock(g,s,fine,g=>{
      for(const d of [-1,1]){
         const side=(y:number,z:number)=>body.side(d,y,z,.39,.312)
         for(let j=0;j<8;j++)for(let i=0;i<9;i++){
            const y=.169+.041*j,z=-.302+.055*i+.027*(j%2)
            if(y>.436&&i<2||y<.316&&z<.031||d<0&&z>.017&&y>.265)continue
            ridge(g,s,t=>side(y+.023*t-.037*sin(PI*t),z+.067*t),.0082,7,.83,.14)
         }
         for(let j=0;j<4;j++){
            ridge(g,s,t=>side(.088+.034*j-.03*sin(PI*t),-.171+.253*t),.011,10,.128)
            ridge(g,s,t=>body.front(d*(.088+.173*t),.051+.028*j-.039*sin(PI*t),.421,.268),.009,9,.948,.38)
         }
         for(let j=0;j<3;j++){
            ridge(g,s,t=>side(.344-.041*j-.203*t,-.283+.199*t+.042*sin(PI*t)),.012,13,.819,.38)
            ridge(g,s,t=>side(.152+.042*j+.07*t,-.21+.101*t+.052*sin(t*3.74)),.01,16,.841,.16)
            ridge(g,s,t=>body.front(d*(.111+.112*t),.101+.041*j+.011*sin(PI*t),.404,.39),.009,11,.759,.283)
         }
         for(const dir of [-1,1])ridge(g,s,t=>side(.184+.119*cos(PI*t),-.139+dir*.112*sin(PI*t)),.012,17,.162)
         for(let j=0;j<4;j++){
            ridge(g,s,t=>side(.224+.032*j-.118*t,-.246+.109*t-.018*sin(2.65*t)),.009,9,.191)
            ridge(g,s,t=>side(.136+.033*j-.087*t,-.126+.082*t+.031*sin(PI*t)),.009,9,.238)
         }
         for(let j=0;j<7;j++){
            ridge(g,s,t=>h.side(d,-.121-.026*j+.362*t,.063-.041*j-.217*t+.042*sin(PI*t),.46,.427),.012,14,.775,.178)
         }
         for(let j=0;j<4;j++)ridge(g,s,t=>{
            const [u,v]=curl(t,.197,1.398)
            return h.top(d*(.026+j*.046+.043*u),-.059+.026*j+.048*v,.46,.418)
         },.008,16,.89,.23)
      }
      for(let j=0;j<7;j++)for(let k=-3;k<=3;k++){
         const z=.008-j*.042,x=(k+.5*(j%2))*.051
         ridge(g,s,t=>body.top(x+.061*t,z-.031*sin(PI*t),.69,.48),.008,7,.823,.249)
      }
   },p=>{
      const [x,y,z]=h.inverse(p)
      if(abs(x)<.179&&z>.182&&abs(y+.112)<.046)return z<.289?.57:.88
      return 1
   })
},9)

// One shared grid. Its offset selects the scroll, inverted lotus or
// upright lotus on the three-strip relief plate.
export const libraryBand=carving('집옥재 석단 부조',(g,fine)=>{
   reliefGrid(g,Tex.LibraryBand,fine?42:8,fine?12:2,2,3)
},7)
