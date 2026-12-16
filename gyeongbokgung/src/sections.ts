import {at,bounds,buildings,clamp,findGround,grounds,known,rad,span,type Building,type V2} from './plan'

// Shared sections. Rendering and collision must agree at the threshold and top landing.
export function arches(b:Building):[number,number,number][]{
  if(b.form==='moon'||b.form==='postern'){
    const large=b.form==='postern'
    return [[0,Math.min(large?2.35:2.052,b.width-.716),large?2.96:2.364]]
  }
  return b.name==='광화문'? [[-8.06,3.5,4.96],[0,5,5.425],[8.06,3.5,4.96]]:[[0,4.65,5.115]]
}
// The vault is confined to the front and back rings of masonry.
// The painted board spans the chamber between those rings.
export const vaultInset=(d:number)=>Math.min(d*.166,1.571)
export const vaultBoard=(height:number)=>height+.196
export const shutGate=(b:Building)=>b.name==='신무문'||b.form==='postern'
export const doorPlane=(b:Building)=>b.form==='postern'?-.189:b.depth*.145
export function columnD(b:Building,h=b.columnHeight){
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
export function isStoneGate(b:Building){return b.form==='arch'||b.form==='corner'}
export const firstTerrace=findGround('terrace').find(g=>g.level===1)!.height!
export const highTerrace=findGround('terrace').find(g=>g.level===2)!.height!
export function terraceBase(b:Building){
  if(b.name==='근정전')return highTerrace
  if(b.name==='경회루')return .18
  if(b.name==='향원정')return .24
  if(b.form==='library')return findGround('libraryCourt')[0].height!
  if(b.structure==='chimney'&&b.name==='아미산굴뚝')return .52
  return 0
}
export function facade(b:Building){
 const col=columnD(b)
 const [px,pz]=porch(b)
 const r=b.platform,t=terraceBase(b)
 const bw=b.width+px*2,bd=b.depth+pz*2
 const shallow=b.structure==='corridor'||b.form==='inset'
 const hi=b.columnHeight+r
 const eave=b.survey?.eave??Math.min(hi+(b.bracket==='dapo'?b.tier==='A'?2.04:1.38:b.rank>=2?1.05:shallow?.53:.49),b.height-.74)
 return {bw,bd,r,t,col,hi,eave}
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
  n:number;kind:'sill'|'royal'|'plain'|'landing'|'carved'|'drive'|'tablet'|'terrace'|'council'|'jagyeong'
}
// The paired inclined guardian stones leave two walking lanes on each
// side of the narrow relief. They run along only the upper three treads.
export const tabletHalf=.445,innerCheek=1.32
export const cheeks=(s:Ramp)=>s.kind==='carved'?.435:s.kind==='council'?.362:.309
export const dapdoHeight=(s:Ramp,t:number)=>s.top-(s.top-s.bottom)*(1-t)
export function terraceRails(s:Ramp){
  // Local offsets and collision rectangles of the sculpted cheeks.
  const carved=s.kind==='carved',w=cheeks(s),d=carved?1.216:.019
  const edges=[-1,1].map(dir=>({x:dir*(s.w-w)*.5,z:(s.length+d)*.5,w,l:s.length+d}))
  if(carved)for(const a of [-1,1])edges.push({x:a*innerCheek,z:s.length*.275,w:.334,l:s.length*.569})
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
export function stairSet(b:Building):Ramp[]{
 if(b.survey?.shaftRadius){
    const y=terraceBase(b),radius=b.survey.plinthRadius!*.8660254,angle=b.orientation*rad
    return [-1,1].flatMap(dir=>{
      const orientation=angle+(dir<0?Math.PI:0)
      return [stairs(...at(b,0,dir*radius),orientation,1.503,y,b.platform,.681),
        stairs(...at(b,0,dir*2.53),orientation,1.243,b.platform,b.survey!.lowerFloor!,1.349)]
    })
 }
 if(b.platform<=.26||isStoneGate(b)||b.form==='wing'||b.open||b.form==='banquet'||b.form==='hex'||b.form==='oct')return []
 const {bw,bd,t,r}=facade(b),a=b.orientation*rad
 const f=(x:number,dir:number,w:number,style:Ramp['kind']='plain',run?:number)=>stairs(...at(b,x,dir*bd*.5),dir<0?a+Math.PI:a,w,t,r,run,style)
 if(b.structure==='gate'&&b.form==='stacked'){
   // Three adjoining flights. The central one has a sloping stone panel.
   const royal=b.id==='근정문',mid=royal?4.24:4.14,left=(bw-mid)/2
   const run=royal?1.803:1.537,n=royal?6:5
   return [-1,1].flatMap(dir=>[
      {...f(0,dir,mid,'tablet',run),n},
      ...[-1,1].map(k=>({...f(k*(mid+left)*.5,dir,left,'plain',run),n}))
   ])
 }
 if(b.id==='만세문')return [-1,1].map(dir=>({...f(0,dir,bw-.112,'plain',1.135),n:3}))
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
 if(b.id==='선원전'){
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
 if(b.name==='수정전')return [f(0,-1,2.476,'plain',2.136)]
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
   ramps.push({...stairs(x,b,0,upper?7.18:7.186,base,y,upper?1.833:1.894,'carved'),n:6},
     {...stairs(x,t,Math.PI,3.108,base,y,1.706,'terrace'),n:6})
   for(const s of [-1,1]){
     const edge=s<0?l:r,a=s*Math.PI/2
     ramps.push({...stairs(edge,axis,a,3.112,base,y,1.83,'terrace'),n:6},
       {...stairs(edge,axis+14.41,a,3.12,base,y,1.884,'terrace'),n:6})
   }
 }else if(g.kind==='woldae'){
   ramps.push(stairs(x,b,0,6.84,base,y+.038,4.93,'drive'))
   for(const k of [-1,1])ramps.push({...stairs(x+k*9.135,b,0,11.43,base,y,2.397,'plain'),n:6})
 }else if(g.kind==='libraryCourt'){
   const main=stairs(x,b,0,9.716,0,y,3.093)
   main.n=10
   ramps.push(main)
 }else if(g.kind==='garden'){
   for(const path of [-31.3,-5.12]){
      for(const gap of [0,4.787,9.384,14.284]){
         const edge=b-gap
         ramps.push(stairs(path,edge,0,2.13,gap?plantedStep(edge+.33,t,b):0,plantedStep(edge-.33,t,b),1.136))
      }
   }
 }else if(g.kind==='bo-gye'){
   const royal=g.name==='강녕전 보계'
   const central=royal?[0]:[-2.28,0,2.28]
   for(const offset of central)ramps.push({...stairs(x+offset,b,0,royal?4.638:2.197,base,y,royal?1.866:2.25,'sill'),n:royal?6:7})
   for(const side of [-1,1]){
     const edge=side<0?l:r
     ramps.push({...stairs(edge,z+.372,side*Math.PI*.5,royal?2.275:2.739,base,y,royal?1.616:2.245,'sill'),n:royal?6:7})
   }
 }
 return {...box,kind:g.kind,name:g.name,base,y,ramps}
})
export function passage(b:Building){
 const {r,col}=facade(b),major=b.form==='stacked'
 const xs=span(b.grid[0])
 const ceiling=r+Math.max(2.12,b.columnHeight-(major?.17:.11))
 return {xs,ceiling,col:col+.085}
}
export function bridge(b:Building){
 const wood=b.form==='wood'
 const alongX=b.name!=='영제교'&&b.width>b.depth&&!wood
 const angle=(b.orientation+(alongX?90:0))*rad
 const width=alongX?b.depth:b.width,length=alongX?b.width:b.depth
 const surface=(v:number)=>b.name==='영제교'?.052+(b.height-.052)*clamp((length*.5-Math.abs(v))/1.836):wood?.24+(b.height-.24)*(1-clamp(2*v/length,-1,1)**2):b.height*Math.min(1,.3+(length*.5-Math.abs(v))*1.35)
 return {width,length,angle,surface,wood}
}
export const wells=findGround('well').map(q=>{
 const [x,z]=q.points[0],width=q.width!,style=q.style!
 const h=style==='octagon'?.151:style==='square'?.183:style==='round'?.137:style==='kitchen'?.098:.073
 return {x,z,width,h,style,name:q.name!,r:q.radius!,rim:q.rim!,y:q.height!,square:q.shape==='square',bucket:!!q.bucket}
})
export type Well=typeof wells[number]
export const waterShapes=findGround('pond').concat(findGround('roundPond'),findGround('reservoir')).map(g=>{
 const B=bounds(g.points),r=g.kind==='roundPond'?9.7:0
 return {...B,r,g}
})
export const isles=findGround('island').map(g=>({...bounds(g.points),circle:g.shape==='circle',stone:g.shape==='stone'}))
export const banquetIsland=isles.find(q=>q.stone)!
export const jetty=bounds(findGround('landing')[0].points)
export const lakeBridges=buildings.filter(b=>b.area==='경회루'&&b.structure==='bridge')
const lake=banquetIsland
const lakeside=lakeBridges.map(b=>({z:b.center[1],w:b.depth})).sort((a,b)=>a.z-b.z)
export const islandRails=[-1,1].map(s=>({x:lake.x,y:.18,z:lake.z+s*(lake.d*.5-.18),w:lake.w-.36,side:false}))
for(const s of [-1,1]){
  const x=s===-1?lake.l+.18:lake.r-.18
  let top=lake.t+.18
  const gaps=s===-1?[{z:jetty.z,w:jetty.d}]:lakeside
  for(const gap of [...gaps,{z:lake.b-.18,w:0}]){
    const end=gap.z-.5*gap.w
    if(end>top)islandRails.push({x,y:.18,z:(top+end)*.5,w:end-top,side:true})
    top=gap.z+.5*gap.w
  }
}
export const raisedSpan=(b:Building)=>b.name==='남석교'?2.29:b.name==='영제교'?b.grid[0][1]:0
// Place four recumbent guardian figures directly over the surveyed banks.
// Their heads turn slightly towards the piers.
export const cheonrok=(()=>{
 const b=known('영제교'),q=findGround('stream').find(g=>g.name==='금천')!
 return [-1,1].flatMap(s=>{
    const x=b.center[0]+s*(b.width/2+2.38)
    const j=q.points.findIndex(([u,v])=>u>x&&Math.abs(v-b.center[1])<4)
    const [u,v]=q.points[j-1],[a,c]=q.points[j]
    const centre=v+(c-v)*(x-u)/(a-u)
    return [-1,1].map(t=>({x,z:centre+t*(q.width!*.5+.283),yaw:t>0?Math.PI:0,turn:t*s,nw:s<0&&t<0,se:s>0&&t>0}))
 })
})()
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
// Red grid on the original: about 8.7 squares between the two rows,
// 13.8 squares from the first tablet to the twelfth. The paving plans
// give the shape of each tablet, not the historic spacing of the rows.
const court=platforms.find(q=>q.kind==='terrace'&&!q.base)!
const ranks=['正一品','從一品','正二品','從二品','正三品','從三品','正四品','正五品','正六品','正七品','正八品','正九品']
export const rankStones=[-1,1].flatMap(s=>ranks.map((title,i)=>({
  x:court.x+s*9.57,z:court.b+5.39+i*2.76,title,
  width:.494,depth:.427,sill:.31-.017*(i%3),stone:.506+.009*(i%4)
})))
export const guardians:[number,number,number][]=findGround('guardians')[0].points.map(([x,z])=>[x,z,-Math.sign(x)*Math.PI*.5])
export const banquetRect={w:24.724,d:16.728,lift:.175}
export const banquetStairs=[-14.71,14.71].map(x=>({x,near:13.94,far:8.4,w:1.91}))
const throne=known('근정전')
const upperCourt=platforms.find(q=>q.kind==='terrace'&&q.base)!
const plinth=facade(throne)
export const burners=[-1,1].map(s=>({
  x:throne.center[0]+s*(plinth.bw*.5-.71),y:throne.platform,z:throne.center[1]+plinth.bd*.5-.653
}))
export const waterPots=[-1,1].map(s=>({
  x:upperCourt.x+s*(upperCourt.w*.5+1.21),y:firstTerrace,z:throne.center[1]+11.957
}))
// In the north garden the historic bridge lands on the island, not at the modern south path.
const gatewayDepth=known('광화문').depth
export function approach(v:number){return .038+.622*clamp(.5+v/gatewayDepth)}
export const gardenLevels=(t:number,b:number)=>[b,b-4.787,b-9.384,b-14.284,t]
export function plantedStep(z:number,t:number,b:number){
 return z>=b-4.787?.52:z>=b-9.384?.971:z>=b-14.284?1.436:1.89
}
export const gardenStones=grounds.filter(g=>g.kind==='basin'||g.kind==='rockery').map(g=>{
  const a=bounds(g.points),p=platforms.find(s=>s.kind==='garden')!
  return {...a,kind:g.kind,name:g.name,y:plantedStep(a.z,p.t,p.b),h:g.height!}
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
   return {s,x,z,w,z0,run,start,back,outer,front,extension,landing,wing,length:run+landing,
      angle:a+s*Math.PI/2,level:landing?1.157:0,n:Math.round((h-(landing?1.157:0))/.225)}
 })
}
export const libraryCourt=platforms.find(q=>q.kind==='libraryCourt')!
export const libraryStair=libraryCourt.ramps[0]
export const libraryCurbs=[-4.569,-1.576,1.576,4.569]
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
export const gateRailing=findGround('woldae')[0].balustrade!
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
