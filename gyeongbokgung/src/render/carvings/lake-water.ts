import type {northBeds,pondStones,inlets} from '../../sections'
import {haechiHead,haechiInk,haechiTrim} from './haechi'
import {chase} from './bronze'
import type {Brush} from '../brush'
import type {Surface} from '../surface'
import {Stone} from '../sculpt'
import {Tex,paint} from '../palette'
import {carving,curl,finishBlock,frame,ridge,type Local} from './chisel'
import {fluting,squareTurn,lotusRow} from './stone-bands'
import {cup} from './garden-stone'

const {abs,sin,cos,PI,max}=Math
type Form=ReturnType<typeof carving>

// Northern and eastern inlets. #6 grips the retaining wall with
// two enormous claws. #7 terminates a higher channel cut in a block.
function mouth(a:Local,fine:boolean,small:boolean){
   const {pen,oval:e}=a
   e(0,.63,.244,.272,.294,.301,.056)
   e(0,.792,.39,.255,.083,.254,.017)
   e(0,.527,.239,.294,.177,.209,.031)
   e(0,.423,.361,.231,.095,.296,.034,0,-.056)
   e(0,.836,.58,.209,.074,.162,.019,0,-.153)
   e(0,.867,.679,.124,.091,.121,.023)
   for(const d of [-1,1]){
      // Rounded horns, full brow, inset globe and slightly flared nostril.
      pen(.028,[.164*d,.829,.164,.064],[.193*d,.852,.045,.075],[.204*d,.878,-.03,.05])
      e(.143*d,.842,.627,.081,.062,.105,.013)
      e(.079*d,.863,.751,.032,.018,.037,-.007)
      e(.162*d,.816,.362,.081,.099,.134,.031,-.13*d,-.461)
      e(.222*d,.864,.399,.052,.071,.091,-.012)
      e(.221*d,.856,.393,.051,.057,.069,.008)
      pen(.013,[.19*d,.843,.531,.033],[.191*d,.908,.422,.044],[.168*d,.918,.29,.042],[.126*d,.891,.201,.024])
      e(.177*d,.848,.084,.083,.065,.113,.014,-.592*d)
      pen(.023,[.223*d,.54,.314,.078],[.183*d,.411,.486,.052],[.172*d,.382,.648,.041])
      pen(.019,[.226*d,.606,.286,.069],[.252*d,.587,.216,.059],[.23*d,.477,.091,.038])
   }
   // Channel continues under the two opposed rolls of the upper lip.
   e(0,.63,.54,.415,.136,.348,-.009)
   e(0,.647,.206,.161,.087,.413,-.012)
   for(const d of [-1,1]){
      pen(.014,[0,.826,.808,.031],[.116*d,.769,.747,.039],[.23*d,.738,.523,.041],
         [.273*d,.707,.351,.043],[.269*d,.632,.222,.036],[.258*d,.596,.277,.027])
      pen(.018,[0,.794,.798,.025],[.136*d,.724,.661,.027],[.231*d,.693,.447,.028],[.244*d,.636,.341,.023])
      pen(.01,[.261*d,.58,.317,.036],[.23*d,.487,.418,.041],[.19*d,.447,.581,.034],[.175*d,.391,.654,.028])
      pen(.009,[.226*d,.723,.443,.043],[.238*d,.64,.465,.039],[.235*d,.562,.486,.034],[.204*d,.494,.522,.012])
      pen(.01,[.163*d,.366,.577,.017],[.191*d,.35,.33,.016],[.163*d,.361,.201,.011])
      if(fine)for(let j=0;j<5;j++){
         const z=.459+j*.051,x=(.204-.013*j)*d
         pen(.005,[x,.732,z,.031],[x,.637+.011*j,z+.033,.026])
         pen(.005,[x,.448,z,.032],[x,.517-.013*j,z+.024,.026])
      }
   }
   // The thick tongue droops beyond the jaw, with a vein down the tip.
   pen(.02,[0,.427,.412,.11],[0,.431,.556,.102],[0,.411,.633,.088])
   e(0,.498,.495,.134,.043,.257,.013,0,.019)
   e(0,.473,.684,.143,.046,.131,.011,0,.437)
   if(small)pen(.021,[0,.481,.66,.091],[0,.411,.719,.079],[0,.344,.739,.051])
   else e(0,.435,.74,.122,.044,.069,.012,0,.49)
}
function mouthLines(g:Surface,s:Stone,a:Local){
   for(const d of [-1,1]){
      for(let i=0;i<6;i++){
         const k=i%2
         ridge(g,s,t=>{
            const [u,v]=curl(t,1.102+.24*i,1.279)
            return a.side(d,.788-.133*(i>>1)-.058*k+.059*u,.119+.087*k+.073*v,.39,.316)
         },.013,17,.958,.21)
         ridge(g,s,t=>a.side(d,.344+.017*i+.039*sin(t*PI),.543-.384*t,.338,.29),.012,10,.866,.159)
      }
      for(let j=0;j<3;j++){
         ridge(g,s,t=>{
            const [x,y]=curl(t,.866+j*.086,1.5)
            return a.top(.152*d+x*(.112-.014*j),.402+y*(.111-.016*j),1.083,.314)
         },.012,19,.977,.146)
         ridge(g,s,t=>a.side(d,.827+.024*j+.015*sin(PI*1.211*t),.242-.298*t,.41,.341),.011,12,.924,.224)
      }
      for(let k=0;k<7;k++)ridge(g,s,t=>a.top(d*(.017+.023*k),.461-.412*t,1.066,.347),.011,10,.826,.235)
      ridge(g,s,t=>a.side(d,.773-.132*t+.023*sin(4.76*t),.771-.55*t,.416,.39),.019,17,.972,.231)
      ridge(g,s,t=>a.front(d*t*.16,.784-.033*sin(PI*t*.75),.888,.259),.013,11,.953,.128)
      ridge(g,s,t=>a.front(d*t*.125,.442-.016*sin(t*PI),.858,.226),.011,9,.963,.286)
      for(let i=0;i<3;i++)ridge(g,s,t=>a.side(d,.406+.019*i-.018*cos(6*t),.655-.383*t,.372,.238),.012,13,.96,.148)
      ridge(g,s,t=>a.side(d,.756-.084*t,.759-.322*t,.377,.296),.017,11,.95,.093)
   }
   ridge(g,s,t=>a.top(.003*sin(t*PI),.516+.291*t,.604,.211),.012,11,.741,.3)
}
function inlet(small:boolean){
   return carving(small?'경회지 동안 용두':'경회지 북안 용두와 발',(g,fine)=>{
      const s=new Stone([-.487,-.108,-.296],[.978,1.253,1.238],fine?.0117:.057)
      s.tool([-.19,.327,-.143],[.19,.885,.171],.022,(x,y,z)=>
         max(abs(x)-.19,.327-y,y-.885,-.143-z,z-.171))
      const a=frame(s)
      if(!small){
         s.tool([-.334,.105,-.094],[.334,.348,.055],.011,(x,y,z)=>
            max(abs(x)-.334,.105-y,y-.348,-.094-z,z-.055))
         s.volume([0,.267,.005],[.226,.178,.168],.052)
         for(const d of [-1,1])for(let j=0;j<4;j++){
            const x=d*(.127+.069*j)
            a.pen(.004,[x,.292,-.059,.038],[x,.292,.082,.039],[x,.231,.135,.037],
               [x,.105,.142,.035],[x,.039,.107,.034],[x,.021,.066,.025])
         }
      }
      mouth(a,fine,small)
      if(fine)s.reduction=(x,y,z)=>z>.496||y>.713&&abs(x)>.151||y<.33?1:2
      finishBlock(g,s,fine,g=>{
         mouthLines(g,s,a)
         if(!small)for(const d of [-1,1])for(let j=0;j<4;j++){
            const x=d*(.137+.086*j)
            for(let i=0;i<4;i++)ridge(g,s,t=>a.front(x+.065*t-.0325,.085+i*.048-.018*sin(t*PI),.219,.149),.009,7,.937,.17)
            ridge(g,s,t=>a.front(x+.031*cos(t*PI),.046+.021*sin(PI*t),.193,.17),.01,8,.953,.133)
         }
      },([x,y,z])=>{
         if(y>.536&&y<.728&&abs(x)<.167&&z<.435)return z<.229?.266:.686
         if(y<.302&&z>.09&&abs(x)>.109&&abs(x)<.36)return .65+.342*(cos(91.061*(abs(x)-.127))*.5+.5)
         if(y>.412&&y<.518&&abs(x)<.147&&z>.664)return 1.15
         if(abs(y-.851)<.022&&z>.369&&z<.431&&abs(x)>.215)return .673
         if(y>.833&&abs(abs(x)-.08)<.03&&z>.738)return .639
         return 1
      })
   },13)
}
const north=inlet(false),east=inlet(true)

// The first three north bank stones have different treatments of the
// upper edge. A flat bevel, a pair of scrolls, and an inset field.
const blocks=[
   carving('경회지 모접은 석대',(g,fine)=>{
      if(!fine){g.box(0,.133,0,1,.27,1,0xffffff,Tex.Granite);return}
      squareTurn(g,[[.5,0],[.496,.227],[.456,.27]],.01)
   },6),
   carving('경회지 구름 석대',(g,fine)=>{
      squareTurn(g,[[.5,0],[.5,.184],[.468,.204],[.474,.306],[.453,.33]],.022)
      if(fine)for(let i=0;i<4;i++){
         const a=i*PI/2
         g.set(.473*sin(a),.222,.473*cos(a),a)
         for(const d of [-1,1]){
            fluting(g,t=>[d*(.354*t),.032+.031*cos(t*PI*2)-.015*t],.025,13,.267,.744)
            fluting(g,t=>{
               const [u,v]=curl(t,.376,1.39)
               return [d*(.353+.061*u),.038+.051*v]
            },.016,25,.479,.932)
         }
      }
   },7),
   carving('경회지 석함',(g,fine)=>{
      squareTurn(g,[[.5,0],[.5,.367],[.486,.38],[.402,.38],[.397,.344],[.351,.337],[.332,.353],[.312,.353],[.299,.308,.061]],.014)
      if(fine)for(let i=0;i<4;i++){
         const a=i*PI/2
         g.set(.498*sin(a),.194,.498*cos(a),a)
         fluting(g,t=>[.417*cos(t*PI*2),.118*sin(t*PI*2)],.009,32,.053)
      }
   },7)
]
const squarePool=carving('경회지 쌍두 수조',(g,fine)=>{
   const radius=(y:number)=>.317+.111*sin((y-.287)*PI/.284)
   const leg=[[.332,0],[.332,.16],[.228,.175],[.22,.283],[.317,.287]]
   for(let i=1;i<=8;i++){
      const y=.287+i*.142/8
      leg.push([radius(y),y])
   }
   squareTurn(g,[...leg,[.427,.56],[.414,.58],[.34,.58],[.298,.488]],.021)
   if(!fine)return
   for(let i=0;i<4;i++){
      const a=i*PI/2
      g.set(0,0,0,a)
      for(let n=-2;n<=2;n++){
         const key=n*.151
         for(const d of [-1,1]){
            chase(g,t=>{
               const y=.305+.112*sin(t*3.17)+.04*t**3
               return [key+d*(.074*cos(1.594*t)+.032*t**7),y,radius(y)]
            },.017,18,0xfffdf6,5,.24,Tex.Granite)
            chase(g,t=>{
               const [x,b]=curl(t,.177,1.184)
               const y=.351+.043*b
               return [key+d*(.031+.033*x),y,radius(y)]
            },.012,18,0xfffdf6,4,.268,Tex.Granite)
         }
      }
      g.set(.219*sin(a),.23,.219*cos(a),a)
      for(const d of [-1,1]){
         fluting(g,t=>[.183*t*d,.036*sin(t*PI*2)],.016,14)
         fluting(g,t=>{
            const [u,v]=curl(t,.922,1.318)
            return [d*(.129+.045*u),.002+.045*v]
         },.012,18,.35)
      }
   }
},9)
const head=carving('쌍두 수조 귀면',(g,fine)=>{
   const s=new Stone([-.44,-.07,-.659],[.9,.984,1.254],fine?.0167:.072)
   const h=frame(s,[0,.402,.124],0,.267)
   s.volume([0,.127,-.156],[.309,.288,.426],.088)
   haechiHead(h,fine)
   finishBlock(g,s,fine,g=>{
      haechiTrim(g,s,h)
      for(const d of [-1,1])for(let j=0;j<3;j++)for(let i=0;i<4;i++){
         const z=-.083-.101*i
         ridge(g,s,t=>h.side(d,-.114-j*.081-.052*sin(PI*t),z-.102*t,.435,.433),.013,7,.882,.24)
      }
   },haechiInk(h))
},5)
const bowl=carving('경회지 복련 수조',(g,fine)=>{
   squareTurn(g,[[.48,0],[.47,.133]],.021)
   const r=(y:number)=>.276+.174*cos((y-.212)*4.82)
   const foot=[]
   for(let i=0;i<=11;i++){
      const y=.127+.423*i/11
      foot.push([r(y),y])
   }
   const m=fine?48:20
   g.lathe(0,0,0,foot,m,0xffffff,Tex.Granite)
   if(fine){
      for(let j=0;j<8;j++){
         const angle=j*PI/4
         for(let k=0;k<3;k++){
            chase(g,t=>{
               const y=.134+.314*t-.069*k+.041*sin(12.42*t)
               const rad=r(max(.136,y))+.002,a=angle+.49*t+.18*sin(t*PI)+.095*k
               return [rad*sin(a),max(.132,y),rad*cos(a)]
            },.022,19,0xffffff,5,.25,Tex.Granite)
            chase(g,t=>{
               const [x,b]=curl(t,.491,1.37)
               const y=.443+.048*b,a=angle+.191*k+.148*x,rad=r(y)
               return [rad*sin(a),y,rad*cos(a)]
            },.012,21,0xffffff,4,.38,Tex.Granite)
         }
      }
      for(let i=0;i<32;i++){
         const a=i*PI/16
         g.lathe(.263*sin(a),.559,.263*cos(a),[[.003,-.032],[.026,-.019],[.029,.008],[.023,.027],[.003,.031]],7,0xffffff,Tex.Granite)
      }
   }
   g.lathe(0,0,0,[[.258,.5],[.277,.586],[.318,.604]],m,0xffffff,Tex.Granite)
   cup(g,.587,.172,.288,.443,12,fine,true)
   g.set(0,0,0,PI/12)
   cup(g,.742,.149,.43,.463,12,fine)
   g.set()
   cup(g,.87,.145,.453,.47,12,fine,true)
   g.lathe(0,0,0,[[.466,1.007],[.47,1.047],[.454,1.061],[.346,1.061],[.289,.852],[.002,.852]],m,0xffffff,Tex.Granite)
   g.lathe(0,0,0,[[.29,.88],[.002,.88]],m,0x414b40,Tex.Basin)
},10)
const pedestal=carving('경회루 동편 석대',(g,fine)=>{
   squareTurn(g,[[.215,0],[.212,.261],[.16,.278],[.214,.419],[.214,.485],[.146,.515],[.142,.621],[.198,.683],[.211,.75],[.213,.826]],.021)
   if(fine)lotusRow(g,.264,.165,.204,3)
},9)

export function lakeWater(g:Brush,beds:typeof northBeds,stones:typeof pondStones,spouts:typeof inlets,fine:boolean){
   const use=(m:Form)=>fine?m.near:m.far
   for(const {x,y,z,w,d} of beds){
      g.set(x,0,z)
      g.pin(0,.5*y,0,w,y,d,0xc5b89d,Tex.Blocks,w/3.166,.4)
      g.pin(0,y-.007,0,w-.038,.019,d-.117,0x888e4e,Tex.Moss,w/2,.43)
   }
   for(const [i,q] of stones.entries()){
      g.set(q.x,q.y,q.z)
      if(i<3)g.part(use(blocks[i]),0,0,0,q.w,1,q.d,paint.slab)
      if(i===3){
         g.part(use(squarePool),0,0,0,1,1,q.d/q.w,paint.stone)
         for(const d of [-1,1])g.part(use(head),d*.256,.157,.271,.161,.178,.263,paint.stone,Tex.White,1,1,d*.781)
         g.floor(0,.528,0,.594,.469,0x515954,Tex.Basin)
      }
      if(i===4)g.part(use(bowl),0,0,0,1,1,1,paint.stone)
      if(i===5){
         g.set(q.x-.436,q.y,q.z,-PI/2)
         g.pin(0,.265,0,.885,.462,.644,paint.stone,Tex.Granite)
         g.pin(0,.357,.324,.406,.279,.145,paint.slab,Tex.Granite)
         for(const s of [-1,1]){
            g.pin(s*.28,.303,-.896,.439,.492,1.256,paint.slab,Tex.Blocks,.751,.19)
            g.pin(s*.667,.256,-.459,.413,.43,1.546,paint.stone,Tex.Blocks,.544,.2)
         }
      }
      if(i===6)g.part(use(pedestal),0,0,0,1,1,1,paint.slab)
   }
   for(const [i,q] of spouts.entries()){
      g.set(q.x,q.y,q.z,i?-PI/2:0)
      g.part(use(i?east:north),0,0,q.d*.438,q.w,q.h,q.d,i?paint.slab:0xb0a796)
   }
   g.set()
}
