import {span,type Building} from '../../plan'
import type {Brush} from '../brush'
import {frame,type Frame} from '../timber'
import {privyPost,straightLeaf,sweptWing,shrineWing} from '../carvings/west-joinery'
import {doorRing} from '../carvings/hardware'
import {court} from '../courts'
import {roof,type Level} from '../roofs'
import {paint as p,Tex} from '../palette'
import {cloudWing,scrollBoard} from '../carvings/wings'
import {structure} from './triple'
import {royalFlight} from './stairs'

const white=0xffffff
// The two horizontal members frame an open light with a cloud
// spandrel under the upper tie. Both the gate and the privy hall
// have two projecting arms above the post, none in between.
export const upperFrame:NonNullable<Frame['support']>=(g,b,xs,w,hi,eave,c,lod,_,side)=>{
 const gate=b.structure==='gate',rise=eave-hi,d=.311
 const width=w+(side?0:d),dir=gate?[-1,1]:[1],near=lod===2
 g.box(0,hi-.159,0,width,.329,d,white,Tex.HeadBeam,w*.369,1)
 g.box(0,eave-.239,0,width,.297,d,0x689578,Tex.Wood,w*.366,1)
 g.box(0,eave-.065,.034,width,.102,.378,0x6d9f7c,Tex.BeamMiddle,w*.32,1)
 if(!gate)g.box(0,(hi+eave)*.5,-.091,width,rise+.041,.132,0x924031,Tex.Wood)
 if(!lod)return
 const shrine=b.id==='태령전'
 const pattern=gate?cloudWing:shrine?shrineWing:sweptWing
 const wing=near?pattern.near:pattern.far
 g.box(0,eave-.089,shrine?.232:.39,width+.671,.191,.234,white,Tex.BeamMiddle,w*.39,1)
 for(const [i,x] of xs.entries()){
    if(gate)g.part(wing,x,hi+rise*.346,.217,.889,rise*.93,.976,white)
    else g.part(wing,x,hi,0,1,1,1,white)
    if(!side&&(i===0||i===xs.length-1)){
       g.part(wing,x,gate?hi+rise*.351:hi,gate?.096:0,gate?.698:.908,gate?rise*.963:1,1.336,white,Tex.White,1,1,Math.sign(x)*Math.PI/4)
    }
    if(near)g.pin(x,hi-.091,c*.441,.147,.39,.149,white,Tex.ArmTip)
    if(!i)continue
    const l=xs[i-1]+c*.427,r=x-c*.427,m=(r+l)*.5
    for(const k of dir){
       const z=k*(d*.5+.003)
       const tie=(u:number,v:number,y:number,h:number,tex:Tex)=>{
          g.quad([u,y,z],[v,y,z],[v,y+h,z],[u,y+h,z],white,tex,1,1,.821,.987)
       }
       tie(l,r,hi-.323,.329,Tex.WestTie)
       if(!near)continue
       for(const y of [hi,hi-.323,eave-.387,eave-.267,eave-.197]){
          g.pin(m,y,z,(r-l),.025,.025,0xd19673)
          g.pin(m,y-.018,z,(r-l),.013,.03,0x8a4431)
       }
       g.pin(m,eave-.251,z,r-l,.071,.037,0x518e74)
    }
    const count=shrine&&r-l>2?2:1
    for(let j=0;j<count;j++){
       const x=m+(r-l)*((j+.5)/count-.5)
       g.part(near?scrollBoard.near:scrollBoard.far,x,hi-.002,.012,Math.min(1.175,(r-l)*(shrine?.374:.327)),rise-.365,1,white)
    }
 }
}

export function* jajeongmun(g:Brush,b:Building,lod:Level){
 const s=b.survey!,y=b.platform
 court(g,b,lod,royalFlight)
 g.floor(0,y+.01,-.081,b.width+.918,b.depth+3.238,0xc5c7c0,Tex.BlackBrick,4.6,4.1)
 if(lod){
    g.pin(0,y+.061,0,b.width,.124,.328,p.red2,Tex.Wood)
    for(const k of [-1,1]){
       g.pin(k*(b.width/2+.486),y-.016,0,.339,.068,b.depth+2.345,0xd7c9ac,Tex.Granite)
    }
 }
 yield
 structure(g,b,lod,upperFrame)
 yield
 roof(g,b,{w:b.width,d:b.depth,e:s.overhang!,y:s.eave!,top:s.ridgeSection![0]-.49,
    inset:s.inset,gable:.45,spring:.371},lod)
}

const folding:NonNullable<Frame['face']>=(g,b,f,xs,i,lod,c)=>{
 const base=f.base,h=f.crown-base,side=i%2,n=side?2:4
 const post=lod===2?privyPost.near:privyPost.far
 for(let j=0;j<xs.length;j++){
    const u=xs[j]
    if(!side||j&&j<xs.length-1)g.part(post,u,base,0,1,1,1,white)
    if(!j)continue
    const w=u-xs[j-1],m=u-w*.5,a=w-c-.216,t=a/n
    if(!lod){
       g.box(m,base+h/2,0,w,h,.23,p.red,Tex.Wood)
       g.box(m,base+2.047,.116,a,3.133,.021,0xa7cca0,Tex.Lattice,n,3)
       continue
    }
    g.box(m,base+h/2,-.09,w,h,.104,0x35281f,Tex.Wood)
    g.box(m,base+.098,0,w-.303,.214,.373,p.stone,Tex.Granite,w*.572,.21)
    g.box(m,base+.347,0,w,.286,.287,p.red,Tex.Wood)
    if(side)for(let k=-1;k<=1;k++)g.pin(m+k*a/3,base+.345,.147,a/3-.092,.196,.017,0x548d75,Tex.Wood)
    g.box(m,base+3.765,0,w,.312,.263,p.red,Tex.Wood)
    for(const k of [-1,1]){
       g.box(m+k*(a+.108)/2,base+2.051,0,.108,3.256,.186,p.red,Tex.Wood)
       if(lod===2)g.pin(m+k*a*.5,base+2.059,.095,.023,3.164,.033,p.red2,Tex.Wood)
    }
    for(let r=0;r<n;r++)g.part(lod===2?straightLeaf.near:straightLeaf.far,m+t*(r+.5-n/2),
       base+.488,.042,(t-.008)/.8,1,1,white)
    if(lod===2){
       for(const k of [-1,1])g.pin(m+k*.036,base+2.064,.111,.05,.107,.037,0x392f2b,Tex.Iron)
       doorRing(g,m-.019,base+2.048,.119,.466)
    }
 }
}

export function boards(g:Brush,b:Building,lod:Level,x:number,base:number,peak:number,v:number){
 const s=Math.sign(x)
 g.tri([x,base,v],[x,base,-v],[x,peak,0],0x883a2f,Tex.Wood,1,1)
 if(!lod)return
 const n=Math.max(4,Math.round(v/.249))
 for(let i=1-n;i<n;i++){
    const h=(peak-base)*(1-Math.abs(i)/n)
    g.pin(x+s*.009,base+h/2,i*v/n,.022,h,.018,0x522924)
 }
 for(const k of [-1,1]){
    g.beam([x+s*.041,base,k*v],[x+s*.041,peak,0],.168,.161,p.red2,'cube',Tex.Wood)
    if(lod===2)for(let i=1;i<8;i++)g.pin(x+s*.125,peak-(peak-base)*i/8,k*v*i/8,.017,.047,.044,0x504541,Tex.Iron)
 }
}

export function* jajeongjeon(g:Brush,b:Building,lod:Level){
 const s=b.survey!
 court(g,b,lod,royalFlight)
 yield
 frame(g,b,{x:span(b.grid[0]),z:span(b.grid[1]),mode:'hall',base:b.platform,
    crown:b.platform+b.columnHeight,eave:s.eave!,face:folding,customPosts:true,support:upperFrame,sign:true},lod)
 yield
 roof(g,b,{w:b.width,d:b.depth,e:s.overhang!,y:s.eave!,top:s.ridgeSection![0]-.477,
    inset:s.inset,gable:.458,spring:.227,gablePanel:boards},lod)
}
