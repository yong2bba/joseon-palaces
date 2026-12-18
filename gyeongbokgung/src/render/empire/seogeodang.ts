import {known,span,type Building} from '../../plan'
import type {Brush} from '../brush'
import {arm,blind,lattice,longLeaf} from '../carvings/seogeo'
import {hung} from '../carvings/domestic'
import {pinHinge,windowPull} from '../carvings/fittings'
import {doorRing} from '../carvings/hardware'
import {mangwa} from '../carvings/eaves'
import {court} from '../courts'
import {paint as p,Tex,tint} from '../palette'
import {roof,type Level} from '../roofs'
import {royalTablet} from '../tablet'
import {frame,type Frame} from '../timber'
import {plane,arch,glass} from './joinery'

const {PI,abs,sin,cos}=Math
const oak=0x734326,pine=0x8b552e,shade=0x4f2c1d,stain=0x643722
const paper=0xffeed1,iron=0x40302c,clay=0xc5ab94
const axis=-9.685
type Face=NonNullable<Frame['face']>

function windows(g:Brush,x:number,w:number,y:number,h:number,z:number,n:number,lod:Level,
                 form:typeof lattice=lattice){
 if(!lod){
    g.box(x,y+h/2,z,w,h,.093,0xd7b596,form===lattice?Tex.WarmScreen:Tex.LiftingDoor,n,1)
    return
 }
 const s=w/n
 for(let j=0;j<n;j++){
    const u=x+s*(j+.5-n/2)
    g.part(lod===2?form.near:form.far,u,y,z+(j%2)*.007,s-.006,h,1,paper)
    if(lod===2){
       if(!j||j===n-1)for(const t of [.157,.863])pinHinge(g,u+(j?1:-1)*s*.471,
          y+h*t,z+.046,.292,true)
       if(abs(j+.5-n/2)===.5)windowPull(g,x+(j+.5-n/2)*.098,y+h*.465,z+.044,.374,true)
    }
 }
 for(const k of [-1,1])g.pin(x+w*.5*k,y+h/2,z,.049,h+.016,.128,stain,Tex.Wood)
 for(const b of [y,h+y])g.pin(x,b,z-.013,w+.094,.08,.19,pine,Tex.Wood,w,.2)
}

// Square post and slightly battered stone foot. The raised wooden
// floor sits higher than the bases of the exterior lattice panels.
function timber(g:Brush,x:number,z:number,y:number,hi:number,d:number,lod:Level,foot=0){
 if(foot){
    g.pin(x,y+foot*.5,z,d+.183,foot,d+.194,p.slab,Tex.Granite,.37,.41)
    if(lod)g.pin(x,y+foot-.035,z,d+.212,.068,d+.223,p.stone,Tex.Granite)
 }
 const r=y+foot
 g.part('cube',x,(hi+r)*.5,z,d,hi-r,d,tint(oak,1+.056*sin(x*7+z*1.4)),Tex.Post)
 if(lod===2)for(const k of [-1,1]){
    g.pin(x+k*d*.435,(hi+r)*.5,z+d*.5,.012,hi-r,.005,stain,Tex.Wood)
 }
}
const posthead:NonNullable<Frame['support']>=(g,b,xs,w,hi,eave,c,lod,plain,lateral)=>{
 const h=eave-hi,lo=hi-.073
 g.pin(0,hi+.217,-.044,w+c,h+.222,.193,stain,Tex.Wood,w*.427,1)
 g.pin(0,lo+.031,.034,w+c,.227,.265,oak,Tex.Wood,w*.671,1)
 if(!lod)return
 const z=h>.48?.227:.148
 g.pin(0,eave-.126,z,w+c*1.67,.161,.23,oak,Tex.Wood,w*.643,1)
 g.pin(0,eave-.038,z-.02,w+c*2.1,.088,.292,pine,Tex.Wood,w*.68,1)
 for(const [i,x] of xs.entries()){
    if(!lateral&&x===xs[0]&&hi<5)continue
    if(lod===2){
       g.part(arm.near,x,hi-.161,.122,.956,h/.597,1,0xfff3e7)
       g.pin(x,hi+.133,.18,c*.844,.167,.433,oak,Tex.Post)
       g.pin(x,eave-.176,.285,.293,.133,.225,pine,Tex.Wood)
    }else if(i%2===0)g.pin(x,hi+.076,.109,c*.771,h,.326,oak,Tex.Wood)
 }
}

// The pair of front halls has lifted leaves. The recess is limited to
// the depth of the porch. No walking surface passes the front sill.
function opening(g:Brush,x:number,w:number,y:number,lod:Level){
 const d=1.69,z=-d+.047,hi=3.928
 g.pin(x,y-.103,-.809,w,.198,1.946,pine,Tex.Wood)
 g.floor(x,y+.001,-.931,w,1.973,0xccaa8b,Tex.Maru,3.1,2)
 g.pin(x,(y+hi)*.5,z-.106,w,hi-y,.187,0x231912,Tex.Wood)
 g.pin(x,hi+.043,-.841,w,.134,1.793,shade,Tex.Wood)
 if(!lod)return
 for(let k=0;k<4;k++){
    const u=x+(k-1.5)*(w-.304)/4
    if(lod===2)hung(g,u,3.664,.059,(w-.33)/4,1.75,true)
    else g.pin(u,3.684,-.796,(w-.311)/4,.153,1.68,shade,Tex.Wood)
 }
 // The shutter pair nearest each room is held by square metal hooks.
 for(const k of [-1,1]){
    g.pin(x+k*(w-.238)*.5,(y+hi)/2,z,.102,hi-y,.163,stain,Tex.Wood)
    if(abs(x+k*w/2)>1){
       g.pin(x+k*(w-.071)*.5,(hi+y)/2,-.833,.067,hi-y,1.623,oak,Tex.Wood)
    }
    if(lod===2){
       g.pin(x+k*w*.361,3.766,.036,.021,.326,.022,iron,Tex.Iron)
       g.pin(x+k*w*.361,3.587,-.016,.031,.039,.188,iron,Tex.Iron)
    }
 }
 g.pin(x,2.417,z,w-.305,1.31,.041,0x958270,Tex.Hanji)
 for(let k=0;k<5;k++){
    const u=x+(w-.282)*(k/4-.5)
    g.pin(u,2.439,z+.041,.055,1.447,.062,shade,Tex.Wood)
 }
 g.pin(x,3.421,z+.02,w-.234,.731,.085,0x956541,Tex.Fret,8.5,2.48)
 g.pin(x,3.092,z+.044,w-.234,.089,.133,stain,Tex.Wood)
 if(lod===2)for(let k=1;k<5;k++)g.pin(x,y-.071,k*.047-.038,w-.277,.065,.04,oak,Tex.Wood)
}

function skirt(g:Brush,l:number,r:number,base:number,h:number,z:number,n:number){
 const w=(r-l)/n
 g.pin((r+l)/2,base+h/2,z,r-l,h,.044,stain,Tex.Wood,(r-l)/.921,.35)
 for(const m of [base,base+h])g.pin((r+l)/2,m,z+.034,r-l,.043,.044,oak,Tex.Wood)
 for(let j=0;j<=n;j++){
    const x=l+w*j
    g.pin(x,base+h/2,z+.038,.041,h,.047,pine,Tex.Wood,.103,.332)
    if(j)g.pin(x-w/2,base+h/2,z+.021,w-.071,h-.068,.014,oak,Tex.Wood,.373,.272)
 }
}

const lower:Face=(g,b,f,xs,side,lod,c)=>{
 const r=f.base,h=f.crown
 if(side===3)return // This side is enclosed within the old brick return.
 const rear=side===2
 for(const [j,x] of xs.entries()){
    if(!side&&!j||rear&&j===8)continue
    if(side===1&&(j===0||j===xs.length-1))continue
    timber(g,x,0,r,h,c,lod,.375)
 }
 for(let j=0;j<xs.length-1;j++){
    if(!side&&!j||rear&&j===7)continue
    const l=xs[j],u=xs[j+1],w=u-l,x=(l+u)/2
    const wide=w>2
    g.pin(x,r+.188,-.046,w,.376,.355,0xb8aa99,Tex.Granite,w*.612,.31)
    g.pin(x,r+.443,-.046,w,.159,.354,shade,Tex.Wood,w*.446,.227)
    if(!side&&abs(x)<2){
       opening(g,x,w,r+.63,lod)
       g.pin(x,r+.163,.263,w-.462,.165,.412,p.slab,Tex.Granite)
       continue
    }
    const deep=rear&&abs(x)>2&&wide
    const short=rear&&abs(x)<2||!wide
    const y=r+(deep?.722:short?.983:.913)
    const head=short?3.699:3.742
    const start=r+.484
    g.pin(x,(h+start)*.5,-.139,w-.207,h-start,.129,shade,Tex.Wood)
    g.pin(x,(start+y)/2,.016,w-.22,y-start,.134,oak,Tex.Wood)
    if(lod)skirt(g,l+.151,u-.151,start+.019,y-start-.05,.094,wide?6:4)
    windows(g,x,w-c-.118,y,head-y,-.006,wide?4:2,lod,wide?lattice:longLeaf)
 }
}
const upper:Face=(g,b,f,xs,side,lod,c)=>{
 if(side===3)return
 const y=f.base
 const span=side===1?[-1.825,1.825]:xs
 for(const x of span)if(side!==1)timber(g,x,0,y-.167,f.crown,c,lod)
 for(let j=1;j<span.length;j++){
    const l=span[j-1],u=span[j],x=(l+u)*.5,w=u-l
    g.pin(x,y+.647,-.065,w,1.962,.065,shade,Tex.Wood)
    g.pin(x,y+.014,.014,w,.232,.255,oak,Tex.Wood)
    windows(g,x,w-c-.132,y+.14,1.107,.051,side===1?6:4,lod,longLeaf)
 }
}

// Ledger no. 88 lists a 3.1 by 18.2 shaku rear maru between shallow
// projecting rooms. Post boots and the short rail follow photos 6643–44.
function rear(g:Brush,b:Building,lod:Level){
 plane(g,b,0,-3.515,PI)
 const y=b.platform+.63,z=.939
 g.pin(0,y-.107,z*.5,16.616,.19,z,oak,Tex.Wood)
 g.pin(0,y-.083,z,16.644,.163,.174,pine,Tex.Wood,6.7,.121)
 for(const k of [-3,-2,-1,1,2,3]){
    const x=k*2.76
    g.pin(x,b.platform+.107,z-.091,.286,.264,.283,p.slab,Tex.Granite)
    g.pin(x,y-.256,z-.091,.175,.289,.167,pine,Tex.Post)
    g.pin(x,2.803,z-.033,.155,2.3,.171,oak,Tex.Post)
    if(lod){
       g.pin(x,y-.058,z,.221,.265,.218,iron,Tex.Iron)
       if(lod===2)for(const dx of [-1,1])for(const dy of [-1,1])
          g.ball(x+dx*.072,y-.054+dy*.087,z+.113,.016,.014,.012,stain,Tex.Iron)
    }
 }
 for(let i=0;i<2;i++)for(const s of [-1,1]){
    const x=s*(i+1.5)*2.76
    g.pin(x,y+1.061,.019,2.713,2.172,.08,shade,Tex.Wood)
    g.pin(x,y+.056,z,2.684,.129,.146,oak,Tex.Wood)
    windows(g,x,2.533,y+.183,1.741,z,4,lod)
    g.pin(x,y+2.04,z*.5,2.766,.223,z+.161,stain,Tex.Wood)
 }
 for(const [l,r,n] of [[-2.672,-2.02,2],[-.783,2.672,9]]){
    g.pin((l+r)/2,y+.264,z,r-l,.057,.074,oak,Tex.Wood)
    g.pin((l+r)/2,y+.193,z,r-l,.031,.049,stain,Tex.Wood)
    if(!lod)continue
    for(let j=0;j<=n;j++){
       const x=l+j*(r-l)/n,post=!j||j===n
       g.pin(x,y+.158,z,post?.077:.042,post?.412:.233,.057,post?pine:iron,post?Tex.Wood:Tex.Iron)
       for(const h of [.038,.256]){
          g.pin(x,y+h,z+.008,.118,.07,.082,iron,Tex.Iron)
          if(lod===2)for(const k of [-1,1])g.ball(x+.036*k,y+h,z+.051,.009,.009,.009,0xa69a8c,Tex.Iron)
       }
    }
 }
 if(!lod)return
 for(let j=0;j<15;j++)g.pin((j-7)*.357,y-.019,.467,.154,.191,.943,oak,Tex.Wood)
 for(const s of [-1,1])for(const i of [1,3]){
    const dir=s*(i===3?1:-1)
    plane(g,b,s*i*2.76,-3.988,dir*PI/2)
    windows(g,0,.779,y+.131,1.815,0,2,lod)
 }
}

// The westernmost room extends through both slopes. A low segmental
// head, sill course and two shutters face the stone terrace.
function endLight(g:Brush,lod:Level){
 const w=.932,z=.094,y=7.296,r=.284
 g.pin(0,5.127,-.014,2.81,2.24,.253,clay,Tex.Brick,2.34,2.95)
 for(const d of [-1,1]){
    const width=(2.81-w)/2
    g.pin(d*(2.81-width)/2,(6.2+7.957)/2,-.014,width,1.757,.253,clay,Tex.Brick,width*.854,2.284)
 }
 arch(g,0,-.014,w,y,7.957,r,.253,lod,clay,Tex.Brick,0xd2c8ae)
 g.pin(0,6.912,-.18,w,1.442,.123,0x51362b,Tex.Wood)
 g.pin(0,6.21,z,1.199,.106,.237,p.stone,Tex.Granite)
 if(!lod)return
 glass(g,0,6.24,-.09,w,1.34)
 windows(g,0,.851,6.284,1.023,.004,2,lod,blind)
 for(let i=0;i<=6;i++){
    const a=PI*i/6
    g.beam([0,y,.002],[cos(a)*w*.5,y+sin(a)*r,.002],.025,.021,stain,'cube',Tex.Wood)
 }
}

function gable(g:Brush,x:number,z:number,y:number,top:number,run:number,spring:number,lod:Level){
 const half=1.405
 // The outer board has depth normal to the steep rake. Set the
 // masonry and the board below the pans, including the mitre at the top.
 const recess=lod?.129:.031
 for(const sign of [-1,1]){
    const at=(u:number,h?:number):[number,number,number]=>{
       const t=1-u/run
       return [x+sign*u,h??y+(top-y)*t*(spring+(1-spring)*t)-recess,z]
    }
    for(let j=0;j<7;j++){
       const u=j*half/7,v=u+half/7
       const row=(p:[number,number,number])=>g.vertex(p,[0,0,Math.sign(z)],clay,Tex.Brick,
           (p[0]-x+half)/1.174,(p[1]-y+.034)/.79,.901)
       const a=row(at(u,y-.034)),b=row(at(v,y-.034)),c=row(at(v)),d=row(at(u))
       if(Math.sign(z)===sign)g.face(a,b,c,d)
       else g.face(b,a,d,c)
       if(lod)g.beam(at(u),at(v),.073,.148,stain,'cube',Tex.Wood)
    }
 }
 g.pin(x,y-.029,z,2.866,.132,.158,oak,Tex.Wood)
}

function returnRoom(g:Brush,b:Building,lod:Level){
 const y=5.945
 for(const sign of [-1,1]){
    plane(g,b,axis,sign*3.529,sign>0?0:PI)
    endLight(g,lod)
    plane(g,b,axis-1.405*sign,0,-sign*PI/2)
    if(sign===1){
       g.pin(0,(b.platform+7.959)*.5,0,7.046,7.959-b.platform,.217,clay,Tex.Brick,5.64,9.091)
    }else{
       for(const k of [-1,1]){
          const x=k*2.683
          g.pin(x,y+.723,-.047,1.724,2.471,.163,stain,Tex.Wood)
          windows(g,x,1.378,6.132,1.039,.057,2,lod,longLeaf)
          g.pin(x,7.34,.044,1.706,.242,.195,pine,Tex.Wood)
          for(const d of [-1,1])timber(g,x+d*.747,0,5.884,7.885,.192,lod)
       }
    }
 }
 g.origin(b)
 // Brick firewall interrupts the ordinary east-west window range.
 g.pin(-8.337,3.602,0,.138,4.943,7.04,clay,Tex.Brick,4.693,5.847)
 g.pin(axis,2.624,-3.512,2.852,3.21,.245,clay,Tex.Brick,2.417,4.012)
 g.pin(axis,1.128,0,2.806,.585,7.225,p.stone,Tex.Blocks)
 g.pin(axis,7.54,0,2.913,.484,7.113,stain,Tex.Wood)
 for(const d of [-1,1]){
    gable(g,axis,d*3.642,7.8,9.947,2.517,.558,lod)
    gable(g,axis,d<0?-5.196:11.281,4.59,5.586,3.145,.696,lod)
    if(lod){
       mangwa(g,axis,10.043,d*3.993,d>0?0:PI,lod===2)
       mangwa(g,axis,5.682,d<0?-5.495:11.456,d>0?0:PI,lod===2)
    }
 }
}

// One continuous roof is made by the main hall. This part carries its
// own three bays of wall and the fire stop facing the other courtyard.
export function* westWing(g:Brush,b:Building,lod:Level){
 const h=b.platform,e=b.survey!.eave!,w=b.width,d=b.depth,upper=e+(lod?0:.162)
 g.origin(b)
 g.pin(0,(h-.296)/2,0,w,h+.296,d+.016,p.granite,Tex.Blocks,w*.426,.718)
 g.pin(0,h-.143,0,w+.04,.275,d+.121,p.slab,Tex.Granite)
 g.box(0,(upper+h)/2,-d/2,w,upper-h,.163,clay,Tex.Brick,w/1.212,4.456)
 g.pin(-w/2,(h+upper)/2,0,.184,upper-h,d,clay,Tex.Brick,2.317,4.557)
 g.pin(0,(upper+4.041)*.5,d*.5,w,upper-4.041,.234,oak,Tex.Wood)
 yield
 const xs=span(b.grid[0])
 for(const u of xs)timber(g,u,d/2,h,e,.265,lod,.299)
 for(let j=0;j<3;j++){
    const l=xs[j],r=xs[j+1],x=(l+r)/2
    const w=r-l-.331
    g.pin(x,2.557,d*.5-.136,w+.212,3.051,.178,stain,Tex.Wood)
    if(j===0){
       for(const k of [-1,1]){
          g.box(x+k*w/4,2.67,d/2,w*.497,2.272,.142,pine,Tex.Wood,1,2)
          for(let i=0;i<3;i++)g.pin(x+k*w/4,1.991+.677*i,d/2+.08,w*.378,.545,.036,oak,Tex.Wood)
          if(lod)doorRing(g,x+k*.093,2.56,d/2+.109,.532,0,lod===2)
       }
    }else{
       windows(g,x,w,1.961,1.694,d/2,4,lod)
       g.pin(x,1.687,d/2,w,.443,.119,pine,Tex.Wood)
       if(lod)skirt(g,l+.17,r-.17,1.499,.382,d/2+.064,6)
    }
    g.pin(x,3.914,d/2,r-l,.313,.214,oak,Tex.Wood)
 }
 g.pin(0,4.326,d/2+.183,w+.112,.218,.243,oak,Tex.Wood)
 if(lod)for(const x of xs)g.part(lod===2?arm.near:arm.far,x,3.761,d*.5+.122,.936,1,1,0xfff5da)
}

export function* seogeodang(g:Brush,b:Building,lod:Level){
 const s=b.survey!,x=span(b.grid[0]),z=span(b.grid[1])
 const [w,d]=s.upper!,extension=known(s.crossWing!)
 const top=s.upperBase!,e=s.eave!,h=s.upperEave!
 court(g,b,lod)
 yield
 frame(g,b,{x,z,base:b.platform,crown:4,eave:e,mode:'hall',customPosts:true,face:lower,support:posthead},lod)
 rear(g,b,lod)
 yield
 g.origin(b)
 frame(g,b,{x:x.slice(1,-1),z:[-d/2,d/2],base:top,crown:s.upperCrown!,eave:h,mode:'upper',
    customPosts:true,face:upper,support:posthead},lod)
 returnRoom(g,b,lod)
 if(lod){
    royalTablet(g,b,-1.38,7.323,d/2+.213,lod)
    const [u,hanja,tablet]=s.boards![0]
    royalTablet(g,{...b,hanja,survey:{...s,tablet}},u,3.326,2.018,lod)
 }
 yield
 const cross={axis,width:extension.depth}
 roof(g,b,{w:b.width,d:b.depth,y:e,top:5.586,e:s.overhang!,natural:true,spring:.696,
    skirt:[w-.234,d-.128],crossWing:{...cross,run:3.145,back:-5.495,front:11.456}},lod)
 yield
 roof(g,b,{w,d,y:h,e:s.upperOverhang!,top:9.947,natural:true,spring:.558,
    inset:.548,gable:.344,sweep:.299,up:.398,crossWing:{...cross,run:2.517,back:-3.993,front:3.993}},lod)
}
