import {span,at,rad,type Building,type V3} from '../plan'
import type {Brush} from './brush'
import type {Level} from './roofs'
import {roof} from './roofs'
import {Tex,paint as p,tint} from './palette'
import {court} from './courts'
import {ceremonialStair} from './ceremony'
import {frontage,sign,supports} from './timber'
import {greenSill} from './huijeongdang'
import {board,gyeja} from './carvings/banquet-rail'
import {bud,lotusWing} from './carvings/wings'
import {archiveGuard,fishSocket,lotusBars} from './carvings/lotus'
import {pinHinge,windowPull} from './carvings/fittings'

const {PI,abs,round,sin}=Math
const red=0xae3b2f,white=0xffffff
function guard(g:Brush,b:Building,[x,y,z]:V3,side:number,_:number,near:boolean){
   const h=side===1?.985:1,l=side===1?.85:.911,w=side===1?.309:.308
   const base=b.survey!.ridgeSection![1]-1
   g.pin(x-.143*side,(base+y)*.5,z,.608,base-y+.022,.299,0xc8c1ac,Tex.Granite)
   g.part(near?archiveGuard.near:archiveGuard.far,x-side*.254,base,z,w,h,l,white,Tex.White,1,1,side*PI/2)
}

// A row of flat pierced panels and a separately hung railing in front
// of them. The lower openings align with the six flights of stone steps.
function gallery(g:Brush,l:number,r:number,y:number,upper:boolean,lod:Level){
   const w=r-l,x=(r+l)/2,n=Math.max(1,round(w/.519)),step=w/n,z=.195
   const h=upper?.532:.405,offset=(upper?.168:.175)/.302
   g.pin(x,y+.036,z,w,.081,.083,p.red2,Tex.Wood,w,.05)
   g.pin(x,y+.278,z,w,.067,.082,red,Tex.Wood,w,.053)
   g.beam([l,y+h,z+.149],[r,y+h,z+.149],.05,.05,p.red2,'wood',Tex.Wood)
   if(!lod){
      g.pin(x,y+.16,z,w,.18,.043,0x42705a)
      return
   }
   for(let i=0;i<=n;i++){
      const u=l+i*step
      if(i)g.part(lod===2?board.near:board.far,u-step*.5,y+.161,z,step/.59,.672,.786,0xaeefbf)
      g.pin(u,y+.145,z,.052,.309,.077,red,Tex.Wood)
      g.part(lod===2?gyeja.near:gyeja.far,u,y+.059,z+.011,.828,(h-.084)/.687,offset,white)
      g.pin(u,y+h-.062,z+.154,.109,.072,.179,p.jade,Tex.Wood)
   }
}

// The inner rooms stand on the high posts, one bay back from all four
// fronts. The small dark fields on green sills are visible in both copies.
function elevation(g:Brush,xs:number[],y:number,head:number,side:number,lod:Level){
   const rise=head-y,sill=.324,h=rise-sill-.164
   for(let i=1;i<xs.length;i++){
      const w=xs[i]-xs[i-1]-.206,x=(xs[i]+xs[i-1])/2,n=4,d=w/n
      g.pin(x,y+.5*rise,-.099,w,rise,.119,p.darkwood,Tex.Wood)
      g.pin(x,head-.049,.012,w,.161,.228,0xfff4dc,Tex.HeadBeam,w*.471,1)
      greenSill(g,x,y,w,sill,lod)
      for(let j=0;j<n;j++){
         const u=x+d*(j-1.5),base=y+sill+.016
         if(!lod){
            g.pin(u,y+rise*.5,.011,d-.029,rise-.26,.09,0xf4dbac,Tex.Lattice,1,2)
            continue
         }
         g.part(lod===2?lotusBars.near:lotusBars.far,u,base+.061,.024,(d-.126)/.424,(h-.12)/1.376,1,side===0?0xffe9c4:0xffedcd)
         for(const k of [-1,1]){
            g.pin(u+k*(d-.067)*.5,base+h*.5,.047,.065,h,.088,0x41755c,Tex.Wood,.069,h*.641)
            g.pin(u,base+(k>0?h-.034:.034),.037,d-.126,.068,.098,p.green,Tex.Wood)
            if(lod===2&&j%2===0)pinHinge(g,u-d*.5,base+(k>0?h-.219:.206),.092,.53,true)
         }
         if(lod===2)windowPull(g,u+(j%2?-1:1)*(d*.5-.104),base+h*.384,.091,.568,true)
      }
   }
}

function ladder(g:Brush,b:Building,x:number,y:number,top:number,lod:Level){
   const [u,v]=at(b,x,-4.488)
   g.set(u,0,v,b.orientation*rad)
   const h=top-y,l=1.947,w=.868
   for(let i=0;i<8;i++)g.pin(0,top-h*i/8-.014,(i+.47)*l/8,w,.028,l/8+.026,red,Tex.Wood)
   for(const s of [-1,1]){
      const x=s*w/2
      const side=(k:number,a:number,c:number,r:number,t:number,col:number)=>
        g.beam([x,top+a,k],[x,y+c,l],r,t,col,'cube',Tex.Wood)
      side(0,.057,.015,.065,.282,red)
      side(0,1.108,1.005,.069,.092,p.red2)
      if(lod){
         side(.021,.426,.413,.023,.648,p.red2)
         for(let j=0;j<=4;j++){
            const t=j/4,v=top-h*t+.491
            g.pin(x,v,l*t,.065,1.255,.065,red,Tex.Wood)
            if(!j||j===4)g.lathe(x,v+.622,l*t,[[.044,0],[.047,.04],[.033,.059],[.043,.112],[.002,.169]],7,p.red)
         }
      }
   }
}

export function* juhamnu(g:Brush,b:Building,lod:Level){
   court(g,b,lod,ceremonialStair)
   const s=b.survey!,w=b.width,d=b.depth,x=span(b.grid[0]),z=span(b.grid[1])
   const Y=s.lowerFloor!,U=s.upperBase!,base=b.platform,head=base+s.postBase!+b.columnHeight
   const top=s.eave!,col=s.postWidth!
   const floor=(x:number,z:number,y:number,w:number,d:number)=>{
      g.pin(x,y-.116,z,w,.232,d,p.red2,Tex.Wood,w*.647,d*.553)
      if(lod)g.pin(x,y-.025,z,w+.013,.06,d+.013,0xaf7548,Tex.Wood,w*.519,d*.509)
   }
   floor(0,0,Y,w+.267,d+.281)
   floor(0,1.111,U,w+.327,d-1.952)
   floor(0,-3.616,U,10.103,2.43)
   for(const a of [-1,1]){
      floor(a*6.587,-3.616,U,.829,2.43)
      ladder(g,b,a*5.69,Y,U,lod)
      g.origin(b)
   }
   for(const [i,u] of x.entries())for(const [j,v] of z.entries()){
      const outer=i===0||j===0||i===5||j===4
      if(!outer&&j===2&&i>1&&i<4)continue
      const level=outer?head:top+.138
      g.pin(u,base+.139,v,.514,.289,.509,tint(p.stone,.954+.037*sin(i*44+j*71)),Tex.Granite)
      if(lod)g.pin(u,base+.278,v,.478,.052,.478,p.slab,Tex.Granite)
      if(outer){
         g.pin(u,(base+level)*.5,v,col,level-base,col,red,Tex.Post)
         if(lod)g.pin(u,head+.042,v,.409,.186,.397,0xffecd6,Tex.BlockFace)
      }else g.lathe(u,0,v,[[.169,base+.281],[.167,level]],lod===2?12:7,red,Tex.Post)
   }
   if(lod)for(const a of [-1,1]){
      // Furnace mouths in the back of the two heated side rooms.
      const u=a*3.087
      g.pin(u,.739,-6.516,1.15,1.006,.057,p.umber,Tex.Iron)
      for(let j=0;j<3;j++)g.pin(u,.374+.367*j,-6.571,1.119,.338,.116,0xab714e,Tex.Wood)
      for(const s of [-1,1])g.pin(u,.711+.243*s,-6.64,1.157,.084,.071,p.ink,Tex.Iron)
   }
   yield
   for(let side=0;side<4;side++){
      const dir=side<2?1:-1,j=side%2,run=(j?z:x),xs=dir===1?run:[...run].reverse().map(q=>-q)
      const stations=xs.slice(1,-1),depth=j?w:d
      const inner=(j?x:z)[dir>0?(j?4:3):1]
      const [u,v]=at(b,j?inner:0,j?0:inner)
      g.set(u,0,v,b.orientation*rad+side*PI/2)
      elevation(g,stations,Y,U-.174,side,lod)
      elevation(g,stations,U,top-.35,side,lod)
      frontage(g,b,w,d,side)
      const l=xs[0],r=xs.at(-1)!,length=r-l
      for(const y of [Y,U]){
         const upper=y===U
         g.pin(0,y-.163,.051,length+.23,.245,.276,upper?white:p.red2,upper?Tex.HeadBeam:Tex.Wood,length*.371,.918)
         if(lod&&upper){
            for(let i=0;i<round(length/.558);i++)g.pin(l+(i+.5)*.558,y-.154,.218,.116,.165,.116,p.green,Tex.Wood)
         }
         // Openings are drawn from the actual stair axes, not every
         // interval of the column grid. Close the entire upper rail.
         const gaps=upper?[]:side===0?[[-3.079,1.548],[0,1.83],[3.109,1.55]]:side===2?[[0,1.55]]:[[-dir*1.24,1.55]]
         let left=l-.193
         for(const [x,w] of gaps){
            gallery(g,left,x-w/2,y,upper,lod)
            left=x+w/2
         }
         gallery(g,left,r+.193,y,upper,lod)
      }
      supports(g,b,xs,length,head,top-.061,col,lod,false,false)
      if(lod){
         for(let i=1;i<xs.length;i++){
            const a=xs[i-1],width=xs[i]-a,m=width>2.79?3:2
            for(let j=0;j<m;j++)g.part(lod===2?bud.near:bud.far,a+width*(j+1)/(m+1),head+.149,.135,.48,.268,.788,white)
         }
         g.part(lod===2?lotusWing.near:lotusWing.far,r+.108,head+.185,.134,.669,.52,.799,white,Tex.White,1,1,PI/4)
         g.pin(0,top-.387,-.943,length-.137,.064,depth*.258,p.deep,Tex.Coffer,round(length/.693),4)
      }
      if(!side)sign(g,b,6.02,.549,1.964,lod)
      if(side===1)yield
      g.origin(b)
   }
   roof(g,b,{w,d,e:s.overhang!,y:top,top:s.ridgeSection![0]-.523,inset:s.inset,gable:s.gable,spring:.518,guard,socket:fishSocket},lod)
}
