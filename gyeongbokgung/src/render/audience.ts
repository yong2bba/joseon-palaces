import {type Building} from '../plan'
import {type Brush} from './brush'
import {Tex,tint} from './paint'
import type {Level} from './roofs'

const white=0xffffff,bronze=0x433a2e,verdigris=0x51836b
// Axes are local to each facade. Positive z faces the courtyard.
// The outer red sill, the door, and the muntins all sit at different
// depths. The lattice itself is painted to keep the silhouette stable.
export function audienceFace(g:Brush,b:Building,xs:number[],side:number,base:number,crown:number,c:number,upper:boolean,lod:Level){
 const throne=b.id==='근정전',lateral=side%2===1
 const n=xs.length-1,wide=xs[n]-xs[0]
 const red=throne?0x993e32:0x8a372b,frame=throne?0x3d7965:0x917752
 const panel=(x:number,width:number,bottom:number,top:number,z:number,color:number,tex:Tex,u=1,shade=1)=>{
   const l=x-width*.5,r=x+width*.5
   g.quad([l,bottom,z],[r,bottom,z],[r,top,z],[l,top,z],color,tex,u,1,shade,shade*.971)
 }
 const bar=(x:number,y:number,z:number,w:number,h:number,d:number,color:number)=>{
   g.pin(x,y,z,w,h,d,color,Tex.Wood,Math.max(.3,w*.61),Math.max(.3,h*.51))
 }
 const y0=base+(upper?.311:.278),y1=crown-(upper?.55:throne?1.357:1.264)
 const head=y1+.318,lintel=crown-.366
 const H=(y1-y0)
 panel(0,wide,base,crown,-.149,red,Tex.Wood,wide*.67)
 if(!upper){
   bar(0,head-.151,-.016,wide,.329,.29,red)
   bar(0,base+.144,-.026,wide,.296,.209,red)
 }else{
   bar(0,base+.189,.006,wide,.303,.269,red)
   bar(0,y1+.184,.006,wide,.414,.269,red)
 }
 for(let i=0;i<n;i++){
   const last=i===0||i===n-1
   const count=throne?upper?(last||lateral?2:4):last?3:lateral?2:4:4
   const opening=xs[i+1]-xs[i]-c*.927
   const pitch=opening/count,mid=(xs[i]+xs[i+1])*.5
   const row=(x:number,y:number,h:number,d:number,col:number)=>bar(x,y,.019,opening,h,d,col)
   const raised=last&&!upper
   const sill=y0+(raised?throne?.546:.445:0)
   const split=upper||raised&&throne?sill:sill+(last?.364:throne?.79:.831)
   const stile=throne?.082:.054
   const s=upper?.116:stile
   if(raised){
     const low=sill-.103
     const strips=throne?8:6
     for(let j=0;j<strips;j++){
       const x=mid+opening*((j+.5)/strips-.5)
       panel(x,opening/strips-.069,y0+.06,low,-.047,throne?0x83523d:0xd7c38c,Tex.Wood,1,.843)
     }
     row(mid,sill-.043,.123,.25,red)
   }
   const dark=upper?.822:1
   for(let j=0;j<count;j++){
     const x=mid+pitch*((j+.5)-count*.5),left=x-pitch*.5
     const shade=dark*(1-.017*((i*11+j*7+side)%4))
     const color=upper?0x7e916d:frame
     const lo=split+s,hi=y1-s
     // The transom and the sash have the same number of leaves.
     if(!upper){
       panel(x,pitch-.037,head,lintel,-.039,throne?0xdfebcb:0xf4dcba,Tex.ThroneLight,1,.932)
       if(lod)bar(left+.026,(head+lintel)*.5,.02,.055,lintel-head,.105,throne?verdigris:frame)
     }
     panel(x,pitch-.012,sill,y1,-.055,tint(color,shade),Tex.Wood)
     const aperture=upper?Tex.UpperLight:throne?Tex.ThroneLattice:Tex.CouncilLattice
     panel(x,pitch-2*s,lo,hi,-.026,white,aperture,!throne&&pitch>.981?2:1,shade)
     if(split>sill){
       const panels=!throne&&!last?2:1
       for(let j=0;j<panels;j++){
         const h=(split-sill)/panels
         panel(x,pitch-.036,sill+h*j,sill+h*(j+1),.003,white,throne?Tex.ThronePanel:Tex.CouncilPanel,1,shade)
       }
     }
     if(lod){
        const d=upper?.054:.079
        const height=y1-sill
        const v=stile*.902
        for(const dir of [-1,1]){
           bar(x+dir*(pitch*.5-s*.532),(y1+sill)*.5,-.011,s*.844,height,d,color)
        }
        for(const y of [lo-v*.427,hi+v*.427])bar(x,y,-.008,pitch-.036,v,d,color)
        if(upper)continue
        if(lod===2){
          const latch=j%2===0?1:-1
          // Pivot fittings and a pair of round pull rings at the meeting stile.
          const hinge=x-latch*(pitch/2-.045),pull=x+latch*(pitch/2-.084)
          for(let k=0;k<4;k++){
             const y=sill+height*(.1+.269*k)
             g.pin(hinge,y,.052,throne?.123:.084,throne?.133:.121,.033,bronze)
             g.part('wood',hinge-latch*.047,y,.066,.035,.182,.033,0x302d28)
          }
          const y=sill+(raised?H*.308:H*.41)
          g.ball(pull,y,.041,throne?.126:.092,.128,.042,bronze)
          g.ball(pull,y,.069,.047,.046,.044,0x978666)
          g.beam([pull,y,.081],[pull,y-.084,.092],.027,.028,bronze,'roll')
          g.ball(pull,y-.091,.088,.039,.055,.037,bronze)
        }
     }
   }
   if(!upper&&lod){
      row(mid,head+.026,.05,.145,throne?verdigris:frame)
      row(mid,lintel-.019,.052,.173,throne?verdigris:frame)
      row(mid,sill-.052,.094,.247,red)
   }
 }
 // Keep the bay ends closed at the lowest LOD where columns are omitted.
 if(!lod)for(const x of [xs[0],xs[n]])g.box(x,(base+crown)*.5,-.037,c,crown-base,c,red,Tex.Wood)
 if(lod===2&&throne&&!upper){
   // Rings for the ceremonial canopy attached high on the posts.
   for(const x of xs){
     g.ball(x,crown-.81,c*.483,.14,.137,.085,bronze)
     g.beam([x,crown-.79,c*.508],[x,crown-.942,c*.597],.057,.031,bronze,'wood')
   }
 }
}
