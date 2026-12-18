// Carved stones shared by the two eastern bridges and the rebuilt
// Geumcheongyo at the entrance to Gyeonghuigung. The 2002 museum
// account identifies both Donggwol bridges as sources for the work.
import type {V3} from '../../plan'
import {Stone} from '../sculpt'
import type {Surface} from '../surface'
import {Tex} from '../palette'
import {carving,finishBlock,frame,ridge,curl} from './chisel'
import {squareTurn,beads,lotusRow} from './stone-bands'
const {PI,cos,sin,abs}=Math
const tau=PI*2,stone=0xffffff
// Sample the arc before the first cut. Otherwise every following point
// would move into the groove left by its neighbour.
export function smile(s:Stone,width:number,from:number,reach:number,y:number,r:number){
 const path=Array.from({length:23},(_,i)=>{
    const k=i/11-1
    return s.surface([width*k,y+.034*k**4-.012*cos(5.2*k),from],[0,0,1],reach)
 })
 for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i]
   if(a&&b)s.stroke(a,b,r,r,-r*.45)
 }
}

// The haetae on the south pier has long straight forelegs, a short head,
// and a worn, rather blunt muzzle. Small end figures have a lower stance
// and a grin that runs right back across the cheeks.
export function beast(pier:boolean,crouched=false,leaning=false){
 return carving(leaning?'서궐 금천교 끝 석수':crouched?'옥천교 법수 해태':pier?'금천교 남면 해태':'금천교 이주석 돌짐승',(g,fine)=>{
   const s=new Stone([-.56,-.135,-.675],[1.12,1.453,1.518],fine?.0128:.057)
   const a=frame(s)
   const H=leaning?.859:crouched?.693:pier?.843:.734
   a.oval(0,.466,-.053,.291,.328,.435,.065)
   a.oval(0,.344,-.265,.317,.339,.277,.044)
   a.oval(0,.596,.158,.269,.367,.273,.069)
   if(leaning){
      // Arch23. The shoulders rise steeply in front of the haunch.
      // Straighten the forelimbs, preserving a hollow below the belly.
      a.oval(0,.441,-.202,.273,.284,.367,.055)
      a.pen(.082,[0,.491,-.233,.239],[0,.735,.218,.247],[0,.829,.29,.194])
      for(const k of [-1,1]){
         a.oval(k*.231,.295,-.239,.152,.231,.182,.014,0,.08)
         a.pen(.016,[k*.209,.42,-.187,.125],[k*.309,.241,-.079,.071],[k*.27,.114,.052,.067])
      }
   }else if(crouched){
      a.oval(0,.543,-.169,.346,.363,.399,.065,0,-.291)
      a.oval(0,.627,.045,.339,.389,.37,.067)
      a.oval(0,.153,-.052,.288,.229,.407,.029)
      a.oval(0,.402,-.223,.32,.395,.346,.071)
      for(const k of [-1,1]){
         a.oval(k*.24,.424,-.193,.153,.198,.311,.018,0,-.082)
         a.pen(.022,[k*.306,.522,-.19,.086],[k*.338,.413,.058,.085],[k*.321,.434,.186,.072])
      }
   }
   for(const t of [-1,1]){
      a.oval(t*.236,.264,-.248,.147,.209,.241,.04)
      a.oval(t*.237,.076,-.307,.14,.112,.244,.02)
      const u=t*(leaning?.192:crouched?.158:pier?.204:.27)
      if(leaning)a.pen(.021,[t*.136,.644,.213,.119],[u,.348,.354,.084],[u,.129,.433,.086],[u,.061,.439,.089])
      else a.pen(.041,[t*.165,.55,.221,.117],[u,.136,.326,.094],[u,.071,.383,.106])
      a.oval(u,.073,.436,.124,.115,.133,.031)
      if(fine)for(const d of [-1,1]){
         a.pen(-.006,[u+d*.035,.024,.555,.016],[u+d*.032,.115,.538,.016],[u+d*.031,.168,.512,.013])
      }
   }
   const h=leaning?frame(s,[0,H,.364],.128,.477,.91):frame(s,[.001,H,.318],pier?.027:-.016,crouched?.311:pier?.052:-.048,crouched?1.07:pier?1:1.16)
   h.oval(0,0,0,.252,.242,.239,.041)
   h.oval(0,-.047,.172,.23,.129,.202,.038)
   h.oval(0,-.104,.171,.207,.109,.172,.031)
   h.oval(0,.032,.311,.14,.082,.071,.022)
   for(const t of [-1,1]){
      h.oval(t*.19,.095,-.061,.083,.091,.077,.019)
      h.pen(.018,[t*.037,.113,.188,.043],[t*.114,.127,.164,.059],[t*.193,.089,.104,.041])
      if(!fine)continue
      h.oval(.113*t,.066,.198,.042,.027,.037,-.011)
      h.oval(.112*t,.06,.185,.025,.019,.026,.007)
      h.oval(.074*t,.042,.367,.029,.026,.024,-.006)
      h.pen(.011,[.007*t,-.116,.342,.012],[t*.037,-.133,.328,.014],[t*.094,-.107,.329,.015])
   }
   if(fine){
      smile(s,pier?.216:.238,.823,.45,leaning?.612:crouched?.482:pier?.756:.659,.017)
      s.reduction=(_x,y,z)=>z>.442&&(y>.495||y<.155)?1:z>.274||y>.531?2:3
   }
   finishBlock(g,s,fine,()=>{
      for(const t of [-1,1]){
         ridge(g,s,k=>h.front(t*(.04+.152*k),.152-.058*k+.023*sin(k*PI)),.016)
         ridge(g,s,k=>h.front(t*(.006+.136*k),-.136-.031*sin(PI*k)),.0122)
         for(const j of [0,1])ridge(g,s,k=>{
            const [u,v]=curl(k,j*PI)
            return h.side(t,.047+.082*u,-.132+.155*j+.075*v)
         },.013,16)
         if(crouched&&!leaning)for(let j=0;j<4;j++)ridge(g,s,k=>a.side(t,.415+.034*j+.114*sin(k*1.55),.134-.264*k),.013,13,.871,.223)
         if(leaning)ridge(g,s,k=>a.side(t,.27+.113*cos(4.52*k),-.218+.141*sin(4.52*k)),.013)
         else ridge(g,s,k=>a.side(t,.129+.19*k,-.376+.202*sin(2.451*k)),.019)
      }
   })
 },pier?8:6)
}

// A mask in the triangular stone between the arch rings. The two tusks
// are spared by cutting out the mouth *before* shaping the canines.
export const goblin=carving('금천교 홍예 귀면',(g,fine)=>{
 const s=new Stone([-.563,-.11,-.22],[1.126,1.082,.624],fine?.011:.041)
 const v=frame(s)
 v.oval(0,.39,.002,.411,.369,.123,.009)
 v.oval(0,.155,.066,.223,.126,.122,.021)
 v.oval(0,.452,.109,.293,.267,.1,.048)
 v.oval(0,.267,.184,.219,.078,.072,-.016)
 for(const t of [-1,1]){
   v.oval(t*.293,.31,.081,.084,.121,.093,.027)
   v.pen(.018,[0,.354,.169,.039],[t*.117,.329,.174,.046],[t*.235,.359,.174,.033],[t*.309,.397,.117,.033])
   v.pen(.013,[0,.177,.175,.031],[t*.146,.174,.157,.042],[t*.22,.222,.14,.022])
   v.oval(t*.177,.494,.172,.099,.083,.063,.011)
   v.oval(t*.177,.505,.226,.027,.035,.025,-.009)
   v.pen(.011,[t*.042,.521,.189,.037],[t*.151,.606,.146,.053],
      [t*.321,.625,.105,.061],[t*.407,.67,.078,.03],[t*.432,.748,.034,.021])
   v.oval(t*.078,.398,.221,.075,.054,.052,.013)
   v.oval(t*.075,.397,.268,.031,.022,.022,-.008)
   v.pen(.008,[t*.148,.309,.188,.037],[t*.161,.214,.194,.018])
   v.pen(.009,[t*.207,.192,.17,.024],[t*.222,.267,.186,.011])
   v.oval(t*.386,.49,.049,.081,.088,.042,.023)
   v.oval(t*.378,.501,.088,.034,.046,.035,-.009)
   if(fine)for(let j=0;j<2;j++)v.oval(t*(.026+.048*j),.291,.189,.024,.039,.019,.006)
 }
 v.oval(0,.465,.187,.069,.119,.096,.024)
 v.oval(0,.729,.042,.086,.062,.072,.013)
 if(fine)s.reduction=(_x,_y,z)=>z>.164?1:2
 finishBlock(g,s,fine,()=>{
    for(const t of [-1,1]){
       for(const i of [-1,1])ridge(g,s,k=>v.front(t*(.174+.105*cos(k*PI)),.485+i*.074*sin(k*PI)),.014,13,.9,.19)
       for(const j of [0,1])ridge(g,s,k=>v.front(t*(.048+.341*k),.538+.054*j+.189*k-.038*cos(5.78*k)),.016,17)
       ridge(g,s,k=>v.front(t*(.077+.18*k),.39-.033*sin(k*PI)),.011,13)
       ridge(g,s,k=>{
          const [x,y]=curl(k,PI*.97)
          return v.front(t*(.316+.094*x),.413+.076*y)
       },.012,23)
    }
 },([x,y,z])=>z<.167&&y>.21&&y<.294&&abs(x)<.175?.51:z<.109?.744:.958)
},9)

// True openwork rather than black marks on a continuous parapet. The
// four small lobes terminate at a recessed bevel. The faces on either side
// have matching half-columns at the outer ends and a central lotus stem.
export function openings(g:Surface,fine:boolean,ok=false){
 const n=fine?48:16
 for(const cx of [-.25,.25]){
    const ray=(i:number,z:number,k:number):V3=>{
       const a=tau*i/n,x=cos(a),y=sin(a)
       const limb=ok?1+.108*cos(4*a)+.055*cos(8*a):1+.117*cos(4*a)-.047*cos(8*a)
       const edge=Math.max(abs(x),abs(y))
       if(!k)return [cx+.25*x/edge,.5+.5*y/edge,z]
       const size=k===1?1.105:1
       return [cx+(ok?.087:.111)*x*limb*size,.493+(ok?.219:.164)*y*limb*size,z]
    }
    for(let j=1;j<=n;j++){
       const strip=(z:number,k:number,h:number,t:number,c:number,ao=1)=>{
          g.quad(ray(j-1,z,k),ray(j,z,k),ray(j,h,t),ray(j-1,h,t),c,Tex.Granite,.067,.236,.97,ao)
       }
       strip(.053,0,.053,1,stone)
       strip(.053,1,.036,2,stone,.732)
       strip(.036,2,-.036,2,0xcac3b9,.847)
       strip(-.036,2,-.053,1,0xe2ded5)
       strip(-.053,1,-.053,0,stone,.978)
    }
 }
}

// Separate shafts and finials. Each station has its own surveyed
// dimensions. The mouldings are scaled from the 20 mm chamfer and
// 50 mm fillet on the middle of each broad face.
export const shaft=carving('옥천교 쌍사 기둥',(g,fine)=>{
 squareTurn(g,[[.157,0],[.157,.696]],.019)
 for(let j=0;j<4;j++){
    g.set(0,0,0,j*PI/2)
    for(const k of [-1,1])g.box(k*.016,.35,.159,.019,.692,.011,0xedece2,Tex.Granite)
    if(fine)g.box(0,.351,.159,.009,.691,.013,0xfdfcf4,Tex.Granite)
 }
 g.unitBlock()
},8)

export const pedestal=carving('옥천교 법수 상대와 하대',(g,fine)=>{
 squareTurn(g,[[.171,0,.035],[.176,.012,.035],[.157,.114,.033],[.142,.13,.027],
   [.152,.147,.034],[.147,.175,.023],[.166,.249,.041],[.182,.292,.042],[.178,.311,.041]])
 if(fine){
    lotusRow(g,.018,.106,.161,5)
    beads(g,.148,.147,8,.019)
    lotusRow(g,.178,.124,.169,5)
 }
 g.unitBlock()
},8)
