import {clamp,mix,rad,tau,smoothstep} from './measure'
export {clamp,mix,rad,tau,smoothstep} from './measure'
import {readRecords} from './records'
import {edition,entrance,buk} from './edition'
const {records,estate}=edition
export type V2 = [number,number]
export type V3 = [number,number,number]
export type Structure = 'gate'|'hall'|'pavilion'|'corridor'|'service'|'bridge'|'tower'|'wall'|'chimney'|'sundial'|'foundation'
export type Rect=[number,number,number,number]
// Relative to the building's centre and grade. A flight starts at its
// upper landing and runs outwards. These are also the walkable surfaces.
export interface CarvedStair {
  style:'injeong'|'myeongjeong'|'munjeong'|'juham'|'flight'|'cloud'|'arc'|'head'|'roll'|'junghwa'|'sungjeong'|'jajeong'
  border:number
  // Two inner stones separate the ceremonial strip from the side steps.
  inner?:[axis:number,width:number]
  panel?:[motif:'gate'|'injeong'|'upper'|'lower'|'jungGate'|'jungHigh'|'jungLow'|'jajeong',width:number,length:number,rises:number]
  // The edge of an animal can return over the top platform, or
  // project past the lowest step. These also bound the walking lanes.
  innerExtent?:[rear:number,front:number]
  outerExtent?:[rear:number,front:number]
  // Measured distance to each nosing from the landing. A buried
  // foundation stone can leave a shorter first rise above grade.
  section?:{edges:number[];rise:number}
  decorated?:number[]
}
export interface Tablet {frame:V2;field:V2;outline:V2;color:'gold'|'ink'|'white'}
export interface Court {
  across?:boolean
  raised?:number
  beds:[u:number,v:number,width:number,depth:number,top:number,courses:number,fall?:number][]
  flights:[u:number,v:number,turn:number,width:number,run:number,n:number,low:number,high:number,kind?:'plain'|'sill'|'incline'|CarvedStair][]
  blocks?:[u:number,v:number,width:number,depth:number,height?:number][]
  drive?:[u:number,v:number,width:number,depth:number,level:number][]
}
export interface Portico {
  arcade?:{soffit:number;pier:number;enclosed:Rect[];blocks:[u:number,v:number,width:number,depth:number,height:number][]}
  plinths?:[l:number,t:number,r:number,v:number,h:number][]
  slabs:Rect[];rooms:Rect[];posts:Rect[];rails:Rect[];head:number
  stairs:[number,number,number,number,number,number][]
}
export interface Building {
  id:string
  name:string
  hanja:string
  signboard?:string
  area:string
  palace?:string
  structure:Structure
  roof:'matbae'|'ujingak'|'paljak'|'samo'|'palmo'|'yukmo'|'none'|'tile-cap'|'metal'|'thatch'|'bamboo'|'board'|'flat'|'mansard'
  tier:'A'|'B'|'C'
  existence:'surviving'|'restored'|'lost'
  center:V2
  footprint:V2[]
  orientation:number
  width:number
  depth:number
  bays:V2
  grid:[number[],number[]]
  height:number
  platform:number
  columnHeight:number
  survey?:{portico?:Portico;outside?:1|-1;valley?:[crossing:string,through:boolean];railing?:'front'|'rear'|'three'|'full';passages?:V2;roofSize?:V2;openEnds?:[boolean,boolean];roofJoints?:[string|null,string|null];roofTurns?:[string|null,string|null];rooms?:string;alcove?:{name:string;hanja:string;bay:number};cookhouse?:string;sharedRoof?:string;roofAcross?:string;spire?:number;roofExtension?:string;crossWing?:string;upper?:V2;porch?:V2;eave?:number;upperBase?:number;upperCrown?:number;upperEave?:number;upperOverhang?:number;overhang?:number;
    court?:Court;storeEnd?:number;openTruss?:boolean;postBase?:number;datum?:number;abut?:1|-1;upperPost?:number;dapo?:1|2|3;innerDapo?:1|2|3;reach?:number
    deck?:{ends:V2;lift:number;rail?:number;span?:V2;spring?:number;waterDepth?:number}
    figures?:['master'|'monkey'|'horse'|'turned'|'low'|'high'|'bent'|'chest'|'ears'|'stripes'|'triangle'|'closed'|'curlBack',number,number,number][]
    leaves?:[width:number,height:number,rows:number][]
    dragon?:V3;oldDragon?:V3;crownDragon?:boolean;hipDragon?:number;tosu?:V3;crestDepth?:number;crestWidth?:number
    ridgeSection?:[centre:number,tip:number];vent?:[z:number,y:number,w:number,h:number]
    hipTimbers?:[width:number,depth:number,upper:number,run:number]
    canopy?:[joint:number,landing:number,lift:number];glaze?:number
    // Intercolumnar bracket clusters per bay, along the front and then the ends.
    verses?:[number,string,number,number][];stairGoing?:number[];eastName?:[string,string];boards?:[number,string,Tablet?][]
    stack?:{panel:0|1|2|3;pots:1|2}
    pierSpan?:number;panels?:number
    buyeon?:{count:number;sweep:number;up:number;span:number}
    tablet?:Tablet
    ganpo?:[number[],number[]];upperGanpo?:[number[],number[]]
    daechong?:V2;openBays?:V2;gateSteps?:[number,number,number,number,number,number][];postWidth?:number;up?:number;sweep?:number;inset?:number;gable?:number;cornerStair?:[number,number,number,number,number];stoneCourses?:number;figurines?:number;chwidu?:number;
    lowerFloor?:number;stoneShaft?:number;shaftRadius?:number;plinthRadius?:number;roofRadius?:number;corner?:number;purlin?:number;finialBase?:number}
  stories:number
  rank:number
  bracket:'dapo'|'jusimpo'|'ikgong'|'plain'
  form?:string
  ridge?:boolean
  open?:boolean
  kan?:number
  source?:{cad:V2;sheetSize:V2;notes:string;height:string;column:string;gunggwolji?:number}
}
// Free-standing outer terraces. The rectangle is local to the upper
// landing of the stair, the two heights refer to the palace datum.
export type Terrace=[left:number,back:number,right:number,front:number,bottom:number,top:number,courses:number]
export type Ground = {kind:string;points:V2[];profile?:number[][];flow?:number[];stone?:CarvedStair;terraces?:Terrace[];balustrade?:{posts:number;postHeight:number;foot:number;socket:V2;animal:number};name?:string;width?:number;radius?:number;level?:number;height?:number;shape?:string;style?:string;rim?:number;bucket?:boolean;midRatio?:number;angle?:number;tiers?:number;lanes?:number;facing?:number;count?:number}
export const buildings:Building[]=readRecords(records)
export const {ring,grounds,holes=[]}:{ring:V2[];grounds:Ground[];holes?:V2[][]}=JSON.parse(estate)
// Display and pathfinding bounds include the entry forecourts.
export const extent=bounds([...ring,...(edition.exterior??[]).flat()])
export const mapFrame=buk?
 {east:362,north:933,w:713,d:1062,fitW:635,fitD:960,cx:-21,cz:-405,panZ:-409,rx:360,rz:525}:
 {east:84-extent.l,north:84-extent.t,w:extent.w+168,d:extent.d+168,fitW:extent.w+42,fitD:extent.d+42,cx:extent.x,cz:extent.z,panZ:extent.z,rx:extent.w*.5+65,rz:extent.d*.5+65}
export const byId=new Map(buildings.map(b=>[b.id,b]))
export function known(id:string) {
  const b=byId.get(id)
  if(!b)throw new Error('도면에 없는 건물 '+id)
  return b
}
export function turn(a:number){return Math.atan2(Math.sin(a),Math.cos(a))}
export function len(a:V2,b:V2){return Math.hypot(a[0]-b[0],a[1]-b[1])}
export function hash(text:string){let h=2166136261;for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),16777619);return h>>>0}
export function random(seed:number){
  return ()=>{seed=seed+0x6d2b79f5|0;let t=Math.imul(seed^seed>>>15,1|seed);t^=t+Math.imul(t^t>>>7,61|t);return ((t^t>>>14)>>>0)/4294967296}
}
export function at(b:Building,u=0,v=0):V2{
  const a=b.orientation*rad,c=Math.cos(a),s=Math.sin(a)
  return [b.center[0]+c*u+s*v,b.center[1]-s*u+c*v]
}
export function local(b:Building,x:number,z:number):V2{
  const a=b.orientation*rad,c=Math.cos(a),s=Math.sin(a),u=x-b.center[0],v=z-b.center[1]
  return [c*u-s*v,s*u+c*v]
}
export function span(widths:number[]):number[]{
  const x0=-widths.reduce((s,w)=>s+w,0)*.5
  const a=[x0]
  for(const w of widths)a.push(a[a.length-1]+w)
  return a
}
export function inPoly(x:number,z:number,pts:V2[]){
  let inside=false
  for(let j=pts.length-1,i=0;i<pts.length;j=i++){
    const [x0,z0]=pts[j],[x1,z1]=pts[i]
    if((z0>z)!==(z1>z)&&x<(x1-x0)*(z-z0)/(z1-z0)+x0)inside=!inside
  }
  return inside
}
export function bounds(pts:V2[]){
  const xs=pts.map(p=>p[0]),zs=pts.map(p=>p[1])
  const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...zs),b=Math.max(...zs)
  return {l,r,t,b,x:(l+r)/2,z:(t+b)/2,w:r-l,d:b-t}
}
export const findGround=(kind:string)=>grounds.filter(g=>g.kind===kind)
export function nearest(x:number,z:number,heading:number,visible?:(b:Building)=>boolean){
  let best=Infinity,found=known(entrance.gate)
  for(const b of buildings){
    if(b.name==='미상'||b.structure==='wall'||buk&&b.structure==='bridge'&&b.tier==='C')continue
    const p=b.center,dx=p[0]-x,dz=p[1]-z
    const dist=Math.hypot(dx,dz)
    if(dist>200||b.structure==='chimney'&&dist>14)continue
    const [u,v]=local(b,x,z)
    const gap=Math.hypot(Math.max(0,Math.abs(u)-b.width*.5),Math.max(0,Math.abs(v)-b.depth*.5))
    const dot=(dx*Math.sin(heading)-dz*Math.cos(heading))/(dist+.0001)
    // The eastern and western plans name whole ranges of offices. Allow a
    // view of a long range from across its court if it is straight ahead.
    const range=b.structure==='corridor'&&!buk&&dot>.969&&b.hanja
    if(b.structure==='corridor'&&(gap>(range?36:11.4)||!b.hanja&&b.name.length>10))continue
    // Hold the gate while crossing its threshold. Outside, reward an
    // aligned sightline across a large forecourt or a pond.
    const angular=1-smoothstep(.69,.997,dot)
    let score=gap*(.58+angular*1.44+(1-dot)*.77)*(b.tier==='A'?.74:b.tier==='B'?1:1.4)
      +smoothstep(1,5,gap)*angular*7
      +(b.structure==='gate'&&b.form==='inset'?6*smoothstep(0,3,gap):0)+(b.structure==='service'?4:b.structure==='corridor'?b.hanja?4.8:7.5:0)
    if(!buk){
      if(range)score-=4.8*smoothstep(.969,.999,dot)
      score+=smoothstep(.17,1.12,gap)*Math.min(8,(1-dot)**2*6)
    }
    if(score<best&&gap>.3&&visible&&!visible(b))score+=29
    if(score<best){best=score;found=b}
  }
  return found
}
