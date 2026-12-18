import {span,type Building} from '../../plan'
import type {Brush} from '../brush'
import {Tex,paint as p} from '../palette'
import {court} from '../courts'
import {frame,type Frame} from '../timber'
import {roof,type Level} from '../roofs'
import {orders} from '../carvings/brackets'
import {fret,division,transom} from '../carvings/west-joinery'
import {round,shallow,catchRing} from '../carvings/west-iron'
import {doorRing} from '../carvings/hardware'
import {royalFlight} from './stairs'

const white=0xffffff

// A single changbang, no pyeongbang. The long member above the
// red spandrel serves the inner purlin. See sh-9, sh-10, gg-4-41.
const bearing:NonNullable<Frame['support']>=(g,b,xs,w,hi,eave,c,lod,_,side)=>{
 const reach=b.survey!.reach!,post=c/2,near=lod===2
 const foot=hi-.324,seat=hi+.009,cap=eave-.244,rise=cap-seat
 const width=w+(side?0:2*post)
 g.box(0,(seat+foot)/2,0,width,seat-foot,2*post,0xb3cfb0,Tex.WestTie,w*.422,1)
 g.box(0,(seat+eave)/2,-.093,w-.027,eave-seat,.199,0xb04f39,Tex.Wood,w*.651,1)
 if(!lod)return
 const run=w+2*reach+(side?-.218:.242)
 g.box(0,cap+.082,reach,run,.358,.262,0x538574,Tex.Wood,w*.251,1)
 g.box(0,cap-.146,reach,run+.039,.119,.19,white,Tex.Cheomcha,w*.543,1)
 g.box(0,cap-.148,.184,width,.18,.194,0x468875,Tex.Wood)
 g.box(0,cap-.05,reach*.5,width,.296,reach-.045,0x435e51,Tex.Wood)
 const order=near?orders[1].near:orders[1].far
 const depth=post+.004
 for(let i=0;i<xs.length;i++){
    const u=xs[i]
    g.part(order,u,seat+(side?.002:0),0,.929,rise,reach,white)
    if(!side&&(i===0||i===xs.length-1)){
       const k=Math.sign(u)
       g.part(order,u,seat+.005,0,.672,rise,reach*Math.SQRT2,white,Tex.White,1,1,k*Math.PI/4)
       if(near)g.beam([u,seat+.103,0],[u+k*(reach+.299),cap+.081,reach+.299],.169,.192,0x386953)
    }
    if(near){
       g.pin(u,hi-.113,depth+.029,.147,.504,.226,0x9f4030,Tex.Wood)
       g.pin(u,hi-.113,depth+.137,.141,.481,.042,white,Tex.ArmTip)
    }
    if(!i)continue
    const l=xs[i-1]+post*.616,r=u-post*.616,m=(l+r)*.5
    const d=Math.min(.905,.365*(r-l))
    g.part(near?fret.near:fret.far,m,seat-.015,.108,1.117,rise*.748,1,white)
    const strip=(a:number,b:number,tex:Tex,j=1)=>{
       g.quad([a,foot,depth],[b,foot,depth],[b,seat,depth],[a,seat,depth],white,tex,j,1,.886,1,j<0?1:0)
    }
    strip(l,l+d,Tex.WestLotus);strip(l+d,r-d,Tex.WestTie);strip(r-d,r,Tex.WestLotus,-1)
    if(!near)continue
    for(const y of [foot,seat])g.pin(m,y,depth,r-l,.027,.019,0xbcd3a8)
    const z=reach+.138
    g.quad([l,cap-.06,z],[r,cap-.06,z],[r,cap+.215,z],[l,cap+.215,z],white,Tex.BeamMiddle,1.35,1)
    for(const k of [-1,1])g.pin(m+k*(r-l)*.292,cap+.031,z,.043,.339,.022,0xbe6241)
 }
}

const screens:NonNullable<Frame['face']>=(g,b,f,xs,i,lod)=>{
 const y=f.base,h=f.crown-y,near=lod===2
 const ns=i%2?[2,3,3,2]:[2,3,4,3,2]
 for(let j=0;j<xs.length-1;j++){
    const u=xs[j],w=xs[j+1]-u,x=u+w*.5,n=ns[j],a=w-.745,size=a/n
    if(!lod){
       g.box(x,y+h*.5,0,w,h,.213,p.red,Tex.Wood)
       g.box(x,y+1.355,.127,a,2.496,.064,0x9bd4cc,Tex.ThroneLattice,n,1)
       g.box(x,y+3.011,.124,a,.437,.064,white,Tex.Transom,n,1)
       continue
    }
    g.box(x,y+h*.5,-.157,w,h,.142,0x37231e,Tex.Wood)
    g.box(x,y+.096,-.01,w,.192,.342,p.red,Tex.Wood)
    g.box(x,y+2.722,-.008,w,.166,.278,p.red,Tex.Wood)
    g.box(x,y+3.414,-.01,w,.344,.298,p.red,Tex.Wood)
    const outside=x-a*.5
    if(near)for(const k of [-1,1])g.part(catchRing.near,x+k*a/2,y+1.023,.136,-k,1,1,white)
    for(const k of [-1,1]){
       g.box(x+k*(a+.189)/2,y+1.804,-.003,.189,3.5,.263,p.red,Tex.Wood)
       if(near)g.pin(x+k*(a+.018)*.5,y+1.403,.125,.023,2.498,.016,p.red2,Tex.Wood)
    }
    for(let t=0;t<n;t++){
       const m=outside+size*(t+.5),width=size-.012
       g.part(near?division.near:division.far,m,y+.151,.062,width/.938,1,1,white)
       g.part(near?transom.near:transom.far,m,y+2.806,.091,(size-.004)/.938,1,1,white)
       if(near&&t%2===1)doorRing(g,m-size*.5+.044,y+1.248,.14,.412)
    }
 }
}

// The dark square in the old eastern gable is slightly above its
// horizontal beam. Keep the joins between the unplastered boards.
function vent(g:Brush,b:Building,lod:Level,x:number,base:number,peak:number,v:number){
 const k=Math.sign(x)
 g.tri([x,base,v],[x,base,-v],[x,peak,0],0x8c7160,Tex.Wood,2,2)
 if(!lod)return
 const n=Math.ceil(v/.168)
 for(let j=1-n;j<n;j++){
    const h=(peak-base)*(1-Math.abs(j)/n)
    g.pin(x+k*.008,base+h/2,j*v/n,.023,h,.019,0x675248,Tex.Wood)
 }
 g.pin(x+k*.033,base+.639,0,.031,.458,.331,0x241c18)
 g.pin(x+k*.072,base-.041,0,.196,.217,2*v,0xaf6142,Tex.Wood)
}

export function* sungjeongjeon(g:Brush,b:Building,lod:Level){
 const s=b.survey!
 court(g,b,lod,royalFlight)
 for(const [x,z,w] of s.court!.blocks!){
    const low=z>19,part=low?round:shallow
    g.part(lod===2?part.near:part.far,x,s.court!.beds[low?0:1][4]+.004,z,w,w,w,white,Tex.White,1,1,-Math.PI/4)
 }
 yield
 frame(g,b,{x:span(b.grid[0]),z:span(b.grid[1]),mode:'hall',base:b.platform,
   crown:b.platform+b.columnHeight,eave:s.eave!,face:screens,support:bearing,sign:true},lod)
 yield
 roof(g,b,{w:b.width,d:b.depth,e:s.overhang!,y:s.eave!,top:s.ridgeSection![0]-.566,
   inset:s.inset,gable:.517,spring:.189,gablePanel:vent},lod)
}
