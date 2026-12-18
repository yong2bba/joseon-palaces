// Sample actual walkable approaches on the same 35 cm lattice used by check:access.
// This file is not an alternate coordinate source. Changing a footprint moves its stop.
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {PerspectiveCamera} from 'three'
import {framing} from './view-cone.mjs'

export async function guide({server,dataDir='data/',estate,visits,h,hit,step,ox,oz,cols,rows,index,east,south,clear}){
  const {buildings,at,span,clamp}=await server.ssrLoadModule('/src/plan.ts')
  const {gradeAt}=await server.ssrLoadModule("/src/land.ts")
  const {Walk}=await server.ssrLoadModule('/src/walk.ts')
  const {terraceBase}=await server.ssrLoadModule('/src/sections.ts')
  const {stores}=await server.ssrLoadModule('/src/jars.ts')
  const {abs,min,max,hypot,atan2}=Math
  const walk=new Walk(estate),camera=new PerspectiveCamera(54,1.6,.081,3740)
  const legacy=dataDir==='data/'
  const entries={},skip=new Set(visits.map(v=>v.id))
  const trouble=[],close=[],indirect=[]
  function approach(b,parent=b.id){
    const {id,name,width,depth,height,structure,center}=b
    if(skip.has(id)||name==='미상')return
    const bridge=structure==='bridge',gate=structure==='gate'
    const neck=structure==='chimney',low=bridge||height<3.3
    const yAim=(b.survey?.datum??gradeAt(center))+(neck?terraceBase(b)+height*.47:bridge?.65:clamp(height*.52,1.4,4.337))
    const options=[],used=new Set()
    // Prefer looking along an axis. In a service court allow a diagonal or a
    // view across the narrow strip between walls. Check camera and head height.
    for(const side of [0,2,1,3]){
      const short=side%2!==0,n=side===0||side===1?1:-1
      const w=short?depth:width,d=short?width:depth
      const orient=short?10:side===0||bridge||gate?0:4.48
      const local=(u,v)=>short?at(b,v*n,u):at(b,u,v*n)
      const goal=clamp(max(height*1.423,w*.607)-3.3,bridge?4.265:3.718,24)
      const offsets=[0,.152,-.152,.309,-.309,.47,-.47,.677,-.677,.229,-.229,.398,-.398]
      for(const margin of [goal,goal*.779,goal*1.423,goal*.51,1.062,2.692,4.059,6.15,8.521,11.682,16,22,29,...(legacy?[]:[.65,1.63,2.23])]){
       for(const u of offsets){
        const k=index(...local(u*max(4.15,w),margin+d*.5))
        if(hit[k]!==1||used.has(k))continue
        used.add(k)
        const x=+east(k).toFixed(3),z=+south(k).toFixed(3),y=estate.walkY(x,z,.302)
        if(!Number.isFinite(y))continue
        const target=local(u*w*(abs(u)>.451?.47:.185),bridge?0:d*.5)
        const line=estate.eye([x,y+1.562,z],[target[0],yAim,target[1]],.045,parent)
        if(line<.997)continue
        const dx=target[0]-x,dz=target[1]-z,yaw=+atan2(dx,-dz).toFixed(5)
        const dist=hypot(dx,dz)
        const zoom=clamp(3.3+dist*.129,3.7,4.84)
        const tilt=clamp(atan2(y+1.76-yAim,dist+zoom),-.168,low?.227:.037)
        walk.visit({x,z,yaw,tilt,zoom})
        walk.camera(camera,true)
        const [ex,ey,ez]=camera.position.toArray()
        if(estate.eye([ex,ey,ez],[target[0],yAim,target[1]],.061,parent)<.996)continue
        const sideWeight=bridge&&w<d?-1.57:orient
        const coverage=(dist+walk.range)/max(height*1.16,w*.524,4.64)
        let cost=sideWeight+abs(1-margin/goal)*4.31+abs(u-.051)*5.165
          +max(0,1-coverage)*13.8+max(0,coverage-1.712)*2.2
          +max(0,3.68-walk.range)*3.4+max(0,2.92-walk.range)*6.7+(walk.cut?14:0)
          +max(0,.685-margin/dist)*11
        if(!Number.isFinite(estate.walkY(x,z,.526)))cost+=3.5
        if(estate.eye([x,y+1.59,z],[center[0],yAim,center[1]],.034,parent)<.994)cost+=2
        if(neck&&b.orientation===0&&side!==0)cost+=4
        const option={id,x,z,yaw,tilt:+tilt.toFixed(4),zoom:+zoom.toFixed(3),range:+walk.range.toFixed(3),cost,target:[target[0],yAim,target[1]]}
        options.push(option)
       }
      }
    }
    options.sort((a,b)=>a.cost-b.cost)
    if(!options.length){trouble.push(id);return}
    // Compare nearby options in both orientations. A wall or post next
    // to the camera should lose to an unobstructed, slightly shorter view.
    let first=Infinity
    const shortlist=[]
    const frame=v=>{
      // Back the zoom off a little in a narrow passage, so that
      // neither the doorway nor the neighbouring wall frames the view.
      let pick,score=Infinity
      for(const reduction of [0,.342,.747,1.067]){
         const zoom=reduction?+(v.range-reduction).toFixed(3):v.zoom
         if(zoom<2.787&&reduction)break
         walk.visit({...v,zoom})
         let loss=0,phone=0,hit=0,crossed=false
         for(const f of [54,70]){
            camera.fov=f
            walk.camera(camera,true)
            const eye=camera.position.toArray()
            const cone=framing(estate,eye,v.yaw,-camera.rotation.x,parent,walk.range)
            if(f===54)loss=cone.loss
            else phone=cone.loss
            hit=max(hit,cone.blocked)
            if(estate.eye(eye,v.target,.061,parent)<.996)crossed=true
         }
         camera.fov=54
         if(crossed&&reduction)continue
         const cost=v.cost+max(loss,phone)*1.147+.326*min(loss,phone)+max(0,hit-3)*.383+reduction*1.945+(crossed?11.83:0)
         if(cost<score){
            score=cost
            pick={...v,range:walk.range,cost,zoom}
         }
         if(hit===0&&!crossed)break
      }
      return pick
    }
    for(const v of options){
      if(v.cost>first+4.645)break
      const pick=frame(v)
      first=min(first,pick.cost)
      shortlist.push(pick)
    }
    shortlist.sort((a,b)=>a.cost-b.cost)
    let best=shortlist[0]
    for(const v of shortlist.slice(0,27)){
      if(v.cost>shortlist[0].cost+4.645)break
      const seen=estate.sight(v.x,estate.walkY(v.x,v.z),v.z,v.yaw)
      if(seen.id===id){best=v;break}
    }
    // In narrow courts the best visual framing can point to the back of
    // another building. Prefer a visible name and room for the camera, even
    // at an oblique angle. Only expand the expensive checks for these cases.
    if(!legacy&&(best.range<1.65||estate.sight(best.x,estate.walkY(best.x,best.z),best.z,best.yaw).id!==id)){
       let fallback=Infinity
       for(const v of options){
         if(v.cost>=fallback)break
         if(estate.sight(v.x,estate.walkY(v.x,v.z),v.z,v.yaw).id!==id)continue
         const pick=frame(v)
         const score=pick.cost+max(0,1.68-pick.range)*46
         if(score<fallback){fallback=score;best=pick}
       }
    }
    const {x,z,yaw,tilt,zoom,range}=best
    const seen=estate.sight(x,estate.walkY(x,z),z,yaw)
    if(seen.id!==id)indirect.push(id)
    if(range<1.65)close.push(id)
    entries[id]=[x,z,yaw,tilt,zoom]
  }
  for(const b of buildings){
     approach(b)
     const east=b.survey?.eastName
     if(east)approach({...b,id:east[0],name:east[0],width:b.depth,depth:b.width,orientation:90},b.id)
     const q=b.survey?.alcove
     if(q){
       const edges=span(b.grid[0]),u=(edges[q.bay]+edges[q.bay+1])*.5
       approach({...b,center:at(b,u),width:b.grid[0][q.bay],id:q.name,name:q.name},b.id)
     }
  }
  for(const s of stores){
     if(dataDir==='data/'&&s.name!=='동장고 남단')continue
     approach({...s.place,center:[s.x,s.z],width:s.w,depth:s.d,structure:'service',height:1.28,orientation:0})
  }
  writeFileSync(dataDir+'approaches.json','{\n'+Object.entries(entries).map(([key,pose])=>'  '+JSON.stringify(key)+':'+JSON.stringify(pose)).join(',\n')+'\n}\n')
  console.log({stops:Object.keys(entries).length+visits.length,close,indirect,trouble})
  assert.deepEqual(trouble,[],'다음 장소의 산책 지점 확인')
  if(!legacy){
     assert.deepEqual(indirect,[],'도착 직후 지명 확인')
     assert.deepEqual(close,[],'도착 직후 시야 확인')
  }
  // Run-length encode connected samples, with separate barriers for
  // drop-offs. Step transitions are verified in both directions.
  const runs=[],lips=[]
  let last=0
  const edge=(k,j,bit)=>{
     if(hit[j]!==1)return
     const a=[east(k),south(k)],b=[east(j),south(j)]
     if(abs(h[k]-h[j])<.0001){
       if(legacy)return
       // Both ends may be on the same level with a sliver of plinth,
       // a tree or an oblique pond edge between them. The broad phase
       // includes nearby shapes for at least 1.09 m past the cell.
       const cell=estate.cell(...a)
       if(!cell.solids.length&&!cell.floors.length&&!cell.water.length)return
     }
     if(!clear(estate,a,b,.284)||(!legacy&&!clear(estate,b,a,.284)))lips.push(2*k+bit)
  }
  for(let i=0;i<hit.length;){
    if(hit[i]!==1){i++;continue}
    const first=i
    while(hit[i]===1){
      edge(i,i+1,0)
      edge(i,i+cols,1)
      i++
    }
    runs.push(first-last,i-first)
    last=i
  }
  const layout={step,ox,oz,cols,rows,runs,lips}
  writeFileSync(dataDir+'paths.json',JSON.stringify(layout)+'\n')
  console.log('산책로',runs.length/2,'구간 ·',lips.length,'턱')
}
