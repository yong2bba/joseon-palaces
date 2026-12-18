import type {Brush} from '../brush'
import type {Surface} from '../surface'
import {type Building} from '../../plan'
import {Tex,paint} from '../palette'
import {carving,curl} from './chisel'
import {chase,roundPoint,band,high,old,bronze} from './bronze'
import {leg,dais,trigrams} from './censer'
import {pad} from './water-pot'

const {cos,sin,PI}=Math

// Junghwajeon repair survey, detail 158. Dimensions begin at the paws,
// clear of the stone seat. The holes run through a flat annular brim.
const rim=.94
const body=carving('중화전 향로 몸체와 팔괘',(g,fine)=>{
 const n=fine?80:24
 g.lathe(0,0,0,[[0,.282],[.113,.284],[.206,.308],[.254,.339],[.308,.389],[.344,.427],
   [.366,.475],[.381,.526],[.386,.57],[.385,.61],[.381,.665],[.363,.726],[.35,.754],
   [.342,.769],[.299,.811],[.263,.839],[.263,.913],[.286,.918],[.251,.926],
   [.24,.928],[.24,.833],[.331,.728],[.356,.616],[.346,.51],[.293,.41],[.19,.335],[0,.306]],n,bronze,Tex.Bronze)
 g.lathe(0,0,0,[[.343,.915],[.36,.917],[.36,.934],[.354,rim],[.345,rim],[.345,.918]],n,high,Tex.Bronze)
 if(fine)trigrams(g,rim)
 else g.lathe(0,rim,0,[[.349,0],[.242,0]],n,old,Tex.Bronze)
 for(const [h,r,k] of [[.353,.27,.006],[.548,.385,.007],[.563,.385,.004],[.62,.385,.006],
   [.735,.36,.004],[.749,.352,.005],[.834,.27,.008],[.916,.265,.006],[.935,.244,.004]]){
    band(g,n,h,r,k)
 }
 // A removable fine screen above the hollow centre in the plan.
 if(fine){
    for(let j=0;j<2;j++){
       g.set(0,0,0,j*PI/2)
       for(let i=-20;i<=20;i++){
          const x=i*.01157
          g.box(x,.921+j*.002,0,.0028,.0026,2*Math.sqrt(.242**2-x**2),old,Tex.Bronze)
       }
    }
    g.set()
 }
},7)

const handle=carving('중화전 향로 귀',(g,fine)=>{
 g.box(0,.868,.326,.12,.069,.154,bronze,Tex.Bronze)
 for(const d of [-1,1]){
    g.box(d*.039,.961,.375,.042,.194,.052,bronze,Tex.Bronze)
 }
 g.box(0,1.052,.377,.12,.033,.054,bronze,Tex.Bronze)
 const p=(x:number,t:number,u:number):[number,number,number]=>[x,1.077+.114*t+.012*u,.38+.14*t-.01*u]
 // Grip facet inclined outwards. Clip the two outer corners.
 const outline=[[-.06,0],[-.06,.85],[-.04,1],[.04,1],[.06,.85],[.06,0]]
 for(const [i,[x,t]] of outline.entries()){
    const [w,v]=outline[(i+1)%6]
    g.quad(p(x,t,-1),p(w,v,-1),p(w,v,1),p(x,t,1),high,Tex.Bronze)
    for(const d of [-1,1]){
       const a=p(x,t,d),b=p(w,v,d)
       g.tri(p(0,.5,d),d>0?b:a,d>0?a:b,bronze,Tex.Bronze)
    }
 }
 if(!fine)return
 for(const d of [-1,1]){
    for(let j=0;j<4;j++){
       const a=j*PI*.5
       chase(g,t=>{
          const [x,z]=curl(t,.417,1.22)
          return p(.027*cos(a)+.021*x,.49+.229*sin(a)+.188*z,d*1.1)
       },.0048,17,high)
    }
    chase(g,t=>p(.05*d,.045+.797*t,d),.003,2)
 }
},6)

// One section of the raised lotus and cast waves. The radial profile
// changes most steeply beside the feet. Each spray follows that slope.
const spray=carving('중화전 향로 파도와 연판',(g,fine)=>{
 const p=(x:number,y:number,r=.002)=>roundPoint(x,(y<.426?.344+(y-.427)*.967:
   y<.476?.366+(y-.475)*.457:y<.541?.38+(y-.526)*.273:y<.663?.384:
   y<.733?.381-(y-.665)*.31:.263)+r,y)
 for(const d of [-1,1]){
    chase(g,t=>p(d*(.118-.011*t-.107*t**6),.733-.105*sin(PI*.5*t)),.005,fine?10:4)
    chase(g,t=>p(d*.114*t,.864+.03*t*t),.0048,fine?7:4)
    if(fine){
       chase(g,t=>p(d*(.088-.011*t-.077*t**4),.732-.083*sin(PI*.5*t)),.003,10)
       chase(g,t=>p(d*.109*t,.843+.03*t*t),.0033,7)
       chase(g,t=>p(d*.105*t,.389-.027*sin(t*PI)),.004,8)
    }
 }
 if(!fine)return
 chase(g,t=>p(.007*sin(t*PI),.72-.075*t),.0045,7)
 for(let j=0;j<3;j++){
    const a=j*.072-.087
    for(let k=0;k<2;k++){
       chase(g,t=>p(a-.047+.119*t+.026*sin(t*PI*2),.383+.118*t-.012*j-.017*k),.0035,11)
    }
    chase(g,t=>{
       const [x,z]=curl(t,.441,1.22)
       return p(a+.045*x,.508-.023*j+.017*z)
    },.004,13)
    for(const y of [.603,.534]){
       const [x,h,z]=p(a,y,-.003)
       g.lathe(x,h,z,[[.005,-.009],[.01,-.002],[.007,.006],[0,.009]],7,high,Tex.Bronze)
    }
 }
},5)


// The cauldron flares very slightly towards the base. Keep the raised
// bands and the inscription on its actual conical surface.
const iron=0x664635,edge=0x745441
const radius=(y:number)=>.639-(y-.335)*.038
const pot=carving('중화전 드므 몸체와 띠',(g,fine)=>{
 const n=fine?84:28
 g.lathe(0,0,0,[[0,.119],[.25,.151],[.415,.196],[.579,.28],[.642,.314],[.64,.338],
   [.618,.885],[.633,.897],[.634,.909],[.629,.913],[.602,.913],[.591,.903],
   [.592,.869],[.611,.343],[.552,.313],[.342,.22],[.142,.175],[0,.164]],n,iron,Tex.Patina)
 for(const y of [.36,.491,.612,.707,.782]){
    const r=radius(y)
    g.lathe(0,y,0,[[r-.003,-.007],[r+.006,-.003],[r+.006,.005],[r-.003,.008]],n,edge,Tex.Patina)
 }
 g.lathe(0,.834,0,[[.603,0],[.579,-.001],[0,-.002]],n,0x3d4542,Tex.Basin)
},9)

function stroke(g:Surface,a:number,y:number,b:number,h:number,r=.0047){
 const n=Math.max(1,Math.ceil(Math.abs(b-a)*11))
 chase(g,t=>{
    const v=y+(h-y)*t
    return roundPoint(a+(b-a)*t,radius(v)+.0017,v)
 },r,n,edge,5,.04,Tex.Patina)
}

function disc(g:Surface,a:number,y:number,r:number){
 chase(g,t=>{
    const v=y+r*cos(2*PI*t)
    return roundPoint(a+(r/.625)*sin(2*PI*t),radius(v)+.002,v)
 },.0045,19,edge,5,.006,Tex.Patina)
}

const panels=['만자문','사다리꼴'].map((key,back)=>carving('중화전 드므 '+key,(g,fine)=>{
 // In the upper row a panel three squares wide interrupts the triangles.
 const line=(a:number,y:number,b:number,h:number)=>stroke(g,a,y,b,h)
 for(const d of [-1,1]){
   line(.39*d,.361,.294*d,.49)
   line(.103*d,.361,.211*d,.49)
   line(.645*d,.361,.738*d,.49)
   if(back){
      line(.046*d,.492,.128*d,.612)
      line(.351*d,.492,.256*d,.612)
   }else line(.298*d,.492,.298*d,.612)
   line(.452*d,.492,.552*d,.612)
   line(.729*d,.492,.645*d,.612)
   if(fine)disc(g,.324*d,.745,.016)
 }
 if(!fine||back)return
 for(let i=-1;i<=1;i++){
    const a=i*.197
    if(i<1)line(a+.0985,.492,a+.0985,.612)
    for(const d of [-1,1]){
       line(a,.552,a,.552+d*.041)
       line(a,.552,a+d*.07,.552)
       line(a,.552+d*.041,a-d*.07,.552+d*.041)
       line(a+d*.07,.552,a+d*.07,.552+d*.041)
    }
 }
},6))

// Raised square forms re-drawn as short strokes on a 12 by 12 grid.
// Read clockwise from the double happiness emblem, looking down.
const letters:Record<string,number[][]>={
 '囍':[-1,1].flatMap(d=>{
    const x=6+2.87*d
    return [[x-2.5,1,x+2.5,1],[x,0,x,2.5],[x-2,2.5,x+2,2.5],
       [x-2,4,x+2,4,x+2,6,x-2,6,x-2,4],[x-1.2,6,x-.83,7.7],
       [x+1.2,6,x+.83,7.7],[x-2.6,7.7,x+2.6,7.7],[x-2,9,x+2,9,x+2,11.5,x-2,11.5,x-2,9]]
 }),
 '聖':[[.5,1,5.3,1,5.3,6.4],[1,1,1,6,5.3,6],[1,2.6,5.3,2.6],[1,4.3,5.3,4.3],
    [7.3,1.4,11,1.4,11,5.1,7.3,5.1,7.3,1.4],[3,7.6,9,7.6],[6,7.6,6,11.5],[3,9.5,9,9.5],[2.1,11.5,10,11.5]],
 '壽':[[3,1.2,9,1.2],[6,0,6,3],[2,3,10,3,9,4.6,3,4.6],[6,4.6,6,7.2],[3,5.9,9,5.9],
    [1,7.3,11,7.3],[2.2,9,4.6,9,4.6,11.3,2.2,11.3,2.2,9],[6.2,9,10.7,9],[9,7.5,9,11.9,8.1,11.4],[6.7,10,7.7,10.6]],
 '萬':[[1,1.5,11,1.5],[4,0,4,2.7],[8,0,8,2.7],[3,3.4,9,3.4,9,7,3,7,3,3.4],[3,5.2,9,5.2],
    [6,3.4,6,10.7],[1.5,11.9,1.5,8.6,10.5,8.6,10.5,11.9,9.3,11.5],[3.4,11,8.4,10.5,7.9,9.9]],
 '歲':[[3,1,3,3.5],[6,.25,6,3.5],[6,1.5,10,1.5],[1,3.5,11,3.5],[.4,10,2,7.5,2,5.2,10,5.2],
   [6.4,4,7.4,8,9,10.3,11.4,11.7],[10,6.9,8,9,4.8,11.6],[3.4,6.9,6,6.9],[4.8,7,4.8,9.5,4,10],[3.6,8,2.5,10.2]],
 '國':[[.5,.6,11.5,.6,11.5,11.5,.5,11.5,.5,.6],[2,3.6,10,3.6],[6.4,1.6,7,5,8,8,9.8,9.7,10,8],
   [8,1.8,9,2.5],[2.7,5.1,5,5.1,5,7.5,2.7,7.5,2.7,5.1],[2,9.7,5.6,8.4],[9.4,5,8.5,7,5.9,10.1]],
 '泰':[[2,1.7,10,1.7],[2.8,3.4,9.2,3.4],[1,5.1,11,5.1],[6,0,5,4.6,3,7.2,.5,8.5],[7.2,5.1,9,7,11.5,8],
   [6,6.3,6,11.7,4,11.4],[3.1,7.8,4.4,8.6],[1.8,11.3,4.7,9.6],[8.5,7.7,7.4,9.1],[6.2,8.1,8.6,10.4,10.5,11]],
 '平':[[1.4,1,10.6,1],[6,1,6,11.7],[.5,7,11.5,7],[1.9,2.8,3.5,5.6],[10,2.7,8.2,5.6]],
 '年':[[3,0,2,2.4,.5,4.3],[2.4,1.8,11,1.8],[2.4,4.8,10,4.8],[3,4.9,3,8.1],[.5,8.2,11.5,8.2],[7,1.8,7,12]]
}
const inscriptions=['囍聖壽萬歲','國泰平萬年'].map(text=>carving('중화전 드므 '+text,(g,fine)=>{
 const a=[PI/2+.145,PI/2-.144,-.141,-PI/2+.146,-PI]
 if(fine)for(const [i,key] of [...text].entries()){
    for(const path of letters[key]){
       for(let j=2;j<path.length;j+=2){
          const u=(m:number)=>a[i]+(path[m]-6)*.0092,y=(m:number)=>.695-path[m]*.00578
          stroke(g,u(j-2),y(j-1),u(j),y(j+1),.00295)
       }
    }
 }
 for(const t of [.124,-PI/2-.127])disc(g,t,.66,.019)
 for(let j=0;j<3;j++){
    const r=.034*cos(PI*j/3),h=.022*sin(PI*j/3)
    stroke(g,-PI+.211-r,.66-h,-PI+.211+r,.66+h,.0032)
 }
},5))

export function vessels(g:Brush,b:Building,lod:number){
 const court=b.survey!.court!
 g.origin(b)
 for(const [x,z,w] of court.blocks!){
    const tripod=w<1.2
    const base=tripod?b.platform:court.beds[2][4]
    const place=(shape:typeof pot,a=0,r=0,y=0,s=1,h=s,col=0xffffff,tex=Tex.White)=>
       g.part(lod===2?shape.near:shape.far,x+r*sin(a),base+y,z+r*cos(a),s,h,s,col,tex,1,1,a)
    if(tripod){
       const slab=.333
       place(dais,0,0,0,.969,slab/.382,paint.stone,Tex.Granite)
       place(body,0,0,slab)
       for(const a of [-PI/3,PI/3,PI])place(leg,a,.288,slab-.382,1.091,1)
       for(const d of [-1,1])place(handle,d*PI/2,0,slab)
       if(lod)for(let i=0;i<26;i++)place(spray,i*PI/13,0,slab)
    }else{
       place(pot)
       for(const a of [0,1.969,-1.969])place(pad,a,.497,0,1.366,1.094,paint.slab,Tex.Granite)
       if(lod)for(let i=0;i<4;i++)place(panels[i===2?1:0],i*PI/2)
       if(lod===2&&z>0)place(inscriptions[x>0?1:0])
    }
 }
}
