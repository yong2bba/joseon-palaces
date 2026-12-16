// Keep the measured polygons, including the millimetre residuals introduced
// when centres and corners were rounded independently in scripts/plan/kit.mjs.
// Each column compresses independently of the ordering of the object keys.
import type {Building,V2} from './plan'

type Columns=Record<string,unknown[]>
const mm=(value:number)=>Math.round(1000*value)
function corner(b:Building,j:number):V2{
   const [x,z]=b.center
   // For oblique or many-sided polygons, keep every vertex relative to
   // the centre. Do not re-compute outlines with platform-specific trig.
   if(b.orientation%90||b.footprint.length!==4)return [mm(x),mm(z)]
   const quarter=b.orientation/90
   const w=mm(quarter%2?b.depth:b.width),d=mm(quarter%2?b.width:b.depth)
   const i=(j-quarter+4)%4
   return [mm(x)+(i===0||i===3?-1:1)*Math.floor(w/2),mm(z)+(i<2?-1:1)*Math.floor(d/2)]
}

// Called only by the Vite config. Absent optional fields are null in
// the columns. The build checks every decoded field against the input.
export function packRecords(rows:Building[]){
   const keys=[...new Set(rows.flatMap(b=>Object.keys(b) as (keyof Building)[]))]
   return JSON.stringify(Object.fromEntries(keys.map(k=>[k,rows.map(b=>{
      if(k!=='footprint')return b[k]
      return b.footprint.map(([x,z],j)=>{
         const [u,v]=corner(b,j)
         return [mm(x)-u,mm(z)-v]
      })
   })])))
}

export function readRecords(text:string):Building[]{
   const data:Columns|Building[]=JSON.parse(text)
   if(Array.isArray(data))return data // Development server and CPU checks
   const columns=Object.entries(data)
   return data.id.map((_,i)=>{
      const fields:Record<string,unknown>={}
      for(const [k,values] of columns)if(values[i]!==null)fields[k]=values[i]
      const b=fields as unknown as Building
      for(const [j,p] of b.footprint.entries()){
         const [x,z]=corner(b,j)
         p[0]=(p[0]+x)/1000
         p[1]=(p[1]+z)/1000
      }
      return b
   })
}
