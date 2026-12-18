import {stepsById,railingSpans,facade} from '../sections'
import {stair} from './masonry'
import {bottle,lowVent} from './carvings/lotus'
import {balconyBrace,bud} from './carvings/wings'
import {footLong,footShort,squared,stoneName} from './carvings/inscribed-rock'
import type {Brush} from './brush'
import {rad,tau,type Building,type V3} from '../plan'
import {paint as p,Tex} from './palette'
import {sign} from './timber'
import {roof,type Level} from './roofs'

const {cos,sin,PI}=Math
// A single lintel and jambs sit on a pair of much wider foot stones.
// Both faces read right to left. The shallow vertical mortises are on
// one face only (photographs R2201-A010-1102 and 1116).
export function monolith(g:Brush,b:Building,lod:Level){
 const w=b.width,d=b.depth,y=b.columnHeight+b.platform,h=b.height-y
 const stone=0xcfc2ae,r=w*.5
 const n=lod===2?14:5
 for(const k of [-1,1]){
   const t=k<0?.309:.296,radius=k<0?.286:.273
   const x=(r-t*.5)*k
   g.box(x,(y+.318)*.5,0,t,y-.318,d,stone,Tex.Granite,t*.57,y*.643,.762,1,3)
   g.box(k*(r-.097),.143,0,.619,.451,.806,p.granite,Tex.Granite,.451,.573)
   const top=(a:number,z:number):V3=>[k*(r-radius+radius*Math.cos(a)),b.height-radius+radius*Math.sin(a),z]
   for(let j=1;j<=n;j++){
      const a=Math.PI*.5*(j-1)/n,c=Math.PI*.5*j/n
      g.quad(top(a,-d/2),top(a,d/2),top(c,d/2),top(c,-d/2),stone,Tex.Granite,.255,.043)
      for(const s of [-1,1]){
         const z=d*.5*s,l=top(a,z),u=top(c,z)
         g.quad([l[0],y,z],[u[0],y,z],u,l,stone,Tex.Granite,.043,.228)
      }
   }
   if(lod){
      for(const v of [.617,1.733]){
         g.ball(x,v,d*.5,.05,.074,.014,0x725d4a)
         g.ball(x,v+.012,d*.5+.008,.029,.051,.011,0x4d4134)
      }
      g.pin(x,1.177,d*.5,.038,1.087,.006,0x918373,Tex.Granite)
   }
 }
 // The whole face is a single recessed relief. Keeping the veneer
 // flush with the two rounded returns avoids a rectangular plaque.
 const width=w-.559
 g.pin(0,b.platform*.5,0,w,b.platform,d+.309,p.granite,Tex.Granite)
 if(!lod){
    g.box(.0065,y+h*.5,0,width,h,d,stone,Tex.Granite,1.041,h*.631)
    return
 }
 const a=.0065-width*.5,c=.0065+width*.5,z=d*.5
 for(const k of [-1,1]){
    const t=k<0?y:b.height
    g.quad([a,t,-z*k],[a,t,z*k],[c,t,z*k],[c,t,-z*k],stone,Tex.Granite,.457,1.029)
    g.part(lod===2?stoneName.near:stoneName.far,.0065,y,k*z,width,h,1,stone,Tex.White,0,0,k<0?PI:0)
 }
}

// 2016 report, plates 3-5, 3-9 and 3-10 and the dendrochronology
// on p.96. Treat the measured post frames as an analogue for the
// earlier garden, keeping the lower panels in Donggwoldo 2281.
export function aeryeon(g:Brush,b:Building,lod:Level){
 const {bw,bd}=facade(b),r=b.width/2,y=b.platform,s=b.survey!
 const select=(q:typeof lowVent)=>lod===2?q.near:q.far
 const cap=.35+b.columnHeight
 const white=0xffffff
 for(const x of [-r,r])for(const z of [-r,r]){
    g.part(select(z>0?footLong:footShort),x,0,z,1,1,z>0?1:1.065,p.stone)
    g.part(select(squared),x,.35,z,1,1,1,p.red)
    g.pin(x,cap+.072,z,.313,.144,.313,p.green,Tex.Wood)
    if(!lod)continue
    g.pin(x,cap-.028,z,.263,.047,.267,p.deep,Tex.Wood)
    g.pin(x,cap+.132,z,.354,.065,.354,p.verdigris,Tex.Wood)
    g.pin(x,cap-.169,z,.229,.248,.229,white,Tex.Meoricho)
 }
 g.box(0,y-.122,0,bw,.239,bd,p.red2,Tex.Wood,1.964,.186)
 g.floor(0,y,0,bw,bd,0xf1c788,Tex.Maru,1.454,1.795)
 if(lod){
    for(let j=-3;j<=3;j++){
       const x=j*r*.25
       g.pin(x,y-.155,0,.102,.246,bd+.019,p.red2,Tex.Wood,.31,1.732)
       if(!(j%2))g.pin(x,y+.003,0,.074,.01,2*r,0xc1956f,Tex.Wood,.064,1.171)
    }
    for(const q of stepsById.get(b.id)!)stair(g,q,lod)
 }
 for(let j=0;j<4;j++){
    g.set(b.center[0],0,b.center[1],b.orientation*rad+j*PI*.5)
    g.pin(0,cap-.065,r,3.193,.176,.183,white,Tex.HeadBeam,1.293,.957)
    g.pin(0,cap+.186,r,3.304,.116,.138,p.verdigris,Tex.Beam,1.583,.483)
    g.beam([-1.649,cap+.288,r],[1.649,cap+.288,r],.202,.205,p.deep,'wood',Tex.Wood,.731,1.919)
    g.pin(0,y-.128,r,2*r+.289,.206,.254,p.red2,Tex.Wood,1.463,.133)
    for(const {u,span:w,z} of railingSpans(b,j)){
       g.pin(u,y+.049,z,w+.081,.097,.117,p.red2,Tex.Wood,1,.071)
       g.pin(u,y+.38,z,w+.084,.071,.098,p.green,Tex.Wood,1.5,.08)
       const m=j===2?1:4,d=w/m
       for(let i=0;i<m;i++){
          const x=u+(i+.5-m/2)*d
          if(lod)g.part(select(lowVent),x,y+.217,z,d/.71,1,1,white)
          else g.pin(x,y+.217,z,d,.272,.051,p.verdigris,Tex.Wood)
          if(i)g.pin(x-d*.5,y+.217,z,.052,.288,.074,p.deep,Tex.Wood)
          if(lod)g.part(select(balconyBrace),x,y-.166,z-.382,.67,.263,.769,p.red)
       }
       for(const side of [-1,1])g.pin(u+side*w*.5,y+.212,z,.081,.421,.081,p.red2,Tex.Wood)
    }
    if(!lod)continue
    for(const k of [-1,1]){
       g.pin(k*1.602,cap-.064,r,.026,.154,.159,white,Tex.SquareEnd)
       g.part(select(bud),k*.546,cap+.095,r,.431,.242,.649,white)
       g.pin(k*1.019,cap-.145,r,.262,.106,.129,p.green,Tex.ArmEdge)
       g.pin(k*1.095,cap-.242,r,.114,.129,.115,p.verdigris,Tex.ArmSide)
    }
    if(j===2)sign(g,b,cap-.061,r+.391,1.154,lod)
 }
 g.origin(b)
 g.box(0,cap+.206,0,2*r,.225,2*r,p.deep,Tex.Beam)
 g.floor(0,cap+.088,0,2.365,2.365,white,Tex.Coffer,3,3)
 if(lod)for(const k of [-1,1]){
    g.pin(.443*k,cap+.06,0,.067,.082,2.414,p.green,Tex.Wood)
    g.pin(0,cap+.06,.443*k,2.414,.082,.067,p.green,Tex.Wood)
 }
 const top=b.height-.678
 roof(g,b,{w:b.width,d:b.depth,e:s.overhang!,y:s.eave!,top,ridge:false},lod)
 // Three rounded bodies on a short ring of broken tile ends.
 g.lathe(0,top,0,[[.297,-.022],[.342,.049],[.322,.123],[.231,.173]],lod?24:10,p.tile)
 if(lod)for(let j=0;j<13;j++){
    const a=j*tau/13,x=sin(a),z=cos(a)
    g.beam([x*.156,top+.079,z*.156],[x*.378,top+.081,z*.378],.078,.079,0x787871,'wood')
 }
 g.part(select(bottle),0,top+.158,0,1.041,1,1.041,0xfffaec)
}
