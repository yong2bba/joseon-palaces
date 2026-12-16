import type {V3} from '../../plan'
import type {Surface} from '../surface'
import {Stone} from '../sculpt'
import {carving,curl,finishBlock,frame,ridge,type Local} from './chisel'
const {abs,PI,cos,sin}=Math

// Upturned, compact muzzle, very low single horn and rolled ears. The
// guard at the foot of the lower stair has its head on the diagonal.
export function haechiHead(h:Local,fine:boolean){
   const {oval:e,pen}=h
   e(0,0,0,.27,.224,.26,.058)
   e(0,-.063,.146,.25,.171,.176,.061)
   e(0,-.186,.197,.186,.104,.149,.031)
   e(0,-.018,.229,.186,.089,.139,.038)
   e(0,-.108,.322,.182,.05,.087,-.014)
   e(0,.075,.284,.117,.096,.11,.02)
   e(0,.189,-.01,.084,.088,.129,.026)
   for(const d of [-1,1]){
      e(d*.077,.062,.316,.066,.064,.069,.016)
      e(d*.073,.043,.37,.031,.027,.025,-.006,d*.469)
      e(.144*d,.076,.177,.082,.068,.072,-.014,d*.699)
      e(.146*d,.076,.172,.066,.051,.062,.006,d*.699)
      pen(.015,[.029*d,.127,.227,.031],[.1*d,.17,.18,.054],[.18*d,.156,.124,.046],
         [.251*d,.069,.058,.031],[.237*d,.023,-.061,.019])
      // Fold over the corners of the smile, a small canine, lower lip.
      pen(.014,[0,-.037,.361,.027],[.114*d,-.035,.331,.03],[.176*d,-.018,.282,.026],
        [.236*d,-.01,.181,.029],[.244*d,-.04,.123,.019])
      pen(.013,[.165*d,-.034,.293,.036],[.151*d,-.097,.309,.026],[.14*d,-.141,.305,.012])
      pen(.012,[0,-.175,.333,.023],[.113*d,-.159,.314,.026],[.175*d,-.139,.262,.012])
      e(.273*d,-.025,-.017,.068,.112,.119,.013)
      e(.337*d,-.022,-.005,.038,.069,.076,-.009)
      if(fine)for(let j=0;j<3;j++){
         const x=(.021+.043*j)*d,z=.327-.005*j*j
         pen(.003,[x,-.059,z,.023],[x,-.099,z-.011,.021])
         pen(.003,[x,-.159,z-.005,.023],[x,-.123,z-.014,.021])
      }
   }
   pen(.027,[0,-.172,.144,.164],[0,-.268,.175,.12],[0,-.391,.087,.051])
}
export function haechiTrim(g:Surface,s:Stone,h:Local){
   for(const d of [-1,1]){
      ridge(g,s,t=>{
         const [x,y]=curl(t,.35,1.36)
         return h.side(d,-.025+.098*y,-.008+.102*x,.411,.182)
      },.022,24,.918,.48)
      ridge(g,s,t=>h.front(d*(.145+.069*cos(t*PI)),.067-.046*sin(t*PI),.292,.234),.012,11,.857,.15)
      for(let j=0;j<3;j++){
         ridge(g,s,t=>h.front(d*(.028+.192*t),.134+.025*j+.043*sin(t*4.791),.352,.362),.013,13,.893,.28)
         ridge(g,s,t=>h.side(d,-.064-.032*j+.038*sin(t*4.94),.269-.237*t,.349,.251),.012,13,.863,.26)
         ridge(g,s,t=>h.front(d*(.018+.031*j+.013*sin(t*4.31)), -.195-.137*t,.393,.395),.014,11,.882,.37)
      }
   }
}
export function haechiInk(h:Local){
   return (p:V3)=>{
      const [x,y,z]=h.inverse(p)
      if(z>.227&&abs(x)<.154&&abs(y+.108)<.044)return abs(y+.109)<.013?.513:.847
      if(abs(abs(x)-.151)<.073&&abs(y-.076)<.056&&z>.105&&z<.255)return z<.174?.721:.933
      return 1
   }
}

function stairGuard(g:Surface,fine:boolean){
   const s=new Stone([-.757,-.12,-.739],[1.547,1.591,1.489],fine?.0174:.073)
   const b=frame(s,[0,0,0],.891),h=frame(s,[.176,.845,.133],.804,-.273,.967)
   b.oval(.02,.323,-.142,.408,.344,.391,.081)
   b.oval(.041,.472,-.074,.39,.304,.411,.068,0,-.348)
   b.pen(.081,[0,.373,-.079,.269],[.015,.539,.111,.289],[.026,.746,.166,.218])
   b.oval(-.116,.591,.198,.211,.222,.189,.045,0,-.32)
   for(const d of [-1,1]){
      b.oval(.294*d,.298,-.199,.157,.24,.206,.039)
      b.oval(.301*d,.087,-.039,.152,.168,.161,.032)
      b.pen(.036,[.203*d,.507,.099,.142],[.231*d,.297,.236,.111],[.204*d,.101,.358,.112])
      b.oval(.214*d,.082,.369,.134,.126,.149,.036)
      for(let j=-1;j<=1;j++){
         const x=d*(.213+.079*j)
         b.pen(.008,[x,.138,.371,.056],[x,.097,.461-.019*abs(j),.049],[x,.019,.478-.013*abs(j),.041])
         b.pen(.007,[x+.088*d,.143,-.021,.06],[x+.088*d,.087,.092,.05],[x+.088*d,.011,.116,.042])
      }
   }
   b.pen(.047,[-.136,.12,-.359,.127],[-.337,.239,-.318,.115],[-.421,.461,-.169,.069],
      [-.37,.561,-.038,.061],[-.255,.618,.038,.05])
   haechiHead(h,fine)
   if(fine)s.reduction=(x,y,z)=>y>.598&&x+z>.07||y<.177&&(x>.237||z>.249)?1:2
   finishBlock(g,s,fine,g=>{
      haechiTrim(g,s,h)
      for(const d of [-1,1]){
         // Scalloped scales over the back, then stripes on each extended leg.
         for(let j=0;j<5;j++)for(let i=0;i<5;i++){
            const y=.669-j*.079,z=.103-.098*i+.013*(j%2)
            ridge(g,s,t=>b.side(d,y-.072*sin(t*PI)+.04*t,z-.101*t),.018,8,.893,.19)
         }
         for(let i=0;i<5;i++){
            ridge(g,s,t=>b.front(d*(.118+.193*t),.176+.066*i-.044*sin(PI*t)+.036*t,.576,.312),.017,11,.874,.28)
            ridge(g,s,t=>b.side(d,.174+.061*i-.137*t+.022*sin(PI*t),.128+.249*t),.016,12,.882,.22)
         }
         for(let i=0;i<3;i++){
            const z=-.298+.115*i,y=.343+.064*i
            ridge(g,s,t=>{
               const [u,v]=curl(t,.68,1.32)
               return b.side(d,y+.098*u,z+.093*v)
            },.015,18,.915,.42)
         }
         for(let j=0;j<4;j++){
            ridge(g,s,t=>b.side(d,.113+.596*t,-.389+.043*j+.256*t-.053*sin(4.41*t)),.02,16,.85,.48)
         }
      }
      for(let j=-3;j<=3;j++){
         ridge(g,s,t=>b.top(.054*j+.013*sin(5.2*t),-.439+.481*t,.931,.716),.018,13,.893,.28)
      }
   },haechiInk(h))
}
export const seatedHaechi=carving('월대 해치',stairGuard,7.5)

// South masonry shoulders. The guardian sinks on its haunches close
// to the wall and looks past the outer forepaw. Its partner is reversed.
export const parapetBeast=carving('광화문 여장 끝 석수',(g,fine)=>{
   const s=new Stone([-.608,-.153,-.954],[1.259,1.546,2.114],fine?.0218:.081)
   const b=frame(s),h=frame(s,[.112,.913,.562],.507,-.208,1.092)
   b.oval(0,.287,-.102,.403,.429,.706,.087,0,-.126)
   b.oval(0,.474,.196,.42,.354,.409,.062)
   b.pen(.094,[0,.324,.152,.338],[0,.522,.355,.338],[.092,.839,.519,.264])
   for(const d of [-1,1]){
      b.oval(.259*d,.255,-.451,.201,.31,.328,.051)
      b.oval(.303*d,.098,-.264,.157,.163,.289,.044)
      b.pen(.074,[d*.281,.48,.161,.154],[d*.259,.335,.33,.141],[d*.21,.112,.515,.137])
      b.oval(d*.218,.092,.572,.132,.146,.173,.038)
      for(let i=-1;i<=1;i++){
         const x=d*(.221+i*.08)
         b.pen(.008,[x,.113,.586,.06],[x,.067,.696-.031*i*i,.06],[x,.007,.723-.019*i*i,.046])
         b.pen(.014,[x+d*.087,.091,-.143,.056],[x+d*.087,.037,-.006,.059])
      }
   }
   b.pen(.016,[.15,.105,-.666,.122],[.328,.242,-.637,.094],[.364,.407,-.476,.066],
      [.339,.549,-.414,.07],[.256,.624,-.331,.041])
   haechiHead(h,fine)
   if(fine)s.reduction=(x,y,z)=>z>.479&&y>.79||z>.625?1:2
   finishBlock(g,s,fine,g=>{
      haechiTrim(g,s,h)
      for(const d of [-1,1]){
         for(let j=0;j<5;j++)for(let i=0;i<7;i++){
            const z=-.628+.113*i+.047*(j%2),y=.611-j*.084+.152*z
            ridge(g,s,t=>b.side(d,y+.072*t-.083*sin(t*PI),z+.124*t,.553,.476),.0155,8,.894,.26)
         }
         for(let j=0;j<4;j++){
            ridge(g,s,t=>b.side(d,.17+.087*j+.16*t+.02*sin(4*t),.546-.339*t),.019,12,.831,.3)
            ridge(g,s,t=>b.front(d*(.114+.236*t),.239+.064*j-.086*sin(PI*t),.728,.432),.017,12,.921,.172)
         }
      }
   },haechiInk(h))
},10)
