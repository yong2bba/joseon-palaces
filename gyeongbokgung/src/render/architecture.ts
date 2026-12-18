import {foundation,redGate,roofless,steppedStand} from './vestiges'
import {edition} from '../edition'
import {buildingBase} from '../land'
import {clockCorner,dial} from './carvings/clock'
import {stack} from './carvings/stack'
import {lotusWing} from './carvings/wings'
import {finish} from './pixels'
import {library,libraryLink,octagonalLibrary} from './library'
import {chimney} from './chimneys'
import {hyangwon} from './hyangwon'
import {at,rad,span,tau,type Building,type V3} from '../plan'
import {banquet} from './banquet'
import {gardenGate} from './garden-gates'
import {sundial} from './carvings/sundial'
import {seasonalStacks,stepsById,terraceBase} from '../sections'
import {Brush} from './brush'
import {Tex,paint as p} from './paint'
import {wall,stair,moonGate,bridgeDeck,wh} from './masonry'
import {frame,balustrade,column,frontage,sign,timber} from './timber'
import {radialRoof,roof,type Level} from './roofs'

// Additional construction systems are only requested by their own scene.
const localBuilder=(await edition.architecture?.())?.default

// 48 stone piers. The inside supports are round and the outer ones are square.
function* gyeonghoe(g:Brush,b:Building,lod:Level){
  const s=b.survey!,x=span(b.grid[0]),z=span(b.grid[1])
  const base=s.upperBase!,crown=s.upperCrown!,eave=s.eave!
  banquet(g,b,x,z,lod)
  yield
  frame(g,b,{x,z,base,crown,eave,mode:'banquet',sign:true},lod)
  yield
  roof(g,b,{w:b.width,d:b.depth,e:s.overhang!,y:eave,top:b.height,gable:.36,inset:.34,up:1.65,sweep:.443,spring:.483},lod)
}
function polygonal(g:Brush,b:Building,lod:Level){
 const n=b.form==='hex'?6:8
 const R=b.width/2,dh=tau/n,r=b.platform,k=R*Math.cos(dh*.5),w=2*R*Math.sin(dh*.5)
 const a0=n===6?0:Math.PI/8
 const two=b.stories===2,lo=terraceBase(b),h=two?2.639:3.69,hi=r+(two?5.495:h)
 g.lathe(0,0,0,[[R+.39,lo],[R+.39,r-.106],[R+.52,r-.106],[R+.52,r],[.01,r]],n,p.stone,Tex.Blocks)
 for(let i=0;i<n;i++){
   const a=dh*i+a0,dir=Math.PI/2-a-dh*.5
   const u=Math.cos(a)*R,v=Math.sin(a)*R
   const [x,z]=at(b,k*Math.sin(dir),k*Math.cos(dir))
   g.origin(b)
   column(g,u,v,r,hi-r,.375,false,lod,false,true)
   g.set(x,0,z,dir+b.orientation*rad)
   for(let j=0;j<(two?2:1);j++){
      const base=r+j*h,top=j===1?hi:r+h-.048
      if(b.tier==='A'||n===8||j===1){
        g.quad([-w/2,base,-.083],[w/2,base,-.083],[w/2,top,-.083],[-w/2,top,-.083],j?0x88b7a5:0xc3cac0,n===8?Tex.Screen:Tex.Lattice,2,1,.97,.87)
        g.pin(0,base+.322,-.038,w,.603,.15,j?p.red:p.rust,Tex.Wood,w*.721)
        if(lod)for(const s of [-1,0,1])g.pin(s*w*.253,(base+top)/2,0,.116,top-base,.128,p.red)
      }
      g.box(0,top-.091,0,w+.27,.338,.452,wh,Tex.Beam,1.551,1)
      if(lod&&two){
        g.pin(0,base+.053,.037,w+.548,.126,1.121,p.red2,Tex.Wood)
        balustrade(g,w+.18,base+.106,.526,lod)
      }
   }
   if(lod){
      g.part(lod===2?lotusWing.near:lotusWing.far,-w*.5,hi+.371,.177,1.211,.869,1.481,wh,Tex.White,1,1,-dh*.5)
      g.box(0,hi+.304,0,w+.75,.482,.521,wh,Tex.Eave,1.735)
      if(i===(n===6?1:1))sign(g,b,hi-.041,.481,1.564,lod)
   }
 }
 g.origin(b)
 radialRoof(g,b,hi+1.092,b.height,R+1.544,n,lod)
}
export function build(g:Brush,b:Building,lod:Level){
 finish(buildParts(g,b,lod))
}
export function* buildParts(g:Brush,b:Building,lod:Level){
 g.datum=buildingBase(b)
 g.origin(b)
 for(const {x,z,h} of seasonalStacks(b)){
    g.set(...g.place([x,0,z]),b.orientation*rad)
    stack(g,h,lod===2)
    g.origin(b)
 }
 const special=localBuilder?.(b)
 if(special){
    const parts=special(g,b,lod)
    if(parts)yield* parts
    return
 }
 if(b.structure==='wall')return wall(g,b,lod)
 if(b.structure==='foundation')return foundation(g,b,lod)
 if(b.structure==='sundial'&&b.form==='stepped')return steppedStand(g,b,lod)
 if(b.form==='hongsal')return redGate(g,b,lod)
 if(b.structure==='service'&&b.roof==='none')return roofless(g,b,lod)
 if(b.survey?.roofSize)return gardenGate(g,b,lod)
 if(b.form==='moon'||b.form==='postern'){
    moonGate(g,b,lod)
    if(b.form==='moon')sign(g,b,2.834,b.depth*.5+.284,.863,lod)
    return
 }
 if(b.structure==='bridge')return bridgeDeck(g,b,lod)
 if(b.structure==='chimney')return chimney(g,b,lod)
 if(b.form==='clock')return clockTower(g,b,lod)
 if(b.form==='library')return library(g,b,lod)
 if(b.form==='libraryLink')return libraryLink(g,b,lod)
 if(b.name==='팔우정')return octagonalLibrary(g,b,lod)
 if(b.form==='banquet')return yield* gyeonghoe(g,b,lod)
 if(b.name==='향원정')return hyangwon(g,b,lod)
 if(b.form==='hex'||b.form==='oct')return polygonal(g,b,lod)
 if(b.form==='sundial'){
   sundial(g,b,lod===2)
   stair(g,stepsById.get(b.id)![0],lod)
   return
 }
 yield* timber(g,b,lod)
}

// Clock tower north of Gahoejeong. Estimate the exposed elevation from
// the contemporary sketch. The mast projects above the recorded roof.
function clockTower(g:Brush,b:Building,lod:Level){
 const w=b.width,d=b.depth,e=b.survey!.eave!,first=b.platform+b.columnHeight,second=b.survey!.upperBase!,stone=0xddd1b9
 const wood=0xb29066,dark=0x544537,roofTone=0x485254
 const trim=(y:number,widen:number,h:number,c:number)=>{
   g.pin(0,y,0,w+widen,h,d+widen,c,Tex.Wood,2)
 }
 g.box(0,b.platform/2,0,w+.42,b.platform,d+.42,p.stone,Tex.Granite)
 g.box(0,(e+b.platform)/2,0,w-.17,e-b.platform,d-.17,stone,Tex.Plaster,1,3,.854,.956,3)
 trim(b.platform+.061,.074,.125,dark)
 for(const y of [first,second,e-.235]){
    trim(y,.095,.203,wood)
    trim(y+.135,.192,.081,dark)
    if(lod)trim(y-.144,.172,.091,stone)
 }
 for(const side of [0,1,2,3]){
    frontage(g,b,w,d,side)
    const u=side%2===0?w:d
    const r=1.315,y=(second+e)*.5-.117
    g.quad([-r,y-r,-.062],[r,y-r,-.062],[r,y+r,-.062],[-r,y+r,-.062],wh,Tex.Clock)
    dial(g,y,lod===2)
    if(!lod)continue
    for(const side of [-1,1]){
      g.pin((u*.5-.13)*side,(b.platform+e)*.5,-.122,.281,e-b.platform,.277,wood,Tex.Wood,1,4)
      g.pin((u*.5-.267)*side,(b.platform+e)*.5,-.051,.051,e-b.platform,.091,dark)
      g.pin((u*.5-.148)*side,e-.087,-.004,.309,.202,.328,roofTone)
      const x=side*.574
      g.pin(x,5.271,-.044,.924,2.221,.118,dark)
      for(let j=0;j<2;j++){
        const v=x+(j-.5)*.437
        g.pin(v,5.271,.019,.392,2.098,.054,0x324447)
        for(const h of [4.85,5.682])g.pin(v,h,.047,.397,.06,.042,wood)
      }
      g.pin(x,4.131,-.001,.984,.116,.194,stone)
    }
    if(side===1||side===0){
      g.box(0,b.platform+1.146,-.07,1.453,2.312,.155,dark,Tex.Wood)
      for(const s of [-1,1]){
         g.pin(.331*s,b.platform+1.135,.025,.619,2.197,.157,0x85603c,Tex.Wood)
         g.ball(s*.124,b.platform+1.006,.138,.092,.092,.121,p.gold)
      }
    }
 }
 g.origin(b)
 const dx=w/2+.196,dz=d/2+.196
 trim(e-.091,.413,.184,roofTone)
 const vertices:V3[]=[[-dx,e,dz],[dx,e,dz],[dx,e,-dz],[-dx,e,-dz]]
 const apex:V3=[0,b.height,0]
 for(let i=0;i<4;i++){
   const v=vertices[i],next=vertices[(i+1)%4]
   g.tri(v,next,apex,roofTone,Tex.Granite)
   g.beam(v,apex,.078,.08,0x68766b)
   if(lod)clockCorner(g,v[0],e,v[2],lod===2)
 }
 const spire=b.survey!.spire!
 g.lathe(0,b.height,0,[[.179,-.09],[.117,.15],[.136,.3],[.054,.44],[.031,spire-.16],[.012,spire]],8,roofTone)
}
