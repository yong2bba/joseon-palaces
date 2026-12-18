import {at,span,rad,type Building} from '../plan'
import type {Brush} from './brush'
import {Tex,paint as p} from './palette'
import {column,frame,platform,type Frame} from './timber'
import {overhang,roof,type Level} from './roofs'
import {court} from './courts'
import {ceremonialStair} from './ceremony'
import {seonjeongSocket} from './carvings/east-crest'
import {redBars} from './carvings/donggwol-lattice'
import {cornerIron,windowPull,pinHinge} from './carvings/fittings'

const paint=0xb04632
// Narrow bundled horizontal strips meet flush vertical bars. Clear
// heights are from the door head down. The bottom panel and the
// panelled sill belong to different frames on the corner windows.
export function bunhap(g:Brush,x:number,w:number,count:number,bottom:number,head:number,lod:Level,
 opts:{below?:number,z?:number,plank?:boolean,panel?:number,open?:boolean}={}){
 const {below,z=0,plank,panel=.446,open=false}=opts
 const full=lod===2
 const strip=(x:number,a:number,b:number,w:number,offset:number,d:number,col=paint,tex=Tex.Wood)=>{
    if(lod)g.pin(x,(a+b)/2,z+offset,w,b-a,d,col,tex,w*.812,(b-a)*.748)
    else g.quad([x-w/2,a,z+offset],[x+w/2,a,z+offset],[x+w/2,b,z+offset],[x-w/2,b,z+offset],col,tex)
 }
 if(below!==undefined){
    const n=Math.max(2,Math.round(w/.555))
    strip(x,below,bottom,w,.018,.167,p.red2)
    for(let j=0;j<n;j++){
       const m=x+w*((j+.5)/n-.5)
       strip(m,below+.109,bottom-.1,w/n-.063,.102,.023,0x974234)
       if(full)strip(m,below+.135,bottom-.128,w/n-.117,.117,.021,0xb2533f)
    }
    strip(x,below,below+.093,w,.04,.25)
 }
 strip(x,bottom-.081,bottom+.012,w,.034,.207)
 strip(x,head-.015,head+.123,w,.024,.205)
 const pitch=w/count
 for(let j=0;j<count;j++){
    const m=x+pitch*(j+.5-count/2),sgn=j%2?-1:1
    if(open&&j>0&&j<count-1)continue
    if(plank){
       strip(m,bottom+.011,head-.011,pitch-.011,-.01,.071,0xaa4032,Tex.RedPlanks)
       for(const y of [bottom+.318,head-.305])strip(m,y-.046,y+.046,pitch-.011,.035,.054,p.red2)
    }else{
       const start=bottom+Math.max(panel,.077)
       redBars(g,m,start,.016,pitch-.113,head-start-.089,full)
       if(panel>.14){
          strip(m,bottom,start,pitch-.008,.003,.063,paint)
          if(lod)strip(m,bottom+.081,start-.078,pitch-.176,.036,.019,0xb04935)
       }
       for(const a of [-1,1]){
          const edge=m+a*(pitch*.5-.034)
          strip(edge,bottom,head,.063,.023,.067)
          if(full)for(const d of [-1,1])cornerIron(g,edge+a*.028,d>0?bottom+.013:head-.017,.06,-a,d,.675,true)
       }
       for(const y of [bottom+.047,start-.026,head-.046])strip(m,y-.037,y+.037,pitch-.123,.019,.069)
    }
    if(full){
       if(sgn===1)for(const k of [bottom+.237,head-.229])pinHinge(g,m-pitch*.5,k,.074,.679,true)
       windowPull(g,m+sgn*(pitch/2-.117),bottom+.851,.074,.782,true)
    }
 }
}
function openings(g:Brush,_:Building,f:Frame,xs:number[],side:number,lod:Level,c:number){
 const floor=f.base,top=f.crown-.373,w=xs.at(-1)!-xs[0]
 g.quad([-w/2,floor,-.133],[w/2,floor,-.133],[w/2,f.crown,-.133],[-w/2,f.crown,-.133],p.red2,Tex.Wood,w*.657,1.65)
 for(let i=0;i<3;i++){
    const middle=i===1,flank=side%2===1
    const plank=(side===2&&i===0)
    const threshold=middle&&!flank||plank
    bunhap(g,(xs[i]+xs[i+1])*.5,xs[i+1]-xs[i]-c*.913,
       plank||flank&&!middle?2:4,floor+(threshold?.233:.613),top,lod,
       {below:threshold?undefined:floor+.041,plank,panel:threshold?.437:.319})
 }
 const h=f.crown-top
 g.pin(0,top+h*.5,.018,w,h,.218,0xfffcef,Tex.HeadBeam,w/3.15)
 g.pin(0,floor+.108,0,w,.224,.244,p.red2,Tex.Wood)
 if(!lod)for(const x of xs)g.pin(x,floor+(f.crown-floor)/2,0,c,f.crown-floor,c,p.red)
}
// The two low flaring iron vessels in the front corners are much
// smaller than the ornate bowls of the main northern court.
function basin(g:Brush,x:number,y:number,z:number,lod:Level){
 const n=lod===2?33:12
 g.pin(x,y+.038,z,.722,.083,.712,p.slab,Tex.Granite)
 g.lathe(x,y+.075,z,[[0,0],[.23,0],[.266,.026],[.274,.096],[.344,.282],
    [.38,.361],[.392,.367],[.395,.391],[.364,.4],[.344,.357],[.241,.104],
    [.192,.052],[0,.038]],n,0x454439,Tex.Iron)
 if(lod)g.lathe(x,y+.39,z,[[.33,0],[0,0]],n,0x465147,Tex.Basin)
}
export function* seonjeongjeon(g:Brush,b:Building,lod:Level){
 const {width:w,depth:d,platform:base}=b,s=b.survey!
 court(g,b,lod,ceremonialStair)
 for(const [x,z] of s.court!.blocks!)basin(g,x,s.court!.beds[0][4],z,lod)
 yield
 const x=span(b.grid[0]),z=span(b.grid[1])
 frame(g,b,{x,z,base,crown:base+b.columnHeight,eave:s.eave!,mode:'hall',sign:true,face:openings},lod)
 yield
 roof(g,b,{w,d,y:s.eave!,top:b.height,e:overhang(b),inset:.424,gable:.457,spring:.43,socket:seonjeongSocket},lod)
}

// The short elevated roof laps over the longer one at the terrace edge.
// Their beams span one aisle. They share a single pair of posts at the
// junction, above the first rise of the flight.
export function* coveredRise(g:Brush,b:Building,lod:Level){
 const {width:w,depth:d,platform:r,columnHeight:h}=b,s=b.survey!
 const [cut,landing,lift]=s.canopy!,xs=span(b.grid[0]),c=s.postWidth!
 platform(g,b,lod)
 for(const x of xs){
   const high=x>=cut-.001
   const floor=x>w/2-.05?landing+.421:high?landing:r,y=r+h+(high?lift:0)
   if(lod)for(const sign of [-1,1]){
      column(g,x,sign*d/2,floor,y-floor,c,false,lod,true,false,false,.236)
   }
   g.pin(x,y-.048,0,c+.014,.208,d+.37,p.red2,Tex.Wood)
   if(lod)g.pin(x,y-.072,0,c+.029,.119,d-.171,0xfff9e9,Tex.Eave)
 }
 for(const [a,z,f] of [[-w/2,cut,0],[cut,w/2,lift]]){
   const length=z-a,m=(a+z)*.5,y=r+h+f
   g.set(...position(b,m),b.orientation*rad)
   for(const i of [-1,1])g.pin(0,y+.042,d*.5*i,length+.076,.221,.226,p.red,Tex.Wood,length/2.3)
   g.floor(0,y+.192,0,length+.207,d+.166,0x64917d,Tex.Wood,length*.299,d*.49)
   if(lod){
      for(const i of [-1,1])g.pin(0,y+.108,d*.277*i,length+.13,.134,.167,p.green,Tex.Wood)
      const count=Math.round(length/.325)
      for(let j=0;j<count;j++){
         const x=length*((j+.5)/count-.5)
         g.pin(x,y+.169,0,.103,.103,d+.245,p.green,Tex.Wood)
      }
   }
   roof(g,b,{w:length,d,y:s.eave!+f,top:b.height+f,e:overhang(b),up:.116},lod)
   yield
 }
 g.origin(b)
}
function position(b:Building,x:number):[number,number,number]{
 const [u,v]=at(b,x)
 return [u,0,v]
}
