// Advance only the real parcel and vegetation managers on the walking
// route. Test the maximum displacement allowed by the 115 ms time cap,
// including turns. No renderer, vsync or artificial wait enters the CPU data.
import {createServer} from 'vite'
import {route} from './browser.mjs'
import {MeshBasicMaterial} from 'three'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {PerformanceObserver} from 'node:perf_hooks'

const vite=await createServer({appType:'custom',server:{middlewareMode:true,watch:null,hmr:false,preTransformRequests:false}})
const load=id=>vite.ssrLoadModule('/src/'+id+'.ts')
const maxStride=.115*3.02
// Tighten only the test scheduler. Production always uses the same 3 ms.
const stress=process.argv.includes('--stress')
const places=process.argv.includes('--places')
assert(!(places&&stress),'전체 목적지와 저예산 종주는 별도로 실행하세요.')
const budget=stress ? 0.35 : 3
const round=v=>+v.toFixed(3)
const time=()=>performance.now()
function stats(times){
  const a=times.slice().sort((a,b)=>a-b)
  return {samples:a.length,median:round(a[Math.floor((a.length-1)*.5)]),p95:round(a[Math.floor((a.length-1)*.95)]),max:round(a.at(-1)),above8:a.filter(t=>t>8).length}
}
try{
 const {Palace,reserve}=await load('render/parcels')
 const {Groves}=await load('render/groves')
 const {Estate}=await load('navigation')
 const {visits}=await load('stops')
 const {path}=await load('routes')
 const {buildings}=await load('plan')
 // Reproduce the browser's precomputed shared prototype cache before the
 // first parcel request. The serial preparation cost is reported separately.
 await load('render/site')
 const {Surface}=await load('render/surface')
 const {prepareShape}=await load('render/brush')
 const {templates}=await load('render/carvings/chisel')
 const start=time()
 for(const shape of templates){
    const g=new Surface(false)
    shape.make(g)
    prepareShape(shape,g.pack())
 }
 const shared={count:templates.length,serialMs:round(time()-start)}
 const light={material:new MeshBasicMaterial()}
 const estate=new Estate(),palace=new Palace(light),groves=new Groves(light,estate.planting)
 const busy=[],frames=[],jumps=[],starting=[],arrivals=[],misses=[]
 const overBudget=[],collections=[],walkCpu=[],mapCpu=[]
 let moving,metres=0,changes=0,prefetch=0
 function run(work,limit,log){
    if(work.done)return
    const cpu=places&&process.threadCpuUsage?.()
    const now=time()
    work.spend(limit)
    const end=time()
    log.push(end-now)
    if(cpu&&log!==starting){
      const {user,system}=process.threadCpuUsage(cpu)
      const samples=log===busy?walkCpu:mapCpu
      samples.push((user+system)/1000)
    }
    if(places&&end-now>8&&log!==starting)overBudget.push({start:now,end,walking:log===busy})
 }
 function move(x,z,trip=false){
    const now=time()
    const a=palace.synchronous,b=groves.synchronous
    const p=palace.update(x,z),g=groves.update(x,z,false)
    if(a!==palace.synchronous||b!==groves.synchronous)misses.push({x,z,trip,buildings:palace.synchronous-a,trees:groves.synchronous-b})
    if(p||g||trip){moving=reserve(palace,groves,x,z,false);changes++}
    if(!trip){
       if(!moving.done)prefetch++
       run(moving,budget,busy)
       frames.push(time()-now)
    }
 }
 function arrive(x,z,init=false){
    const now=time(),work=reserve(palace,groves,x,z,true)
    let ratio=0
    while(!work.done){
       run(work,init?6:5,init?starting:jumps)
       assert(work.progress>=ratio)
       ratio=work.progress
    }
    move(x,z,true)
    assert.equal(palace.ids().length,buildings.length)
    if(!init)arrivals.push(time()-now)
 }
 arrive(0,-8,true)
 if(places){
   // Alternate north and south to avoid testing only adjacent destinations.
   // Use the real collision solver and the same substeps as PalaceWalk.step.
   const {Walk}=await load('walk')
   const {destinations}=await load('destinations')
   const sorted=destinations.toSorted((a,b)=>a.z-b.z)
   const half=Math.ceil(sorted.length/2)
   const order=sorted.slice(0,half).flatMap((d,i)=>[d,sorted[i+half]]).filter(Boolean)
   assert.equal(new Set(order.map(d=>d.id)).size,destinations.length)
   const walk=new Walk(estate)
   walk.visit({x:0,z:-8,yaw:0})
   const cancelled=[],checked=[]
   // A time slice can cross a collection even when the generator yields
   // frequently. Keep the full wall times, and count overlaps separately.
   const observer=new PerformanceObserver(list=>collections.push(...list.getEntries()))
   observer.observe({entryTypes:['gc']})
   const advance=(count,angle)=>{
     const input={forward:Math.cos(angle),right:Math.sin(angle),fast:true,turn:0}
     for(let i=0;i<count;i++){
       for(let j=0;j<3;j++)walk.update(.115/3,input)
       move(walk.x,walk.z)
     }
   }
   for(const [i,d] of order.entries()){
     if(i%8===0){
       const active=palace.cells.map(c=>c.active),trees=[...groves.group.children]
       const work=reserve(palace,groves,d.x,d.z,true)
       work.spend(5)
       moving=reserve(palace,groves,walk.x,walk.z,false)
       palace.trim(walk.x,walk.z)
       assert(palace.cells.every((c,j)=>c.active===active[j]))
       assert(trees.length===groves.group.children.length&&trees.every((t,j)=>groves.group.children[j]===t))
       advance(6,Math.PI)
       cancelled.push(d.id)
     }
     arrive(d.x,d.z)
     walk.visit(d)
     advance(24,(i%8)*Math.PI/4)
     advance(18,(i%8+3)*Math.PI/4)
     checked.push(d.id)
     if(checked.length%100===0)console.log(checked.length,'/',order.length)
   }
   await new Promise(resolve=>setImmediate(resolve))
   collections.push(...observer.takeRecords())
   observer.disconnect()
   const overlap=walking=>overBudget.filter(s=>s.walking===walking&&collections.some(g=>
     g.startTime<s.end&&g.startTime+g.duration>s.start)).length
   const report={
     shared,note:'렌더링을 분리해 검색 목적지를 남북으로 번갈아 방문했다. 8회마다 첫 5ms 작업 뒤 취소하고 원래 장소에서 후진했다. 모든 도착 직후 8방향 중 하나로 빠르게 걷다가 방향을 바꿨다. 프레임당 115ms, 보행 준비 예산 3ms, 시간 단위 ms.',
     destinations:checked.length,cancellations:cancelled.length,records:buildings.length,
     metres:round(walk.distance),frames:frames.length,changes,misses,walkJobs:stats(busy),mapJobs:stats(jumps),mapCpu:stats(arrivals),
     gc:{note:'8ms 초과 구간 중 Node.js GC 관측 구간과 겹친 횟수. 전체 경과에서 빼지 않았다.',observations:collections.length,walking:overlap(true),map:overlap(false)},
     threadCpu:walkCpu.length?{note:'같은 준비 작업에서 현재 스레드가 사용한 CPU 시간. 벽시계 기준은 walkJobs·mapJobs다.',walking:stats(walkCpu),map:stats(mapCpu)}:null,
     checked,cancelled
   }
   console.log('검사 지점',checked.length,'취소',cancelled.length,'보행',report.metres,'m','미준비',misses.length)
   writeFileSync('artifacts/streaming-places.json',JSON.stringify(report,null,2)+'\n')
   assert.deepEqual(misses,[],'도착·취소 직후 구역 준비 지연')
 }else{
   let here=[0,-8]
   for(const [,...target] of route){
     for(const [x,z] of path(estate,here,target)){
        const [u,v]=here,dx=x-u,dz=z-v,dist=Math.hypot(dx,dz)
        const steps=Math.ceil(dist/maxStride)
        metres+=dist
        for(let i=1;i<=steps;i++)move(u+dx*i/steps,v+dz*i/steps)
        here=[x,z]
     }
   }
   for(const visit of [...visits,...visits.toReversed()])arrive(visit.x,visit.z)
   // Keep invalidating the order after just one yield. A generator that
   // restarts from scratch on every reorder can never complete this trip.
   const spot=visits.find(v=>v.id==='내소주방')
   let rescheduled=0
   for(;;){
      const work=reserve(palace,groves,spot.x,spot.z,true)
      if(work.done)break
      work.spend(0)
      assert(++rescheduled<20000,'순서를 다시 정한 뒤에도 진행 중이던 구역을 이어서 생성해야 합니다.')
   }
   assert(rescheduled>1)
   move(spot.x,spot.z,true)
   assert.equal(palace.ids().length,buildings.length)
   const report={
     shared,note:'Node.js에서 실시간 렌더링을 제외한 건물·수목 전환만 재생. 최대 보폭으로 경로를 따라 전진하고 지도 명소를 왕복했다. 작업 단위 하나와 GC는 목표 시간을 넘길 수 있다. 시간은 ms.',
     metres:round(metres),maxStride,walkBudgetMs:budget,changes,prefetch,misses,reorderedAfterEveryYield:{target:spot.id,rescheduled},
     startup:stats(starting),walkJobs:stats(busy),walkFrame:stats(frames),mapJobs:stats(jumps),mapCpu:stats(arrivals)
   }
   console.log(report)
   const output=stress?'artifacts/streaming-stress.json':'artifacts/streaming.json'
   writeFileSync(output,JSON.stringify(report,null,2)+'\n')
   assert.deepEqual(misses,[],'준비되지 않은 구역')
 }
}finally{await vite.close()}
