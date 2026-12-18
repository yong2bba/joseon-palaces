import {at,span,rad,type Building,type V3} from '../plan'
import {stepsById} from '../sections'
import {type Brush} from './brush'
import {Tex,paint as p,tint} from './palette'
import {roof,overhang,type Level} from './roofs'
import {frame,type Frame} from './timber'
import {stair} from './masonry'
import {greenSill,woodenFlight} from './huijeongdang'
import {sashes} from './carvings/domestic'
import {plainSingle} from './carvings/wings'

const white=0xffffff,red=0xa83627

// A single short projecting wing at the post. Between the posts the
// painted architrave rests on plain staggered blocks (repair report 20).
function studyBrackets(g:Brush,_:Building,xs:number[],w:number,y:number,hi:number,c:number,lod:Level){
 g.pin(0,(y+hi)*.5,-.065,w+c,hi-y,.143,p.deep,Tex.Wood,w/2,.7)
 g.pin(0,y-.069,0,w+c,.187,.221,white,Tex.HeadBeam,w/2.661)
 g.pin(0,y+.146,.009,w+c,.083,.198,0x4b8164,Tex.Wood)
 if(!lod)return
 g.beam([-w/2-.234,y+.275,.046],[w/2+.234,y+.275,.046],.181,.177,0x507455,'wood',Tex.Wood)
 for(let j=0;j<xs.length;j++){
    const x=xs[j]
    g.part(lod===2?plainSingle.near:plainSingle.far,x,y+.042,.124,.705,.514,.674,0xbdbeab)
    g.pin(x,y+.163,.207,.191,.152,.294,0xffefd3,Tex.SquareEnd)
    if(!j)continue
    const n=Math.round((x-xs[j-1])/.68)
    for(let i=1;i<n;i++){
       const u=x-(x-xs[j-1])*i/n
       g.pin(u,y+.066,.031,.103,.111,.141,p.red2,Tex.Wood)
       g.pin(u,y+.085,.035,.147,.063,.153,0x648761,Tex.Wood)
    }
 }
}

function screens(g:Brush,b:Building,f:Frame,xs:number[],side:number,lod:Level,c:number){
 const y=f.base,top=f.crown-.585,start=side<2?0:1
 const shift=side===2||side===1?1.85:0
 if(shift){
   const [x,z]=at(b,side===1?b.width/2-shift:0,side===2?shift-b.depth*.5:0)
   g.set(x,0,z,b.orientation*rad+side*Math.PI/2)
 }
 // Three rooms. The fourth, narrower bay continues around the corner.
 for(let i=start;i<start+3;i++){
   const x=(xs[i]+xs[i+1])*.5,w=xs[i+1]-xs[i]-.18
   const middle=!(side%2)&&i===start+1,l=x-w*.5,r=x+w*.5
   const bottom=middle?y+.12:y+.361
   g.pin(x,(y+f.crown)*.5,-.117,w+.162,f.crown-y,.098,p.darkwood,Tex.Wood)
   g.pin(x,f.crown-.122,0,w+.107,.237,.181,white,Tex.HeadBeam,w*.472)
   if(!middle)greenSill(g,x,y,w,.313,lod)
   g.pin(x,bottom-.052,.026,w,.104,.187,p.red2,Tex.Wood)
   g.pin(x,top+.038,.019,w,.076,.154,p.red,Tex.Wood)
   if(lod){
      sashes(g,l,r,bottom,top,.019,w<1.99?3:4,Tex.WarmScreen,0xffefb9)
      g.pin(x,top+.205,-.017,w,.271,.057,0xffe6b4,Tex.Hanji)
      const n=Math.round(w/.082),col=0x835836
      for(let j=1;j<n;j++)g.pin(l+j*w/n,top+.205,.024,.016,.267,.03,col,Tex.Wood)
      for(let j=1;j<4;j++)g.pin(x,top+.075+j*.067,.023,w,.015,.029,col,Tex.Wood)
      g.pin(x,top+.21,.019,.048,.276,.146,col,Tex.Wood)
   }else{
      g.pin(x,(bottom+top)/2,0,w,top-bottom,.075,0xe2bd8a,Tex.Lattice,4,2)
      g.pin(x,top+.207,0,w,.263,.075,white,Tex.Transom,w/.75,1)
   }
 }
 if(shift){
   const [x,z]=at(b,side===1?b.width/2:0,side===2?-b.depth*.5:0)
   g.set(x,0,z,b.orientation*rad+side*Math.PI/2)
 }
}

// In the painting the narrow slanting balusters have clear openings,
// continuous rails and a single break above the red wooden stair.
function rails(g:Brush,b:Building,lod:Level){
 const y=b.platform
 for(const [l,t,r,v] of b.survey!.portico!.rails){
   const w=Math.hypot(r-l,v-t),n=Math.max(2,Math.round(w/.469))
   const [x,z]=at(b,l,t)
   g.set(x,0,z,b.orientation*rad+Math.atan2(t-v,r-l))
   g.pin(w*.5,y+.039,0,w+.071,.083,.085,p.red2,Tex.Wood,w,.086)
   g.pin(w*.5,y+.544,0,w+.077,.07,.082,red,Tex.Wood,w,.08)
   if(lod)g.beam([-.04,y+.587,0],[w+.04,y+.587,0],.059,.061,p.red,'wood',Tex.Wood)
   for(let j=0;j<=n;j++){
     const u=j*w/n
     if(!j||j===n)g.pin(u,y+.29,0,.079,.577,.083,p.red2,Tex.Wood)
     else g.beam([u+.065,y+.067,0],[u-.061,y+.543,0],.051,.057,red,'cube',Tex.Wood)
   }
 }
 g.origin(b)
}

// The land on the Myeongjeongjeon side falls away from the upper
// court. The east gallery sits on five *separate* tapering stone piers.
function foundation(g:Brush,b:Building,xs:number[],zs:number[],lod:Level){
 const y=b.platform
 const l=xs[0],r=xs[4],v=zs[4],t=zs[0]
 const stone=(a:number,c:number,q:number,s:number,low:number,hi:number)=>{
   const w=q-a,d=s-c
   g.box((a+q)*.5,(low+hi)*.5,(s+c)*.5,w,hi-low,d,0xe3d9c8,Tex.Blocks,w/3.169,(hi-low)/.829)
 }
 stone(l-.19,zs[1]-.037,r+.129,v+.213,-1.056,y-.152)
 g.pin(0,y-.089,3.67,r-l+.313,.178,1.864,p.slab,Tex.Granite,4.77,.81)
 for(let i=0;i<xs.length;i++){
   const u=xs[i]
   const ring=(x:number,z:number,h:number,a:number):V3[]=>[
      [x-a,h,z+a],[x+a,h,z+a],[x+a,h,z-a],[x-a,h,z-a]]
   const lo=-1.147,hi=y-.184,z=t
   const A=ring(u,z,lo,.204),B=ring(u,z,hi,.162)
   for(let j=0;j<4;j++){
      const k=(j+1)%4
      g.quad(A[j],A[k],B[k],B[j],p.slab,Tex.Granite,.325,1.213,.746,1.028)
   }
   g.pin(u,-1.012,t,.516,.178,.559,0xc6bfb2,Tex.Granite)
   g.pin(u,hi-.023,z,.345,.093,.351,p.slab,Tex.Granite)
   g.pin(u,y-.119,t+.903,.196,.183,2.118,p.red2,Tex.Wood)
 }
 for(const z of zs.slice(1))g.pin(r,y-.092,z,.321,.192,.34,p.slab,Tex.Granite)
 for(const [a,c,q,s] of b.survey!.portico!.slabs.slice(0,2)){
    const w=q-a,d=s-c
    g.pin((a+q)*.5,y-.081,(s+c)*.5,w,.151,d,0x8b432c,Tex.Wood,w/2.532,d/1.753)
    g.floor((a+q)*.5,y,(s+c)*.5,w,d,0xe4b476,Tex.Maru,w/1.973,d/2.197)
 }
 for(let i=0;i<5;i++)for(let j=0;j<5;j++){
   if(i!==0&&i<3&&j>1&&j<4)continue
   const x=xs[i],z=zs[j],c=b.survey!.postWidth!
   g.pin(x,y+b.columnHeight/2,z,c,b.columnHeight,c,p.red,Tex.Post)
   if(lod===2){
      g.pin(x,y+.045,z,c+.011,.09,c+.009,p.red2,Tex.Wood)
      g.pin(x,y+b.columnHeight-.235,z,c+.01,.208,c+.011,white,Tex.CloudArm)
   }
 }
 if(!lod)return
 for(const [a,c,q,s] of b.survey!.portico!.slabs.slice(0,2)){
    const w=q-a,d=s-c
    g.pin((a+q)/2,y+2.62,(s+c)/2,w,.05,d,0x699575,Tex.Wood,w/2,d/2)
    const short=w<d,n=Math.round(Math.max(w,d)/.644)
    for(let i=0;i<n;i++){
       const h=(i+.5)/n
       g.pin(a+w*(short?.5:h),y+2.561,c+d*(short?h:.5),short?w:.083,.091,short?.083:d,tint(p.deep,1.19),Tex.Wood)
    }
 }
}

export function* sungmundang(g:Brush,b:Building,lod:Level){
 const x=span(b.grid[0]),z=span(b.grid[1]),s=b.survey!,base=b.platform,eave=s.eave!
 const steps=stepsById.get(b.id)!
 woodenFlight(g,steps[0],lod)
 stair(g,steps[1],lod)
 g.origin(b)
 foundation(g,b,x,z,lod)
 rails(g,b,lod)
 yield
 frame(g,b,{x,z,base,crown:base+b.columnHeight,eave,mode:'hall',sign:true,face:screens,customPosts:true,support:studyBrackets},lod)
 yield
 roof(g,b,{w:b.width,d:b.depth,y:eave,top:b.height,e:overhang(b),inset:s.inset,gable:s.gable,singleEave:true,dragonEnds:true},lod)
}
