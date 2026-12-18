import {byId,mix,random,tau,type V3} from '../plan'
import {isles,waterShapes} from '../sections'
import {Brush,unit} from './brush'
import {Tex,tint} from './paint'

const {cos,sin,abs,hypot,max}=Math
const pool=waterShapes.find(q=>q.g.name==='향원지')!
export const hyangwonIsland=isles.find(q=>q.circle&&q.w>10)!
const bridge=byId.get('취향교')!

// The early photographs show irregular vertical logs at the island edge.
// Leave both the landing and the approach to the steps free of planting.
function logBank(g:Brush,water:number,detail:boolean){
  const {x,z,w,d}=hyangwonIsland,rand=random(14077)
  const a=w*.5,b=d*.5
  const color=[0xae9067,0xbdab84,0x967448,0xc1a37b,0xb69972,0xa78765]
  const n=detail?378:72
  const radius=(i:number,t:number,h:number):V3=>[x+(a+t)*cos(i),h,z+(b+t)*sin(i)]
  for(let j=0;j<n;j++){
     const v=tau*j/n,u=tau*(j+1)/n
     const [l,,r]=radius(v,0,0)
     const landing=r<z&&abs(l-bridge.center[0])<2.82
     const tx=landing?Tex.Blocks:Tex.Bark
     const k=landing?.12:-.073,c=landing?0xd7cdb6:detail?0x64503b:0x988063
     g.quad(radius(v,k,water-.23),radius(u,k,water-.23),radius(u,k,.242),radius(v,k,.242),c,tx,detail?.34:1.33,1,.48,1)
     if(!detail||landing)continue
     const h=.247+rand()*.056+.051*sin(21*v)+.047*sin(v*57)
     const wide=.232+rand()*.043,shade=color[Math.floor(rand()*color.length)]
     const [dx,,dz]=radius(v,.083+rand()*.036,0)
     const toe=water+rand()*.081+.033
     // Only the outer arc of each pile is exposed. Share vertices at
     // the waterline and cap the slanted cut with a single fan.
     const top:V3=[0,1,0],core=g.vertex([dx,h+.001,dz],top,tint(shade,1.144),Tex.Wood,.5,.5)
     for(let m=0;m<=8;m++){
        const q=v+(m-2.5)*tau/8
        const px=cos(q),pz=sin(q),size=.5*wide
        const tx=dx+px*size,tz=dz+pz*size,upper=h+px*.013*sin(v*47)
        const end=g.vertex([tx,upper,tz],top,tint(shade,1.17),Tex.Wood,.5+px*.15,.5+pz*.15)
        if(m)g.face(core,end,end-(m>6?1:4))
        if(m>5)continue
        const normal:V3=[px,0,pz],u=m*.125
        const low=g.vertex([tx,water-.166,tz],normal,shade,Tex.Bark,u,0,.5)
        g.vertex([tx,toe,tz],normal,shade,Tex.Bark,u,.383,.69)
        g.vertex([tx,upper,tz],normal,shade,Tex.Bark,u,1.21)
        if(m){
           g.face(low-4,low-3,low+1,low)
           g.face(low-3,low-2,low+2,low+1)
        }
     }
     const az=v+.005
     // Low tussocks along the rim cast narrow shadows on the split tops.
     if(rand()<.896){
        const height=.142+rand()*.139+.102*sin(v*19)
        for(let k=0;k<3;k++){
           const slide=.51-rand()*.407
           const [sx,,sz]=radius(az+k*.008,-slide,0)
           const angle=az+k*.77,px=sin(angle)*.223,pz=-cos(angle)*.223
           const h=.238+height*(.75+rand()*.57)
           const dx=cos(az)*.117,dz=sin(az)*.117
           const grass=tint(rand()<.721?0x9bb348:0x879832,.795+rand()*.38)
           if(k===0)g.quad([sx-px,.20,sz-pz],[sx+px,.20,sz+pz],[sx+px+dx,h,sz+pz+dz],[sx-px+dx,h,sz-pz+dz],grass,Tex.Grass,.968,.939,.536,1.136,.016,.019)
           for(let blade=0;blade<6;blade++){
              const t=blade*2.397+v*179+k*3.76,span=.471*height
              const u=sin(t),w=cos(t),x=sx+u*.037,z=sz+w*.037
              const lean=span*(1.28+.733*sin(t*3))
              const N=unit([u,1.17,w])
              const R=g.vertex([x+w*.013,.224,z-u*.013],N,grass,Tex.White,.5,.5,.599)
              g.vertex([x-w*.013,.224,z+u*.013],N,grass,Tex.White,.5,.5,.691)
              const tx=x+u*lean+dx*.311,tz=z+w*lean+dz*.311
              g.vertex([tx,h+sin(t*2)*.057,tz],N,grass,Tex.White,.5,.5,1.169)
              g.face(R,R+1,R+2)
           }
        }
     }
  }
  const [bx,bz]=bridge.center
  const head=bz+bridge.depth*.5
  // The square wings are drawn in both copies of the plan.
  for(const s of [-1,1]){
    const u=bx+s*2.257
    g.box(u,-.255,head+.033,1.608,.848,2.331,0xc8b9a2,Tex.Blocks,.673,1.22)
    g.box(u,.179,head+.064,1.64,.17,2.389,0xd0c1a6,Tex.Granite,1,1)
    if(detail)for(let j=0;j<4;j++){
       g.pin(u,.239,head-.822+j*.59,1.62,.067,.58,tint(0xc9bba5,1.014+.066*sin(u*5+j*19)),Tex.Granite)
    }
  }
}

const colors=[0x8eb852,0x86aa48,0x93be66,0x789d53,0x749d62,0x91af34,0x648f41,0x86a952]
function stem(g:Brush,x:number,z:number,water:number,h:number,phase:number){
   const u=cos(phase)*h*.315,v=sin(phase)*h*.315
   g.beam([x+u,water-.04,z+v],[x,water+h,z],.013,.013,0x7b9f36,'roll')
}
function pad(g:Brush,x:number,z:number,r:number,h:number,water:number,p:number,col:number,detail:boolean){
   const tall=h>.056,tilt=tall?.09+.39*sin(81*p):.008
   const level=water+h,bend=tall?.171:.072,n=detail?17:7
   const ref=g.vertex([x,level,z],[0,1,0],col,Tex.LotusLeaf,.5,.5,1.036)
   for(let j=0;j<n;j++){
      const v=j*tau/n,phi=v+p,dx=cos(phi),dz=sin(phi)
      const k=(.916+.074*sin(v*3+p)+.046*cos(v*5+p*3))*r
      const dy=tilt*cos(v)+bend*(.721+.396*sin(4*v+2*p)+.266*cos(7*v+p))
      const u=k*dx,w=k*dz
      const N=unit([-tilt*cos(p)-dx*(dy+.09),1,-tilt*sin(p)-dz*(dy+.09)])
      g.vertex([x+u,level+k*dy,z+w],N,col,Tex.LotusLeaf,.5+.477*cos(v),.5+.477*sin(v),.92+.13*cos(6*v+p))
   }
   for(let j=0;j<n;j++)g.face(ref,ref+1+(j+1)%n,ref+1+j)
   if(detail&&tall)stem(g,x,z,water,h,p)
}
function flower(g:Brush,x:number,z:number,water:number,h:number,r:number,phase:number,detail:boolean){
   const y=water+h
   const blush=sin(phase*39)>.27
   const white=blush?0xffc2c5:0xfff8d6,tip=blush?0xed5781:0xff91a4
   if(!detail){
      g.ball(x,y+r*.41,z,r*1.64,r*1.53,r*1.64,white)
      return
   }
   stem(g,x,z,water,h,phase)
   const closed=sin(phase*29)>.72
   for(let row=0;row<3;row++){
      const n=9-row*2
      for(let j=0;j<n;j++){
         const a=j*tau/n+row*2.1+phase,u=cos(a),v=sin(a)
         const reach=(closed?.546:1.166)-.205*row+.067*cos(a*5)
         const tall=(closed?1.41:.659)+row*.254+.227*cos(a*3+row*6.2)
         const pt=(w:number,dx:number,dy:number,col:number)=>{
            const q=(dx+.11)*r
            const norm=unit([u*(dx*.51-1),1.002-.193*row,v*(dx*.51-1)])
            return g.vertex([x+q*u-w*v*r,y+dy*r,z+q*v+w*u*r],norm,col,Tex.White,.5,.5)
         }
         const d=(closed?.27:.367)-row*.04
         const base=pt(0,0,-.041,0xe89c61)
         const mid=pt(0,reach*.55,tall*.194,0xffe2bc)
         const l=pt(-d,reach*.62,tall*.492,white),e=pt(d,reach*.62,tall*.492,white)
         const s=pt(-d*.68,reach*.903,tall*.824,blush?0xf79aaf:0xffdbc7)
         const t=pt(d*.68,reach*.903,tall*.824,blush?0xf79aaf:0xffdbc7)
         const end=pt(0,reach,tall,tip)
         g.face(base,l,mid);g.face(mid,e,base)
         g.face(l,s,mid);g.face(mid,t,e)
         g.face(s,end,mid);g.face(mid,end,t)
      }
   }
   if(!closed)g.ball(x,y+r*.383,z,r*.59,r*.526,r*.59,0xf7bd38)
}

// Patches are an interpretation of summer planting. Reject the bridge,
// the island, open approach and rounded shoreline before adding any leaves.
export function lotusGarden(g:Brush,water:number,detail:boolean){
   logBank(g,water,detail)
   const island=hyangwonIsland
   const rand=random(1884)
   const inWater=(x:number,z:number)=>{
      const edgeX=max(abs(x-pool.x)-pool.w*.5+pool.r,0)
      const edgeZ=max(abs(z-pool.z)-pool.d*.5+pool.r,0)
      return hypot(edgeX,edgeZ)<pool.r-.713&&
        hypot(x-island.x,z-island.z)>island.d*.5+.81&&
        (abs(x-bridge.center[0])>bridge.width*.5+.618||z>island.z)
   }
   const seeds=[
     [-19,-744,171,9.8,4.41],[-6,-733,45,3.72,2.41],[5,-748.4,93,5.61,2.34],[16,-738,68,4.2,3.09],
     [-22,-710,48,3.9,1.819],[-29,-701,83,6.982,2.47],[28,-714,99,5.07,4.62],
     [17,-700,98,4.54,3.06],[5,-695,24,2.22,1.45],[25,-683,91,6.2,3.55],
     [-18,-675,123,7.131,3.82],[-33.81,-691,81,6.776,3.92],[-11.96,-698,54,3.57,2.69],
     [-42.17,-721,61,2.98,5.66],[12,-675,33,2.5,3.7]
   ]
   for(const [x,z,count,w,d] of seeds){
      const phase=rand()*tau,M=cos(phase),N=sin(phase)
      const sample=()=>{
         const t=rand()*tau,l=Math.sqrt(rand())*(.841+.195*sin(3*t+phase)+.166*cos(t*5))
         const u=w*cos(t)*l,v=d*sin(t)*l
         return [x+M*u-N*v,z+N*u+M*v]
      }
      const leaves:number[][]=[]
      for(let j=0;j<count;j++){
         const [u,v]=sample()
         if(!inWater(u,v))continue
         const r=mix(.122,.374,rand()),c=colors[Math.floor(rand()*colors.length)]
         const h=rand()>.764?.113+.291*rand():.012+.034*rand()
         if(leaves.some(([x,z,s,y])=>abs(y-h)<.113&&hypot(x-u,z-v)<(s+r)*.749))continue
         leaves.push([u,v,r,h])
         pad(g,u,v,r,h,water,tau*rand(),c,detail)
      }
      for(let j=0;j<count/36;j++){
         const [u,v]=sample()
         if(inWater(u,v))flower(g,u,v,water,.28+rand()*.283,.082+rand()*.045,rand()*tau,detail)
      }
   }
}
