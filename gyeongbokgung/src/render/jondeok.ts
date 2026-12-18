import {hexParlor} from '../sections'
import {rad,tau,mix,type Building,type V3} from '../plan'
import type {Brush} from './brush'
import {Tex,paint as p} from './palette'
import {sign} from './timber'
import {radialRoof,type Curve,type Level} from './roofs'
import {tosu} from './carvings/tosu'
import {mangwa} from './carvings/eaves'
import {bud,cloudWing} from './carvings/wings'
import {bottle,lowVent} from './carvings/lotus'
const {cos,sin,sqrt,PI}=Math
const white=0xffffff,wood=0x94402e
const lower=([x,y,z]:V3,d:number):V3=>[x,y-d,z]

// Survey pp.61–65. Each of the six lower runs carries nine straight
// rafters and five fans at either end. Above, three plus seven per end
// support a separate course of nineteen short square fly rafters.
function eaves(g:Brush,b:Building,lod:Level,upper:boolean){
 return (f:Curve,theta:number)=>{
   const dx=cos(theta),dz=sin(theta)
   const y=upper?b.survey!.upperEave!:b.survey!.eave!
   const n=lod===2?12:6,m=lod===2?19:9
   const inner=(s:number,d:number):V3=>{
      const [x,,z]=f(s,upper?.478:1)
      return [x,upper?y-.108+d:y+.285+d,z]
   }
   for(let i=0;i<n;i++){
      const u=i*2/n-1,v=(i+1)*2/n-1
      const a=f(u,0),c=f(v,0)
      const A=lower(a,.206),C=lower(c,.206)
      g.quad(A,C,lower(c,.162),lower(a,.162),p.red,Tex.Wood,.28,.156)
      g.beam(A,C,.063,.063,p.verdigris, 'cube',Tex.Wood)
      g.quad(A,C,inner(v,0),inner(u,0),0x5bab91,Tex.Wood,1.593/n,1.75)
      if(upper){
         const p0=lower(f(u,.114),.366),p1=lower(f(v,.114),.366)
         g.quad(p0,p1,inner(v,-.154),inner(u,-.154),0x649471,Tex.Wood,1.193/n,1.93)
         g.beam(p0,p1,.067,.049,p.rust)
      }
   }
   for(let i=1;i<=m;i++){
      const s=i*2/(m+1)-1
      const a=lower(f(s,0),.265),c=inner(s*.854,-.061)
      const end:V3=upper?[mix(a[0],c[0],.611),mix(a[1],c[1],.611),mix(a[2],c[2],.611)]:c
      g.beam(a,end,.08,.09,white,'cube',Tex.Rafter,.47,.691)
      if(lod===2){
         const u=Math.atan2(a[0]-c[0],a[2]-c[2])
         g.pin(a[0]+.004*sin(u),a[1],a[2]+.004*cos(u),.079,.089,.009,white,Tex.SquareEnd,1,1,u)
      }
   }
   if(upper)for(let i=1,k=lod===2?18:10;i<k;i++){
      const s=i*2/k-1,a=lower(f(s,.114),.434),c=inner(.894*s,-.239)
      g.beam(a,c,.12,.12,white,'wood',Tex.Rafter,.662,.712)
      if(lod===2)g.beam(a,[a[0]+dx*.007,a[1],a[2]+dz*.007],.119,.119,white,'wood',Tex.Lotus)
   }
   const corner=f(1,0),tip=lower(corner,upper?.416:.318)
   g.beam(tip,inner(1,upper?-.257:-.164),.112,.165,white,'cube',Tex.Meoricho)
   if(upper){
      g.beam(lower(corner,.276),lower(f(1,.367),.333),.125,.125,0x638454)
      tosu(g,b,lower(corner,.041),dx*Math.SQRT2,dz*Math.SQRT2,.142,.621,lod===2)
   }
   mangwa(g,corner[0]+dx*.069,corner[1]-.037,corner[2]+dz*.069,PI/2-theta,lod===2)
 }
}
function finial(g:Brush,t:number,lod:Level){
  g.lathe(0,t,0,[[.29,-.114],[.382,.053],[.341,.213],[.382,.312],[.251,.377]],lod===2?24:12,p.cap)
  if(lod)for(let j=0;j<12;j++){
     const a=j*PI/6,c=cos(a),s=sin(a)
     for(const h of [.118,.261]){
        const k=h===.118?1:.924
        g.beam([c*.166,t+h+.044,s*.166],[c*.471*k,t+h,s*.471*k],.112,.11,0x726966,'wood')
     }
  }
  g.part(lod===2?bottle.near:bottle.far,0,t+.342,0,1.471,1.233,1.471,0x948f8d)
  g.lathe(0,t+.919,0,[[.124,0],[.076,.058],[.073,.102],[.119,.138],[.071,.164],[.01,.181]],12,p.cap)
}


// The pierced inner sill and open lattice on the pond edge are quite
// different, even at a distance. Leave the front three outer bays open.
function rail(g:Brush,y:number,u:number,z:number,w:number,pond:boolean,lod:Level){
 const n=pond?8:Math.round(w/.322),a=w/n,h=pond?.354:.425
 for(const k of [0,h-.068]){
    g.pin(u,y+k+.039,z,w,.068,pond?.052:.069,wood,Tex.Wood,1,.103)
 }
 if(!pond){
    g.pin(u,y+.278,z,w,.064,.069,p.red2,Tex.Wood)
    g.beam([u-w/2,y+.488,z],[u+w/2,y+.488,z],.042,.042,p.red2,'wood',Tex.Wood)
 }
 if(!lod)return
 for(let j=0;j<=n;j++){
    const x=u-w/2+j*a
    g.pin(x,y+.5*h,z,.037,h,.045,p.red,Tex.Wood)
    if(!pond){
       if(!j||j===n){
          g.pin(x,y+.282,z,.058,.561,.057,p.red2,Tex.Wood)
          g.lathe(x,y+.55,z,[[.031,0],[.037,.026],[.028,.056],[0,.086]],lod===2?10:6,p.red2)
       }
       if(j){
          const mid=x-.5*a
          g.part(lod===2?lowVent.near:lowVent.far,mid,y+.16,z,(a-.035)/.71,.662,.577,0xa2e8c8)
          g.pin(mid,y+.455,z,.062,.044,.058,wood)
          if(lod===2)g.lathe(mid,y+.43,z,[[.039,0],[.05,.018],[.023,.043]],9,p.red)
       }
    }else if(j){
       const m=x-.5*a
       // Two opposing Ls, cut through between 30 by 15 mm stiles.
       for(const s of [-1,1]){
          g.pin(m+s*.21*a,y+.173+s*.047,z,.558*a,.03,.017,wood)
          g.pin(m+s*.073*a,y+.173-s*.029,z,.03,.129,.017,wood)
       }
    }
 }
}

function boards(g:Brush,b:Building,lod:Level){
 const {r,R,foot,shore,radius}=hexParlor(b)
 const y=b.platform
 const pt=(i:number,d:number,h:number):V3=>[d*cos(i*PI/3),h,d*sin(i*PI/3)]
 for(let i=0;i<6;i++){
    const j=i+1
    const edge=(r:number,u:number,v:number,c:number,t:Tex)=>
       g.quad(pt(j,r,u),pt(i,r,u),pt(i,r,v),pt(j,r,v),c,t,r*.69,.74,.84,1)
    if(i<3){
       edge(shore,-.117,foot,p.stone,Tex.Granite)
       g.tri([0,foot,0],pt(j,shore,foot),pt(i,shore,foot),0xcab99a,Tex.BlackBrick,3.71,3.71)
       if(lod)g.beam(pt(j,shore-.037,foot-.032),pt(i,shore-.037,foot-.032),.169,.116,p.stone,'cube',Tex.Granite)
    }
    edge(radius,y-.125,y,p.red2,Tex.Wood)
    g.tri([0,y,0],pt(j,r,y),pt(i,r,y),0xe6bd96,Tex.Maru,1.743,1.51)
    g.quad(pt(j,r,y),pt(j,radius,y),pt(i,radius,y),pt(i,r,y),0xe6b589,Tex.Wood,1,2.543)
    if(lod){
       g.beam(pt(j,r,y-.05),pt(i,r,y-.05),.206,.117,0xc9935c,'cube',Tex.Wood)
       for(let k=1;k<5;k++){
          const d=mix(r,radius,k*.2)
          g.beam(pt(j,d,y-.007),pt(i,d,y-.007),.021,.016,0xaa784e)
       }
       g.beam(pt(i,r,y-.052),pt(i,radius,y-.052),.076,.123,wood)
    }
 }
 if(lod)for(const h of [-1,0,1]){
    const z=h*.922,w=(r-Math.abs(z)/sqrt(3))*2
    g.pin(0,y-.057,z,w,.13,.26,0xc18559,Tex.Wood,2.67,.168)
 }
 // Octagonal water piers support a V of granite lintels. There is no
 // wall or continuous masonry drum below the back half of the deck.
 for(const s of [-1,1]){
    const x=r*.5*s
    g.lathe(x,0,-2.035,[[.323,-2.3],[.298,-1.924],[.157,.008],[.17,.056]],8,p.granite,Tex.Granite)
    g.beam([0,.158,0],[x,.158,-2.035],.372,.316,p.stone,'cube',Tex.Granite)
    g.beam([s*R,.216,0],[s*R/2,.216,-2.952],.16,.198,p.red2,'cube',Tex.Wood)
    for(const d of [r,R])g.pin(s*d,.23,0,.353,.173,.343,p.granite,Tex.Granite)
 }
 g.pin(0,.158,-2.035,2.765,.316,.342,p.slab,Tex.Granite)
 g.pin(0,.217,-2.952,R,.196,.184,p.red2,Tex.Wood)
}


export function jondeok(g:Brush,b:Building,lod:Level){
 const {platform:y,survey}=b,s=survey!,{R,r,foot,faces}=hexParlor(b)
 const up=s.upperCrown!,top=.315+b.columnHeight
 const angle=b.orientation*rad
 boards(g,b,lod)
 for(const [i,q] of faces.entries()){
    g.set(b.center[0],0,b.center[1],angle+q.angle)
    for(const [j,[x,z,d]] of q.columns.entries()){
       const large=j===0,corner=large||j===1,cap=large?up:top
       const stone=corner?.35:.175
       if(-x*sin(q.angle)+z*cos(q.angle)>.02){
          g.pin(x,foot+.08,z,stone,.16,corner?.36:stone,p.stone,Tex.Granite)
       }
       const base=large?y:.315
       g.part(lod===2?'pillar':'roll',x,(cap+base)*.5,z,d,cap-base,d,p.red,Tex.Post)
       if(!lod)continue
       if(large){
          g.lathe(x,cap-.01,z,[[.142,0],[.169,.064],[.179,.098],[.193,.163]],12,p.green,Tex.Wood)
          g.part(lod===2?cloudWing.near:cloudWing.far,x,cap+.048,z,.746,.681,.754,white,Tex.White,1,1,-PI/6)
          g.pin(x,up+.297,z,.226,.19,.671,white,Tex.Beam)
          g.part(lod===2?bud.near:bud.far,0,up+.041,z,.491,.211,.721,white)
       }else{
          g.pin(x,cap+.039,z,.172,.12,.182,p.green,Tex.Wood)
          g.pin(x,cap+.134,z,.124,.081,.456,white,Tex.Meoricho)
          if(corner)g.part(lod===2?cloudWing.near:cloudWing.far,x,cap+.043,z,.46,.336,.405,white,Tex.White,1,1,-PI/6)
       }
    }
    const far=b.depth*.5,near=s.upper![1]*.5
    g.pin(0,top-.02,far,R+.087,.122,.089,white,Tex.Beam,1.934,.761)
    g.beam([-R*.53,top+.158,far],[R*.53,top+.158,far],.123,.132,p.deep,'wood',Tex.Wood)
    for(const z of [-.061,.139,.368])g.pin(0,up+z,near,r+.06,.166,.153,white,z<0?Tex.Beam:Tex.HeadBeam)
    g.pin(0,up+.246,near,r+.223,.067,.162,p.green,Tex.Wood)
    for(const [u,z,w] of q.rails)rail(g,y,u,z,w,z===far,lod)
    if(lod){
       if(i===1){
          for(const d of [-1,1])g.pin(d*.452,3.074,near+.714,.067,.059,.951,p.red2,Tex.Wood)
          sign(g,b,3.022,near+1.213,1.107,lod)
       }else if(i>=3){
          g.pin(0,up-.32,near,2.08,.36,.071,p.red,Tex.Wood)
          g.pin(0,up-.32,near,2.056,.313,.084,white,Tex.Diamond,4,1)
       }
       g.quad([-.527,up+.651,.894],[.527,up+.651,.894],[1.218,up+.501,2.07],[-1.218,up+.501,2.07],p.jade,Tex.Wood,2.552,1.37)
       for(let k=-3;k<=3;k++){
          g.beam([.138*k,up+.607,.911],[.298*k,up+.462,near],.078,.079,k%2?p.green:p.red2,'cube',Tex.Wood)
       }
       g.pin(0,up+.609,1.096,1.394,.187,.165,white,Tex.Beam)
       g.beam([-.587,up+.627,1.014],[-r/2,up+.516,near],.154,.196,white,'cube',Tex.HeadBeam)
       for(const d of [-1,1]){
          g.beam([d*.522,up+.597,1.06],[d*1.031,up+.515,near],.074,.069,white,'cube',Tex.Meoricho)
       }
    }
 }
 g.origin(b)
 // Nine rhombi around the small central hexagon. The short and long
 // diagonals are in a ratio 1:sqrt(3). See photos 3–39 and 3–40, p.67.
 if(lod){
    const h=up+.554,a=.524
    const rhombus=(x:number,z:number,u:number,v:number,s:number,t:number)=>{
       const pt=(l:number,m:number):V3=>[l*a/2,h+.015,m*a*sqrt(3)/2]
       const A=pt(x,z),B=pt(x+u,z+v),C=pt(x+u+s,z+v+t),D=pt(x+s,z+t)
       g.quad(A,B,C,D,white,Tex.BlueCoffer)
       g.beam(A,B,.061,.052,white,'cube',Tex.Meoricho)
       g.beam(D,A,.061,.052,white,'cube',Tex.Meoricho)
    }
    for(const k of [-1,1]){
       for(const x of [-2,0]){
          rhombus(x+(k-1)*.5,k>0?-2:1,2,0,-k,1)
       }
       rhombus(-3+(k-1)*.5,-(k+1)*.5,2,0,-k,1)
       rhombus(2,-1-k,1,1,-1,1)
    }
    rhombus(3,-1,1,1,-1,1)

    const vertex=(x:number,z:number)=>g.vertex([x*a,h,z*a],[0,-1,0],white,Tex.TwinDragon,.5+.5*x,.5+.5*z)
    const center=vertex(0,0)
    let last=vertex(1,0)
    for(let j=1;j<=6;j++){
       const q=j*PI/3,c=cos(q),s=sin(q),cur=vertex(c,s)
       g.face(center,last,cur)
       last=cur
       const end=(u:number,r:number,y:number):V3=>[r*cos(u),y,r*sin(u)]
       for(const [r,w,color] of [[a-.021,.056,p.red2],[a+.014,.023,p.gold],[a+.046,.043,p.green],[a*2,.066,p.red2],[a*2+.044,.06,p.green]]){
          g.beam(end(q-PI/3,r,h-.01),end(q,r,h-.01),w,.069,color,'cube',Tex.Wood)
       }
       g.beam(end(q,a*2+.049,h),end(q,2.025,h-.171),.123,.154,white,'cube',Tex.HeadBeam)
       g.pin(a*cos(q),h-.048,a*sin(q),.087,.041,.086,white,Tex.Lotus)
    }
    // A short, typeset selection hanging on the north side. The
    // modern column inscriptions are deliberately left out.
    const d=-1.475,y=up+.241
    g.pin(0,y,d,1.584,.517,.061,0x945735,Tex.Wood)
    g.quad([-.762,y-.238,d+.032],[.762,y-.238,d+.032],[.762,y+.238,d+.032],[-.762,y+.238,d+.032],white,Tex.Jeongjo)
    for(const k of [-1,1])g.pin(.622*k,y+.297,d,.027,.22,.028,p.red2)
 }
 radialRoof(g,b,s.eave!,up+.264,4.207,6,lod,r-.061,eaves(g,b,lod,false))
 radialRoof(g,b,s.upperEave!,s.finialBase!,3.927,6,lod,0,eaves(g,b,lod,true))
 finial(g,s.finialBase!,lod)
}
