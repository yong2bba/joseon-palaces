import * as THREE from 'three'
import {finish} from './pixels'
import polygon, {type Polygon} from 'polygon-clipping'
import {bounds,findGround,grounds,known,len,mix,ring,smoothstep,type V2} from '../plan'
import {approach,banquetIsland,gardenStones,gardenLevels,guardians,isles,plantedStep,platforms,rails,waterShapes,wells} from '../sections'
import {Brush} from './brush'
import {carveGuardian} from './guardians'
import {distantGroves} from './groves'
import {casts,type Daylight} from './light'
import {paint as p,Tex,tint,plaque} from './paint'
import {terraceRail,terraceFigures} from './terrace'
import {lotusGarden,hyangwonIsland} from './lotus'
import {lakeside} from './lakeside'
import {stores} from '../jars'
import {jarTerraces} from './jangdok'
import {well} from './wells'
import {courtTablets,courtVessels} from './court'
import {stoneGuardians} from './yeongje'
import {stair} from './masonry'
import {gateRail} from './woldae'

export const waterHeight=-.462
const {abs,min,max,sin,cos,PI}=Math
export function corners(x:number,z:number,w:number,d:number,r=0,steps=7):V2[]{
 if(!r)return [[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]
 const pts:V2[]=[]
 for(let j=0;j<4;j++)for(let i=0;i<=steps;i++){
   const a=(j+i/steps)*PI*.5
   const u=x+(j===0||j===3?1:-1)*(w*.5-r)+cos(a)*r
   const v=z+(j<2?1:-1)*(d*.5-r)+sin(a)*r
   pts.push([u,v])
 }
 return pts
}
function channel(p:V2[],w:number):V2[]{
 const sides:V2[][]=[[],[]]
 for(let i=0;i<p.length;i++){
   const a=p[max(0,i-1)],b=p[i],c=p[min(p.length-1,i+1)]
   const n=(x:V2,y:V2)=>[(y[1]-x[1])/(len(x,y)||1),(x[0]-y[0])/(len(x,y)||1)]
   const l=n(a,b),r=n(b,c),m=w*.5/(1+l[0]*r[0]+l[1]*r[1])
   for(let k=0;k<2;k++){
     const d=m*(k?1:-1)
     sides[k].push([b[0]+d*(l[0]+r[0]),b[1]+d*(l[1]+r[1])])
   }
 }
 return sides[0].concat(sides[1].reverse())
}
function close(v:V2[]):V2[]{return [...v,v[0]]}
function clean(coords:V2[]){
 return coords.filter(([x,z],i)=>i===0||Math.abs(coords[i-1][0]-x)>.0001||Math.abs(coords[i-1][1]-z)>.0001)
}
export const shore=(()=>{
 const lakes=waterShapes.map(q=>[close(q.r?corners(q.x,q.z,q.w,q.d,q.r):q.g.points)])
 const rivers=grounds.filter(g=>g.kind==='stream'||g.kind==='spring').map(q=>[close(channel(q.points,q.width!))])
 return polygon.union(lakes[0],...lakes.slice(1),...rivers)
})()
// Only the connected stream reaches Yeongjegyo. Preserve the levels of the
// two big ponds, their islands, smaller reservoirs and the separate spring.
const outflow=findGround('stream').find(q=>q.name==='금천')!.points.at(-1)!
export const geumcheon=shore.find(q=>q[0].some(([x,z])=>Math.hypot(x-outflow[0],z-outflow[1])<4))!
export const streamLevel=(z:number)=>mix(waterHeight,-1.818,smoothstep(-338,-198,z))
function triangles(outer:V2[],holes:V2[][]){
 const vector=([x,z]:V2)=>new THREE.Vector2(x,z)
 return THREE.ShapeUtils.triangulateShape(outer.map(vector),holes.map(h=>h.map(vector)))
}
export function surface(g:Brush,p:Polygon,height:number|((z:number)=>number),col:number,tex:Tex,size:number){
 const [rim,...holes]=p.map(q=>clean(q.slice(0,-1)))
 if(rim.length<3)return
 const vertices=rim.concat(...holes)
 const start=g.count
 for(const [x,z] of vertices)g.vertex([x,typeof height==='number'?height:height(z),z],[0,1,0],col,tex,x/size,-z/size)
 for(const [a,b,c] of triangles(rim,holes))g.face(start+a,start+c,start+b)
}
// Short granite kerbs mark the three walking strips. Leave the joints
// visible along this continuous raised sill without adding to walk height.
function kerb(g:Brush,rim:V2[],top:number){
 const {x,z,w,d,t,b}=bounds(rim)
 const n=max(1,Math.round(d/1.124))
 g.box(x,top*.5,z,w,top,d,0xb6a68f,Tex.Granite,1,d*.61)
 let a=t
 for(let j=1;j<=n;j++){
    const c=j===n?b:mix(t,b,j/n)+.116*sin(7.51*j+x+z)
    const tinting=.951+.063*cos(x*17.1+z*21.5+j*2.386)
    g.floor(x,top+.005,(a+c)*.5,w,c-a-.013,tint(0xd9c9af,tinting),Tex.Granite,.19,.717)
    a=c
 }
}
function* ground(g:Brush,exterior:boolean){
 const enclosure=close(ring)
 const gate=close([[-24,-2],[24,-2],[19.4,86.5],[-19.4,86.5]])
 const court=polygon.union([enclosure],[gate])
 // Separate cells prevent depth interpolation over kilometre-long triangles.
 for(let j=0;j<13;j++)for(let i=0;i<9;i++){
   if(!i)yield
   const rect=[close(corners((i-4)*81,(j-10)*80-46,81,80))]
   const patch=polygon.difference(rect,shore)
   if(!exterior){
      for(const q of polygon.intersection(patch,court))surface(g,q,0,0xf0e5cf,Tex.Earth,4.183)
   }else{
      for(const q of polygon.difference(patch,court))surface(g,q,0,0xf0e5cf,Tex.Meadow,4.183)
   }
 }
 if(exterior){
 const w=729/2,t=-886,b=154
 g.floor(0,-.032,t-810,w*10,1620,0xf0e5cf,Tex.Meadow,871,387)
 g.floor(0,-.032,b+840,w*10,1680,0xf0e5cf,Tex.Meadow,871,402)
 for(const s of [-1,1])g.floor(s*(w+730),-.034,(b+t)*.5,1460,b-t,0xf0e5cf,Tex.Meadow,349,249)
 return
 }
 for(const a of grounds){
    const {x,z,w,d}=bounds(a.points)
    if(a.kind==='court'||a.kind==='paving')g.floor(x,.015,z,w,d,0xd7cfbc,a.kind==='court'?Tex.Flags:Tex.Paving,w/(a.kind==='court'?6.08:3.96),d/(a.kind==='court'?6.78:4.42))
    if(a.kind==='avenue'){
       const k=w>d,mid=w*(a.midRatio??.32)
       const q=polygon.difference([close(a.points)],shore)
       for(const f of q)surface(g,f,.052,0xddd7c9,Tex.Avenue,3.74)
       if(k)continue
       for(const side of [-1,1])for(const f of q){
          // A slightly higher eodo in the middle of the three stone tracks.
          const inner=polygon.intersection(f,[close(corners(x,z,mid,d))])
          if(side===1)for(const t of inner)surface(g,t,.104,0xe6decb,Tex.Avenue,3.08)
          const edge=polygon.intersection(f,[close(corners(x+side*mid*.5,z,.175,d))])
          for(const t of edge)kerb(g,t[0],.116)
          const outline=polygon.intersection(f,[close(corners(x+side*(w*.5-.05),z,.164,d))])
          for(const t of outline)kerb(g,t[0],.061)
       }
    }
 }
}
function retaining(g:Brush,rim:V2[],top:number,bottom:number,col:number,dressed=false){
 for(let j=0;j<rim.length;j++){
    const a=rim[j],b=rim[(j+1)%rim.length],w=len(a,b)
    if(w<.01)continue
    const [x,z]=a,[u,v]=b
    g.quad([x,bottom,z],[u,bottom,v],[u,top,v],[x,top,z],col,Tex.Blocks,w/2.64,(top-bottom)/1.546,.57,1)
    const cx=(x+u)*.5,cz=(z+v)*.5,y=top-.079
    g.pin(cx,y,cz,w+.044,.163,dressed?.527:.344,dressed?0xd9d0be:0xbfb29a,Tex.Blocks,w/3.31,.312,Math.atan2(z-v,u-x))
 }
}
function banks(g:Brush){
 for(const q of shore)for(const p of q)retaining(g,p,.091,q===geumcheon?-2.025:waterHeight-.177,0xc6b499)
 for(const q of isles){
    const island=close(q.circle?corners(q.x,q.z,q.w,q.d,Math.min(q.w,q.d)*.494,12):corners(q.x,q.z,q.w,q.d))
    const y=q.circle?.24:.18
    surface(g,[island],y,q.stone?0xb0bf77:0x96ac60,Tex.Moss,3.66)
    if(q!==hyangwonIsland)retaining(g,island,y+.03,waterHeight-.18,0xe1d2b4,true)
    if(q.circle&&q.w>11.74){
      g.floor(q.x,y+.018,q.z,11.74,11.15,0xccc1a4,Tex.Paving,3,3)
    }
 }
}
type Court='광화문'|'근정전'|'영제교'|'기타'
function spring(g:Brush,x:number,z:number){
 g.set(x,0,z)
 g.box(0,.202,.039,2.355,.405,1.656,0xc5b69e,Tex.Blocks,1.12,.62)
 g.box(0,.536,-.208,2.226,.268,1.14,p.stone,Tex.Granite)
 const {tex,u,v,u0,v0}=plaque('洌上眞源')!
 for(const s of [-1,1]){
   g.box(.316*s,.798,-.17,.626,.267,.868,0xc6b89e,Tex.Granite)
   g.quad([0,.928,.315],[.673*s,.928,.315],[.673*s,1.002,.315],[0,1.099,.315],p.slab,Tex.Granite)
   g.quad([.673*s,1.002,.315],[.673*s,1.002,-.69],[0,1.099,-.69],[0,1.099,.315],p.stone,Tex.Granite)
   g.box(.664*s,.966,-.197,.026,.077,.996,p.slab,Tex.Granite)
   g.box(.321*s,.951,-.639,.64,.059,.108,p.slab,Tex.Granite)
   g.box(.396*s,.162,.886,.517,.292,.1,p.slab,Tex.Granite)
   g.box(s*.461,-.097,1.419,.362,.386,1.211,p.granite,Tex.Granite)
 }
 g.quad([-.612,.679,.269],[.612,.679,.269],[.612,.919,.269],[-.612,.919,.269],0xffffff,tex,u,v,1,1,u0,v0)
 g.box(0,.116,.872,.244,.232,.042,0x212b28)
 g.ball(0,.231,.87,.241,.154,.063,0x272d2c)
 g.floor(0,.044,1.172,.248,.587,0x698581,Tex.Moss)
 g.lathe(0,0,1.512,[[.419,-.396],[.419,.074],[.311,.096],[.311,-.034],[.03,-.034]],24,0x9e9981,Tex.Granite)
 g.lathe(0,0,1.512,[[.306,.016],[.001,.016]],24,0x597975,Tex.Moss)
}
function platformsAndWays(g:Brush,where:Court,lod:1|2){
  for(const s of platforms){
   const here=s.kind==='woldae'?'광화문':s.kind==='terrace'?'근정전':'기타'
   if(here!==where||s.kind==='libraryCourt')continue
   const {l,r,x,z,y,w,d,t,b,base}=s
   g.set()
   if(s.kind==='garden'){
     const stages=gardenLevels(t,b)
     for(let j=1;j<stages.length;j++){
       const end=stages[j-1],start=stages[j],z=(start+end)*.5
       const h=plantedStep(z,t,b)
       g.box(x,h/2,z,w,h,end-start,0xc2b294,Tex.Blocks,w/3.722,h/1.27,.77,1,3)
       g.floor(x,h,z,w,end-start,0x93a661,Tex.Moss,w/2.46,(end-start)/3.12)
       g.box(x,h-.042,end,w,.095,.188,p.slab,Tex.Granite,w/1.6)
       for(const a of s.ramps)if(a.z===end){
          g.floor(a.x,h+.007,z,a.w*.82,end-start,0xcaad84,Tex.Earth,.54,1.2)
       }
     }
     for(const a of s.ramps)stair(g,a,lod)
     for(const q of gardenStones){
        const {x,y,z,h,w,d}=q
        g.set(x,y,z)
        const basin=q.kind==='basin',rise=basin?h:.516
        g.pin(0,.087,0,w,.164,d,p.slab,Tex.Granite)
        g.pin(0,.061+rise*.46,0,w-.156,rise-.219,d-.161,0xc6b8a2,Tex.Granite)
        g.pin(0,rise-.088,0,w,.182,d,p.stone,Tex.Granite)
        g.floor(0,rise+.006,0,w-.211,d-.214,basin?0x5f766b:0x60523b,Tex.Moss)
        for(const s of [-1,1]){
          g.pin(0,rise+.027,s*(d-.105)*.5,w,.054,.105,p.slab,Tex.Granite)
          g.pin(s*(w-.104)*.5,rise+.025,0,.104,.05,d-.21,p.slab,Tex.Granite)
        }
        if(!basin)for(let k=0;k<7;k++){
          const a=k*5.147+x*41.532
          g.ball(.163*cos(a),rise+.083*k,.072*sin(a),.42+.25*sin(a*2),.45+.22*cos(a),.37+.16*sin(a+1),tint(0x756c62,1+sin(a)*.14),Tex.Granite)
        }
     }
     continue
   }
   g.box(x,(y+base)*.5,z,w,y-base,d,0xd8ccb3,Tex.Blocks,w/3.194,(y-base)/1.79,.782,1,3)
   const edge=s.kind==='terrace'?0:.212
   g.pin(x,y-.087,z,w+edge,.167,d+edge,0xefe4cf,Tex.Granite,w/3,1)
   g.floor(x,y,z,w,d,s.kind==='woldae'?0xf6dfbf:0xd9d1bf,s.kind==='woldae'?Tex.Earth:s.kind==='terrace'?Tex.Flags:Tex.Paving,w/3.67,d/4.14)
   if(s.kind==='woldae'){
     g.floor(x,y+.038,z,5.26,d,0xede2d0,Tex.Avenue,1.54,d/3.46)
     for(const a of [-1,1]){
        g.pin(x+a*2.713,y+.088,z,.177,.176,d,p.stone,Tex.Blocks,.073,.35)
        g.pin(x+a*(w*.5-.32),y-.063,z,.641,.166,d,0xcabeab,Tex.Granite)
        g.box(x+a*(w*.5-.082),y*.5,z,.217,y,d,0xded3c3,Tex.Blocks,.041,.4,.796,1,3)
     }
   }
   if(s.kind==='terrace')for(const a of [-1,1]){
     g.pin(x,y-.151,z+a*d/2,w+.294,.094,.267,p.slab,Tex.Granite,w/3)
     g.pin(x+a*w/2,y-.151,z,.267,.094,d+.32,p.slab,Tex.Granite)
     g.pin(x,base+.107,z+a*d/2,w+.59,.216,.558,0xb7ad99,Tex.Granite,w/3)
     g.pin(x+a*w/2,base+.107,z,.558,.216,d+.59,0xb7ad99,Tex.Granite)
   }
   for(const r of s.ramps)if(r.kind!=='drive')stair(g,r,lod)
  }
  g.set()
  for(const r of rails){
    if(where==='광화문'&&r.z>0)gateRail(g,r,lod)
    if(where==='근정전'&&r.z<0)terraceRail(g,r,lod)
  }
  if(where!=='기타')return
  const d0=known('광화문').depth/2
  const q=known('광화문').width/2
  g.quad([-q,approach(d0),d0],[q,approach(d0),d0],[q,approach(-d0),-d0],[-q,approach(-d0),-d0],p.stone,Tex.Paving,6,2.5)
 }
function* guardiansAndMinisters(g:Brush,where:Court,lod:1|2){
  if(where==='근정전'){
     courtTablets(g)
     courtVessels(g,lod)
  }
  if(where==='영제교')yield* stoneGuardians(g,lod)
}
class Site extends THREE.Group{
  zones:{x?:number;z:number;detail:THREE.Group;far:THREE.Group;range?:number}[]=[]
  update(x:number,z:number,overview:boolean){
    for(const area of this.zones){
      const d=Math.hypot(x-(area.x??0),z-area.z)
      area.detail.visible=!overview&&d<(area.range??118)
      area.far.visible=!area.detail.visible&&(overview||d<345)
    }
  }
}
export const makeSite=(light:Daylight)=>finish(siteSections(light))
export function* siteSections(light:Daylight){
 const root=new Site()
 root.name='월대와 뜰'
 function place(g:Brush,name:string,shadow:boolean){
   const chunk=g.finish(light.material,name)
   if(shadow)casts(chunk)
   root.add(chunk)
   return chunk
 }
 function add(f:(g:Brush)=>void,name:string,shadow=true){
   const g=new Brush()
   f(g)
   return place(g,name,shadow)
 }
 // The brush survives each yield, so batches, vertex order and shadow
 // receivers are exactly the same as in the synchronous scene.
 function* staged(f:(g:Brush)=>Generator<void,void>,fraction:number,name:string,shadow=true){
    const g=new Brush()
    for(const _ of f(g))yield fraction
    return place(g,name,shadow)
 }
 yield* staged(g=>ground(g,false),.04,'박석·어도·흙마당',false)
 yield .08
 const outside=yield* staged(g=>ground(g,true),.1,'성 바깥',false)
 for(const t of distantGroves(outside,light))yield .12+.04*t
 yield .16
 add(banks,'호안·섬')
 yield .22
 root.zones.push({x:hyangwonIsland.x,z:hyangwonIsland.z,range:66,
   detail:add(g=>lotusGarden(g,waterHeight,true),'향원지 연꽃과 호안'),
   far:add(g=>lotusGarden(g,waterHeight,false),'향원지 연꽃과 호안 원경',false)})
 yield .28
 root.zones.push({x:banquetIsland.x,z:banquetIsland.z,range:63,
   detail:add(g=>lakeside(g,2),'경회루 섬 난간과 돌계단'),
   far:add(g=>lakeside(g,1),'경회루 섬 난간 원경')})
 // Share one carving between the east and west pedestals. Culling
 // the two independently matters when looking along the central avenue.
 yield .33
 const west=yield* staged(g=>carveGuardian(g,true),.36,'해태상과 석좌')
 const farWest=yield* staged(g=>carveGuardian(g,false),.41,'해태상과 석좌 원경')
 yield .43
 for(const [x,z,angle] of guardians){
    const place=(west:THREE.Group)=>{
       const statue=x<0?west:west.clone()
       if(x>0)root.add(statue)
       statue.position.set(x,0,z)
       statue.rotation.y=angle
       statue.scale.x=-Math.sign(x)
       return statue
    }
    root.zones.push({x,z,range:29,detail:place(west),far:place(farWest)})
 }
 for(const a of platforms)for(const r of a.ramps)if(r.kind==='drive'){
    root.zones.push({x:r.x,z:r.z+r.length,range:34,
       detail:add(g=>stair(g,r,2),'광화문 어도와 서수'),
       far:add(g=>stair(g,r,1),'광화문 어도와 서수 원경')})
 }
 yield .51
 add(g=>platformsAndWays(g,'기타',2),'기단과 월대')
 yield .62
 for(const court of stores)root.zones.push({x:court.x,z:court.z,range:32,
   detail:add(g=>jarTerraces(g,court,true),court.name),
   far:add(g=>jarTerraces(g,court,false),court.name+' 원경')})
 yield .7
 for(const [area,z] of [['광화문',29],['근정전',-264],['영제교',-150]] as const){
   const fraction=area==='광화문'?.71:area==='근정전'?.76:.81
   yield fraction
   const build=(k:1|2)=>staged(function*(g){
     platformsAndWays(g,area,k)
     yield* guardiansAndMinisters(g,area,k)
   },fraction,area+' 돌계단·석수·난간')
   const detail=yield* build(2)
   const far=yield* build(1)
   root.zones.push({z,detail,far,range:area==='근정전'?86:area==='영제교'?37:118})
 }
 // Small stone carvings occupy only a few pixels beyond the next
 // terrace. Cull and choose the detail separately for each facade.
 yield .85
 for(const [face,[x,z,range]] of [[0,-259,45],[0,-310,37],[-25,-282,34],[25,-282,34]].entries()){
    yield .85+face*.025
    const build=(k:1|2)=>add(g=>terraceFigures(g,k,face),'월대 석물 '+['남','북','서','동'][face])
    root.zones.push({x,z,range,detail:build(2),far:build(1)})
 }
 yield .96
 for(const q of wells){
    const {x,z,name}=q
    const build=(detail:boolean)=>add(g=>well(g,q,detail),name,detail)
    root.zones.push({x,z,range:28,detail:build(true),far:build(false)})
 }
 add(g=>{
   for(const q of grounds.filter(g=>g.kind==='spring'))spring(g,...q.points[0])
 },'열상진원')
 return root
}
