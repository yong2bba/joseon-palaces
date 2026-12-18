import type {V3} from '../../plan'
import type {Ramp} from '../../sections'
import type {Brush} from '../brush'
import type {Surface} from '../surface'
import {Tex,paint} from '../palette'
import {Stone,stampStone} from '../sculpt'
import {carving,curl,frame,ridge} from './chisel'
import {fluting} from './stone-bands'

const {cos,sin,PI,sqrt,abs}=Math
type Style='guardian'|'taegeuk'|'plain'|'council'|'myeong'

// The inner flights on the south part of the upper terrace
// end in carved heads (sheets 329 and 332). Dry plate 008670 gives the front,
// NRICH 1108 the arched side and three rectangular reserves.
function endFace(g:Surface,fine:boolean){
   const s=new Stone([-.192,-.059,.838],[.384,.712,.596],fine?.0065:.026)
   const b=frame(s),{oval:e,pen}=b
   e(0,.209,1.166,.136,.233,.128,.019)
   e(0,.303,1.217,.144,.148,.129,.024)
   e(0,.21,1.263,.139,.052,.09,.018)
   e(0,.25,1.273,.126,.087,.091,.021)
   e(0,.237,1.344,.127,.009,.032,-.003)
   e(0,.336,1.285,.05,.095,.054,.013)
   pen(.025,[0,.286,1.058,.125],[0,.414,1.068,.115],[0,.488,1.03,.063])
   pen(.012,[0,.287,1.324,.024],[0,.415,1.262,.021],[0,.489,1.158,.026],
       [0,.543,1.079,.022],[0,.551,1.016,.012])
   for(const d of [-1,1]){
      e(d*.062,.288,1.287,.078,.062,.074,.027)
      e(d*.035,.306,1.339,.037,.035,.031,.008)
      e(d*.031,.29,1.364,.013,.012,.017,-.004,.391*d)
      pen(.009,[0,.25,1.361,.011],[d*.046,.252,1.356,.013],
         [d*.081,.248,1.338,.014],[d*.121,.249,1.304,.013],[d*.132,.267,1.262,.008])
      e(d*.072,.382,1.284,.041,.034,.035,-.005,.453*d)
      e(d*.074,.384,1.293,.035,.027,.028,.004,.453*d)
      pen(.014,[d*.029,.401,1.308,.015],[d*.069,.434,1.259,.034],
          [d*.097,.438,1.219,.029],[d*.105,.451,1.157,.031])
      e(d*.12,.356,1.184,.043,.079,.077,.013,-d*.268,.58)
      e(d*.151,.37,1.192,.019,.033,.052,-.005,-d*.358,.58)
      pen(.009,[d*.016,.271,1.35,.014],[d*.08,.263,1.331,.011],
         [d*.135,.279,1.271,.016],[d*.141,.271,1.23,.013],[d*.14,.251,1.244,.011])
      e(.068*d,.04,1.185,.082,.08,.12,.023)
      e(d*.062,.026,1.26,.074,.039,.058,.011)
      for(let k=0;k<4;k++){
         const x=(.018+.036*k)*d
         pen(.004,[x,.089,1.211,.038],[x,.071,1.287,.027],[x,.051,1.31,.021],[x,-.007,1.316,.02])
      }
      if(fine)for(let k=1;k<4;k++){
         const x=d*k*.036
         pen(-.002,[x,.097,1.281,.004],[x,.064,1.323,.008],[x,.002,1.333,.007])
      }
   }
   s.plane(0)
   if(fine)s.reduction=(x,y,z)=>z>1.254&&y<.43?1:z<1.008?3:2
   stampStone(g,s.mesh(([x,y,z])=>{
      if(abs(x)<.059&&abs(y-.293)<.015&&z>1.342&&z<1.361)return .657
      if(abs(y-.236)<.008&&z>1.302&&z<1.342)return .573
      if(y>.363&&y<.403&&abs(x)>.04&&z>1.264&&z<1.303)return .759
      return 1
   }),1,0xffffff)
   if(!fine)return
   for(const d of [-1,1]){
      const side=(y:number,z:number)=>b.side(d,y,z,.21,.18)
      const front=(x:number,y:number)=>b.front(x*d,y,1.422,.406)
      for(let j=0;j<5;j++){
         ridge(g,s,t=>side(.1+.021*j+.049*sin(t*4.859),1.245-.193*t),.008,14,.963,.162)
         ridge(g,s,t=>side(.194+.307*t,.979+.021*j+.024*sin(t*PI*1.437)),.008,14,.901,.134)
         ridge(g,s,t=>front(.011+j*.013+.04*t,.165-.061*t-.012*sin(PI*t)),.006,9,.847,.334)
         ridge(g,s,t=>front(.018+.111*t,.397+.012*j+.028*sin(3.801*t)),.005,13,.92,.125)
      }
      ridge(g,s,t=>front(.073+.034*cos(t*PI*2),.384+.027*sin(t*PI*2)),.006,16,.886,.126)
      ridge(g,s,t=>front(.004+.093*t,.218-.004*sin(t*3.55)),.007,11,.784,.27)
      ridge(g,s,t=>front(.012+.104*t,.262-.013*sin(t*4.111)),.008,11,.888,.26)
      ridge(g,s,t=>front(.075+.013*cos(PI*2*t),.384+.013*sin(PI*2*t)),.004,11,.84,.116)
      for(let i=0;i<4;i++){
         const x=.018+.036*i
         ridge(g,s,t=>front(x-.016,.011+.061*t),.0041,9,.546,.279)
         ridge(g,s,t=>side(.371+.11*t+.006*i,1.214-.174*t-.018*i),.007,12,.976,.132)
      }
      for(const [z,y,r] of [[1.145,.294,.038],[1.208,.382,.036],[1.243,.263,.016]]){
         ridge(g,s,t=>{
            const [x,v]=curl(t,1.326,1.289)
            return side(y+v*r,z+x*r)
         },.006,17,.861,.203)
      }
   }
}

// A stone fillet turns continuously over the stair and returns
// across the crown. On the north flights the end disk is plain.
export function scroll(g:Surface,style:Style,fine:boolean,carve?:(g:Surface,side:number,width:number)=>void){
   const guard=style==='guardian',hall=style==='council',r=hall?.198:.162
   const width=hall?.172:.15,H=.935,base=guard?.24:hall?.091:.257
   const zc=1.37-r,yc=hall?.194:guard?.378:style==='plain'?.161:.16
   const end=guard?1.154:zc-.094,drop=hall?.676:guard?.553:.714
   const height=(t:number)=>H-drop*(1-sqrt(1-.93*t*t))/.735
   const N=fine?26:10
   // The centre ridge and two outer grooves follow the curve all the
   // way up to the back face, with a chamfer under the edge.
   const line=hall?[[0,0],[.91,0],[.98,-.009],[1,-.027]]:
      [[0,0],[.058,0],[.098,-.008],[.142,-.009],[.179,-.002],
       [.689,-.002],[.731,-.011],[.804,-.011],[.85,-.003],[.936,-.003],[1,-.019]]
   const cross=fine?line:[[0,0],[.873,0],[1,-.019]]
   for(let j=0;j<N;j++){
      const a=j/N,c=(j+1)/N
      for(const d of [-1,1]){
         const point=(t:number,k:number):V3=>[d*width*cross[k][0],height(t)+cross[k][1],end*t]
         for(let k=1;k<cross.length;k++){
            const pts:[V3,V3,V3,V3]=[point(a,k-1),point(c,k-1),point(c,k),point(a,k)]
            if(d<0)pts.reverse()
            const f=cross[k][1]<-.006&&cross[k-1][1]<-.006?.692:.98
            g.quad(...pts,0xffffff,Tex.Granite,.107,.282,f,f)
         }
         const k=cross.length-1
         const bottom=(t:number):V3=>[d*(width-.006),.001,end*t]
         g.quad(bottom(a),bottom(c),point(c,k),point(a,k),0xffffff,Tex.Granite,.139,.627,.855,1)
      }
   }
   g.box(0,.005,end*.499,2*width-.008,.013,end,0xfefdf9,Tex.Granite)
   // The plinth touches the treads. Its end is cut off behind the face.
   const length=guard?1.066:hall?1.235:style==='plain'?1.054:1.043
   g.box(0,base*.5,length/2,width*2+.009,base,length,0xffffff,Tex.Granite)
   if(!guard){
      const n=fine?28:12
      for(let k=0;k<n;k++){
         const a=2*PI*k/n,b=2*PI*(k+1)/n
         const P=(d:number,a:number):V3=>[d*width,yc+r*cos(a),zc+r*sin(a)]
         g.quad(P(-1,a),P(-1,b),P(1,b),P(1,a),0xffffff,Tex.Granite,.094,.371)
         for(const d of [-1,1]){
            g.tri([d*width,yc,zc],P(d,a),P(d,b),0xffffff,Tex.Granite,.352,.315)
         }
      }
   }else endFace(g,fine)
   if(fine)for(const d of [-1,1]){
      g.set(width*d,0,0,d*PI/2)
      if(carve)carve(g,d,width)
      if(style==='taegeuk'){
         // Three interlocking lobes return to the same central point.
         for(let n=0;n<3;n++){
            fluting(g,t=>{
               const a=2*PI*n/3+t*PI
               return [-d*(zc+.068*(cos(a)+cos(2*PI*n/3))),yc+.068*(sin(a)+sin(2*PI*n/3))]
            },.016,16,.106)
         }
      }
      if(style!=='council'&&style!=='plain'&&!guard){
         for(const radius of [.141,.154]){
            fluting(g,t=>[-d*(zc+radius*sin(2*PI*t)),yc+radius*cos(2*PI*t)],.007,26,.079)
         }
      }
      if(hall)continue
      for(let k=0;k<2;k++){
         const level=k?(style==='myeong'?.217:.155):.037
         fluting(g,t=>{
            const x=.016+(guard?.995:.994)*t
            const h=height(x/end)-level
            return [-d*x,h]
         },.01,19,.206)
      }
      g.set((width+.0045)*d,0,0,d*PI/2)
      if(guard)for(let j=0;j<3;j++){
         const x=(j+.5)*length/3
         for(let i=0;i<4;i++){
            const u=i%2?-1:1,v=i<2?1:-1
            fluting(g,t=>[-d*(x+u*(.111+.032*(1-cos(t*PI/2)))),.12+v*(.043+.032*(1-sin(PI*t/2)))],.0096,7,.155)
            if(i<2){
               fluting(g,t=>[-d*(x+.111*(1-t*2)),.12+.075*(i?-1:1)],.0096,5,.04)
               fluting(g,t=>[-d*(x+.143*(i?-1:1)),.077+.086*t],.0096,5,.036)
            }
         }
         fluting(g,t=>[-d*(j*length/3+.008),.012+.215*t],.008,4)
      }else for(const z of [.07,.515,.996]){
         for(const shift of [-.028,.028])fluting(g,t=>[-d*(z+shift),.006+t*(base-.01)],.008,5,.16)
      }
   }
   g.set()
   g.unitBlock()
}

const pieces={
   guardian:carving('상월대 계단 서수',(g,fine)=>scroll(g,'guardian',fine),11),
   taegeuk:carving('월대 태극 소맷돌',(g,fine)=>scroll(g,'taegeuk',fine),9),
   plain:carving('월대 북쪽 소맷돌',(g,fine)=>scroll(g,'plain',fine),10),
   council:carving('사정전 소맷돌',(g,fine)=>scroll(g,'council',fine),10)
}
export const plainCheek=pieces.plain
export function sideCheek(g:Brush,s:Ramp,x:number,fine:boolean){
   const council=s.kind==='council',shape=pieces[council?'council':s.ending??'plain']
   const rises=council?1:2
   const foot=s.bottom+(s.top-s.bottom)*rises/s.n
   const depth=council?1.642:s.ending==='guardian'?1.37:s.ending==='plain'?1.327:1.403
   const width=council?.36:s.ending==='guardian'?.3:s.ending==='plain'?.314:.336
   const tall=foot-s.bottom
   const seat=s.length*(s.n-1-rises)/(s.n-1)+.044
   g.pin(x,s.bottom+.5*tall-.011,.5*seat,width+.01,tall+.026,seat,paint.slab,Tex.Granite)
   g.part(fine?shape.near:shape.far,x,foot-.006,depth*.5-.006,width,s.top-foot+.011,depth,paint.stone)
}
