import {mix,type V2} from '../plan'
import {gateRailing,type Ramp,type rails} from '../sections'
import type {Brush} from './brush'
import {Tex,paint as p} from './paint'
import {Stone,stampStone} from './sculpt'

const rock=0xdbd1be
export function gateRail(g:Brush,r:typeof rails[number],lod:1|2){
 const {foot,postHeight:h,posts,socket}=gateRailing
 const n=posts-1,d=r.w/n
 g.set(r.x,r.y,r.z,-Math.PI/2)
 const dx=socket[0]*1.067,dy=socket[1]*1.064
 const top=h*.581
 // One octagonal bar in each bay passes through the sockets of two
 // successive stones. There is a shorter support midway along the bar.
 g.pin(0,.058,0,r.w+foot,.125,foot,rock,Tex.Granite,r.w/1.974)
 for(let i=0;i<=n;i++){
   const x=(i/n-.5)*r.w
   if(lod===2)g.part('stonePost',x,0,0,foot,h,foot,rock)
   else{
      g.pin(x,.474*h,0,.408,.879*h,.394,rock,Tex.Granite)
      g.ball(x,h*.923,0,.274,h*.155,.279,rock)
   }
   if(i===n)continue
   g.beam([x,top,0],[x+d,top,0],dx,dy,rock,lod===2?'oct':'cube',Tex.Granite)
   if(lod===2){
      g.part('woldaeSupport',x+d*.5,.087,0,.623,top-.131,.635,rock)
      g.pin(x+d*.5,.083,.003,d-.04,.117,foot+.015,p.slab,Tex.Granite)
   }else g.pin(x+d*.5,top*.5,0,.284,top,.283,p.stone,Tex.Granite)
 }
}
// The long curbs of the central ramp end in two seated auspicious
// animals. The body of each stone continues below the sloping cover.
function carving(near:boolean){
 const s=new Stone([-.438,-.081,-.717],[.876,.981,1.391],near?.0165:.047)
 const bump=(x:number,y:number,z:number,w:number,h:number,d:number,k=.029)=>s.volume([x,y,z],[w,h,d],k)
 bump(0,.336,-.279,.315,.395,.303,.061)
 bump(0,.482,.038,.309,.277,.391,.046)
 bump(0,.356,.136,.271,.128,.284,.02)
 bump(0,.469,.299,.203,.099,.192,.022)
 bump(0,.544,.393,.139,.111,.102,.031)
 bump(0,.136,-.056,.322,.169,.416,.041)
 for(const i of [-1,1]){
   bump(i*.186,.108,.151,.135,.139,.307,.025)
   for(let j=0;j<3;j++)bump(i*(.095+j*.083),.078,.374-j*.031,.061,.098,.079,.012)
   bump(i*.152,.601,.193,.095,.085,.135,.025)
   bump(i*.16,.635,.24,.099,.048,.097,.016)
   bump(i*.18,.575,.329,.078,.039,.069,-.013)
   bump(i*.171,.573,.29,.062,.037,.052,.012)
   bump(i*.247,.591,-.154,.105,.108,.177,.025)
   bump(i*.312,.554,-.13,.067,.086,.121,.016)
   bump(i*.13,.714,-.255,.059,.057,.166,.021)
   bump(i*.071,.497,.471,.035,.033,.046,-.01)
   bump(i*.096,.541,.428,.049,.06,.057,.021)
 }
 bump(0,.391,.427,.202,.015,.069,-.004)
 bump(0,.377,.392,.093,.019,.035,.012)
 s.plane(0)
 const marks:ReturnType<Stone['relief']>[]=[]
 if(near)for(const i of [-1,1]){
    const lateral=(steps:number,r:number,loop:(t:number)=>V2)=>{
       marks.push(s.relief(steps,t=>{
          const [y,z]=loop(t)
          return s.surface([i*.411,y,z],[i,0,0],.403)
       },r,.864,.289))
    }
    const front=(steps:number,r:number,loop:(t:number)=>V2)=>{
       marks.push(s.relief(steps,t=>{
          const [x,y]=loop(t)
          return s.surface([i*x,y,.583],[0,0,1],.37)
       },r,.827,.18))
    }
    // Locks above the cheek and between the forepaws, curled upper lip.
    for(const [y,z,R] of [[.55,-.142,.089],[.127,-.304,.074],[.468,.008,.041],[.422,.042,.031]])lateral(31,.012,t=>{
       const r=R*(1-t*.898),a=t*10.81
       return [y+r*Math.sin(a),z+r*Math.cos(a)]
    })
    for(let j=0;j<8;j++)lateral(23,.013,t=>[.542-.269*t+.008*j,-.011-.024*j-.045*Math.sin(2.77*t)+.062*t*t])
    for(let j=0;j<3;j++)lateral(22,.014,t=>[.459+.026*j-.091*t+.02*Math.sin(t*4.282),.012+t*.347])
    for(let j=0;j<4;j++)lateral(9,.01,t=>[.565+.05*t+.016*j,.023+t*.101-.015*j])
    for(let j=0;j<5;j++)lateral(14,.013,t=>[.192+.094*Math.sin(2.893*t)-.024*j,.264*t-.234+.026*j])
    front(23,.022,t=>[.208-.211*t,.393+.039*Math.sin(t*2.369)+.039*Math.cos(t*3.782)])
    front(19,.015,t=>[.165-.169*t,.361+.012*Math.cos(t*3.237)])
    for(const f of [1,-1])marks.push(s.relief(17,t=>{
       const x=.113+.115*t,y=.561+.022*t+f*.025*Math.sin(Math.PI*t)
       return s.surface([i*x,y,.366],[0,0,1],.199)
    },f>0?.015:.009,.897))
 }
 const body=s.mesh(([x,y,z])=>{
    if(z>.306&&Math.abs(y-.39)<.029)return .738
    if(z>.41&&y<.533&&Math.abs(Math.abs(x)-.071)<.046)return .754
    return Math.abs(y-.571)<.038&&z>.248&&z<.325?.836:1
 })
 return {body,marks}
}
export function drive(g:Brush,s:Ramp,lod:0|1|2){
 const l=s.length,b=s.bottom,y=s.top,u=s.w/2
 const {body,marks}=carving(lod===2)
 g.set(s.x,0,s.z)
 g.quad([-u,b+.009,l],[u,b+.009,l],[u,y,0],[-u,y,0],0xddc7a6,Tex.Earth,1.75,1.505)
 for(const sign of [-1,1]){
    const x=sign*(u-.233),side=sign*u
    g.tri([side,b+.009,l],[side,y,0],[side,b,0],p.slab,Tex.Blocks,1.77,.46)
    g.pin(x,b+.034,l*.5,.754,.083,l+.512,p.stone,Tex.Granite,1,3.7)
    // A drop at the top of the cheek and the narrower projecting cap.
    const height=(z:number)=>mix(y+.297,b+.517,z/l),end=l-.667
    const animal=gateRailing.animal
    g.beam([x,b+.223,end],[x,y+.055,0],.537,.432,0xbcac95,'cube',Tex.Granite)
    g.beam([x,height(0),0],[x,height(end),end],.574,.137,p.stone,'cube',Tex.Granite)
    g.pin(x,b+.284,l-.657*animal,.542,.417,.7*animal,0xc2b098,Tex.Granite,1,2)
    g.pin(x,y+.147,.207,.61,.477,.694,p.slab,Tex.Granite)
    g.beam([x-.308,y+.063,.453],[x+.308,y+.063,.453],.36,.36,p.slab,'wood',Tex.Granite)
    if(lod===2){
       for(let j=0;j<4;j++)g.beam([x-.262,y+.216-j*.021,.434+j*.041],[x+.262,y+.216-j*.021,.434+j*.041],.049,.052,p.stone,'wood',Tex.Granite)
       g.beam([x-.287,y+.388,.026],[x+.287,y+.388,.026],.224,.168,rock,'wood',Tex.Granite)
    }
    g.pin(x,b+.071,l-.469,.646,.073,1.097,p.stone,Tex.Granite)
    g.set(s.x+x,b+.08,s.z+l-.391)
    stampStone(g,body,1,0xc8b59b)
    for(const a of marks)stampStone(g,a,1,0xcdbc9e)
    g.set(s.x,0,s.z)
 }
}
