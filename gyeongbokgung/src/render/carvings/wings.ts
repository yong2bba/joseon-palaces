import type {Surface} from '../surface'
import {Tex} from '../palette'
import {bead,board,ear,type Section} from './beam-cut'
import {carving,curl} from './chisel'
import {cheomcha,stool} from './brackets'

const mint=0x72c6a2,dark=0x173f35,ochre=0xd4934d,chalk=0xffffff

// Long board and single-bay version share the double scroll and carved
// shoulders. Gyeonghoeru 050, 056, Sajeongjeon 120 and 174.
export const scrollBoard=carving('구름 판화반',(g,fine)=>{
   const flank=fine?[[0,.014,.774],[.082,0,.794],[.183,.019,.939],[.249,0,1],[.308,.138,1],
      [.329,.353,1],[.417,.442,1],[.484,.667,1],[.5,.914,1]]:[[0,.026,.882],[.249,0,1],[.5,.851,1]]
   const pts=flank.map(([x,a,b]):Section=>[x,a,b])
   board(g,[...pts.slice(1).reverse().map(([x,a,b]):Section=>[-x,a,b]),...pts],
      0,.164,true,Tex.CloudArm,Tex.ArmEdge,chalk,.91,0x284b3b)
   if(!fine)return
   for(const k of [-1,1]){
      for(const [cx,cy,w,h,n] of [[.339,.741,.138,.232,1.32],[.176,.342,.116,.204,-1.12]]){
         for(const [radius,col] of [[.048,dark],[.031,mint]]){
            bead(g,t=>{
               const [a,b]=curl(t,-1.981,n)
               return [k*(cx+w*a),cy+h*b,.082]
            },[0,0,1],radius,17,col,.49,radius>.04?.353:1.041)
         }
      }
      bead(g,t=>[k*(.068+.148*t-.102*Math.sin(4.88*t)),.01+.581*t,.082],
         [0,0,1],.039,11,mint,.511)
   }
},11)

// Purple field between the painted lotus stems in the sleeping halls.
export const bud=carving('침전 화반',(g,fine)=>{
   const pts=fine?[[0,-.032,1],[.141,-.032,.979],[.18,-.032,.825],[.231,-.032,.727],
      [.324,-.032,.618],[.383,-.032,.484],[.426,-.032,.19],[.5,-.032,.071]]:
      [[0,-.032,1],[.18,-.032,.917],[.5,-.032,.074]]
   const line=pts.map(([x,a,b]):Section=>[x,a,b])
   board(g,[...line.slice(1).reverse().map(([x,a,b]):Section=>[-x,a,b]),...line],0,.135,
      true,Tex.Spandrel,Tex.BlockFace,0xc5b4ff,.941,0x22594b)
   if(fine)for(const k of [-1,1]){
      bead(g,t=>{
         const [a,b]=curl(t,-.514,-1.244)
         return [k*(.169+.141*a),.218+.189*b,.0675]
      },[0,0,1],.034,12,0x9576ba)
   }
},8)

type Branch='lotus'|'beak'|'cloud'|'cedar'
function blade(g:Surface,fine:boolean,branch:Branch,y:number,z:number,w:number,h:number,l:number){
   // The banquet hall has two very slender dipping beaks. The curls in
   // the sleeping quarters end in flowers. The pavilion has short lobes.
   const ink=branch!=='cedar'
   const cut={
      lotus:[[0,.02,.97],[.128,0,1],[.252,.026,.956],[.347,.166,.941],[.445,.012,.907],
         [.541,.127,.814],[.585,.241,.713],[.694,.392,.764],[.75,.241,.631],[.86,.264,.584],
         [.922,.33,.674],[.978,.483,.728],[1,.607,.671]],
      beak:[[0,.012,1],[.147,.021,1],[.286,.147,1],[.369,0,1],[.472,.037,1],
         [.54,.364,1],[.59,.301,1],[.66,.519,1],[.732,.684,.987],[.821,.787,.926],
         [.881,.773,.858],[.951,.683,.736],[1,.513,.567]],
      cloud:[[0,.013,1],[.104,.004,1],[.218,.089,.965],[.312,.143,.978],[.421,.053,.913],
         [.565,.03,.919],[.654,.133,.884],[.718,.373,.688],[.806,.215,.681],[.884,.236,.81],
         [.954,.342,.834],[.982,.428,.765],[1,.564,.692]],
      cedar:[[0,0,1],[.164,.094,1],[.278,.137,1],[.416,.281,1],[.494,.261,1],
         [.589,.375,1],[.661,.486,1],[.76,.587,1],[.819,.722,.995],[.878,.698,.978],
         [.914,.718,.925],[.955,.799,.915],[1,.814,.853]]
   }[branch]
   const stations=fine?cut:[0,4,7,9,12].map(i=>cut[i])
   const q=stations.map(([u,b,a]):Section=>[z+l*(u-1),y+b*h,y+a*h])
   board(g,q,0,w,false,ink?Tex.ArmSide:Tex.Wood,ink?Tex.ArmEdge:Tex.Wood,
      ink?chalk:0xbf814c,.981,ink?dark:0x703514)
   if(!fine)return
   for(const k of [-1,1]){
      const x=w*.502,c=ink?mint:ochre
      for(const [a,b,dy,dz] of (ink?[[.389,.511,.334,.127],[.16,.526,.286,.11]]:[[.325,.541,.268,.114]])){
         if(ink)ear(g,x,y+b*h,z+l*(a-1),h*dy,l*dz,k,dark,.035,1.041,.162)
         ear(g,x+.0005,y+b*h,z+l*(a-1),h*dy,l*dz,k,c,ink?.02:.012,1.041,.743)
      }
      bead(g,t=>{
         const a=t*7,i=4+Math.floor(a),u=a+4-i
         const [x0,b0,f0]=cut[i],[x1,b1,f1]=cut[i+1]
         return [k*x,y+h*((b0+f0)*(1-u)+(b1+f1)*u)*.5,z+l*(x0+(x1-x0)*u-1)]
      },[k,0,0],ink?.016:.01,12,c,.941)
      if(branch==='lotus'||branch==='cloud'){
         const t=branch==='cloud'?.882:.834
         ear(g,x,y+h*(branch==='cloud'?.531:.453),z+(t-1)*l,h*(branch==='cloud'?.251:.161),l*.077,k,mint,.013,1.047,.556)
      }
   }
}

function apron(g:Surface,fine:boolean,w:number,at:number,wood=false){
   const s=fine?[[0,-.676,-.297],[.113,-.694,-.264],[.169,-.642,-.213],[.193,-.559,-.191],
      [.26,-.511,-.211],[.317,-.416,-.149],[.376,-.319,-.103],[.397,-.204,-.098],[.421,-.153,-.123]]:
      [[0,-.646,-.297],[.14,-.678,-.261],[.408,-.212,-.128]]
   board(g,s.map(([z,a,b])=>[z+at,a,b]),0,w,false,wood?Tex.Wood:Tex.ArmSide,
      wood?Tex.Wood:Tex.ArmEdge,wood?0x9e6435:chalk,.969,wood?0x945739:dark)
   if(!fine)return
   for(const k of [-1,1]){
      const color=wood?ochre:mint
      ear(g,w*.501,-.376,at+.209,.135,.112,k,color,.024,1.399)
      bead(g,t=>[k*w*.502,-.624+t*.341,at+.101+.236*t-.03*Math.sin(t*6.2)],
         [k,0,0],.021,11,color,.488)
   }
}

function ikgong(g:Surface,fine:boolean,branch:Branch){
   const dip=branch==='beak',w=dip?.152:.169
   apron(g,fine,w,-.052)
   blade(g,fine,branch,-.359,dip?.687:.514,w,.338,dip?.822:.817)
   blade(g,fine,branch,-.047,dip?.761:.584,w,.336,dip?.913:.889)
   const y=.214,z=-.135
   stool(g,0,-.139,-.207,.385,.263,.329,fine)
   cheomcha(g,y,z,.977,.18,.192,fine)
   if(fine){
      for(const s of [-1,1])stool(g,s*.361,y+.165,z,.167,.119,.201,true)
      g.box(0,.427,.026,.872,.114,.312,chalk,Tex.CrossEnd)
   }
}

// One board each in the unpainted frame of Heungbokjeon and two in
// Jangandang. They use different heights and share the cut end profile.
function cedar(g:Surface,fine:boolean,two:boolean){
   blade(g,fine,'cedar',-.357,two?.355:.535,.234,.386,two?.742:.948)
   if(two)blade(g,fine,'cedar',-.068,.563,.235,.341,.942)
   g.box(0,.301,-.107,.853,.141,.284,0xbc8047,Tex.Wood)
   if(!fine)return
   apron(g,true,.239,-.182,true)
   for(const s of [-1,1]){
      g.box(s*.315,.399,-.116,.136,.091,.219,0x9a5a33,Tex.Wood)
      g.box(s*.315,.459,-.116,.188,.062,.247,0xbf8149,Tex.Wood)
   }
}

export const lotusWing=carving('연덩굴 이익공',(g,f)=>ikgong(g,f,'lotus'),9)
export const cloudWing=carving('옥색 구름 이익공',(g,f)=>ikgong(g,f,'cloud'),10)
export const banquetWing=carving('경회루 이익공',(g,f)=>ikgong(g,f,'beak'),15)
export const fragrantWing=carving('향원정 귀한대',(g,f)=>{
   apron(g,f,.13,-.098)
   for(let i=0;i<3;i++)blade(g,f,'cloud',i*.275-.333,.509+i*.026,.137,.281,.701+i*.018)
   cheomcha(g,.197,.041,.973,.159,.203,f)
   if(f)for(const k of [-1,1])stool(g,k*.349,.33,.041,.173,.115,.172,true)
},11)
export const midWing=carving('향원정 주간포',(g,f)=>{
   blade(g,f,'cloud',-.318,.497,.086,.357,.656)
   blade(g,f,'cloud',.025,.485,.084,.334,.658)
   cheomcha(g,-.129,.217,.468,.176,.079,f)
   for(const s of [-1,1])stool(g,s*.184,.032,.217,.109,.09,.093,f)
},11)
export const plainSingle=carving('소목 초익공',(g,f)=>cedar(g,f,false),9)
export const plainDouble=carving('소목 이익공',(g,f)=>cedar(g,f,true),9)

// Outer ends of the six joists, under the second-floor gallery.
export const balconyBrace=carving('향원정 툇마루 보아지',(g,fine)=>{
   const lower=fine?[[.087,-.717],[.152,-.706],[.193,-.657],[.227,-.609],[.243,-.573],
      [.255,-.539],[.289,-.482],[.299,-.441],[.312,-.411],[.337,-.356],[.358,-.297],
      [.412,-.293],[.483,-.247],[.518,-.183],[.525,-.086]]:[[.091,-.705],[.321,-.354],[.513,-.191]]
   // The narrow fillets turn back under one another at each scallop.
   const s=lower.map(([z,y],i):Section=>[z,y,i<4?.009:-.003])
   board(g,s,0,.116,false,Tex.ArmSide,Tex.ArmEdge,0xe8f8dd,.871,0x613820)
   if(fine){
      for(const k of [-1,1]){
         for(const [y,z,r] of [[-.147,.369,.133],[-.104,.214,.078],[-.256,.219,.072],
            [-.375,.238,.075],[-.489,.19,.059],[-.595,.151,.048]]){
            ear(g,.058,y,z,r,r*.84,k,mint,r*.174,1.159)
         }
      }
   }
},10)
