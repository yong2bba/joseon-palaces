// Honghwamun, 2010 survey. Local front faces east. The sloping side
// of the lower roof meets a shorter three-bay storey. See plates
// 343–349 for the full-height posts and 478–489 for the joinery.
import {span,type Building,type V3} from '../plan'
import {court} from './courts'
import type {Brush,Carving} from './brush'
import {paint as p,Tex} from './palette'
import {roof,type Level} from './roofs'
import {frame,type Frame} from './timber'
import {honghwaGuard,lowerTiles,upperTiles} from './carvings/honghwa-figures'
import {boss,doorRing} from './carvings/hardware'

const white=0xffffff,{PI,sqrt}=Math
const rotation:Carving={name:'흑백 이태극',make(g){
 for(const k of [-1,1]){
    const pt=(u:number,t:number):V3=>{
       const y=Math.sin(t*PI/2),a=Math.sign(y)*sqrt(Math.abs(y)*(1-Math.abs(y)))
       return [.5*(a*(1-u)+u*k*Math.cos(t*PI/2)),.5*y,0]
    }
    for(let j=-20;j<20;j++){
       const y=j/20,r=(j+1)/20,c=k>0?0x1c2028:0xfff9df
       if(j===-20)g.tri(pt(0,y),pt(1,r),pt(0,r),c)
       else if(j===19)g.tri(pt(0,y),pt(1,y),pt(0,r),c)
       else g.quad(pt(0,y),pt(1,y),pt(1,r),pt(0,r),c)
    }
 }
}}
const panels:NonNullable<Frame['face']>=(g,b,f,xs,side,lod,c)=>{
 const y=f.base,h=f.crown-y
 for(let j=1;j<xs.length;j++){
    const left=xs[j-1]+.074,right=xs[j]-.074,w=right-left,lateral=side%2
    // Sides have fixed boards and a single rail. Four or six
    // shutters, in pairs, fill each bay of the two long faces.
    const x=(left+right)*.5,z=-.097
    g.box(x,y+h*.5,z-.099,w,h,.136,p.red2,Tex.Wood,w*.64,.63)
    if(!lod)continue
    const n=lateral?8:j===2?6:4,dx=(w-c*.556)/n
    const u=y+.739,v=f.crown-.349
    for(let i=0;i<n;i++){
       const m=x+(i+.5-n*.5)*dx
       const base=lateral?y-.033:u
       g.pin(m,(v+base)*.5,z,dx-.009,v-base,.099,i%2?0x92342a:0x873226,Tex.Wood,dx*.631,.831)
       if(lateral)continue
       for(const k of [-1,1])g.pin(m+k*(dx*.5-.019),(u+v)*.5,z+.052,.034,v-u,.021,p.red2,Tex.Wood)
       if(i%2)g.part(rotation,m-.5*dx,(u+v)*.5,z+.069,.531,.531,1,white)
       if(i%2===0&&i)g.pin(m-dx*.5,(u+v)*.5,z+.035,.116,v-u+.044,.135,0x772e24,Tex.Wood)
    }
    for(const t of [y+.086,u,v])g.pin(x,t,z+.051,w,.124,.211,p.red2,Tex.Wood,w*.453,.093)
    if(lateral)g.pin(x,y+.982,z+.026,w,.136,.131,p.red,Tex.Wood)
 }
}

// The carved nail heads are the same forging as the palace door
// fasteners. The survey counted 11/12 fasteners across each leaf.
const ties=(n:number):Carving=>({name:'홍화문 문정 '+n,make(g){
 for(let i=0;i<n;i++)boss(g,(i+.5-n/2)/n,0,0,.028,.043,9)
}})
const sideTies=ties(11),middleTies=ties(12)
export function openDoors(g:Brush,b:Building,xs:number[],lod:Level,vents=false){
 const base=b.platform,top=base+b.columnHeight
 for(const [i,[w,h,n]] of b.survey!.leaves!.entries()){
    const L=w/2,q=i===1,x=(xs[i]+xs[i+1])/2,dh=q?.384:.349
    const soffit=base+h+.052,dx=xs[i+1]-xs[i]-.351
    g.pin(x,soffit+dh/2,0,dx,dh,.195,p.red2,Tex.Wood,dx*.41,.153)
    g.pin(x,soffit+.141,.107,dx-.296,.184,.065,white,Tex.HeadBeam,1.322,1)
    if(!q&&!vents){
       g.pin(x,(soffit+.272+top)/2,0,dx,top-soffit+.238,.163,p.red2,Tex.Wood)
       g.pin(x,top-.047,.093,dx-.342,.161,.097,white,Tex.Beam)
    }
    for(const k of [-1,1]){
       const u=x+k*(L+.072),v=-L*.5
       g.pin(u+k*.092,base+h/2+.024,.038,.219,h+.052,.223,p.red,Tex.Wood)
       const count=vents||q||i===2&&k<0?4:3
       for(let j=0;j<count;j++){
          const z=-L*((j+.5)/count)
          g.pin(u,base+h/2+.041,z,.105,h,L/count-.006,j%2?p.red:0x963729,Tex.Wood,.391,1.663)
       }
       const axis=-k*PI/2
       g.pin(u+k*.043,base+h*.5,v,.048,h-.012,L-.015,p.red2,Tex.Wood)
       for(let m=0;m<n;m++){
          const t=base+.041+h*(q?.124+.181*m:.106+.193*m)
          g.pin(u+k*.118,t,v,.121,.159,L-.08,0x742f27,Tex.Wood)
          g.part(q?middleTies:sideTies,u-k*.051,t,v,L,L,.995,white,Tex.White,1,1,axis)
       }
       if(lod===2){
          g.pin(u-k*.058,base+.094,-.123,.021,.135,.216,p.ink,Tex.Iron)
          g.pin(u+k*.136,base+h*.394,-L+.129,.043,.269,.077,0x473830,Tex.Iron)
          doorRing(g,u+k*.164,base+h*.418,-L+.133,.954,-axis)
          for(const z of [-.133,-L+.154])g.pin(u+k*.085,base+.119,z,.065,.22,.098,p.red2)
       }
    }
 }
}


// In plan 343 the opening to the stair is on the north return.
// The screen between the two sets of posts starts above that opening.
const lower:NonNullable<Frame['face']>=(g,b,f,_xs,j,lod)=>{
 if(!(j%2))return
 const h=f.crown-f.base,r=b.depth/2,y=f.base
 for(let i=0;i<2;i++){
    const s=i?1:-1,w=r-.147,x=s*r/2
    const door=(i===1&&j===1)
    const lo=door?y+3.403:y
    g.box(x,(lo+f.crown)/2,-.074,w,f.crown-lo,.114,p.red,Tex.Wood,w*.834,1.8)
    if(!lod)continue
    if(door){
       for(const k of [-1,1])g.pin(x+k*.982,y+1.705,-.025,.103,3.41,.201,0x712b21,Tex.Wood)
    }
    for(const t of [lo+.062,y+h-.145])g.pin(x,t,0,w,.134,.185,p.red2,Tex.Wood)
    for(let k=1;k<8;k++)g.pin(x+w*(k/8-.5),(lo+f.crown)/2,-.018,.011,f.crown-lo,.015,p.red2)
    if(!door){
       const v=(lo+f.crown)*.5
       g.pin(x,v,0,w,.16,.153,p.red2,Tex.Wood)
       for(const k of [-1,1])g.beam([x+k*w*.452,v,-.127],[x-k*w*.446,y+.181,-.127],.163,.125,p.red2,'cube',Tex.Wood)
    }
 }
 for(const k of [-1,1]){
    const x=k*b.depth/2
    if(lod)g.pin(x,(f.crown+y)/2,0,.195,h,.206,p.red2,Tex.Wood)
 }
}

function posts(g:Brush,b:Building,xs:number[],zs:number[],lod:Level){
 const base=b.platform,top=base+b.columnHeight
 const sizes=[[.986,1.054,.835,.87],[1.531,1.86,1.929,1.27],[1.012,1.149,1.019,.995]]
 const rises=[[.215,.228,.172,.179],[.184,.189,.19,.251],[.205,.198,.191,.164]]
 for(const [j,z] of zs.entries())for(const [i,x] of xs.entries()){
    const inner=i===1||i===2,central=j===1,tall=central&&inner
    const y=rises[j][i],d=tall?.603:central?.543:inner?.55:.572
    const head=tall?b.survey!.upperCrown!:top
    const from=base+y-.01
    g.pin(x,base+y*.38,z,sizes[j][i],y*.825,central?.913:i===1?.98:1.035,p.slab,Tex.Granite)
    g.part('pillar',x,(from+head)/2,z,d,head-from,d,p.red,Tex.Post)
    if(!lod)continue
    if(central){
       g.pin(x,base+y*.821,z,.746,y*.356,.795,p.stone,Tex.Granite)
       g.pin(x,base+y*.523,z+.365,.177,y,.373,p.granite,Tex.Granite)
    }else{
       g.lathe(x,base,z,[[d*.767,y*.466],[d*.744,y*.827],[d*.704,y*.932],[d*.684,y],[d*.447,y]],lod===2?18:8,p.stone,Tex.Granite)
    }
    if(tall){
       g.part('wood',x,top+.595,z,d*.997,1.374,d*.997,white,Tex.Meoricho)
       continue
    }
    g.part('wood',x,head-.207,z,d,central?.529:.404,d,white,Tex.Meoricho)
 }
}

function soffit(g:Brush,b:Building,xs:number[],lod:Level){
 const y=b.survey!.upperBase!-.512,h=b.platform+b.columnHeight
 const z=2.221
 for(const u of xs){
    g.pin(u,h+.827,0,.396,.497,6.577,white,Tex.HeadBeam,1,2.843)
    g.pin(u,h+.503,0,.31,.211,6.313,p.green,Tex.Beam,1,2.13)
 }
 for(let j=0;j<xs.length-1;j++){
    const l=xs[j],r=xs[j+1],d=r-l,m=j===1?7:6,n=8
    g.quad([l,y,-z],[r,y,-z],[r,y,z],[l,y,z],white,Tex.HonghwaCoffer,m,n)
    for(const k of [-1,1]){
       g.pin((l+r)/2,h+.622,k*2.882,d,.176,.189,white,Tex.BeamMiddle,2,1)
       g.pin((l+r)/2,h+1.081,k*2.561,d,.145,.201,white,Tex.Cheomcha,4,1)
       g.pin((l+r)/2,h+1.423,k*2.201,d,.268,.211,white,Tex.HeadBeam,1,1)
    }
    if(lod===2)for(let i=1;i<m;i++){
       const x=l+d*i/m
       g.pin(x,y-.027,0,.087,.073,2*z,white,Tex.Cheomcha,1,8)
       for(let k=-3;k<=3;k++)g.pin(x,y-.044,k*z/4,.117,.105,.117,white,Tex.SquareEnd)
    }
 }
 for(let i=0;i<=8;i++)g.pin(0,y-.019,z*(i/4-1),b.width,.081,.085,white,Tex.Cheomcha,19,1)
 // The centre header is higher. The side openings contain exposed
 // tenons and a narrow, unglazed upper row.
 for(let i=0;i<3;i++){
    const w=xs[i+1]-xs[i]-.36,x=(xs[i]+xs[i+1])/2
    const y0=h+(i===1?.015:-.17)
    g.pin(x,y0+.883,0,w,.412,.331,white,Tex.HeadBeam)
    g.pin(x,y0-.012,0,w,.124,.216,p.green,Tex.Wood)
    g.pin(x,y0+.298,0,w,.125,.171,p.red2,Tex.Wood)
    for(const k of [-1,0,1])g.pin(x+k*w/3,y0+.132,0,w/3-.142,.227,.112,white,Tex.Beam)
    for(let j=0;j<=3;j++)g.pin(x+(j/3-.5)*w,y0+.156,0,.117,.298,.18,p.red2,Tex.Wood)
    for(let j=0;j<=24;j++)g.pin(x+(j/24-.5)*w,y0+.521,0,.051,.323,.122,p.red2,Tex.Wood)
 }
}


// The historic stair turns twice. The outside run has no handrail.
// Only its foot is accessible. All three passages stay open to walkers.
function stairwell(g:Brush,lod:Level){
 const color=0x8f3928
 const stair=(x:number,y:number,z:number,dx:number,dy:number,dz:number,n:number,w:number)=>{
    const l=Math.hypot(dx,dz),a=dz/l,b=-dx/l
    const point=(i:number,q:number,h:number):V3=>[x+i*dx+a*q,y+i*dy+h,z+i*dz+b*q]
    for(let i=0;i<n;i++){
       const u=(i+.5)/n,r=point(u,0,dy*.5/n)
       g.pin(...r,b?l/n+.043:w,.051,b?w:l/n+.043,color,Tex.Wood)
       const riser=point(i/n,0,dy*.5/n-.003)
       g.pin(...riser,b?.049:w-.043,dy/n,b?w-.043:.049,0x8d3c2b,Tex.Wood)
    }
    for(const k of [-1,1]){
       const q=k*(w/2-.061)
       g.beam(point(0,q,.094),point(1,q,.094),.112,.347,color,'cube',Tex.Wood)
    }
 }
 g.pin(7.391,.378,-1.119,1.298,.21,2.11,p.granite,Tex.Granite)
 stair(7.397,.478,-.093,0,2.421,-2.123,8,1.126)
 g.pin(7.318,2.762,-2.692,1.339,.257,1.105,p.red2,Tex.Wood)
 g.pin(6.504,2.671,-2.706,2.894,.206,.226,color,Tex.Wood)
 g.beam([6.446,1.149,-2.811],[5.032,2.748,-2.811],.122,.176,color,'cube',Tex.Wood)
 if(lod){
    stair(6.776,2.895,-2.628,-1.856,2.023,0,7,.949)
    g.pin(4.502,4.817,-2.612,.944,.201,1.107,color,Tex.Wood)
    stair(4.502,4.918,-2.127,0,1.909,1.737,7,1.019)
 }
}

// Donhwamun and Honghwamun have different flanking walls, upper
// doors, stairs and pillar grids. Both use the same roof, interlocking
// bracket, tablet and tiled-ridge builders.
export function* honghwa(g:Brush,b:Building,lod:Level){
 const s=b.survey!,w=b.width,d=b.depth,base=b.platform,x=span(b.grid[0]),z=span(b.grid[1])
 const crown=base+b.columnHeight,y=s.eave!,e=s.overhang!
 const [W,D]=s.upper!
 court(g,b,lod)
 g.floor(.052,base+.004,.011,16.811,9.883,0xdacbb7,Tex.Paving,9,5)
 posts(g,b,x,z,lod)
 frame(g,b,{x,z,base,crown,eave:y,mode:'passage',face:lower,customPosts:true},lod)
 yield
 if(lod){
    openDoors(g,b,x,lod)
    soffit(g,b,x,lod)
 }
 stairwell(g,lod)
 roof(g,b,{w,d,e,y,top:7.515,skirt:[W-.163,D-.116],up:1.118,sweep:.359,spring:.736,ceramics:lowerTiles},lod)
 yield
 const a=span([3.231,4.634,3.244]),c=span([2.165,2.171])
 const high=s.upperEave!
 frame(g,b,{x:a,z:c,base:s.upperBase!,crown:s.upperCrown!,eave:high,mode:'upper',face:panels,sign:true},lod)
 g.pin(0,s.upperBase!-.089,0,W,.183,D,p.red2,Tex.Wood)
 yield
 roof(g,b,{w:W,d:D,e:s.upperOverhang!,y:high,top:12.777,up:1.064,sweep:.259,spring:.564,
    inset:.995,ceramics:upperTiles,guard:honghwaGuard},lod)
}
