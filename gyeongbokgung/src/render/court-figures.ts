import type {Brush} from './brush'
import {Stone,stampStone} from './sculpt'
import {paint as p,Tex} from './paint'

export type Animal='청룡'|'백호'|'주작'|'현무'|'범'|'소'|'쥐'|'말'|'토끼'|'원숭이'|'양'|'뱀'|'닭'|'해치'|'소맷돌'|'쌍해치'|'와상'|'새끼'

// The small guardian figures are constrained by a single near-cubic
// block. A squat haunch, turned head, wings, crest or folded paws
// make the different silhouettes readable from a few steps away.
const models=new Map<Animal,ReturnType<Stone['mesh']>>()
const {sin,cos,abs}=Math
function sculpt(which:Animal){
 const curled=which==='뱀',bird=which==='주작'||which==='닭'
 const long=which==='소맷돌'||which==='쌍해치'
 const t=new Stone([-.76,-.22,long?-1.5:-.86],[1.52,1.789,long?3:1.768],long?.081:.092)
 const add=(x:number,y:number,z:number,a:number,b:number,c:number,angle=0,k=.041)=>
    t.volume([x,y,z],[a,b,c],k,0,angle)
 if(long){
    add(0,.227,-.156,.54,.325,.959,0,.145)
    add(0,.584,.249,.454,.399,.637,-.35,.143)
    add(0,.639,.65,.515,.367,.326,0,.112)
    add(0,.679,.962,.359,.154,.283,-.19)
    add(0,.492,.958,.34,.117,.228,-.167)
    add(0,.813,1.11,.205,.102,.117)
    add(0,.61,1.166,.304,.036,.222,-.194,-.031)
    for(const s of [-1,1]){
       add(s*.296,.148,.604,.224,.178,.521)
       for(let j=-1;j<=1;j++)add(s*.297+.121*j,.145,1.014,.073,.139,.126)
       add(s*.309,.813,.858,.182,.083,.147,.129)
       add(s*.37,.826,.542,.133,.127,.191,-.543)
       for(let j=0;j<4;j++)add(s*.405,.65-j*.11,.389-j*.118,.122,.131,.241,-.489)
       add(s*.202,.941,.426,.079,.065,.362,-.21)
    }
    add(0,.154,-.886,.258,.251,.387)
 }else if(which==='현무'){
    add(0,.336,-.026,.49,.274,.527)
    add(0,.253,-.013,.531,.124,.577)
    add(0,.65,.005,.306,.155,.258)
    add(0,.751,.181,.176,.195,.24)
    add(.17,.717,.311,.163,.109,.15)
    for(const s of [-1,1])for(const a of [-1,1])add(.29*s,.144,.319*a,.167,.18,.183)
 }else if(curled){
    for(let i=0;i<38;i++){
      const a=i*.329,r=.339-i*.0044
      add(r*cos(a),.139+i*.0129,r*sin(a),.18,.193,.186)
    }
    add(0,.722,0,.239,.217,.201,.233,.135)
    add(.033,.791,.201,.202,.112,.188)
 }else if(bird){
    add(0,.384,-.136,.319,.389,.355,-.344,.079)
    add(0,.531,.192,.214,.334,.214,-.127,.154)
    add(0,.864,.156,.196,.206,.223)
    add(0,.825,.346,.097,.08,.184,.24)
    add(0,.974,.053,.111,.144,.177,.31)
    if(which==='닭')add(0,.791,-.108,.118,.107,.174,-.147)
    for(const a of [-1,1]){
      add(a*.164,.144,.223,.132,.162,.143)
      for(let j=0;j<3;j++)add(a*(.236+j*.069),.367-j*.048,-.109,.146-j*.017,.251,.482,-.526+j*.152)
      add(a*.332,.101,-.176,.177,.118,.318)
    }
 }else{
    const hoof=which==='말'||which==='소'||which==='양'
    const rat=which==='쥐',rabbit=which==='토끼',dragon=which==='청룡',ape=which==='원숭이'
    const h=rat?.515:rabbit?.632:hoof?.654:.754
    add(0,.371,-.141,.396,.359,.37,0,.082)
    add(0,h-.185,.109,.321,hoof?.312:.334,.267,.21,.101)
    add(0,h,.229,hoof?.23:rat||rabbit?.219:.297,.241,.238,0,.066)
    add(0,h-(hoof?.147:.061),.404,hoof?.156:.186,.119,ape?.096:.163,hoof?.621:0)
    add(0,h-.186,.391,.153,.076,.124)
    if(ape)add(0,h+.038,.313,.221,.141,.173)
    if(dragon)add(0,h+.181,.35,.086,.133,.107,-.44)
    for(const s of [-1,1]){
      add(s*.279,.235,-.149,.177,.239,.319,-.15)
      add(s*.239,.255,.182,.124,.215,.137,-.388)
      add(s*.216,.109,.337,.144,.114,.151)
      if(rabbit)add(s*.119,.791,.092,.063,.29,.106,-.649)
      else add(s*.196,h+.163,.114,rat?.121:.077,.132,.083,-.375)
      if(which==='소'||which==='양'||dragon)add(s*.22,h+.181,.044,.066,.093,.188,.73)
      if(dragon||which==='해치')for(let j=0;j<4;j++)add(s*.324,h-.089-j*.101,.059-j*.062,.104,.119,.153)
    }
 }
 t.plane(0)
 return t.mesh(([x,y,z])=>{
    if(long){
      const cut=sin(y*48-z*10)+sin(z*27+y*15)
      if(abs(x)>.314&&z<.594)return .91+.055*cut
      if(y>.49&&y<.65&&z>1.037)return .69
    }else if((which==='백호'||which==='범')&&abs(x)>.189){
      if(sin(z*31+sin(y*15))>.49)return .848
    }else if(bird&&abs(x)>.243)return .93+.073*cos(40*y-22*z)
    else if(which==='현무'&&y<.634)return .931+.087*sin(x*25)*cos(z*21)
    return .979
 })
}

// Haechi follow the pitch of the two south flights. The head, forepaws
// and mane are in the same block as the backbone and tapering tail.
function recumbent(g:Brush){
 let model=models.get('와상')
 if(!model){
   const t=new Stone([-.27,-.12,-1.143],[.54,1.23,1.41],.032)
   for(let j=0;j<=8;j++){
      const u=j/8,y=.206+.604*u,z=-.057-.807*u
      t.volume([0,y,z],[.141-.03*u,.132-.018*u,.178-.074*u],.071)
      if(j>3)continue
      for(const a of [-1,1]){
         t.volume([a*.117,y+.023,z],[.051,.067,.065],.008)
         t.volume([a*.061,y+.115,z],[.036,.032,.083],.01,0,.57)
      }
   }
   t.volume([0,.821,-.843],[.149,.068,.127],.015)
   t.volume([0,.211,.002],[.163,.153,.145],.029)
   t.volume([0,.179,.135],[.106,.057,.083],.021)
   t.volume([0,.114,.122],[.105,.031,.069],.015)
   t.volume([0,.304,.027],[.035,.039,.118],.022,0,.467)
   for(const a of [-1,1]){
      t.volume([a*.098,.282,.084],[.062,.034,.047],.008)
      t.volume([a*.111,.097,.058],[.048,.063,.096],.016)
      t.volume([a*.112,.652,-.713],[.047,.106,.052],.017,.12,.72)
      t.volume([a*.087,.721,-.804],[.061,.082,.118],.03,0,.63)
   }
   model=t.mesh(([x,y,z])=>z>.149&&y<.148?.66:z>-.502?.968+.069*cos(z*49+y*67):
     .917+.094*sin(90*(y*.716+abs(x)*.273-z*.694)))
   models.set('와상',model)
 }
 stampStone(g,model,1,p.stone)
 for(const s of [-1,1]){
    g.ball(s*.081,.243,.144,.043,.041,.033,p.shadeStone)
    g.ball(s*.051,.203,.199,.027,.023,.03,p.granite)
 }
}
export function carve(g:Brush,which:Animal,y:number){
 if(which==='와상')return recumbent(g)
 let model=models.get(which)
 if(!model){model=sculpt(which);models.set(which,model)}
 const low=which==='소맷돌'||which==='쌍해치'
 const k=which==='소맷돌'?.47:which==='쌍해치'?.349:which==='새끼'?.19:.345
 stampStone(g,model,1,p.stone,y,k)
 if(which==='뱀'||which==='현무')return
 const h=low?.746:which==='소'||which==='양'||which==='말'?.671:which==='토끼'?.647:which==='쥐'?.53:which==='닭'||which==='주작'?.889:.788
 const a=low?.256:.153,r=low?.103:.08
 for(const s of [-1,1]){
    g.ball(a*s*k,h*k+y,(low?.954:.422)*k,r*k,r*.816*k,r*.684*k,0x796e60)
 }
}
