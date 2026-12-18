// Earthwork, in metres above each plan's local datum. These interpolated
// heights describe the historic layout and are not a surveyed DEM.
// The renderer, walker, camera and planting sample the same triangles,
// including the edges of the stepped terraces.
import {at,bounds,buildings,known,clamp,grounds,len,mix,rad,smoothstep,type Building,type Ground,type V2,type V3} from './plan'

const {min,max,floor,ceil,hypot,abs}=Math
const parts=grounds.filter(g=>['relief','grade','hill','bench'].includes(g.kind))
export const sloping=parts.length>0
export const pitch=2
const frame=sloping?bounds(parts.flatMap(q=>q.points)):bounds([[0,0]])
const apron=108
const x0=floor((frame.l-apron)/pitch)*pitch,z0=floor((frame.t-apron)/pitch)*pitch
const nx=ceil((frame.r+apron-x0)/pitch)+1,nz=ceil((frame.b+apron-z0)/pitch)+1
const rows=new Float32Array(nx*nz)
export const landEdge={l:x0,t:z0,r:x0+(nx-1)*pitch,b:z0+(nz-1)*pitch}

function interval(x:number,z:number,w:number,d:number,angle:number,fade:number,write:(u:number,v:number,index:number)=>void){
 const c=Math.cos(angle),s=Math.sin(angle)
 const left=(x-x0)/pitch,top=(z-z0)/pitch
 const rx=(abs(c)*w/2+abs(s)*d/2+fade)/pitch,rz=(abs(s)*w/2+abs(c)*d/2+fade)/pitch
 const a=max(0,ceil(left-rx)),b=min(nx-1,floor(left+rx)),e=max(0,ceil(top-rz)),f=min(nz-1,floor(top+rz))
 for(let j=e;j<=f;j++)for(let i=a;i<=b;i++){
    const dx=x0+i*pitch-x,dz=z0+j*pitch-z
    write(c*dx-s*dz,s*dx+c*dz,j*nx+i)
 }
}
const outside=(w:number,d:number,u:number,v:number)=>hypot(max(0,abs(u)-w/2),max(0,abs(v)-d/2))

// Cardinal bicubic interpolation through all the profile stations, with
// constant outer samples and a skirt to meet the ground outside the scene.
function cubic(f:(k:number)=>number,k:number,maxIndex:number){
 const x=clamp(k,0,maxIndex),i=floor(x),t=x-i
 const a=f(max(0,i-1)),b=f(i),c=f(min(maxIndex,i+1)),d=f(min(maxIndex,i+2))
 return b+.5*t*((c-a)+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))
}
function relief(g:Ground){
 const {x,z,w,d}=bounds(g.points),table=g.profile!,h=table.length-1,l=table[0].length-1
 if(!h||!l||table.some(q=>q.length!==l+1))throw Error('지형 격자 '+g.name)
 interval(x,z,w,d,0,apron,(u,v,k)=>{
    const a=(.5+u/w)*l,b=(.5+v/d)*h
    const y=cubic(j=>cubic(i=>table[j][i],a,l),b,h)
    rows[k]=max(0,y)*smoothstep(apron,0,outside(w,d,u,v))
 })
}
function applyProfile(g:Ground){
 const q=bounds(g.points),fade=g.radius??8,h=g.height!
 const [p,a,b]=g.points
 const w=b?len(p,a):q.w,d=b?len(a,b):q.d
 const angle=b?Math.atan2(p[1]-a[1],a[0]-p[0]):0
 interval(q.x,q.z,w,d,angle,fade,(u,v,k)=>{
    if(g.kind==='hill'){
       rows[k]+=h*smoothstep(1,0,hypot(2*u/w,2*v/d))
    }else{
       const y=g.kind==='grade'?mix(g.level??0,h,clamp(.5-v/d)):h
       rows[k]=mix(rows[k],y,smoothstep(fade,0,outside(w,d,u,v)))
    }
 })
}

for(const g of parts){
 if(g.kind==='relief')relief(g)
 else if(g.style!=='finish')applyProfile(g)
}

// Keep the broad terrain lattice sparse. Only those triangles touching
// a flight or a landing need the finer 25 cm survey of the earthwork.
const sub=8,edge=sub+1
export const stepPitch=pitch/sub
const cuts:(Float32Array|undefined)[]=[]
export function detailedCell(x:number,z:number){
 return cuts[floor((x-x0)/pitch)+nx*floor((z-z0)/pitch)]!==undefined
}
function sample(data:Float32Array,k:number,stride:number,t:number,s:number){
 const a=data[k],b=data[k+1],c=data[k+stride],d=data[k+stride+1]
 return t+s<=1?a+(b-a)*t+(c-a)*s:d+(c-d)*(1-t)+(b-d)*(1-s)
}
export function land(x:number,z:number){
  if(!sloping)return 0
  const u=(x-x0)/pitch,v=(z-z0)/pitch,i=floor(u),j=floor(v)
  if(i<0||j<0||i>=nx-1||j>=nz-1)return 0
  const k=i+nx*j,t=u-i,s=v-j
  const detail=cuts[k]
  if(detail){
     const a=t*sub,b=s*sub,m=floor(a),n=floor(b)
     return sample(detail,m+edge*n,edge,a-m,b-n)
  }
  return sample(rows,k,nx,t,s)
}

// A roof and its plinth are level even on a hillside. Cut and fill at
// the footprint, blending adjoining ranges symmetrically. Sample all
// centres first so rebuilding in a different order won't move the hill.
if(sloping){
 const weights=new Float32Array(nx*nz),levels=new Float64Array(nx*nz)
 const bed=(x:number,z:number,w:number,d:number,a:number,skirt:number)=>{
    const level=land(x,z)
    interval(x,z,w,d,a*rad,skirt,(u,v,k)=>{
       const gap=outside(w,d,u,v)
       const weight=smoothstep(skirt,.32,gap)**2
       weights[k]+=weight
       levels[k]+=level*weight
    })
 }
 for(const b of buildings)if(b.structure!=='wall'&&b.form!=='trestle'){
    const gate=b.structure==='gate',bridge=b.structure==='bridge'
    const delta=gate?1.2:bridge?.97:.7
    bed(...b.center,b.width+delta,b.depth+delta,b.orientation,gate?3.4:bridge?4:3.9)
 }
 for(const q of grounds)if(q.kind==='jarTerrace'){
    const {x,z,w,d}=bounds(q.points)
    bed(x,z,w+2,d+2,0,4)
 }
 for(let i=0;i<rows.length;i++)if(weights[i]){
    rows[i]=mix(rows[i],levels[i]/weights[i],min(1,weights[i]))
 }
}

// Where two adjacent courts share a surveyed change in elevation,
// preserve the finished grade even under the eaves of the gateway.
for(const g of parts)if(g.style==='finish'){
 if(g.kind==='grade'){applyProfile(g);continue}
 const {x,z,w,d}=bounds(g.points),fade=g.radius??3
 interval(x,z,w,d,0,fade,(u,v,k)=>{
    rows[k]=mix(rows[k],g.height!,smoothstep(fade,0,outside(w,d,u,v)))
 })
}

// Cut the banks around outdoor stairs before placing the treads. For
// a drawn but unsurveyed flight keep the midpoint of the surrounding
// land. The measured eastern and western landings carry their own datum.
export const flights=grounds.filter(g=>g.kind==='gardenFlight').map(q=>{
 const [end,start]=q.points,length=len(end,start)
 const angle=Math.atan2(end[0]-start[0],end[1]-start[1])
 const h=q.height!,n=q.count!,w=q.width!
 const bottom=q.level??.5*(gradeAt(start)+gradeAt(end)-h)
 return {kind:'plain' as const,x:start[0],z:start[1],length,w,n,bottom,top:bottom+h,angle,name:q.name!,stone:q.stone,terraces:q.terraces,bare:q.style==='bare',cut:q.radius??0}
})
if(flights.length){
 const weight=new Float32Array(rows.length),heights=new Float64Array(rows.length)
 for(const {x,z,w,length,angle,bottom,top} of flights){
    const cx=x+length*.5*Math.sin(angle),cz=z+length*.5*Math.cos(angle)
    interval(cx,cz,w,length,angle,8,(u,v,k)=>{
       const du=max(0,abs(u)-w/2),dv=max(0,abs(v)-length/2)
       const gap=hypot(du,dv)
       const t=smoothstep(7,1.15,gap)**2/(.027+du*du+dv*dv)
       // Clip the hillside under the risers. The landings return to a
       // horizontal surface just beyond the first and last stones.
       const y=mix(top,bottom,clamp(.5+v/length))-.063*smoothstep(1.4,0,dv)
       weight[k]+=t
       heights[k]+=y*t
    })
 }
 for(let k=0;k<rows.length;k++)if(weight[k]>0){
    rows[k]=mix(rows[k],heights[k]/weight[k],min(1,weight[k]*3.83))
 }
 const regions=new Set<number>()
 const range=(q:typeof flights[number])=>max(q.w/2,q.cut,...(q.terraces??[]).flatMap(([l,,r])=>[-l,r]))
 for(const f of flights){
    const {x,z,length,angle}=f
    interval(x+length*.5*Math.sin(angle),z+length*.5*Math.cos(angle),2*range(f),length,angle,f.terraces?15:7,
       (_,__,k)=>regions.add(k))
 }
 const profiles=flights.map(q=>({...q,c:Math.cos(q.angle),s:Math.sin(q.angle),range:range(q)}))
 for(const k of regions){
    const ox=x0+k%nx*pitch,oz=z0+floor(k/nx)*pitch
    const near=profiles.filter(({x,z,c,s,range,length,terraces})=>
       abs(c*(ox-x)-s*(oz-z))<range+6&&abs(s*(ox-x)+c*(oz-z)-length/2)<length/2+(terraces?14:6))
    if(!near.length)continue
    const data=new Float32Array(edge*edge)
    let changed=false
    for(let j=0;j<edge;j++)for(let i=0;i<edge;i++){
       const X=ox+i*stepPitch,Z=oz+j*stepPitch
       let y=sample(rows,k,nx,i/sub,j/sub),best=3
       let target=y
       for(const {x,z,w,length,bottom,top,c,s} of near){
          const u=c*(X-x)-s*(Z-z),v=s*(X-x)+c*(Z-z)
          const dv=max(0,-v,v-length)
          const gap=hypot(max(0,abs(u)-w*.5),dv)
          if(gap>=best)continue
          best=gap
          target=mix(top,bottom,clamp(v/length))-(.021+.06*smoothstep(.04,.72,length-v))*smoothstep(.72,0,dv)
       }
       if(best<3){
          changed=true
          y=mix(y,target,smoothstep(3,.64,best))
       }
       // A vertical granite terrace exposes the sides of all three
       // flights. Sink the earth inside the stone, including beneath
       // the steps. Fade the cut before meeting the rear landings.
       for(const {x,z,cut,length,bottom,top,c,s,terraces} of near)if(cut){
          const u=c*(X-x)-s*(Z-z),v=s*(X-x)+c*(Z-z)
          const influence=smoothstep(cut+1.191,cut-.026,abs(u))*smoothstep(-.764,-.425,v)*smoothstep(length+1.51,length,v)
          const cap=mix(top,bottom,smoothstep(-.238,.053,v))
          y=mix(y,terraces?min(y,cap):cap,influence)
          if(influence>0)changed=true
       }
       for(const {x,z,c,s,terraces} of near)if(terraces){
          const u=c*(X-x)-s*(Z-z),v=s*(X-x)+c*(Z-z)
          for(const [l,t,r,b,low,high] of terraces){
             if(v<t-.31||v>b+1.19||u<l-1.19||u>r+1.19)continue
             const outer=smoothstep(1.19,0,max(0,v-b,l-u,u-r))*smoothstep(t-.31,t+.09,v)
             // Keep the fill below the flags and return it into the
             // masonry where the vertical front of the wall is exposed.
             const cap=mix(high-.061,low-.056,smoothstep(b-.47,b-.07,v))
             y=mix(y,min(y,cap),outer)
             if(outer>0)changed=true
          }
       }
       data[i+j*edge]=y
    }
    if(changed)cuts[k]=data
 }
}

export function touchesSlope(l:number,t:number,r:number,b:number){
  if(!sloping||l>landEdge.r||t>landEdge.b||r<x0||b<z0)return false
  const right=min(nx-1,ceil((r-x0)/pitch)),bottom=min(nz-1,ceil((b-z0)/pitch))
  for(let j=max(0,floor((t-z0)/pitch));j<=bottom;j++)for(let i=max(0,floor((l-x0)/pitch));i<=right;i++)
    if(rows[j*nx+i])return true
  return false
}
export function terrainNormal(x:number,z:number):V3{
  const dx=land(x-1,z)-land(x+1,z),dz=land(x,z-1)-land(x,z+1)
  const l=hypot(dx,2,dz)
  return [dx/l,2/l,dz/l]
}
export function gradeAt(p:V2){return land(...p)}
export function buildingBase(b:Building){
  if(b.survey?.datum!==undefined)return b.survey.datum
  if(b.form==='trestle')return .5*(gradeAt(at(b,0,b.depth/2))+gradeAt(at(b,0,-b.depth/2)))
  return gradeAt(b.center)
}


// A continuous range has a horizontal eave and ridge even when a gate
// threshold is below its adjoining rooms. Use the fewest horizontal
// runs that keep the estimated adjustment of each post within 20 cm.
// Of these partitions, prefer the smallest total squared adjustment.
// Landing and platform elevations are never moved by this operation.
const lifts=new Map<Building,number>()
if(sloping)for(const first of buildings){
   if(!first.survey?.roofJoints||first.survey.roofJoints[0])continue
   const row:Building[]=[]
   let b=first
   for(;;){
      row.push(b)
      const next=b.survey?.roofJoints?.[1]
      if(!next)break
      b=known(next)
      if(row.includes(b))throw Error('행각 지붕 순환 '+b.id)
   }
   const h=row.map(buildingBase),choice=[{cost:0,from:0,level:0}]
   for(let i=1;i<=row.length;i++){
      let lo=h[i-1],hi=lo,sum=0
      let best={cost:Infinity,from:-1,level:0}
      for(let j=i-1;j>=0;j--){
         lo=min(lo,h[j]);hi=max(hi,h[j])
         if(hi-lo>.4)break
         sum+=h[j]
         const level=clamp(sum/(i-j),hi-.2,lo+.2)
         let cost=choice[j].cost+row.length
         for(let k=j;k<i;k++)cost+=(h[k]-level)**2
         if(cost<best.cost)best={cost,from:j,level}
      }
      choice[i]=best
   }
   for(let i=row.length;i>0;){
      const {from,level}=choice[i]
      for(let j=from;j<i;j++)lifts.set(row[j],level-h[j])
      i=from
   }
}
export const roofLift=(b:Building)=>lifts.get(b)??0
export function roofStep(b:Building,side:number){
   if(!sloping)return 0
   const id=b.survey?.roofJoints?.[side<0?0:1]
   if(!id)return 0
   const next=known(id)
   const delta=buildingBase(b)+roofLift(b)-buildingBase(next)-roofLift(next)
   return abs(delta)<.00001?0:delta
}

// Tile courses run horizontally. Split walls at a change in slope
// instead of turning a long hillside into one continuous steep roof.
// Collision, camera and mesh use these same horizontal runs.
export type WallRun={center:V2,width:number,base:number,foot:number}
const runs=new Map<Building,WallRun[]>()
export function wallRuns(b:Building){
 const cached=runs.get(b)
 if(cached)return cached
 const list:WallRun[]=[]
 const set=(start:number,end:number,low:number,high:number)=>{
   const center=at(b,(start+end)/2)
   // Keep at least most of the crest height on the uphill side.
   const base=b.survey?.datum??(high<.015?0:Math.round((high*.62+low*.38)*20)*.05)
   list.push({center,width:end-start,base,foot:min(-.079,low-base-.147)})
 }
 const count=ceil(b.width/1.55)
 const cross=(i:number)=>{
    const u=b.width*(i/count-.5)
    return [-.5,0,.5].map(s=>gradeAt(at(b,u,s*b.depth)))
 }
 let head=0,samples=cross(0)
 for(let i=1;i<=count;i++){
   const q=cross(i),all=samples.concat(q)
   if(i>head+1&&(max(...all)-min(...all)>.45||all.length>126)){
       set(b.width*(head/count-.5),b.width*((i-1)/count-.5),min(...samples),max(...samples))
       head=i-1
       samples=cross(head).concat(q)
   }else samples=all
 }
 set(b.width*(head/count-.5),b.width/2,min(...samples),max(...samples))
 runs.set(b,list)
 return list
}
