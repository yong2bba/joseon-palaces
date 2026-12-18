import {span,type Building} from '../plan'
import type {Brush} from './brush'
import {samtaegeuk} from './carvings/samtaegeuk'
import {court} from './courts'
import {paint as p,Tex} from './palette'
import {overhang,roof,type Level} from './roofs'
import {frame,type Frame} from './timber'
const white=0xffffff

// A tier of red shutters, cut up along the upper (inset) post grid.
// The middle lines of the five front bays are the axes of the tall posts.
const shutters:NonNullable<Frame['face']>=(g,b,f,xs,side,lod,c)=>{
 const y=f.base,h=f.crown-y,w=xs.at(-1)!-xs[0],hi=f.crown-.181,lo=y+.316
 g.box(0,y+h/2,-.171,w,h,.167,0x762b1a,Tex.Wood,w*.52,h*.38)
 for(let i=1;i<xs.length;i++){
    const l=xs[i-1]+c*.416,r=xs[i]-c*.416,n=(side%2?2:i===1||i===5?2:4)
    const unit=(r-l)/n
    for(let j=0;j<n;j++){
       const u=l+(j+.5)*unit,a=unit-.114,k=hi-lo
       g.box(u,(hi+lo)/2,-.046,a,k,.096,j%2===0?0xac3a28:0xa33926,Tex.Wood,a*.527,.86)
       if(lod&&side!==2){
          const s=Math.min(k*.259,a*.355)
          g.part(samtaegeuk,u,(hi+lo)/2,.013,s,s,1,white)
       }
       if(lod===2){
          g.pin(u,(hi+lo)/2,.004,.014,k,.01,0x652318)
          for(const dir of [-1,1])g.pin(u+dir*a*.486,(hi+lo)/2,.018,.035,k,.032,p.red)
          for(const v of [lo+.074,hi-.074])g.pin(u,v,.019,a,.052,.061,p.rust,Tex.Wood)
       }
       if(lod&&j)g.pin(l+j*unit,(lo+hi)/2,-.004,.108,k+.059,.237,p.red2,Tex.Wood)
    }
 }
 if(lod)for(const a of [lo,hi])g.pin(0,a,.007,w,.141,.265,p.red2,Tex.Wood)
}
// Filled flanks at Donhwamun. On the inside, the open lower half of the
// outer bay houses its own narrow timber stair. The central row of posts
// is omitted at the outside wall, leaving the four full-height shafts.
const flank:NonNullable<Frame['face']>=(g,b,f,xs,side,lod,c)=>{
 const pass=b.survey?.passages
 if(!pass&&!(side%2))return
 const y=f.base,h=f.crown-y
 const close=(x:number,w:number,z:number,inside=false)=>{
    g.box(x,y+h*.5,z-.136,w,h,.194,inside?0x803025:0xc25039,Tex.Wood,w*.571,h*.288)
    if(!lod)return
    g.pin(x,y+.387,z-.063,w,.757,.252,p.stone,Tex.Blocks,w*.302,.513)
    for(let j=0;j<=3;j++){
       const a=.779+(h-.941)*j/3
       g.pin(x,y+a,z,w,.189,.251,p.red2,Tex.Wood)
       if(lod===2)g.pin(x,y+a+.076,z+.126,w,.018,.027,0xc3643e)
    }
    if(lod===2)for(const s of [-1,1])g.pin(x+s*(w/2-c*.972),y+h/2,z-.029,.146,h,.303,p.red2,Tex.Wood)
 }
 for(let i=1;i<xs.length;i++){
    if(pass&&!(side%2)&&i>pass[0]&&i<=pass[0]+pass[1])continue
    const x=(xs[i]+xs[i-1])/2,w=xs[i]-xs[i-1]
    const steps=side===2&&b.stories===2,parapet=steps?b.depth*.474:0
    close(x,w,-parapet)
    if(steps)for(const s of [-1,1]){
       g.pin(x+s*(w/2-.299),y+h/2,-parapet/2,.303,h,parapet,p.red2,Tex.Wood)
    }
 }
 if(side%2&&lod)g.pin(0,y+h/2,0,c*.358,h,c*.576,p.rust,Tex.Wood)
}

function loftStairs(g:Brush,b:Building,lod:Level){
 const blocks=b.survey?.court?.blocks
 if(!blocks)return
 const y=b.platform,d=b.depth*.5
 for(const [x,z,w,t] of blocks){
    const n=24,run=d+.056,l=z-t/2+.101,h=b.survey!.upperBase!-y
    g.pin(x,y+.122,z,w,.239,t,p.granite,Tex.Blocks)
    for(const dir of [-1,1]){
       const u=x+dir*(w*.5-.092)
       g.beam([u,y+.128,l],[u,y+h-.224,l+run],.168,.258,0x652d22,'cube',Tex.Wood)
       g.beam([u,y+.906,l],[u,y+h+.434,l+run-.048],.109,.115,0x52251c,'cube',Tex.Wood)
       g.pin(u,y+.679,l,.158,1.042,.158,0x753327,Tex.Wood)
       g.ball(u,y+1.234,l,.084,.076,.084,p.rust)
       if(lod===2)for(let i=1;i<n;i++){
          const a=i/n
          g.pin(u,y+.523+(h-.415)*a,l+run*a,.048,.782,.054,0x8a3923,Tex.Wood)
       }
    }
    for(let i=0;i<n;i++){
       const a=(i+.52)/n
       g.pin(x,y+.216+(h-.257)*a,l+run*a,w-.174,.088,.246,0x9e5341,Tex.Wood)
    }
 }
}
function ceiling(g:Brush,b:Building,xs:number[],lod:Level){
 const y=b.platform+b.columnHeight-.021,d=b.depth
 for(let i=1;i<xs.length;i++){
    const l=xs[i-1],r=xs[i],dx=r-l,n=Math.max(3,Math.round(dx/.618)),m=Math.round(d/.654)
    g.quad([l,y,d/2],[l,y,-d/2],[r,y,-d/2],[r,y,d/2],white,Tex.Coffer,m,n)
    if(lod===2)for(let j=1;j<n;j++)g.pin(l+dx*j/n,y-.041,0,.054,.082,d,0x2b614c,Tex.Wood)
 }
 if(lod===2){
    const m=Math.round(d/.654)
    for(let j=1;j<m;j++)g.pin(0,y-.043,d*(j/m-.5),b.width,.086,.045,0x5a8466)
 }
}
export function* portal(g:Brush,b:Building,lod:Level){
 const {width:w,depth:d,platform:base,survey}=b
 const x=span(b.grid[0]),z=span(b.grid[1]),e=overhang(b)
 const crown=base+b.columnHeight,lower=survey!.eave!,two=b.stories===2
 if(survey?.court)court(g,b,lod)
 yield
 frame(g,b,{x,z,base,crown,eave:lower,mode:'passage',face:flank,sign:!two},lod)
 if(lod){
    ceiling(g,b,x,lod)
    if(two)loftStairs(g,b,lod)
 }
 yield
 if(!two)return roof(g,b,{w,d,y:lower,top:b.height,e,gable:survey?.gable,inset:survey?.inset},lod)
 const {upper,upperBase:y,upperCrown:ec,upperEave:ee,upperOverhang:reach}=survey!
 const [W,D]=upper!
 roof(g,b,{w,d,y:lower,top:y!+.179,e,skirt:[W-.19,D-.19],up:.804,sweep:.466,spring:.448},lod)
 yield
 const align=(a:number[],L:number)=>[-L/2,...a.slice(1,-1),L/2]
 frame(g,b,{x:align(x,W),z:align(z,D),base:y!-.045,crown:ec!,eave:ee!,mode:'upper',sign:true,face:shutters},lod)
 yield
 roof(g,b,{w:W,d:D,y:ee!,top:b.height,e:reach!,up:1.038,sweep:.467,spring:.487,inset:1.055},lod)
}
