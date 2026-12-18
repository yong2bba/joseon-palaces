import type {V3} from '../../plan'
import type {Brush,Carving} from '../brush'
import {paint,Tex} from '../palette'
import {squareTurn,beads,lotusRow,fluting} from './stone-bands'
import {carving} from './chisel'
import {stairBeast} from './stair-beast'

const {PI,cos,sin,sqrt,hypot,abs}=Math
// The old glass plate 018799 preserves the shape of the joint against
// the post. A half of the upper and lower scrolls dies into its flat side.
const newel=carving('영제교 엄지기둥',(g,fine)=>{
   squareTurn(g,[[.171,0],[.172,.04],[.163,.614],[.166,.683],[.175,.706],[.177,.718]],.017)
   squareTurn(g,[[.178,.718],[.18,.728],[.176,.75],[.191,.76],[.1935,.775],[.185,.788],
      [.18,.841],[.191,.857],[.191,.86]],.019)
   if(fine){
      beads(g,.738,.17,10,.0166)
      lotusRow(g,.777,.075,.181)
      for(let k=0;k<4;k++){
         const a=k*PI/2
         g.set(.17*sin(a),0,.17*cos(a),a)
         for(const d of [-1,1])fluting(g,t=>[d*.14-.002*d*t,.029+.646*t],.004,6,.106)
      }
      g.set()
   }
},10)
export function dragonPost(g:Brush,s:number,t:number,fine:boolean){
   g.part(fine?newel.near:newel.far,0,0,0,1,1,1,paint.stone)
   stairBeast(g,'seated',0,.857,0,fine,[-s*t*.374,.315,.371],0,0xd5ccbb)
}

// The lobed faces look across the bridge, not along the handrail.
// The central drum has opposed rows of beads and a ring of petals.
const vase=carving('하엽동자',(g,fine)=>{
   const n=fine?16:9
   const leaf=(path:Parameters<typeof fluting>[1],r:number,n:number,taper:number,height=.88)=>
      fluting(g,path,r,n,taper,height,Tex.Granite,2)
   g.lathe(0,0,0,[[.167,.286],[.226,.32],[.232,.381],[.204,.401],
      [.212,.453],[.217,.524],[.206,.592],[.225,.619],[.225,.673],[.194,.724]],n,0xffffff,Tex.Granite,.905)
   if(fine){
      for(let j=0;j<14;j++){
         const a=j*2*PI/14
         g.set(.209*sin(a),.5,.191*cos(a),a)
         g.lathe(0,0,0,[[.018,-.087],[.041,-.048],[.044,.029],[.017,.084]],5,0xfffefb,Tex.Granite,.477)
      }
      for(const y of [.363,.637])for(let j=0;j<18;j++){
         const a=j*PI/9
         g.set(.214*sin(a),y,.193*cos(a),a)
         g.lathe(0,0,0,[[.025,-.033],[.038,-.003],[.028,.033]],6,0xffffff,Tex.Granite,.791)
      }
   }
   // An elliptical rolled end curls in and is echoed by two more
   // small veins. Invert the fan for the underside of the handrail.
   for(const d of [-1,1]){
      const y=(v:number)=>d>0?v:1-v
      g.set()
      for(const a of [-1,1]){
         const k=fine?21:9
         for(let j=0;j<=k;j++){
            const t=j/k,x=-.496+.992*t
            const u=Math.max(0,(Math.abs(x)-.289)/.208)
            const f=sqrt(Math.max(.001,1-u*u))
            for(const v of [-1,1]){
               const h=y(.164+v*f*.156+.017*u)
               const m=g.vertex([x,h,a*(.224-.034*u**7)], [0,0,a],0xffffff,Tex.Granite,t,(v+1)/2,.952)
               if(j&&v===1){
                  const flip=d*a<0
                  if(flip)g.face(m-3,m-2,m,m-1)
                  else g.face(m-3,m-1,m,m-2)
               }
            }
         }
      }
      for(const v of [-1,1]){
         const k=fine?21:9
         for(let j=0;j<k;j++){
            const rim=(i:number,a:number):[number,number,number]=>{
               const x=-.496+.992*i/k,u=Math.max(0,(Math.abs(x)-.289)/.208)
               return [x,y(.164+v*sqrt(Math.max(.001,1-u*u))*.156+.017*u),a*(.224-.034*u**7)]
            }
            g.quad(rim(j,-1),rim(j+1,-1),rim(j+1,1),rim(j,1),0xfffdf9,Tex.Granite)
         }
      }
      g.box(0,y(.044),0,.521,.095,.436,0xffffff,Tex.Granite)
      if(!fine)continue
      for(const dir of [-1,1]){
         g.set(0,0,.224*dir,dir<0?PI:0)
         for(const a of [-1,1]){
            // Returning lobes end in a teardrop, the tip of the roll
            // rests under the two fillets running down from the neck.
            leaf(t=>[a*(.29+.126*t+.022*sin(PI*t)),y(.178+.045*sin(PI*t)-.037*t)],.025,10,.531)
            leaf(t=>[a*(.303+.111*t),y(.175-.048*sin(t*2.614))],.018,8,.411)
            for(let i=0;i<2;i++){
               leaf(t=>[a*(.122+.048*i+.182*t-.008*sin(2*PI*t)),y(.323-.231*t+.021*i-.028*sin(PI*t))],.02,9,.346)
            }
            leaf(t=>[a*(.183+.026*sin(PI*t)),y(.067+.191*t)],.017,7,.396)
         }
         // Three pendent petals partially disappear into the lower
         // bevel. A four-pronged stem rises through the gaps.
         for(let i=-1;i<=1;i++){
            const x=i*.131
            for(const a of [-1,1]){
               leaf(t=>[x+a*(.054*sin(PI*t)**.73+.012*t),y(.058+.126*t-.026*abs(i))],.016,7,.222)
               leaf(t=>[x+a*.04*sin(PI*t),y(.142+.084*t-.021*abs(i))],.014,6,.239)
            }
            leaf(t=>[x+.011*sin(PI*t*i),y(.206+.108*t-.018*abs(i))],.015,5,.321)
         }
      }
   }
   g.set()
},8)

// Eight flat faces, not a smooth normal around a round cylinder.
// The pinched ends reveal the separate stone lengths on the supports.
export const octagonal:Carving={name:'팔각 돌란대',make:g=>{
   const scale=.5/cos(PI/8)
   const profile=[[-.5,.932],[-.495,1],[.495,1],[.5,.932]]
   const pt=(i:number,j:number):V3=>{
      const [v,w]=profile[i],a=(j+.5)*PI/4
      return [sin(a)*scale*w,v,cos(a)*scale*w]
   }
   for(let j=0;j<8;j++)for(let i=0;i<3;i++){
      g.quad(pt(i,j),pt(i,j+1),pt(i+1,j+1),pt(i+1,j),0xffffff,Tex.Granite,.297,i===1?.973:.025,i===0?.667:1,i===2?.667:1)
   }
   for(const i of [0,3])for(let j=1;j<7;j++)g.tri(pt(i,0),pt(i,j),pt(i,j+1),0xf0e9dd,Tex.Granite)
}}

// Local rail from the first post to the last. On an incline, rotate
// the support about the transverse axis to keep both ends flush with
// the sloping granite. Each seam in the octagonal rail lies on a leaf.
export function lotusRail(g:Brush,length:number,count:number,fine:boolean,width=.557,h=.55,
   slope=0,origin:V3=[-length/2,0,0],rail=.189){
   const rise=slope/length,run=length/(count+1),c=1/hypot(1,rise),s=rise*c
   const contact=h+rail*.5-.0045
   const point=(u:number,v:number):V3=>slope
      ?[origin[0],origin[1]+u*rise+c*v,origin[2]-u+s*v]
      :[origin[0]+u,origin[1]+v,origin[2]]
   for(let j=0;j<=count+1;j++){
      const u=run*j
      const end=j===0?1:j===count+1?-1:0
      const w=end?width*.77:width
      const block=fine?vase.near:vase.far
      if(slope)g.stamp(block,point(u+end*.086,0),[0,w*s,-w*c],[0,c*h,s*h],[h,0,0],paint.stone)
      else g.stamp(block,point(u+end*.121,0),[w,0,0],[0,h,0],[0,0,h],paint.stone)
      if(j<=count&&!(j%2)){
         const n=Math.min(2,count+1-j)
         const start=u,stop=u+n*run-.002
         g.beam(point(start,contact),point(stop,contact),rail,rail,paint.stone,octagonal,Tex.Granite,1,n*run*.916)
      }
   }
}
