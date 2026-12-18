import type {V2} from '../plan'
import {land,pitch,stepPitch,detailedCell,terrainNormal} from '../land'
import type {Brush} from './brush'
import type {Tex} from './palette'

// Slice triangles (already cut to the shoreline and the walls) at the
// height-field grid lines. This avoids a polygon boolean per 2 m square.
type Point=V2
function split(face:Point[],axis:number,at:number){
   const low:Point[]=[],high:Point[]=[]
   const project=(p:Point)=>(axis===2?p[0]+p[1]:p[axis])-at
   let prev=face[face.length-1],a=project(prev)
   for(const p of face){
     const b=project(p)
     if(a*b<0){
       const k=a/(a-b)
       const q:Point=[prev[0]+k*(p[0]-prev[0]),prev[1]+k*(p[1]-prev[1])]
       low.push(q);high.push(q)
     }
     if(b<=0)low.push(p)
     if(b>=0)high.push(p)
     prev=p;a=b
   }
   return [low,high]
}
export function grade(g:Brush,points:Point[],triangles:number[][],lift:number|((z:number,x:number)=>number),col:number,tex:Tex,size:number){
  const index=new Map<number,number>()
  const vertex=([x,z]:Point)=>{
    const id=Math.round(x*10000)*50000000+Math.round(z*10000)
    let k=index.get(id)
    if(k===undefined){
       k=g.vertex([x,typeof lift==='number'?land(x,z)+lift:lift(z,x),z],terrainNormal(x,z),col,tex,x/size,-z/size)
       index.set(id,k)
    }
    return k
  }
  const emit=(poly:Point[])=>{
     if(poly.length<3)return
     const a=vertex(poly[0])
     let b=vertex(poly[1])
     for(let i=2;i<poly.length;i++){
        const c=vertex(poly[i])
        if(a!==b&&a!==c&&b!==c)g.face(a,c,b)
        b=c
     }
  }
  const slice=(poly:Point[],axis:number,left=0,d=pitch):void=>{
     if(poly.length<3)return
     let start=Infinity,end=-Infinity
     for(const p of poly){start=Math.min(start,p[axis]);end=Math.max(end,p[axis])}
     let rest=poly
     for(let v=Math.floor(start/d)*d;v<end;v+=d){
       const [part,next]=v+d>=end?[rest,[]]:split(rest,axis,v+d)
       rest=next
       if(part.length<3)continue
       if(axis===0)slice(part,1,v,d)
       else if(d===pitch&&detailedCell(left,v))slice(part,0,0,stepPitch)
       else{
          const [a,b]=split(part,2,left+v+d)
          emit(a);emit(b)
       }
     }
  }
  for(const [a,b,c] of triangles)slice([points[a],points[b],points[c]],0)
}
