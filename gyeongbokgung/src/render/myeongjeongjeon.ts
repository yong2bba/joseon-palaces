import {span,type Building,type V3} from '../plan'
import {Tex,paint as p,tint} from './palette'
import {ceremonialStair} from './ceremony'
import {court} from './courts'
import {frame,type Frame} from './timber'
import {guard} from './carvings/myeongjeong'
import {redLattice} from './carvings/donggwol-lattice'
import {cornerIron,crossIron,pinHinge,windowPull} from './carvings/fittings'
import {roof,overhang,type Level} from './roofs'
import type {Brush} from './brush'

// East elevation of the hall. Glass plates 37-2 and 38-8 show the
// raised stone sill in the last bay, then three and four full doors.
// The number of leaves in the lights above follows the door below.
const screens:NonNullable<Frame['face']>=(g,b,f,xs,side,lod,c)=>{
 const {base,crown}=f,near=lod===2,h=crown-base,L=xs.length-1,W=xs[L]-xs[0]
 const rail=(x:number,y:number,w:number,a:number,d:number,col=p.red2,z=0)=>{
    if(lod)g.pin(x,base+y,z,w,a,d,col,Tex.Wood,w*.553,a*.921)
    else g.quad([x-w/2,base+y-a/2,z+d/2],[x+w/2,base+y-a/2,z+d/2],[x+w/2,base+y+a/2,z+d/2],[x-w/2,base+y+a/2,z+d/2],col)
 }
 const stone=0xb8ab9b
 rail(0,h/2,W,h,.128,0x6e2b1c,-.146)
 rail(0,.126,W,.255,.31)
 rail(0,3.354,W,.285,.256)
 rail(0,4.056,W,.239,.302)
 rail(0,4.284,W,.216,.277,p.green)
 for(let i=0;i<L;i++){
    const edge=!i||i===L-1,x=.5*(xs[i]+xs[i+1]),w=xs[i+1]-xs[i]-.515
    const n=edge?2:i===2&&L===5?4:3,m=w/n
    const low=edge?1.009:.252,mid=1.045,high=3.214
    if(edge){
       g.box(x,base+.421,.014,w,.851,.423,0xc7bfac,Tex.Blocks,1.159,.526)
       if(near)for(let j=0;j<4;j++){
          const k=j%2?3:4,D=w/k
          for(let i=0;i<k;i++)g.pin(x+(i+.5-.5*k)*D,base+.117+.209*j,.224,D-.018,.197,.024,
             tint(stone,1+.091*Math.sin(i*3.931+j*2.372)),Tex.Granite,.493,.259)
       }
       rail(x,.927,w+.054,.17,.31,0x8e3326)
    }else{
       g.pin(x,base+.091,.333,w-.339,.212,.57,0xd7cab5,Tex.Granite,w*.59,.401)
       if(lod)g.pin(x,base+.203,.334,w-.318,.032,.587,p.stone,Tex.Granite,w*.54,.37)
    }
    for(let j=0;j<n;j++){
       const u=x+(j+.5-.5*n)*m,a=m-.144,s=j%2?-1:1
       redLattice(g,u,base+3.51,-.012,m-.084,.421,'light',near)
       rail(u-.5*m,3.721,.087,.477,.173,0x973622)
       redLattice(g,u,base+mid,.009,a,high-mid-.082,'plum',near)
       const y=(high+low)/2
       if(!edge){
          rail(u,(low+mid)/2,m-.09,mid-low,.054,0xb74935)
          for(const t of [.357,.687,1.015])rail(u,t,m-.078,.089,.107)
          if(near)for(const t of [.631,.744,.932])rail(u,t,m-.113,.024,.028,0xd15b43,.043)
       }else rail(u,mid-.008,m-.071,.099,.111)
       rail(u,high-.04,m-.073,.083,.095)
       for(const hand of [-1,1]){
          rail(u+hand*(m-.073)*.5,y,.073,high-low,.093)
          if(!near)continue
          const v=u+hand*(m*.5-.015)
          cornerIron(g,v,base+high-.017,.054,-hand,-1,.735,true)
          cornerIron(g,v,base+low+.013,.054,-hand,1,.735,true)
          if(!edge)crossIron(g,v,base+.692,.057,-hand,.73,true)
       }
       if(near){
          windowPull(g,u+s*(m/2-.095),base+1.139,.066,.771,true)
          if(j%2===0)for(const y of [low+.309,high-.294])pinHinge(g,u-m/2,base+y,.061,.681,true)
       }
    }
 }
 if(!lod)for(const x of xs)rail(x,h/2,c,h,.499,p.red)
}

// Blockwork from the 2017 survey, pp.70–71. Keep the wide gaps and
// non-continuous transverse joints in the paving. Stagger the ends of
// the curb blocks independently. Collision shares the two slab heights.
function tripleWay(g:Brush,b:Building,lod:Level){
 const beds=b.survey!.court!.beds,[,z,w,d,y]=beds.at(-2)!,[,,inner,,top]=beds.at(-1)!
 if(!lod)return
 const a=z-d/2
 const stone=0xdbd0b9,edge=.245
 for(const k of [-1,1])for(const s of [0,1]){
    const r=s?inner:w,x=k*(r/2-edge/2),h=s?top:y
    const n=Math.round(d/(1.64+.083*k+.125*s))
    const point=(i:number)=>a+d/n*(i>0&&i<n?i+.146*Math.sin(i*4.132+s*2.243+k*5.839):i)
    for(let i=0;i<n;i++){
       const l=point(i),r=point(i+1)
       g.pin(x,h-.039,(l+r)/2,edge,.115,r-l-.017,tint(stone,.992+.043*Math.sin(i*4.032+s)),Tex.Granite,.334,.829)
    }
 }
 for(const k of [-1,0,1]){
    const r=k?(w-inner)/2-edge:inner-2*edge,x=k*(w+inner-edge*2)*.25
    const m=k?3:4,n=Math.round(d/.586),h=k?y:top
    g.floor(x,h+.004,z,r,d,0xafa18b,Tex.Granite,r*.365,d*.431)
    for(let i=0;i<n;i++){
       const row=(i:number)=>a+(i+(i&&i!==n?.063*Math.sin(i*5.541+k*1.831):0))*d/n
       const point=(j:number)=>x+r*((j+(j&&j!==m?.185*Math.sin(j*2.619+i*5.082+k*2.59):0))/m-.5)
       const from=row(i),to=row(i+1)
       for(let j=0;j<m;j++){
          const l=point(j),u=point(j+1),t=j*3.961+i*5.08+k*.582
          const dy=h+.023+.006*Math.sin(t*4.541)
          const pt=(s:number,e:number):V3=>[(s?u-.017:l+.017)+.011*Math.sin(t*6.33+e),dy,
             (e?to-.018:from+.018)+.013*Math.cos(t*1.924+s)]
          g.quad(pt(0,0),pt(0,1),pt(1,1),pt(1,0),tint(stone,.97+.065*Math.cos(t)),Tex.Granite,.387,.55)
       }
    }
 }
}
export function* myeongjeongjeon(g:Brush,b:Building,lod:Level){
 const {width:w,depth:d,platform:base}=b,s=b.survey!
 court(g,b,lod,ceremonialStair)
 yield
 g.floor(-.515,base+.006,-.21,22.95,14.73,0xf3ece4,Tex.BlackBrick,22.95/2.432,14.73/2.432)
 tripleWay(g,b,lod)
 yield
 frame(g,b,{x:span(b.grid[0]),z:span(b.grid[1]),base,crown:base+b.columnHeight,eave:s.eave!,mode:'hall',sign:true,face:screens},lod)
 yield
 roof(g,b,{w,d,y:s.eave!,top:b.height,e:overhang(b),inset:s.inset,gable:s.gable,guard},lod)
}
