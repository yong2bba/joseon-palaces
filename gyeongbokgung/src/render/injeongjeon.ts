import {span,type Building} from '../plan'
import type {Brush} from './brush'
import {Tex,paint as p} from './palette'
import {court} from './courts'
import {ceremonialStair} from './ceremony'
import {frame,type Frame} from './timber'
import {easternGuard} from './carvings/east-crest'
import {redLattice} from './carvings/donggwol-lattice'
import {cornerIron,crossIron,pinHinge,windowPull} from './carvings/fittings'
import {roof,overhang,type Level} from './roofs'

const frameRed=0xa53f30,cinnabar=0xb84c35
// The stepped transom and sill dimensions come from the measured
// elevations. Use the number and colouring of leaves in Donggwoldo
// (before the glazed infill and the large lamp in the imperial hall).
function front(g:Brush,_:Building,f:Frame,xs:number[],side:number,lod:Level,c:number){
 const n=xs.length-1,upper=f.mode==='upper',near=lod===2
 const {base,crown}=f
 const wall=(x:number,a:number,b:number,z:number,w:number,col:number,tex:Tex,u=1,v=1)=>{
    g.quad([x-w/2,a,z],[x+w/2,a,z],[x+w/2,b,z],[x-w/2,b,z],col,tex,u,v,.92,.871)
 }
 const rail=(x:number,y:number,z:number,w:number,h:number,d:number,col=frameRed)=>{
    if(lod)g.pin(x,y,z,w,h,d,col,Tex.Wood,w*.547,h*.929)
    else wall(x,y-h/2,y+h/2,z+d/2,w,col,Tex.Wood,w*.47,h*.897)
 }
 const W=xs[n]-xs[0]
 if(upper){
    wall(0,base-.049,crown,-.087,W,0xf1d3ac,Tex.Plaster,W*.361,1.017)
    rail(0,base+.185,.007,W,.369,.263)
    rail(0,crown-.139,.011,W,.289,.237,p.green)
 }else{
    wall(0,base,crown,-.172,W,p.red2,Tex.Wood,W*.39,2)
    rail(0,3.35,.016,W,.451,.291)
    rail(0,6.98,.012,W,.221,.231)
    rail(0,7.816,.021,W,.305,.24)
    rail(0,8.099,.013,W,.355,.286,p.green)
 }
 for(let i=0;i<n;i++){
    const last=!i||i===n-1,mid=(xs[i]+xs[i+1])*.5,bay=xs[i+1]-xs[i]
    if(upper){
       const w=Math.min(2.594,(bay-c)*.676),h=.919,y=base+.673
       redLattice(g,mid,y,-.039,w,h,'top',near)
       for(const s of [-1,1]){
          rail(mid+s*(w*.5+.057),y+h*.5,-.015,.125,h+.239,.14)
          rail(mid,y+h*.5+s*(h*.5+.06),-.017,w+.064,.127,.149)
       }
       continue
    }
    const lights=i===2&&side%2===0?4:2
    const width=bay-.583,m=width/lights
    for(let j=0;j<lights;j++){
       const x=mid+m*(j+.5-lights/2)
       redLattice(g,x,7.118,-.018,m-.091,.539,'light',near)
       rail(x-m*.5,7.374,-.01,.103,.62,.18)
    }
    const count=last?3:side%2?3:4,pitch=width/count
    const high=6.875,sill=last?4.332:3.602,lo=4.427
    if(last){
       const height=sill-base
       wall(mid,base,sill,.184,width+.044,0xdecdb2,Tex.BlackBrick,width*.63,height*.751)
       rail(mid,sill-.087,.099,width+.074,.178,.281)
       if(near)for(let row=0;row<6;row++){
          const y=base+row*(height-.177)/6,tw=width/5
          for(let j=0;j<(row%2?6:5);j++){
             const l=Math.max(-width/2,tw*(j-2.5-.5*(row%2))),r=Math.min(width/2,l+(row%2&&!j?.5:1)*tw)
             g.pin(mid+(l+r)/2,y+.084,.163,r-l-.018,.154,.057,
                [0x978d7f,0xb2a392,0xaa9d89,0xa09487][(j*3+row)%4],Tex.Granite,.511,.143)
          }
       }
    }
    for(let j=0;j<count;j++){
       const x=mid+pitch*(j+.5-count/2),s=j%2?-1:1
       const w=pitch-.144
       redLattice(g,x,lo,0,w,high-lo-.073,'sash',near)
       if(!last){
          wall(x,sill,lo,-.013,pitch,cinnabar,Tex.Wood,.833,1)
          rail(x,sill+.051,.002,pitch-.115,.11,.09)
          if(lod)rail(x,sill+.43,.003,w-.06,.566,.044,cinnabar)
       }
       for(const a of [-1,1]){
          rail(x+a*(pitch-.077)/2,(sill+high)/2,.005,.077,high-sill,.071)
          rail(x,a>0?high-.04:lo-.044,.007,pitch-.107,.09,.08)
          if(!near)continue
          const X=x+a*(pitch/2-.014)
          for(const b of [-1,1])cornerIron(g,X,b>0?sill+.013:high-.012,.047,-a,b,.812,true)
          if(!last)crossIron(g,X,lo-.041,.047,-a,.863,true)
       }
       if(near){
          windowPull(g,x+s*(pitch/2-.123),last?4.615:4.684,.053,.839,true)
          if(j%2===0)for(const y of [sill+.36,high-.362])pinHinge(g,x-pitch/2,y,.057,.82,true)
       }
    }
 }
 if(!lod)for(const x of xs)rail(x,(base+crown)*.5,.047,c,crown-base,.184)
}

export function* injeongjeon(g:Brush,b:Building,lod:Level){
 const {width:w,depth:d,platform:base}=b,s=b.survey!
 const x=span(b.grid[0]),z=span(b.grid[1])
 const [W,D]=s.upper!
 const align=(a:number[],l:number)=>[-l/2,...a.slice(1,-1),l/2]
 court(g,b,lod,ceremonialStair)
 yield
 frame(g,b,{x,z,base,crown:base+b.columnHeight,eave:s.eave!,mode:'hall',face:front},lod)
 yield
 roof(g,b,{w,d,y:s.eave!,top:s.upperBase!+.065,e:overhang(b),skirt:[W-.23,D-.23],up:1.068,sweep:.6,spring:.47},lod)
 yield
 frame(g,b,{x:align(x,W),z:align(z,D),base:s.upperBase!,crown:s.upperCrown!,eave:s.upperEave!,mode:'upper',sign:true,face:front},lod)
 yield
 roof(g,b,{w:W,d:D,y:s.upperEave!,top:b.height,e:s.upperOverhang!,up:1.24,sweep:.73,gable:.424,inset:.41,spring:.48,guard:easternGuard},lod)
}
