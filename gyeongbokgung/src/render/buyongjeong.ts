import {at,local,mix,rad,type Building,type V3} from '../plan'
import {stepsById} from '../sections'
import type {Brush} from './brush'
import {paint as p,Tex,tint} from './palette'
import {stair} from './masonry'
import {sign} from './timber'
import {crest,fascia,strip,type Level} from './roofs'
import {lotusBars,lotusFret,lotusGuard,lotusPot,lotusStay,lotusVent,lotusWheel} from './carvings/lotus'
import {balconyBrace,lotusWing} from './carvings/wings'
import {mainField} from './carvings/tablet-cut'
import {windowPull,pinHinge} from './carvings/fittings'

const {abs,cos,sin,PI,min,round}=Math
const white=0xffffff,red=0xad382d,green=0x4a8a66
const choose=(piece:typeof lotusPot,lod:Level)=>lod===2?piece.near:piece.far
const offset=([x,y,z]:V3,h:number):V3=>[x,y+h,z]

// Drawing 26. Four paljak ends meeting at one finial. A lateral sheet
// starts at the diagonal valley, never underneath the neighbouring arm.
// The two corners on land include half a bay and each gains a short
// additional hip. Its two triangular halves share all sampling stations.
function crossRoof(g:Brush,b:Building,lod:Level){
   const origin=at(b,0,.308),pitch=.27,A=2.545,cut=.382,tile=0x5c646d
   const m=lod===2?16:lod?8:4,n=lod===2?12:lod?6:3,lower=round(n*cut)
   const base=b.survey!.eave!
   const y=(t:number)=>base+(5.134-base)*t*(.491+.509*t)
   const lift=(t:number)=>.397*(1-.862*t)
   const join=(s:number,t:number)=>abs(s)**3*lift(t)
   const sweep=(s:number,t:number)=>s**4*.127*(1-min(1,t/cut))**2
   type Sheet=(s:number,t:number)=>V3
   for(let k=0;k<4;k++){
      const L=k===2?5.112:4.507,ridge=L-1.176
      g.set(origin[0],0,origin[1],b.orientation*rad+PI*.5*k)
      const line=(f:(t:number)=>V3,a:number,c:number,count:number,size:number,under=false)=>{
         let l=f(a)
         for(let j=1;j<=count;j++){
            const r=f(mix(a,c,j/count))
            crest(g,l,r,size,lod,0x656466)
            if(lod&&under)g.beam(offset(l,-.073),offset(r,-.073),.121,.171,p.red2,'cube',Tex.Wood)
            l=r
         }
      }
      const end=(t:number)=>L-1.176*min(1,t/cut)
      const front:Sheet=(s,t)=>[s*(A*(1-t)+sweep(s,t)),y(t)+join(s,t),end(t)+sweep(s,t)]
      strip(g,front,m,lower,cut,0,3.17,tile,pitch,lod===2)
      fascia(g,front,false,1,m,2*A,.123,1.536,lod,false,true,pitch,b,.127)
      const low=y(cut)-.114,high=y(1)-.027,v=A*(1-cut),z=ridge-.186
      g.tri([-v,low,z],[v,low,z],[0,high,z],red,Tex.Wood,1,.69)
      if(lod){
         g.pin(0,low+.046,z,.097+v*2,.208,.205,p.red2,Tex.Wood)
         for(let j=-4;j<=4;j++){
            const h=(high-low)*(1-abs(j*.312)/v)
            g.pin(.312*j,low+h*.5,z+.01,j?.029:.102,h,.088,p.red2,Tex.Wood)
         }
      }
      for(const dir of [-1,1]){
         // At the end of each flank, one tangential coordinate
         // decreases to zero while the other climbs to the ridge.
         const extra=k===0||k===1&&dir<0||k===3&&dir>0
         const lowAt=(t:number)=>(extra?3.592:A)*(1-t)
         const edge:Sheet=(s,t)=>{
            const u=(s+1)*.5
            const q=sweep(u,t)
            return [dir*(A*(1-t)+q),y(t)+join(u,t),mix(lowAt(t),end(t),u)+q]
         }
         const w=L-lowAt(0)
         strip(g,edge,m/2,n,1,1,2.796,tile,pitch,lod===2,cut,lower)
         fascia(g,edge,true,dir,m/2,w,.123,1.49,lod,false,true,pitch,b,.127)
         line(t=>edge(1,t),0,cut,lower,.121,true)
         line(t=>edge(1,t),cut,1,n-lower,.134,true)
         const brace=(q:V3,r:V3)=>{
            if(!lod)return
            g.beam(offset(q,-.284),offset(r,-.465),.191,.159,p.deep,'cube',Tex.Wood)
            g.beam(offset(q,-.143),offset(r,-.272),.155,.152,p.red,'cube',Tex.Wood)
            if(lod===2)g.beam(offset(q,-.225),offset(r,-.353),.147,.021,0xecc486)
         }
         brace(edge(1,0),edge(1,cut))
         if(!extra)continue
         const piece:Sheet=(s,t)=>{
            const u=(1+dir*s)*.5
            return [dir*(mix(A*(1-t),lowAt(t),u)+sweep(u,t)),y(t)+join(u,t),lowAt(t)+sweep(u,t)]
         }
         strip(g,piece,m/2,n,1,0,3.683,tile,pitch,lod===2,cut,lower)
         fascia(g,piece,false,1,m/2,lowAt(0)-A,.123,1.472,lod,false,true,pitch,b)
         if(k===0){
            line(t=>piece(dir,t),0,cut,lower,.117,true)
            line(t=>piece(dir,t),cut,1,n-lower,.125)
            brace(piece(dir,0),piece(dir,cut))
         }
      }
      const crown=(t:number):V3=>[0,y(1)+join(2*t-1,1)*t**2,t*ridge]
      line(crown,0,1,lod?7:2,.18)
      // Chwidu rests on the outer .55 m of this arm. The returns of
      // the two jaws sit above and clear of the diagonal ridge tiles.
      g.part(choose(lotusGuard,lod),0,5.312,ridge-.388,1,1,1,white)
      if(lod)g.pin(0,3.184,2.284,2.807,.083,1.768,0x365e4d,Tex.Coffer,5,6)
   }
   if(lod)g.pin(0,3.184,0,2.803,.083,2.803,p.deep,Tex.Coffer,5,5)
   g.part(choose(lotusPot,lod),0,5.432,0,1,1,1,white)
   g.origin(b)
}

function edgeFrame(g:Brush,b:Building,x:number,z:number,u:number,v:number){
   const cx=(x+u)*.5,cz=(z+v)*.5,[a,c]=at(b,cx,cz)
   let turn=Math.atan2(v-z,x-u)
   if(sin(turn)*cx+cos(turn)*(cz-.308)<0)turn+=PI
   g.set(a,0,c,b.orientation*rad+turn)
   return Math.hypot(u-x,v-z)
}

// Floor to handrail 570 mm, handrail Ø45. The Gyeja rail is
// cantilevered beyond the deck. The lower rail in the south is flush.
function surrounds(g:Brush,b:Building,lod:Level){
   const q=b.survey!.portico!
   for(const [u,v,x,z] of q.rails){
      const w=edgeFrame(g,b,u,v,x,z)
      const high=Math.min(v,z)<-1.6,y=high?1.124:.819
      const over=(v+z)*.5<2.167,bar=over?.098:0
      g.pin(0,y-.021,0,w+.052,.145,.097,red,Tex.Wood,w,.164)
      g.beam([-w*.5-.024,y+.548,bar],[w*.5+.024,y+.548,bar],.045,.045,0xbe6241,'wood')
      g.pin(0,y+.323,0,w+.035,.045,.052,p.red2,Tex.Wood,w,.14)
      if(!lod){
         g.pin(0,y+.198,0,w,.207,.024,over?red:p.deep)
         continue
      }
      const n=round(w/(over?.257:.44)),d=w/n
      for(let j=0;j<=n;j++){
         const jx=d*(j-n/2)
         if(over)g.part(choose(lotusStay,lod),jx,y,0,1,1,1,white)
         else{
            g.pin(jx,y+.248,0,.054,.552,.065,p.red,Tex.Wood,.141,.447)
            if(j&&j<n)g.pin(jx-.088,y+.184,0,.04,.275,.055,p.red2,Tex.Wood)
         }
         if(!j)continue
         const t=jx-d*.5
         if(over){
            g.part(choose(lotusVent,lod),t,y+.224,0,d/.236,1,1,white)
            g.pin(t,y+.131,0,d,.047,.051,p.red,Tex.Wood)
         }else g.part(choose(lotusWheel,lod),t,y+.177,0,d/.442,1,1,white)
      }
      if(!over||abs(u-x)<.001&&Math.max(v,z)>0)
         for(const a of [-1,1]){
            const t=w*.5*a
            g.pin(t,y+.231,0,.074,.693,.074,p.red,Tex.Wood)
            if(lod===2)g.lathe(t,y+.567,0,[[.051,0],[.055,.016],[.033,.024],[.043,.059],[.029,.091],[.003,.109]],9,p.red)
         }
   }
   g.origin(b)
}

function base(g:Brush,b:Building,lod:Level){
   const q=b.survey!.portico!
   g.origin(b)
   for(const [l,t,r,v,h] of q.plinths!){
      const w=r-l,d=v-t
      g.pin((r+l)*.5,h*.5-.041,(v+t)*.5,w,h+.062,d,p.granite,Tex.Granite,w*.45,d*.44)
      if(lod){
         const n=round(w/1.31),m=round(d/.98)
         for(let j=0;j<m;j++)for(let k=0;k<n;k++){
             g.pin(l+w*(k+.5)/n,h-.056,t+d*(j+.5)/m,w/n-.006,.112,d/m-.005,
               tint(p.stone,.972+.04*cos(k*5.065+j*3.997)),Tex.Granite,w/n*.66,d/m*.66)
         }
      }
   }
   for(const [l,t,r,v] of q.slabs){
      const w=r-l,d=v-t,y=t< -1.56?1.124:b.platform
      g.pin((l+r)*.5,y-.087,(t+v)*.5,w,.164,d,p.red2,Tex.Wood,w*.4,d*.381)
      if(lod){
         const n=round(w/.252),dx=w/n
         for(let j=0;j<n;j++)g.pin(l+dx*(j+.5),y-.018,(t+v)*.5,dx-.004,.036,d,
             tint(p.cedar,1+.052*sin(j*1.43)),Tex.Wood,.133,d*.518)
      }
   }
   // Step of a little over one cheok between the two landings.
   g.pin(0,.952,-1.585,3.71,.289,.091,p.red2,Tex.Wood)
   for(const [i,[u,v]] of b.footprint.entries()){
      const [x,z]=local(b,u,v)
      if(i<2){
         g.lathe(x,0,z,[[.354,-1.48],[.354,-1.242],[.297,-1.199],[.291,-1.09],[.23,.108],[.198,.123]],8,p.granite,Tex.Granite)
         g.pin(x,.569,z,.259,.944,.259,red,Tex.Wood)
         if(lod)for(const a of [0,PI/2,PI,-PI/2])
            g.part(choose(balconyBrace,lod),x,.97,z,1.174,1.09,1.145,0xff9979,Tex.White,1,1,a)
      }else{
         g.lathe(x,0,z,[[.15,.184],[.149,.334],[.135,.391],[.105,.4],[0,.4]],lod===2?14:8,p.slab,Tex.Granite)
      }
      const low=i<2?1.024:.396
      g.lathe(x,0,z,[[.085,low],[.084,1.456],[.081,2.784],[.089,2.957]],lod===2?14:7,red,Tex.Post)
      if(lod)g.pin(x,3.022,z,.242,.168,.233,0xfff4e1,Tex.BlockFace)
   }
   for(const r of stepsById.get(b.id)!)stair(g,r,lod)
   surrounds(g,b,lod)
}

function screens(g:Brush,b:Building,lod:Level){
   const posts=b.footprint.map(([x,z])=>local(b,x,z))
   for(let i=0;i<posts.length;i++){
      const [a,t]=posts[i],[c,v]=posts[(i+1)%posts.length]
      const w=edgeFrame(g,b,a,t,c,v)
      const fret=i===15||i<=1,entry=i===3||i===8||i===13,n=w>1.21?4:2
      const y=fret?1.124:.819,h=fret?1.255:entry?1.791:1.499,top=2.688,low=top-h
      const leaf=fret?lotusFret:lotusBars
      const r=w-.145,d=(r-.209)/n
      g.pin(0,(2.917+y)*.5,-.066,w-.116,2.917-y,.054,0x743022,Tex.Wood)
      g.pin(0,(low+y)*.5,.006,r,low-y,.083,red,Tex.Wood,r,.168)
      g.pin(0,low-.047,.031,r,.093,.125,p.red2,Tex.Wood,w,.043)
      g.pin(0,top+.065,.016,w,.129,.153,red,Tex.Wood,w,.16)
      g.pin(0,2.89,0,w,.159,.183,white,Tex.Beam,w*.473)
      g.pin(0,3.121,-.033,w+.038,.304,.167,white,Tex.Beam,w*.574)
      if(lod)g.pin(0,3.198,.191,w+.353,.095,.233,p.deep,Tex.Wood)
      if(lod&&!entry)for(let j=0;j<n;j++){
         const x=(j+.5-n*.5)*d
         g.pin(x,(low+y)*.5,.051,d-.046,low-y-.123,.017,p.red2,Tex.Wood)
         g.pin(x,(low+y)*.5,.059,d-.097,low-y-.159,.022,p.red,Tex.Wood)
      }
      for(const s of [-1,1]){
         g.pin(s*(r-.101)/2,low+h/2,0,.104,h,.098,green,Tex.Wood,.109,h*.584)
         if(lod)g.part(choose(lotusWing,lod),s*w*.5,2.943,.158,.233,.402,.779,white)
      }
      for(let j=0;j<n;j++){
         const x=(j+.5-n*.5)*d
         if(!lod){
            g.pin(x,low+h*.5,0,d-.024,h,.057,0xd6e7c3,fret?Tex.Maze:Tex.Lattice,1,2.347)
            continue
         }
         g.part(choose(leaf,lod),x,low+.058,.021,(d-.113)/.424,(h-.116)/(fret?1.135:1.376),1,white)
         for(const s of [-1,1]){
            g.pin(x+s*(d-.058)*.5,low+h*.5,.018,.056,h,.066,green,Tex.Wood,.077,h*.648)
            g.pin(x,low+(s<0?.03:h-.03),.018,d-.108,.06,.066,green,Tex.Wood)
            if(lod===2&&j%2===0)pinHinge(g,x-d*.5,low+(s<0?.217:h-.217),.052,.411,true)
         }
         if(lod===2&&abs(x)<d)windowPull(g,x-Math.sign(x)*(d*.5-.068),low+.491*h,.055,.453,true)
      }
      if(i===3)sign(g,b,2.887,.265,.99,lod)
   }
   if(!lod)return
   const place=[3,4,6,8,9,11,13,14,0,1]
   for(const [j,[idx,,w,h]] of b.survey!.verses!.entries()){
      const [x,z]=posts[place[idx]]
      const a=PI*(x>0?1:-1)*(z<.308?.75:.25),center=at(b,x,z)
      g.set(center[0],0,center[1],b.orientation*rad+a)
      const y=2.694-h/2
      g.pin(0,y,.088,w+.007,h+.016,.03,p.darkwood,Tex.Wood)
      g.part(choose(mainField,lod),0,y,.105,w,h,1,white,j<5?Tex.ChamberVerse:Tex.LoftVerse,j%5*.2+.0045,0)
      if(lod===2)for(const s of [-1,1])g.ball(0,y+s*(h*.5-.027),.107,.007,.007,.006,p.ink)
   }
}

export function* buyongjeong(g:Brush,b:Building,lod:Level){
   base(g,b,lod)
   yield
   screens(g,b,lod)
   yield
   crossRoof(g,b,lod)
}
