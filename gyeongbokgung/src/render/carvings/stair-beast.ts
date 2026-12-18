import {towerCat} from './tower-figures'
import {jagyeongCat} from './jagyeong'
import {longCat,shortCat,libraryPost} from './library-stones'
import {seatedHaechi} from './haechi'
import {newelDragon} from './newel-dragon'
import {bridgeDragon} from './seated'
import type {V3} from '../../plan'
import {clamp,mix} from '../../measure'
import type {Surface} from '../surface'
import type {Brush} from '../brush'
import {Stone,stampStone} from '../sculpt'
import {carving,curl,profile,ridge,sweep} from './chisel'

const {sin,cos,abs,min,max,sqrt,PI}=Math

// The gate beast is the whole stone running down the stair. Coordinates
// in metres, from the raised rump at z=0 to the claws at z=1.111.
// NRICH 1109 and the surviving Geunjeongmun stair. Only the visible
// relief rises above the stepped underside, which keys into the treads.
const back=profile([
 // z, half width, crown above the toes, spring of the curved section
 [0,.112,.476,.455],[.036,.143,.603,.477],[.115,.169,.696,.513],
 [.213,.183,.735,.557],[.297,.18,.719,.529],[.46,.177,.658,.456],
 [.655,.17,.559,.381],[.803,.163,.469,.298],[.887,.154,.39,.249],
 [.946,.151,.212,.14],[1.012,.148,.148,.087],[1.044,.131,.063,.01]
])
// A longer incline and a full fourth rise lie under the Geunjeongjeon
// beasts (sections 324, 327). A longer crest ends in a narrower brow.
const longBack=profile([
 [0,.047,.914,.907],[.029,.116,1.039,.889],[.116,.176,1.081,.886],
 [.202,.183,1.067,.865],[.337,.18,.997,.783],[.473,.176,.894,.686],
 [.624,.175,.753,.577],[.733,.165,.639,.466],[.801,.157,.549,.402],
 [.873,.15,.435,.341],[.957,.145,.294,.213],[1.044,.127,.101,.047]
])
function body(s:Stone,hall=false){
  const section=hall?longBack:back
  let z0=NaN,w=0,H=0,h=0
  s.tool([-.19,-.033,0],[.19,hall?1.092:.74,1.088],.003,(x,y,z)=>{
     if(z!==z0){z0=z;[w,H,h]=section(z)}
     const a=abs(x)/w,b=max(0,y-h)/(H-h),r=min(w,H-h)
     const contour=(sqrt(a*a+b*b)-1)*r
     return max(contour,-z,z-1.044,-y-.041)
  })
  // The belly of the stone follows the slope. The lower parts are
  // let into the steps, so that no open seam shows under the flank.
  const cut=hall?(z:number)=>.835-.849*z:(z:number)=>.436-.592*z
  s.tool([-.24,-.09,-.07],[.24,hall?.981:.57,1.17],-.003,(_,y,z)=>y-cut(z))
  if(hall)s.support=(_x,z)=>max(0,cut(z))
}

// Split lotus nose, an upper lip rolling around each cheek, four
// toes to a paw. The tooth row sits behind the two curled canines.
export function beastHead(s:Stone,fine:boolean){
  const e=s.volume.bind(s)
  e([0,.343,.883],[.17,.151,.154],.047)
  e([0,.28,.936],[.151,.085,.134],.048)
  e([0,.287,1.019],[.099,.069,.077],.031)
  e([0,.361,.991],[.108,.064,.103],.033)
  e([0,.435,.921],[.062,.063,.087],.023)
  // Raised central ridge, low and swept back along the crest.
  sweep(s,.025,[0,.47,.846,.032],[0,.512,.796,.043],[0,.553,.737,.037],
       [0,.582,.708,.023],[0,.581,.678,.01])
  // Deep folds above the projecting eyes leave the characteristic v-shaped glabella.
  for(const d of [-1,1]){
    e([.079*d,.434,.957],[.08,.064,.071],.026,d*-.379)
    sweep(s,.012,[.009*d,.439,1.016,.021],[.065*d,.461,1.009,.033],[.112*d,.455,.992,.031],
        [.122*d,.447,.95,.026],[.118*d,.473,.875,.018])
    e([.108*d,.392,.995],[.039,.029,.034],-.008,.16*d)
    e([.105*d,.395,1.006],[.029,.024,.032],.003)
    // The broad whisker turns upwards and back to a point.
    sweep(s,.013,[.081*d,.333,1.062,.019],[.138*d,.363,1.013,.019],
        [.164*d,.39,.946,.023],[.165*d,.422,.873,.003])
    sweep(s,.013,[.094*d,.312,1.05,.016],[.14*d,.306,1.009,.024],
        [.142*d,.265,.957,.022],[.126*d,.247,.902,.016])
    // Pads and deeply separated toes hang over the bottom edge.
    e([.114*d,.123,.983],[.077,.093,.079],.022)
    e([.108*d,.025,1.041],[.077,.087,.051],.013)
    for(let j=0;j<4;j++){
      const x=(.059+j*.0346)*d,k=.003*(j-1.5)**2
      sweep(s,.006,[x,.18-k,1.012,.028],[x,.148-k,1.059-k,.022],
          [x,.101-k,1.086-k,.019],[x,.06-k,1.092-k,.018],[x,.004,1.098-k,.016])
      if(fine&&j<3)sweep(s,-.002,[x+.017*d,.007,1.103-k,.0085],
         [x+.017*d,.084,1.096-k,.007],[x+.017*d,.15,1.068-k,.006],[x+.017*d,.18-k,1.04-k,.005])
    }
  }
  // A crescent cut leaves the chin and the squared tooth bed.
  e([0,.305,1.091],[.127,.027,.035],-.005)
  e([0,.118,1.032],[.058,.132,.065],.016)
  for(const d of [-1,1]){
    sweep(s,.006,[0,.345,1.101,.013],[.036*d,.344,1.10,.016],[.079*d,.337,1.081,.012],
      [.116*d,.329,1.037,.011],[.147*d,.346,.993,.007])
    sweep(s,.006,[0,.27,1.093,.011],[.044*d,.27,1.085,.012],[.077*d,.272,1.053,.007])
    // A reflected pair of nostrils separated by the hanging septum.
    e([.039*d,.388,1.073],[.04,.043,.046],.016)
    e([.041*d,.37,1.108],[.018,.022,.026],-.004,.36*d,-.32)
    sweep(s,.004,[.061*d,.323,1.095,.014],[.068*d,.292,1.088,.011],
      [.083*d,.285,1.082,.007],[.085*d,.289,1.079,.004])
    if(fine)for(let j=0;j<3;j++){
       const x=(.009+j*.0175)*d
       // Carved teeth stand only slightly proud of their backing stone.
       for(const [y,z] of [[.318,1.085-.002*j],[.291,1.083-.002*j]]){
          s.tool([x-.012,y-.012,z-.056],[x+.012,y+.011,z+.01],.002,(u,v,w)=>
            max(abs(u-x)-.0082,abs(v-y)-.0118,abs(w-z+.021)-.03))
       }
    }
    else e([d*.035,.301,1.043],[.044,.027,.027],.004)
  }
  e([0,.394,1.08],[.03,.039,.047],.011)
  if(fine){
    s.stroke([-.053,.305,1.095],[.053,.305,1.095],.008,.008,-.003)
    for(let i=-2;i<=2;i++)s.stroke([i*.0175,.285,1.094],[i*.0175,.329,1.095],.005,.005,-.002)
  }
  s.plane(0)
}

// Rather than separate ornaments, these cuts and ridges run over the
// same field. The arcs turn continuously around the sides of the back.
function scales(g:Surface,s:Stone,hall=false){
   const section=hall?longBack:back
   for(let j=0;j<(hall?11:9);j++){
      const z=.138+j*.061
      for(let k=-6;k<=6;k++){
         const a=(k+.5*(j%2))*.298
         if(abs(a)>1.758||z>.571&&abs(a)>.96)continue
         ridge(g,s,t=>{
            const f=a+.328*(t-.5)
            const v=z-.025*sin(Math.PI*t)+.016*(1-cos(f))
            const [w,hi,h]=section(v)
            const n:V3=[sin(f),cos(f),0]
            return s.surface([(w+.026)*n[0],h+(hi-h+.026)*n[1],v],n,.075)
         },.0068,7,.93,.045)
      }
   }
}
export function locks(g:Surface,s:Stone){
   for(const d of [-1,1]){
     const side=(y:number,z:number)=>s.surface([.211*d,y,z],[d,0,0],.181)
     const front=(x:number,y:number)=>s.surface([x*d,y,1.149],[0,0,1],.35)
     for(const [z,y,w,h,a,dir] of [[.207,.5,.067,.069,-.57,1],[.379,.3,.058,.056,-.7,1],
       [.566,.41,.053,.055,-1,-1],[.712,.474,.053,.064,1,1],[.781,.302,.067,.059,-.72,1],
       [.823,.243,.053,.053,1.21,-1],[.733,.091,.047,.055,.73,-1]]){
       ridge(g,s,t=>{
          const [x,v]=curl(t,a,dir*1.35)
          return side(y+h*v,z+w*x)
       },.011,24,.884,.57)
     }
     // Flame-shaped tongues on the haunch and shoulder, with a
     // groove just inside the raised outer edge.
     for(const [z,y,w,h] of [[.335,.491,.093,.161],[.632,.425,.06,.101]]){
        for(const v of [0,.012]){
           ridge(g,s,t=>side(y+h*(1.184-2.175*t),z+w*(sin(t*Math.PI*1.27)+.253)+v),
              v?.006:.017,22,v?.47:.911,.53)
           ridge(g,s,t=>side(y+h*(.596-1.52*t),z-w+(.296+sin(t*5.61)*.47)*w+v),
              v?.006:.013,16,.795,.54)
        }
     }
     for(let j=0;j<6;j++){
        // Swept mane above the eye, then the striations below the jaw.
        ridge(g,s,t=>side(.515-.014*j-.089*t+.017*cos(5.2*t),.664+.227*t),.0045,12,.855)
        ridge(g,s,t=>side(.164+.012*j+.058*cos(5.3*t+.49),.586+.324*t),.005,13,.768)
        ridge(g,s,t=>side(.65-.014*j-.065*t,.263-.219*t),.005,12,.823)
     }
     // Parallel incised arcs in the eyebrows and the hanging beard.
     for(let j=0;j<4;j++){
        ridge(g,s,t=>front(.009+.131*t,.417+.012*j+.032*sin(t*3.15)-.026*sin(t*4.96)),.0046,11,.892)
        ridge(g,s,t=>front(.004+.011*j+.008*sin(t*5.3),.216-.205*t),.006,17,.926)
     }
     ridge(g,s,t=>front(.024+.05*t,.413+.009*sin(t*3.15)),.005,9,.819)
     ridge(g,s,t=>front(.104+.027*cos(.25+t*2.74),.392-.019*sin(.25+t*2.74)),.0043,12,.731)
   }
}

function gateAnimal(g:Surface,fine:boolean,hall=false){
   const s=new Stone([-.237,-.066,-.05],[.475,hall?1.219:.862,1.231],fine?(hall?.0076:.0067):.0241)
   body(s,hall)
   beastHead(s,fine)
   if(fine)s.reduction=(_x,_y,z)=>z<.842?3:z<.946?2:1
   const model=s.mesh(([x,y,z])=>{
      const u=abs(x)
      if(y>.273&&y<.33&&z>1.022&&u<.1){
         if(u<.049&&abs(y-.305)<.0037)return .594
         if(u<.047&&abs(x-Math.round(x/.0175)*.0175)<.0028)return .722
         return z<1.074?.70:.973
      }
      if(y>.367&&y<.401&&u>.03&&u<.06&&z>1.071&&z<1.098)return .57
      if(y>.365&&y<.414&&z>.959&&u>.072&&u<.157)return z<1.008?.744:.956
      if(y<.15&&z>1.03)return clamp(.914+(z-1.089)*3,.73,1)
      return 1
   })
   stampStone(g,model,1,0xffffff)
   if(fine){
      scales(g,s,hall)
      locks(g,s)
      if(hall)for(const d of [-1,1]){
         const side=(y:number,z:number)=>s.surface([.245*d,y,z],[d,0,0],.171)
         for(let j=0;j<4;j++){
            ridge(g,s,t=>side(.995-j*.026-.491*t+.016*sin(11*t),.191+.637*t),.009,28,.886,.27)
            ridge(g,s,t=>side(.798-j*.025-.133*t+.012*sin(9*t),.268+.217*t),.007,17,.945,.3)
         }
         for(const z of [.181,.489,.684]){
            ridge(g,s,t=>{
               const [x,y]=curl(t,1.321,1.45)
               return side(1.042-.82*z+.063*y,z+.067*x)
            },.01,19,.827,.34)
         }
      }
   }
   if(hall)g.unitBlock()
}
const gate=carving('궁문 와상',gateAnimal)
const throne=carving('근정전 와상',(g,fine)=>gateAnimal(g,fine,true),14)

// The surviving end stones of the Gwanghwamun drive run back under the
// slope. The face is much lower than on the two inner gates. The ram's
// horn curl at the ear is above a combed mane, the muzzle rests on the paws.
function rampAnimal(g:Surface,fine:boolean){
   const s=new Stone([-.441,-.098,-.691],[.882,1.027,1.336],fine?.0097:.045)
   const e=s.volume.bind(s)
   s.tool([-.311,-.036,-.574],[.311,.683,.193],.023,(x,y,z)=>{
      const w=max(0,abs(x)-.212),v=max(0,y-.375),u=max(0,abs(z+.18)-.273)
      return max(-.513-z,y-.682,sqrt(w*w+v*v*.19+u*u)-.102)
   })
   e([0,.389,.031],[.319,.286,.404],.063)
   e([0,.507,.089],[.322,.221,.327],.061)
   e([0,.319,.213],[.27,.128,.266],.024)
   e([0,.429,.291],[.25,.108,.211],.026)
   e([0,.504,.363],[.135,.097,.147],.033)
   e([0,.556,.435],[.137,.115,.09],.026)
   e([0,.371,.399],[.176,.031,.149],-.009)
   e([0,.325,.404],[.115,.047,.091],.011)
   e([0,.097,.149],[.325,.175,.299],.041)
   for(const d of [-1,1]){
      e([d*.152,.118,.151],[.174,.167,.281],.023)
      for(let j=0;j<4;j++){
         const x=d*(.055+.07*j),k=abs(j-1)*.024
         sweep(s,.012,[x,.197,.327-k,.068],[x,.093,.409-k,.058],[x,.005,.43-k,.048])
      }
      if(fine)for(let j=0;j<=3;j++){
         const x=(.018+.072*j)*d,k=.005*(j-.875)**2
         sweep(s,-.003,[x,.015,.482-k,.014],[x,.089,.467-k,.011],[x,.151,.436-k,.008])
      }
      // The cord above the eye turns down around the crest of the ear.
      e([d*.156,.589,.247],[.116,.074,.129],.021,d*.279)
      e([d*.162,.547,.321],[.069,.042,.058],-.007,d*.683)
      e([d*.153,.548,.312],[.056,.029,.052],.004,d*.682)
      sweep(s,.019,[d*.091,.683,.013,.037],[d*.148,.706,-.116,.053],[d*.208,.68,-.246,.059],
         [d*.274,.594,-.295,.042],[d*.313,.537,-.249,.027])
      sweep(s,.024,[d*.282,.621,-.108,.076],[d*.31,.588,-.188,.074],
         [d*.327,.499,-.218,.051],[d*.322,.46,-.215,.028])
      e([d*.367,.593,-.143],[.035,.049,.042],-.009,d*.12)
      // Heart-shaped front of the nose with a central notch underneath.
      e([d*.071,.515,.474],[.081,.081,.071],.016)
      e([d*.048,.459,.518],[.041,.037,.036],-.007,d*.179,-.28)
      sweep(s,.012,[d*.018,.405,.501,.025],[d*.111,.412,.488,.028],[d*.177,.451,.429,.025],
        [d*.251,.46,.339,.026],[d*.289,.474,.207,.025],[d*.317,.513,.095,.031],
        [d*.344,.488,.035,.03],[d*.337,.444,.042,.025],[d*.334,.446,.076,.016])
      sweep(s,.013,[d*.126,.378,.45,.018],[d*.212,.408,.369,.025],[d*.289,.421,.214,.023],
        [d*.301,.423,.132,.025],[d*.311,.402,.115,.021],[d*.304,.368,.134,.014])
   }
   s.plane(0)
   if(fine)s.reduction=(_x,y,z)=>z<-.21?2:y>.632||z<.15&&y<.194?2:1
   const model=s.mesh(([x,y,z])=>{
      if(abs(y-.372)<.019&&z>.344)return .71
      if(abs(y-.459)<.029&&z>.473&&abs(x)<.103)return .696
      return abs(y-.553)<.035&&z>.287&&z<.359&&abs(x)>.111?.826:1
   })
   stampStone(g,model,1,0xffffff)
   if(fine)for(const d of [-1,1]){
      const side=(y:number,z:number)=>s.surface([d*.414,y,z],[d,0,0],.338)
      const front=(x:number,y:number)=>s.surface([x*d,y,.565],[0,0,1],.351)
      for(const [y,z,r,a] of [[.58,-.153,.086,1.864],[.092,-.228,.066,2.1],[.407,.132,.031,.623]]){
         ridge(g,s,t=>{
           const [x,v]=curl(t,a,1.23)
           return side(y+r*v,z+r*x)
         },.013,27,.852,.43)
      }
      for(let j=0;j<8;j++){
         ridge(g,s,t=>side(.538-j*.003-.229*t,-.145+.022*j+.029*sin(PI*t)-.046*t*t),.014,17,.901,.19)
         ridge(g,s,t=>side(.561-.032*j-.06*sin(PI*t),-.445+.239*t),.012,13,.862,.21)
      }
      for(let j=0;j<4;j++){
         ridge(g,s,t=>side(.262-.015*j-.039*t+.037*sin(4.02*t),-.152+.253*t),.012,13,.882,.41)
         ridge(g,s,t=>side(.318+.014*j-.064*t,-.035+.361*t),.009,15,.816,.361)
         ridge(g,s,t=>s.surface([d*(.153+.016*j+.072*t),.861,.279-.19*t],[0,1,0],.316),.008,11,.822,.48)
      }
      for(let j=0;j<2;j++){
         ridge(g,s,t=>side(.492-.051*j+.035*sin(6.56*t),.078+.331*t),.017,17,.956,.28)
      }
      ridge(g,s,t=>side(.618-.135*t,-.066-.111*sin(PI*t)),.018,16,.873,.14)
      for(let j=0;j<14;j++)ridge(g,s,t=>side(.021+.059*t,-.163+.022*j+.012*sin(PI*t)),.008,6,.868,.26)
      for(const f of [-1,1])ridge(g,s,t=>s.surface([d*(.129+t*.094),.549+.018*t+f*.021*sin(PI*t),.377],[0,0,1],.144),.012,11,.801,.33)
      ridge(g,s,t=>front(.005+.197*t,.332+.04*t+.008*sin(PI*t)),.012,13,.844,.26)
   }
}
const rampGuard=carving('광화문 어도 서수',rampAnimal,13)

// One block per documented pose. The two gate names resolve to the same
// carving. Newel blocks have a unit envelope, long cheek stones use metres.
export const stairs={haetae:gate,recumbent:gate,throne,foot:newelDragon,ramp:rampGuard,haechi:seatedHaechi,seated:bridgeDragon,spotted:longCat,head:shortCat,library:libraryPost,eastTower:towerCat,westTower:jagyeongCat}
export function stairBeast(g:Brush,kind:keyof typeof stairs,x:number,y:number,z:number,full:boolean,
   size:V3=[1,1,1],angle=0,col=kind==='haetae'?0xcfc3ad:kind==='ramp'?0xcfc1ab:0xd8d0c1){
   const block=stairs[kind]
   g.part(full?block.near:block.far,x,y,z,...size,col,undefined,1,1,angle)
}
