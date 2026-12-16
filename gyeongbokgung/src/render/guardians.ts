import {smoothstep,tau,type V2,type V3} from '../plan'
import {Brush} from './brush'
import {paint as p,Tex,tint} from './paint'
import {finish} from './pixels'
import {Stone,stampStone} from './sculpt'

const {sin,cos,abs,PI}=Math
const yaw=-1.236,cs=cos(yaw),sn=sin(yaw)
const slab=2.206,sand=0xd6c8b1
// West statue in local coordinates. Its body faces across the avenue and
// the head turns towards the visitor. The other haetae is mirrored.
const face=(x:number,y:number,z:number):V3=>[-.068+cs*x+sn*z,1.013+y,.885+cs*z-sn*x]
function* haetae(near:boolean){
 const s=new Stone([-1.014,-.185,-1.554],[1.97,1.79,3.032],near?.026:.083)
 s.volume([0,.668,-.139],[.455,.431,.886],.117)
 s.volume([0,.573,-.694],[.453,.505,.528],.148)
 s.volume([0,.833,.31],[.465,.415,.499],.127)
 s.volume([.068,.877,.573],[.303,.33,.383],.073)
 for(const i of [-1,1]){
    s.volume([i*.299,.465,-.721],[.315,.496,.506],.096,0,.141)
    s.volume([i*.337,.109,-.775],[.238,.181,.45],.065)
    s.volume([i*.307,.817,.281],[.291,.376,.309],.12)
    s.volume([i*.339,.47,.547],[.196,.494,.181],.084,0,-.53)
    s.volume([i*.342,.143,.737],[.24,.176,.309],.046)
    for(let k=-1;k<=1;k++){
       s.volume([i*.338+k*.143,.098,.931-.032*abs(k)],[.092,.152,.156],.017)
       s.volume([i*(.368+k*.104),.109,-.398-.023*abs(k)],[.087,.142,.135],.031)
    }
    // Each pad is separated by an incised line.
    if(near)for(let k of [-1,1])s.volume([i*.338+.071*k,.178,1.009],[.024,.142,.144],-.009)
 }
 yield
 // Fan of overlapping curls over the rump and back.
 for(let j=0;j<10;j++){
   const a=j*.188
   s.volume([0,.452+.671*sin(a),-.654-.649*cos(a)],[.111,.136,.128],.016)
 }
 for(let j=0;j<8;j++){
   const t=j/7
   s.volume([0,1.097+.151*t,-.584+t*1.124],[.125,.093,.112],.023)
 }
 const f=(x:number,y:number,z:number,u:number,v:number,w:number,k=.041)=>s.volume(face(x,y,z),[u,v,w],k,yaw)
 f(0,.036,-.019,.41,.381,.375,.107)
 f(0,-.14,.181,.325,.208,.246,.055)
 f(0,-.013,.296,.122,.234,.162,.067)
 for(const i of [-1,1]){
    // Pendant ears and the low locks of the mane.
    f(i*.385,.028,.056,.09,.231,.168,.047)
    f(i*.382,.021,.188,.055,.154,.079,-.013)
    f(i*.38,.001,.133,.044,.116,.057,.02)
    for(let j=0;j<4;j++)f(i*(.282-.021*j),-.174+j*.094,-.135,.14,.121,.105,.026)
    f(i*.245,-.075,.24,.137,.175,.128,.044)
    f(i*.255,-.177,.206,.077,.086,.128,.03)
    // Continuous curling eyebrows, sunken lids and protruding stone eyes.
    f(i*.158,.191,.303,.166,.1,.115,.047)
    f(i*.176,.095,.376,.123,.091,.117,-.012)
    f(i*.171,.081,.342,.101,.069,.082,.017)
    // Nose and upper lip.
    f(i*.095,-.051,.416,.103,.114,.112,.024)
    f(i*.111,-.181,.349,.139,.059,.094,.023)
    f(i*.082,-.114,.495,.044,.043,.045,-.009)
 }
 f(0,-.052,.438,.097,.117,.125)
 f(0,-.289,.284,.168,.109,.143)
 f(0,-.255,.383,.143,.049,.052)
 f(0,-.244,.442,.149,.037,.079,-.006)
 s.plane(.001)
 const curls:ReturnType<Stone['relief']>[]=[]
 if(near)for(const i of [-1,1]){
    yield
    const side=(n:number,r:number,loop:(t:number)=>V2,H=.871,taper=.218)=>{
       curls.push(s.relief(Math.ceil(n*.812),t=>{
          const [y,z]=loop(t)
          return s.surface([i*.893,y,z],[i,0,0],.865)
       },r,H,taper))
    }
    const front=(n:number,r:number,loop:(t:number)=>V2,H=.867,taper=.226)=>{
       curls.push(s.relief(Math.ceil(n*.862),t=>{
          const [x,y]=loop(t)
          return s.surface(face(i*x,y,.667),[sn,0,cs],.645)
       },r,H,taper))
    }
    const spiral=(t:number,R:number,a=0,turn=1.731):V2=>{
       const r=R*(1-.924*t),u=t*tau*turn+a
       return [r*sin(u),r*cos(u)]
    }
    // Combed swirls along the back and the scalloped tail.
    for(let k=0;k<6;k++)side(35,.023,t=>{
       const [a,b]=spiral(t,.089,.38)
       return [1.028+k*.036+a,-.721+k*.197+b]
    })
    for(let k=0;k<4;k++)side(32,.014,t=>{
       const a=.206+1.41*t,r=.685-k*.039
       return [.456+r*sin(a),-.657-r*cos(a)]
    })
    for(let k=0;k<5;k++)side(32,.015,t=>[.956-.033*k+.148*t-.027*sin(3.42*t),-.975+.809*t])
    // A lock behind each ear, curling round the back of the neck.
    for(let j=0;j<4;j++)side(22,.021,t=>[1.096-.043*j-.153*t+.072*sin(3.371*t),.36+.248*t-.025*j])
    for(let j=0;j<3;j++){
       const y=.935+.104*j,z=.537-.061*j
       side(31,.023,t=>{
          const [a,b]=spiral(t,.073,-1.651,1.58)
          return [y+a,z+b]
       })
    }
    // Layered mane facing away from the visitor, behind the bent head.
    if(i>0)for(let j=0;j<5;j++){
       const y=1.221-j*.113,z=.719+.082*sin(PI*j/5)
       side(34,.021,t=>{
          const [a,b]=spiral(t,.076,.557,1.638)
          return [y+a,z+b]
       },.833)
       for(let k=0;k<3;k++)side(21,.017,t=>[y+.079-.036*k+.044*sin(3.426*t)-.089*t,z+.034+.286*t],.897,.427)
    }
    // Hooked band and flame tips surrounding the haunches.
    side(51,.059,t=>[.471+.332*sin(3.457*t-.59),-.769+.371*cos(3.457*t-.59)],.741,.632)
    for(let j=0;j<3;j++){
       const center=.376+j*.137
       side(22,.043,t=>[center-.042*t+.037*sin(5.74*t),-.649-.345*t+.027*j],.86,.845)
       side(24,.018,t=>{
          const [a,b]=spiral(t,.05,.715,1.21)
          return [center+a,-.65+b]
       })
    }
    // Larger swept lock at the shoulder, smaller ones at the inner leg.
    for(let j=0;j<4;j++)side(28,.018,t=>[.736+.15*t+.083*sin(2.867*t)+j*.034,.198-.372*t+.03*j],.92,.654)
    for(const [y,z,R,r] of [[.751,.211,.159,.034],[.861,.352,.094,.021],[.654,.375,.084,.02]]){
       side(37,r,t=>{
          const [a,b]=spiral(t,R,2.539,1.899)
          return [y+a,z+b]
       })
    }
    for(let j=0;j<6;j++){
       const y=.666-.077*j,z=.324+.041*j
       side(25,.016,t=>{
          const [a,b]=spiral(t,.058,2.087,1.327)
          return [y+a,z+b]
       })
       side(16,.019,t=>[y+.024-.048*t+.017*sin(5.423*t),z+.032+.096*t],.758,.704)
    }
    // Arabesques over the eyes and lower face, following the turned head.
    for(const [x,y,R] of [[.059,.19,.058],[.162,.221,.052],[.269,.233,.043]]){
       front(36,.0147,t=>{
          const [a,b]=spiral(t,R,PI*.59,1.79)
          return [x+b,y+a]
       })
    }
    for(const j of [-1,1])front(19,j===1?.015:.01,t=>[.081+.184*t,.067+.019*t+j*.059*sin(PI*t)])
    for(let j=0;j<3;j++)front(27,.011,t=>{
       const [a,b]=spiral(t,.041,1.253,1.261)
       return [.252+j*.035+b,.014-j*.029+a]
    })
    front(23,.015,t=>[.201+.11*t,-.017+.021*sin(PI*t)-.03*t])
    front(29,.025,t=>[.002+.327*t,-.189-.034*sin(PI*t)+.111*t*t])
    front(16,.013,t=>[.001+.144*t,-.285-.009*sin(PI*t)])
    for(let j=0;j<2;j++)front(11,.009,t=>[.03+j*.027+.028*t,-.314-.04*t])
 }
 yield
 const stone=yield* s.planes(near?(q,n)=>{
    const [x,y,z]=q
    // Shallow overlapping scale rows with a dark line around the rim.
    const step=.117,off=Math.floor(y/step+.5)%2*.5,u=z/step+off,v=y/step
    const d=Math.hypot(u-Math.round(u),(v-Math.round(v))*.941)
    const area=smoothstep(.244,.688,abs(n[0]))*smoothstep(.219,.317,y)
       *smoothstep(.683,.482,z)*smoothstep(1.126,.894,y)*smoothstep(-1.323,-1.156,z)
    const rise=area*.013*(1-smoothstep(.297,.48,d))
    for(let i=0;i<3;i++)q[i]+=rise*n[i]
    const mouth=cs*(z-.885)+sn*(x+.068)
    if(mouth>.312&&abs(y-.772)<.039)return .692
    return 1-.239*(1-smoothstep(.016,.094,abs(d-.417)))*area
 }:undefined,near)
 return {stone,curls}
}
function pedestal(g:Brush,lod:boolean){
 // Laid blocks, chamfered cap and the much narrower floral neck of the plinth.
 const profile=[
   [2.24,3.21,0],[2.24,3.21,.167],[2.12,3.08,.233],
   [1.746,2.742,.238],[1.746,2.742,1.084],[1.858,2.866,1.098],
   [1.892,2.897,1.216],[1.71,2.706,1.466],[1.594,2.591,1.487],
   [1.594,2.591,1.836],[1.77,2.766,1.861],[1.979,2.966,1.957],
   [2.015,3.021,2.121],[1.921,2.932,slab]]
 const block=(q:number[])=>{
   const [w,d,y]=q,a=w/2,b=d/2,c=.041
   return [[-a+c,y,b],[a-c,y,b],[a,y,b-c],[a,y,-b+c],[a-c,y,-b],[-a+c,y,-b],[-a,y,-b+c],[-a,y,b-c]] as V3[]
 }
 let bottom=block(profile[0])
 for(let j=1;j<profile.length;j++){
    const top=block(profile[j]),stone=j===4,orn=j===9
    for(let i=0;i<8;i++){
       const k=(i+1)%8,l=i%2!==0?.061:profile[j][i%4?1:0]
       g.quad(bottom[i],bottom[k],top[k],top[i],orn?0xc4b39a:sand,stone?Tex.Blocks:orn?Tex.Carving:Tex.Granite,
           l/(stone?2.36:orn?.652:1.65),stone?.639:1,j===1?.713:orn?.84:.927,j===8?.63:1)
    }
    bottom=top
 }
 for(let i=0;i<8;i++)g.tri([0,slab,0],bottom[i],bottom[(i+1)%8],sand,Tex.Granite)
 if(lod)for(const y of [1.483,1.536,1.788,1.832])g.pin(0,y,0,1.663,.049,2.645,p.slab,Tex.Granite)
}
export function guardian(g:Brush,detail:boolean){
 finish(carveGuardian(g,detail))
}
export function* carveGuardian(g:Brush,detail:boolean){
 const {stone,curls}=yield* haetae(detail)
 yield
 pedestal(g,detail)
 stampStone(g,stone,1,sand,slab)
 if(!detail)return
 g.set(0,slab,0)
 for(const curl of curls)stampStone(g,curl,1,tint(sand,1.027))
 // Individual teeth sit in the hollow between the two lips.
 for(const i of [-1,1]){
    for(let j=0;j<3;j++){
       const a=i*(.018+.036*j),b=-.243+.003*j,c=.407-.004*j*j
       g.pin(...face(a,b,c),.033,.073-.003*j,.044,0xd3c3a9,Tex.Granite,1,1,yaw+.117*i*j)
    }
 }
}
