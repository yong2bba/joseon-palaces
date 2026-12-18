import {buk} from './edition'
import {gradeAt,roofLift} from './land'
import {at,bounds,buildings,clamp,local,smoothstep,findGround,grounds,known,rad,span,type Building,type V2,type CarvedStair} from './plan'

// Shared sections. Rendering and collision must agree at the threshold and top landing.
export function arches(b:Building):[number,number,number][]{
  if(b.id==='연휘문')return [[0,1.08,2.45]]
  if(b.form==='moon'||b.form==='postern'){
    if(b.form==='postern')return [[0,2.236,b.id==='계무문'?2.683:2.827]]
    return [[0,Math.min(2.052,b.width-.716),2.364]]
  }
  return b.name==='광화문'? [[-8.06,3.5,4.96],[0,5,5.425],[8.06,3.5,4.96]]:[[0,4.65,5.115]]
}
// The vault is confined to the front and back rings of masonry.
// The painted board spans the chamber between those rings.
export const vaultInset=(d:number)=>Math.min(d*.166,1.571)
export const vaultBoard=(height:number)=>height+.196
export const shutGate=(b:Building)=>b.name==='신무문'||b.form==='postern'
// The measured clear height of Wonjimun is 1.809 m. The crown of
// a standing man's gat reaches 1.822 m. Start bending before either
// edge of the hat gets under the lintel, in either direction.
const lowDoors=buildings.filter(b=>b.form==='wicket'&&b.columnHeight<1.872)
export function lintelDip(x:number,z:number){
   for(const b of lowDoors){
      if(Math.abs(b.center[0]-x)>3||Math.abs(b.center[1]-z)>3)continue
      const [u,v]=local(b,x,z)
      if(Math.abs(u)<b.width/2)return (1.89-b.columnHeight)*(1-smoothstep(.49,1.38,Math.abs(v)))
   }
   return 0
}
export const doorPlane=(b:Building)=>b.form==='postern'?.469:b.depth*.145
export function columnD(b:Building,h=b.columnHeight+roofLift(b)){
  return b.survey?.postWidth??clamp(.077*h+(b.bracket==='dapo'?.229:b.rank===3?.148:b.rank===2?.10:.068),.187,.668)
}
export function porch(b:Building){
  if(b.survey?.porch)return b.survey.porch
  if(b.structure==='corridor'||b.form==='inset')return [.23,.29]
  if(b.structure==='gate')return [.12,.33]
  if(b.form==='loft'||b.form==='wing')return [.24,.24]
  if(b.form==='geon')return [.82,1.28]
  if(b.tier==='A')return [1.1,1.51]
  return b.tier==='B'?[.61,.78]:[.34,.36]
}
// In the court survey the platform field is a stone sill. In the scroll
// transcriptions of a nu it is the projected level of the wooden floor.
export const raisedDeck=(b:Building)=>!buk&&(b.form==='loft'||b.form==='straw'||b.form==='veranda'&&b.structure==='pavilion')
export const undercroft=(b:Building)=>raisedDeck(b)&&b.platform>=2.185&&!b.open
export const deckThickness=(b:Building)=>Math.min(.257,b.platform*.489)
export function railingSpans(b:Building,i:number){
   const style=b.survey?.railing
   if(!style||style==='three'&&!i)return []
   const {bw,bd}=facade(b)
   const w=i%2?bd:bw,z=(i%2?bw:bd)*.5-.08
   const half=w*.5-.082,gap=.562
   const make=(u:number,span:number)=>({u,z,span})
   if((style==='front'&&i===0)||(style==='rear'&&i===2)){
      return [-1,1].map(s=>make(s*(half+gap)*.5,half-gap))
   }
   return [make(0,2*half)]
}
// Walkable double-ring hexagon. Span u runs along one face. A cluster
// of three small posts straddles each outer vertex, one at each inner
// vertex. The three sides above water have an additional openwork rail.
export function hexParlor(b:Building){
 const R=b.width*.5,r=b.survey!.upper![0]*.5
 const radius=R+.09,shore=R+.53/Math.sqrt(.75),foot=.155
 const faces=Array.from({length:6},(_,i)=>{
    const angle=(1-i)*Math.PI/3
    const columns:[number,number,number][]=[[-r*.5,b.survey!.upper![1]*.5,.285]]
    for(const u of [-R*.5,-R*.5+.61,R*.5-.61])columns.push([u,b.depth*.5,.12])
    const rails:[number,number,number][]=[]
    if(i>=3)rails.push([0,b.depth*.5,R-.093])
    for(const side of [-1,1]){
       const gap=i===1?.582:0
       const w=r*.5-.13-gap
       rails.push([side*(gap+w*.5),b.survey!.upper![1]*.5,w])
    }
    return {angle,columns,rails}
 })
 return {R,r,shore,radius,foot,faces}
}
export const courtLoft=(b:Building)=>b.id==='융문루'||b.id==='융무루'
export function loftShaft(b:Building,x:number,z:number){
   return b.id==='융문루'?z>-b.depth/2+.05:x<b.width/2-.05
}
export const loftFloor=(b:Building)=>Math.min(2.43,b.height*.33)
// Match the doorway to the nearest full bay of the adjoining cloister.
// The two pavilion footprints are offset from its grid by up to half a metre.
export const loftEntries=(buk?['융문루','융무루']:[]).map(id=>{
   const b=known(id),[cx,cz]=b.center,dir=cx>0?-1:1
   const arcade=buildings.find(t=>t.form==='cloister'&&Math.abs(t.center[0]-cx)<8&&
      t.width>22&&Math.abs(t.center[1]-cz)<t.width/2)!
   const line=span(arcade.grid[0])
   const bays=line.slice(1).map((r,j)=>{
      const [x,z]=at(arcade,(r+line[j])*.5,-arcade.depth*.5)
      return {x,z,dir,width:r-line[j],angle:dir*Math.PI/2,id,arcade:arcade.id,base:arcade.platform}
   })
   return bays.sort((a,b)=>Math.abs(a.z-cz)-Math.abs(b.z-cz))[0]
})
export function isStoneGate(b:Building){return b.form==='arch'||b.form==='corner'}
export const firstTerrace=findGround('terrace').find(g=>g.level===1)?.height??0
export const highTerrace=findGround('terrace').find(g=>g.level===2)?.height??0
// Survey 209 uses the back porch as datum, about one metre above
// the garden court. The historic wall bends towards the north at 건순문.
const amisanGrade=2.745
const terraceOffsets=[0,6.65,9.975,13.508]
export function gardenSteps(t:number,b:number,left:number,right:number){
  const steps=[.824,1.791,amisanGrade,3.396]
  // The first two beds stop at the side wall by Hamhyeongmun.
  // The third continues west past Seonjangmun. Behind the north wing
  // of Geonsunhap the terrace returns, carrying the fourth chimney.
  const span=(l:number,r:number,ends:number[])=>ends.map((end,i)=>{
     return {end,start:ends[i+1]??t,x:(l+r)/2,w:r-l,h:steps[steps.length-ends.length+i]}
  })
  const ends=terraceOffsets.map(d=>b-d)
  return [...span(left,-26.505,ends.slice(2)),...span(-26.505,1.995,ends),
     ...span(1.995,right,[b-4.75,b-8.34,ends[2]-2.676,ends[3]-2.676])]
}
export function terraceBase(b:Building){
  if(b.name==='근정전')return highTerrace
  if(b.name==='경회루')return .18
  if(b.name==='향원정')return .24
  if(b.form==='library')return findGround('libraryCourt')[0].height!
  if(b.structure==='chimney'&&b.name==='아미산굴뚝')return amisanGrade
  return 0
}
export function facade(b:Building){
 const col=columnD(b)
 const [px,pz]=porch(b)
 const r=b.platform,t=terraceBase(b)
 const bw=b.width+px*2,bd=b.depth+pz*2
 const shallow=b.structure==='corridor'||b.form==='inset'
 const lift=roofLift(b)
 const hi=b.columnHeight+r+lift
 const eave=b.survey?.eave===undefined?Math.min(hi+(b.bracket==='dapo'?b.tier==='A'?2.04:1.38:b.rank>=2?1.05:shallow?.53:.49),b.height-.74):b.survey.eave+lift
 return {bw,bd,r,t,col,hi,eave,lift}
}
// The two outer bays of Gangnyeongjeon sit on long stone bases at
// the sides. Only the central platform rises to the front court level.
export function chamberFloor(b:Building){
 const {bw}=facade(b)
 if(b.form==='twinHall')return {width:b.width-2*b.grid[0][0]+.294,low:.149}
 if(b.form==='rearHall')return {width:b.width-2*b.grid[0][0]+.318,low:.243}
 if(b.id==='자경전')return {width:b.width-2*b.grid[0][0]+.336,low:.195}
 return b.id==='강녕전'?{width:b.width-2*b.grid[0][0]+.314,low:.214}:{width:bw,low:0}
}
export type Ramp={
  x:number;z:number;angle:number;w:number;length:number;bottom:number;top:number
  stone?:CarvedStair
  ending?:'guardian'|'taegeuk'|'plain'
  n:number;kind:'sill'|'plain'|'landing'|'carved'|'drive'|'incline'|'tablet'|'gateWing'|'terrace'|'council'|'jagyeong'
}
export function porchDepth(b:Building,side:number){
   if(b.form==='annex'&&!(side%2))return side?.469:.557
   return b.id==='교태전'&&side===2?1.021:0
}
export const sillWidth=(s:Ramp)=>s.w>4?.396:s.n===6?.346:.277
// The paired inclined guardian stones leave two walking lanes on each
// side of the narrow relief. They sit on the tread below the fourth rise.
export const innerCheek=1.32,gateCheek=1.634
// Six clear goings and seven rises in sections 324 and 327. Keep the
// measured sloping length of the two plaques and the overall stair run.
// The top riser is the vertical end of the platform itself.
export function hallSteps(s:Ramp){
  const high=s.bottom>0,h=(s.top-s.bottom)/s.n
  const start=.016,half=(high?.885:.900)/2,length=high?1.045:1.170
  const end=start+Math.sqrt(length**2-(3*h)**2)
  const edge=(i:number)=>i===0?0:i<=4?start+(i-1)*(end-start)/3:end+(i-4)*(s.length-end)/3
  const toes=end+(high?.174:.168),tail=-.043
  return {edge,half,start,end,h,foot:s.top-4*h,crest:s.top,toes,tail,span:toes-tail}
}
// The carved gate flights rest on one or two plain steps. Three
// tread widths and three rises make the inclined length of the slab.
export function gateSteps(s:Ramp){
  const h=(s.top-s.bottom)/s.n,depth=s.length/s.n
  const tread=Math.sqrt(.99**2-(3*h)**2)/3
  const end=4*depth,start=end-tread*3,foot=s.top-4*h
  const edge=(j:number)=>j===0?0:j>=4?j*depth:start+(j-1)*tread
  return {h,edge,start,end,foot,half:.895/2,crest:s.top+.044}
}
// Upper landing flush with the terrace wall, five clear goings.
// The lower two treads run uninterrupted under the carved cheeks.
export function cheekEdge(s:Ramp,i:number){
   return i===0?0:.016+(s.length-.016)*(i-1)/(s.n-1)
}
export const cheeks=(s:Ramp)=>s.kind==='carved'?.435:s.kind==='council'?.362:.309
export function terraceRails(s:Ramp){
  // Local offsets and collision rectangles of the sculpted cheeks.
  const carved=s.kind==='carved',w=cheeks(s),d=carved?1.216:.019
  const edges=[-1,1].map(dir=>({x:dir*(s.w-w)*.5,z:(s.length+d)*.5,w,l:s.length+d}))
  if(carved){
     const {span,tail}=hallSteps(s)
     for(const a of [-1,1]){
        edges.push({x:a*innerCheek,z:tail+span*.5,w:.334,l:span})
        edges.push({x:a*(s.w-w)/2,z:s.length+.629,w:.694,l:1.194})
     }
  }
  return edges
}
// One transverse roof may span two ranges and an open service passage.
export function roofSpan(b:Building){
 const other=b.survey?.roofAcross?known(b.survey.roofAcross):undefined
 const d=other?Math.hypot(b.center[0]-other.center[0],b.center[1]-other.center[1])+.5*(b.depth+other.depth):b.depth
 return {d,center:at(b,0,(d-b.depth)*.5)}
}
// Origin of a staircase is at its highest edge, pointing outwards along local +z.
export function stairs(x:number,z:number,angle:number,w:number,bottom:number,top:number,length?:number,kind:Ramp['kind']='plain'):Ramp {
 const h=top-bottom,n=Math.max(1,Math.round(h/.16))
 return {x,z,angle,w,length:length??Math.max(.24,n*.329),bottom,top,n,kind}
}
// Profile read in the direction of travel down a ceremonial stair.
// The upper riser meets the terrace. A tablet covers a number of whole
// treads, so its projected length determines the joints of those treads.
export function ceremonial(s:Ramp){
 const {top,bottom,n,length:l,w}=s
 const {border,inner,panel,section}=s.stone!,h=section?.rise??(top-bottom)/n
 const start=section?.edges[1]??.017,rises=panel?.[3]??n-1
 const end=panel?(section?.edges[rises+1]??start+Math.sqrt(panel[2]**2-(rises*h)**2)):l
 const edge=(i:number)=>section?section.edges[i]:i===0?0:i<=rises+1?start+(i-1)*(end-start)/rises:end+(l-end)*(i-rises-1)/(n-rises-1)
 const half=(panel?.[1]??0)*.5
 const height=(u:number,d:number)=>{
    if(half&&Math.abs(u)<=half&&d>=start&&d<=end)return top-rises*h*(d-start)/(end-start)
    for(let i=0;i<n;i++)if(d<=edge(i+1))return top-i*h
    return bottom
 }
 const posts=[-1,1].flatMap(a=>{
    const {innerExtent:i,outerExtent:o}=s.stone!
    const rails=border?[{x:a*(w-border)/2,w:border,from:o?.[0]??0,l:o?o[1]-o[0]:panel?Math.min(l,end+.396):l-.174}]:[]
    if(inner)rails.push({x:a*inner[0],w:inner[1],from:i?.[0]??0,l:i?i[1]-i[0]:Math.min(l,end+.396)})
    return rails
 })
 return {edge,height,posts,half,start,end,h,rises}
}
// Rear platform edge is the common datum. Section 003 and plan 090
// of the side halls, set out from the central bay of each hall.
export function seasonalStacks(b:Building){
   if(!buk||b.id!=='천추전'&&b.id!=='만춘전')return []
   const z=-facade(b).bd*.5-1.598
   return [-1,1].map(s=>({x:s*2.767,z,h:s<0?4.798:4.743}))
}
// A veranda may look out over a falling lane. Put the last riser
// on that lane, not at the height of the centre of the house.
function landing(b:Building,x:number,z:number,turn:number,w:number,d:number,n:number){
   const [u,v]=at(b,x,z),a=(b.orientation+turn)*rad
   const diff=gradeAt([u+Math.sin(a)*d,v+Math.cos(a)*d])-gradeAt(b.center)
   const h=diff<-.024||diff>.024&&diff<b.platform-.14?diff:0
   return {...stairs(u,v,a,w,h,b.platform,d),n:Math.max(n,Math.ceil((b.platform-h)/.206))}
}
export function stairSet(b:Building):Ramp[]{
 if(b.survey?.court)return b.survey.court.flights.map(([x,z,a,w,d,n,lo,hi,k])=>
   ({...stairs(...at(b,x,z),(b.orientation+a)*rad,w,lo,hi,d,typeof k==='string'?k:undefined),n,
    stone:typeof k==='object'?k:undefined}))
 if(b.survey?.portico)return b.survey.portico.stairs.map(args=>landing(b,...args))
 if(b.form==='wicket'||b.form==='hongsal')return []
 if(b.structure==='foundation'){
    if(b.platform<=.26)return []
    const grand=b.name==='대보단',width=grand?3.022:Math.min(b.width*.485,3.625)
    const n=grand?9:Math.max(2,Math.round(b.platform/.164)),a=b.orientation*rad
    const count=grand?4:b.form?1:2
    return Array.from({length:count},(_,i)=>{
       const q=count===2?2*i:i
       const [x,z]=at(b,q%2?(2-q)*b.width/2:0,q%2?0:(1-q)*b.depth/2)
       return {...stairs(x,z,a+q*Math.PI/2,width,0,b.platform,n*.311),n}
    })
 }
 if(b.form==='sundial')return [{...stairs(b.center[0],b.center[1]-b.depth/2,Math.PI,b.width*.718,0,b.platform*.75,b.depth*.61),n:3}]
 if(b.survey?.shaftRadius){
    const y=terraceBase(b),radius=b.survey.plinthRadius!*.8660254,angle=b.orientation*rad
    return [-1,1].flatMap(dir=>{
      const orientation=angle+(dir<0?Math.PI:0)
      return [stairs(...at(b,0,dir*radius),orientation,1.503,y,b.platform,.681),
        {...stairs(...at(b,0,dir*3.368),orientation,1.243,b.platform,b.survey!.lowerFloor!-.218,radius-3.368),n:2}]
    })
 }
 if(raisedDeck(b)){
    if(['full',undefined].includes(b.survey?.railing))return []
    const d=b.survey?.railing==='rear'?-1:1,{bd}=facade(b)
    const n=Math.max(1,Math.round(b.platform/.18))
    return [landing(b,0,d*bd*.5,d<0?180:0,1.035,n*.248,n)]
 }
 if(b.platform<=.26||isStoneGate(b)||b.form==='wing'||b.open||b.form==='banquet'||b.form==='hex'||b.form==='oct')return []
 const {bw,bd,t,r}=facade(b),a=b.orientation*rad
 const f=(x:number,dir:number,w:number,style:Ramp['kind']='plain',run?:number)=>stairs(...at(b,x,dir*bd*.5),dir<0?a+Math.PI:a,w,t,r,run,style)
 if(b.structure==='gate'&&b.form==='stacked'){
   // Three adjoining flights. The central one has a sloping stone panel.
   const royal=b.id==='근정문',mid=2*gateCheek+.379,left=(bw-mid)/2
   const run=royal?1.803:1.537,n=royal?6:5
   // The northern face has a low threshold (plates 016642, 016643).
   return [
      {...f(0,1,mid,'tablet',run),n},
      ...[-1,1].map(k=>({...f(k*(mid+left)*.5,1,left,'gateWing',run),n}))
   ]
 }
 if(b.id==='천추전'||b.id==='만춘전')return [
    {...f(0,1,2.16,'plain',1.146),n:4},
    {...f(1.102,-1,1.069,'plain',1.067),n:4}]
 if(buk&&b.id==='만세문')return [-1,1].map(dir=>({...f(0,dir,bw-.112,'plain',1.135),n:3}))
 if(b.structure==='gate'&&!buk){
   // A gate may have a full staircase facing the approach and only
   // a single riser to the upper court on the other side.
   return [1,-1].flatMap(dir=>{
     const q=f(0,dir,bw,'landing')
     const y=gradeAt(at(b,0,dir*(bd/2+q.length)))-gradeAt(b.center)
     const rise=r-y
     if(rise<=.055)return []
     const n=Math.max(1,Math.round(rise/.16))
     return [{...q,n,bottom:y,length:Math.min(q.length,n*.372)}]
   })
 }
 if(b.structure==='gate')return [f(0,1,bw,'landing'),f(0,-1,bw,'landing')]
 if(b.id==='자경전')return [{...f(1.395,1,7.677,'jagyeong',2.265),n:6},
    {...f(-2.769,-1,2.611,'plain',2.053),n:6}]
 if(b.id==='복안당')return [{...f(0,1,2.996,'plain',1.955),n:5}]
 if(b.id==='협경당')return [{...f(0,1,2.855,'plain',1.473),n:4}]
 if(b.form==='library'||b.form==='libraryLink'||b.name==='협길당 동익')return []
 if(b.name==='협길당')return [f(0,1,2.973,'plain',2.233)]
 if(b.name==='근정전'){
   const list=[f(0,-1,2.84,'plain',.93)]
   for(const s of [-1,0,1])list.push(f(s*6.635,1,2.89,'plain',.93))
   for(const s of [-1,1])for(const k of [-1,0,1])list.push(stairs(...at(b,s*bw*.5,k*3.503),a+s*Math.PI/2,2.25,t,r,.93))
   return list
 }
 if(b.name==='사정전')return [f(0,1,3.174,'council',1.72),f(0,-1,2.26,'plain',1.59),
    f(4.22,1,2.05,'plain',1.46),f(-4.22,1,2.05,'plain',1.46)].map(q=>({...q,n:5}))
 if(b.id==='자선당'||b.id==='비현각'){
    const east=b.id==='비현각',x=span(b.grid[0])
    const row=[2,3,4].map(j=>({...f(.5*(x[j]+x[j+1]),1,east?2.131:2.057,'plain',east?1.352:1.454),n:4}))
    return row
 }
 if(b.id==='계조당'){
    const front=[-1,0,1].map(s=>({...f(s*2.54,1,s?1.941:2.274,'plain',1.184),n:3}))
    return front.concat([-1,1].map(s=>({...stairs(...at(b,s*bw/2,bd/2-.863),a+s*Math.PI/2,1.47,t,r,1.168),n:3})))
 }
 if(b.form==='sideHall'){
    const [j,count]=b.survey!.daechong!,x=span(b.grid[0]),side=b.bays[0]===7
    return [{...f((x[j]+x[j+count])*.5,1,side?4.642:3.949,'plain',side?1.321:1.087),n:side?4:3}]
 }
 if(b.form==='twinWing')return []
 if(b.form==='twinHall'){
    const xs=span(b.grid[0]),i=b.survey!.daechong![0]
    return [i,i+1,i+2].map(j=>({...f((xs[j]+xs[j+1])*.5,1,1.921,'plain',1.652),n:5}))
 }
 if(b.form==='rearHall'){
    const {width,low}=chamberFloor(b)
    const front=[-1,0,1].map(s=>({...f(s*2.708,1,2.205,'plain',2.004),n:6}))
    return front.concat([-1,1].map(s=>({...stairs(...at(b,s*width/2,bd/2-.893),a+s*Math.PI/2,1.68,low,r,1.613),n:5})))
 }
 if(b.id==='태원전')return [
    {...f(.297,1,3.594,'plain',1.769),n:5,bottom:.177},
    ...[-1,1].map(s=>({...f(3.284*s,1,1.442,'plain',1.589),n:5}))]
 if(buk&&b.id==='선원전'){
    const xs=span(b.grid[0])
    return [1,4,7].map(i=>({...f((xs[i]+xs[i+1])*.5,1,i===4?3.057:2.474,'plain',2.084),n:6}))
 }
 if(b.id==='문경전'||b.id==='회안전'){
    // The fore and aft galleries join inside the post lines.
    const an=b.id==='회안전'
    return [{...f(an?.142:.214,1,an?2.141:2.319,'plain',1.469),n:4,bottom:.182},
      {...f(an?-.119:-.071,-1,2.164,'plain',1.469),n:4,bottom:.182}]
 }
 if(b.area==='선원전'&&b.structure==='service'&&b.survey?.daechong){
    if(b.id==='내재실')return [{...f(1.38,1,2.091,'plain',1.124),n:3}]
    return [{...f(0,1,2.04,'plain',1.083),n:3}]
 }
 if(b.form==='office'||b.form==='kitchen'){
   const [first,count]=b.survey!.openBays!,x=span(b.grid[0])
   if(b.id==='침의청')return [{...f((x[1]+x[2])*.5+.193,1,1.75,'plain',.782),n:2}]
   const w=x[first+count]-x[first],wide=b.rank>1
   return [{...f((x[first]+x[first+count])*.5,1,Math.min(w-.329,wide?2.572:2.139),'plain',r>.492?1.213:.786),n:r>.492?3:2}]
 }
 if(b.id==='영사재')return [{...f(-1.324,1,2.197,'plain',1.656),n:5},{...f(1.324,1,2.197,'plain',1.656),n:5}]
 if(b.id==='장안당'){
   const xs=span(b.grid[0]),[j,n]=b.survey!.openBays!
   const front=Array.from({length:n},(_,k)=>{
      const l=xs[j+k],r=xs[j+k+1]
      return {...f((l+r)*.5,1,Math.min(1.973,r-l-.417),'plain',1.685),n:5}
   })
   return [...front,f(2.277,-1,1.97)]
 }
 if(b.id==='곤녕합')return [{...f(-1.851,1,1.675,'plain',1.503),n:5},f(-2.15,-1,1.45)]
 if(b.id==='곤녕합 서복도')return [{...f(-1.265,1,1.516,'plain',1.366),n:5}]
 if(b.name==='정화당'||b.name==='정시합')return []
 if(b.name==='강녕전')return [f(0,-1,2.34,'plain',1.278),
    ...[-1,1].map(k=>({...f(k*(b.width*.5-b.grid[0][0]-.436),1,.91,'plain',1.383),n:6}))]
 if(b.name==='교태전')return [f(0,-1,1.771,'plain',1.746),...[-1,0,1].map(k=>({...f(k*2.986,1,2.352,'plain',1.827),n:5}))]
 if(buk&&b.name==='수정전')return [f(0,-1,2.476,'plain',2.136)]
 if(b.form==='annex')return [{...f(0,1,1.79,'plain',1.687),n:5}]
 if(b.structure==='hall'||b.structure==='pavilion'){
   const d=clamp(b.width*.23,1.32,4.1)
   const list=[f(0,1,d)]
   if(b.width>15&&b.rank>=2)list.push(f(-b.width*.383,1,2.37),f(b.width*.383,1,2.37))
   return list
 }
 return []
}
export const platforms=grounds.filter(g=>['terrace','woldae','bo-gye','libraryCourt','garden'].includes(g.kind)).map(g=>{
 const box=bounds(g.points),y=g.height!,base=g.level===2?firstTerrace:0
 const {l,r,x,b,t,z,w,d}=box,ramps:Ramp[]=[]
 if(g.kind==='terrace'){
   const axis=known('근정전').center[1]
   const upper=Boolean(base)
   ramps.push({...stairs(x,b,0,upper?7.18:7.186,base,y,upper?1.833:1.894,'carved'),n:7},
     {...stairs(x,t,Math.PI,3.108,base,y,1.706,'terrace'),n:6,ending:'plain'})
   for(const s of [-1,1]){
     const edge=s<0?l:r,a=s*Math.PI/2
     ramps.push({...stairs(edge,axis,a,3.112,base,y,1.83,'terrace'),n:6,ending:'taegeuk'},
       {...stairs(edge,axis+14.41,a,3.12,base,y,1.884,'terrace'),n:6,ending:upper?'guardian':'taegeuk'})
   }
 }else if(g.kind==='woldae'){
   ramps.push(stairs(x,b,0,6.84,base,y+.038,4.93,'drive'))
   for(const k of [-1,1])ramps.push({...stairs(x+k*9.135,b,0,11.43,base,y,2.397,'plain'),n:6})
 }else if(g.kind==='libraryCourt'){
   const main=stairs(x,b,0,9.716,0,y,3.093)
   main.n=10
   ramps.push(main)
 }else if(g.kind==='garden'){
   for(const path of [-23.991,-6.397]){
      for(const gap of terraceOffsets){
         const edge=b-gap
         ramps.push(stairs(path,edge,0,2.13,gap?plantedStep(edge+.33,t,b):0,plantedStep(edge-.33,t,b),gap?1.578:1.319))
      }
   }
 }else if(g.kind==='bo-gye'){
   const royal=g.name==='강녕전 보계'
   const central=royal?[0]:[-2.28,0,2.28]
   for(const offset of central)ramps.push({...stairs(x+offset,b,0,royal?4.638:2.197,base,y,royal?1.866:2.25,offset?'plain':'sill'),n:royal?6:7})
   for(const side of [-1,1]){
     const edge=side<0?l:r
     ramps.push({...stairs(edge,z+.372,side*Math.PI*.5,royal?2.275:2.739,base,y,royal?1.616:2.245,royal?'sill':'plain'),n:royal?6:7})
   }
 }
 return {...box,kind:g.kind,name:g.name,base,y,ramps}
})
export function passage(b:Building){
 if(b.form==='canopyGate')return {xs:span(b.grid[0]),ceiling:2.201,col:.441}
 if(b.form==='metalGate')return {xs:span(b.grid[0]),ceiling:b.height,col:.662}
 if(b.form==='wicket')return {xs:span(b.grid[0]),ceiling:b.platform+b.columnHeight,col:b.id==='불로문'?.704:b.survey!.postWidth!+.216}
 const {r,col,lift}=facade(b),major=b.form==='stacked'||b.form==='portal'
 const xs=span(b.grid[0])
 const ceiling=r+Math.max(2.12,b.columnHeight+lift-(major?.17:.11))
 return {xs,ceiling,col:col+.085}
}
// Bukgwol-dohyeong. Longitudinal strips, count of short plates and
// paired outside lines. A zero in the first column means lengthwise paving.
const smallSpans:Record<string,[number,number,boolean]>={
  어구북교:[0,5,true],영선문교:[1,4,true],각감청북교:[0,2,false],각감청남교:[0,5,false],
  옹화문교:[0,4,false],청목문교:[0,5,false],임숙문남교:[0,2,false],보방문북교:[0,6,false],
  서수문교:[2,7,true],영추문교:[3,11,true],빈청교:[0,6,false],봉의문교:[0,7,false],
  춘방동교:[0,7,false],계방동교:[0,6,false],별군직청동교:[0,3,false]
}
export function bridge(b:Building){
 const wood=b.form==='wood'||b.form==='trestle'
 const alongX=buk&&b.name!=='영제교'&&b.width>b.depth&&!wood
 const angle=(b.orientation+(alongX?90:0))*rad
 const width=alongX?b.depth:b.width,length=alongX?b.width:b.depth
 const deck=b.survey?.deck
 const surface=(v:number)=>deck?b.height+(deck.ends[v>0?1:0]-b.height)*clamp(2*v/length,-1,1)**2:b.form==='gardenArch'?b.height:b.form==='ansang'?.061+(b.height-.061)*(1-clamp(2*v/length,-1,1)**2):b.name==='영제교'?.052+(b.height-.052)*clamp((length*.5-Math.abs(v))/1.836):wood?((buk?.24:.125)+(b.height-(buk?.24:.125))*(1-clamp(2*v/length,-1,1)**2)):b.height*Math.min(1,.3+(length*.5-Math.abs(v))*1.35)
 const main=b.name==='옥천교'||b.name==='금천교'
 const [runs,slabs,rails]=buk?(smallSpans[b.id.split('-')[1]]??[0,1,false]):
    [main?3:b.form==='lion'?2:0,main?Math.ceil(length/.936):Math.max(2,Math.round(width/.717)),main||b.form==='lion'||b.form==='trestle'||b.form==='gardenArch'] as [number,number,boolean]
 return {width,length,angle,surface,wood,runs,slabs,rails,lift:deck?.lift??.052}
}
export const wells=findGround('well').map((q,i)=>{
 const [x,z]=q.points[0],width=q.width??2.21,style=q.style??'round'
 const h=style==='octagon'?.151:style==='square'?.183:style==='round'?.137:style==='kitchen'?.098:.073
 return {x,z,width,h,style,name:q.name??'우물 '+(i+1),level:q.level,r:q.radius??Math.min(.34,width*.218),rim:q.rim??Math.min(.609,width*.374),y:q.height??.61,square:q.shape==='square',bucket:!!q.bucket}
})
export type Well=typeof wells[number]
export const waterShapes=findGround('pond').concat(findGround('roundPond'),findGround('reservoir')).map(g=>{
 const B=bounds(g.points),r=g.kind==='roundPond'?9.7:0
 return {...B,r,g}
})
export const isles=findGround('island').map(g=>({...bounds(g.points),circle:g.shape==='circle',stone:g.shape==='stone'||g.style==='stone',radius:g.radius,rim:g.shape==='octagon'?g.points:undefined}))
export const banquetPond=waterShapes.find(q=>q.g.name==='경회지')!
export const lakeLevel=-.941
function lakeFeatures(){
const [[west,top],[east],[se,bottom]]=banquetPond.g.points
// Sheets 119, 123, 126 and 141–145. Carry the survey stations
// across to the four corners of the historic, slightly skew plan.
const north=(station:number)=>west+(east-west)*station/13
const northBeds=[[-134.81,-125.421],[-120.898,-73.621]].map(([a,b])=>
   ({x:(a+b)/2,y:.866,z:top-2.165,w:b-a,d:1.182,name:'경회지 북안 화계'}))
const raised=(station:number,w:number,d:number,h:number)=>({
   x:north(station),y:northBeds[0].y,z:top-2.166,w,d,h,name:'경회지 북안 석물'
})
const inletZ=top+7.636
const inlets=[
   {x:north(6.58),z:top,y:.091-.968,w:.758,d:.826,h:.968},
   {x:east+(se-east)*(inletZ-top)/(bottom-top),z:inletZ,y:.089,w:.33,d:.323,h:.415}
]
const pondStones=[
   raised(11.71,.855,.64,.27),raised(9.58,.92,.7,.33),raised(8.087,.736,.523,.38),
   raised(7.137,.855,.68,.58),raised(6.495,.96,.96,1.061),
   {x:inlets[1].x+.758,y:0,z:inletZ,w:1.521,d:1.747,h:.492,name:'경회지 동안 입수구'},
   {x:-78.056,y:.18,z:-437.29,w:.43,d:.43,h:.826,name:'경회루 동편 석대'}
]
return {northBeds,inlets,pondStones}
}
export const {northBeds,inlets,pondStones}=banquetPond?lakeFeatures():{northBeds:[],inlets:[],pondStones:[]}
export const banquetIsland=isles.find(q=>q.stone)!
export const jetty=buk?{...bounds(findGround('landing')[0].points),steps:8}:undefined!
export const lakeBridges=buildings.filter(b=>b.area==='경회루'&&b.structure==='bridge')
const lake=banquetIsland
const lakeside=lakeBridges.map(b=>({z:b.center[1],w:b.depth-.38})).sort((a,b)=>a.z-b.z)
export const islandRails=(buk?[-1,1]:[]).map(s=>({x:lake.x,y:.18,z:lake.z+s*(lake.d*.5-.18),w:lake.w-.36,side:false}))
if(buk)for(const s of [-1,1]){
  const x=s===-1?lake.l+.18:lake.r-.18
  let top=lake.t+.18
  const gaps=s===-1?[{z:jetty.z,w:jetty.d}]:lakeside
  for(const gap of [...gaps,{z:lake.b-.18,w:0}]){
    const end=gap.z-.5*gap.w
    if(end>top)islandRails.push({x,y:.18,z:(top+end)*.5,w:end-top,side:true})
    top=gap.z+.5*gap.w
  }
}
export const raisedSpan=(b:Building)=>b.form==='ansang'||b.form==='shallowArch'||b.form==='stoneArch'&&b.survey?.deck?b.grid[0][1]:b.name==='남석교'?2.29:b.name==='영제교'?b.grid[0][1]:0
// Place four recumbent guardian figures directly over the surveyed banks.
// Their heads turn slightly towards the piers.
export const cheonrokSeat={width:1.56,depth:.798,offset:.082,top:.239}
export const cheonrok=(()=>{
 if(!buk)return []
 const b=known('영제교'),q=findGround('stream').find(g=>g.name==='금천')!
 return [-1,1].flatMap(s=>{
    const x=b.center[0]+s*(b.width/2+2.38)
    const j=q.points.findIndex(([u,v])=>u>x&&Math.abs(v-b.center[1])<4)
    const [u,v]=q.points[j-1],[a,c]=q.points[j]
    const centre=v+(c-v)*(x-u)/(a-u)
    return [-1,1].map(t=>({x,z:centre+t*(q.width!*.5+.283),yaw:t>0?Math.PI:0,turn:t*s,nw:s<0&&t<0,se:s>0&&t>0}))
 })
})()
// The stones disappear into the higher inner court. Fade the change
// of datum before the first rank stones or the channel. A planar wing
// brings each edge back to the level of the small adjoining passages.
export const gateYards=(buk?['흥례문','근정문']:[]).map(id=>{
   const gate=known(id),{bd,bw}=facade(gate),z=gate.center[1]-bd/2
   const road=findGround('avenue').find(a=>{
      const {w,d,t,b}=bounds(a.points)
      return w<d&&t<z&&b>z
   })!
   const {x,w}=bounds(road.points)
   const half=w*.5,mid=half*(road.midRatio??.32),span=bw*.5,shoulder=6.4
   const length=11.8,north=z-length,height=gate.platform-.185-.052
   const paving=id==='근정문'?.015:0
   function rise(u:number,v:number){
      return height*clamp(Math.min(v/length,(span-Math.abs(u))/(span-shoulder)))
   }
   function level(u:number,v:number){
      const a=Math.abs(u)
      return rise(u,v)+(a<mid?.104:a<half?.052:paving)
   }
   return {id,road,x,z,north,half,mid,span,shoulder,length,height,paving,rise,level}
})
export const stepsById=new Map(buildings.map(b=>[b.id,stairSet(b)]))
export const pillarsById=new Map(buildings.filter(b=>b.open||b.form==='banquet'||b.form==='cloister').map(b=>{
 const coords:V2[]=[]
 const columns=b.form==='covered'?[-.5*b.depth,.5*b.depth]:span(b.grid[1])
 for(const u of span(b.grid[0]))for(const v of columns)coords.push(at(b,u,v))
 return [b.id,coords]
}))

export const streams=grounds.filter(g=>g.kind==='stream'||g.kind==='spring').flatMap(g=>
 g.points.slice(1).map(([x1,z1],i)=>{
   const [x0,z0]=g.points[i]
   const length=Math.hypot(x1-x0,z1-z0)
   return {x:(x0+x1)*.5,z:(z0+z1)*.5,width:g.width!,length,angle:Math.atan2(x1-x0,z1-z0),g,i}
 }))
// At a cataract the height of the water must be independent of the
// banks and the levelled courtyards. Use the closest station on the
// graded centreline for the sheet, its retaining walls and reflections.
const courses=streams.filter(q=>q.g.flow).map(q=>{
   const [x,z]=q.g.points[q.i],[u,v]=q.g.points[q.i+1]
   const w=q.width
   return {x,z,a:u-x,b:v-z,l:Math.min(x,u)-w,r:Math.max(x,u)+w,
      t:Math.min(z,v)-w,d:Math.max(z,v)+w,length2:q.length*q.length,
      y:q.g.flow![q.i],dy:q.g.flow![q.i+1]-q.g.flow![q.i]}
})
export function courseLevel(x:number,z:number){
   let distance=Infinity,height:number|undefined
   for(const q of courses){
      if(x<q.l||x>q.r||z<q.t||z>q.d)continue
      const u=x-q.x,v=z-q.z,t=clamp((u*q.a+v*q.b)/q.length2)
      const d=(u-t*q.a)**2+(v-t*q.b)**2
      if(d<distance){distance=d;height=q.y+t*q.dy}
   }
   return height
}
// Red grid on the original: about 8.7 squares between the two rows,
// 13.8 squares from the first tablet to the twelfth. The paving plans
// give the shape of each tablet, not the historic spacing of the rows.
const court=platforms.find(q=>q.kind==='terrace'&&!q.base)!
const ranks=['正一品','從一品','正二品','從二品','正三品','從三品','正四品','正五品','正六品','正七品','正八品','正九品']
// Survey elevations 361–368 in order from the hall. Width, depth
// and height of the plinth, then the same for the inscribed stone.
// Rounded mm readings, including scaled segments where illegible.
const rankBlocks=[
   [[493,432,310,220,160,515],[492,430,332,220,154,504],[492,434,356,220,162,500],
    [492,430,354,202,155,517],[490,428,300,201,160,540],[486,430,328,200,150,510],
    [482,426,326,218,151,514],[480,426,289,210,149,512],[480,427,290,213,154,512],
    [480,430,298,225,155,512],[482,418,243,220,154,514],[486,426,263,220,146,522]],
   [[480,422,327,222,137,464],[486,415,289,196,137,465],[489,421,300,218,159,497],
    [492,432,326,204,157,508],[492,428,318,209,153,517],[483,423,310,213,128,517],
    [482,422,290,212,153,529],[481,427,312,216,147,518],[483,420,320,216,151,524],
    [487,434,250,230,164,520],[489,428,290,222,158,520],[488,430,269,218,142,521]]
]
export const rankStones=(court?[-1,1]:[]).flatMap((s,row)=>ranks.map((title,i)=>{
  const [width,depth,sill,sw,sd,stone]=rankBlocks[row][i].map(mm=>mm*.001)
  return {x:court.x+s*9.57,z:court.b+5.39+i*2.76,title,width,depth,sill,sw,sd,stone}
}))
// The positions of the two rows are read from each court. Use a
// surveyed profile if the edition has measurements for these stones.
export const processions=findGround('courtRanks').map(q=>{
  const [[x,z],[a,b]]=q.points
  const angle=Math.atan2(a-x,b-z),w=q.width!/2
  const stones=[-1,1].flatMap(s=>ranks.map((title,i)=>{
    const t=i/(ranks.length-1)
    const [width,depth,sill,sw,sd,stone]=q.profile?.[i]??q.profile?.[0]??[.48,.422,.277,.212,.158,.519]
    return {x:x+(a-x)*t+s*w*Math.cos(angle),z:z+(b-z)*t-s*w*Math.sin(angle),
       width,depth,sill,sw,sd,stone,title}
  }))
  rankStones.push(...stones)
  return {x:.5*(x+a),z:.5*(z+b),name:q.name!,angle,stones}
})
// In the oblique view 5677 and frontal view 5678 the eyebolts form
// a transverse line between the third and fourth rank, on each side.
export const awningRings=(court?[-1,1]:[]).flatMap(s=>[11.17,21.928].map(d=>({
   x:court.x+s*d,z:rankStones[2].z+1.553,angle:s*1.41
})))
export const guardians:[number,number,number][]=(findGround('guardians')[0]?.points??[]).map(([x,z])=>[x,z,-Math.sign(x)*Math.PI*.5])
export const banquetRect={w:24.724,d:16.728,lift:.175}
export const banquetStairs=[-14.71,14.71].map(x=>({x,near:13.94,far:8.4,w:1.91,opening:2.741}))
const throne=buk?known('근정전'):undefined
const upperCourt=platforms.find(q=>q.kind==='terrace'&&q.base)!
export const burners=throne?[-1,1].map(s=>{
  const plinth=facade(throne)
  return {
  x:throne.center[0]+s*(plinth.bw*.5-.71),y:throne.platform,z:throne.center[1]+plinth.bd*.5-.653
}}):[]
export const waterPots=(upperCourt?[-1,1]:[]).map(s=>({
  x:upperCourt.x+s*(upperCourt.w*.5+.793),y:firstTerrace,z:upperCourt.ramps[3].z-2.188
}))
// In the north garden the historic bridge lands on the island, not at the modern south path.
const gatewayDepth=buk?known('광화문').depth:1
export function approach(v:number){return .038+.622*clamp(.5+v/gatewayDepth)}
export function plantedStep(z:number,t:number,b:number){
 return z>=b-terraceOffsets[1]?.824:z>=b-terraceOffsets[2]?1.791:z>=b-terraceOffsets[3]?amisanGrade:3.396
}
const wind=findGround('windVane')[0]
export const windStand=wind?{...bounds(wind.points),y:0,h:wind.height!,name:wind.name!}:undefined
export const gardenStones=grounds.filter(g=>g.kind==='basin'||g.kind==='rockery'||g.kind==='sundialBase').map((g,i)=>{
  const a=bounds(g.points),p=platforms.find(s=>s.kind==='garden')!
  if(!p){
    const w=g.width??(a.w||.891),d=a.d||w*.8
    return {...a,kind:g.kind,name:g.name??'정원석 '+(i+1),w,d,l:a.x-w*.5,r:a.x+w*.5,t:a.z-d*.5,b:a.z+d*.5,y:0,h:g.height??.918}
  }
  return {...a,kind:g.kind,name:g.name,y:gardenSteps(p.t,p.b,p.l,p.r).find(k=>a.z>=k.start&&a.z<=k.end&&Math.abs(k.x-a.x)<=k.w*.5)?.h??0,h:g.height!}
})
export function towerStair(b:Building){
 const [side,w,length,d,z0]=b.survey!.cornerStair!
 const angle=b.orientation*rad+Math.PI*.5*side
 const [x,z]=at(b,side*(b.width*.5+d),z0)
 const ramp=stairs(x,z,angle,w,0,b.platform,length)
 ramp.n=Math.ceil(b.platform/.225)
 return {side,z0,ramp,d,landing:at(b,side*(b.width*.5+d*.5),z0)}
}
// The four fortress gates have parallel flights, one at each end of the
// stone base. Local v points out of the palace and local +u to its right.
export function interiorStairs(b:Building){
 const a=b.orientation*rad,h=b.platform
 return (b.survey?.gateSteps??[]).map(([run,w,back,extension,front,landing],i)=>{
   const s=i?1:-1,start=b.width*.5,outer=back+w,z0=back+w/2
   const origin=(u:number,z:number)=>at(b,s*(start+u),z)
   const [x,z]=origin((run+landing)/2,z0)
   const wing=origin(extension/2,(outer+front)/2)
   const length=b.depth*.5-front-.297
   const shoulder=b.name==='광화문'?{x:s*(start+.668),z:front+length/2,w:1.348,d:length+.024,top:h-.562}:null
   return {s,x,z,w,z0,run,start,back,outer,front,extension,landing,wing,shoulder,length:run+landing,
      angle:a+s*Math.PI/2,level:landing?1.157:0,n:Math.round((h-(landing?1.157:0))/.225)}
 })
}
export const libraryCourt=platforms.find(q=>q.kind==='libraryCourt')!
export const libraryStair=libraryCourt?.ramps[0]
export const libraryCurbs=[-4.569,-1.576,1.576,4.569]
export const librarySlab=(()=>{
  if(!libraryStair)return undefined!
  const {length:l,top,n}=libraryStair,h=top/n
  const end=4*l/n,run=Math.sqrt(.72**2-(2*h)**2)
  return {h,end,start:end-run,width:.557,thickness:.21,crest:top-h}
})()
export const railGaps=(w:number,xx:number[],widths:number[])=>{
 const list:V2[]=[]
 let l=-w*.5
 for(let i=0;i<xx.length;i++){
   const r=Math.min(w*.5,xx[i]-widths[i]*.5)
   if(r>l)list.push([l,r])
   l=Math.max(l,xx[i]+widths[i]*.5)
 }
 if(w*.5>l)list.push([l,w*.5])
 return list
}
export const gateRailing=findGround('woldae')[0]?.balustrade!
export const rails=platforms.flatMap(q=>{
 const out:{x:number;z:number;y:number;w:number;side:boolean}[]=[]
 if(q.kind==='terrace'||q.kind==='woldae'){
   const num=q.kind==='terrace'?2:1
   for(let i=0;i<num;i++)for(const s of [-1,1]){
     const side=i===0
     const axis=side?s<0?q.l:q.r:s<0?q.t:q.b
     const mid=side?q.z:q.x
     const gaps=q.ramps.filter(a=>Math.abs((side?a.x:a.z)-axis)<.1)
       .map(a=>({u:(side?a.z:a.x)-mid,width:a.w-(q.kind==='terrace'?cheeks(a):0)})).sort((a,b)=>a.u-b.u)
     const inset=q.kind==='woldae'?gateRailing.foot*.5:.205
     for(const [l,r] of railGaps(side?q.d-(q.kind==='woldae'?gateRailing.foot:.43):q.w-.43,gaps.map(k=>k.u),gaps.map(k=>k.width))){
       const offset=axis-inset*s,u=mid+(l+r)*.5
       out.push({x:side?offset:u,z:side?u:offset,y:q.y,w:r-l,side})
     }
   }
 }
 return out
})
