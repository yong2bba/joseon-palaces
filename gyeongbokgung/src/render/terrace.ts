import {mix,type V3} from '../plan'
import {cheeks,innerCheek,platforms,rails,tabletHalf,type Ramp} from '../sections'
import type {Brush} from './brush'
import {paint as p,Tex,tint} from './paint'
import {carve, type Animal} from './court-figures'

const {PI,cos,sin}=Math
const limestone=0xd2c7b4
const postY=.911

// A continuous faceted handrail on closely spaced lotus-leaf balusters.
export function terraceRail(g:Brush,r:typeof rails[number],lod:1|2){
 const {x,z,y,w,side}=r
 const n=Math.round(w/.902)
 g.set(x,y,z,side?-PI/2:0)
 g.pin(0,.041,0,w,.101,.512,p.stone,Tex.Granite,w*.722)
 g.beam([-w/2,.676,0],[w/2,.676,0],.204,.204,p.stone,lod===2?'oct':'cube',Tex.Granite,1,w*.68)
 for(let j=1;j<n;j++){
   const u=w*(j/n-.5)
   if(lod===2)g.part('baluster',u,.087,0,1,1,1,p.stone,Tex.Granite)
   else g.pin(u,.36,0,.227,.538,.227,p.slab,Tex.Granite)
 }
}

function post(g:Brush,lod:1|2){
 if(lod===1){
   g.part('oct',0,.454,0,.386,.911,.386,limestone,Tex.Granite)
   return
 }
 g.lathe(0,0,0,[[.253,.003],[.261,.128],[.249,.158],[.199,.17],[.183,.224],[.176,.68],
    [.197,.737],[.221,.784],[.225,.838],[.197,.882],[.186,.911],[0,.911]],8,p.stone,Tex.Granite)
 g.part('oct',0,.823,0,.454,.035,.454,p.slab)
}

// Stone cheeks on the shorter flights turn down in a scroll.
function volute(g:Brush,x:number,base:number,top:number,l:number,lod:1|2){
 const length=l*.705,H=top-base
 g.pin(x,base+H*.3,l*.387,.31,H*.606,l*.759,p.slab,Tex.Granite)
 const f=(t:number):V3=>[x,top+.078-.475*H*(1-Math.sqrt(Math.max(0,1-t*t))),length*t]
 const n=lod===2?9:3
 for(let j=0;j<n;j++){
    const a=f(j/n),b=f((j+1)/n)
    g.beam(a,b,.344,.125,p.stone,'cube',Tex.Granite)
    for(const s of [-1,1]){
      const u=x+s*.148
      g.quad([u,base+H*.51,a[2]],[u,base+H*.51,b[2]],[u,b[1],b[2]],[u,a[1],a[2]],p.slab,Tex.Granite,.22,.415)
    }
 }
 const y=base+H*.567,z=length+.133
 g.beam([x-.176,y,z],[x+.176,y,z],.437,.426,p.stone,'wood',Tex.Granite)
 if(lod===2)for(const s of [-1,1]){
   g.ball(x+s*.169,y,z,.044,.302,.302,p.granite,Tex.Granite)
   g.ball(x+s*.18,y,z,.053,.245,.245,p.stone,Tex.Granite)
   g.ball(x+s*.207,y-.021,z-.014,.033,.111,.111,p.slab,Tex.Granite)
 }
}

function centralCheek(g:Brush,x:number,base:number,top:number,l:number,lod:1|2){
 const end=l+.113,h=top-base,x0=innerCheek*Math.sign(x)
 g.pin(x,base+.393,l*.537,.444,.786,l*1.105,p.slab,Tex.Granite)
 for(const s of [-1,1]){
   const u=x+s*.207
   g.quad([u,base+.711,end],[u,base+.711,0],[u,top+.069,0],[u,base+.748,end],p.stone,Tex.Granite,1.7,.97)
 }
 const a=base+.789,b=top+.086
 for(const dh of [0,.566]){
    g.beam([x,a+dh,end],[x,b+dh,0],dh?.19:.422,dh?.19:.132,p.stone,dh?'oct':'cube',Tex.Granite)
 }
 for(const t of [.33,.67]){
   const y=mix(a,b,t),z=end*(1-t)
   if(lod===2)g.part('baluster',x,y,z,.944,.95,.944,p.stone,Tex.Granite)
   else g.pin(x,y+.217,z,.236,.55,.236,p.slab)
 }
 // Plinth under the outward-facing haetae, its forepaws on the lower slab.
 g.pin(x,base+.054,l+.629,.694,.139,1.194,p.granite,Tex.Granite)
 g.pin(x,base+.154,l+.599,.59,.087,1.084,limestone,Tex.Granite)
 // Separating the central flight into three, just above the landing tread.
 g.beam([x0,base+h*.5+.068,l*.5],[x0,top+.025,0],.327,.214,p.stone,'cube',Tex.Granite)
}

function councilCheek(g:Brush,x:number,h:number,l:number,base:number,lod:1|2){
 const point=(t:number):V3=>[x,base+h*(.38+.77*Math.sqrt(Math.max(0,1-t*t))),l*.923*t]
 const n=lod===2?14:5
 for(let j=0;j<n;j++){
   const a=point(j/n),b=point((j+1)/n)
   g.quad([x-.181,a[1],a[2]],[x-.181,b[1],b[2]],[x+.181,b[1],b[2]],[x+.181,a[1],a[2]],p.stone,Tex.Granite,.13,.47)
   for(const s of [-1,1]){
      const u=x+s*.181
      g.quad([u,base,a[2]],[u,base,b[2]],[u,b[1],b[2]],[u,a[1],a[2]],p.slab,Tex.Granite,.117,1,.738)
   }
 }
 g.pin(x,base+h*.167,l*.934,.359,h*.342,.041,p.granite)
 g.beam([x-.194,base+h*.322,l*.912],[x+.194,base+h*.322,l*.912],.544,.481,p.stone,'wood',Tex.Granite)
 g.pin(x,base+.062,l*.493,.44,.132,l*1.087,p.granite,Tex.Granite)
}
export function terraceStair(g:Brush,s:Ramp,lod:1|2){
 const {w,length:l,bottom:base,top,n,kind}=s
 const carved=kind==='carved',d=l/n,h=(top-base)/n
 const c=cheeks(s),width=w-2*c
 for(let i=0;i<n;i++){
   const y=top-i*h,gap=carved&&i<3?tabletHalf*2:0
   const dx=gap?(width-gap)/2:width
   for(const x of gap?[-(dx+gap)/2,(dx+gap)/2]:[0]){
      const z=d*(i+1)
      g.box(x,(base+y)*.5,z-d*.5,dx,y-base,d+.003,tint(p.stone,1-.014*(i%3)),Tex.Granite,dx*.682,.549,.869,1,1)
      if(lod===2){
        if(carved&&i>=3)g.quad([-dx/2,y-h+.009,z+.004],[dx/2,y-h+.009,z+.004],
          [dx/2,y-.013,z+.004],[-dx/2,y-.013,z+.004],0xe5ddcd,Tex.ScrollStone,5,1,.838,1)
        g.pin(x,y-.014,z,dx,.03,.033,p.stone,Tex.Granite)
      }
   }
 }
 for(const side of [-1,1]){
   const x=(w-c)*.5*side
   if(carved)centralCheek(g,x,base,top,l,lod)
   else if(kind==='council')councilCheek(g,x,top-base,l,base,lod)
   else volute(g,x,base,top,l,lod)
 }
 if(!carved)return
 const u=tabletHalf,mid=base+(top-base)*.5
 g.quad([-u,mid,l*.5],[u,mid,l*.5],[u,top,0],[-u,top,0],0xfffaf0,Tex.Dapdo)
 for(const a of [-1,1]){
   const x=a*u
   g.tri([x,mid,l*.5],[x,top,0],[x,mid,0],p.stone,Tex.Granite)
   g.beam([x,mid,l*.5],[x,top,0],.045,.057,p.stone,'cube',Tex.Granite)
 }
}

// Each level has 18 posts: twelve beside the stairs, four corners,
// plus the two lower posts of the south staircase. The corner pairs
// are supported on separate projecting stones below the finials.
export function terraceFigures(g:Brush,lod:1|2,face:number){
 for(const q of platforms.filter(q=>q.kind==='terrace')){
   const high=Boolean(q.base)
   const figure=(x:number,y:number,z:number,angle:number,animal:Animal)=>{
     g.set(x,y,z,angle)
     post(g,lod)
     if(lod===2)carve(g,animal,postY)
     else g.ball(0,postY+.152,0,.332,.362,.349,p.stone,Tex.Granite)
   }
   for(const [i,s] of q.ramps.entries()){
     const {x,z,angle,w,top,bottom,length:l}=s
     if((i<2?i:i<4?2:3)!==face)continue
     for(const d of [-1,1]){
       const u=(w-cheeks(s))*.5*d,ca=cos(angle),sa=sin(angle)
       const animal:Animal=high?
          i===0?'주작':i===1?'현무':i===2?'백호':i===4?'청룡':i===3?'양':'뱀':
          i===0?'범':i===1?'쥐':i===2?'닭':i===4?'토끼':i===3?'원숭이':'소'
       figure(x+ca*u-sa*.205,top,z-sa*u-ca*.205,angle-d*(animal==='주작'||animal==='청룡'?1.275:.877),animal)
       if(i===0){
         figure(x+u,bottom+.70,z+l+.112,-d*.513,high?'말':'해치')
         g.set(x+u,bottom+.184,z+l+.617)
         if(lod===2)carve(g,'소맷돌',0)
         else g.ball(0,.192,0,.582,.51,1.046,limestone,Tex.Granite)
         g.set(x+d*innerCheek,bottom+(top-bottom)*.5,z+l*.495)
         if(lod===2)carve(g,'와상',0)
         else g.beam([0,.189,.052],[0,.849,-.837],.305,.292,p.stone,'wood',Tex.Granite)
       }
     }
   }
   for(const sx of [-1,1])for(const sz of [-1,1]){
      if(face!==(sz===1?0:1))continue
      const x=q.x+sx*(q.w*.5-.205),z=q.z+sz*(q.d*.5-.205)
      const angle=Math.atan2(sx,sz)
      figure(x,q.y,z,angle,'해치')
      if(sz===-1)continue
      g.set(x,q.y,z,angle)
      g.lathe(0,-.753,.487,[[0,.091],[.239,.108],[.336,.208],[.344,.274],[.416,.398],[.464,.484],[.467,.555],[0,.556]],8,p.slab,Tex.Granite)
      for(const s of [-1,1]){
        g.set(x+.604*sin(angle)+s*.205*cos(angle),q.y-.201,z+.604*cos(angle)-s*.205*sin(angle),angle-s*.116)
        if(lod===2){
          carve(g,'쌍해치',0)
          if(s===sx){
            g.set(x+.467*sin(angle)+s*.239*cos(angle),q.y+.051,z+.467*cos(angle)-s*.239*sin(angle),angle-s*.411)
            carve(g,'새끼',0)
          }
        }
        else g.ball(0,.171,0,.431,.337,.657,limestone,Tex.Granite)
      }
   }
 }
 g.set()
}
