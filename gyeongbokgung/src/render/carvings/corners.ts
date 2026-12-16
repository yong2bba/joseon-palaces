import type {Brush} from '../brush'
import type {Surface} from '../surface'
import {Stone} from '../sculpt'
import {paint,Tex} from '../palette'
import {carving,curl,finishBlock,frame,ridge,type Local} from './chisel'
import {haechiHead,haechiTrim,haechiInk} from './haechi'
import {beads,fluting,lotusRow,squareTurn} from './stone-bands'

const {PI,cos,sin,abs}=Math

// Corner finials 339,341,343,345 and 348,350,352,354. Their heads
// turn west or east over the corner of the block. Several have the
// long tail brought round against the thigh or over the front foot.
// Broad flat muzzle, flat rows of teeth, hanging locks. On the smaller
// corner blocks the locks form a single fan, on the pairs they split
// into ridges and circles. There is no separate projecting beard.
function lionHead(h:Local,fine:boolean,long:boolean){
   const {oval:e,pen}=h
   e(0,-.004,-.016,.286,.264,.267,.08)
   e(0,-.091,.119,.26,.186,.187,.045)
   e(0,-.191,.151,.214,.128,.168,.057)
   e(0,-.034,.224,.205,.093,.101,.029)
   e(0,-.117,.303,.201,.048,.089,-.008)
   e(0,.068,.211,.09,.129,.106,.017)
   e(0,.031,.297,.077,.064,.076,.01)
   for(const d of [-1,1]){
      e(.074*d,.022,.319,.053,.042,.053,.013)
      e(.079*d,.008,.361,.019,.021,.025,-.008)
      e(.136*d,.065,.237,.084,.069,.081,-.012)
      e(.138*d,.058,.201,.069,.044,.051,.009)
      pen(.027,[0,.114,.224,.024],[.079*d,.173,.186,.066],[.186*d,.143,.151,.048],
         [.232*d,.116,.068,.029])
      pen(.011,[0,-.057,.345,.026],[.158*d,-.057,.314,.031],[.237*d,-.05,.209,.024],[.259*d,-.022,.121,.016])
      pen(.015,[0,-.179,.313,.03],[.156*d,-.159,.278,.026],[.217*d,-.128,.204,.02])
      pen(.009,[.152*d,-.065,.293,.033],[.139*d,-.123,.305,.024],[.124*d,-.145,.314,.013])
      if(fine)for(let j=0;j<3;j++){
         const x=(.02+j*.041)*d,z=.329-.003*j*j
         pen(.002,[x,-.067,z,.021],[x,-.116,z-.004,.021])
         pen(.002,[x,-.168,z-.009,.021],[x,-.134,z-.01,.02])
      }
      if(long){
         e(.255*d,-.02,-.042,.062,.15,.139,.038,0,-.163)
         pen(.031,[.299*d,.046,-.009,.029],[.295*d,-.061,.006,.034],[.26*d,-.166,-.05,.013])
      }else{
         e(.262*d,.049,-.035,.054,.076,.1,.02)
         pen(.018,[.156*d,.189,-.084,.067],[.232*d,.153,-.116,.058],[.256*d,.097,-.146,.045])
         pen(.026,[.224*d,-.061,.174,.064],[.25*d,-.109,.007,.079],[.198*d,-.179,-.167,.054])
      }
   }
   e(0,.213,-.047,.108,.066,.11,.031)
}
function fringe(g:Surface,s:Stone,h:Local,long:boolean){
   for(const d of [-1,1]){
      ridge(g,s,t=>h.front(d*(.137+.07*cos(t*PI)),.057-.047*sin(t*PI),.32,.25),.012,11,.926,.172)
      for(let j=0;j<2;j++)ridge(g,s,t=>h.front(d*(.022+.192*t),.123+.033*j+.046*sin(4.14*t),.335,.313),.017,10,.899,.308)
      if(long){
         for(let j=0;j<6;j++)ridge(g,s,t=>h.side(d,.093-.237*t+.004*j,
            -.036*j+.061-.078*t,.368,.162),.018,10,.89,.173)
      }else{
         for(let j=0;j<4;j++){
            ridge(g,s,t=>h.side(d,-.024-.046*j-.117*sin(1.98*t),.277-.406*t,.387,.251),.021,12,.894,.182)
            ridge(g,s,t=>{
               const [x,y]=curl(t,.25,1.147)
               return h.side(d,.03+.087*(j%2)+.062*y,.021-.115*(j>>1)+.054*x,.39,.191)
            },.015,16,.899,.38)
         }
      }
   }
}
function watch(name:string,low:boolean,crossed:boolean){
   return carving('모서리 '+name,(g,fine)=>{
      const s=new Stone([-.876,-.13,-.942],[1.831,1.734,1.939],fine?.0187:.083)
      const b=frame(s,[0,0,0],crossed?.934:1.289),y=low?.723:.853
      const h=frame(s,[.329,y,.218],crossed?.158:-.061,low?.214:.096,1.097)
      b.oval(0,.352,-.187,.401,low?.461:.507,.488,.079,0,-.069)
      b.oval(.018,y-.235,-.053,.379,.321,.505,.083,0,low?-.054:-.263)
      b.pen(.072,[0,.297,.19,.199],[.015,.481,.205,.297],[.052,y-.107,.292,.258])
      for(const d of [-1,1]){
         b.oval(d*.252,.312,-.261,.154,.327,.232,.056,0,.128)
         b.oval(d*.236,.096,-.205,.176,.152,.251,.032)
         const x=.247*d,z=d<0?.578:crossed?.331:.467
         b.oval(x,y-.343,.129,.177,.248,.207,.048,0,-.353)
         b.pen(.051,[x,y-.318,.098,.158],[x,.263,.247,.145],[x,.109,z-.051,.127])
         b.oval(x,.091,z,.154,.154,.152,.03)
         for(let i=-1;i<=1;i++){
            const X=x+i*.094
            b.pen(.008,[X,.156,z,.061],[X,.101,z+.097-.026*i*i,.058],
               [X,.014,z+.116-.026*i*i,.052])
            b.pen(.007,[X,.111,-.116,.061],[X,.085,-.038,.052],[X,.019,-.021,.049])
         }
      }
      b.pen(.034,[.051,.518,-.523,.112],[.248,.39,-.461,.137],[.387,.249,-.233,.112],
        [.394,.132,-.052,.082],[.393,.069,crossed?.347:.133,.052])
      lionHead(h,fine,true)
      if(fine)s.reduction=(x,Y,z)=>Y>y-.162&&z>-.064&&x>-.02||Y<.211&&z>-.019?1:2
      finishBlock(g,s,fine,g=>{
         fringe(g,s,h,true)
         for(const d of [-1,1]){
            for(let j=0;j<2;j++)ridge(g,s,t=>{
               const [u,v]=curl(t,.562,1.17)
               return b.side(d,y-.351+.088*u-.09*j,.148+.106*v+.014*j)
            },.018,17,.928,.36)
            for(let j=0;j<(low?7:3);j++)ridge(g,s,t=>b.front(d*(.117+.232*t),
               .17+.052*j-.048*sin(PI*t),.705,.589),.017,11,.902,.18)
         }
         for(let j=0;j<6;j++){
            ridge(g,s,t=>b.side(-1,.048+.033*j+.571*t,.578-.723*t-.059*sin(PI*t),.58,.365),.021,15,.921,.337)
         }
         for(let j=0;j<8;j++){
            ridge(g,s,t=>b.side(1,.04+j*.047+.396*t+.055*sin(t*4.665),.374-.84*t,.571,.391),.021,15,.891,.371)
            ridge(g,s,t=>b.top(.074-.024*j+.035*sin(3.82*t),-.564+.733*t,1.082,.846),.018,13,.937,.25)
         }
      },haechiInk(h))
   },7)
}

const corners=[
   watch('상서남 서수',false,false),watch('상서북 서수',true,false),
   watch('상동북 서수',false,true),watch('상동남 서수',true,true)
]
// Two extents parallel to the rails. Use the dimensions of the full
// elevations when a partial side view cuts off the projecting paw.
const widths=[
   [[.335,.366,.331],[.327,.336,.326],[.347,.366,.313],[.331,.352,.333]],
   [[.33,.325,.318],[.337,.326,.295],[.341,.375,.341],[.324,.363,.319]]
]
export function cornerGuard(g:Brush,sx:number,sz:number,high:boolean,y:number,fine:boolean){
   const i=sx<0?(sz>0?0:1):sz>0?3:2
   const [w,h,d]=widths[high?0:1][i],shape=corners[high?i:[1,3,2,0][i]]
   g.stamp(fine?shape.near:shape.far,[0,y,0],[0,0,sz*d],[0,h,0],[sx*w,0,0],paint.stone)
}

// 356–359. The upper pairs are reclining, the lower pairs straighten
// their forelegs. In each case one adult looks along the flank, exposing
// the flowing locks under the ear, while its mate turns towards it.
function parent(name:string,low:boolean,profile:boolean){
   return carving('쌍법수 '+name,(g,fine)=>{
      const s=new Stone([-.677,-.119,-1.517],[1.358,1.522,2.79],fine?.0194:.092)
      const b=frame(s),y=low?.901:.679
      const h=frame(s,[profile?.021:-.027,y,.722],profile?1.167:-.395,profile?-.129:-.2,1.09)
      b.oval(0,.381,-.015,.339,low?.452:.338,.842,.102,0,low?-.209:-.065)
      b.oval(.006,.287,-.369,.342,.34,.487,.071,0,-.156)
      b.oval(.008,y-.228,.391,.326,.292,.439,.063,0,-.124)
      b.pen(.083,[0,.22,.486,.226],[0,y-.223,.561,.3],[0,y-.076,.681,.252])
      for(const d of [-1,1]){
         b.oval(.217*d,.282,-.448,.139,.267,.282,.046,0,-.509)
         b.oval(d*.225,.089,-.32,.139,.136,.306,.027)
         const x=d*.173
         b.pen(.041,[d*.192,y-.272,.329,.153],[d*.202,low?.312:.147,.491,.138],
            [x,.123,.792,.122])
         b.oval(x,.087,.825,.156,.137,.188,.034)
         for(let i=-1;i<=1;i++){
            const u=x+d*.09*i
            b.pen(.006,[u,.106,.847,.064],[u,.071,.956-.018*i*i,.06],[u,.012,.987-.027*i*i,.054])
            b.pen(.011,[u+d*.049,.124,-.168,.049],[u+d*.061,.021,-.073,.047])
         }
      }
      // The tip of the tail rests on the return to the diagonal joint.
      b.pen(.034,[.013,.214,-.562,.18],[.05,.121,-.786,.168],[.08,.048,-1.028,.096],[.162,.012,-1.363,.021])
      b.oval(.106,.026,-.997,.153,.061,.316,.019,-.17,-.144)
      lionHead(h,fine,false)
      if(fine)s.reduction=(x,Y,z)=>z>.553&&Y>y-.178||z>.827?1:z>-.767?2:3
      finishBlock(g,s,fine,g=>{
         fringe(g,s,h,false)
         // Lozenge-shaped scales wrap continuously around the spine.
         for(let j=0;j<13;j++)for(let i=-7;i<=7;i++){
            ridge(g,s,t=>{
               const z=-.644+.0925*j-.074*sin(PI*t)**.69
               const a=(i+t-.5+j%2*.5)*.265,si=sin(a),co=cos(a)
               const k=low?.201:.056
               return s.surface([si*.558,.359+z*k+co*.558,z],[si,co,0],.487)
            },.0171,7,.926,.049)
         }
         for(const d of [-1,1]){
            for(let j=0;j<2;j++)ridge(g,s,t=>{
               const [u,v]=curl(t,.388,1.279)
               return b.side(d,.184+.097*u+.154*j,-.628+.116*v+.235*j,.473,.25)
            },.018,16,.924,.218)
            for(let i=0;i<5;i++){
               ridge(g,s,t=>b.front(d*(.296*t),.139+i*.079-.024*sin(PI*t*2)+.056*t,1.072,.734),.019,12,.91,.071)
               ridge(g,s,t=>b.side(d,.083+i*.039+.157*t,.85-.484*t,.42,.321),.017,10,.879,.142)
            }
         }
         for(let j=-3;j<=3;j++)ridge(g,s,t=>b.top(.14-.116*t+j*(.01+.023*t),-1.306+.536*t,.419,.41),.0145,11,.859,.128)
         for(let j=-1;j<=1;j++)ridge(g,s,t=>b.top(j*.031+.025*sin(t*3.846),-.704+1.201*t,1,.791),.021,20,.866,.147)
      },haechiInk(h))
   },8)
}
const pairs=[
   [parent('윗단 안쪽',false,false),parent('윗단 돌아봄',false,true)],
   [parent('아랫단 안쪽',true,false),parent('아랫단 돌아봄',true,true)]
]
const cub=carving('쌍법수 새끼',(g,fine)=>{
   const s=new Stone([-.668,-.15,-1.227],[1.401,1.491,2.49],fine?.029:.114)
   const b=frame(s),h=frame(s,[.054,.797,.567],.62,-.174,1.07)
   b.oval(0,.362,-.061,.238,.25,.58,.088,0,-.341)
   b.oval(0,.203,-.466,.236,.29,.314,.061)
   b.pen(.071,[0,.413,.297,.216],[.052,.757,.489,.217])
   for(const d of [-1,1]){
      b.pen(.028,[d*.174,.446,.233,.087],[d*.182,.204,.449,.078],[d*.179,.095,.582,.114])
      b.oval(d*.164,.117,-.354,.141,.197,.248,.018)
   }
   b.pen(.014,[0,.192,-.44,.141],[0,.124,-.691,.068],[0,.171,-.964,.054],[.083,.241,-1.023,.038])
   haechiHead(h,fine)
   if(fine)s.reduction=(_,y)=>y>.574?1:2
   finishBlock(g,s,fine,g=>haechiTrim(g,s,h),haechiInk(h))
},5.5)

// The stepped block is part of the cornice, with a narrow stem behind it.
// Its relief runs around three sides. Plate 017682 shows the double edges.
const seat=carving('쌍법수 연화좌',(g,fine)=>{
   squareTurn(g,[[.107,-.367],[.126,-.353],[.13,-.327],[.142,-.318],[.148,-.249],
       [.153,-.241],[.154,-.216],[.168,-.208],[.195,-.19],[.21,-.172],
       [.213,-.113],[.229,-.105],[.224,-.088],[.222,-.077],
       [.23,-.068],[.23,-.056],[.218,-.048],[.232,-.043],[.233,-.007],[.228,0]],.007)
   g.box(0,-.179,-.349,.31,.351,.502,0xfffaf5,Tex.Granite)
   g.box(0,-.071,-.306,.423,.13,.373,0xfffaf5,Tex.Granite)
   g.floor(0,-.367,0,.212,.212,0xffffff,Tex.Granite)
   if(!fine)return
   beads(g,-.223,.155,10,.016)
   lotusRow(g,-.186,.075,.212,4)
   for(const k of [-1,0,1]){
      const a=k*PI/2
      g.set(.221*sin(a),0,.221*cos(a),a)
      for(let i=0;i<4;i++)for(const d of [-1,1]) {
         const x=(i-1.5)*.104
         fluting(g,t=>[x+d*(.011+.027*cos(1.724*t)),-.188+.075*sin(1.624*t)],.007,10,.054,.913)
         fluting(g,t=>[x+d*(.002+.017*sin(2.974*t)),-.18+.049*t],.0066,8,.135,.851)
      }
      g.set(.145*sin(a),0,.145*cos(a),a)
      for(let i=0;i<4;i++)for(const d of [-1,1]){
         const x=(i-1.5)*.071
         fluting(g,t=>[x+d*(.008+.02*cos(1.941*t)),-.244-.068*sin(1.835*t)],.0093,9,.094,.962)
         fluting(g,t=>[x+d*.01*sin(3.242*t),-.255-.048*t],.0066,7,.131,.895)
      }
   }
   g.set()
},7)
export function family(g:Brush,sx:number,high:boolean,fine:boolean){
   const west=sx<0,i=(high?0:2)+(west?0:1)
   const width=[.469,.431,.45,.469][i],len=[.718,.692,.677,.699][i]
   const height=[.284,.27,.361,.363][i],reach=.248+len
   const front=reach-.016
   g.part(fine?seat.near:seat.far,0,-.001,front-.233,width/.466,high?1:.989,1,paint.slab)
   for(const d of [-1,1]){
      const side=d*sx,shape=pairs[high?0:1][(1-side)/2]
      // Face the centre of the south facade. The outer adult has a
      // shorter reach, with its ear against the temple of the other.
      g.part(fine?shape.near:shape.far,d*.227*width,-.003,reach-len/2-.006*(1+side),
         -sx*width*.541,height*(side<0?1:.973),len,paint.stone)
   }
   const beside=i!==3
   g.part(fine?cub.near:cub.far,beside?sx*(width*.433):-.046,-.001,front-(beside?.237:.054),
      (beside?sx:-1)*.077,beside?.129:.138,beside?.184:.151,paint.stone,Tex.White,1,1,beside?-.23*sx:PI*.467)
}
