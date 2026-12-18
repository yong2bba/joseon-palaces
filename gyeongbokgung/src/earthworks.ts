// The outlines on a scroll do not resolve the height of each field
// wall or the depth of an exposed rock. Store those interpretations
// together so the feet, camera and visible objects stay in agreement.
import {buk} from './edition'
import {flights,land} from './land'
import {bounds,grounds,len,mix,rad,type Ground,type V2} from './plan'
const {ceil,abs,min,max,sin,cos}=Math
function across(a:V2,b:V2){return Math.atan2(a[1]-b[1],b[0]-a[0])}
function foot(p:V2,u:number,v:number,angle:number):V2{
  const c=cos(angle),s=sin(angle)
  return [p[0]+u*c+v*s,p[1]-u*s+v*c]
}
function extent(q:Ground){
   const [a,b,c]=q.points,{x,z}=bounds(q.points)
   const angle=across(a,b),w=len(a,b),d=len(b,c)
   return {x,z,w,d,angle}
}
const all=buk?[]:grounds
export const levees=all.filter(q=>q.kind==='paddy')
export const plots=all.filter(q=>q.kind==='gardenStep').map(q=>({
   ...extent(q),h:q.height!,name:q.name??'화계'
}))
export const siteObjects=all.filter(q=>['chimney','fountain','spring','stele','target','cascade','outcrop','sculpture'].includes(q.kind)).map(q=>{
   const {x,z,w:dx,d:dz}=bounds(q.points)
   const w=q.width??(dx||.964),h=q.height??(q.kind==='fountain'?1.613:.78)
   const angle=(q.angle??0)*rad
   const d=dz||(q.kind==='sculpture'&&q.radius?2*q.radius:q.kind==='cascade'?4.72:q.kind==='target'?.234:q.kind==='stele'?.67:w)
   // Cascade coordinates describe the lip where the lower pool starts.
   const [cx,cz]=q.kind==='cascade'?foot([x,z],0,-d*.467,angle):[x,z]
   return {x:cx,z:cz,w,h,d,angle,y:(q.kind==='sculpture'||q.kind==='cascade')&&q.level!==undefined?q.level:land(cx,cz),g:q,kind:q.kind,name:q.name??'정원 경물',points:q.points}
})
function stairClear(x:number,z:number,margin:number){
   return flights.every(q=>{
      const u=x-q.x,v=z-q.z,c=cos(q.angle),s=sin(q.angle)
      const a=c*u-s*v,b=s*u+c*v
      return abs(a)>q.w*.5+margin||b< -margin||b>q.length+margin
   })
}
export const lines=all.filter(q=>['stoneBed','retaining','barrier','drain'].includes(q.kind)).flatMap(q=>
   q.points.slice(1).flatMap((b,i)=>{
      const a=q.points[i],l=len(a,b),angle=across(a,b),kind=q.kind
      const n=ceil(l/(kind==='barrier'?.866:1.227)),w=l/n
      const d=kind==='barrier'?.218:kind==='drain'||kind==='retaining'?q.width!:.459
      return Array.from({length:n},(_,k)=>{
         const t=(k+.5)/n,x=mix(a[0],b[0],t),z=mix(a[1],b[1],t)
         const h=q.height??.104
         const lo=land(...foot([x,z],-w/2,0,angle)),hi=land(...foot([x,z],w/2,0,angle))
         // Retaining stone is partly buried in the graded slope.
         const y=kind==='retaining'?q.level!:min(lo,hi),cap=kind==='retaining'?y+h:max(lo,hi)+h*(kind==='stoneBed'?.58:1)
         return {name:q.name??'화계',kind,x,z,w,d,h,angle,y,cap}
      }).filter(v=>kind!=='stoneBed'||stairClear(v.x,v.z,w*.5+.372))
   }))
export const boats=all.filter(q=>q.kind==='boat').map(q=>{
   const [a,b]=q.points,{x,z}=bounds(q.points)
   return {x,z,angle:across(a,b),w:len(a,b),d:q.width!,detail:q,covered:q.style==='canopy'}
})
export const labelledRocks=siteObjects.filter(q=>q.kind==='outcrop')

