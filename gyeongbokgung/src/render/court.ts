import {tau,type V3} from '../plan'
import {rankStones,burners,waterPots} from '../sections'
import {type Brush} from './brush'
import {paint as p,Tex,plaque,tint} from './paint'

export function courtTablets(g:Brush){
 for(const {x,z,sill,stone,title,width,depth} of rankStones){
   g.set(x,.015,z)
   const stoneTop=sill+stone,r=.11,d=.08,cap=stoneTop-.049
   g.box(0,(sill-.016)*.5,0,width,sill-.016,depth,p.slab,Tex.Granite,.51,.37,.79,1,1)
   g.pin(0,sill-.01,0,width-.028,.02,depth-.032,p.stone,Tex.Granite)
   g.pin(0,sill+.006,0,.257,.019,.211,p.shadeStone,Tex.Granite)
   const ink=plaque(title)!
   g.quad([-r,sill,d],[r,sill,d],[r,cap,d],[-r,cap,d],0xffffff,ink.tex,ink.u,ink.v,.876,1,ink.u0,ink.v0)
   g.quad([r,sill,-d],[-r,sill,-d],[-r,cap,-d],[r,cap,-d],p.stone,Tex.Granite,.35,.52,.895)
   for(const a of [-r,r])g.quad([a,sill,d],[a,sill,-d],[a,cap,-d],[a,cap,d],p.stone,Tex.Granite,.21,.52,.895)
   const n=8
   for(let j=0;j<n;j++){
     const a=Math.PI*j/n,b=Math.PI*(j+1)/n
     const u=r*Math.cos(a),v=r*Math.cos(b),y=cap+.049*Math.sin(a),h=cap+.049*Math.sin(b)
     for(const t of [-d,d])g.tri([0,cap,t],[u,y,t],[v,h,t],p.stone,Tex.Granite,.05,.075)
     g.quad([u,y,d],[u,y,-d],[v,h,-d],[v,h,d],p.stone,Tex.Granite,.17,.068)
   }
 }
}

const {sin,cos}=Math
const bronze=0x373530,iron=0x403e3b,lip=0x635f50
// Three legs with clawed feet, open handles and the pierced domed lid.
function incense(g:Brush,lod:1|2){
 const near=lod===2,n=near?26:12
 g.part('oct',0,.112,0,1.286,.224,1.286,p.slab,Tex.Granite)
 g.lathe(0,0,0,[[.467,.218],[.493,.289],[.491,.414],[.463,.452],[0,.452]],n,p.stone,Tex.Granite)
 for(let j=0;j<3;j++){
   const a=(j+.5)*tau/3
   const x=sin(a)*.313,z=cos(a)*.313
   g.beam([x,.46,z],[x*.786,1.04,z*.786],.093,.114,bronze,'wood')
   if(near){
     g.ball(x,.476,z,.138,.079,.157,iron)
     g.lathe(x*.87,.722,z*.87,[[.053,-.071],[.078,.021],[.062,.057],[.081,.107],[.083,.204]],10,bronze)
     g.ball(x*.876,.932,z*.876,.171,.163,.184,iron,Tex.Granite)
     for(const b of [a-.099,a,a+.099])g.ball(.37*sin(b),.473,.37*cos(b),.047,.062,.054,lip)
   }
 }
 g.lathe(0,0,0,[[0,.813],[.169,.849],[.27,.918],[.379,.969],[.428,1.114],[.426,1.27],
   [.403,1.351],[.342,1.433],[.28,1.471],[.288,1.528],[.421,1.529],[.437,1.555],
   [.435,1.577],[.33,1.588],[.303,1.664],[.24,1.729],[.127,1.776],[.076,1.791],[0,1.792]],n,bronze,Tex.Granite)
 for(const s of [-1,1]){
   const x=.413*s
   for(const t of [-1,1])g.beam([x,1.543,.085*t],[x*1.22,1.817,.085*t],.046,.053,iron)
   g.beam([x*1.22,1.817,-.109],[x*1.22,1.817,.109],.047,.048,lip)
 }
 g.part('dragon',0,1.806,0,.256,.217,.23,iron)
 if(!near)return
 for(const [y,r] of [[.962,.377],[1.099,.429],[1.273,.427],[1.432,.342],[1.58,.43]]){
    g.lathe(0,y,0,[[r-.004,-.014],[r+.006,0],[r-.004,.014]],n,lip)
 }
 for(let k=0;k<22;k++){
   const a=k*tau/22,u=sin(a),v=cos(a)
   for(const [h,r] of [[1.632,.313],[1.694,.274]]){
     const q:V3=[u*r,h,v*r]
     const l=.031,b=1.12*(r-.154)
     // Dark incisions in the raised band.
     g.quad([q[0]-l*v,h-.023,q[2]+l*u],[q[0]+l*v,h-.023,q[2]-l*u],
       [q[0]+v*.009-u*b*.18,h+.015,q[2]-u*.009-v*b*.18],
       [q[0]-v*.009-u*b*.18,h+.015,q[2]+u*.009-v*b*.18],0x121210)
   }
   const point=(r:number,y:number,delta=0):V3=>[sin(a+delta)*r,y,cos(a+delta)*r]
   g.beam(point(.428,1.118),point(.394,.994,.075),.013,.014,lip)
   g.beam(point(.431,1.266),point(.366,1.404,.075),.013,.014,lip)
 }
}

function waterPot(g:Brush,lod:1|2){
 for(let k=0;k<3;k++){
   const a=tau*k/3
   g.part('oct',.359*cos(a),.161,.359*sin(a),.347,.317,.337,p.granite,Tex.Granite)
 }
 const rim=.545
 g.lathe(0,0,0,[[0,.258],[.318,.277],[.482,.371],[.523,.427],[.526,.91],[.546,.934],
   [.541,.966],[.503,.964],[.497,.897],[.482,.436],[.307,.331],[0,.318]],lod===2?25:12,bronze,Tex.Granite)
 g.lathe(0,0,0,[[.493,.881],[0,.881]],22,0x576468,Tex.Moss)
 if(lod===1)return
 for(const y of [.444,.529,.652,.799,.884])g.lathe(0,y,0,[[.523,-.019],[.542,0],[.518,.017]],25,lip)
 for(let j=0;j<28;j++){
    const point=(k:number):V3=>[rim*.974*cos(k*tau/28),k%2?.799:.531,rim*.974*sin(k*tau/28)]
    g.beam(point(j),point(j+1),.019,.017,lip)
 }
}
export function courtVessels(g:Brush,lod:1|2){
 for(const {x,y,z} of burners)incense(g.set(x,y,z),lod)
 for(const {x,y,z} of waterPots)waterPot(g.set(x,y,z),lod)
 if(lod===1)return
 // Iron rings for the temporary ceremonial awning.
 for(const [i,q] of rankStones.entries()){
   if(i%3!==0)continue
   g.set(q.x+Math.sign(q.x)*3.142,.015,q.z)
   g.pin(0,.002,0,.626,.01,.58,tint(p.stone,.944),Tex.Granite)
   g.ball(0,.032,-.084,.087,.062,.069,iron)
   const point=(k:number):V3=>[.083*sin(k*tau/10),.026,.082*cos(k*tau/10)]
   for(let j=0;j<10;j++)g.beam(point(j),point(j+1),.02,.025,bronze)
 }
}
