import {span,type Building} from '../../plan'
import type {Brush} from '../brush'
import {Tex,paint as p} from '../palette'
import {frame,column,supports,type Frame} from '../timber'
import {roof,underGable,type Level} from '../roofs'
import {court} from '../courts'
import {approach,door} from './east-gates'

const {PI}=Math,white=0xffffff
// Restored Sungjeongmun (gg-4 15,17). Low grey brick skirt and two
// vermilion panels. The side appears behind the open leaves in winter.
const sides:NonNullable<Frame['face']>=(g,b,f,xs,i,lod)=>{
 if(!(i%2))return
 const h=b.columnHeight,y=b.platform
 for(let j=1;j<xs.length;j++){
    const l=xs[j-1],w=xs[j]-l,x=l+w/2
    g.box(x,y+.173,0,w,.347,.266,0x8c8680,Tex.Brick,w*.713,.429)
    g.box(x,y+(h+.329)/2,0,w,h-.329,.172,0xbc6152,Tex.Plaster,1.753,1.896)
    if(!lod)continue
    for(const v of [.393,h*.514,h-.217])g.pin(x,y+v,0,w,.132,.25,p.red2,Tex.Wood)
    for(const k of [-1,1]){
       for(const v of [.477,h*.514-.092,h*.514+.092,h-.297])
          g.pin(x,y+v,.094*k,w,.036,.032,0xf3ad93,Tex.Wood)
       for(const t of [-1,1])g.pin(x+(w/2-.201)*t,y+h*.5,.094*k,.024,h*.827,.028,0xf3ad93,Tex.Wood)
    }
 }
}

// In the period sketch the aperture is filled by three paired doors.
// The restoration provides the beam, rafter and transom pattern.
function openRafters(g:Brush,b:Building,lod:Level,xs:number[]){
 const s=b.survey!,e=s.eave!-.035,c=b.columnHeight+b.platform
 const D=b.depth/2,r=s.ridgeSection![0]-.977
 const a=D*.532,centre=(r-e)*.425+e
 // The ridge beam and its short posts end under the two gables.
 // At the ends the ceiling fans back down towards the side purlins.
 const W=b.width/2,G=underGable(b)
 g.pin(0,r-.098,0,2*G,.332,.331,white,Tex.BeamMiddle,4,1)
 for(const k of [-1,1]){
    g.pin(0,e-.16,k*(D-.214),b.width+.088,.236,.241,white,Tex.BeamMiddle,4,1)
    g.pin(0,centre-.166,k*a,G*2+.38,.266,.262,white,Tex.BeamMiddle,4,1)
    const H=e-.091
    const pitch=(x:number,z:number,t:number,y:number,q:number)=>{
       g.quad([-q,t,z],[q,t,z],[G,y,x],[-G,y,x],0xf3eadb,Tex.Plaster,3.113,1.634)
       const n=lod===2?Math.round(2*G/.223):24
       for(let i=0;i<n;i++){
          const u=(2*i+1)/n-1
          g.beam([u*q,t-.035,z],[u*G,y-.029,x],.137,.147,i%2?0x478674:0x4e8d73,'roll')
       }
    }
    pitch(k*a,k*D,H,centre,W)
    pitch(0,k*a,centre,r,G)
    g.tri([k*G,r,0],[k*G,centre,-a],[k*G,centre,a],0xdab28a,Tex.Plaster)
    g.quad([k*G,centre,-a],[k*G,centre,a],[k*W,H,D],[k*W,H,-D],0xe1d6bb,Tex.Plaster,1,2.1)
    const n=lod===2?20:12
    for(let i=0;i<n;i++){
       const u=(2*i+1)/n-1
       g.beam([k*G,centre-.093,a*u],[k*W,H-.089,D*u],.125,.131,0x4e9178,'roll')
    }
 }
 for(const u of xs){
    g.pin(u,c+.694,0,.331,.482,2*D+.229,white,Tex.HeadBeam,1.523,1)
    g.pin(u,c+.392,0,.306,.135,2*D-.076,p.green,Tex.Wood)
    if(Math.abs(u)>G)continue
    g.pin(u,centre-.6,0,.299,.338,2*a+.385,white,Tex.BeamMiddle,1,2)
    g.pin(u,(centre+r)/2-.497,0,.273,r-centre+.076,.314,white,Tex.Meoricho)
    for(const k of [-1,1]){
       const z=k*a,h=(centre-.6)-(c+.773)
       g.pin(u,c+.72+h/2,z,.342,h+.092,.378,white,Tex.Meoricho)
       g.pin(u,centre-.31,z,.329,.184,.884,white,Tex.Cheomcha)
       g.pin(u,r-.351,k*.263,.288,.236,.59,white,Tex.Cheomcha)
       if(lod===2)for(const t of [-1,1]){
          g.pin(u+.173*t,c+.764,k*D*.716,1.797,.411,.027,white,Tex.WestLotus,1,1,-t*PI/2)
          g.pin(u+.177*t,c+.947,k*D*.312,.037,.391,1.06,white,Tex.BeamMiddle)
       }
    }
 }
}


// The restored upper and lower ties show a broad unpainted green
// centre, a lotus painted at each post and stepped coloured bands.
const prop:typeof supports=(g,b,xs,w,hi,eave,c,lod,plain,lateral)=>{
 supports(g,b,xs,w,hi,eave,c,lod,plain,lateral)
 if(!lod||b.bracket!=='dapo')return
 const t=Math.min(.309*Math.max(.732,Math.min(c/.559,1.184)),.196*(eave-hi))
 for(let j=1;j<xs.length;j++){
    const l=xs[j-1]+c*.29,r=xs[j]-c*.29,d=(r-l)*.29
    for(const k of [-1,1]){
       for(let a=0;a<2;a++){
          const z=k*c*(k===1?.598:.589)+.042*a*k
          const y=hi+t*(1.131*a-.749),h=(a?.773:1.093)*t
          const band=(u:number,v:number,col:number,tex:number)=>{
             g.quad([u,y,z],[v,y,z],[v,y+h,z],[u,y+h,z],col,tex,1,1,.909)
          }
          band(l,l+d,0xf5f9f4,Tex.WestLotus);band(r,r-d,0xf5f9f4,Tex.WestLotus)
          band(l+d,r-d,0x5c9886,Tex.Wood)
          if(lod===2)for(const m of [.06,.93])g.pin((l+r)/2,y+h*m,z+.004*k,r-l,h*.087,.012,0x803328)
       }
    }
 }
}

export function structure(g:Brush,b:Building,lod:Level,support:NonNullable<Frame['support']>=prop){
 const s=b.survey!,base=b.platform,crown=base+b.columnHeight,eave=s.eave!
 const x=span(b.grid[0]),z=span(b.grid[1])
 frame(g,b,{x,z,base,crown,eave,mode:'passage',customPosts:true,sign:true,face:sides,support},lod)
 for(const u of x)for(const v of z)column(g,u,v,base,b.columnHeight,s.postWidth!,false,lod,false,true,false,s.postBase)
 door(g,b,x,lod)
 if(lod)openRafters(g,b,lod,x)
}

export function* geonmyeong(g:Brush,b:Building,lod:Level){
 const s=b.survey!,B=b.platform+.045,w=b.width+.444
 court(g,b,lod,approach)
 for(const k of [-1,1]){
    g.floor(w*.25*k,B,0,w/2,b.depth+.812,0xc7bba2,Tex.Paving,4.5,5.5)
    if(lod)g.pin(k*1.882,B-.07,0,.213,.159,b.depth+.834,0xd5c7b4,Tex.Granite,.137,4.31)
 }
 yield
 structure(g,b,lod)
 yield
 roof(g,b,{w:b.width,d:b.depth,e:s.overhang!,y:s.eave!,top:s.ridgeSection![0]-.536,inset:s.inset,gable:.438},lod)
}

export function* sungjeongmun(g:Brush,b:Building,lod:Level){
 const s=b.survey!,H=b.platform
 court(g,b,lod)
 // Three parallel strips of smaller granite flags, a single sill.
 const x=span(b.grid[0])
 for(let i=0;i<3;i++){
    const w=x[i+1]-x[i],u=x[i]+w/2
    for(const k of [-1,1])g.floor(u,H+.012,2.116*k,w-.021,3.998,0xd8cbb8,Tex.Paving,3.56,4.388)
    g.pin(u,H+.051,0,w,.101,.287,p.red2,Tex.Wood,2,1)
 }
 yield
 structure(g,b,lod)
 yield
 roof(g,b,{w:b.width,d:b.depth,e:s.overhang!,y:s.eave!,top:s.ridgeSection![0]-.523,inset:s.inset,gable:.411,spring:.489},lod)
}
