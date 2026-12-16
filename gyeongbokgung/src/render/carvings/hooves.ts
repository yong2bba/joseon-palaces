import type {V3} from '../../plan'
import {type Surface,unit,sub} from '../surface'
import {Stone} from '../sculpt'
import {carving,frame,finishBlock,ridge,type Local} from './chisel'
const {abs,sin,cos,PI}=Math

// The plain figures have suffered more loss at their projecting features.
// Keep the low ear or horn stubs, flat eye rims and pin-prick nostrils.
// They have different spines and folded limbs (338, 344–346, 348–349).
type Hoofed='말'|'양'|'소'
function muzzle(h:Local,kind:Hoofed){
   const {oval:e,pen}=h
   const horse=kind==='말',ox=kind==='소'
   const end=horse?.443:ox?.376:.307
   e(0,0,-.027,.225,.215,.225,.027)
   e(0,-.014,.126,horse?.159:ox?.163:.155,.171,.229,.067)
   e(0,-.027,end-.093,horse?.117:ox?.128:.094,.127,.149,.047)
   pen(.038,[0,.158,-.048,.067],[0,.146,.074,.047],[0,.097,end-.048,.024])
   for(const d of [-1,1]){
      if(!horse){
         // The sheep has swept, low-set horns; the ox a more upright pair of stubs.
         if(ox){
            pen(.036,[.134*d,.074,-.124,.084],[.17*d,.133,-.104,.062],[.145*d,.194,-.052,.025])
         }else{
            pen(.024,[.128*d,.115,-.113,.082],[.198*d,.057,-.101,.081],
               [.25*d,-.028,-.074,.061],[.239*d,-.088,-.019,.055],[.229*d,-.089,.032,.028])
         }
      }
      // The worn annular eyes are set on the side of the face, with a brow ridge.
      e(d*.148,.108,.063,.052,.045,.055,-.009,d*.77)
      e(d*.143,.102,.064,.048,.039,.045,.005,d*.73)
      pen(.012,[d*.081,.167,.12,.017],[d*.121,.157,.069,.019],[d*.176,.115,.014,.01])
      e(d*.064,.046,end+.021,horse?.018:.013,horse?.026:.015,horse?.03:.018,-.005,d*.357)
   }
   if(horse){
      // Fringe above the eyes. The mane continues down one side of the neck.
      e(0,.123,-.149,.199,.119,.124,.033)
      for(let j=-4;j<=4;j++){
         const x=j*.038
         pen(.009,[x,.137,-.181,.042],[x*.94,.213-.019*abs(j),-.122,.036],[x*.87,.215-.011*abs(j),-.044,.018])
      }
   }
   e(0,-.108,end+.025,.116,.016,.077,-.006)
}
function eyelids(g:Surface,s:Stone,h:Local){
   for(const d of [-1,1]){
      const from=h.pt(.127*d,.09,.056)
      const out=unit(sub(from,h.pt(0,0,0)))
      const lid=(r:number,z:number)=>s.surface(h.pt(d*(.254-.65*r),.185+.767*r,z+.077),out,.244)
      ridge(g,s,t=>lid(.047*sin(PI*2*t),.062+.051*cos(PI*2*t)),.009,20,.77,.13)
      ridge(g,s,t=>lid(-.061+.019*cos(PI*1.52*t),-.01+.133*t),.009,11,.876,.45)
   }
}
function eyeInk(h:Local){
   return (p:V3)=>{
      const [x,y,z]=h.inverse(p)
      if(z>.291&&abs(y-.046)<.016&&abs(abs(x)-.064)<.012)return .72
      if(abs(abs(x)-.149)<.058&&abs(y-.108)<.047&&abs(z-.066)<.054)return .79
      return 1
   }
}
function horse(g:Surface,fine:boolean){
   const s=new Stone([-.66,-.117,-.669],[1.375,1.52,1.375],fine?.0174:.076)
   const b=frame(s),h=frame(s,[.216,.847,.212],-.047,1.233)
   b.oval(-.092,.353,-.163,.34,.341,.344,.094)
   b.oval(.117,.481,-.013,.296,.317,.383,.081,.318)
   b.pen(.093,[.102,.432,-.157,.244],[.216,.686,-.093,.232],[.221,.809,.095,.217])
   // Curled foreleg below the muzzle, bent at the knee back under the chest.
   b.pen(.022,[.298,.481,-.141,.121],[.39,.298,-.004,.089],[.416,.293,.231,.099],
      [.38,.193,.369,.086],[.354,.068,.378,.099],[.337,.074,.121,.077])
   b.oval(.256,.101,.267,.161,.172,.158,.038)
   b.oval(.03,.109,.24,.115,.168,.165,.047)
   b.oval(-.252,.283,-.058,.217,.311,.295,.053)
   b.pen(.047,[-.31,.237,-.213,.142],[-.378,.181,.121,.107],[-.352,.071,.325,.105])
   b.oval(-.247,.092,.327,.135,.136,.106,.059)
   b.pen(.045,[.267,.674,-.264,.113],[.355,.492,-.316,.104],[.343,.244,-.28,.111],
     [.379,.066,-.175,.092],[.374,.029,-.215,.072])
   b.oval(.05,.056,-.08,.334,.166,.334,.034)
   muzzle(h,'말')
   for(let j=-3;j<=3;j++){
      const x=.221+.045*j,k=abs(j)*.015
      b.pen(.02,[x,.993-k,.188,.051],[x,.993-k,.042,.058],[x,.931-k,-.134,.048],
         [x,.821-k,-.232,.033],[x-.01,.731-k,-.264,.014])
   }
   if(fine)s.reduction=(x,y,z)=>x>-.036&&y>.336&&z>-.09?1:2
   finishBlock(g,s,fine,g=>{
      eyelids(g,s,h)
      for(let j=0;j<11;j++){
         const x=.068+j*.028
         ridge(g,s,t=>b.top(x+.035*sin(3.43*t),.33-.604*t,1.23,.527),.013,19,.846,.47)
      }
      for(let j=-5;j<=5;j++){
         ridge(g,s,t=>h.top(.033*j+.01*sin(4.58*t+.3*j),-.213+.193*t+.005*cos(j),.368,.359),.014,12,.783,.39)
         if(j<0)continue
         ridge(g,s,t=>b.side(-1,.027+j*.023+.132*t+.041*sin(t*6.28),-.331+.611*t),.012,17,.846,.32)
      }
   },eyeInk(h))
}

function sheep(g:Surface,fine:boolean){
   const s=new Stone([-.713,-.123,-.661],[1.448,1.533,1.431],fine?.018:.073)
   const b=frame(s),h=frame(s,[.189,.796,.252],-.032,.941)
   b.oval(-.097,.276,-.133,.386,.349,.361,.048)
   b.pen(.063,[.091,.347,-.114,.279],[.136,.589,.028,.271],[.126,.735,.139,.219])
   b.oval(-.26,.283,-.007,.204,.279,.351,.038)
   b.oval(.248,.298,-.257,.187,.253,.187,.038)
   for(const d of [-1,1]){
      const z=.103+d*.221
      b.pen(.045,[.174,.51,z-.052,.15],[.217,.258,z,.115],[.313,.091,z,.121])
      b.oval(.371,.073,z,.142,.114,.133,.016)
      b.oval(.477,.062,z,.058,.089,.016,-.007)
   }
   b.pen(.044,[-.374,.127,-.182,.111],[-.358,.09,.153,.124],[-.239,.085,.36,.099])
   b.oval(-.058,.075,.284,.172,.166,.162,.051)
   b.oval(-.017,.045,-.011,.41,.151,.381,.037)
   muzzle(h,'양')
   if(fine)s.reduction=(x,y,z)=>x>-.094&&y>.492&&z>.058?1:2
   finishBlock(g,s,fine,g=>{
      eyelids(g,s,h)
      for(const d of [-1,1])ridge(g,s,t=>h.side(d,.036+.089*cos(4.53*t),-.074+.092*sin(4.53*t),.339,.257),.014,18,.81,.29)
      for(let j=0;j<6;j++){
         ridge(g,s,t=>b.front(-.458+.259*t,.042+.025*j+.133*(1-t)**2,.542,.336),.013,12,.854,.26)
         ridge(g,s,t=>b.side(-1,.116+.023*j+.081*t,.351-.411*t),.013,14,.814,.24)
      }
      for(const d of [-1,1]){
         for(const j of [-1,0,1]){
            ridge(g,s,t=>b.side(1,.009+.138*t,.103+.221*d+.058*j+.016*t),.013,9,.712,.37)
         }
      }
   },eyeInk(h))
}

function ox(g:Surface,fine:boolean){
   const s=new Stone([-.701,-.134,-.71],[1.43,1.547,1.456],fine?.018:.074)
   const b=frame(s),h=frame(s,[.162,.813,.145],-.035,1.077,1.111)
   b.oval(-.074,.323,-.141,.38,.356,.383,.064)
   b.oval(.017,.512,-.097,.313,.304,.368,.072,.56)
   b.oval(-.092,.667,-.188,.18,.201,.22,.062,.338)
   b.pen(.065,[-.05,.501,-.097,.259],[.079,.694,.005,.243],[.11,.729,.099,.2])
   b.oval(.241,.269,-.217,.224,.253,.271,.039)
   b.pen(-.018,[-.358,.614,-.089,.021],[-.419,.531,-.072,.022],[-.443,.443,-.04,.02])
   b.oval(-.316,.238,-.078,.193,.269,.313,.043)
   b.pen(.033,[-.349,.366,-.276,.105],[-.402,.288,-.113,.114],[-.364,.199,.151,.11],
         [-.283,.069,.277,.086])
   b.pen(.038,[.247,.367,-.076,.144],[.337,.192,-.043,.114],[.336,.125,.262,.142])
   b.pen(.032,[-.194,.37,.115,.129],[-.236,.13,.283,.126],[.134,.129,.32,.131])
   b.oval(.084,.117,.361,.178,.146,.126,.032)
   b.oval(-.032,.061,-.01,.364,.154,.389,.048)
   // Fold of hide around the humped shoulders.
   b.pen(.012,[.436,.291,-.254,.029],[.369,.523,-.233,.043],[.231,.71,-.177,.048],
      [.047,.81,-.188,.057],[-.143,.827,-.141,.047],[-.295,.701,-.149,.043],[-.386,.547,-.122,.034])
   muzzle(h,'소')
   if(fine)s.reduction=(x,y,z)=>x>-.114&&y>.384&&z>-.07?1:2
   finishBlock(g,s,fine,g=>{
      eyelids(g,s,h)
      for(let j=0;j<6;j++){
         ridge(g,s,t=>b.front(-.385+.243*t,.065+.027*j+.021*sin(4.13*t),.519,.4),.017,13,.86,.26)
         ridge(g,s,t=>b.side(-1,.062+.027*j+.033*sin(3.741*t),.278-.321*t),.015,13,.766,.38)
         if(j<2)for(const d of [-1,1]){
           ridge(g,s,t=>b.side(d,.382+.033*j+.36*t,-.046-.097*t),.025,16,.942,.43)
         }
      }
      for(let j=0;j<4;j++){
         ridge(g,s,t=>b.front(.008+j*.063+.025*t,.011+.14*t,.563,.278),.018,9,.81,.22)
      }
   },eyeInk(h))
}

export const horsePost=carving('월대 말',horse,6.6)
export const sheepPost=carving('월대 양',sheep,6.6)
export const oxPost=carving('월대 소',ox,6.6)
