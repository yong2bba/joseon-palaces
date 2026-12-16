import type {V3} from '../../plan'
import type {Brush} from '../brush'
import type {Surface} from '../surface'
import {Tex,paint as p} from '../palette'
import {carving,curl} from './chisel'
import {fluting} from './stone-bands'
import {windHole,gyeja} from './banquet-rail'
import {leaf} from './wood-bird'

const {PI,sin,cos,hypot,max,abs}=Math
const teal=0x277566,mint=0x7fb8a4,deep=0x224d43,red=0x903830
type Model=ReturnType<typeof carving>
const piece=(a:Model,level:number)=>level===2?a.near:a.far

// A mitred strip in the plane of a sash. Front and side faces share
// the endpoints, so the angled members meet even on a tilted leaf.
export function latticeBar(g:Surface,x:number,y:number,u:number,v:number,z:number,width:number,depth:number,col:number){
   const n=hypot(u-x,v-y),a=(v-y)/n*width/2,b=(x-u)/n*width/2
   const A:V3=[x+a,y+b,z],B:V3=[u+a,v+b,z],C:V3=[u-a,v-b,z],D:V3=[x-a,y-b,z]
   const back=([x,y,h]:V3):V3=>[x,y,h-depth]
   g.quad(A,B,C,D,col,Tex.Wood,.72,.12)
   g.quad(back(A),back(B),B,A,col,Tex.Wood,.72,.11,.543,.918)
   g.quad(back(C),back(D),D,C,col,Tex.Wood,.72,.11,.543,.918)
}
// The same overlapping diamond and central square on the flanking
// sashes, the inner door leaves and the rear windows (plates 016687,
// 015101 and 034436). Clip the rear leaves by the actual masonry.
const jade=carving('집옥재 사각 빗살',(g,fine)=>{
   if(!fine){
      g.quad([-.5,0,0],[.5,0,0],[.5,2,0],[-.5,2,0],0xffffff,Tex.JadeWindow)
      return
   }
   g.quad([-.5,0,-.034],[.5,0,-.034],[.5,2,-.034],[-.5,2,-.034],0xece6cd,Tex.Hanji)
   for(const u of [-1,1]){
      g.box(.467*u,1,0,.066,2,.074,teal,Tex.Wood,.092,1.847)
      for(const y of [.031,1,1.969]){
         g.box(.218*u,y,-.003,.436,.081,.066,teal,Tex.Wood,.313,.146)
      }
      for(const y of [.515,1.485])for(const v of [-1,1]){
         const line=(x:number,a:number,t:number,b:number,z=.018,k=.022)=>
            latticeBar(g,x*u,y+a*v,t*u,y+b*v,z,k,.043,deep)
         line(.218,0,.218,.222)
         line(0,.218,.221,.218,.019)
         for(let j=0;j<4;j++){
            const s=j*.108
            line(s,.436,.436,s,.022,.027)
            if(j<3)line(s+.054,.436,.436,s+.054,.017,.018)
         }
         for(let i=-3;i<=3;i++){
            const t=.218+.054*i,a=.436-t,r=.436-max(t,a)
            if(r>.003)line(t,a,t+r,a+r,.024,.02)
         }
      }
   }
},8)

const lotus=carving('집옥재 궁판 연꽃',(g,fine)=>{
   g.box(0,0,-.012,1,.462,.038,0x4a8776,Tex.Wood,.97,.4)
   g.box(0,0,.007,.703,.246,.019,mint)
   g.box(0,0,.018,.686,.224,.018,red)
   for(const d of [-1,1]){
      g.box(0,.109*d,.018,.392,.051,.016,mint)
      g.box(0,.106*d,.024,.368,.042,.007,red)
   }
   g.set(0,0,.028)
   for(const d of [-1,1]){
      const n=fine?17:6
      fluting(g,t=>{
         const [x,y]=curl(t,.631,1.183)
         return [d*(.223+.115*x),-.016+.079*y]
      },.012,n,.25,.927,Tex.White,fine?4:2,0x81c3aa)
      fluting(g,t=>[d*(.004+.294*t),.013-.029*sin(2*PI*t)],.012,n,.277,1,Tex.White,4,0xbbd8c2)
      for(let i=1;i<=3;i++){
         leaf(g,t=>[d*(.017*i+.051*i*t),.003+(.124-.018*i)*t-.036*sin(PI*t),.005],
            .025,.018,i%2?mint:0x75a899,fine?10:4,.762,.45)
      }
      if(fine)fluting(g,t=>{
         const [x,y]=curl(t,.74,1.291)
         return [d*(.074+.072*x),-.058+.07*y]
      },.008,15,.493,.883,Tex.White,4,0xe1ce9f)
   }
   leaf(g,t=>[0,.113*t,.009],.029,.015,0x88c5af,fine?9:4)
},6)
export function jadeSash(g:Brush,lod:number,x:number,z:number,bottom:number,h:number,width:number,n:number,apron=0,double=false){
   const w=width/n
   for(let i=0;i<n;i++){
      const dx=x+w*(i+.5-n/2)
      g.part(piece(jade,lod),dx,bottom+apron,z,w,(h-apron)*.5,1,0xffffff)
      if(apron){
         const rows=double?2:1
         for(let j=0;j<rows;j++)g.part(piece(lotus,lod),dx,bottom+(j+.5)*apron/rows,z,w,apron/(rows*.462),1,0xffffff)
      }
   }
}

// Two semicircular-headed side lights per flank and a circular centre
// window. The reveal is brick at the middle and cut granite to each side.
const lights=[true,false].map(round=>carving(round?'집옥재 뒤 원창':'집옥재 뒤 홍예창',(g,fine)=>{
   const m=fine?14:4,r=round?1.181:.711,t=round?.13:.237
   const level=round?-.024:.246,half=round?1.46:.991,size=1.465
   for(const sign of [-1,1]){
      const y=level
      for(let j=0;j<(round?2:1)*m;j++){
         const angle=(i:number)=>PI*i/(2*m)
         const l=angle(j),h=angle(j+1)
         const point=(a:number,u:number,z:number):V3=>[sign*sin(a)*u,cos(a)*u+y,z]
         const edge=(a:number):V3=>{
            const f=max(abs(sin(a)),abs(cos(a)))
            return [sign*half*sin(a)/f,(size-Math.sign(cos(a))*y)*cos(a)/f+y,.31]
         }
         const A=point(l,r,.356),B=point(h,r,.356),C=point(h,r+t,.356),D=point(l,r+t,.356)
         const col=round?(j%2?0xb07d5c:0xad714e):p.slab
         g.quad(A,B,C,D,col,Tex.Granite,.281,.212,.882)
         g.quad(D,C,edge(h),edge(l),round?0xf5cda5:p.stone,round?Tex.BrickRed:Tex.Granite,.127,.42)
         g.quad(point(h,r,-.014),point(l,r,-.014),A,B,col,Tex.Granite,.233,.472,.471)
         if(fine&&round){
            const a=point(l,r,.36),b=point(l,r+t,.36)
            g.quad(a,b,point(l+.007,r+t,.36),point(l+.007,r,.36),0xe1c0a2,Tex.Granite)
         }
      }
      if(!round){
         g.box(sign*(r+half)*.5,y*.5-.432,.156,half-r,y+.864,.394,p.slab,Tex.Granite,.277,.879,.837)
         g.box(.499*sign,-1.166,.156,1.007,.623,.405,p.stone,Tex.Granite,1.138,.625)
      }
   }
},16))
export function backWindows(g:Brush,level:number,w:number,r:number,e:number){
   const plank=0xf1cb9e
   const y=r+2.211,t=y+1.465,low=y-1.465
   g.box(0,(low+r)/2,-.022,w+.422,low-r,.552,p.stone,Tex.Blocks,5.18,.49)
   g.box(0,(e+t)/2,-.022,w+.422,e-t,.552,plank,Tex.BrickRed,w/1.388,(e-t)*1.273,.878,.895,3)
   g.box(0,(t+low)/2,-.159,w+.422,t-low,.123,0x794134,Tex.Wood,w,2)
   let left=-(w+.422)*.5
   for(let j=-2;j<3;j++){
      const x=j*w/5,k=j?.991:1.46
      g.box((left+x-k)*.5,y,-.017,x-k-left,2.933,.616,plank,Tex.BrickRed,(x-k-left)/1.388,3.813,.872,.896)
      g.part(piece(lights[j?1:0],level),x,y,0,1,1,1,0xffffff)
      jadeSash(g,level,x,-.018,y-(j?.874:1.261),j?1.926:2.524,j?1.548:2.479,2)
      left=x+k
   }
   g.box((left+(w+.422)*.5)/2,y,-.017,(w+.422)*.5-left,2.933,.616,plank,Tex.BrickRed,.453,3.813,.872,.896)
}

const stay=carving('팔우정 하부 초각',(g,fine)=>{
   // Stepped underside and pierced edging above the stone posts.
   const n=fine?15:7
   for(let j=0;j<n;j++){
      const a=(.45*j)/n,b=.45*(j+1)/n
      const edge=(x:number)=>.434*(1-x/.45)**2+.075+.026*sin(x*PI*14)
      const h=edge(a),k=edge(b)
      g.quad([a,-h,.033],[b,-k,.033],[b,0,.033],[a,0,.033],red,Tex.Wood,.23,.322)
      g.quad([b,-k,-.033],[a,-h,-.033],[a,0,-.033],[b,0,-.033],red,Tex.Wood,.23,.322)
      g.quad([b,-k,.033],[a,-h,.033],[a,-h,-.033],[b,-k,-.033],mint)
   }
   g.set(0,0,.034)
   for(const [x,y,r] of [[.108,-.086,.081],[.261,-.071,.058],[.081,-.235,.063]]){
      fluting(g,t=>{
         const [a,b]=curl(t,-.625,1.36)
         return [x+r*a,y+r*b]
      },.021,fine?18:7,.376,.63,Tex.White,4,0xe0d2b5)
      fluting(g,t=>{
         const [a,b]=curl(t,-.625,1.36)
         return [x+r*a,y+r*b]
      },.014,fine?18:7,.361,1.17,Tex.White,4,mint)
   }
   fluting(g,t=>[.031+.357*t,-.381+.354*t**.47],.014,n,.071,1,Tex.White,4,0x78ac87)
},8)
export function octagonStay(g:Brush,lod:number,x:number,y:number,d:number){
   g.part(piece(stay,lod),x,y,.192,d,1.172,1,0xffffff)
}

// The second strip under the end windows is a course of eight shallow
// painted blocks, divided by turned black beads (plate 015101).
const lowBoard=carving('집옥재 머름청판',(g,fine)=>{
   g.box(0,0,-.025,.313,.152,.05,0xceb690,Tex.Wood)
   for(const s of [-1,1]){
      const n=fine?13:6
      fluting(g,t=>{
         const [u,v]=curl(t,.816,1.079)
         return [s*(.086+.058*u),-.003+.047*v]
      },.009,n,.403,.81,Tex.White,4,0x518880)
      for(let j=0;j<(fine?3:1);j++)leaf(g,t=>[s*(.054-j*.016)*t,.006+.049*t,.006],.011,.006,0xad643b,6)
   }
   if(fine)g.lathe(-.173,0,0,[[.014,-.076],[.012,-.061],[.022,-.041],[.014,-.024],[.021,0],[.014,.024],[.022,.044],[.012,.061],[.014,.076]],7,0x492f26,Tex.Wood)
},5)
export function libraryLintel(g:Brush,lod:number,x:number,w:number,y:number,z:number){
   for(let i=-3;i<=3;i++)g.part(piece(lotus,lod),x+i*w/7,y,z,w/7,.349,1,0x98bec1)
}
export function libraryBoards(g:Brush,lod:number,w:number,y:number){
   const n=8,t=w/n
   for(let j=0;j<n;j++)g.part(piece(lowBoard,lod),t*(j+.5-n*.5),y,-.024,t/.346,1,1,0xffffff)
}

// 016685. Both tiers have seven openings per octant. The upper
// bracket sweeps forward, the short lower uprights carry only a leaf.
const vent=carving('팔우정 부채 풍혈',(g,fine)=>{
   windHole(g,.4,.167,.028,.156,.056,fine,teal)
   if(!fine)return
   for(const d of [-1,1]){
      for(const j of [-1,1]){
         fluting(g,t=>{
            const [x,y]=curl(t,1.86,.991)
            return [d*(.091+.049*x),j*(.026+.027*y)]
         },.008,11,.59,1,Tex.Wood,4,0x7ab8a3)
         g.box(d*.046,j*.041,0,.015,.037,.024,0x80aa8b,Tex.Wood)
      }
      leaf(g,t=>[d*(.157-.067*t),-.039+.025*t,.013],.009,.007,0xb9c490,6)
      g.box(0,d*.039,0,.021,.06,.026,0xb18554,Tex.Wood)
   }
},11)
const shoe=carving('팔우정 하엽',(g,fine)=>{
   g.box(0,.017,0,.061,.03,.068,teal,Tex.Wood)
   for(let k=-2;k<3;k++)leaf(g,t=>[k*.038*t,.024+.053*t-.005*k*k*t,.021+.023*t*(1-t)],.016,.012,
           k%2?0xbcd59d:mint,fine?6:3,.497)
   g.box(0,.077,0,.092,.019,.054,0xd4c497,Tex.Wood)
},12)
export function octagonRail(g:Brush,lod:number,m:number,y:number,low:boolean){
   const n=7,t=m/n,h=low?.383:.741,d=low?0:.164
   g.beam([-m/2-d*.414,y+h,d],[m/2+d*.414,y+h,d],.046,.046,red,lod?'wood':'cube',Tex.Wood)
   g.pin(0,y-.091,0,m,.207,.083,lacquerTone,Tex.Wood)
   if(!lod){
      g.pin(0,y+(low?.092:.206),0,m,low?.202:.423,.087,teal,Tex.Wood)
      return
   }
   const rows=low?[.107]:[.118,.326]
   for(const v of rows)for(const s of [-1,1])g.pin(0,y+v+s*.098,0,m,.041,.089,red,Tex.Wood)
   for(let j=0;j<n;j++){
      const x=(j-3.5)*t
      for(const v of rows)g.part(piece(vent,lod),x+t/2,y+v,0,t/.4,1,1,0xffffff)
      if(!low){
         g.part(piece(gyeja,lod),x,y+.188,.029,.811,.719,.426,0xffffff)
         g.pin(x,y+.041,.049,.057,.261,.059,red,Tex.Wood)
      }else{
         g.pin(x,y+.109,0,.052,.225,.073,red,Tex.Wood)
         g.pin(x,y+.246,0,.047,.089,.052,teal,Tex.Wood)
         g.part(piece(shoe,lod),x,y+.274,0,1,1,1,0xffffff)
         if(!j)g.pin(x,y+.191,0,.082,.444,.083,red,Tex.Wood)
      }
   }
}
const lacquerTone=0x853328

// Nine staggered rows, alternating two and three panes. The small
// panel below is carved with two joined 喜, not a modern glazed light.
const lightsBelow=carving('팔우정 쌍희자 창',(g,fine)=>{
   const t=Tex.Wood
   const stile=(x:number,y:number,w:number,h:number,c=teal,z=.018,d=.041)=>
      g.box(x,y,z,w,h,d,c,t,.33,.79)
   g.quad([-.284,.451,-.022],[.284,.451,-.022],[.284,2,-.022],[-.284,2,-.022],0xfffcec,Tex.Hanji)
   for(const s of [-1,1])stile(s*.267,1,.057,2,deep,.016,.072)
   for(let i=0;i<10;i++){
      const y=.48+i*.166
      stile(0,y,.503,i===0||i===9?.056:.033)
      if(i===9)continue
      if(i%2)stile(0,y+.083,.026,.159)
      else for(const s of [-1,1])stile(s*.121,y+.083,.026,.159)
   }
   stile(0,.23,.499,.453,deep)
   stile(0,.239,.472,.399,teal,.034,.042)
   stile(0,.239,.416,.333,deep,.052,.018)
   for(const s of [-1,1]){
      const x=s*.093
      const line=(dx:number,h:number,w:number,d:number)=>stile(x+dx,h,w,d,0x76b498,.067,.017)
      for(const h of [.115,.178,.218,.268,.318,.357])line(0,h,h===.218?.188:.144,.013)
      if(!fine)continue
      for(const d of [-1,1]){
         line(d*.065,.147,.014,.063)
         line(d*.065,.294,.014,.052)
         line(d*.033,.242,.013,.045)
      }
      line(0,.349,.013,.068)
   }
},8)
export function octagonLights(g:Brush,w:number,h:number,y:number,lod:number){
   for(let i=-1.5;i<2;i++)g.part(piece(lightsBelow,lod),i*w/4,y,0,w/(4*.596),h/2,1,0xffffff)
}
