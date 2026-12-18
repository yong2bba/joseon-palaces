import type {Brush} from '../brush'
import type {Surface} from '../surface'
import type {V3} from '../../plan'
import {Tex,tint} from '../palette'
import {carving} from './chisel'
import {bedchamber} from './lattice'
import {pinHinge,windowPull} from './fittings'
import {latticeBar} from './library-wood'
import {chase} from './bronze'

// Work in a unit leaf. Horizontal and vertical dimensions stretch with
// the joinery. Depth stays in metres, even when a pair is folded up.
type Piece=ReturnType<typeof carving>
const wh=0xffffff
function face(g:Surface,x:number,y:number,z:number,w:number,h:number,col:number,tex=Tex.Wood){
   g.quad([x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z],col,tex,1,1,.815,.942)
}
function stick(g:Surface,x:number,y:number,u:number,v:number,r:number,col:number){
   if(x===u){
      const h=Math.abs(v-y)+r*.33
      g.box(x,(v+y)*.5,.006,r,h,.027,col,Tex.Wood,.045,h*1.302,.933,1,3)
   }else{
      const w=Math.abs(x-u)+r*.83
      g.box((x+u)*.5,y,.008,w,r*.377,.026,col,Tex.Wood,w*.617,.054,.945,1,4)
   }
}
export function leaf(title:string,tex:Tex,wood:number,bars:number,bands:number,panel=0,unpapered=0){
   return carving(title,(g,fine)=>{
      if(!fine){
         face(g,-.5,0,.009,1,1,wh,tex)
         return
      }
      const gold=tint(wood,1.162),dark=tint(wood,.729)
      const toe=.024+panel,hi=.975
      const stile=unpapered?.92:3,rail=unpapered?.92:4
      face(g,-.5,0,-.019,1,1,dark)
      face(g,-.449,toe+unpapered,-.012,.898,hi-toe-unpapered,0xfff9e8,Tex.Hanji)
      for(const s of [-1,1]){
         g.box(s*.464,.5,.008,.067,1,.058,wood,Tex.Wood,.1,1.31,stile)
         g.box(s*.434,.5,.037,.013,1,.008,gold,Tex.Wood,.037,1.574,stile)
         g.box(s*.492,.5,.036,.01,1,.006,dark,Tex.Wood,.029,1.332,stile)
         for(let j=0;j<3;j++)g.box(s*.479,toe+(hi-toe)*(.076+j*.419),.04,.041,.014,.009,0x45372d,Tex.Iron)
      }
      for(const y of [toe-.012,.987]){
         g.box(0,y,.008,.872,.026,.063,wood,Tex.Wood,.446,.079,rail)
         g.box(0,y+(y>.5?-.011:.011),.038,.878,.006,.008,gold,Tex.Wood,.402,.025,rail)
      }
      if(panel){
         g.box(0,panel*.5,.005,.875,panel,.057,wood,Tex.Wood,1,.791)
         face(g,-.407,.011,.034,.814,panel-.022,dark)
         face(g,-.39,.016,.035,.78,panel-.032,wood)
      }
      if(bars===0){
         bedchamber((x,y,u,v)=>stick(g,.873*(x-.5),toe+y*(hi-toe),.873*(u-.5),toe+v*(hi-toe),.0214,wood))
         return
      }
      const r=bars>10?.0185:.022
      for(let i=1;i<=bars;i++){
         const x=.872*(i/(bars+1)-.5)
         stick(g,x,toe,x,hi,r,wood)
      }
      const crossing=(y:number)=>stick(g,-.437,y,.437,y,r,wood)
      if(bands)for(const y of [.088,.5,.912]){
         const m=y===.5?bands:bands+1
         for(let i=0;i<m;i++)crossing(toe+(hi-toe)*(y+(i-(m-1)/2)*.0242))
      }
      else for(let j=1;j<=27;j++)crossing(toe+j*(hi-toe)/28)
   },5.5)
}
const palace=leaf('침전 완자살',Tex.CourtScreen,0xc4ae86,0,0)
const side=leaf('침전 채색 띠살',Tex.SideScreen,0x91a078,12,5)
const green=leaf('내전 녹색 띠살',Tex.GreenLeaf,0x53865c,12,5)
const tall=leaf('함화당 긴 띠살',Tex.LongLattice,0x4c8074,9,5,.098)
const square=leaf('함화당 정자살',Tex.ShortLattice,0x6c9c86,6,0,.098)
const ritual=leaf('선원전 정자살',Tex.ShrineLeaf,0x5d865b,8,0)
const wood=leaf('건청궁 띠살',Tex.LiftingDoor,0x9e663c,11,6)
const office=leaf('소목 정자살',Tex.WarmScreen,0xa67448,8,0)
const warm=leaf('흥복전 띠살',Tex.LiftingDoor,0xb67e4e,10,5)
const kinds={
   warm,
   double:leaf('편전 두 짝 띠살',Tex.SideScreen,0xbbb492,11,6),
   four:leaf('편전 네 짝 띠살',Tex.SideScreen,0xbbb492,9,6),
   inner:leaf('편전 청판 띠살',Tex.GreenLeaf,0x92957e,8,6,.168)
}
const forms=new Map<Tex,Piece>([[Tex.CourtScreen,palace],[Tex.SideScreen,side],[Tex.GreenLeaf,green],
   [Tex.ShortLattice,square],[Tex.LongLattice,tall],[Tex.ShrineLeaf,ritual],[Tex.LiftingDoor,wood],[Tex.WarmScreen,office]])
export function sashes(g:Brush,l:number,r:number,y:number,hi:number,z:number,count:number,tex:Tex,colour=wh,kind?:keyof typeof kinds){
   const d=(r-l)/count,h=hi-y,shape=kind?kinds[kind]:forms.get(tex)!
   if(!shape)throw Error('창호 종류 '+tex)
   const shrine=tex===Tex.ShrineLeaf,scale=Math.min(.537,d*.687)
   for(let j=0;j<count;j++){
      const x=l+(j+.5)*d
      g.part(shape.near,x,y,z,d-.003,h,1,colour)
      const seam=count>2?Math.floor(count/2):1
      if(j===seam||j===seam-1){
         const sign=j===seam?1:-1
         windowPull(g,l+d*seam+sign*d*.07,y+h*.475,z+.04,shrine?.804:scale,true)
      }
      if(j===0||j===count-1)for(const t of [.118,.865]){
         pinHinge(g,x+(j===0?-1:1)*d*.482,y+t*h,z+.042,scale*.591,true)
      }
   }
}

// Twin undercut bands on either side of the small opaque panels
// (017743). These sit behind the two outer rails.
const panel=carving('머름청판과 동자',(g,fine)=>{
   if(!fine){
      g.quad([-.5,0,0],[.5,0,0],[.5,1,0],[-.5,1,0],wh,Tex.Sill,.25)
      return
   }
   face(g,-.5,0,-.009,1,1,0x773120)
   face(g,-.411,.161,-.005,.822,.678,0xe9dfc7,Tex.Plaster)
   for(const s of [-1,1]){
      g.box(s*.442,.5,.017,.116,1,.063,0x91362a,Tex.Wood,.063,.531)
      g.box(s*.38,.5,.012,.026,.713,.036,0xb86241,Tex.Wood,.03,.47)
      g.box(0,.5+s*.419,.019,.819,.162,.063,0x913027,Tex.Wood,.276,.035)
      g.box(0,.5+s*.339,.016,.793,.048,.04,0xc57858,Tex.Wood,.273,.032)
   }
},8)
export function sillBand(g:Brush,l:number,r:number,y:number,h:number,z:number,n:number,colour=wh){
   for(let i=0;i<n;i++)g.part(panel.near,l+(i+.5)*(r-l)/n,y,z,(r-l)/n,h,1,colour)
}

// Small fretted panels sit on the lintel above the opaque sash.
const upper=(amber:boolean)=>carving(amber?'침전 빗살 교창':'내전 빗살 교창',(g,fine)=>{
   const col=amber?0xd5b783:0x74956a
   if(!fine){
      face(g,-.5,0,0,1,.33,wh,amber?Tex.Transom:Tex.Diamond)
      return
   }
   face(g,-.5,0,-.021,1,.33,amber?0x4b3528:0x2b392a,Tex.White)
   for(const s of [-1,1]){
      for(let i=0;i<=17;i++){
         const peak=(i+.5)/13,l=Math.max(0,peak-.291),r=Math.min(.971,peak)
         if(r-l<.003)continue
         latticeBar(g,s*(l-.4855),peak-l+.019,s*(r-.4855),peak-r+.019,s*.002,.011,.018,col)
      }
      g.box(s*.481,.165,.004,.038,.33,.048,col,Tex.Wood)
      g.box(0,.165+s*.151,.007,.95,.028,.048,col,Tex.Wood)
   }
   if(amber)for(let j=0;j<5;j++){
      const x=(j-2)*2/13
      g.box(x,.172,.012,.052,.017,.021,0xf4d59a)
      g.box(x,.172,.014,.017,.052,.021,0xf3d298)
   }
},7)
const honey=upper(true),pine=upper(false)
export function transoms(g:Brush,l:number,r:number,y:number,top:number,z:number,n:number,amber=false,shade=wh){
   const shape=amber?honey:pine
   const pitch=(r-l)/n
   for(let j=0;j<n;j++)g.part(shape.near,l+pitch*(j+.5),y,z,pitch,(top-y)/.33,1,shade)
}

// Hoisted leaves turn the external face to the floor. The pair is
// held by an iron hanger whose return passes underneath the lower leaf.
const clasp=carving('들문 들쇠',(g,fine)=>{
   const wire=0x3d352c
   if(!fine){
      g.box(0,.182,0,.016,.364,.019,wire)
      g.box(0,0,-.029,.016,.019,.083,wire)
      return
   }
   const arm=(p:(t:number)=>V3,n:number,r=.009)=>chase(g,p,r,n,wire,6,0,Tex.Iron)
   arm(t=>[0,.374-.332*t,0],1)
   arm(t=>[0,.043-.032*Math.sin(t*Math.PI),-.032+.032*Math.cos(t*Math.PI)],10)
   arm(t=>[0,.043+.056*t,-.064],1)
   arm(t=>[0,.373+.036*Math.sin(t*Math.PI*2),-.036+.036*Math.cos(t*Math.PI*2)],16,.0074)
},5)
export function hanger(g:Brush,x:number,y:number,z:number,w:number){
   g.pin(x,y,z-.033,w,.035,.058,0x598168,Tex.Wood)
   for(const s of [-1,1])g.part(clasp.near,x+s*(w*.5-.027),y-.021,z,1,1,1,wh)
}
export function hung(g:Brush,x:number,y:number,z:number,w:number,d:number,natural=false,painted=false){
   const shape=natural?wood:painted?green:palace
   const p:V3=[x,y,z-d*.5]
   g.stamp(shape.near,p,[w,0,0],[0,0,d],[0,-1,0],wh)
   for(const s of [-1,1])g.part(clasp.near,x+s*w*.336,y-.058,z+d*.446,1,1,1,wh)
}
