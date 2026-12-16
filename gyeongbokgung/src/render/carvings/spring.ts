import type {V3} from '../../plan'
import type {Brush} from '../brush'
import {Tex,paint as p,tint} from '../palette'
import {carving} from './chisel'
import {grid} from './garden-stone'

const {PI,sin,cos,asin,max,abs}=Math
const panel=carving('열상진원 예서',(g,fine)=>grid(g,512,106,fine?96:8,fine?18:2),7)
const stone=Tex.Granite,water=0x4f5643
// Local origin at the covered well. The second bend is off its axis.
// A sunken annulus, then two beds of stone descending to the pond.
export function spring(g:Brush,x:number,z:number,fine:boolean){
   g.set(x,0,z-.946)
   g.box(0,.242,0,4.274,.49,3.308,0x928573,Tex.Blocks,2,.35)
   for(const side of [-1,1])g.box(2.217*side,.343,0,.162,.69,3.309,p.granite,Tex.Paving,.11,1.8)
   // Two projecting returns of the paving run into the crooked wall.
   g.box(2.686,.344,0,.818,.69,3.297,p.granite,Tex.Paving,1.08,1.65)
   g.box(.197,.339,-1.811,3.061,.682,.318,p.slab,Tex.Paving,2.42,.314)
   for(let i=0;i<4;i++){
      const y=.693-i*.171
      g.box(3.236+i*.319,y*.5,0,.314,y,3.274,p.slab,Tex.Granite,.298,.84,.849)
   }
   const n=fine?64:16
   for(let j=0;j<n;j++){
      const a=j*2*PI/n,b=(j+1)*2*PI/n
      const pt=(t:number,y:number,r=0):V3=>[r?sin(t)*r:2.137*sin(t)/max(abs(sin(t)),abs(cos(t))),y,
          r?cos(t)*r:1.654*cos(t)/max(abs(sin(t)),abs(cos(t)))]
      const c=tint(0xcfc2aa,1+.037*sin(PI*.5*Math.floor(j*20/n)))
      g.quad(pt(a,.691),pt(b,.691),pt(b,.691,1.446),pt(a,.691,1.446),c,Tex.Paving,.173,.32,1,1,.173*j)
      g.quad(pt(b,.421,1.446),pt(a,.421,1.446),pt(a,.691,1.446),pt(b,.691,1.446),c,stone,.244,.31,.47)
   }
   g.lathe(0,0,0,[[1.402,.488],[1.243,.492],[1.243,.653],[1.211,.681],[.992,.704],[.832,.715],[.04,.716]],n,0xb8aa95,stone)
   g.lathe(0,0,0,[[1.448,.546],[1.242,.546]],n,0x474839,Tex.Basin)
   for(const s of [-1,1]){
      const c=s<0?p.slab:0xd4c7af,u=s*.002,v=s*.653
      g.box(s*.317,.849,0,.627,.271,1.113,c,stone,.734,.283,.87)
      g.box(s*.317,.721,.565,.627,.026,.021,c,stone,.701,.031)
      g.box(s*.317,.974,.565,.627,.02,.021,c,stone,.701,.027)
      g.box(s*.317,.982,.565,.631,.009,.023,0x857a69,stone,.603,.018)
      const a:V3=[u,.985,.593],b:V3=[v,.985,.593],d:V3=[v,1.048,.593],e:V3=[u,1.122,.593]
      const f:V3=[u,.985,-.582],h:V3=[v,.985,-.582],k:V3=[v,1.048,-.582],l:V3=[u,1.122,-.582]
      for(const [r,t,y,w] of [[a,b,d,e],[d,k,l,e],[b,h,k,d],[h,f,l,k],[f,h,b,a],[f,a,e,l]]){
         g.quad(...(s>0?[r,t,y,w]:[t,r,w,y]) as [V3,V3,V3,V3],c,stone,.673,r===d?1.08:.24,.881)
      }
      g.box(s*1.073,.433,1.655,2.141,.517,.121,tint(c,.931),stone,1.874,.527,.772)
      g.box(s*1.066,.254,1.859,2.125,.526,.296,c,stone,2.01,.44,.817)
   }
   g.part(fine?panel.near:panel.far,0,.849,.571,1.262,.254,1,0xcdbfa9,Tex.GardenStone,0,0)
   g.box(0,.846,.572,.006,.257,.006,0x716655,stone)
   g.box(0,1.047,.586,.006,.128,.008,0x756858,stone)
   g.box(0,.514,1.832,4.272,.024,.415,p.slab,stone,3,.279)
   g.box(-1.596,.265,2.833,1.077,.526,1.204,p.slab,Tex.Paving,.66,1)
   g.box(1.596,.265,2.349,1.077,.526,.277,p.slab,Tex.Paving,.66,.26)
   // Springing and curved soffit of the actual opening, with the
   // channel continuing under the wall. No black decal on the facade.
   const face=2.219,r=.085,k=fine?16:6
   for(const s of [-1,1]){
      g.box(s*1.114,.26,face-.107,2.058,.514,.214,p.slab,stone,1.52,.422,.688)
      if(s<0)g.box(-.712,.179,2.844,.674,.349,1.25,0xcabfa9,stone,.577,.254,.748)
      else{
         for(const t of [-1,1]){
            g.box(.712,.18,2.846+t*.339,.674,.347,.571,0xcabfa9,stone,.577,.254,.748)
            g.box(1.434,.067,2.846+t*.199,.768,.34,.286,0xbeb29d,stone,.59,.233,.785)
         }
         g.floor(1.1,.143,2.846,1.459,.116,water,Tex.Moss)
         g.quad([1.823,.142,2.791],[1.823,.142,2.901],[1.823,-.472,2.901],[1.823,-.472,2.791],0x455950,Tex.Basin)
      }
      g.box(s*.23,.095,2.345,.29,.19,.252,0xb9ac92,stone)
   }
   for(let j=0;j<k;j++){
      const a=PI*j/k,b=PI*(j+1)/k
      const d:V3=[-r*cos(a),.252+r*sin(a),face],e:V3=[-r*cos(b),.252+r*sin(b),face]
      g.quad(d,e,[e[0],.517,face],[d[0],.517,face],p.slab,stone,.1,.371,.603)
      g.quad(e,d,[d[0],d[1],face-.215],[e[0],e[1],face-.215],0x756957,stone)
   }
   g.floor(0,.517,face-.107,2*r,.214,p.slab,stone)
   g.box(0,.252,2.018,2*r,.22,.013,0x201e19,stone)
   g.floor(0,.158,2.31,2*r,.645,water,Tex.Moss)
   g.quad([-r,.107,2.625],[r,.107,2.625],[r,.158,2.616],[-r,.158,2.616],water,Tex.Moss)
   // A round recess in a *flat* slab, fed from the north. Two real
   // cuts in its perimeter leave the incoming and outgoing runs open.
   const C=2.846,R=.246,a=.375
   for(let i=0;i<4;i++){
      const gap=i===0?r:i===1?.052:0,delta=asin(gap/R),m=fine?14:4
      const cx=cos(i*PI/2),sz=sin(i*PI/2)
      const local=(u:number,v:number,y:number):V3=>[u*cx-v*sz,y,C+u*sz+v*cx]
      for(const s of [-1,1]){
         const wet=0x8e8064
         const arc=(t:number,y:number)=>local(s*R*sin(t),-R*cos(t),y)
         const outer=(t:number)=>local(s*(gap+(a-gap)*t),-a,.19)
         for(let j=0;j<m;j++){
            const t=(l:number)=>delta+(PI/4-delta)*l/m
            const l=arc(t(j),.19),h=arc(t(j+1),.19)
            const edge=(p:V3,q:V3,u:V3,v:V3,ink:number,ao=1)=>{
               if(s===1)g.quad(p,q,u,v,ink,stone,.072,.183,ao,1,j*.072)
               else g.quad(q,p,v,u,ink,stone,.072,.183,ao,1,j*.072)
            }
            edge(l,h,outer((j+1)/m),outer(j/m),0xbeb39c)
            edge(arc(t(j),.064),arc(t(j+1),.064),h,l,wet,.452)
         }
         if(gap){
            const l=arc(delta,.19),h=outer(0)
            const low=(v:V3):V3=>[v[0],.098,v[2]]
            g.quad(low(l),low(h),h,l,wet,stone)
         }
      }
   }
   g.lathe(0,0,C,[[R+.001,.147],[.002,.147]],n,0x3a4339,Tex.Moss)
   g.floor(.309,.143,C,.151,.104,water,Tex.Moss)
   g.box(0,.068,3.327,.75,.238,.213,p.granite,stone)
}
