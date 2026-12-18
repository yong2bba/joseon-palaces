import type {Building,V3} from '../../plan'
import type {Brush} from '../brush'
import {Tex} from '../palette'
import {Stone} from '../sculpt'
import {carving,curl,finishBlock,frame,ridge,type Local,type Veins} from './chisel'

const {abs,cos,sin,PI}=Math
const clay=0xf3efdf

// The objects follow survey sheets 194–200 in order. Fine grooves are
// pressed into the same tapered body as the silhouette. z is downhill.
function lump(fine:boolean,wide=false){
   const w=wide?.52:.291
   const s=new Stone([-w,-.159,-.748],[2*w,1.544,1.551],fine?wide?.014:.0128:wide?.107:.083)
   if(fine)s.reduction=(_x,y)=>y<.593?2:1
   return s
}
function hat(h:Local,fine:boolean,wide:boolean){
   const r=wide?.151:.189
   h.oval(0,.128,0,r,fine?.029:.047,r*1.04,.012,0,-.08)
   h.pen(.007,[0,.144,0,.084],[0,.221,-.006,.025])
   if(fine)h.oval(0,.155,0,.105,.029,.102,.013,0,-.078)
}
export function face(h:Local,fine:boolean,monk=false){
   // Brow and projecting cheekbones. The hat, nose and chin must
   // each break the outline on the narrow side elevation.
   h.oval(0,-.011,0,.131,.152,.128,.036)
   h.oval(0,-.106,.051,.096,.079,.094,.028)
   if(fine){
      for(const k of [-1,1]){
         h.oval(k*.112,-.004,-.017,.035,.059,.042,.008)
         h.oval(k*.055,.018,.12,.037,.027,.042,-.004)
         h.pen(.009,[k*.012,.038,.125,.018],[k*.059,.055,.116,.02],[k*.102,.061,.084,.011])
         h.oval(k*.05,.013,.093,.021,.018,.024,.005)
         h.oval(k*.072,-.042,.09,.038,.03,.032,.011)
         h.pen(.008,[k*.014,-.047,.142,.017],[k*.053,-.059,.125,.018],[k*.073,-.082,.097,.007])
      }
      h.pen(.006,[0,.053,.115,.017],[0,-.024,.156,.028])
      h.oval(0,-.034,.158,.043,.019,.023,.007)
      h.oval(0,-.082,.138,.057,.014,.027,-.006)
      h.oval(0,-.104,.121,.043,.012,.023,.006)
   }
   if(!monk)h.oval(0,-.096,.083,.086,.06,.073,.013)
   hat(h,fine,monk)
}
const master=carving('잡상 1 대당사부',(g,fine)=>{
   const s=lump(fine,true),b=frame(s)
   const h=frame(s,[0,.789,-.072],0,.021)
   // Rigid breastplate and a skirt fanned out over a very low seat.
   b.oval(0,.131,-.023,.201,.165,.169,.018)
   b.oval(0,.428,-.051,.173,.238,.153,.049,0,.191)
   b.oval(0,.568,-.054,.241,.123,.161,.033)
   b.oval(0,.092,-.068,.263,.132,.099,.031)
   face(h,fine,true)
   for(const k of [-1,1]){
      b.pen(.022,[k*.109,.841,-.117,.044],[k*.143,.691,-.171,.058],[k*.181,.613,-.185,.077])
      b.pen(.026,[k*.19,.544,-.077,.102],[k*.306,.408,.011,.076],
         [k*.327,.225,.094,.058],[k*.295,.144,.174,.057])
      b.pen(.032,[k*.086,.138,-.079,.093],[k*.214,.173,.009,.078],[k*.221,.062,.18,.065])
      b.oval(k*.239,.019,.187,.094,.07,.096,.017)
      if(fine){
         for(const [x,y,z,w,d] of [[.222,.536,-.046,.109,.13],[.272,.474,-.017,.101,.116],[.314,.252,.088,.075,.095]]){
            b.oval(k*x,y,z,w,.034,d,.006,0,.409)
         }
         for(let i=0;i<3;i++)b.pen(.003,[k*(.274+i*.021),.198,.205,.016],[k*(.267+i*.022),.132,.215,.017])
         b.oval(.086*k,.596,.097,.034,.032,.025,.008)
         b.oval(.089*k,.599,.121,.012,.012,.012,-.003)
      }
   }
   if(fine)b.oval(0,.344,-.013,.169,.031,.157,.002)
   finishBlock(g,s,fine,()=>{
      for(const y of [.498,.439,.306,.271,.225,.189]){
         const r=y>.337?.185:.117
         ridge(g,s,t=>b.front((t-.5)*2*r,y+.041*(2*t-1)**2),.013,14,.84,.11,clay)
      }
      for(let j=-2;j<=2;j++)ridge(g,s,t=>b.front(j*(.026+.013*t),.188-.171*t),.013,7,.79,.055)
   },p=>.93+.058*cos(p[1]*51.28))
},10.5)

function foot(b:Local,z:number,fine:boolean){
   b.oval(0,.022,z,.118,.064,.137,.019)
   if(fine)for(const k of [-1.5,-.5,.5,1.5]){
      b.oval(k*.047,.036,z+.073,.027,.055,.074,.003)
   }
}
function knee(b:Local,base:number,y:number,z:number,fine:boolean){
   b.oval(0,.103,base,.127,.166,.181,.048)
   b.pen(.037,[0,.143,base-.039,.119],[0,(y+.16)/2,base-.014,.113],[0,y,z,.106])
   foot(b,z+.287,fine)
   b.pen(.052,[0,y,z,.12],[0,y*.56,z+.09,.086],[0,.051,z+.26,.094])
}
function spiral(s:Stone,b:Local,y:number,z:number,a:number,r:number,phase=0):Veins{
   return g=>{
      for(const k of [-1,1]){
         ridge(g,s,t=>{
            const [x,h]=curl(t,phase,1.136)
            return b.side(k,y+h*a,z+x*a,.374,.36)
         },r,16,.89,.46)
      }
   }
}
function band(s:Stone,b:Local,y:number,z:number,n:number,r=.013,lean=0):Veins{
   return g=>{
      for(const k of [-1,1])for(let i=0;i<n;i++){
         ridge(g,s,t=>b.side(k,y+i*.052+.021*sin(t*4.13)+lean*t,z+.205*t,.341,.328),r,9,.85,.28)
      }
   }
}
const monkey=carving('잡상 2 손행자',(g,fine)=>{
   const s=lump(fine),b=frame(s)
   knee(b,-.279,.555,.023,fine)
   b.oval(0,.565,-.054,.121,.134,.198,.036,0,-.365)
   b.pen(.022,[0,.579,.06,.106],[0,.718,.132,.125])
   face(frame(s,[0,.77,.19],0,.095),fine)
   if(fine)for(const k of [-1,1]){
      b.pen(.009,[k*.096,.416,-.176,.036],[k*.098,.333,-.268,.027],
         [k*.096,.288,-.368,.018],[k*.087,.196,-.382,.013])
      b.pen(-.005,[k*.027,.063,.401,.008],[k*.023,.279,.181,.011],[k*.021,.386,.12,.008])
   }
   finishBlock(g,s,fine,g=>{
      spiral(s,b,.199,-.253,.109,.021,-2)(g)
      spiral(s,b,.599,.027,.104,.019,.397)(g)
      band(s,b,.437,-.225,3,.013,.064)(g)
   })
},10.5)

export function animalFace(h:Local,fine:boolean,muzzle:number,ear:number,crest=false){
   h.oval(0,0,0,.13,.141,.141,.035)
   h.oval(0,-.023,.093,.119,.095,muzzle,.021)
   h.oval(0,-.01,muzzle+.053,.083,.054,.068,.007)
   if(fine){
      h.oval(0,-.079,muzzle+.065,.105,.018,.092,-.004)
      h.oval(0,-.111,.081,.087,.052,muzzle*.936,.01)
      for(const k of [-1,1]){
         h.oval(.038*k,.003,.112+muzzle,.018,.022,.021,-.004)
         h.oval(.106*k,.034,.083,.043,.04,.044,-.006)
         h.oval(.079*k,.029,.065,.034,.026,.034,.007)
         h.pen(.006,[k*.119,.054,.015,.015],[k*.091,.083,.093,.02],[k*.059,.061,.132,.015])
      }
   }
   for(const k of [-1,1]){
      if(ear>0){
         h.pen(.011,[k*.072,.074,-.045,.06],[k*.095,.128,-.068,.054],
            [k*.104,.155+ear,-.108,.012])
         if(fine)h.pen(-.004,[k*.105,.119,-.022,.026],[k*.115,.141+ear,-.091,.009])
      }else{
         h.pen(.012,[k*.117,.037,-.025,.047],[k*.136,-.063,-.09,.052],
            [k*.123,ear,-.149,.023])
         if(fine)h.pen(-.004,[k*.165,-.02,-.051,.023],[k*.149,ear*.762,-.123,.015])
      }
   }
   if(crest)h.pen(.012,[0,.111,.028,.043],[0,.185,.021,.04],[0,.256,-.024,.012])
}
const turned=carving('잡상 3 저팔계',(g,fine)=>{
   const s=lump(fine),b=frame(s)
   knee(b,-.251,.51,.024,fine)
   b.oval(0,.493,.057,.149,.205,.176,.037,0,-.27)
   b.pen(.044,[0,.608,.021,.135],[0,.771,-.095,.144])
   // Over the back with the snout lifted. The nostrils show at the
   // crown of the clay body, not at the low end of the ridge.
   const h=frame(s,[0,.751,-.131],0,-1.977)
   animalFace(h,fine,.119,-.133)
   b.pen(.036,[0,.269,-.282,.099],[0,.486,-.205,.074],[0,.749,-.188,.087])
   if(fine){
      for(let j=0;j<6;j++)b.oval(0,.086+.094*j,-.414+j*.027,.076,.051,.051,.009)
      for(const k of [-1,1])for(const [y,z] of [[.42,-.124],[.518,-.079],[.779,.002]]){
         b.oval(.123*k,y,z,.038,.032,.031,.008)
         b.oval(.156*k,y,z,.016,.017,.017,-.003)
      }
   }
   finishBlock(g,s,fine,g=>{
      spiral(s,b,.522,.09,.096,.023,-1.447)(g)
      spiral(s,b,.204,-.238,.104,.026,.807)(g)
      band(s,b,.276,-.332,2,.017,.126)(g)
      for(const k of [-1,1])ridge(g,s,t=>b.side(k,.084+t*.352,.384-t*.293+.031*cos(t*9.817),.327,.322),.02,15)
   })
},10.5)
function horns(arched:boolean){
   return carving(arched?'잡상 5 세 뿔':'잡상 4 두 뿔',(g,fine)=>{
      const s=lump(fine),b=frame(s),u=arched?.069:-.023
      const v=arched?.521:.566,z=arched?-.29:-.204
      b.pen(.035,[0,v,u,.118],[0,.197,u+.193,.074],[0,.032,u+.259,.079])
      b.oval(0,.012,u+.284,.088,.055,.078,.006)
      b.oval(0,.095,z,.139,.205,.166,.043)
      if(arched)b.pen(.058,[0,.181,z-.063,.083],[0,.374,z-.015,.09],[0,.507,-.133,.102],[0,v,u,.143])
      else b.pen(.038,[0,.185,z,.126],[0,.421,z+.039,.11],[0,v,u,.125])
      b.oval(0,v+.059,u+.03,.136,.138,.177,.037,0,-.421)
      const h=frame(s,[0,.732,u+.096],0,arched?.022:-.328)
      animalFace(h,fine,.071,arched?-.118:.056,true)
      if(arched){
         for(const k of [-1,1])h.pen(.012,[.079*k,.091,-.043,.049],[.079*k,.184,-.071,.021])
      }
      if(fine)for(const k of [-1,1]){
         b.oval(k*.132,.124,z+.022,.027,.036,.036,.008)
         b.oval(k*.154,.124,z+.022,.014,.019,.019,-.002)
         b.pen(-.004,[k*.016,.011,u+.324,.011],[k*.017,.119,u+.252,.01],[k*.013,.363,u+.168,.008])
      }
      finishBlock(g,s,fine,g=>{
         if(arched){
            spiral(s,b,.245,-.26,.099,.022,1.57)(g)
            for(const k of [-1,1])ridge(g,s,t=>b.side(k,.324+.242*sin(t*2.51),-.339+.532*t,.321,.306),.022,17,.96)
         }else{
            spiral(s,b,.425,-.157,.099,.022,1.277)(g)
            band(s,b,.201,-.299,2,.015,-.027)(g)
         }
         band(s,b,.544,u-.024,3,.015,-.061)(g)
      })
   },10.5)
}
const high=horns(false),low=horns(true)

function upright(long:boolean){
   return carving(long?'잡상 6 가슴띠':'잡상 7 긴 귀',(g,fine)=>{
      const s=lump(fine),b=frame(s)
      if(long){
         b.pen(.041,[0,.076,-.344,.103],[0,.225,-.324,.149],[0,.346,-.201,.097],
            [0,.337,.049,.119],[0,.148,.308,.082],[0,.049,.391,.078])
         b.oval(0,.216,-.209,.144,.169,.146,.017)
         b.pen(.032,[0,.317,.102,.147],[0,.497,.146,.152],[0,.737,.081,.151])
         b.oval(0,.523,.191,.136,.125,.143,.025)
         foot(b,.398,fine)
      }else{
         b.pen(.041,[0,.044,-.261,.144],[0,.262,-.232,.114],[0,.452,.019,.106],
            [0,.247,.174,.055],[0,.025,.283,.052])
         b.oval(0,.016,.284,.059,.045,.066,.009)
         b.pen(.047,[0,.402,-.004,.113],[0,.569,.113,.151],[0,.771,.104,.136])
      }
      const h=frame(s,[0,.812,long?.161:.115],0,long?.286:.198)
      animalFace(h,fine,long?.129:.095,long?-.204:-.169)
      if(fine){
         b.oval(0,.918,long?.155:.117,.094,.048,.102,.026,0,.132)
         if(long)for(let i=0;i<3;i++){
            b.oval(0,.441+i*.066,.301-i*.003,.113,.037,.057,.006)
         }
      }
      finishBlock(g,s,fine,g=>{
         for(const k of [-1,1]){
            ridge(g,s,t=>h.side(k,-.106+t*.188,.051-t*.116,.319,.316),.014,10,.951)
            if(long)ridge(g,s,t=>b.side(k,.046+.267*t,-.218-.068*cos(t*7.893),.327,.313),.025,18,.905,.66)
            else for(let i=0;i<3;i++){
               ridge(g,s,t=>b.side(k,.017+t*.18,-.184-i*.064+.033*sin(t*5.2),.35,.344),.012,8,.81)
            }
         }
         spiral(s,b,.52,.128,.082,.02,1)(g)
         if(long)spiral(s,b,.362,-.014,.077,.021,1.625)(g)
      })
   },10.5)
}
const chest=upright(true),ears=upright(false)

// On the eaves of Gyeonghoeru the fourth and fifth types change places.
// The sixth has a scaled, upright neck and seventh bends its head down.
const horse=carving('잡상 긴 목 갈기',(g,fine)=>{
   const s=lump(fine),b=frame(s)
   b.pen(.033,[0,.015,-.317,.095],[0,.186,-.18,.133],[0,.439,-.095,.127],
      [0,.591,-.098,.105],[0,.754,-.076,.116])
   b.pen(.033,[0,.427,-.046,.123],[0,.223,.052,.08],[0,.048,.249,.065])
   foot(b,.343,fine)
   b.pen(.008,[0,.276,-.073,.061],[0,.017,.088,.063])
   animalFace(frame(s,[0,.789,-.051],0,-.037),fine,.194,.054)
   for(let i=0;i<6;i++){
      const y=.122+i*.105,z=-.343+i*.027
      b.pen(.013,[0,y,z+.082,.055],[0,y+.038,z-.035,.026])
   }
   finishBlock(g,s,fine,g=>{
      for(const k of [-1,1]){
         ridge(g,s,t=>b.side(k,.027+t*.329,.372-t*.34,.352,.348),.015,16,.87,.2)
         for(let j=0;j<5;j++)ridge(g,s,t=>b.side(k,.358+j*.084+.061*t,-.222+.236*t,.319,.314),.015,8,.88,.14)
      }
      band(s,b,.298,-.229,3,.018,-.138)(g)
   })
},10.5)
function crouch(type:'등굽이'|'줄무늬'|'삼각'|'앉은상'|'갈기'){
   return carving('잡상 '+type,(g,fine)=>{
      const s=lump(fine),b=frame(s)
      const mid=type==='등굽이',short=type==='앉은상',striped=type==='줄무늬',high=type==='삼각',curl=type==='갈기'
      const z=mid?.126:striped?.18:short?.253:curl?.246:-.008
      const y=mid?.587:striped?.639:short?.623:curl?.441:.661
      const footZ=short?.164:curl?.371:high?.297:.344
      const heel=short?-.212:mid?-.23:-.288
      b.oval(0,.107,heel,.125,.202,.144,.051)
      b.pen(.05,[0,.038,heel,.098],[0,y*.609,heel+.043,mid||short?.151:.113],[0,y-.01,z-.138,.111],[0,y,z,.137])
      b.pen(.029,[0,y-.024,z,.137],[0,y*.561,short?.121:high?.157:.202,.086],[0,.037,footZ,.066])
      b.oval(0,.018,footZ+.033,.11,.059,.102,.01)
      if(short)b.oval(0,.079,-.061,.127,.145,.189,.01)
      const h=frame(s,[0,y+.153,z+.028],0,mid?.557:striped?-.461:short?.787:curl?-1.158:.112)
      if(high||striped){
         h.oval(0,0,0,.109,.139,.124,.033)
         h.oval(0,-.032,.114,.084,.096,.088,.007)
         if(fine){
            h.oval(0,-.069,.189,.094,.016,.061,-.005)
            for(const k of [-1,1])h.oval(.082*k,.026,.091,.033,.026,.038,-.005)
         }
      }else animalFace(h,fine,curl?.149:.091,short?.034:-.08)
      if(curl){
         b.oval(0,.167,-.079,.131,.176,.273,.009)
         for(let j=0;j<7;j++){
            const u=j*.239
            b.pen(.017,[0,.103+.402*sin(u),.088-.368*cos(u),.067],[0,.115+.527*sin(u),.093-.504*cos(u),.022])
         }
      }
      finishBlock(g,s,fine,g=>{
         for(const k of [-1,1]){
            if(mid)for(const [y,z] of [[.135,-.219],[.322,-.253],[.462,-.161],[.527,.02]]){
               ridge(g,s,t=>b.side(k,y+.035*sin(t*2*PI),z+.035*cos(t*2*PI),.333,.33),.013,11,.94,.09)
            }
            if(!mid)for(let j=0;j<7;j++){
               const a=j*.202
               ridge(g,s,t=>b.side(k,.094+.489*sin(a)-t*.144*sin(a),.042-.447*cos(a)+t*.214*cos(a),.333,.33),.015,8,.949,.34)
            }
         }
         if(mid)band(s,b,.409,.058,3,.014,-.108)(g)
      })
   },10.5)
}
const bent=crouch('등굽이'),stripes=crouch('줄무늬'),triangle=crouch('삼각'),closed=crouch('앉은상'),curlBack=crouch('갈기')

// Width, height and extent along the ridge, in mm (plates excluded).
export type Doll=[typeof master,number,number,number]
const geun:Doll[]=[
   [master,250,362,227],[monkey,115,317,294],[turned,80,320,279],[high,111,324,234],
   [low,70,279,244],[chest,80,323,327],[ears,90,323,238]
]
const lake:Doll[]=[
   [master,276,377,315],[monkey,89,336,285],[turned,79,332,248],
   [low,89,332,293],[high,91,335,274],[horse,85,334,303],[bent,88,336,313],
   [high,91,335,279],[low,84,332,286],[turned,85,333,261],[low,91,333,289]
]
const council:Doll[][]=[
   [geun[0],geun[1],geun[2],geun[3],[stripes,73,326,321],lake[5],geun[4]],
   [geun[0],geun[1],geun[2],geun[3],geun[5],[triangle,82,281,262],[closed,79,262,243]],
   [geun[0],geun[1],[stripes,98,313,327],geun[3],[stripes,72,323,339],lake[5],geun[4]],
   [geun[0],[stripes,88,315,281],geun[2],[closed,92,274,258],[triangle,85,297,244],
      [triangle,83,306,234],[curlBack,88,293,266]]
]
export const subjects={master,monkey,horse,turned,low,high,bent,chest,ears,stripes,triangle,closed,curlBack}
export function ridgeFigures(b:Building,x:number,z:number):Doll[]{
   if(b.survey?.figures)return b.survey.figures.map(([k,w,h,d])=>[subjects[k],w,h,d])
   if(b.id==='경회루')return lake
   if(b.id==='사정전')return council[(z>0?0:2)+(x>0?0:1)]
   return geun
}
const saddle=carving('잡상 받침기와',(g,fine)=>{
   const n=fine?8:4
   // Thin, arched, round-edged plate. The lower lip goes into the lime.
   const station=(i:number,end:number)=>{
      const x=i/n-.5
      const p=(a:number,y:number,d:number):V3=>[x*a,y-.219*x*x,end*(d-.088*x**8*256)]
      return [p(1,-1.16,.492),p(1,.119,.498),p(.962,.209,.487),p(.924,.238,.458)]
   }
   for(let j=0;j<n;j++){
      const [a,b,c,d]=[station(j,1),station(j+1,1),station(j+1,-1),station(j,-1)]
      for(let i=0;i<3;i++){
         g.quad(a[i],b[i],b[i+1],a[i+1],clay,Tex.Granite,.09,.51)
         g.quad(c[i],d[i],d[i+1],c[i+1],clay,Tex.Granite,.09,.51)
      }
      g.quad(a[3],b[3],c[3],d[3],clay,Tex.Granite,.101,.341)
   }
   for(const i of [0,n]){
      const a=station(i,1),b=station(i,-1)
      for(let j=0;j<3;j++)g.quad(a[j],b[j],b[j+1],a[j+1],clay,Tex.Granite,.511,.24)
   }
},8)
export function japsang(g:Brush,doll:Doll,p:V3,scale:number,angle:number,slope:number,index:number,glaze?:number){
   const [shape,w,h,d]=doll,k=scale*.001
   // The setter on the crest is shorter than the hat and tilted with
   // the fillet. The animals stand vertically on a level bedding.
   const t=Math.max(w*.936,92)*k,u=Math.max(d+35,249)*k,c=cos(angle),s=sin(angle)
   const rise=Math.abs(slope*u)*.494
   g.stamp(saddle.near,p,[t*c,0,-t*s],[0,.067+rise,0],[u*s,-u*slope*.196,u*c],0x625f5b)
   const ink=glaze?0x37655e:index===0?0x7b766a:index%3===1?0x61605c:0x67645d
   g.part(shape.near,p[0],p[1]+.004,p[2],k*w,k*h,k*d,ink,Tex.White,1,1,angle)
}
