import records from '../data/buildings.json?raw'
import estate from '../data/grounds.json?raw'
export type V2 = [number,number]
export type V3 = [number,number,number]
export type Structure = 'gate'|'hall'|'pavilion'|'corridor'|'service'|'bridge'|'tower'|'wall'|'chimney'|'sundial'
export interface Building {
  id:string
  name:string
  hanja:string
  signboard?:string
  area:string
  structure:Structure
  roof:'matbae'|'ujingak'|'paljak'|'samo'|'palmo'|'yukmo'|'none'|'tile-cap'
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
  survey?:{roofJoints?:[string|null,string|null];roofTurns?:[string|null,string|null];rooms?:string;alcove?:{name:string;hanja:string;bay:number};cookhouse?:string;sharedRoof?:string;roofAcross?:string;spire?:number;roofExtension?:string;upper?:V2;porch?:V2;eave?:number;upperBase?:number;upperCrown?:number;upperEave?:number;overhang?:number;
    // Intercolumnar bracket clusters per bay, along the front and then the ends.
    verses?:[number,string,number,number][];stairGoing?:number[];eastName?:[string,string]
    pierSpan?:number;panels?:number
    buyeon?:{count:number;sweep:number;up:number;span:number}
    tablet?:{frame:V2;field:V2;outline:V2;color:'gold'|'ink'|'white'}
    ganpo?:[number[],number[]];upperGanpo?:[number[],number[]]
    daechong?:V2;openBays?:V2;gateSteps?:[number,number,number,number,number,number][];postWidth?:number;up?:number;sweep?:number;cornerStair?:[number,number,number,number,number];stoneCourses?:number;figurines?:number;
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
export type Ground = {kind:string;points:V2[];balustrade?:{posts:number;postHeight:number;foot:number;socket:V2;animal:number};name?:string;width?:number;radius?:number;level?:number;height?:number;shape?:string;style?:string;rim?:number;bucket?:boolean;midRatio?:number;tiers?:number;lanes?:number;facing?:number;count?:number}
export const buildings:Building[]=JSON.parse(records)
export const {ring,grounds}:{ring:V2[];grounds:Ground[]}=JSON.parse(estate)
export const byId=new Map(buildings.map(b=>[b.id,b]))
export function known(id:string) {
  const b=byId.get(id)
  if(!b)throw new Error('도면에 없는 건물 '+id)
  return b
}
export const rad=Math.PI/180, tau=Math.PI*2
export function clamp(x:number,a=0,b=1){return Math.min(Math.max(x,a),b)}
export function smoothstep(a:number,b:number,x:number){const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
export function mix(a:number,b:number,t:number){return a+(b-a)*t}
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
  let best=Infinity,found=known('광화문')
  for(const b of buildings){
    if(b.name==='미상'||b.structure==='wall'||b.structure==='bridge'&&b.tier==='C')continue
    const p=b.center,dx=p[0]-x,dz=p[1]-z
    const dist=Math.hypot(dx,dz)
    if(dist>200||b.structure==='chimney'&&dist>14)continue
    const [u,v]=local(b,x,z)
    const gap=Math.hypot(Math.max(0,Math.abs(u)-b.width*.5),Math.max(0,Math.abs(v)-b.depth*.5))
    if(b.structure==='corridor'&&(gap>11.4||!b.hanja&&b.name.length>10))continue
    const dot=(dx*Math.sin(heading)-dz*Math.cos(heading))/(dist+.0001)
    // Hold the gate while crossing its threshold. Outside, reward an
    // aligned sightline across a large forecourt or a pond.
    const angular=1-smoothstep(.69,.997,dot)
    let score=gap*(.58+angular*1.44+(1-dot)*.77)*(b.tier==='A'?.74:b.tier==='B'?1:1.4)
      +smoothstep(1,5,gap)*angular*7
      +(b.structure==='gate'&&b.form==='inset'?6*smoothstep(0,3,gap):0)+(b.structure==='service'?4:b.structure==='corridor'?b.hanja?4.8:7.5:0)
    if(score<best&&gap>.3&&visible&&!visible(b))score+=29
    if(score<best){best=score;found=b}
  }
  return found
}
