import { readFileSync,existsSync } from 'node:fs'
// WGS84 tangent plane at 37.58° N. Variations over the site are below 0.01%.
const R=6378137, k=Math.PI/180, f=1/298.257223563, e2=f*(2-f), b=37.58*k
const q=1-e2*Math.sin(b)**2
const X=R*Math.cos(b)/Math.sqrt(q)*k, Z=R*(1-e2)/q**1.5*k
export const project=(lon,lat)=>[(lon-126.977)*X,(37.58-lat)*Z]
function read(path) {
  return existsSync(path)?JSON.parse(readFileSync(path,'utf8')).elements:[]
}
export const osm=new Map([...read('data/osm-overpass.json'),...read('data/osm-overpass-north.json')].filter(e=>e.type==='way' &&e.geometry).map(e=>[e.id,e]))
// Minimum bounding rectangle of a surveyed outline (convex hull edge is part of this set
// for the quadrilateral ways; also consider non-neighbour vertices for concave outlines).
export function measure(id,selection){
  const way=osm.get(id)
  return measureGeometry(selection?selection.map(i=>way.geometry[i]):way.geometry,id,way.tags?.name)
}
export function measureGeometry(geometry,id,name){
  const points=geometry.map(p=>project(p.lon,p.lat))
  let best
  for(let j=0;j<points.length;j++) for(let i=0;i<j;i++){
    const a=Math.atan2(points[i][1]-points[j][1],points[i][0]-points[j][0])
    const c=Math.cos(a),s=Math.sin(a)
    let u=points.map(([x,z])=>x*c+z*s), v=points.map(([x,z])=>z*c-x*s)
    let l=Math.min(...u),r=Math.max(...u),t=Math.min(...v),b=Math.max(...v)
    let w=r-l,d=b-t
    if(!best||w*d<best.area)best={id,name,w:Math.max(w,d),d:Math.min(w,d),angle:((a/k+(d>w?90:0)+270)%180)-90,x:((l+r)*c-(t+b)*s)/2,z:((l+r)*s+(t+b)*c)/2,area:w*d}
  }
  if(best)Object.defineProperty(best,'points',{value:points})
  return best
}
export const distance=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z)
export const gwanghwamun=()=>measure(170199440,[6,10,20,24])
if (process.argv[1]?.endsWith('/survey.mjs')){
  const g=gwanghwamun()
  for(let {id,tags} of osm.values()){
    if(!tags?.name||!tags?.building)continue
    const o=measure(id)
    if(Math.abs(o.x)>305||o.z>475||o.z< -477) continue
    console.log(id,tags?.name,...[o.w,o.d,o.angle,o.x-g.x,o.z-g.z,distance(o,g)].map(v=>v.toFixed(1)))
  }
}
