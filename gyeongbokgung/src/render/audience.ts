import type {Building} from '../plan'
import type {Brush} from './brush'
import {Tex,tint} from './paint'
import type {Level} from './roofs'
import {templeFlower,councilSash,fixedLight} from './carvings/sash'
import {cornerIron,crossIron,pinHinge,windowPull} from './carvings/fittings'
import {doorRing} from './carvings/hardware'

// Positive z faces the yard. Read the clear joinery dimensions separately
// from the post grid. Doorways are framed by a narrower pair of jambs.
export function audienceFace(g:Brush,b:Building,xs:number[],side:number,base:number,crown:number,c:number,upper:boolean,lod:Level){
 const throne=b.id==='근정전',lateral=side%2===1
 const n=xs.length-1,wide=xs[n]-xs[0],full=lod===2
 const red=throne?0x993e32:0x8a372b,frame=throne?0x759562:0xbe9d65
 const panel=(x:number,width:number,bottom:number,top:number,z:number,color:number,tex:Tex,u=1,shade=1)=>{
   const l=x-width*.5,r=x+width*.5
   g.quad([l,bottom,z],[r,bottom,z],[r,top,z],[l,top,z],color,tex,u,1,shade,shade*.971)
 }
 const bar=(x:number,y:number,z:number,w:number,h:number,d:number,color:number)=>{
   g.pin(x,y,z,w,h,d,color,Tex.Wood,Math.max(.3,w*.61),Math.max(.3,h*.51))
 }
 const y0=base+(upper?.311:throne?.395:.334)
 const y1=upper?crown-.55:y0+(throne?2.962:2.73)
 const head=y1+(throne?.333:.291),lintel=head+(throne?.607:.608)
 panel(0,wide,base,crown,-.149,red,Tex.Wood,wide*.67)
 if(!upper){
   bar(0,(head+y1)*.5,-.014,wide,head-y1+.021,.29,red)
   bar(0,(y0+base)*.5,-.027,wide,y0-base+.016,.209,red)
   bar(0,(lintel+crown)*.5,-.012,wide,crown-lintel,.251,red)
 }else{
   bar(0,base+.189,.006,wide,.303,.269,red)
   bar(0,y1+.184,.006,wide,.414,.269,red)
 }
 for(let i=0;i<n;i++){
   const last=i===0||i===n-1,center=i===(n-1)/2
   const count=throne?upper?(last||lateral?2:4):last?3:lateral?2:4:4
   const bay=xs[i+1]-xs[i]
   const opening=upper?bay-c*.927:throne?last?4.249:lateral?2.49:center?5.808:5.366:center?4.752:2.364
   const pitch=opening/count,mid=(xs[i]+xs[i+1])*.5
   const row=(y:number,h:number,d:number,col:number)=>bar(mid,y,.019,opening+.137,h,d,col)
   const raised=last&&!upper
   const height=upper?y1-y0:throne?last?2.307:2.962:last?2.301:2.73
   const sill=y1-height
   const s=upper?.116:throne?.103:.063
   const hi=y1-s,lo=upper?sill+s:hi-(throne?last?2.098:2.071:1.815)
   const split=Math.max(sill,lo-s)
   if(raised){
     const low=sill-.103,strips=throne?8:6
     for(let j=0;j<strips;j++){
       const x=mid+opening*((j+.5)/strips-.5)
       panel(x,opening/strips-.059,y0+.033,low,-.047,throne?0x83523d:0xd7c38c,Tex.Wood,1,.843)
     }
     row(sill-.043,.123,.25,red)
   }
   if(!upper){
      const lights=throne?count:center?4:2
      for(let j=0;j<lights;j++){
         const span=opening/lights,x=mid+span*(j+.5-lights*.5)
         fixedLight(g,x,head+.051,-.021,span-.073,lintel-head-.102,throne,false,full)
         if(lod)bar(x-span*.5+.021,(head+lintel)*.5,.005,.063,lintel-head,.118,frame)
      }
      if(lod){
         row(head+.026,.05,.145,frame)
         row(lintel-.026,.052,.173,frame)
         row(sill-.052,.094,.247,red)
         for(const k of [-1,1]){
            const thick=(bay-opening-c*.798)*.5
            bar(mid+k*(opening+thick)*.5,(y0+lintel)*.5,-.023,thick+.021,lintel-y0,.207,red)
         }
      }
   }
   for(let j=0;j<count;j++){
     const x=mid+pitch*((j+.5)-count*.5),left=x-pitch*.5
     const shade=(upper?.822:1)*(1-.017*((i*11+j*7+side)%4))
     const color=upper?0x5a805c:frame
     panel(x,pitch-.012,sill,y1,-.055,tint(color,shade),Tex.Wood)
     const w=pitch-2*s
     if(upper)fixedLight(g,x,lo,0,w,hi-lo,true,true,full)
     else if(throne)templeFlower(g,x,lo,0,w,hi-lo,last?7:lateral?6:8,full)
     else councilSash(g,x,lo,0,w,hi-lo,full)
     if(split>sill+.01){
       const panels=!throne&&last?1:2
       const bottom=sill+s
       const y=panels===1?0:throne?sill+.433:sill+.423
       for(let k=0;k<panels;k++){
          const a=k===0?bottom:y+s*.52,b=k+1===panels?split:y-s*.52
          if(!full)panel(x,pitch-.036,a-.027,b+.021,.003,0xffffff,throne?Tex.ThronePanel:Tex.CouncilPanel,1,shade)
          else {
             // The field is let into the lower rail, proud of the frame rebate.
             bar(x,(a+b)/2,-.016,w,b-a,.049,tint(frame,.929))
             for(const dir of [-1,1])bar(x+dir*(w-.018)*.5,(a+b)*.5,.012,.018,b-a,.017,tint(frame,1.162))
             for(const v of [a+.012,b-.012])bar(x,v,.013,w-.036,.024,.017,tint(frame,1.139))
          }
       }
       if(lod){
          bar(x,sill+s*.5,-.007,pitch-.008,s,.079,color)
          if(panels===2)bar(x,y,-.003,pitch-.008,s*1.04,.077,color)
       }
       if(full)for(const d of [-1,1]){
          const a=x-d*(pitch*.5-.008)
          crossIron(g,a,lo-s*.53,.034,d,throne?1.21:.903,true)
          if(panels===2)crossIron(g,a,y,.038,d,throne?1.226:.879,true)
       }
     }
     if(!lod)continue
     for(const dir of [-1,1]){
        bar(x+dir*(pitch*.5-s*.532),(y1+sill)*.5,-.008,s*.935,height,upper?.063:.079,color)
        if(full&&!upper){
           const edge=x+dir*(pitch/2-.006)
           for(const v of [-1,1])cornerIron(g,edge,v===1?sill+.005:y1-.005,.033,-dir,v,throne?.969:.731,true)
        }
     }
     for(const y of [lo-s*.5,hi+s*.5])bar(x,y,-.008,w,s,.079,color)
     if(!full||upper)continue
     // The central seam of an even set is free. In a group of three the
     // pivot is on the opposite side of the corner light in the other bay.
     const pivot=count===3?(i===0?1:2):count/2
     const pullY=throne?sill+1.298:lo+(hi-lo)*.499
     if(j===pivot||j===pivot-1){
        const dir=j===pivot?1:-1,handle=mid+pitch*(pivot-count*.5)+dir*s*.558
        if(count!==3){
           windowPull(g,handle,pullY,.034,throne?.912:.655,true)
           if(throne)windowPull(g,handle,pullY+.178,.034,1.128,true,false)
        }
     }
     if(throne&&j!==pivot&&j!==pivot-1){
        windowPull(g,x+(j===0?1:-1)*(pitch/2-.254),sill+.057,.034,.833,true,false)
        windowPull(g,x+(j===0?1:-1)*(pitch/2-.254),y1-.06,.034,.833,true,false)
     }
     const hinges=raised&&throne?4:5
     for(const edge of j===count-1?[j,count]:[j]){
        if(edge===pivot)continue
        for(let k=0;k<hinges;k++){
           const y=sill+height*(.113+k*.77/(hinges-1))
           pinHinge(g,left+pitch*(edge-j),y,.042,throne?1:.651,true)
        }
     }
   }
 }
 if(!lod)for(const x of [xs[0],xs[n]])g.box(x,(base+crown)*.5,-.037,c,crown-base,c,red,Tex.Wood)
 if(full&&throne&&!upper)for(const x of xs)doorRing(g,x,crown-.805,c*.483,.949,0,true)
}
