import type {V3} from '../../plan'
import type {Surface} from '../surface'
import {Stone} from '../sculpt'
import {frame,profile,ridge,curl,carving,finishBlock,type Local} from './chisel'

const {PI,min,max,abs,sin,cos,hypot}=Math
type Rank='gate'|'upper'|'lower'|'outer'|'cheek'
const size={
  // Length, width, height from the bottom of the paw plinth, in metres.
  // Only the length and width of the gate are from NRICH, the back of
  // the stone is much higher than its 640 mm front.
  gate:[1.65,.37,1.021],
  upper:[1.331,.391,.807],
  lower:[1.655,.408,1.109],
  outer:[.748,.421,.754],
  cheek:[.472,.398,.6]
}

// Low broad heads with split nostrils, a single run of teeth, prominent
// eyes and the pair of swirls over the forehead. The paws project less
// than the lower jaw. Junghwamun 6579–80 and detail sheets 66/67,154/155.
function face(s:Stone,h:Local,rank:Rank,fine:boolean){
 const {oval,pen}=h,gate=rank==='gate',small=rank==='cheek'
 // The muzzle is tilted up on both of the hall stairways.
 oval(0,.387,.214,.192,.187,.207,.04,0,-.133)
 oval(0,gate?.496:.488,.239,.174,.11,.126,.025)
 oval(0,.416,.284,.169,.112,.118,.024)
 oval(0,.317,.311,.17,.129,.162,.034,0,-.284)
 oval(0,.36,.343,.182,.077,.143,.033,0,-.135)
 oval(0,.444,.338,.116,.086,.089,.017)
 oval(0,.344,.467,.17,.022,.045,-.004,0,-.03)
 oval(0,.344,.403,.138,.024,.031,.008)
 // The end of the jaw is a shallow arc, nearly as wide as the stone.
 for(const a of [-1,1]){
    oval(a*.051,.414,.437,.06,.045,.052,.022)
    oval(a*.039,.408,.486,.012,.011,.021,-.002,a*.22,-.28)
    const y=gate?.481:.462
    oval(.089*a,y,.415,.05,gate?.049:.038,.068,-.005)
    oval(.088*a,y,.361,.042,gate?.044:.033,.034,.007)
    pen(.011,[a*.01,y+.004,.382,.017],[a*.045,y+.048,.36,.023],
       [a*.105,y+.056,.334,.026],[a*.144,y+.041,.298,.02],[a*.157,y+.058,.229,.008])
    pen(.01,[0,.379,.486,.016],[a*.047,.373,.478,.016],[a*.113,.37,.445,.015],
       [a*.157,.379,.388,.015],[a*.17,.381,.346,.014])
    pen(.012,[0,.319,.474,.007],[a*.078,.314,.46,.012],[a*.141,.32,.401,.014])
    pen(.018,[a*.123,.367,.423,.016],[a*.166,.389,.345,.023],[a*.187,.424,.278,.026],
       [a*.183,.484,.232,.018],[a*.174,.494,.182,.01])
    // A second raised cheek swirls back down onto the neck.
    pen(.009,[a*.124,.341,.43,.013],[a*.162,.305,.344,.016],[a*.175,.328,.283,.013])
    if(fine)for(let i=0;i<7;i++){
       const x=.0108+i*.0217,z=.473-2.32*x*x
       oval(x*a,.344,z,.011,.022,.021,.002,a*x*3.8)
    }
    else oval(.066*a,.342,.438,.086,.018,.042,.003,.423*a)
    if(fine)oval(a*.088,y,.394,.014,.01,.006,.003)
    if(!small){
       oval(a*.067,.565,.24,.071,.036,.088,.011)
       oval(a*.067,.594,.246,.057,.015,.053,.007)
    }
 }
 if(fine)for(let j=-6;j<=6;j++){
    const x=j*.0217,z=.493-2.32*x*x
    pen(-.002,[x,.328,z,.0042],[x,.342,z-.004,.005],[x,.363,z,.005])
 }
}

function paws(s:Stone,h:Local,rank:Rank,fine:boolean){
 const {pt,oval,pen,inverse}=h
 const z=rank==='gate'?.354:rank==='upper'?.37:.33
 const pad=rank==='upper'?.102:rank==='lower'?.1:.082
 // Square plinth under the forefeet, flush with the adjoining tread.
 s.tool(pt(-.231,-.029,-.167),pt(.231,.239,.468),.005,(u,v,w)=>{
   const [x,y,t]=inverse([u,v,w])
   return max(abs(x)-.187,-.023-y,y-pad,-.14-t,t-z)
 })
 for(const k of [-1,1]){
    oval(.101*k,.159,.146,.087,.098,.207,.021)
    oval(.09*k,.234,.205,.069,.051,.058,.012)
    for(let i=0;i<4;i++){
       const x=k*(.037+i*.04),u=z-.051-.004*(i-1.5)**2
       pen(.006,[x,pad+.012,u+.028,.022],[x,pad+.052,u+.024,.025],
         [x,pad+.078,u+.002,.025],[x,pad+.103,u-.079,.027])
       if(fine)pen(.004,[x,pad+.033,u+.044,.009],[x,pad+.052,u+.038,.013],[x,pad+.079,u+.016,.015])
       if(i<3&&fine)pen(-.002,[x+.02*k,pad+.013,u+.048,.008],
          [x+.02*k,pad+.073,u+.038,.009],[x+.02*k,pad+.113,u-.017,.008])
    }
 }
}

function anatomy(g:Surface,s:Stone,h:Local,rank:Rank){
 const {side,front,top}=h
 if(rank!=='cheek'){
    // Shallow turned ring on the underside of the chin.
    ridge(g,s,t=>{
       const [u,v]=curl(t,.216,1.64)
       const axis:V3=[0,-.585,.811]
       return s.surface(h.pt(.07*u,.247+.044*v,.474+.032*v),axis,.196)
    },.009,36,.99,.53)
 }
 for(const k of [-1,1]){
    if(rank!=='cheek')ridge(g,s,t=>{
       const [u,v]=curl(t,1.997*k,k*1.36)
       return top(k*.069+.045*u,.252+.063*v,.708,.332)
    },.009,28,.988,.122)
    const y=rank==='gate'?.481:.462
    ridge(g,s,t=>front(k*(.087+.034*cos(2*PI*t)),y+.029*sin(t*2*PI),.444,.147),.0053,21,.77,.11)
    ridge(g,s,t=>{
       const [u,v]=curl(t,-.98,1.18)
       return side(k,.33+.056*u,.247+.069*v,.236,.183)
    },.01,26,.944,.318)
    ridge(g,s,t=>side(k,.332+.124*t,.379-.173*t+.02*sin(PI*t),.227,.143),.0087,16,.921,.552)
    ridge(g,s,t=>{
       const a=t*3.98-.316
       return side(k,.429+.022*sin(a),.26+.042*cos(a),.238,.153)
    },.006,13,.821,.108)
    for(let j=0;j<4;j++){
       ridge(g,s,t=>side(k,.233+t*.311,.126-j*.026+.015*sin(PI*(1.65*t+j*.02)),.227,.149),
         .0086,17,.87,.076)
    }
 }
}

// Measured lateral profiles end at a return over the upper landing.
// The underside is sunk into the treads. The little transverse stone
// beneath each paw keeps its full unscaled tread width.
function torso(s:Stone,rank:Rank,d:number,w:number,H:number){
 const small=rank==='outer'||rank==='cheek',upper=rank==='upper',u=w*.5
 const z0=d-.495
 const section=profile(small?[
    [-.056,u,H,H-.063],[.052,u,H,H-.086],[d*.424,u,.521,.315],[d*.651,u*.81,.198,.114]
 ]:[
    [0,.105,H-.203,H-.22],[.024,u*.793,H-.138,H-.218],
    [d*.087,u*.974,H-.03,H-.205],[d*.169,u,H,H-.187],[d*.24,u,H-.024,H-.222],
    [d*.461,u*.976,H-(upper?.131:.161),H-(upper?.317:.342)],
    [z0+.018,u*.966,rank==='gate'?.63:.573,.385],[z0+.154,u*.937,.53,.265],
    [z0+.316,u*.743,.209,.054]
 ])
 let v=NaN,r=0,t=0,k=0,y0=0
 const length=small?d*.777:z0+.318
 s.tool([-.243,-.043,-.02],[.243,H+.013,length],.006,(x,y,z)=>{
    if(z!==v){
       v=z;[r,t,k]=section(z)
       y0=small?-.02:max(-.033,H-.334-z*(upper?.642:.676))
    }
    const a=x/r,b=max(0,y-k)/max(.004,t-k)
    return max((Math.sqrt(a*a+b*b)-1)*min(r,t-k),-z,z-length,y0-y)
 })
 const f=frame(s)
 if(!small)for(const a of [-1,1]){
    // Forked tufts divide the rows of scales along both flanks.
    for(const [q,dir] of [[.224,1],[.612,-1]]){
       const z=d*q,[r,y]=section(z)
       f.pen(.009,[a*r*.812,y-.096,z,.016],[a*r*.966,y-.152,z-.013,.025],
          [a*r,y-.229,z-.106*dir,.024],[a*r,y-.318,z-.091*dir,.018])
       f.pen(.006,[a*r,y-.244,z-.106*dir,.017],[a*r,y-.205,z-.204*dir,.013],
          [a*r*.949,y-.188,z-.226*dir,.006])
    }
 }
 return section
}

function skin(g:Surface,s:Stone,d:number,section:ReturnType<typeof profile>){
 const n=Math.round((d-.551)/.047),dz=(d-.547)/n
 // Interleaved scales made by pushing a curved tool into the actual
 // stone surface along its changing cross-section.
 for(let j=0;j<n;j++){
    const z=.104+dz*j
    for(let k=-6;k<=6;k++){
       const a=(k+.5*(j%2))*.348
       if(abs(a)>2.136||j===0&&abs(a)>1.387)continue
       ridge(g,s,t=>{
         const A=a+(t-.5)*.361,U=max(-PI/2,min(PI/2,A)),u=sin(U),v=cos(U)
         const Z=z-dz*sin(t*PI)**.687+.023*(1-v)
         const [w,y,h]=section(Z)
         const normal:V3=[u,v,0]
         return s.surface([(w+.048)*u,h+(y-h+.048)*v-.184*abs(U-A),Z],normal,.108)
       },.0076,7,.91,.061)
    }
    const [,y]=section(z)
    ridge(g,s,t=>s.surface([.052*(t-.5),y+.103,z+.009*sin(PI*t)],[0,1,0],.182),.0112,7,.926,.14)
 }
 // Parallel grooves turn back into paired spirals at the tail.
 const h=frame(s)
 for(let j=-3;j<=3;j++)ridge(g,s,t=>h.top(j*.037,.038+.127*t,1.258,.61),.008,9,.79,.19)
 for(const a of [-1,1]){
    for(const [frac,k] of [[.237,1],[.617,-1]]){
       const z=d*frac
       const [,y]=section(z)
       const side=(v:number,u:number)=>s.surface([.26*a,y-v,z+k*u],[a,0,0],.163)
       ridge(g,s,t=>side(.334-.277*t,-.073+.122*sin(4.14*t+.271)),.021,24,.991,.79)
       ridge(g,s,t=>side(.214-.083*t,.015-.187*t),.019,13,.96,.766)
    }
    ridge(g,s,t=>{
       const [x,z]=curl(t,1.6,1.01)
       return h.top(a*(.069+.052*x),.157+.073*z,1.253,.644)
    },.011,21,.894,.229)
 }
}

function beast(rank:Rank,title:string){
 return carving('중화'+title,(g,fine)=>{
    const [d,w,H]=size[rank]
    const simple=rank==='outer'||rank==='cheek'
    const s=new Stone([-.278,-.072,-.221],[.556,H+.204,d+.343],fine?.00735:.029)
    if(fine)s.reduction=(_x,y,z)=>z<d-.453||y<.076?3:z>d-.196||y>.387&&z>d-.36?1:2
    const section=torso(s,rank,d,w,H)
    const z=d-.494
    // The gate animal looks ahead. The four hall variants raise the
    // muzzle without lifting the feet from their horizontal plinths.
    const a=rank==='gate'?0:rank==='outer'?-.298:rank==='cheek'?-.551:-.468
    const h=frame(s,[0,.353*(1-cos(a))+.211*sin(a),z+.211*(1-cos(a))-.353*sin(a)],0,a)
    face(s,h,rank,fine)
    paws(s,frame(s,[0,0,z]),rank,fine)
    // On the outside blocks the snout is part of the head of the rail.
    if(simple)s.tool([-.268,-.09,-.25],[.268,H+.12,.05],-.003,(_,__,z)=>z)
    finishBlock(g,s,fine,()=>{
       if(!simple)skin(g,s,d,section)
       anatomy(g,s,h,rank)
    },([x,y,u])=>{
       if(a!==0&&u<z-.18)return .985
       const local=h.inverse([x,y,u])
       y=local[1]
       const t=local[2]
       if(t>.469&&abs(abs(x)-.038)<.012&&abs(y-.408)<.01)return .656
       if(t>.409&&y>.324&&y<.361)return t<.43?.815:.942
       if(t>.389&&hypot(abs(x)-.088,y-(rank==='gate'?.481:.462))<.015)return .675
       return .985
    })
 },12)
}

export const gateBeast=beast('gate','문 소맷돌 석수')
export const tallBeast=beast('lower','전 하월대 비늘 석수')
export const shortBeast=beast('upper','전 상월대 비늘 석수')
export const broadHead=beast('outer','전 바깥 소매 머리')
export const liftedHead=beast('cheek','전 굽은 소매 머리')
