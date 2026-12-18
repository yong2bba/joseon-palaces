import {land} from './land'
import {buk} from './edition'
import {extent,grounds,bounds,buildings,clamp,inPoly,len,local,mix,random,ring,tau,type Building,type V2} from './plan'
import {gardenStones,isles,platforms,streams,towerStair,wells} from './sections'
import {stores} from './jars'
import {visits} from './stops'
import type {Estate} from './navigation'

export type Species='pine'|'elm'|'maple'|'ginkgo'|'willow'|'bamboo'|'flower'|'jujube'
export interface Tree {
  x:number;y:number;z:number;height:number;spread:number;kind:Species;seed:number;diameter:number
}
export interface Shrub {x:number;y:number;z:number;w:number;h:number;flower:boolean;seed:number}
export interface Planting {trees:Tree[];shrubs:Shrub[]}

const {abs,sin,cos,max,min,hypot,floor}=Math
const grove=['pine','pine','elm','elm','elm','maple','ginkgo'] as const
const garden=['pine','elm','maple','maple','ginkgo'] as const
const riverside=['pine','elm','elm','willow'] as const
const key=(x:number,z:number)=>floor(x/16)+floor(z/16)*100
const spatial=new Map<number,Building[]>()
for(const b of buildings){
  if(!buk&&b.structure==='foundation'&&b.open)continue
  const {l,t,r,b:s}=bounds(b.footprint)
  for(let i=floor((l-9)/16);i<=floor((r+9)/16);i++)for(let j=floor((t-9)/16);j<=floor((s+9)/16);j++){
    const k=i+j*100
    if(!spatial.has(k))spatial.set(k,[])
    spatial.get(k)!.push(b)
  }
}
const trails=grounds.filter(q=>q.kind==='path').flatMap(q=>q.points.slice(1).map(([x,z],i)=>{
   const [a,b]=q.points[i],u=x-a,v=z-b
   return {a,b,u,v,n:1/(u*u+v*v||1),w:(q.width??1)*.5+.53}
}))
function free(x:number,z:number,r:number){
  for(const {a,b,u,v,n,w} of trails){
    const t=clamp(((x-a)*u+(z-b)*v)*n)
    if((x-a-u*t)**2+(z-b-v*t)**2<w*w)return false
  }
  for(const b of spatial.get(key(x,z))||[]){
    const [u,v]=local(b,x,z)
    const gap=hypot(max(0,abs(u)-b.width*.5),max(0,abs(v)-b.depth*.5))
    const clear=b.structure==='wall'?1.37:b.structure==='bridge'?2.25:b.structure==='gate'?4.5:
       b.structure==='chimney'?.72:r+(b.tier==='A'?3.12:b.structure==='corridor'?1.1:1.84)
    if(gap<clear)return false
  }
  for(const v of visits){
    const u=x-v.x,t=z-v.z,a=sin(v.yaw),b=cos(v.yaw)
    const off=abs(u*b+t*a),along=u*a-t*b
    if(along>-6&&along<36&&off<1.17+r*.54+.082*max(0,along))return false
  }
  return true
}

// This is a planting interpretation of the oblique illustration. The axes of
// ceremonies and gate approaches stay clear. The model does not claim an
// inventory of individual historic trees.
export function plant(estate:Estate):Planting{
 const rand=random(1894),rng=(a:number,b:number)=>mix(a,b,rand())
 const choose=<T>(a:readonly T[])=>a[floor(rand()*a.length)]
 const trees:Tree[]=[],shrubs:Shrub[]=[]
 const groves=new Map<number,Tree[]>()
 function tree(x:number,z:number,height:number,kind:Species,soft=false){
   const spread=height*rng(.69,.958)*(kind==='ginkgo'?.68:kind==='bamboo'?.43:kind==='willow'?1.2:1)
   const y=estate.walkY(x,z,.49)
   if(!Number.isFinite(y)||y-land(x,z)>.02&&!soft||!free(x,z,spread*.41))return
   for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)for(const a of groves.get(key(x,z)+i+100*j)||[]){
     if((x-a.x)**2+(z-a.z)**2<((a.spread+spread)*.34+1.62)**2)return
   }
   const diameter=clamp(height*rng(.032,.065),.14,.608)
   const t={x,y,z,height,kind,spread,diameter,seed:floor(rand()*1e7)}
   trees.push(t)
   const k=key(x,z)
   if(!groves.has(k))groves.set(k,[])
   groves.get(k)!.push(t)
 }
 function scatter(l:number,t:number,r:number,b:number,n:number,types:readonly Species[]=grove,low=6.15,high=12.8){
   for(let i=0;i<n;i++)tree(rng(l,r),rng(t,b),rng(low,high),choose(types))
 }
 function row(a:V2,b:V2,n:number,types:readonly Species[]=grove,toss=1.47){
   for(let i=0;i<n;i++){
      const k=(i+rand())/n
      tree(mix(a[0],b[0],k)+rng(-toss,toss),mix(a[1],b[1],k)+rng(-toss,toss),rng(6.8,12.47),choose(types))
   }
 }
 if(!buk){
   const species=(s?:string):Species=>s==='garden'?choose(garden):
      s==='elm'||s==='willow'||s==='ginkgo'||s==='flower'||s==='bamboo'||s==='maple'||s==='jujube'?s:'pine'
   for(const area of grounds){
     const {l,t,r,b}=bounds(area.points)
     if(area.kind==='trees'&&area.style!=='thicket'){
       const types=area.style==='bank'?riverside:area.style==='garden'?garden:
           area.style==='pine'||area.style==='maple'||area.style==='bamboo'?[species(area.style)]:grove
       for(let i=0;i<(area.count??0);i++){
         const x=rng(l,r),z=rng(t,b)
         if(inPoly(x,z,area.points))tree(x,z,rng(5.67,area.height??13.78),choose(types))
       }
     }
     if(area.kind==='tree'){
       if(area.level===undefined)tree(l,t,area.height??8.4,species(area.style),true)
       else trees.push({x:l,z:t,y:area.level,height:area.height!,kind:species(area.style),spread:area.height!*.697,diameter:.171,seed:37})
     }
   }
   // Most of the rear garden is wooded hillside. A first scatter over
   // a narrow, irregular grove loses many samples to its bounding box.
   // Infill the larger stands after the individually placed specimens.
   // Keep the same clear walking paths and lines of sight to the eaves.
   for(const area of grounds){
     if(area.kind!=='trees'||!area.count||area.count<24||!area.height||area.height<9.4||
        !['pine','forest','grove'].includes(area.style??''))continue
     const {l,t,r,b}=bounds(area.points)
     for(let i=0;i<area.count*1.61;i++){
       const x=rng(l,r),z=rng(t,b)
       if(inPoly(x,z,area.points))tree(x,z,rng(area.height*.64,area.height),area.style==='pine'?'pine':choose(grove))
     }
   }
   // Underplant the stream banks last, only where there is room
   // between the taller trees and the walking trails.
   for(const area of grounds)if(area.kind==='trees'&&area.style==='thicket'){
     const {l,t,r,b}=bounds(area.points)
     for(let i=0;i<(area.count??0);i++){
       const x=rng(l,r),z=rng(t,b)
       if(inPoly(x,z,area.points))tree(x,z,rng(5.34,area.height??11),choose(grove))
     }
   }
   for(const t of trees){
     estate.obstacle(t.x,t.z,t.diameter,t.y+t.height*.42,'나무')
     if(rand()<.29)shrub(t.x+.7,t.z-.8,rng(1.1,2.34),rng(.4,1.21),rand()>.77)
   }
   return {trees,shrubs}
 }
 // Pines on the small island near Imsukmun and on the two larger pond groups.
 tree(-149,-431.4,8.76,'pine',true);tree(-145.26,-425.02,7.65,'pine',true)
 tree(-148.61,-411.31,9.63,'pine',true);tree(-146.5,-405.23,5.73,'maple',true)
 tree(-9.02,-718.49,7.73,'pine',true);tree(8.945,-716.2,6.44,'maple',true)
 tree(-9.89,-709.137,4.27,'maple',true)
 for(const [x,z,h,k] of [[-39,-664.4,10.3,'willow'],[31,-668.7,8.28,'pine'],[-22,-666.2,9.3,'willow'],[22,-665.2,8.95,'maple'],
   [-47.2,-693.83,12,'willow'],[-46.7,-723,9.12,'pine'],[37.6,-701,11,'elm'],[37.22,-734.2,9.6,'willow'],
   [-13,-754.38,8.623,'elm'],[26,-754.41,7.819,'willow'],[-183.76,-359.5,10.36,'willow'],[-188.7,-409.13,11.87,'willow'],
   [-188.84,-435.16,10.113,'pine'],[-128,-481.7,9.56,'willow'],[-179,-481.2,11.47,'elm'],[-69.54,-481.48,8.7,'pine'],
   [-99,-363.06,10.55,'willow'],[-160.29,-361.1,9.61,'elm'],[-116.72,-46.17,7.82,'willow'],[-77.51,-49.26,9.84,'willow']] as const)tree(x,z,h,k)
 row([-190,-471],[-189,-371],12,riverside,1.08)
 row([-182,-482],[-83,-482],12,riverside,.62)
 row([-47,-748],[-48,-670],10,riverside)
 row([38.8,-749],[38.8,-679],10,riverside,1.31)
 row([-41,-755.6],[33,-755.6],8,riverside)
 row([-116,-9.2],[-117,-46.2],4,riverside)
 // Square clusters flank the stream in the illustration.
 for(const s of [-1,1]){
   for(const dz of [-139.4,-128.76]){
     tree(26.83*s,dz,rng(5.91,8.51),'pine')
     tree(36.22*s,dz+.28,rng(5.39,8.74),choose(['elm','maple','pine']))
   }
   row([s*20,-10],[s*49,-12],4)
   scatter(s*27,-106,s*51,-92,4)
 }
 // Palace wall and the water channels. The ring closes at the south gate.
 let slip=0
 for(let i=1;i<ring.length;i++){
   const a=ring[i-1],b=ring[i],d=len(a,b),u=(b[0]-a[0])/d,v=(b[1]-a[1])/d
   while(slip<d){
      const margin=rng(4.05,9.31)
      const x=a[0]+slip*u-v*margin,z=a[1]+slip*v+u*margin
      if(!(abs(x)<16&&z>-15||z<-830&&abs(x+133)<13||z<-207&&z>-277&&x>178))
        tree(x,z,rng(7.33,14.4),choose(grove))
      slip+=rng(6.35,15.9)
   }
   slip-=d
 }
 for(const s of streams){
   if(s.length<1.8)continue
   for(let i=rng(0,14);i<s.length;i+=rng(9.8,27.62)){
     const a=i-s.length*.5,b=(s.width*.5+rng(1.62,4.65))*(rand()>.44?1:-1)
     const x=s.x+sin(s.angle)*a+cos(s.angle)*b,z=s.z+cos(s.angle)*a-sin(s.angle)*b
     if(z<-110&&z>-200&&abs(x)<52)continue
     tree(x,z,rng(6.51,12.56),choose(riverside))
   }
 }
 // Open north-east woodland, narrower gardens and work yards.
 scatter(142,-839,267,-711,452,grove,7.6,15.34)
 scatter(46,-837,121,-724,181,grove,7.11,13.71)
 scatter(-283,-846,-170,-808,56)
 scatter(-296,-693,-267,-568,28)
 scatter(-213,-686,-85,-629,101)
 scatter(-217,-620,-201,-538,27)
 scatter(-199,-508,-90,-483,17)
 scatter(-233,-492,-211,-271,44)
 scatter(-247,-275,-211,-174,27)
 scatter(-213,-133,-94,-113,20)
 scatter(-115,-96,-61,-64,12)
 scatter(-121,-60,-64,-9,16)
 scatter(-182,-86,-134,-11,6)
 scatter(62,-102,192,-14,24)
 scatter(64,-175,137,-124,12)
 scatter(150,-213,195,-71,12)
 scatter(157,-319,190,-252,12)
 scatter(-184,-835,-134,-716,44)
 scatter(-110,-813,-58,-754,17)
 scatter(-90,-738,-66,-636,23)
 scatter(-48,-674,37,-652,27,garden,4.6,10.3)
 scatter(46,-687,81,-613,35,garden)
 scatter(-23,-550,40,-495,12,garden)
 scatter(58,-622,224,-337,134,garden,4.46,8.03)
 scatter(-170,-355,-62,-189,39,garden,4.86,8.94)
 // Amisan is terraced. Small flowering shrubs occupy the bed edges.
 const amisan=platforms.find(q=>q.kind==='garden')!
 // Survey 90/208. Lower azaleas and one broad pine in front,
 // taller elms and pines on the slope behind the four chimneys.
 for(const [x,z,h,kind] of [[-34,-483,6.33,'pine'],[-31.26,-474.76,7,'elm'],[-31,-487,5.2,'pine'],
    [-19,-487,9.32,'elm'],[-12.1,-487,8.73,'elm'],[3,-485,8.06,'pine'],[-23,-478,7.2,'elm'],
    [-36,-477,4.22,'maple'],[-14.12,-476.9,7.3,'pine'],[-7.34,-482.2,10.93,'elm'],
    [-3.159,-487.2,14,'elm'],[-4.05,-476.3,6.864,'elm'],[6.831,-481,7.28,'pine'],
    [-20.4,-464.186,7,'pine']] as const)tree(x,z,h,kind,true)
 function shrub(x:number,z:number,w:number,h:number,flower=false,wet=false){
    const y=estate.walkY(x,z,.16)
    if(!Number.isFinite(y)||!wet&&y-land(x,z)>.04)return
    for(const a of spatial.get(key(x,z))||[]){
      const [u,v]=local(a,x,z)
      if(abs(u)<a.width*.5+.61&&abs(v)<a.depth*.5+.61)return
    }
    shrubs.push({x,z,y,w,h,flower,seed:floor(rand()*1e7)})
 }
 const chimneys=buildings.filter(b=>b.name==='아미산굴뚝')
 for(const y of [1.03,3.66,5.54,7.54,9.231,10.664,12.84,14.22,16.18,19.1,23.573,25.38])for(let x=amisan.l+1.04;x<amisan.r-1;x+=rng(.95,1.86)){
   const z=amisan.b-y-rand()*.75
   if(estate.floorAt(x,z)<.72||amisan.ramps.some(p=>abs(p.x-x)<1.57)||
      gardenStones.some(q=>abs(q.x-x)<q.w*.5+.86&&abs(q.z-z)<q.d*.5+.814))continue
   const d=Math.min(...chimneys.map(b=>hypot(x-b.center[0],z-b.center[1])))
   if(d<2.548)continue
   const low=y<13||d<4.8
   if(rand()<.897)shrub(x,z,rng(1.206,2.054),low?rng(.311,.579):rng(.55,1.236),rand()<(low?.138:.175),true)
 }
 for(const q of isles.filter(a=>!a.stone&&a.w>4))for(let j=0;j<29;j++){
   const a=tau*j/29,v=rand()*.21+.65
   shrub(q.x+cos(a)*q.w*.5*v,q.z+sin(a)*q.d*.5*v,rng(.92,2.34),rng(.42,1.13),rand()>.74,true)
 }
 for(const t of trees){
   if(rand()>.29)continue
   const count=1+rand()*3
   for(let j=0;j<count;j++){
     const a=rand()*tau,r=rng(.4,2.12)
     shrub(t.x+cos(a)*r,t.z+sin(a)*r,rng(.85,2.06),rng(.43,1.27),rand()>.87)
   }
 }
 // In the oblique illustration the rectangular groves stop short of
 // the three-lane path. Leave a clear view between the stone animals.
 for(const s of [-1,1]){
    for(const i of [0,1,2,3,4]){
      const x=s*(15.84+5.267*i)
      for(const t of [-1,1]){
        const z=-150.241+s*.118+t*6.627
        if(i===0||i===1||i>2)tree(x,z,rng(3.236,5.143),i%2?'elm':'maple')
        for(let k=0;k<4;k++)shrub(x+s*(k*1.184-.786),z+rng(-.671,.766),rng(1.33,2.27),rng(.36,.861),rand()>.936)
      }
      if(i<2)tree(x,-137.863,rng(5.834,7.234),i?'pine':'elm')
    }
 }
 // Keep trunks out of the spring enclosure, including its low stone spout.
 const spring=streams.find(s=>s.g.kind==='spring')!.g.points[0]
 for(const row of [trees,shrubs])for(let i=row.length-1;i>=0;i--){
   const {x,z}=row[i]
   if(hypot(x-spring[0],z-spring[1])<4.73)row.splice(i,1)
   // Keep the court in front of Cheongyeonru clear, as in the oblique view.
   else if(x>95&&x<106.53&&z< -472&&z> -486.5)row.splice(i,1)
 }
 // Keep the paved forecourts and working lanes in front of jar
 // terraces clear. Apply after planting to leave other groves alone.
 const clear=({x,z}:{x:number;z:number})=>!wells.some(q=>hypot(q.x-x,q.z-z)<q.width*.5+1.7)&&!stores.some(s=>{
   const west=s.place.id==='서장고'
   return x>s.x-s.w*.5-2&&x<s.x+s.w*.5+(west?11.52:3.4)&&z>s.z-s.d*.5-2.71&&z<s.z+s.d*.5+(west?2.856:9.784)
 })
 for(const q of isles)if(q.w<4)tree(q.x,q.z,5.85,'pine',true)
 // Keep the approach beside each watchtower free of trunks and
 // low limbs. The flight is outside the tower's own footprint.
 const towerEnds=buildings.filter(b=>b.form==='corner').map(b=>towerStair(b).ramp)
 const retained=trees.filter(t=>clear(t)&&!towerEnds.some(r=>{
    const x=t.x-r.x,z=t.z-r.z,u=x*cos(r.angle)-z*sin(r.angle),v=x*sin(r.angle)+z*cos(r.angle)
    return abs(u)<r.w/2+2.417&&v>=-2&&v<=r.length+3.346
 }))
 for(const t of retained)estate.obstacle(t.x,t.z,t.diameter,t.y+t.height*.42,'나무')
 // Preserve both shoulders of the paved island approach.
 const crossing=buildings.find(b=>b.name==='취향교')!
 return {trees:retained,shrubs:shrubs.filter(t=>clear(t)&&
    (t.z<crossing.center[1]||t.z>crossing.center[1]+crossing.depth*.5+9||
       abs(t.x-crossing.center[0])>1.25+t.w*.625))}
}

// Beyond the walking boundary only. Low silhouettes hide the edge of the
// ground plane. No paths, palace structures or buildings are placed here.
export function backdropTrees(){
   const blocks:Tree[][]=[]
   const rand=random(1735)
   const kinds=['elm','pine','pine','maple','ginkgo','elm','pine','elm'] as const
   for(let side=0;side<4;side++){
      for(let stretch=-1;stretch<2;stretch++){
         const group:Tree[]=[]
         for(let i=0;i<19;i++){
            const along=(stretch+rand()-.5)*359
            const dist=rand()**1.2*149
            const px=buk?(side<2?along:side===2?-357-dist:318+dist):side<2?extent.x+along:side===2?extent.l-67-dist:extent.r+67+dist
            const pz=buk?(side<2?side===0?157+dist:-927-dist:along-416):side<2?side===0?extent.b+67+dist:extent.t-67-dist:extent.z+along
            if(buk&&((side===0&&abs(px)<46)||(side===2&&abs(pz+253)<24)||(side===3&&abs(pz+238)<24)))continue
            for(let j=0;j<8;j++){
               const h=6+rand()*13
               const x=px+(rand()-.5)*53,z=pz+(rand()-.5)*42
               group.push({x,z,y:-.17,height:h,spread:h*(.56+rand()*.48),
                  kind:kinds[floor(rand()*kinds.length)],seed:floor(rand()*1e7),diameter:h*(.031+rand()*.021)})
            }
         }
         blocks.push(group)
      }
   }
   return blocks
}
