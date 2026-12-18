import type {V3} from '../../plan'
import type {gardenStones} from '../../sections'
import type {Brush} from '../brush'
import {paint,Tex} from '../palette'
import {Stone} from '../sculpt'
import {unit,type Surface} from '../surface'
import {carving,finishBlock,profile,sweep} from './chisel'
import {fluting,squareTurn} from './stone-bands'
import {chase} from './bronze'

const {PI,sin,cos,abs,max,min,hypot}=Math
type GardenItem=typeof gardenStones[number]
const stone=0xc6baa8,chip=0xebe1ca
type Model=ReturnType<typeof carving>
const use=(piece:Model,fine:boolean)=>fine?piece.near:piece.far

// The panels are displaced in world space. A small offset lets the
// carved foreground grow out from a continuous base. Lettering on the
// sloping trough is part of its front face and can sink into the stone.
const flower=carving('석함 모란',(g,fine)=>grid(g,256,212,fine?39:2,fine?36:2),7)
const word=carving('석함 음각',(g,fine)=>grid(g,256,98,fine?45:2,fine?16:2),6)
const field=carving('석대 안상과 꽃',(g,fine)=>grid(g,256,96,fine?26:2,fine?16:1),6)

export function grid(g:Surface,w:number,h:number,nx:number,ny:number){
   for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      const u=i/nx,v=j/ny
      const k=g.vertex([u-.5,v-.5,0],[0,0,1],0xffffff,Tex.GardenStone,
         (4+u*(w-8))/512,(4+v*(h-8))/512)
      if(i&&j)g.face(k-nx-2,k-nx-1,k,k-1)
   }
}

// Drawings 300–301. 660 mm outside, 453 opening, 313 at bottom.
// Leave the centre of the front unstamped here for the incised name.
const trough=carving('방형 석지',(g,fine)=>{
   for(let side=0;side<4;side++){
      g.set(0,0,0,side*PI/2)
      const rows=[[.004,.239],[.1,.24],[.128,.278],[.151,.285],[.516,.33],
         [.525,.321],[.525,.234],[.52,.2265],[.255,.1565]]
      const band=(i:number,l=-1,r=1)=>{
         const [y,a]=rows[i-1],[h,b]=rows[i]
         g.quad([l*a,y,a],[r*a,y,a],[r*b,h,b],[l*b,h,b],0xffffff,Tex.Granite,.339,.27,i===1?.74:.949,1)
      }
      for(let j=1;j<rows.length;j++){
         if(!side&&j===4){
            const a=.285,b=.33
            for(const s of [-1,1])g.quad([s*.268,.151,a],[s*a,.151,a],
               [s*b,.516,b],[s*.268,.516,b],0xffffff,Tex.Granite,.03,.16)
         }else band(j)
      }
   }
   g.set()
   g.floor(0,.255,0,.313,.313,paint.shadeStone,Tex.Granite)
   g.floor(0,.441,0,.413,.413,0x495145,Tex.Basin)
   if(fine)squareTurn(g,[[.226,.521],[.231,.526],[.235,.521]],.009,false)
},11)
const pillar=carving('석지 지주',(g,fine)=>{
   squareTurn(g,fine?[[.25,0],[.255,.044],[.255,.968],[.245,1]]:[[.255,0],[.255,1]],.009)
},8)
function namedPool(g:Brush,q:GardenItem,fine:boolean){
   const s=q.name==='함월지'?0:1,h=q.h-.525
   g.part(use(pillar,fine),0,0,0,1,h,1,stone)
   g.part(use(trough,fine),0,h-.002,0,1,1,1,0xd4c9b5)
   g.stamp(use(word,fine),[0,h+.3315,.3075],[.536,0,0],[0,.365,.045],[0,-.123,.997],
      0xd4c9b5,Tex.White,s*.5,202/512)
   g.part(use(flower,fine),0,.311,.256,.426,.386,1,stone,Tex.White,s*.5,300/512)
}

// The lotus on the water bowl and on the dial pedestal has two ranks
// of overlapping pointed petals and a rounded rib down each petal.
export function cup(g:Surface,y:number,h:number,a:number,b:number,n:number,fine:boolean,inner=false){
   const m=fine?8:4,k=fine?6:3
   for(let i=0;i<n;i++)for(let j=0;j<=m;j++){
      const t=j/m,w=.959-.94*max(0,(t-.51)/.49)**1.6
      const mid=PI*2*i/n,r=a+(b-a)*t+.016*sin(t*PI)
      for(let l=0;l<=k;l++){
         const u=l*2/k-1,c=mid+u*w*PI/n,d=Math.sign(h)
         const v=r+(.016*cos(1.62*u)-.003)*(1-t**5)
         const id=g.vertex([v*sin(c),y+t*h,v*cos(c)],
            unit([sin(c+u*.782),d*((a-b)/abs(h)+.448*(t-.5)),cos(c+u*.782)]),
            chip,Tex.Granite,(u+1)*.188,t*.255,.756+.26*cos(1.534*u))
         if(l&&j){
            if(h>0)g.face(id-k-2,id-k-1,id,id-1)
            else g.face(id-1,id,id-k-1,id-k-2)
         }
      }
   }
   g.lathe(0,0,0,[[a-.008,y],[a+(b-a)*.393+.006,y+h*.396],[b-.002,y+h]],fine?n*4:n*2,chip,Tex.Granite)
   if(inner&&fine)for(let j=0;j<n;j++){
      const u=(j+.5)*2*PI/n
      chase(g,t=>{
         const r=a+(b-a)*t+.016*sin(t*PI),z=u+sin(t*PI)*.036
         return [r*sin(z),y+h*t,r*cos(z)]
      },.0041,6,chip,4,.05,Tex.Granite)
   }
}
const lotusBowl=carving('연화형 수조',(g,fine)=>{
   const n=fine?48:20
   squareTurn(g,[[.258,.001],[.278,.022],[.278,.111],[.241,.14]],.016)
   if(fine)for(let j=0;j<4;j++){
      g.set(0,.057,.0,j*PI/2)
      for(let i=0;i<=32;i++){
         const x=i*.015-.24,y=.022*cos(8*PI*i/32)
         const a=g.vertex([x,y,.281],[0,0,1],0xd9d1ca,Tex.Granite,x,y)
         g.vertex([x,y+.018,.293],[0,0,1],0xffffff,Tex.Granite,x,y+.016)
         g.vertex([x,y+.03,.276],[0,.7,.7],0xffffff,Tex.Granite,x,y+.03)
         if(i)for(let k=0;k<2;k++)g.face(a+k-3,a+k,a+k+1,a+k-2)
      }
   }
   g.set()
   cup(g,.335,-.192,.143,.235,16,fine,true)
   g.set(0,0,0,PI/16)
   cup(g,.226,-.081,.213,.244,16,fine,true)
   g.set()
   g.lathe(0,0,0,[[.14,.33],[.16,.338],[.16,.361],[.136,.366]],n,chip,Tex.Granite)
   if(fine)for(let i=0;i<27;i++){
      const a=PI*2*i/27
      g.lathe(.16*sin(a),.352,.16*cos(a),[[.008,-.018],[.021,0],[.012,.021]],8,chip,Tex.Granite)
   }
   cup(g,.43,.267,.191,.249,10,fine)
   g.set(0,0,0,PI/10)
   cup(g,.365,.198,.145,.238,10,fine)
   g.set()
   g.lathe(0,0,0,[[.229,.619],[.249,.689],[.243,.705],[.208,.705],[.193,.679],[.175,.602],
      [.152,.555],[.087,.516],[.001,.505]],n,chip,Tex.Granite)
   g.lathe(0,.615,0,[[.181,0],[.178,-.002],[0,-.002]],n,0x414946,Tex.Basin)
},9)
const toad=carving('연화형 수조 두꺼비',(g,fine)=>{
   const s=new Stone([-.56,-.286,-.67],[1.12,.981,1.38],fine?.034:.082)
   s.volume([0,.174,-.07],[.249,.214,.372],.047)
   s.volume([0,.232,.248],[.296,.163,.245],.063)
   s.volume([0,.293,.457],[.312,.032,.114],-.013)
   for(const j of [-1,1]){
      s.volume([j*.168,.384,.301],[.077,.073,.081],.027)
      s.volume([j*.174,.398,.36],[.036,.034,.035],.014)
      s.volume([j*.247,.174,-.275],[.146,.194,.199],.079,j*.391)
      sweep(s,.043,[.211*j,.205,.108,.081],[.345*j,.09,.233,.076],[.368*j,.05,.369,.048])
      sweep(s,.037,[.325*j,.118,-.171,.077],[.401*j,.051,-.398,.059],[.28*j,.063,-.526,.058])
      for(let l=-1;l<2;l++)s.stroke([.359*j,.041,.36],[(.373+l*.044)*j,.014,.448],.042,.024)
   }
   finishBlock(g,s,fine)
},3.8)
function lotusPool(g:Brush,fine:boolean){
   g.part(use(lotusBowl,fine),0,0,0,1,1,.988,0xd2cabf)
   for(let k=0;k<4;k++){
      const a=.626+k*PI/2
      g.part(use(toad,fine),.172*sin(a),.646,.17*cos(a),.063,.058,.076,0xb9ad95,Tex.White,1,1,a+PI)
   }
}

// Only the supports survive in the survey. The four holes are visible
// on the upper faces. There is no evidence for two surviving bronze dials.
const dialStand=carving('앙부일구대 연화주',(g,fine)=>{
   squareTurn(g,[[.1975,0],[.1975,.152],[.181,.159],[.178,.173],[.1975,.181],[.1975,.343],
      [.188,.365],[.149,.365]],.01)
   cup(g,.571,-.206,.102,.169,14,fine)
   cup(g,.739,.246,.091,.186,15,fine)
   g.lathe(0,0,0,[[.091,.561],[.099,.582],[.094,.596],[.101,.684],[.09,.72],[.102,.737],
      [.095,.751]],fine?40:14,0xffffff,Tex.Granite)
   if(fine)for(let i=0;i<6;i++){
      const u=i*PI/3
      chase(g,t=>{
         const a=t*2*PI,r=.102
         return [r*sin(u+.466*cos(a)),.651+.054*sin(a),r*cos(u+.466*cos(a))]
      },.009,18,chip,4,.1,Tex.Granite)
      for(let k=0;k<4;k++){
         const a=i*PI/3+.229*sin(k*PI/2)
         g.lathe(.099*sin(a),.651+.017*cos(k*PI/2),.099*cos(a),[[.002,-.021],[.021,0],[.007,.022]],6,0xffffff,Tex.Granite)
      }
   }
   g.set(0,.985,0)
   squareTurn(g,[[.182,0],[.1975,.016],[.1975,.193],[.1875,.205]],.008)
   g.set()
},8)
const dialTable=carving('앙부일구대 방형',(g,fine)=>{
   g.box(0,.128,0,1.073,.256,.827,0xffffff,Tex.Granite)
   g.box(0,.255,0,1.023,.01,.777,chip,Tex.Granite)
   for(const y of [.26,.827]){
      const top=y>.81
      g.box(0,y+.15,0,.732,top?.258:.29,.451,0xffffff,Tex.Granite)
      g.box(0,y+.024,0,.763,.048,.479,chip,Tex.Granite)
      g.box(0,y+(top?.33:.289),0,.763,top?.076:.053,.479,chip,Tex.Granite)
      if(fine)for(let k=0;k<4;k++){
         const z=(k%2?.367:.226)
         g.set(0,0,0,k*PI/2)
         for(const x of k%2?[-.211,.211]:[-.351,0,.351])for(let l=0;l<7;l++){
            g.lathe(x,y+.055+l*.034,z,[[.007,-.016],[.02,0],[.011,.021]],7,chip,Tex.Granite)
         }
      }
      g.set()
   }
   g.box(0,.577,0,.655,.067,.409,chip,Tex.Granite)
   g.box(0,.712,0,.57,.223,.354,0xffffff,Tex.Granite)
   g.box(0,.813,0,.646,.037,.397,chip,Tex.Granite)
   for(const d of [-1,1])for(const u of [-1,1])
      g.lathe(.341*d,1.196,u*.194,[[.008,0],[.005,0],[.001,-.0004]],9,0x5e5346)
},10)

export function dial(g:Brush,q:Pick<GardenItem,'x'|'y'|'z'|'w'>,fine:boolean,mounted=false){
   const slim=q.w<.5
   g.part(use(slim?dialStand:dialTable,fine),0,0,0,1,1,1,stone)
   for(let j=0;j<4;j++){
      g.set(q.x,q.y,q.z,j*PI/2)
      function pane(x:number,y:number,z:number,w:number,h:number,floral:boolean){
         g.part(use(field,fine),x,y,z,w,h,1,stone,Tex.White,floral?.5:0,106/512)
      }
      if(slim){
         pane(0,.254,.198,.315,.153,true)
         if(!mounted)g.lathe(0,1.191,.114,[[.016,0],[.011,-.0005],[.001,-.0005]],10,0x65574b)
      }
      else for(const x of j%2?[0]:[-1,1]){
         for(const y of [.415,.99])pane(x*.177,y,j%2?.367:.226,j%2?.379:.305,.221,true)
         pane(x*.128,.712,j%2?.286:.178,j%2?.278:.235,.166,false)
      }
   }
}

// Rock 1 leans east over the six-sided plinth. The second has long
// vertical fissures. The east stone is covered with deep pitted strata.
export const rocks=Array.from({length:3},(_,k)=>carving('괴석 '+(k+1),(g,fine)=>{
   const s=new Stone([-.57,-.117,-.54],[1.14,1.32,1.08],fine?.021:.052)
   const section=profile([
     [[0,-.048,.224,.169],[.209,-.033,.161,.148],[.489,.051,.163,.175],
      [.661,-.026,.232,.251],[.956,-.026,.245,.235],[1.111,.144,.027,.026]],
     [[0,-.071,.122,.149],[.106,-.053,.211,.166],[.386,-.05,.236,.172],
      [.624,-.003,.213,.153],[.871,.037,.127,.144],[.989,.026,.044,.02]],
     [[0,0,.171,.213],[.133,-.015,.217,.261],[.554,-.027,.248,.25],
      [.832,-.028,.188,.182],[.952,.018,.159,.098],[1,.045,.105,.081]]
   ][k])
   s.tool([-.48,-.06,-.48],[.48,1.16,.43],.01,(x,y,z)=>{
      const [u,w,d]=section(y)
      const U=x-u-(k===0?(y-.5)*.229:0),V=z+.044*sin(5*y-.57)+(y-.5)*(k===2?.133:.016)
      const r=hypot(U/w,V/d)
      const veins=sin(51*U+14*y+32*V)*sin(61*V-9*y)+.51*cos(89*x-11*y+31*V)
      const ripple=.024*sin(29*y+21*x-11*V)*cos(14*V-4*U)+veins*(k===1?.026:.011)
      const strata=.023*cos(66*y+23*x+9*sin(8*V))+sin(76*U-33*V)*sin(78*V+29*y)*.023
      return max(y-[1.022+x*.124,.986,.974][k],(r-1)*.177+ripple+(k===2?strata:0))
   })
   if(k===0){
      s.volume([-.069,.744,.185],[.128,.214,.124],-.017)
      s.volume([.142,.729,.162],[.058,.193,.137],-.019)
      s.volume([-.211,.539,-.026],[.131,.157,.124],-.031)
   }else if(k===1){
      sweep(s,-.013,[.042,.058,.221,.057],[-.047,.352,.142,.051],[.021,.631,.127,.042],[.096,.973,.093,.021])
      s.volume([.104,.292,.14],[.091,.154,.086],-.014)
      s.volume([-.115,.704,.15],[.064,.221,.072],-.024)
   }else {
      for(let i=0;i<137;i++){
         const y=.011+.97*((i*37)%137)/137,a=i*3.883,w=.034+.037*cos(i*12.813)**4
         s.volume([.201*sin(a),y,.226*cos(a)-.114*(y-.5)],[w,w*.871,w],-.009)
      }
   }
   finishBlock(g,s,fine,undefined,([x,y,z])=>.912+.095*sin(55*x+34*y+27*z)+.05*cos(41*y+67*z))
},10))

const planters=Array.from({length:3},(_,k)=>carving('석분 '+(k+1),(g,fine)=>{
   if(!k){
      // 350 mm and 280 mm are side lengths of a regular hexagon.
      const point=(t:number,r:number,y:number):V3=>[r*sin(t*PI/3),y,r*cos(t*PI/3)]
      for(let i=0;i<6;i++){
         const row=[[.28,0],[.348,.433],[.35,.45],[.302,.45],[.289,.401]]
         for(let j=1;j<row.length;j++){
            const [r,y]=row[j-1],[b,h]=row[j]
            g.quad(point(i-.5,r,y),point(i+.5,r,y),point(i+.5,b,h),point(i-.5,b,h),0xffffff,Tex.Granite,.38,.273,.81,1)
         }
      }
      g.lathe(0,.406,0,[[.306,0],[.001,0]],fine?26:10,0x746653,Tex.Earth)
      return
   }
   const h=k===1?.37:.52,r=k===1?.316:.338
   squareTurn(g,fine?[[r-.046,0],[r-.033,.044],[r-.027,.104],[r-.004,h-.067],[r,h-.056],[r,h],
      [r-.043,h],[r-.05,h-.048]]:[[r-.046,0],[r,h],[r-.043,h],[r-.05,h-.048]],.012,false)
   g.floor(0,h-.041,0,r*2-.08,r*2-.08,0x887d64,Tex.Earth)
   if(fine&&k===2)for(let j=0;j<4;j++){
      g.set(0,.114,0,j*PI/2)
      for(const x of [-.286,0,.286])for(let a=0;a<(x?9:5);a++)
         g.lathe(x,.028+a*.036,.321+a*.003,[[.005,-.019],[.02,0],[.007,.018]],7,chip,Tex.Granite)
      for(const d of [-1,1])for(let i=0;i<3;i++){
         const a=j*PI/2
         g.set(.321*sin(a)+.007*i*sin(a),.176+i*.084,.321*cos(a)+.007*i*cos(a),a)
         fluting(g,t=>[d*(.244-.128*t),.034*sin(PI*t)+.042*t],.027,7,.427,.944)
      }
   }
   g.set()
},7))
function rockery(g:Brush,q:GardenItem,fine:boolean){
   const k=Number(q.name?.slice(-1))-1
   const h=[.45,.37,.52][k]
   g.part(use(planters[k],fine),0,0,0,1,1,[1,.882,.945][k],stone)
   if(k===1)for(let i=0;i<4;i++){
      g.set(q.x,q.y,q.z,i*PI/2)
      const z=(i%2?.302:.264)
      g.stamp(use(flower,fine),[0,.192,z],[i%2?.43:.497,0,0],[0,.314,.031],[0,-.095,.991],stone,Tex.White,.5,300/512)
   }
   g.set(q.x,q.y,q.z)
   g.part(use(rocks[k],fine),0,h-.052,0,[.549,.426,.566][k],q.h-h+.052,[.433,.337,.535][k],
      [0x716862,0x89837d,0x6a655c][k])
}
// Smaller rocks on the other scrolls are not identifiable individual
// stones. Use the sculpted variants, without the Amisan-specific texts.
function estimated(g:Brush,q:GardenItem,fine:boolean,variant:number){
 const {w,d,h,name}=q
 if(q.kind==='rockery'){
    const base= w<1.94?min(h*.238,.385):0
    if(base)g.part(use(planters[variant],fine),0,-.011,0,1.342*w,base/.421,1.131*d,stone)
    g.part(use(rocks[variant],fine),0,base-.098,0,w*1.459,h-base+.097,d*1.452,
        [0x827c70,0x898279,0x6a6358][variant])
 }else if(q.kind==='sundialBase'){
    g.pin(0,h*.062,0,w,h*.124,d,paint.granite,Tex.Granite)
    g.pin(0,h*.471,0,w*.71,h*.745,d*.697,stone,Tex.Blocks)
    g.pin(0,h*.922,0,w,h*.156,d,paint.stone,Tex.Granite)
    if(fine)for(const t of [.177,.795])g.pin(0,h*t,0,w*.817,.048,d*.791,chip,Tex.Granite)
 }else{
    const rim=min(w*.117,d*.173)
    g.box(0,h*.227,0,w,h*.456,d,stone,Tex.Granite)
    for(const s of [-1,1]){
       g.pin(0,h*.722,s*(d-rim)*.5,w,h*.556,rim,chip,Tex.Granite)
       g.pin(s*(w-rim)*.5,h*.722,0,rim,h*.556,d-2*rim,stone,Tex.Granite)
    }
    if(!name?.includes('감석'))g.floor(0,h*.848,0,w-1.989*rim,d-1.989*rim,0x73928a,Tex.Basin)
 }
}
export function gardenStone(g:Brush,q:GardenItem,fine:boolean,variant?:number){
   g.set(q.x,q.y,q.z)
   if(variant!==undefined)return estimated(g,q,fine,variant)
   if(q.kind==='rockery')rockery(g,q,fine)
   else if(q.kind==='sundialBase')dial(g,q,fine)
   else if(q.name?.startsWith('연화'))lotusPool(g,fine)
   else namedPool(g,q,fine)
}
