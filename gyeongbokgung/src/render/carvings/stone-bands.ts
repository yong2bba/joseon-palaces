import type {V2,V3} from '../../plan'
import {Tex,paint} from '../palette'
import {type Surface,unit} from '../surface'
import type {Brush} from '../brush'
import {carving,curl} from './chisel'
const {PI,cos,sin,hypot}=Math

// Carve a continuous ridge with a dark root in the local plane of a
// band. The plane itself is the stone moulding. z is the outward axis.
export function fluting(g:Surface,path:(t:number)=>V2,r:number,n:number,taper=.16,high=.88,tex=Tex.Granite,segments=4,col=0xffffff){
   const start=g.count
   for(let j=0;j<=n;j++){
      const t=j/n,[x,y]=path(t),a=path(Math.max(0,t-.004)),b=path(Math.min(1,t+.004))
      const u=b[0]-a[0],v=b[1]-a[1],len=hypot(u,v)||1
      const radius=r*(1-taper*t)
      for(let k=0;k<=segments;k++){
         const f=(k*4/segments-2)*.867,s=sin(f),h=cos(f)
         const X=v*s/len,Y=-u*s/len
         const z=radius*(h*high-(j&&j<n?.032:.566))
         const id=g.vertex([x+radius*X,y+radius*Y,z],unit([X*high,Y*high,h]),col,tex,
            x*.491,y*.493,k===0||k===segments?(segments===2?.756:.568):.906+.132*h)
         if(k&&id>=start+segments+2)g.face(id-segments-2,id-segments-1,id,id-1)
      }
   }
}
const lotus=carving('대좌 겹연꽃',(g,fine)=>{
   for(const d of [-1,1]){
      for(const a of fine?[0,.104]:[0]){
         fluting(g,t=>[d*(.135+.267*sin(1.85*t)-.221*t**6-a*.82),.046+.805*sin(t*PI*.592)+.072*t-a*.75],.048,
            fine?15:6,.13,.927)
      }
      if(fine)fluting(g,t=>{
         const [x,y]=curl(t,.631,1.15)
         return [d*(.171+.139*x),.454+.176*y]
      },.042,17,.443)
   }
   if(fine){
      fluting(g,t=>[0,.173+.598*t],.043,7,.394)
      fluting(g,t=>[.051*cos(PI*2*t),.75+.064*sin(PI*2*t)],.042,9,.1)
   }
},9)

const flower=carving('대좌 꽃넝쿨',(g,fine)=>{
   for(let k=0;k<(fine?7:4);k++){
      const a=2*PI*k/(fine?7:4)
      fluting(g,t=>{
         const u=t*PI*2,x=.233+.124*sin(u),y=.092*cos(u)
         return [.735*(x*cos(a)-y*sin(a)),.5+y*cos(a)+x*sin(a)]
      },.058,fine?11:5,.131)
   }
   fluting(g,t=>[.049*cos(t*2*PI),.5+.061*sin(t*2*PI)],.071,fine?10:4,.01)
   if(fine)for(const d of [-1,1]){
      fluting(g,t=>[d*(.147+.353*t),.5+d*(.294*sin(t*PI*.963)-.071*t)],.049,13,.5)
      fluting(g,t=>{
         const [u,v]=curl(t,-.704,1.193)
         return [d*(.355+.122*u),.5+d*(.213*v-.094)]
      },.045,17,.41)
   }
},9)

// Fore and aft elevations in plates 017705/14/22 show two broad courses,
// narrow beaded edges, an upright and an inverted band, and flowers between.
export function guardianSeat(g:Brush,near:boolean,top:number,sand:number){
   // Each seam ends at the next course, with unequal left and right headers.
   function blocks(w:number,d:number,a:number,b:number,xs:number[],zs:number[]){
      const x=[-w/2,...xs,w/2],z=[-d/2,...zs,d/2]
      g.pin(0,(a+b)/2,0,w-.024,b-a,d-.024,paint.shadeStone,Tex.Granite)
      for(let i=1;i<x.length;i++)for(let j=1;j<z.length;j++){
         const c=[sand,0xcabca5,0xd1c4ac,0xd3c6b2][(i*3+j)%4]
         g.pin((x[i]+x[i-1])/2,(a+b)/2,(z[j]+z[j-1])/2,x[i]-x[i-1]-.008,b-a-.006,
            z[j]-z[j-1]-.008,c,Tex.Granite,.759,.538)
      }
   }
   blocks(2.24,3.21,0,.23,[0],[-.334])
   blocks(1.746,2.742,.23,.661,[-.346,.257],[.266])
   blocks(1.746,2.742,.661,1.088,[-.481,.153],[-.315])
   // True offsets at the mitres. Four narrow rolls run along the lip.
   const levels=[
      [1.094,1.864],[1.116,1.904],[1.148,1.907],[1.15,1.89],
      [1.162,1.909],[1.192,1.91],[1.199,1.891],[1.208,1.902],
      [1.23,1.901],[1.237,1.884],[1.248,1.89],[1.271,1.887],
      [1.274,1.881],[1.45,1.674],[1.462,1.619],[1.483,1.701],
      [1.518,1.693],[1.531,1.558],[1.791,1.558],[1.81,1.691],
      [1.846,1.693],[1.854,1.654],[1.863,1.734],[2.016,1.973],
      [2.025,1.989],[2.051,1.994],[2.059,1.983],[2.069,2.009],
      [2.102,2.01],[2.11,1.991],[2.118,2.012],[2.158,2.014],[top,1.954]
   ]
   g.box(0,1.089,0,1.859,.017,2.864,sand,Tex.Granite)
   for(let f=0;f<4;f++){
      g.set(0,0,0,f*PI/2)
      const width=(w:number)=>w+f%2*1.005,depth=(w:number)=>(w+(1-f%2)*1.005)*.5
      for(let i=1;i<levels.length;i++){
         const [y,w]=levels[i-1],[h,u]=levels[i]
         const a=width(w)/2-.037,b=width(u)/2-.037,z=depth(w),q=depth(u)
         const c=i===18?0xc9b9a3:sand
         g.quad([-a,y,z],[a,y,z],[b,h,q],[-b,h,q],c,Tex.Granite,a,.152,i===17?.654:.942,i===18?.721:1)
         g.quad([a,y,z],[a+.037,y,z-.037],[b+.037,h,q-.037],[b,h,q],c,Tex.Granite,.076,.137)
      }
      // One matrix per petal. Using equal offsets on the sloping face
      // keeps the roll on both sides continuous across the middle seam.
      for(const [i,j] of [[13,12],[22,23],[17,18]]){
         const floral=i===17
         const [y0,w0]=levels[i],[y1,w1]=levels[j]
         const z=depth(w0),dy=y1-y0,dz=depth(w1)-z,L=hypot(dy,dz)
         const n=floral?5+4*(f%2):9+5*(f%2)
         const W=(width(w0)+width(w1))*.5-(floral?.228:.195),r=W/n
         const normal=dy<0?-1:1
         const proto=floral?flower:lotus
         for(let k=0;k<n;k++){
            g.stamp(near?proto.near:proto.far,[(k+.5)*r-W/2,y0,z],[r,0,0],[0,dy,dz],
               [0,-dz/L*.265*normal,dy/L*.239*normal],floral?0xc4b59d:sand)
         }
         if(floral)for(const d of [-1,1]){
            g.pin(d*(width(w0)*.5-.076),y0+dy*.5,z,.061,dy,.087,sand,Tex.Granite)
            if(near)for(let k=0;k<7;k++){
               g.beam([d*(width(w0)*.5-.109),y0+.022+.035*k,z+.038],
                  [d*(width(w0)*.5-.039),y0+.022+.035*k,z+.038],.03,.028,sand,'oct',Tex.Granite)
            }
         }
      }
   }
   g.set()
   g.floor(0,top,0,1.952,2.955,sand,Tex.Granite,1.681,2.31)
}

// A square shaft keeps flat sides despite its bevelled arrises. A section
// is half-width, elevation. The last value can shorten a particular bevel.
export function squareTurn(g:Surface,section:number[][],chamfer=.016,top=true,tex=Tex.Granite){
   const oct=([r,y,e=chamfer]:number[])=>{
      const q=r-e
      return [[q,y,r],[r,y,q],[r,y,-q],[q,y,-r],[-q,y,-r],[-r,y,-q],[-r,y,q],[-q,y,r]] as V3[]
   }
   let last=oct(section[0])
   for(let j=1;j<section.length;j++){
      const next=oct(section[j])
      for(let k=0;k<8;k++){
         const b=(k+1)%8
         g.quad(last[k],last[b],next[b],next[k],0xffffff,tex,1,1,j===1?.78:.914,1)
      }
      last=next
   }
   if(top)for(let i=1;i<=6;i++)g.tri(last[0],last[i],last[i+1],0xffffff,tex)
}

export function beads(g:Surface,y:number,rad:number,n=9,r=.017){
   for(let k=0;k<4;k++){
      g.set(0,0,0,k*PI/2)
      for(let i=0;i<n;i++){
         const x=rad*(i*2/n-1)
         g.lathe(x,y,rad,[[.007,-r],[r*.979,-r*.469],[r*1.064,.227*r],[.768*r,.839*r],[.004,r]],7,0xfffcf4,Tex.Granite,.783)
      }
   }
   g.set()
}

// A petal broadens from its foot, folds about the centre rib and
// comes to a point just under the moulded rim. Each face is distinct.
export function lotusRow(g:Surface,bottom:number,h:number,rad:number,n=6){
   const w=(2*rad-.009)/n
   for(let k=0;k<4;k++){
      g.set(0,0,0,k*PI/2)
      for(let i=0;i<n;i++){
         const x=w*(i-(n-1)*.5)
         for(let j=0;j<=6;j++){
            const t=j/6
            const r=w*(t<.5?.468+.036*sin(2*t):.503-.491*((t-.5)*2)**1.48)
            const y=bottom+h*t
            for(let m=0;m<=6;m++){
               const a=(m-3)*.524
               const z=rad+.013*cos(a)*(.63+.38*sin(t*PI))-.004*(t**3+(1-t)**3)
               const v=g.vertex([x+r*sin(a),y,z],unit([.741*sin(a),.248*(t-.5),cos(a)]),0xffffff,Tex.Granite,m/6,t,.724+.29*cos(a))
               if(j&&m)g.face(v-8,v-7,v,v-1)
            }
         }
      }
   }
   g.set()
}
