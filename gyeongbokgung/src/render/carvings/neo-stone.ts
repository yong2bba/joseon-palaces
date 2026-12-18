import {Tex,tint} from '../palette'
import {unit} from '../surface'
import {chase} from './bronze'
import {fluting} from './stone-bands'
import {carving} from './chisel'
import type {Surface} from '../surface'
import type {V3} from '../../plan'

// Dimensions in metres. These tones multiply the shared granite grain.
export const sand=0xdbcfbd,warm=0xe6dac8,buff=0xdbcdbb,ivory=0xf8f1df
export const white=0xffffff,soot=0x2b2c29,shadow=0x7d6a59
const {PI,cos,sin}=Math

// Butt the halves against a narrower dark core. At alternate courses
// the header crosses the whole pier on the other two faces.
export const foundationPier=carving('석조전 지층 전면 각주',(g,fine)=>{
 const w=1.249
 g.box(0,.054,0,1.327,.25,1.327,0xb3a28e,Tex.Granite,1.26,.32,.8,.93)
 if(!fine){
    g.box(0,1.277,0,w,2.208,w,sand,Tex.Blocks,.563,1.154,.782,.922,3)
    return
 }
 g.box(0,1.277,0,w-.086,2.205,w-.086,shadow,Tex.Granite,.857,1.609,.83,.869,3)
 const dy=(2.394-.179)/7
 for(let j=0;j<7;j++){
    const y=.179+dy*(j+.5)
    g.set(0,0,0,j%2?PI/2:0)
    const nx=2,h=dy-.015
    for(let i=0;i<nx;i++){
       const x=(i-.5)*(w*.5),col=tint(sand,.952+.044*sin(j*4.35+2*i))
       const r=w*.25-.008,d=w*.5
       g.box(x,y,0,r*2,h-.033,w,col,Tex.Granite,.495,.241,.94,.986)
       // Inclined arris, with a dark undershadow beneath each bed joint.
       for(const k of [-1,1]){
          const outer=y+.5*k*(h-.033),inner=y+.5*k*h
          const lo=x-r,hi=x+r,shade=k>0?ivory:0x968572
          for(const t of [-1,1]){
             g.quad([lo,outer,t*d],[hi,outer,t*d],[hi-.013,inner,t*(d-.017)],[lo+.013,inner,t*(d-.017)],
                shade,Tex.Granite,.494,.02,.913,.8)
             const e=x+r*t
             g.quad([e,outer,-d],[e,outer,d],[e-.013*t,inner,d-.017],[e-.013*t,inner,-d+.017],
                shade,Tex.Granite,.958,.02,.936,.785)
          }
       }
    }
 }
 g.set()
},16)

// Recessed field of one post under the main stair coping.
export const stairPier=carving('석조전 계단 끝 사각 기둥',(g,fine)=>{
 const slabs=[
    [0,.378,1.879,0xbeae94],[.378,.461,1.824,0xd1c4ad],[.461,.563,1.692,sand],
    [.563,2.304,1.381,buff],[2.304,2.417,1.568,sand],[2.417,2.468,1.642,buff],
    [2.468,2.536,1.772,warm],[2.536,2.598,1.81,sand],[2.598,2.756,1.858,buff],[2.756,2.894,1.9,ivory]
 ]
 for(const [l,r,w,c] of slabs)g.box(0,(l+r)/2,0,w,r-l,w,c,Tex.Granite,w*.535,r-l,.84,.971)
 if(!fine)return
 for(let i=0;i<4;i++){
    g.set(0,0,0,i*PI/2)
    g.box(0,1.404,.681,1.063,1.359,.032,0xb3a697,Tex.Granite,.78,1)
    for(const s of [-1,1]){
       g.box(s*.448,1.404,.718,.089,1.192,.102,sand,Tex.Granite,.09,.62)
       g.box(0,1.404+s*.578,.718,.983,.097,.102,sand,Tex.Granite,.525,.12)
       g.box(s*.379,1.404,.705,.039,1.05,.062,warm,Tex.Granite,.026,.66)
       g.box(0,1.404+s*.499,.703,.792,.038,.062,warm,Tex.Granite,.546,.06)
    }
    g.box(0,1.406,.699,.709,.95,.027,buff,Tex.Granite,.457,.62)
 }
},16)


// Twenty-four concave channels terminate in spoon-shaped hollows above
// the smooth drum. The three horizontal joints follow the bed planes
// visible from the landing. One full-height order, base at local zero.
const orderHeight=8.135
export const flutedShaft=carving('석조전 이오니아식 원주',(g,fine)=>{
 const n=fine?48:16
 g.box(0,.073,0,1.27,.146,1.27,sand,Tex.Granite,.792,.2,.907,.996)
 const rings=fine?[
    [.545,.145],[.576,.172],[.581,.205],[.571,.244],[.533,.272],
    [.483,.273],[.48,.292],[.507,.308],[.504,.329],[.46,.337],
    [.445,.368],[.467,.394],[.485,.408],[.49,.437],[.474,.458],
    [.439,.468],[.428,.499],[.404,.532],[.387,.555]
 ]:[[.552,.142],[.581,.237],[.462,.33],[.495,.426],[.388,.545]]
 g.lathe(0,0,0,rings,n,buff,Tex.Granite)
 const cut=1.186,high=7.274,drum=7.383
 if(!fine){
    g.lathe(0,0,0,[[.392,.54],[.334,drum],[.378,drum+.064]],20,warm,Tex.Granite)
    return
 }
 const radius=(h:number)=>.388-(h-.546)*.0087
 g.lathe(0,0,0,[[.389,.536],[radius(cut-.054),cut-.054]],72,warm,Tex.Granite)
 const faces=24,m=7,k=2*PI/faces
 const ringsY=[[cut-.055,0],[cut-.028,.829],[cut,1],[2.751,1],[2.757,1],[2.764,1],
    [4.959,1],[4.965,1],[4.972,1],[high,1],[high+.029,.724],[high+.047,0],[drum,0]]
 for(let i=0;i<faces;i++)for(let a=0;a<ringsY.length;a++){
    const [y,p]=ringsY[a],line=a===4||a===7
    for(let j=0;j<=m;j++){
       const f=j/m,u=(i+f)*k,q=Math.min(1,Math.max(0,(f-.085)/.83))
       const hollow=sin(PI*q),r=radius(y)-p*.019*hollow-(line?.003:0)
       const dn=p*Math.cos(q*PI)*.621*(q===1||!q?0:1)
       const slope=a===1?.411*hollow:a===10?-.341*hollow:0
       const normal=unit([sin(u)+cos(u)*dn,.0087+slope,cos(u)-sin(u)*dn])
       const id=g.vertex([r*sin(u),y,r*cos(u)],normal,warm,Tex.Granite,(i+f)/12,y*.631,line?.648:1-p*hollow*.128)
       if(j&&a)g.face(id-m-2,id-m-1,id,id-1)
    }
 }
},24)

export const squareShaft=carving('석조전 회랑 각기둥',(g,fine)=>{
 const rows=fine?[[0,.127,1.116],[.127,.176,1.092],[.175,.268,1.026],[.268,.309,.927],
    [.308,.376,.977],[.376,.47,.908],[.47,.533,.838],[.533,2.779,.736],[2.789,4.957,.736],
    [4.966,7.389,.736]]:[[0,.22,1.08],[.22,.483,.93],[.483,7.389,.736]]
 if(fine)g.box(0,3.232,0,.718,4.22,.718,0x96816f,Tex.Granite)
 for(const [l,h,w] of rows)
    g.box(0,(l+h)*.5,0,w,h-l,w,l>.47?warm:buff,Tex.Granite,w*.815,(h-l)*.694,.958,1)
},18)

// The horizontal scroll is an actual cushion passing through the capital.
// A cinched band joins the two lobes. Faces are carved on both ends.
function roll(g:Surface,x:number,y:number,fine:boolean){
 const n=fine?22:10
 const profiles=fine?[
    [-.476,.206],[-.446,.211],[-.419,.197],[-.399,.18],[-.35,.195],[-.096,.133],
    [-.07,.148],[-.047,.145],[-.036,.136],[0,.141],[.036,.136],[.047,.145],
    [.07,.148],[.096,.133],[.35,.195],[.399,.18],[.419,.197],[.446,.211],[.476,.206]
 ]:[[-.466,.207],[-.392,.195],[0,.134],[.392,.195],[.466,.207]]
 for(let j=0;j<profiles.length;j++){
    const [z,r]=profiles[j],a=profiles[Math.max(j-1,0)],b=profiles[Math.min(j+1,profiles.length-1)]
    for(let i=0;i<=n;i++){
       const u=2*PI*i/n,s=sin(u),c=cos(u)
       const id=g.vertex([x+r*c,y+r*s,z],unit([c,s,(a[1]-b[1])/(b[0]-a[0])]),buff,Tex.Granite,i/n,z,.947)
       if(i&&j)g.face(id-n-2,id-n-1,id,id-1)
    }
 }
}
function spiral(g:Surface,x:number,y:number,fine:boolean){
 const s=x>0?1:-1
 for(let i=0,n=fine?36:14;i<n;i++){
    const a=i*2*PI/n,u=(i+1)*2*PI/n
    g.tri([x,y,.479],[x+.207*cos(a),y+.207*sin(a),.476],
       [x+.207*cos(u),y+.207*sin(u),.476],fine?0xbcae99:sand,Tex.Granite,.127,.052)
 }
 if(!fine)return
 const path=(t:number):V3=>{
    const r=.193-.187*t,a=PI*(.584-4.514*t)
    return [x+s*r*cos(a),y+r*sin(a),.486+.016*t]
 }
 chase(g,path,.024,45,ivory,5,.37,Tex.Granite)
 chase(g,t=>[x+.025*cos(t*2*PI),y+.025*sin(t*2*PI),.499],.009,12,warm,3,0,Tex.Granite)
}
export const ionic=carving('석조전 주두 소용돌이',(g,fine)=>{
 const h=orderHeight,y=h-.287
 const n=fine?32:16
 g.lathe(0,h,0,[[.308,-.768],[.364,-.727],[.38,-.706],[.359,-.667],[.385,-.637],
    [.45,-.556],[.446,-.523],[.367,-.493],[.393,-.434],[.455,-.419],[.493,-.287],[.503,-.182]],
    n,buff,Tex.Granite)
 g.box(0,h-.215,0,.741,.238,.888,sand,Tex.Granite,.487,.163)
 g.box(0,h-.067,0,1.036,.128,.968,warm,Tex.Granite,.827,.126)
 g.box(0,h-.016,0,1.111,.063,1.021,ivory,Tex.Granite,.679,.076)
 for(const k of [-1,1])roll(g,.399*k,y,fine)
 for(const k of [0,1]){
    g.set(0,0,0,PI*k)
    for(const s of [-1,1])spiral(g,s*.399,y,fine)
    if(!fine)continue
    g.set(0,y,k?-.449:.449,PI*k)
    for(const t of [.026,.091,.16]){
       fluting(g,v=>[(v-.5)*.671,t-.026*sin(v*PI)],.021,12,0,1,Tex.Granite,4,ivory)
    }
    for(let j=-2;j<=2;j++){
       fluting(g,t=>[j*.079+.035*cos(PI*t*2),-.079+.053*sin(t*PI*2)],.012,11,0,1,Tex.Granite,3,warm)
    }
 }
},19)


// Turned balusters of the low balustrade, also used in the two storeys
// above it. The stone square and the circular neck are cut separately.
export const baluster=carving('석조전 병 모양 난간동자',(g,fine)=>{
 g.box(0,.039,0,.223,.078,.223,0xc7b79b,Tex.Granite,.132,.07,.706,.991,1)
 g.lathe(0,0,0,fine?[
    [.104,.076],[.107,.103],[.079,.119],[.084,.143],[.06,.151],[.066,.18],[.096,.207],
    [.118,.249],[.125,.297],[.113,.342],[.077,.404],[.057,.463],[.055,.493],
    [.077,.504],[.083,.528],[.069,.541],[.062,.563],[.084,.594],[.106,.605],[.109,.629]
 ]:[[.105,.074],[.056,.153],[.128,.286],[.054,.492],[.102,.627]],fine?10:6,
     0xcab898,Tex.Granite)
 g.box(0,.642,0,.214,.046,.214,0xd6c8ad,Tex.Granite,.138,.042,.896,1,2)
},13)

export const urn=carving('석조전 옥상 난간 머리',(g,fine)=>{
 const c=0xcbbca3
 g.box(0,.451,0,.609,.902,.594,buff,Tex.Granite,.591,.75)
 g.box(0,.936,0,.767,.116,.75,warm,Tex.Granite)
 g.lathe(0,1,0,fine?[[.293,-.011],[.268,.069],[.196,.094],[.151,.144],[.108,.21],[.118,.248],
    [.228,.313],[.296,.389],[.324,.493],[.341,.511],[.339,.57],[.326,.588],[.287,.601],
    [.295,.654],[.126,.689],[.118,.727],[.061,.736],[.101,.815],[.089,.9],[0,.995]]:
    [[.248,-.014],[.103,.232],[.347,.436],[.336,.653],[.093,.724],[.041,.935]],fine?14:7,c,Tex.Granite)
 if(fine){
    g.box(0,.803,0,.67,.134,.653,c,Tex.Granite)
    g.box(0,.059,0,.671,.124,.649,sand,Tex.Granite)
    for(let j=0;j<4;j++){
       g.set(0,0,0,j*PI/2)
       g.box(0,.439,.302,.444,.54,.025,0xa1947b,Tex.Granite,.331,.417)
       g.box(0,.439,.318,.375,.469,.039,buff,Tex.Granite,.285,.371)
    }
 }
},24)

export const chimney=carving('석조전 벽난로 굴뚝',(g,fine)=>{
 // Drawing 3-64. Joints alternate across the courses. The top two
 // openings have a recessed throat, with a stone cap over each side.
 const course=(base:number,h:number,w:number,d:number,n=1,c=buff)=>{
    for(let i=0;i<n;i++)
       g.box(0,base+h*(i+.5)/n,0,w,h/n-.003,d,c,Tex.Granite,w*.62,h/n,.906,.998)
 }
 course(0,.107,2.12,1.42)
 course(.107,.162,2.17,1.42,2)
 course(.269,.081,1.939,1.178,1,warm)
 course(.35,.1,1.748,1.034)
 course(.45,1.5,1.55,.8,fine?5:1,sand)
 if(fine){
    for(let j=0;j<5;j++){
       g.box(j%2?0:-.483,.6+j*.3,0,.01,.296,.805,shadow,Tex.Granite,.02,.3)
       if(!(j%2))g.box(.483,.6+j*.3,0,.01,.297,.805,shadow,Tex.Granite,.02,.3)
    }
    course(1.948,.056,1.794,1.02,1,shadow)
    for(let j=0;j<4;j++){
       g.set(0,0,0,j*PI/2)
       const n=j%2?6:10
       for(let i=0;i<n;i++)g.box(.204*(i+.5-n/2),2.056,j%2?.923:.564,.103,.133,.128,ivory,Tex.Granite,.075,.099)
    }
    g.set()
 }
 course(1.993,.114,1.786,1.019,1,sand)
 course(2.107,.103,1.944,1.2)
 course(2.21,.066,2.091,1.341,1,warm)
 course(2.276,.204,2.522,1.78)
 course(2.48,.061,2.646,1.881,1,shadow)
 course(2.541,.089,2.786,2.038)
 course(2.63,.149,2.96,2.21,1,warm)
 course(2.779,.051,1.46,.704)
 course(2.83,.221,1.199,.493,1,0x574737)
 for(const s of [-1,1])
    g.box(.536*s,2.941,0,.339,.223,.662,sand,Tex.Granite,.24,.16)
 course(3.051,.069,1.456,.718,1,ivory)
},26)


// A projecting bracket and a hexagonal lamp. Angled stays, openwork in
// the crown and small hooks around the base stand free of the glazing.
export const wallLight=carving('석조전 현관 벽부등',(g,fine)=>{
 const patina=0x534c3d,bright=0x766955
 g.box(0,.007,.043,.163,.276,.098,patina,Tex.Bronze)
 g.box(0,.063,.244,.091,.061,.399,patina,Tex.Bronze)
 g.lathe(0,.063,.437,[[0,-.094],[.048,-.055],[.036,.032],[.068,.065],[.026,.134]],10,bright,Tex.Bronze)
 g.lathe(0,0,.437,[[.153,.183],[.169,.221],[.162,.265],[.203,.65],[.217,.712],[.232,.739],[.217,.772],[.042,.872],[.028,.941],[0,.976]],6,patina,Tex.Bronze)
 if(!fine)return
 for(const s of [-1,1])chase(g,t=>[s*.022,-.085+.143*t+.037*t*t,.078+.364*t],.031,9,bright,6)
 for(let i=0;i<6;i++){
    const a=i*PI/3
    g.set(0,0,.437,a+PI/6)
    g.quad([-.066,.239,.152],[.066,.239,.152],[.089,.654,.184],[-.089,.654,.184],0xada995,Tex.Pane,.62,.225,.94,.872,.145,.25)
    for(const s of [-1,1]){
       chase(g,t=>[s*(.076+.027*t),.211+.486*t,.144+.041*t],.011,4,bright,4)
       chase(g,t=>[s*(.056+.034*cos(t*PI*2)*t),.788+.033*sin(t*PI*2)*t,.212-.062*t],
          .011,12,bright,4)
       chase(g,t=>[s*(.021*t+.034*sin(t*PI*2)),.105+.099*t,.047+.097*t],
          .018,9,patina,4)
    }
    chase(g,t=>[0,.742+.167*t,.205-.154*t],.012,5,bright,4)
 }
},13)

// The iron fanlight and twelve circles across the transom are repeated
// across the projecting entrance wings, never on the plate-glass doors.
export const sunburst=carving('석조전 장문의 철제 장식창',(g,fine)=>{
 const dark=0x242326,gold=0x92836b
 const arch=(t:number,z:number):V3=>[.784*cos(PI*t),.203+.544*sin(PI*t),z]
 chase(g,t=>arch(t,.019),.035,fine?26:12,dark,5,0,Tex.Iron)
 g.box(0,.183,0,1.605,.046,.068,dark,Tex.Iron)
 g.box(0,.021,0,1.635,.042,.076,dark,Tex.Iron)
 for(let i=1;i<=9;i++){
    const [u,v]=arch(i/10,.019)
    chase(g,t=>[t*u,.204+t*(v-.203),.019],.017,1,dark,4,0,Tex.Iron)
 }
 if(!fine)return
 for(let j=0;j<12;j++){
    const u=(j-5.5)*.13
    chase(g,t=>[u+.062*cos(2*PI*t),.101+.066*sin(2*PI*t),.021],.01,10,dark,4,0,Tex.Iron)
 }
 for(let i=0;i<10;i++){
    chase(g,t=>{
       const [x,y]=arch((t+i)/10,.028)
       return [x*(1-.073*sin(PI*t)),y-.051*sin(PI*t),.032]
    },.01,5,gold,3,0)
 }
 for(const k of [-1,1]){
    for(let i=0;i<4;i++){
       const r=.14-.023*i,u=.637+i*.024,v=.608+.021*i
       chase(g,t=>[k*(u+r*cos(PI*(3.42*t-.33))*(1-.957*t)),v+r*sin(PI*(3.42*t-.33))*(1-.9*t),.027+.006*i],
          i?.009:.022,23,i?gold:dark,4,.47)
    }
 }
 for(const r of [.114,.063])
    chase(g,t=>[r*cos(t*PI),.204+r*sin(t*PI),.051],r>.1?.023:.013,13,gold,4,0)
},12)


// The low photograph shows detached square stands flanking the lawn
// steps. There is no evidence for statues on them in this view.
export const gardenDie=carving('석조전 뜰의 사각 석대',(g,fine)=>{
 const tiers=fine?[[-.212,.146,.853],[.146,.216,.772],[.216,.255,.644],[.255,.314,.608],[.314,.818,.526],
    [.818,.859,.592],[.859,.899,.677],[.899,.936,.766],[.936,1.022,.861]]:
    [[-.218,.263,.826],[.263,.862,.571],[.862,1.022,.849]]
 for(const [l,h,w] of tiers)g.box(0,(l+h)*.5,0,w,h-l,w,w>.75?buff:warm,Tex.Granite,.485,h-l,.804,1)
 if(!fine)return
 for(let j=0;j<4;j++){
    g.set(0,0,0,j*PI/2)
    g.box(0,.551,.262,.411,.382,.018,0xa29888,Tex.Granite,.233,.263)
    g.box(0,.551,.275,.364,.338,.017,warm,Tex.Granite,.234,.271)
 }
},15)

