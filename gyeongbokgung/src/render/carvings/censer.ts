import type {V3} from '../../plan'
import type {Brush} from '../brush'
import {type Surface} from '../surface'
import {Stone} from '../sculpt'
import {Tex,paint} from '../palette'
import {band,chase,roundPoint,bronze,high,old} from './bronze'
import {carving,frame,finishBlock,ridge,curl} from './chisel'
import {dragonMask,dragonLines,dragonInk} from './dragon'

const {sin,cos,PI,abs,sqrt}=Math
const rim=1.332,stone=.382

// B004604 and Gogung Culture 13, pp. 10–11. The cylindrical support under
// the bowl is a stone laid on a flat octagon. Both stay fixed to the dais.
export const dais=carving('용향로 받침돌',(g,fine)=>{
   const at=(k:number,r:number,y:number)=>roundPoint((k+.5)*PI/4,r,y)
   const levels=[[.538,0],[.549,.009],[.549,.182],[.539,.195]]
   for(let i=0;i<8;i++){
      for(let j=0;j<3;j++){
         const [r,y]=levels[j],[s,h]=levels[j+1]
         g.quad(at(i,r,y),at(i+1,r,y),at(i+1,s,h),at(i,s,h),0xf7edd8,Tex.Granite,.28,.179,j===0?.78:1)
      }
      g.tri([0,.195,0],at(i,.539,.195),at(i+1,.539,.195),0xf7edd8,Tex.Granite,.279,.289)
   }
   g.lathe(0,0,0,[[.341,.194],[.363,.219],[.384,.307],[.381,.352],[.369,.376],
      [.363,stone],[.328,stone],[0,stone]],fine?48:20,0xffffff,Tex.Granite)
},12)

// The upright neck carries an elongated head, raked split horns,
// upturned lip, a narrow open mouth and a thin pendant under the jaw.
const crest=carving('용향로 용두',(g,fine)=>{
   const s=new Stone([-.621,-.13,-.786],[1.278,1.723,1.594],fine?.0178:.071)
   const b=frame(s),h=frame(s,[0,.862,.035],0,.037,1.072)
   b.oval(0,.275,-.151,.147,.415,.131,.031)
   b.pen(.051,[0,.132,-.148,.146],[0,.472,-.107,.128],[0,.755,-.107,.228])
   for(const d of [-1,1]){
      b.pen(.023,[d*.123,.764,-.175,.094],[d*.178,1.062,-.16,.062],
         [d*.177,1.205,-.156,.053],[d*.164,1.311,-.133,.03])
      b.pen(.016,[d*.061,1.03,.006,.06],[d*.067,1.161,.145,.058],[d*.054,1.228,.329,.015])
      b.oval(d*.251,.863,-.095,.081,.129,.179,.024,d*.813,.732)
   }
   b.pen(.014,[0,.622,.284,.033],[0,.318,.216,.027],[0,.141,.09,.024],[0,.107,.036,.021])
   dragonMask(h,fine)
   h.oval(0,-.092,.267,.222,.059,.191,-.012)
   for(const d of [-1,1]){
      h.pen(.015,[d*.144,-.007,.308,.032],[d*.144,-.087,.326,.022],[d*.142,-.111,.332,.01])
      h.pen(.013,[0,-.158,.312,.022],[d*.075,-.161,.317,.02],[d*.152,-.135,.29,.018])
      h.pen(.018,[0,.026,.312,.062],[d*.075,.034,.35,.052],[d*.188,.024,.262,.021])
      h.oval(d*.063,.119,.311,.066,.072,.089,.021)
   }
   if(fine)s.reduction=(x,y,z)=>z>.012&&y>.48||y>1.105?1:2
   finishBlock(g,s,fine,g=>{
      dragonLines(g,s,h)
      for(const d of [-1,1]){
         for(let j=0;j<4;j++){
            for(let i=0;i<3;i++)ridge(g,s,t=>b.side(d,.287+.052*j+.066*t-.043*sin(t*PI),-.284+.081*i+.086*t,.267,.258),.013,8,.928,.29)
            ridge(g,s,t=>h.side(d,.119-j*.071-.087*t,.239-.461*t,.383,.265),.015,9,.911,.282)
            ridge(g,s,t=>b.side(d,.04+.082*j+.054*sin(4*t),-.239+.224*t,.351,.331),.018,8,.922,.126)
         }
      }
   },dragonInk(h))
},7.5)

// The perforations through the lip are three lines to each of eight
// bearings. Parts of the trigrams are covered by the domed cover.
function annulus(g:Surface,a:number,b:number,r0:number,r1:number,y:number,h:number,col:number){
   const p=(k:number,r:number,t:number)=>roundPoint(k,r,t)
   g.quad(p(a,r0,h),p(a,r1,h),p(b,r1,h),p(b,r0,h),col,Tex.Bronze)
   g.quad(p(b,r0,y),p(b,r1,y),p(a,r1,y),p(a,r0,y),old,Tex.Bronze)
   g.quad(p(a,r0,y),p(a,r0,h),p(b,r0,h),p(b,r0,y),old,Tex.Bronze)
   g.quad(p(a,r1,y),p(b,r1,y),p(b,r1,h),p(a,r1,h),col,Tex.Bronze)
   g.quad(p(a,r0,y),p(a,r1,y),p(a,r1,h),p(a,r0,h),old,Tex.Bronze)
   g.quad(p(b,r0,y),p(b,r0,h),p(b,r1,h),p(b,r1,y),old,Tex.Bronze)
}
export function trigrams(g:Surface,height=rim){
   const holes=[7,3,5,1,0,4,2,6]
   for(const [i,mask] of holes.entries()){
      const a=i*PI/4+PI/8
      for(let j=0;j<3;j++){
         const r=.264+j*.024,b=r+.012
         const put=(p:number,q:number)=>annulus(g,a+p,a+q,r,b,height-.021,height,bronze)
         put(-PI/8,-.24);put(-.24,-.147);put(.147,.24);put(.24,PI/8)
         if(!(mask&(1<<j)))put(-.032,.032)
      }
   }
   for(const [r,b] of [[.245,.264],[.276,.288],[.3,.312],[.324,.35]]){
      g.lathe(0,0,0,[[r,height],[b,height],[b,height-.021],[r,height-.021],[r,height]],64,bronze,Tex.Bronze)
   }
}

// Perforate the cap between three continuous cast ribs. In profile
// each opening comes to a point, then swells into the next cloud.
function openwork(g:Surface,fine:boolean){
   const y=rim+.002
   if(!fine){
      g.lathe(0,y,0,[[.268,0],[.235,.058],[.144,.125],[.063,.147],[0,.155]],24,bronze,Tex.Bronze)
      return
   }
   const point=(k:number,u:number,offset=0)=>roundPoint(k,.284*cos(u),y+.177*sin(u)-.057+offset)
   const n=21
   for(let j=0;j<n;j++){
      const a=(j+.02)*2*PI/n,delta=PI*2/n
      for(let band=0;band<3;band++){
         const base=.317+band*.277
         // Adjacent lobes alternate in size and the three rings stagger.
         const start=a+delta*(band*.475)
         const pt=(u:number,b:number,Y=0)=>{
            const w=abs(u-.5)*2
            const gap=Math.max(0,1-w*w*1.56)**.56
            const f=.133+.047*sin(u*PI*2)+(b-.5)*.139*gap
            return point(start+delta*u,base+f,Y)
         }
         for(let i=0;i<10;i++){
            const u=i/10,v=(i+1)/10
            const inner=(t:number)=>point(start+delta*t,base+.277),outer=(t:number)=>point(start+delta*t,base)
            g.quad(outer(u),outer(v),pt(v,0),pt(u,0),bronze,Tex.Bronze)
            g.quad(pt(u,1),pt(v,1),inner(v),inner(u),bronze,Tex.Bronze)
            if(i>0&&i<9)for(const b of [0,1]){
               g.quad(pt(u,b,-.012),pt(v,b,-.012),pt(v,b),pt(u,b),old,Tex.Bronze,1,1,.437,.752)
            }
         }
         for(const d of [-1,1])chase(g,t=>{
            const [x,u]=curl(t,-1.156,1.166)
            return point(start+delta*(.167+.172*x*d+(d>0?.685:0)),base+.109+.074*u,.0011)
         },.0041,11,high)
      }
   }
   for(let j=0;j<21;j++){
      const a=j*2*PI/21
      for(let k=0;k<3;k++)for(const d of [-1,1])chase(g,t=>point(a+t*.304,
         .341+.272*k+.016*d+.078*sin(t*PI)**2,.0018),.004,10,high)
   }
   g.lathe(0,0,0,[[.124,y+.101],[.113,y+.109],[.078,y+.134],[.051,y+.142],[.026,y+.144],[0,y+.144]],42,bronze,Tex.Bronze)
   for(let j=0;j<8;j++)chase(g,t=>{
      const [x,z]=curl(t,-.616,1.385),a=(j+x*.393)*PI*.25
      return roundPoint(a,.085+z*.025,y+.128-z*.017)
   },.005,16,high)
}
const bowl=carving('용향로 몸체와 투각 뚜껑',(g,fine)=>{
   const n=fine?72:24
   // A very fine horizontal line at the join, otherwise a clear waist.
   g.lathe(0,0,0,[[0,.73],[.133,.733],[.249,.77],[.286,.786],[.308,.811],[.349,.875],[.36,.912],
      [.365,.966],[.367,1.006],[.363,1.013],[.367,1.019],[.349,1.118],
      [.341,1.153],[.328,1.185],[.287,1.224],[.253,1.244],[.25,1.257],[.257,1.263],
      [.257,1.298],[.336,1.309],[.344,1.316],[.245,1.316],[.245,1.248],[0,1.225]],n,bronze,Tex.Bronze)
   g.lathe(0,0,0,[[.333,rim-.022],[.351,rim-.02],[.354,rim-.007],[.354,rim+.006],[.347,rim+.011],[.342,rim+.003]],
      n,high,Tex.Bronze)
   if(fine)trigrams(g)
   else g.lathe(0,rim,0,[[.346,0],[.243,0]],24,old,Tex.Bronze)
   band(g,n,rim+.006,.264,.008)
   openwork(g,fine)
   if(!fine)return
   for(const [h,r] of [[.785,.29],[.913,.359],[1.135,.346],[1.25,.256]])band(g,n,h,r,.004)
},9)

// The same pair of narrow, hollow handgrips terminates in two slanting
// plaques. The phoenix on their inner surface follows the cast diagonal.
const ear=carving('용향로 봉황 손잡이',(g,fine)=>{
   g.box(0,1.237,.308,.158,.031,.14,old,Tex.Bronze)
   for(const d of [-1,1])g.box(d*.065,1.343,.362,.029,.199,.032,bronze,Tex.Bronze)
   const p=(x:number,t:number,height=0):V3=>[x,1.429+t*.08+height*.558,.356+t*.054-height*.83]
   for(const [a,b] of [[0,1],[1,0]]){
      const s=.076*(1-2*a),h=.029*(.5-a)
      g.quad(p(s,0,h),p(s,1,h),p(-s,1,h),p(-s,0,h),bronze,Tex.Bronze)
      g.quad(p(s,0,h),p(s,0,-h),p(s,1,-h),p(s,1,h),high,Tex.Bronze)
      g.quad(p(s,b,h),p(s,b,-h),p(-s,b,-h),p(-s,b,h),high,Tex.Bronze)
   }
   if(!fine)return
   for(const d of [-1,1]){
      chase(g,t=>p(d*.063,.07+.861*t,.016),.004,5)
      chase(g,t=>p(.062-.123*t,d>0?.91:.093,.016),.004,5)
      // Emblems on the grip and the pair of S scrolls below.
      for(let j=0;j<3;j++){
         chase(g,t=>p(d*(.005+.042*t),.455+.339*t-.104*sin(t*PI)-j*.078,.017),.0031,8)
         chase(g,t=>p(d*(.005+.015*j+.01*sin(PI*t)),.409-.266*t,.015),.003,6)
      }
      chase(g,t=>[.081*d,1.236+.01*sin(t*PI*2),.263+.104*t],.0035,11)
   }
   chase(g,t=>p(.008*sin(t*6.1),.284+.51*t,.016),.005,10)
   chase(g,t=>p(-.023*t,.723+.076*sin(t*PI),.016),.005,6)
},6)

export const leg=carving('용향로 수면문 다리',(g,fine)=>{
   const n=fine?18:9
   g.lathe(0,0,0,[[.063,stone-.005],[.061,.42],[.054,.434],[.041,.461],[.042,.539],
      [.046,.597],[.061,.646],[.086,.676],[.092,.717],[.112,.76],[.088,.816],[0,.831]],n,bronze,Tex.Bronze)
   if(!fine)return
   for(let i=0;i<8;i++){
      const a=2*i*PI/8
      g.set(.04*sin(a),0,.04*cos(a),a)
      g.lathe(0,0,0,[[.024,.38],[.023,.398],[.021,.414],[.009,.439]],8,high,Tex.Bronze,1.146)
      g.set(0,0,0,a)
      for(let j=0;j<6;j++)chase(g,t=>roundPoint((t-.5)*.853,.043+.001*(j-2)**2*.459,
         .441+.027*j+.012*sin(t*PI)),.0023,6,high)
   }
   g.set()
   for(const d of [-1,1]){
      // Two flaring brows and eyes, short snout, teeth at the root of
      // the shank, then the curls down the sides of the face.
      for(let j=0;j<3;j++)chase(g,t=>roundPoint(d*(.027+1.432*t),.098+j*.006,
         .729+j*.014+.016*sin(PI*t*2.93)),.006,11,high)
      for(let k=0;k<2;k++)chase(g,t=>[d*(.001+.098*t),.699+.039*t+.011*k+.019*sin(t*PI),
         .09-.071*t*t],.01-k*.004,12,high)
      g.lathe(d*.039,.683,.078,[[.011,-.027],[.023,-.012],[.024,.009],[.012,.024],[0,.026]],10,bronze,Tex.Bronze,1.219)
      chase(g,t=>[d*(.042+.024*cos(PI*t)),.686-.024*sin(PI*t),.081+.013*sin(PI*t)],.006,11,high)
      for(let j=0;j<2;j++)chase(g,t=>{
         const [x,y]=curl(t,.621,1.314)
         return roundPoint(d*(1.37+.48*x),.091+j*.011,.689+.033*y+.058*j)
      },.006,14,high)
      chase(g,t=>[d*(.005+.066*t),.624+.034*t+.006*sin(PI*t*2),.059-.02*t*t],.007,13,high)
   }
   g.lathe(0,.671,.076,[[.012,-.029],[.018,-.009],[.018,.014],[.006,.033]],10,high,Tex.Bronze,1.36)
},8)

// Raised lotus, row of cast dots and the tips of two breaking waves.
// The thin background follows the radius of the bowl, not a cylinder.
const bands=carving('용향로 복련과 수파문',(g,fine)=>{
   const p=(x:number,y:number,r=0):V3=>{
      const radius=y<1?(y<.811?.308+(y-.811)*.88:y<.875?.349+(y-.875)*.653:.349+(y-.875)*.297):
         y<1.185?.329+(1.185-y)*.371:.329+(1.185-y)*1.108
      return roundPoint(x,radius+.00165+r,y)
   }
   for(const d of [-1,1]){
      chase(g,t=>p(d*(.098-.022*t-.071*t**5),1.235-.074*sin(PI*t*.564)),.0048,fine?9:4)
      if(fine){
         chase(g,t=>p(d*(.063-.015*t-.046*t**4),1.233-.064*sin(PI*t*.526)),.004,7)
         chase(g,t=>p(.105*d*t,1.143+.018*t**3),.003,9)
      }
      chase(g,t=>p(d*.051-.021*sin(PI*t)+.062*t,.793+.096*t),.0047,fine?9:5)
      if(fine)chase(g,t=>p(d*.046-.036*sin(PI*t)+.039*t,.795+.089*t),.0037,13)
      if(fine)for(let j=0;j<2;j++){
         chase(g,t=>{
            const [x,y]=curl(t,-2.163,1.253)
            return p(d*.047+.047*x-.016*j,.889+.021*y-.026*j)
         },.0038,12,high)
      }
   }
   if(!fine)return
   chase(g,t=>p(.011*sin(PI*t*2),1.23-.059*t),.005,9)
   for(let i=-1;i<=1;i++){
      const [x,y,z]=p(i*.064,1.128,-.003)
      g.lathe(x,y,z,[[.004,-.006],[.007,0],[.003,.006]],6,high,Tex.Bronze)
   }
},6)

export function incense(g:Brush,fine:boolean){
   const part=(shape:typeof crest,x=0,y=0,z=0,angle=0,col=0xffffff,tex=Tex.White,w=1,h=1,d=1)=>
      g.part(fine?shape.near:shape.far,x,y,z,w,h,d,col,tex,1,1,angle)
   part(dais,0,0,0,0,paint.stone)
   part(bowl)
   part(crest,0,1.465,.016,0,bronze,Tex.Bronze,.108,.244,.143)
   for(let j=0;j<3;j++){
      const a=j*PI*2/3
      part(leg,.214*sin(a),0,.214*cos(a),a)
   }
   for(const d of [-1,1])part(ear,0,0,0,d*PI/2)
   for(let j=0;j<30;j++)part(bands,0,0,0,j*PI/15)
}
