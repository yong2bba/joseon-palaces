import type {Building} from '../../plan'
import type {Brush} from '../brush'
import {Tex,paint,tint} from '../palette'
import {carving} from './chisel'

// One square and two selectable layers. The seal, the diaper and the
// turned edge strips are all in the same plane in the survey elevations.
export const patternTile=carving('꽃담 문양전',(g,fine)=>{
   const k=fine?25:2
   for(let j=0;j<=k;j++)for(let i=0;i<=k;i++){
      const u=i/k,v=j/k
      const index=g.vertex([u-.5,v-.5,0],[0,0,1],0xffffff,Tex.White,(3+u*250)/512,(3+v*250)/512)
      if(i&&j)g.face(index-k-2,index-k-1,index,index-1)
   }
},6)
export function brickTile(g:Brush,id:number,fine:boolean,x:number,y:number,z:number,w:number,h:number,angle=0){
   const u=w*Math.cos(angle),v=w*Math.sin(angle)
   g.stamp(fine?patternTile.near:patternTile.far,[x,y,z],[u,v,0],[-h*v/w,h*u/w,0],[0,0,1],
      0xfff4df,Tex.WallTile+(id>>2),(id%2)*.5,(1-(id>>1)%2)*.5)
}

const {PI,sin,cos}=Math
export function masonryRows(g:Brush,z:number,w:number,bottom:number,h:number,n:number,col=0xcac0ad){
   const pitch=h/n
   for(let k=0;k<n;k++){
      const num=Math.round(w/(pitch*1.041)),step=w/Math.max(1,num)
      for(let j=0;j<num+k%2;j++){
         const a=Math.max(0,j-k%2*.5),b=Math.min(num,j+1-k%2*.5)
         const x=(a+b)*step*.5-w*.5,y=bottom+(k+.5)*pitch
         g.pin(x,y,z,(b-a)*step-.014,pitch-.014,.034+.016*sin(9.47*x+12.42*k),
            tint(col,.951+.063*sin(w+23*j+12.646*k)),Tex.Granite,.165,.131)
      }
   }
}
function panels(g:Brush,z:number,w:number,y:number,h:number,fine:boolean,design:number){
   const n=Math.max(1,Math.round(w/(h*.953)))
   for(let j=0;j<n;j++)brickTile(g,design,fine,((j+.5)/n-.5)*w,y,z,w/n,h)
}
export function flowerFrame(g:Brush,x:number,y:number,z:number,w:number,h:number,r:number,fine:boolean){
   for(const d of [-1,1]){
      const n=Math.max(1,Math.round(w/(2.33*r)))
      for(let j=0;j<n;j++){
         const t=((j+.5)/n-.5)*w
         brickTile(g,6,fine,x+t,y+d*(h-r)*.5,z,w/n,r,d===1?0:PI)
      }
      const m=Math.max(1,Math.round((h-2*r)/(2.33*r)))
      for(let j=0;j<m;j++){
         const t=((j+.5)/m-.5)*(h-2*r)
         brickTile(g,6,fine,x+d*(w-r)*.5,y+t,z,(h-2*r)/m,r,-d*PI*.5)
      }
      for(const offset of [0,1]){
         const a=w-2*r*offset,b=h-2*r*offset
         g.pin(x,y+b*d*.5,z+.008,a+.024,.023,.029,0xaf6548,Tex.Granite)
         g.pin(x+a*d*.5,y,z+.008,.023,b,.029,0xbe764f,Tex.Granite)
      }
   }
}

// Stepped D/E junction beside the rear gate, survey plate 311.
// Keep the key fret continuous round both re-entrant corners.
function stepped(g:Brush,w:number,z:number,side:number,fine:boolean){
   const r=.287,hi=2.42,bt=.891,lo=2.054,bb=.562
   const a=-w*.5,b=w*.5,c=.08*w,q=c-r
   const field=(x1:number,y1:number,x2:number,y2:number,id:number)=>{
      const n=id>3?1:Math.max(1,Math.round((x2-x1)/(y2-y1)))
      for(let i=0;i<n;i++)brickTile(g,id,fine,side*(x1+(x2-x1)*(i+.5)/n),(y1+y2)/2,z,(x2-x1)/n,y2-y1)
   }
   const mid=q-.771
   field(a+r,bt+r,mid,hi-r,side>0?3:0)
   field(mid,bt+r,q,hi-r,side>0?3:5)
   field(q,bb+r,b-r-(side>0?.38:0),lo-r,side>0?3:0)
   // The narrow upright by the door bears a flowering branch.
   if(side>0)brickTile(g,7,fine,b-r-.196,(lo+bb)*.5,z+.006,.381,lo-bb-2*r)
   const path=[[a+r*.5,hi-r*.5],[c-r*.5,hi-r*.5],[c-r*.5,lo-r*.5],
      [b-r*.5,lo-r*.5],[b-r*.5,bb+r*.5],[q-r*.5,bb+r*.5],[q-r*.5,bt+r*.5],[a+r*.5,bt+r*.5]]
   for(let j=0;j<path.length;j++){
      const [x,y]=path[j],[u,v]=path[(j+1)%path.length]
      const length=Math.hypot(u-x,v-y)+(v===y?r:-r)
      const n=Math.max(1,Math.round(length/.65))
      for(let i=0;i<n;i++){
         const h=length*((i+.5)/n-.5)
         const center=(x+u)*.5+h*Math.sign(u-x)
         brickTile(g,6,fine,side*center,(v+y)*.5+h*Math.sign(v-y),z+.002,length/n,r,
            Math.atan2(v-y,(u-x)*side))
      }
      for(const k of [-1,1])g.pin(side*((x+u)*.5+(v!==y?k*r*.5:0)),(y+v)*.5+(v===y?k*r*.5:0),z+.009,
         v===y?length:.028,v!==y?length+.044:.028,.03,0xb76544,Tex.Granite)
   }
}

// Plate 311 A/B are ashlar walls. C has inset ceramic fields. D/E
// return around the moon gate and descend one course at the elbow.
export function gardenWall(g:Brush,b:Building,lod:number,t:number){
   const w=b.width,d=b.depth
   const mode=b.form!.slice(-1),plain=mode==='A'||mode==='B'
   const fine=lod===2,low=mode==='B'||mode==='C'?.1:mode==='D'?.24:.27
   g.box(0,low*.5,0,w+.025,low,d+.063,paint.stone,Tex.Granite,w*.51,.162,.81,1,1)
   const z=d*.5
   if(plain){
      g.box(0,low+.76,0,w+.011,1.52,d,0xf4e7d9,Tex.Blocks,w/1.601,2.816,.83,1,3)
      const bottom=low+1.52
      g.box(0,(t+bottom)/2,0,w,t-bottom,d-.043,0xb29e91,Tex.Brick,w/2.216,.766)
      if(fine)for(const k of [-1,1])masonryRows(g,k*z,w,low,1.52,8)
   }else{
      const hook=mode==='E',high=mode==='D',step=hook&&!b.orientation
      const H=high?.924:hook?.898:.84
      const base=high?.837:hook?.51:.274,r=high?.303:hook?.297:.281
      g.box(0,.5*(base+low),0,w+.021,base-low,d,0xe6d0b6,Tex.Blocks,w/1.31,.425)
      g.box(0,.5*(t+base),0,w+.023,t-base,d-.029,0xfff4e3,Tex.BrickRed,w/1.81,(t-base)/.754,.91,1,3)
      if(step){
         g.box(-w*.21,t+.082,0,w*.58+.023,.624,d-.029,0xfff4e3,Tex.BrickRed,w*.58/1.81,.624/.754)
         g.pin(-w*.21,t+.257,0,w*.58+.033,.053,d+.09,0xac6848,Tex.Granite)
         g.pin(-w*.21,t+.328,0,w*.58+.062,.117,d+.183,0xcfb49d,Tex.Granite)
      }
      for(const k of [-1,1]){
         g.set(b.center[0],0,b.center[1],b.orientation*PI/180+(k<0?PI:0))
         if(fine)masonryRows(g,z,w,low,base-low,high?3:1,0xbcab9e)
         const W=w-.073
         if(W<1.6)continue
         if(step){
            stepped(g,W,z,k,fine)
            continue
         }
         const turn=b.orientation===270?1:k
         const n=Math.max(1,Math.round(W/3.394))
         const ww=W/n
         for(let i=0;i<n;i++){
            const mid=ww*((i+.5)-n*.5)
            const X=b.center[0]+cos(b.orientation*PI/180)*mid*k
            const Z=b.center[1]-sin(b.orientation*PI/180)*mid*k
            g.set(X,0,Z,b.orientation*PI/180+(k<0?PI:0))
            const y=base+r+H*.5+(high?.054:hook?.052:.076),inner=ww-2*r
            flowerFrame(g,0,y,z,ww,H+2*r,r,fine)
            if(inner>1.986&&!hook){
               const left=(inner-.756)*.5
               brickTile(g,(i+1)%2?4:5,fine,0,y,z,.756,H)
               for(const j of [-1,1]){
                  const x=(left+.756)*.5*j
                  const num=Math.max(1,Math.round(left/H))
                  for(let t=0;t<num;t++)brickTile(g,turn*j>0?0:high?1:k===1?2:3,fine,x+((t+.5)/num-.5)*left,y,z,left/num,H)
                  g.pin(j*.378,y,z+.009,.037,H,.036,0xa05a42,Tex.Granite)
               }
            }else panels(g,z,inner,y,H,fine,hook?(k>0?3:0):i%2?0:1)
         }
      }
      g.origin(b)
   }
   const step=mode==='E'&&!b.orientation,u=step?w*.29:0,span=step?w*.42:w
   g.pin(u,t-.138,0,span+.033,.053,d+.09,0xac6848,Tex.Granite,w*.552,.046)
   g.pin(u,t-.067,0,span+.062,.117,d+.183,0xcfb49d,Tex.Granite,w*.596,.118)
}
