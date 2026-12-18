import type {V2,V3} from '../../plan'
import type {Brush} from '../brush'
import type {Surface} from '../surface'
import {paint as p,Tex} from '../palette'
import {carving,curl} from './chisel'
import {fluting} from './stone-bands'

const {PI,sin,cos,sqrt}=Math
const red=0x973a2c,wine=0x872f22,green=0x43745a,deep=0x2d5245
type Piece=ReturnType<typeof carving>
const use=(q:Piece,lod:number)=>lod===2?q.near:q.far

// One aperture through a board. The two rails of plate 036 have the
// same stepped lobes, offset by half a spacing. Leave the hole open
// all the way through even in the small version.
export function windHole(g:Surface,w:number,h:number,d:number,a:number,b:number,fine:boolean,col:number,oval=false){
   const t=d*.5,l=w*.5,k=h*.5
   const outline:V2[]=oval?
      Array.from({length:fine?13:7},(_,i)=>[sin(PI*.5*i/(fine?12:6)),cos(PI*.5*i/(fine?12:6))]):
      fine?[[0,1],[.105,.994],[.149,.907],[.385,.914],[.463,.859],[.541,.659],[.859,.651],[.929,.56],[.985,.318],[1,0]]
      :[[0,1],[.58,.904],[.94,.64],[1,0]]
   const contour:V2[]=[...outline.slice(1).reverse().map(([x,y]):V2=>[-x*a,y*b]),...outline.map(([x,y]):V2=>[x*a,y*b])]
   for(const s of [-1,1]){
      const face=(x:number,y:number,u:number,v:number)=>{
         const x1=s*x,x2=s*u
         for(const sign of [-1,1]){
            const x0=x1*sign,x3=x2*sign,z=t*sign
            g.quad([x0,y*s,z],[x3,v*s,z],[x3,k*s,z],[x0,k*s,z],col,Tex.Wood,.085,.24,.783,.978)
         }
         g.quad([x1,y*s,t],[x1,y*s,-t],[x2,v*s,-t],[x2,v*s,t],deep,Tex.Wood,.128,.153)
      }
      for(let i=1;i<contour.length;i++){
         const [x,y]=contour[i-1],[u,v]=contour[i]
         face(x,y,u,v)
      }
      const x=s*(l+a)/2
      g.box(x,0,0,l-a,h,d,col,Tex.Wood,.177,.25,.843,1,3)
   }
}
export const board=carving('경회루 궁판 풍혈',(g,fine)=>{
   windHole(g,.59,.277,.023,.167,.047,fine,0x537565)
},13)

// Cross-section in the vertical plane of the out-swept bracket.
// Stations are height, back and front measured from the centre of
// the board. The lower scroll extends down over the end of the beam.
function outline(g:Surface,levels:number[][],r:number,shade:number){
   for(let j=1;j<levels.length;j++){
      const [y,l,h]=levels[j-1],[v,a,b]=levels[j]
      for(const d of [-1,1]){
         const x=d*r
         g.quad([x,y,h],[x,y,l],[x,v,a],[x,v,b],d===1?shade:wine,Tex.Wood,.375,.152,.814,1)
      }
      g.quad([-r,y,h],[r,y,h],[r,v,b],[-r,v,b],shade,Tex.Wood,.236,.08,.756,.957)
      g.quad([-r,y,l],[-r,v,a],[r,v,a],[r,y,l],wine,Tex.Wood)
   }
}
export const gyeja=carving('경회루 계자 초각',(g,fine)=>{
   const f=fine
   outline(g,f?[
      [-.38,.044,.073],[-.342,.037,.126],[-.299,.036,.149],[-.258,.037,.132],
      [-.221,.04,.113],[-.173,.041,.148],[-.132,.041,.159],[-.073,.041,.142],
      [-.024,.041,.192],[.058,.034,.224],[.103,.037,.221],[.147,.042,.205],
      [.192,.041,.179],[.255,.041,.252],[.336,.043,.285],[.407,.046,.253],
      [.452,.049,.278],[.491,.077,.292],[.542,.217,.315],
      [.609,.276,.333],[.671,.287,.341],[.686,.287,.341]
   ]:[[-.365,.045,.135],[-.12,.044,.151],[.16,.036,.211],[.46,.046,.293],[.609,.269,.337],[.694,.274,.34]],.032,red)
   if(fine)for(const d of [-1,1]){
      g.set(.031*d,0,0,d*PI/2)
      for(const [z,y,r,theta] of [
         [.086,-.315,.047,.454],[.096,-.186,.06,.334],[.096,-.09,.046,.367],
         [.117,.028,.069,.721],[.09,.111,.05,-.86],[.184,.216,.049,-.33],
         [.111,.336,.079,1.74],[.227,.353,.048,.322],[.228,.463,.05,2.679]
      ])fluting(g,t=>{
         const [u,v]=curl(t,theta,1.383)
         return [-d*(z+u*r),y+v*r]
      },.013,12,.244,.995,Tex.Wood,3,0xb04b32)
      fluting(g,t=>[-d*(.078+.171*t),.237+.204*t+.041*sin(6.283*t)],.014,10,.246,1,Tex.Wood,4,0xb84c33)
      g.set()
   }
   for(const s of [-1,1]){
      // The little leaf that seats the cylindrical rail, seen end-on.
      const u=(x:number,y:number,z:number):V3=>[s*x,.677+y,.317+z]
      const edge=fine?[[0,.082],[.064,.08],[.075,.052],[.119,.046],[.133,.024],[.096,.019],[.048,-.011],[.016,-.014]]
                     :[[0,.082],[.132,.032],[.039,-.013]]
      for(let i=1;i<edge.length;i++){
         const [x,y]=edge[i-1],[a,b]=edge[i]
         for(const d of [-1,1])g.tri(u(0,.029,.061*d),u(x,y,.034*d),u(a,b,.034*d),0x9bba9a,Tex.Wood)
         g.quad(u(x,y,.034),u(a,b,.034),u(a,b,-.034),u(x,y,-.034),green,Tex.Wood)
      }
   }
   g.box(0,.672,.319,.066,.047,.07,wine,Tex.Wood)
},12)

// Upper and lower openings are staggered. The clear field ends against
// the wooden post, leaving the shaft itself visible from the water.
export function openGallery(g:Brush,xs:number[],base:number,lod:number){
   const w=xs.at(-1)!-xs[0],z=.396,counts=xs.length===8?[7,7,8,8,8,7,7]:[9,8,10,8,9]
   const long=(y:number,h:number,d:number,col:number)=>{
      g.pin(0,base+y,z,w+.795,h,d,col,Tex.Wood,w*.58,.274)
   }
   long(-.079,.352,.137,wine)
   long(.482,.078,.114,wine)
   long(.712,.079,.108,red)
   g.beam([-w/2-.769,base+.746,z+.318],[w/2+.769,base+.746,z+.318],.075,.075,wine,lod?'wood':'cube',Tex.Wood,1,w*.5)
   if(!lod){long(.301,.37,.047,green);return}
   for(const d of [-1,1])g.pin(d*(w*.5+.073),base+.326,z,.629,.687,.14,wine,Tex.Wood)
   for(let j=1;j<xs.length;j++){
      const left=xs[j-1]+.253,right=xs[j]-.253,n=counts[j-1],step=(right-left)/n
      const draw=use(board,lod)
      if(j>1)g.pin(xs[j-1],base+.326,z,.454,.683,.133,wine,Tex.Wood)
      for(let i=0;i<n;i++){
         const u=left+i*step
         g.part(draw,u+step*.5,base+.273,z,step/.59,1.315,1,0xffffff)
         if(i)g.part(draw,u,base+.597,z,step/.59,.58,1,0xffffff)
         g.pin(u+step*.5,base+.599,z,.064,.172,.081,red,Tex.Wood)
      }
      for(const s of [-1,1]){
         const u=s===1?right:left
         g.pin(u+s*.019,base+.271,z,.07,.361,.082,wine,Tex.Wood)
         g.pin(u-s*step*.235,base+.599,z,.537*step,.166,.028,green,Tex.Wood)
         if(lod===2)g.pin(u-s*step*.225,base+.599,z,.215*step,.046,.03,deep)
      }
      for(let i=0;i<=n;i++){
         const u=left+i*step
         g.part(use(gyeja,lod),u,base,z,1,1,1,0xffffff)
         g.pin(u,base+.268,z,.057,.374,.102,red,Tex.Wood)
      }
   }
}

const strings=carving('경회루 누상계단 투각',(g,fine)=>{
   g.box(0,.058,0,.591,.081,.105,wine,Tex.Wood)
   g.box(0,.438,0,.591,.074,.11,red,Tex.Wood)
   g.box(0,.61,0,.591,.067,.089,wine,Tex.Wood)
   g.box(-.267,.253,0,.059,.317,.064,wine,Tex.Wood)
   g.box(.266,.253,0,.059,.317,.064,wine,Tex.Wood)
   g.set(0,.251,0)
   windHole(g,.493,.31,.032,.205,.117,fine,0x803425,true)
   g.set(0,.534,0)
   windHole(g,.59,.113,.026,.121,.035,fine,green)
   g.set(0,.252,0)
   if(fine){
      for(let i=0;i<8;i++){
         const a=i*PI/4
         fluting(g,t=>{
            const x=.602+.409*cos(t*PI*2),y=.241*sin(t*PI*2)
            return [.201*(x*cos(a)-y*sin(a)),.119*(x*sin(a)+y*cos(a))]
         },.009,12,.122,1,Tex.Wood,3,0x5f301e)
      }
      fluting(g,t=>[.044*cos(t*2*PI),.031*sin(t*2*PI)],.014,12,.062,1,Tex.Wood,3,p.rust)
   }
},8)

export function stairParapet(g:Brush,x:number,z:number,w:number,base:number,y:number,run:number,opening:number,dir:number,lod:number){
   const a=dir*w*.5+x
   function railing(start:number,h:number,len:number,rise:number,n:number,offset=0){
      for(let i=0;i<n;i++){
         const t=(i+.5)/n
         g.stamp(use(strings,lod),[a+offset,h+rise*t,start-t*len],[0,rise/n/.59,-len/n/.59],[0,1,0],[1,0,0],0xffffff)
      }
   }
   const top=z-run
   railing(z,y,run,base-y,12)
   const side=dir*.117
   railing(top+opening,base,opening,0,5,side)
   if(dir===1)for(let i=0;i<3;i++){
      g.part(use(strings,lod),x+(i-1)*(w+.234)/3,base,top+opening,(w+.234)/1.77,1,1,0xffffff)
   }
   for(const [q,b,u] of [[z,y,a],[top,base,a],[top,base,a+side],[top+opening,base,a+side]]){
      g.pin(u,b+.344,q,.115,.77,.107,red,Tex.Wood)
      g.pin(u,b+.546,q,.122,.074,.113,0x302e33,Tex.Iron)
      g.lathe(u,b+.728,q,[[.04,-.009],[.061,.03],[.052,.084],[.018,.118]],lod===2?8:5,red,Tex.Wood)
   }
}

// Section 038 and the interior photograph 5721 show the transition
// from a square base to the drum and a thin setting joint above it.
const roundBase=carving('경회루 원주',(g,fine)=>{
   const stone=0xe1d5c1
   g.box(0,.156,0,.967,.323,.967,p.slab,Tex.Granite,.756,.317,.755,.974,1)
   g.lathe(0,0,0,[[.467,.304],[.462,.322],[.445,.54],[.444,.563],[.424,.569],[.422,.58],
     [.441,.589],[.394,2.519],[.338,4.777],[.333,4.805]],fine?32:10,stone,Tex.Granite)
   if(fine){
      g.lathe(0,0,0,[[.452,.56],[.452,.571],[.436,.58],[.447,.588]],32,0xaaa396,Tex.Granite)
      g.box(0,4.782,0,.667,.044,.672,p.slab,Tex.Granite,.511,.118)
   }
},17)
const squareBase=carving('경회루 방주',(g,fine)=>{
   const stone=0xe1d5c1
   const levels=fine?[[0,.452],[.563,.451],[.57,.442],[.583,.419],[.593,.425],[4.593,.332],[4.805,.332]]:
      [[0,.451],[.582,.441],[4.805,.332]]
   for(let i=0;i<4;i++){
      g.set(0,0,0,PI*i/2)
      for(let j=1;j<levels.length;j++){
         const [y,a]=levels[j-1],[v,b]=levels[j]
         g.quad([-a,y,a],[a,y,a],[b,v,b],[-b,v,b],j===3?0xa79b8a:stone,Tex.Granite,.711,(v-y)*.648,j===1?.767:.961,j===3?.74:.962)
      }
   }
},15)
export function stoneColumn(g:Brush,x:number,y:number,z:number,outer:boolean,h:number,lod:number){
   g.part(use(outer?squareBase:roundBase,lod),x,y,z,1,h/4.805,1,0xffffff)
}
