import type {V3} from '../../plan'
import type {Brush} from '../brush'
import type {Surface} from '../surface'
import {Stone} from '../sculpt'
import {paint} from '../palette'
import {carving,curl,finishBlock,frame,ridge,type Local} from './chisel'
import {dragonMask,dragonLines} from './dragon'
import {beads,lotusRow,squareTurn} from './stone-bands'

const {sin,cos,abs,PI}=Math

// Gyeonghoeru, measured sheets 131-140. The octagonal rail dies
// against a plain shaft, the lotus and the animal rising above it.
function column(quay:boolean){
   return carving(quay?'선착장 법수':'경회루 연화 법수',(g,fine)=>{
      squareTurn(g,[[.162,-.145],[.161,.079],[.157,.805],[.161,.813]],.009,false)
      if(quay){
         squareTurn(g,[[.191,.813],[.19,.85],[.144,.901],[.136,.934],[.187,.986],[.187,1.022]],.019)
         if(fine)beads(g,.918,.139,8,.0196)
      }else{
         squareTurn(g,[[.181,.813],[.179,.829],[.172,.853],[.173,.994],[.188,1.024],[.184,1.048]],.017)
         if(fine){
            beads(g,.855,.173,10,.019)
            lotusRow(g,.875,.161,.18,4)
         }
      }
   },10)
}
const shaft=column(false),pier=column(true)

// The northern pair carry their long, grooved tails across the
// toes. The small spiralled end of the trunk lies between the tusks.
// NRICH 1133, measurements 136 and the two surviving lateral views.
const elephant=carving('북석교 코끼리',(g,fine)=>{
   const s=new Stone([-.825,-.16,-.804],[1.677,1.59,1.718],fine?.0161:.072)
   const b=frame(s)
   const h=frame(s,[.083,.807,.227],.376,.198,1)
   b.oval(-.027,.423,-.127,.461,.437,.458,.091)
   b.oval(-.008,.525,.031,.419,.366,.497,.089,0,-.239)
   b.oval(0,.191,.159,.312,.32,.294,.072)
   h.oval(0,.03,.029,.325,.341,.267,.078)
   h.oval(0,-.113,.026,.285,.297,.259,.044)
   h.oval(0,-.063,.23,.187,.223,.116,.049)
   for(const d of [-1,1]){
      // The stone has a broad leaf-like ear, projecting at its lower tip.
      h.oval(.278*d,-.062,-.023,.096,.217,.162,.024,.194*d,-.427)
      h.oval(.348*d,-.047,-.046,.072,.145,.089,-.013,0,-.334)
      h.pen(.017,[.222*d,.152,-.051,.045],[.288*d,.095,-.083,.061],[.324*d,-.072,-.14,.051],[.329*d,-.262,-.089,.034])
      h.oval(.181*d,.011,.238,.064,.021,.047,-.007,d*.664,.061)
      h.oval(.181*d,.01,.214,.028,.026,.035,.004)
      // Recess beside the central trunk, with the tooth sloping inwards.
      h.oval(.146*d,-.189,.182,.105,.128,.081,.023)
      b.pen(.014,[.138+.178*d,.548,.414-.078*d,.079],[.125+.196*d,.432,.452-.077*d,.059],
         [.1+.19*d,.246,.515-.065*d,.041],[.088+.178*d,.154,.551-.058*d,.012])
      const x=.236*d
      b.oval(x,.239,-.273,.22,.309,.269,.048)
      b.oval(x,.126,.021,.202,.183,.264,.051)
      for(let i=0;i<2;i++){
         const z=.078-i*.337
         for(let j=0;j<3;j++){
            const u=z+.098-j*.088
            b.pen(.009,[.37*d,.165,u,.071],[.427*d,.095,u,.059],[.451*d,.024,u,.055])
         }
      }
      b.pen(.022,[.362*d,.202,-.39,.122],[.452*d,.228,-.159,.098],
         [.448*d,.281,.096,.102],[.413*d,.288,.267,.071],[.331*d,.311,.335,.054])
   }
   // The trunk curves towards one side, then turns up at the end.
   b.pen(.029,[.197,.665,.491,.114],[.16,.474,.533,.108],[.074,.243,.55,.093],
      [.003,.12,.531,.077],[-.101,.082,.506,.076],[-.179,.126,.504,.067],[-.198,.182,.536,.068])
   b.oval(-.198,.209,.583,.027,.028,.03,-.007)
   if(fine)s.reduction=(x,y,z)=>z>.416||abs(x)>.338&&y<.2||z>.218&&y>.619?1:2
   finishBlock(g,s,fine,g=>{
      for(const d of [-1,1]){
         for(let i=0;i<7;i++)ridge(g,s,t=>b.side(d,.313-.023*i+.045*sin(3.9*t+.41)-.021*t,.284-.737*t,.638,.378),.014,15,.97,.234)
         for(let i=0;i<4;i++)ridge(g,s,t=>b.side(d,.816-.284*t-.036*i,-.087-.099*i-.17*t,.592,.447),.011,9,.833,.348)
         ridge(g,s,t=>h.side(d,-.108+.18*cos(PI*t),-.049+.127*sin(t*PI),.494,.317),.018,15,.958,.177)
         for(let i=0;i<2;i++){
            ridge(g,s,t=>h.front(d*(.102+.133*t),.057-.059*t+.03*sin(PI*t)-i*.045,.377,.282),.0124,13,.769,.173)
            ridge(g,s,t=>h.front(d*(.062+.184*t),-.213+.085*sin(t*PI)-.031*i,.372,.249),.014,11,.874,.157)
         }
      }
      ridge(g,s,t=>{
         const [x,y]=curl(t,3.99,1.18)
         return b.front(-.164+x*.088,.147+y*.074,.701,.254)
      },.016,15,.931,.328)
      for(let i=0;i<4;i++)ridge(g,s,t=>b.front(.1+.162*t,.612-.026*i-.018*sin(PI*t),.709,.293),.009,8,.803,.231)
   },p=>{
      const [x,y,z]=h.inverse(p)
      if(abs(abs(x)-.168)<.057&&abs(y-.006)<.022&&z>.195)return .726
      if(abs(x)>.281&&abs(y+.045)<.13&&abs(z+.039)<.11)return .922
      if(p[0]<-.165&&p[1]<.206&&p[2]>.521)return .68
      return 1
   })
},9)

type Pose='용'|'기린'|'리'|'추우'|'북교 해치'|'동귀'|'서귀'|'포구'
const rear=(s:Stone)=>frame(s,[0,0,0],PI)

// Here the foreheads are lower than on the ceremonial newels. The
// nostrils end on top of the lip, the lids stand clear of the cheek.
function lakeFace(h:Local,fine:boolean){
   dragonMask(h,fine,true)
   const {oval,pen}=h
   oval(0,.044,.269,.162,.095,.149,.017)
   oval(0,-.006,.303,.181,.041,.125,.009)
   oval(0,-.111,.298,.176,.05,.079,-.011)
   oval(0,-.159,.247,.189,.052,.159,.014)
   for(const d of [-1,1]){
      oval(d*.094,.072,.331,.076,.057,.074,.023)
      oval(d*.094,.068,.398,.027,.015,.022,-.007)
      oval(d*.169,.112,.175,.084,.055,.085,.012,d*.62)
      oval(d*.178,.106,.203,.07,.04,.077,-.008,d*.481)
      oval(d*.176,.106,.208,.046,.034,.041,.006)
      pen(.01,[.11*d,.124,.248,.021],[.172*d,.181,.181,.032],[.222*d,.162,.093,.026],[.237*d,.102,-.041,.016])
      pen(.01,[0,.025,.397,.031],[.117*d,.006,.382,.029],[.188*d,.021,.291,.036],
         [.231*d,.017,.201,.028],[.242*d,-.039,.146,.026],[.229*d,-.082,.183,.016])
      pen(.02,[0,-.162,.388,.019],[.113*d,-.157,.369,.021],[.188*d,-.105,.267,.025])
      pen(.009,[d*.151,-.018,.334,.037],[d*.147,-.093,.354,.028],[d*.126,-.17,.351,.009])
      for(let j=0;j<(fine?4:2);j++){
         const x=(j+.5)*(fine?.034:.063),z=.397-.035*(j/3)**2,r=fine?.019:.036
         pen(.004,[d*x,-.021,z,r],[d*x,-.082,z-.01,r])
         pen(.004,[d*x,-.145,z-.017,r],[d*x,-.108,z-.01,r])
      }
   }
}
function lakeInk(h:Local){
   return (p:V3)=>{
      const [u,y,z]=h.inverse(p),x=abs(u)
      if(z>.32&&y>-.14&&y<-.044&&x<.162)return abs(y+.095)<.01||z<.362?.518:.946
      if(z>.366&&abs(y-.069)<.014&&abs(x-.093)<.023)return .72
      if(z>.176&&z<.29&&abs(y-.106)<.04&&abs(x-.178)<.05){
         return abs(x-.18)<.018&&abs(y-.107)<.017&&z>.221?.538:z<.199?.738:1
      }
      return 1
   }
}

// On the eastern post of the central bridge two dotted bands spiral
// independently. Across from it a fan of hair opens below one large
// whorl, with three little spirals at the foot. Gogung Munhwa 7, figs 6-7.
function broadTail(s:Stone,tuft:boolean){
   const a=rear(s)
   if(tuft){
      a.oval(.022,.383,.41,.367,.36,.19,.039)
      a.oval(.035,.418,.562,.166,.176,.081,.028)
      for(let j=-1;j<=1;j++)a.oval(j*.235,.09,.413,.126,.116,.096,.022)
   }else{
      a.oval(-.014,.476,.429,.395,.309,.174,.047,-.113,-.042)
      a.oval(.083,.571,.528,.199,.172,.138,.03)
      a.oval(-.176,.362,.502,.174,.156,.155,.028)
      a.pen(.027,[-.388,.246,.19,.085],[-.322,.204,.386,.084],[-.104,.202,.47,.079],
         [.159,.282,.483,.076],[.301,.454,.436,.078],[.315,.604,.361,.061])
   }
}
function fanTail(g:Surface,s:Stone,tuft:boolean){
   const a=rear(s)
   if(tuft){
      for(let j=0;j<8;j++)ridge(g,s,t=>{
         const r=.058+.037*j+.023*t,u=2.053+2*PI*t+.164*j
         return a.front(.032+r*sin(u),.415+r*1.029*cos(u),.796,.719)
      },.019,26,.911,.115)
      for(let j=-1;j<=1;j++)ridge(g,s,t=>{
         const [x,y]=curl(t,1.38,1.34)
         return a.front(.237*j+.119*x,.099+.092*y,.727,.552)
      },.021,17,.901,.2)
   }else{
      for(const d of [-1,1]){
         for(let j=0;j<2;j++)ridge(g,s,t=>{
            const [x,y]=curl(t,d>0?.722:3.689,1.353)
            return a.front((d>0?.075:-.156)+x*(.207-.028*j),(d>0?.541:.355)+y*(.163-.021*j),.748,.553)
         },.017,21,.936,.361)
      }
      const dot=(t:number)=>[-.366+.707*sin(1.474*t),.271+.348*t**2-.069*sin(t*PI)]
      for(const k of [-1,1])ridge(g,s,t=>{
         const [x,y]=dot(t)
         return a.front(x+.059*k*sin(t*PI*.5),y-.064*k*cos(t*PI*.5),.703,.56)
      },.016,20,.879,.083)
      for(let i=1;i<=11;i++){
         const [x,y]=dot(i/11.9)
         ridge(g,s,t=>a.front(x+.025*sin(t*PI*2),y+.024*cos(t*PI*2),.694,.58),.012,9,.867,.112)
      }
   }
}

// Small overlapping lancet scales run round the haunches. The smooth
// underside has broad crosswise folds, the mane and tail parallel incisions.
function vest(g:Surface,s:Stone,b:Local,h:Local,pose:Pose,bearded:boolean){
   const scales=['용','기린','북교 해치','동귀'].includes(pose)
   const smooth=pose==='리'||pose==='추우'
   const swept=pose==='서귀'||pose==='포구'
   if(scales)for(const d of [-1,1]){
      for(let j=0;j<10;j++)for(let k=0;k<15;k++)ridge(g,s,t=>{
         const a=(.063*(k+t+.5*(j%2))-.371)*PI
         const y=.184+.061*j-.033*sin(t*PI)
         const dir:V3=[cos(a)*d,0,-sin(a)]
         const p=s.surface([dir[0]*.759,y,dir[2]*.768-.086],dir,.55)
         if(!p||p[2]<.12&&y<.307||p[2]>.324||y<.296&&p[2]>.223||p[2]<-.214&&y<.358)return
         const [u,v,w]=h.inverse(p)
         if(v>-.182&&w>-.112&&abs(u)<.282)return
         return p
      },.014,6,.942,.247)
   }
   for(let j=0;j<(swept?1:smooth?2:6);j++)ridge(g,s,t=>{
      const x=(t-.5)*.277,y=.219+j*.074+.039*(2*t-1)**2
      const p=b.front(x,y,.697,.5)
      if(!p)return
      const [u,v,w]=h.inverse(p)
      if((v>-.247||bearded&&v>-.513&&abs(u)<.12)&&w>.066)return
      return p
   },.017,16,.924,.227)
   for(const d of [-1,1]){
      for(let j=0;j<(pose==='리'?1:3);j++){
         // Cloud-shaped wings of flame just above each bent foreleg.
         ridge(g,s,t=>b.side(d,.316+.026*j+.22*t,.22+.037*j-.107*t+.049*sin(7.136*t),.65,.439),.018,13,.947,.426)
         ridge(g,s,t=>b.side(d,.241+.054*j-.045*sin(t*PI),.062+.241*t,.642,.385),.016,11,.894,.165)
      }
      for(let j=0;j<4;j++){
         ridge(g,s,t=>h.side(d,-.041-.027*j+.045*sin(PI*t),.022-.314*t,.381,.223),.013,12,.945,.181)
         if(scales||swept)for(let k=0;k<2;k++)ridge(g,s,t=>b.side(d,.044+(2*j+k)*.025+.264*t-.042*sin(6.1*t),.174-.701*t,.7,.541),.015,15,.948,.156)
      }
   }
   if(bearded){
      for(let j=-3;j<=3;j++)ridge(g,s,t=>h.front(.032*j*(1-.531*t),-.221-.238*t,
         .396,.366),.0142,13,.892,.162)
   }
   if(smooth)fanTail(g,s,pose==='추우')
   else{
      const a=rear(s)
      for(let j=0;j<7;j++){
         ridge(g,s,t=>a.front(-.414+.797*t,.084+j*.032+.156*sin(4.1*t)+.273*t,.734,.61),
            .0145,21,.89,.124)
      }
   }
   if(pose==='용'||pose==='동귀'){
      for(const d of [-1,1])ridge(g,s,t=>{
         const [x,y]=curl(t,.865,1.436)
         return b.side(d,.451+.118*y,-.155+.154*x,.655,.351)
      },.023,18,.942,.277)
   }
}

function beast(pose:Pose){
   return carving('경회루 '+pose,(g,fine)=>{
      const s=new Stone([-.784,-.163,-.861],[1.576,1.651,1.757],fine?.0178:.077)
      const low=pose==='포구',kirin=pose==='기린',smooth=pose==='리'||pose==='추우'
      const lean=pose==='추우'?-.285:pose==='용'?-.193:pose==='동귀'?-.201:low?.079:-.105
      const y=low?.572:pose==='리'?.681:kirin?.711:pose==='서귀'?.732:.785
      const turned=pose==='추우'?.987:pose==='리'?.392:low?.456:pose==='북교 해치'?.323:kirin?.276:.281
      const b=frame(s),h=frame(s,[smooth?.197:.089,y,.177],turned,lean,low?1.21:smooth?1.024:1.122)
      // A round unbroken shoulder fills the square block, with the
      // lower jaw cantilevered over the front edge of the foot.
      b.oval(0,y*.453,-.135,.414,y*.528,.398,.072)
      b.oval(0,y*.669,-.021,.379,y*.432,.45,.064,0,-.301)
      b.oval(-.013,y*.351,.121,.346,y*.452,.29,.079)
      b.pen(.071,[-.103,.27,-.13,.233],[.011,y*.706,.109,.284],[.084,y-.061,.17,.237])
      for(const d of [-1,1]){
         const x=.219*d,z=.345+(d<0?.044:0),k=kirin?.046:.023
         b.oval(d*.272,.236,-.162,.176,.27,.249,.066)
         b.oval(d*.266,.088,-.224,.16,.146,.207,.036)
         b.oval(x,.455-(low?.126:0),.107,.163,.232,.225,.047,0,-.296)
         b.pen(.041,[x,y*.561,.118,.162],[x,.263,z-.112,.129],[x,.118,z,.131])
         b.oval(x,.084,z,.153,.147,.144,.023)
         if(kirin){
            // Broad cloven ends under the fetlock. There are no claws.
            for(const v of [-1,1])b.pen(.006,[x+v*.068,.149,z,.076],[x+v*.078,.096,z+.122,.076],[x+v*.079,.021,z+.137,.067])
            b.oval(x,.081,z+.194,.012,.095,.057,-.008)
         }else for(let j=-1;j<=1;j++){
            const u=x+.094*j
            b.pen(.009,[u,.153,z+.056,.061],[u,.1,z+.123-.019*j*j,.062],[u,.019,z+.141-.023*j*j,.055])
            b.pen(.006,[u,.096,-.125,.057],[u,.066,-.037,.051],[u,.023,-.012,.042])
         }
         if(!smooth){
            b.pen(.023,[.049*d,.507,-.397,.133],[.291*d,.417,-.35,.129],[.389*d,.251,-.208,.111],
               [.43*d,.141,-.029,.082],[.406*d,.054,.182,.054])
            b.pen(.012,[.393*d,.349,.155,.042],[.417*d,.401,.096,.046],[.414*d,.512,k,.024])
         }
      }
      if(pose==='용'){
         b.pen(.017,[.391,.221,.301,.049],[.429,.311,.224,.04],[.461,.5,.113,.054],
           [.435,.596,-.026,.048],[.372,.562,-.201,.039],[.344,.503,-.196,.028])
         for(let i=0;i<3;i++)b.pen(.007,[.388,.246,.325,.029],[.404,.199,.291+.04*i,.025],[.382,.15,.288+.052*i,.019])
      }
      if(smooth)broadTail(s,pose==='추우')
      else b.pen(.047,[-.358,.094,-.282,.123],[-.255,.123,-.428,.142],[.031,.264,-.471,.117],
         [.285,.234,-.413,.109],[.327,.121,-.352,.083])
      if(kirin)h.pen(.011,[0,.164,.092,.063],[0,.231,.003,.044],[0,.273,-.093,.038],[0,.272,-.243,.013])
      if(pose==='용'||pose==='동귀'){
         for(const d of [-1,1]){
            h.pen(.014,[.122*d,.138,.055,.049],[.171*d,.197,-.053,.041],[.156*d,.197,-.213,.026])
            h.pen(.014,[.171*d,.198,-.063,.034],[.202*d,.236,-.14,.024])
         }
      }
      const bearded=pose!=='서귀'
      if(bearded)h.pen(.029,[0,-.187,.227,.139],[0,-.309,.216,.091],[-.025,-.452,.144,.044])
      if(pose==='추우'||pose==='리')for(const d of [-1,1]){
         h.oval(d*.203,.112,-.013,.086,.082,.093,.021,.152*d)
         h.oval(d*.235,.146,.043,.044,.056,.052,-.011)
      }
      lakeFace(h,fine)
      for(const d of [-1,1]){
         // The long canines overhang the short row right at each corner.
         h.pen(.008,[d*.157,-.021,.367,.037],[d*.159,-.093,.393,.025],[d*.137,-.158,.398,.011])
         h.pen(.009,[d*.169,.195,-.061,.042],[d*.235,.176,-.17,.037],[d*.241,.132,-.249,.013])
      }
      if(fine)s.reduction=(x,v,z)=>v>y-.217&&z>.095&&x>-.21||v<.173&&z>.34?1:2
      finishBlock(g,s,fine,g=>{
         dragonLines(g,s,h)
         for(const d of [-1,1]){
            // The return at the corner of the mouth is a double wave.
            ridge(g,s,t=>h.front(d*(.003+.177*t),.02-.019*sin(PI*t),.527,.281),.021,12,.925,.142)
            ridge(g,s,t=>h.side(d,.029-.048*t+.029*sin(PI*t),.379-.202*t,.423,.383),.02,14,.956,.19)
            ridge(g,s,t=>{
               const [u,v]=curl(t,.324,1.063)
               return h.side(d,-.041+.064*u,.205+.071*v,.441,.357)
            },.016,15,.911,.407)
            ridge(g,s,t=>h.front(d*(.002+.161*t),-.168+.02*t,.524,.237),.015,12,.87,.18)
            ridge(g,s,t=>h.front(d*(.099+.09*t),.157+.026*sin(PI*t),.409,.292),.015,10,.857,.237)
         }
         vest(g,s,b,h,pose,bearded)
         if(kirin){
            for(const d of [-1,1])for(let k=0;k<4;k++)ridge(g,s,t=>b.front(d*(.152+.194*t),.175+.039*k-.019*sin(t*PI),.674,.452),.011,9,.855,.381)
            for(const d of [-1,1])ridge(g,s,t=>h.top(d*.026,.185-.351*t,.396,.243),.0125,11,.933,.334)
         }
      },lakeInk(h))
   },9)
}

// Pairs numbered from the southern end of the lake. At the quay
// the figures face west and turn towards the head of the steps.
const figures=[
   [beast('용'),.384,.447,.39],
   [beast('기린'),.388,.431,.385],
   [beast('리'),.39,.394,.385],
   [beast('추우'),.383,.411,.392],
   [elephant,.387,.424,.389],
   [beast('북교 해치'),.388,.45,.384],
   [beast('동귀'),.384,.421,.39],
   [beast('서귀'),.39,.409,.384],
   [beast('포구'),.388,.36,.389]
] as const
export function lakePost(g:Brush,x:number,y:number,z:number,fine:boolean,index:number,side:number){
   const quay=index===8
   g.set(x,y,z,quay?-PI/2:0)
   const a=quay?pier:shaft
   g.part(fine?a.near:a.far,0,0,0,1,1,1,paint.stone)
   const [model,w,h,d]=figures[index]
   const turn=index<6?1:index===6?-1:index===7?1:-side
   g.part(fine?model.near:model.far,0,quay?1.018:1.044,0,turn*w,h,index<6?-side*d:quay?d:side*d,paint.stone)
}
