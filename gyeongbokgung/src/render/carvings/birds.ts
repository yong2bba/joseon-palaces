import type {Surface} from '../surface'
import {Stone} from '../sculpt'
import {carving,curl,frame,finishBlock,ridge,type Local} from './chisel'

const {cos,sin,PI,abs}=Math
// Two kinds of coverts. The raised shoulder has tile-like feathers.
// The vanes below it have individual shafts and oblique barbs.
function plumage(g:Surface,s:Stone,b:Local,d:number,wide:boolean){
   const side=(y:number,z:number)=>b.side(d,y,z,.664,.552)
   if(wide){
      for(let j=0;j<4;j++){
         for(let i=0;i<8-j%2;i++){
            const z=.347-(i+j%2*.5)*.09
            const y=.783-.066*j+.383*(z-.24)-.199*(z-.055)**2
            ridge(g,s,t=>side(y-.064*sin(PI*t)-.029*t,z-.093*t-.031*sin(PI*t)),.018,7,.91,.14)
         }
      }
      for(let j=0;j<5;j++){
         const y=.591-j*.048,z=.311-.012*j
         ridge(g,s,t=>side(y-(.338-j*.029)*t+.033*sin(PI*t),z-.681*t+.055*sin(3.14*t)),.023,16,.85,.33)
      }
      // Crossed diagonal tips. Deliberately unequal, as in drawings 338 and 346.
      for(let j=0;j<(d>0?4:5);j++){
         const y=.407-j*.058,z=.279-.037*j
         const v=(t:number)=>y-(.241-.033*j)*t-.067*sin(t*2.47)
         const u=(t:number)=>z-(.653-.05*j)*t
         ridge(g,s,t=>side(v(t),u(t)),.021,14,.91,.41)
         for(let k=0;k<13;k++){
            const t=k*.064
            ridge(g,s,a=>side(v(t)+.029-.056*a,u(t)+.028-.051*a),.011,4,.96,.21)
         }
      }
   }else{
      for(let j=0;j<3;j++)for(let i=0;i<5;i++){
         const z=.277-.088*i-j*.058,y=.594+.17*(z-.2)-.073*j
         ridge(g,s,t=>side(y-.066*sin(PI*t)-.021*t,z-.092*t-.017*sin(PI*t)),.015,8,.88,.18)
      }
      for(let j=0;j<5;j++){
         ridge(g,s,t=>side(.442-.062*j-.225*t+.012*t*t,.176-.328*t-.02*j),.019,13,.89,.49)
      }
   }
}

function vermilion(g:Surface,fine:boolean){
   const s=new Stone([-.72,-.12,-.72],[1.47,1.55,1.44],fine?.018:.074)
   const b=frame(s,[0,0,0],.165)
   const h=frame(s,[.139,.89,.148],.046,.019)
   b.oval(0,.282,-.063,.358,.333,.398,.034)
   b.oval(0,.505,-.028,.303,.312,.325,.082,0,-.46)
   b.pen(.105,[0,.434,-.081,.245],[.041,.631,.013,.178],[.113,.853,.156,.158])
   for(const d of [-1,1]){
     // The shoulder stands clear of the neck and folds down to the stone bed.
     b.oval(d*.314,.384,-.069,.175,.293,.498,.043,-d*.059,-.728)
     b.oval(d*.355,.156,-.094,.141,.248,.388,.044)
     b.pen(.032,[d*.392,.311,.052,.111],[d*.361,.547,.207,.136],[d*.303,.707,.233,.105])
     b.pen(.024,[d*.349,.746,.252,.045],[d*.397,.596,.277,.051],[d*.421,.398,.22,.041],
       [d*.433,.244,.166,.048],[d*.407,.073,.114,.066])
     b.pen(-.016,[d*.26,.735,.272,.053],[d*.272,.515,.271,.069],[d*.288,.346,.243,.052])
     b.oval(d*.168,.178,.25,.098,.219,.123,.029)
     for(let j=0;j<3;j++){
        const x=(.089+.076*j)*d
        b.pen(.016,[x,.132,.311,.063],[x,.073,.385,.052],[x+.012*d,.001,.418-.02*abs(j-1),.039])
     }
   }
   h.oval(0,.013,0,.256,.191,.226,.036)
   h.oval(0,-.074,.165,.126,.072,.118,.02)
   // Short, deeply hooked bill and distinct lower mandible.
   h.pen(.017,[0,-.008,.168,.098],[0,-.051,.284,.073],[0,-.121,.342,.047],[0,-.172,.302,.017])
   h.oval(0,-.122,.217,.08,.044,.079,.015)
   h.oval(0,-.091,.269,.136,.012,.071,-.005)
   // The round boss over the beak and the low backward crest.
   h.pen(.025,[0,.095,-.154,.072],[0,.179,.058,.1],[0,.158,.189,.095])
   for(const d of [-1,1]){
     h.oval(.165*d,.018,.151,.071,.034,.066,-.009,.79*d,.015)
     h.oval(.146*d,.014,.141,.057,.034,.06,.003,.787*d)
     h.pen(.013,[.071*d,.048,.235,.025],[.153*d,.073,.182,.033],[.222*d,.073,.048,.033],
       [.231*d,.031,-.096,.013])
     h.pen(.014,[.045*d,.186,.137,.039],[.111*d,.177,.053,.053],[.123*d,.152,-.047,.051],
       [.145*d,.085,-.181,.036],[.154*d,.026,-.274,.018])
   }
   // Conical, spiralled ornament below the beak. The tip hangs between the legs.
   h.pen(.017,[0,-.178,.093,.085],[0,-.259,.171,.106],[0,-.33,.153,.086],[0,-.476,.144,.035])
   if(fine)s.reduction=(_x,y,z)=>y>.713||z>.275?1:2
   finishBlock(g,s,fine,g=>{
      for(const d of [-1,1]){
        for(let j=0;j<4;j++){
           ridge(g,s,t=>h.side(d,-.187-.029*j-.079*t+.019*sin(4.4*t),.082+t*.12,.161,.169),.011,8,.91,.43)
        }
        for(let j=0;j<7;j++){
           ridge(g,s,t=>h.side(d,.179-.024*j-.036*t+.012*sin(5.3*t),.104-.325*t,.317,.237),.011,12,.84,.42)
        }
        plumage(g,s,b,d,true)
        for(let j=0;j<3;j++){
           ridge(g,s,t=>b.front(d*(.307+.054*t+.029*j),.707-.579*t,.431,.378),.016,15,.893,.37)
        }
        for(let j=0;j<3;j++){
           ridge(g,s,t=>h.side(d,.023-.033*j+.041*sin(t*5.4),.115-.372*t,.337,.253),.013,12,.869)
           ridge(g,s,t=>h.front(d*(.056+t*.171),.111+.022*j-.043*t,.353,.37),.011,10,.81)
        }
        ridge(g,s,t=>h.front(.145*d+.041*cos(PI*t),.003-.026*sin(t*PI),.246,.156),.008,9,.72,.086)
      }
      for(let j=0;j<5;j++)for(let i=-3;i<=3;i++){
         // A few rows turn around the rump.
         ridge(g,s,t=>s.surface([.108*i+.111*(t-.5),.621-.111*j-.085*sin(PI*t),-.68],[0,0,-1],.601),.016,8,.816,.2)
      }
      for(const [y,r] of [[.16,.077],[-.265,.091],[-.381,.05]]){
         ridge(g,s,t=>{
            const [x,v]=curl(t,.51,1.39)
            return h.front(x*r,y+v*r,y>0?.359:.274,.221)
         },.016,28,.947,.39)
      }
   },p=>{
      const [u,y,z]=h.inverse(p),x=abs(u)
      if(y>-.036&&y<.041&&x>.084&&x<.225&&z>.085){
         return (x-.151)**2+y**2<.00077&&z>.184?.57:.795
      }
      return z>.21&&abs(y+.118)<.013?.657:1
   })
}

export const jujak=carving('월대 주작',vermilion,7.5)

// On the west stair the rooster has a long flat beaded comb, hanging
// wattles, a round breast and a fan of parallel sickles falling down its back.
function fowl(g:Surface,fine:boolean){
   const s=new Stone([-.707,-.12,-.763],[1.43,1.558,1.486],fine?.018:.074)
   const b=frame(s,[0,0,0],.456),h=frame(s,[.158,.806,.243],.237,.179)
   b.oval(0,.33,-.031,.374,.336,.453,.073)
   b.oval(.016,.386,.148,.283,.291,.308,.064)
   b.oval(.032,.578,.14,.24,.29,.243,.069,0,-.347)
   b.oval(-.019,.319,-.278,.397,.389,.221,.074)
   for(const d of [-1,1]){
      b.oval(.267*d,.373,-.021,.162,.198,.352,.043,d*.049,-.625)
      b.oval(.132*d,.139,.241,.074,.153,.083,.044)
      b.oval(.142*d,.055,.279,.094,.096,.101,.031)
      for(let j=0;j<3;j++){
         const x=(.08+j*.057)*d
         b.pen(.007,[x,.097,.326,.04],[x,.064,.369,.034],[x,.019,.375,.028])
      }
   }
   // Shape the tail with continuous curved flutes instead of a rosette.
   for(let j=-5;j<=5;j++){
      const x=j*.065,u=abs(j)*.015
      b.pen(.016,[x*.82,.507-u,-.191,.088],[x,.661-u,-.247,.083],[x,.642-u,-.333,.078],
         [x,.521-u,-.42,.069],[x,.306,-.468+u,.057],[x,.027,-.439+u,.044])
   }
   h.oval(0,.007,.012,.168,.164,.177,.036)
   h.pen(.018,[0,.003,.132,.09],[0,-.036,.195,.063],[0,-.069,.241,.019])
   h.oval(0,-.086,.151,.079,.042,.096,.014)
   h.oval(0,-.067,.212,.118,.012,.103,-.004)
   h.oval(0,.171,-.006,.145,.08,.249,.022,0,.011)
   for(let j=-1;j<=1;j++){
      const x=.071*j
      h.pen(.013,[x,.171,-.202,.052],[x,.223,-.127,.041],[x,.244-.013*j*j,.003,.037],
         [x,.226,.124,.041],[x,.179,.191,.041])
      if(fine)for(let k=0;k<7;k++){
        const z=.168-.056*k
        h.oval(x,.277-.018*j*j-1.35*z*z,z,.026,.025,.027,.003)
      }
   }
   for(const d of [-1,1]){
      h.oval(.128*d,.01,.113,.045,.04,.047,-.007,d*.513)
      h.oval(.129*d,.01,.105,.033,.031,.034,.002,d*.513)
      h.pen(.024,[d*.113,-.049,.082,.058],[d*.176,-.162,.105,.068],
         [d*.188,-.274,.096,.056],[d*.173,-.361,.061,.051])
      h.oval(.194*d,-.204,.072,.069,.146,.112,.024,-.106*d,.13)
   }
   if(fine)s.reduction=(_x,y,z)=>y>.609&&z>.035||y<.166&&z>.206?1:2
   finishBlock(g,s,fine,g=>{
      for(const d of [-1,1]){
         plumage(g,s,b,d,false)
         for(let j=0;j<5;j++){
            ridge(g,s,t=>b.side(d,.735-.03*j-.12*t,.144-.265*t+.02*j),.012,12,.846,.34)
            ridge(g,s,t=>h.side(d,-.116-.048*j+.026*sin(t*PI),-.002+.168*t,.31,.221),.012,9,.913,.43)
         }
         ridge(g,s,t=>h.side(d,.013+.035*sin(PI*t*2),.103+.042*cos(PI*t*2),.242,.191),.008,18,.877,.13)
         ridge(g,s,t=>h.side(d,.048+.007*sin(PI*t),.027+.112*t,.252,.23),.008,11,.922,.31)
         for(let j=0;j<3;j++){
            ridge(g,s,t=>b.side(d,.036+.542*t,-.301+.063*j-.091*sin(PI*t)),.018,15,.86,.31)
         }
      }
      for(let i=-1;i<=1;i++){
         ridge(g,s,t=>h.top(.071*i,.199-.397*t,.375,.239),.012,21,.774,.13)
      }
      for(let j=-5;j<=5;j++){
         ridge(g,s,t=>s.surface(b.pt(.065*j,.018+t*(.65-.014*abs(j)),-.56),
           [-sin(.456),0,-cos(.456)],.355),.018,15,.883,.13)
      }
   },p=>{
      const [u,y,z]=h.inverse(p)
      if(abs(abs(u)-.13)<.055&&abs(y-.01)<.034&&abs(z-.113)<.054)return .764
      return z>.133&&abs(y+.069)<.014?.639:1
   })
}
export const rooster=carving('월대 닭',fowl,7.3)
