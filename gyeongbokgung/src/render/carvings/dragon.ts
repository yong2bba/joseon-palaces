import type {V3} from '../../plan'
import {type Surface,unit,cross,sub} from '../surface'
import {Stone} from '../sculpt'
import {carving,curl,frame,finishBlock,profile,ridge,type Local} from './chisel'

const {sin,cos,PI,abs,max}=Math

// The dragon head is raised from the block under the chin. A scooped
// mouth, two short rows of teeth and long corner teeth inside the swept lips.
export function dragonMask(h:Local,fine:boolean,closed=false){
   const {oval:e,pen}=h
   e(0,0,0,.258,.213,.239,.056)
   e(0,-.041,.143,.228,.176,.183,.038)
   e(0,-.189,.171,.171,.081,.155,.033)
   e(0,.021,.231,.179,.101,.114,.031)
   e(0,.09,.249,.096,.102,.115,.019)
   if(!closed)e(0,-.085,.282,.185,.073,.119,-.011)
   else e(0,-.092,.324,.171,.061,.058,-.011)
   for(const d of [-1,1]){
      e(.066*d,.097,.275,.078,.076,.081,.027)
      e(.083*d,.065,.339,.028,.026,.025,-.006,d*.476,-.42)
      e(.163*d,.067,.151,.082,.057,.077,-.008,d*.626)
      e(.171*d,.067,.172,.067,.058,.073,.004,d*.62)
      pen(.018,[.038*d,.114,.191,.039],[.115*d,.147,.177,.046],[.203*d,.127,.105,.043],
         [.237*d,.09,.024,.036],[.236*d,.089,-.111,.012])
      pen(.011,[0,.007,.346,.021],[.101*d,.013,.311,.026],[.19*d,.042,.237,.022],
            [.239*d,.033,.14,.029],[.256*d,-.031,.079,.021],[.232*d,-.06,-.009,.01])
      pen(.011,[.073*d,-.026,.332,.026],[.152*d,-.006,.276,.024],[.215*d,.001,.212,.024],
         [.233*d,-.047,.164,.016])
      pen(.015,[.15*d,-.027,.283,.039],[.136*d,-.096,.307,.029],[.125*d,-.158,.315,.012])
      pen(.012,[0,-.169,.309,.018],[.115*d,-.162,.282,.022],[.187*d,-.127,.194,.018])
      if(!closed){
         pen(.009,[.156*d,-.177,.246,.024],[.174*d,-.092,.258,.022],[.19*d,-.07,.262,.011])
      }
      // Fan of short teeth behind the curved canines.
      if(fine)for(let j=0;j<3;j++){
         const x=d*(.018+.036*j)
         pen(.004,[x,-.005,.299,.024],[x,-.071,.289-j*.009,.021])
         pen(.004,[x,-.155,.286,.024],[x,-.123,.283-j*.009,.02])
      }
      if(closed||!fine)e(d*.054,-.071,.257,.059,.076,.054,.011)
      e(d*.228,.03,-.092,.056,.087,.105,.014,-.19*d,.41)
      e(d*.274,.032,-.105,.042,.061,.067,-.012,-.19*d,.415)
   }
   e(0,.158,.021,.104,.071,.163,.02)
}
export function dragonInk(h:Local){
   return (p:V3)=>{
      const [u,y,z]=h.inverse(p),x=abs(u)
      if(y>-.157&&y<-.042&&x<.133&&z>.145){
         if(abs(y+.095)<.013||z<.251)return .468
         return y<-.055&&abs(u-Math.round(u/.036)*.036)<.006?.676:.946
      }
      if(z>.268&&abs(y-.066)<.028&&abs(x-.087)<.029)return .54
      if(z>.103&&z<.246&&abs(x-.163)<.086&&abs(y-.066)<.063){
         if(abs(x-.192)<.023&&abs(y-.073)<.023&&z>.167)return .638
         return z<.161?.621:.948
      }
      return 1
   }
}
export function dragonLines(g:Surface,s:Stone,h:Local){
   for(const d of [-1,1]){
      for(let j=0;j<3;j++){
         ridge(g,s,t=>h.front(d*(.051+.191*t),.134+.024*j+.037*sin(4.42*t),.344,.385),.011,13,.851,.29)
         ridge(g,s,t=>h.side(d,-.058-.039*j+.047*sin(t*4.61),.246-.216*t,.33,.263),.014,10,.873,.38)
      }
      ridge(g,s,t=>h.front(d*(.169+.064*cos(PI*t)),.071-.049*sin(PI*t),.284,.243),.011,12,.8,.1)
      ridge(g,s,t=>h.side(d,.017+.036*cos(6.16*t),-.113+.049*sin(6.16*t),.339,.179),.012,11,.821,.27)
      ridge(g,s,t=>h.front(.143*d+.022*d*sin(4.43*t),-.03-.088*t,.331,.205),.011,11,.9,.1)
   }
}

// The tip of the coiled tail turns through the stone in front of the rear
// claw. Lay each scale across the direction of the changing centreline.
function coil(t:number):V3{
   const a=-.804+t*PI*2
   return [-.079+.422*cos(a),.262+.125*t+.04*sin(2*a),-.017+.372*sin(a)]
}
function loop(t:number):V3{
   const a=PI*t
   return [-.155-.19*sin(a),.682+.164*sin(a)-.26*t,-.393+.749*t]
}
function scales(g:Surface,s:Stone){
   for(let i=0;i<17;i++)for(let j=-3;j<=3;j++){
      ridge(g,s,t=>{
         const v=(i+.81*sin(PI*t))/17,p=loop(v)
         const d=(j+t-.5+i%2*.5)*.406
         const tangent=unit(sub(loop(v+.005),loop(v-.005)))
         const up=unit(cross([-1,0,0],tangent)),out=cross(tangent,up)
         const n=up.map((x,k)=>x*sin(d)+out[k]*cos(d)) as V3
         return s.surface([p[0]+n[0]*.183,p[1]+n[1]*.183,p[2]+n[2]*.183],n,.11)
      },.013,6,.938,.21)
   }
   for(let j=0;j<34;j++){
      const t=j/34
      for(let k=0;k<8;k++){
         const a0=(k+.5*(j%2)-3.75)*.37
         ridge(g,s,u=>{
            const a=a0+.414*(u-.5),v=t+.026*sin(PI*u)
            const [x,y,z]=coil(v)
            const m=-.804+v*PI*2
            const n:V3=[cos(m)*cos(a),sin(a),sin(m)*cos(a)]
            const r=.203
            return s.surface([x+n[0]*r,y+n[1]*r,z+n[2]*r],n,.132)
         },.014,6,.946,.21)
      }
   }
}
function azure(g:Surface,fine:boolean){
   const s=new Stone([-.78,-.118,-.774],[1.56,1.678,1.548],fine?.0175:.074)
   const b=frame(s)
   const h=frame(s,[.191,.906,.149],.074,-.261,1.026)
   b.oval(.016,.327,-.033,.305,.312,.324,.058)
   b.oval(.206,.518,.106,.193,.304,.267,.098)
   b.pen(.067,[.133,.515,-.025,.212],[.095,.743,-.154,.211],[.134,.866,.004,.222])
   b.oval(-.143,.324,.04,.174,.399,.272,.048,0,.48)
   for(let j=0;j<20;j++)s.stroke(loop(j/20),loop((j+1)/20),.123,.123,.014)
   for(let j=0;j<32;j++){
      const t=j/32
      s.stroke(coil(t),coil(t+1/32),.136+.003*t,.136+.003*t,.022)
   }
   // Claw resting on the coils, a folded paw at the base and another straight ahead.
   b.pen(.028,[-.107,.478,-.077,.127],[-.248,.521,-.081,.128],[-.436,.559,-.106,.107])
   b.oval(.27,.339,.267,.128,.307,.127,.039)
   b.oval(.295,.089,-.288,.193,.173,.167,.034)
   b.oval(.112,.138,-.057,.269,.219,.29,.031)
   for(let i=0;i<4;i++){
      const z=.032-.075*i,k=abs(i-1.5)*.031
      b.pen(.009,[-.417,.599-k,z-.033,.052],[-.519,.589-k,z-.035,.05],
         [-.579,.539-k,z-.049,.041],[-.612,.468-k,z-.029,.014])
      b.pen(.006,[.141+i*.076,.236,.354,.065],[.146+i*.084,.146,.447-k,.055],
        [.143+i*.087,.041,.493-k,.046],[.144+i*.087,-.01,.496-k,.037])
      b.pen(.018,[.338,.323,-.165+i*.08,.065],[.443,.214,-.158+i*.08,.053],
        [.469,.108,-.162+i*.08,.047],[.463,.097,-.157+i*.08,.017])
   }
   b.oval(-.281,.088,.299,.206,.171,.207,.055)
   b.oval(-.304,.101,-.279,.197,.21,.194,.055)
   b.pen(.033,[-.393,.061,.144,.105],[-.523,.179,.035,.095],[-.561,.23,-.065,.073],
      [-.605,.286,-.157,.075],[-.62,.312,-.06,.055])
   for(let j=0;j<4;j++){
      b.pen(.012,[.381,.614-j*.066,.103,.049],[.443,.63-j*.059,-.023,.044],
         [.406,.596-j*.047,-.113,.028],[.373,.52-j*.042,-.134,.01])
   }
   b.pen(.036,[.066,.336,.384,.118],[.071,.55,.349,.133],[.132,.702,.323,.118])
   dragonMask(h,fine)
   for(const d of [-1,1]){
      h.pen(.018,[d*.076,.141,.003,.062],[d*.106,.177,-.107,.051],[d*.133,.132,-.245,.036],
         [d*.14,.077,-.293,.021])
   }
   if(fine)s.reduction=(x,y,z)=>y<.447&&x<.391&&z<.392?2:1
   finishBlock(g,s,fine,g=>{
      dragonLines(g,s,h)
      scales(g,s)
      for(let j=0;j<5;j++){
         ridge(g,s,t=>b.front(.041+.096*sin(3.471*t)+j*.038,.341+.42*t,.611,.291),.022,18,.86,.47)
         if(j<3)ridge(g,s,t=>b.side(-1,.211+j*.025+.123*sin(t*PI),.017-t*.31),.024,13,.93,.35)
      }
      // Fluted beard suspended below the chin; a fan of striations on the neck.
      for(let j=0;j<9;j++){
         ridge(g,s,t=>b.front(.11-.018*j+.129*t+.021*sin(t*5),.39+.371*t,.594,.307),.017,17,.79,.39)
         ridge(g,s,t=>b.top(-.11+j*.033,-.39+t*.395,1.05,.466),.016,17,.93,.41)
      }
      for(let j=0;j<5;j++){
         ridge(g,s,t=>b.front(.136+t*.314,.188+j*.048+.047*t-.022*sin(t*PI)),.016,13,.917,.26)
         ridge(g,s,t=>b.side(-1,.023+.017*j+(.056+j*.031)*sin(PI*t),.115+t*.317),.015,14,.887)
      }
      for(const [y,z,r] of [[.212,-.018,.14],[.252,-.288,.082],[.129,-.171,.106]]){
         ridge(g,s,t=>{
            const [u,v]=curl(t,.196,1.23)
            return b.side(-1,y+u*r,z+v*r)
         },.024,21,.91,.48)
      }
      for(let j=0;j<4;j++){
         ridge(g,s,t=>b.side(1,.178+.031*j+.129*sin(t*5.91),.256-t*.551),.016,17,.79,.48)
         ridge(g,s,t=>b.side(1,.786-.075*j+.077*sin(t*5.12),.228-t*.518),.021,16,.89,.48)
         ridge(g,s,t=>b.front(-.26+.033*j-.076*sin(5.17*t),.021+.164*t),.017,12,.78,.47)
         ridge(g,s,t=>b.front(.141+.085*j+.013*sin(4.17*t),.012+.149*t),.014,11,.97,.13)
      }
   },dragonInk(h))
}
export const blueDragon=carving('월대 청룡',azure,8)

// This is the smooth, coiling gyo at the smaller east stair. On the two
// measured blocks the body is one broad band, with a groove down its edge.
function waterSnake(g:Surface,fine:boolean){
   const s=new Stone([-.738,-.129,-.713],[1.47,1.59,1.447],fine?.0179:.073)
   const b=frame(s)
   const h=frame(s,[.204,.752,.183],.114,.064,.934)
   b.oval(.105,.291,-.046,.356,.31,.369,.078)
   b.oval(.231,.412,.118,.204,.318,.233,.079)
   b.pen(.06,[.142,.31,-.211,.224],[.138,.532,-.094,.228],[.167,.706,.091,.209])
   b.oval(-.2,.214,-.173,.279,.207,.251,.069)
   b.oval(-.22,.077,.056,.204,.187,.354,.044)
   b.oval(.257,.082,.261,.184,.139,.246,.042)
   // The high return bends inwards over the hollow of the haunch.
   const route=profile([
      [0,.198,.645,-.029],[.18,.068,.579,-.29],[.35,-.183,.462,-.37],
      [.49,-.391,.32,-.271],[.61,-.476,.277,-.061],[.728,-.444,.352,.14],
      [.816,-.378,.51,.21],[.89,-.319,.618,.143],[.96,-.304,.605,.023],[1,-.312,.527,.018]
   ])
   const curve=(t:number)=>route(t) as V3
   for(let i=0;i<31;i++){
      const r=(i:number)=>.132-max(0,i-23)*.01
      s.stroke(curve(i/31),curve((i+1)/31),r(i),r(i+1),.021)
   }
   b.oval(-.368,.483,-.04,.174,.112,.149,-.019)
   b.pen(.027,[-.168,.144,-.234,.098],[-.236,.302,-.182,.101],[-.316,.406,-.143,.081],
      [-.344,.45,-.072,.071],[-.289,.416,.008,.039])
   s.tool([-.509,-.058,-.473],[.493,.092,.469],.037,(x,y,z)=>
      max(abs(x)-.447,abs(z)-.425,abs(y-.014)-.043))
   for(const d of [-1,1]){
      const x=.012+d*.274
      b.oval(x,.116,.319,.138,.111,.146,.024)
      for(let j=-1;j<=1;j++){
         b.pen(.01,[x+.079*j,.173,.366,.058],[x+.076*j,.102,.429,.055],[x+.078*j,.018,.458-.012*abs(j),.048])
      }
   }
   b.pen(.038,[.154,.293,.274,.143],[.159,.421,.328,.096],[.21,.57,.318,.094])
   dragonMask(h,fine,true)
   if(fine)s.reduction=(x,y,z)=>y>.537&&x>-.053&&z>.071||z>.32?1:2
   finishBlock(g,s,fine,g=>{
      dragonLines(g,s,h)
      for(const j of [-1,1]){
         ridge(g,s,t=>{
            const u=.17+.709*t
            const [x,y,z]=curve(u)
            const tangent=unit(sub(curve(u+.006),curve(u-.006)))
            const axis=unit([x,0,z])
            const up=unit(cross(axis,tangent)),out=cross(tangent,up)
            const n=out.map((a,k)=>a*.761+j*.648*up[k]) as V3
            return s.surface([x+.171*n[0],y+.171*n[1],z+.171*n[2]],n,.104)
         },.016,49,.875,.034)
      }
      for(let j=-3;j<=3;j++){
         ridge(g,s,t=>b.front(.161+j*.026+.025*t,.266+t*.243,.531,.266),.015,12,.836,.34)
         ridge(g,s,t=>b.top(.096+.026*j,-.38+.503*t,1,.619),.015,14,.924,.46)
      }
      ridge(g,s,t=>{
         const [x,y]=curl(t,2.6,-1.29)
         return b.side(-1,.526+.103*y,.067+.093*x)
      },.017,23,.845,.48)
   },dragonInk(h))
}
export const serpent=carving('월대 뱀',waterSnake,7.2)
