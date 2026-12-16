// Compute a conservative, sampled reachability map with the real floor/obstacle functions.
// Green = connected to Gwanghwamun, gold = a raised floor on that route, red = isolated.
import {createServer} from 'vite'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import sharp from 'sharp'

const server=await createServer({appType:'custom',server:{middlewareMode:true,watch:null,hmr:false,preTransformRequests:false}})
try{
 const {stores}=await server.ssrLoadModule('/src/jars.ts')
 const {Estate}=await server.ssrLoadModule('/src/navigation.ts')
 const {clear}=await server.ssrLoadModule('/src/routes.ts')
 const {buildings,at,span}=await server.ssrLoadModule('/src/plan.ts')
 const {gateYards,rails,arches,bridge,interiorStairs,towerStair,banquetStairs,banquetIsland,jetty,banquetRect,raisedSpan,platforms,guardians,cheonrok,burners,waterPots,rankStones,libraryStair,stepsById,wells,waterShapes,isles}=await server.ssrLoadModule('/src/sections.ts')
 const {visits}=await server.ssrLoadModule('/src/stops.ts')
 const estate=new Estate()
 const radius=.319,step=.35,ox=-341,oz=-889,cols=1970,rows=2860,size=cols*rows
 const index=(x,z)=>Math.round((x-ox)/step)+cols*Math.round((z-oz)/step)
 const east=k=>ox+(k%cols)*step,south=k=>oz+Math.floor(k/cols)*step
 const h=new Float32Array(size),hit=new Uint8Array(size),queue=new Int32Array(size)
 let free=0
 for(let k=0;k<size;k++){
   h[k]=estate.walkY(east(k),south(k),radius)
   if(Number.isFinite(h[k]))free++
   else hit[k]=2
 }
 const start=index(0,-8)
 assert.equal(hit[start],0)
 let head=0,end=1
 queue[0]=start
 hit[start]=1
 while(head<end){
   const i=queue[head++]
   for(const t of [i-1,i+1,i-cols,i+cols]){
     if(hit[t]!==0)continue
     const diff=Math.abs(h[t]-h[i])
     if(diff>.58801)continue
     // Two stair treads may appear in one grid step. Check the height between them.
     if(diff>.294){
       const middle=estate.walkY((east(i)+east(t))*.5,(south(i)+south(t))*.5,radius)
       if(!(Math.abs(h[t]-middle)<=.294&&Math.abs(h[i]-middle)<=.294))continue
     }
     hit[t]=1
     queue[end++]=t
   }
 }
 const img=Buffer.alloc(size*3)
 for(let k=0;k<size;k++){
   const color=hit[k]===1?h[k]>.285?0xf2d594:0xdbe3ca:hit[k]===2?estate.waterAt(east(k),south(k))?0x4c8eb8:0x2d2f35:0xd05250
   img[k*3]=color>>>16;img[k*3+1]=color>>>8;img[k*3+2]=color
 }
 const gateFailures=[],north=[],unreached=[],isolatedGates=[],missedStops=[]
 let gateBays=0,openBays=0
 // Use both the five-centimetre survey and a continuous out-and-back
 // traversal. On a multi-bay gate, every passage has to work on its own.
 function cross(a,b){
   let [x,z]=a,y=estate.walkY(x,z,radius)
   if(!Number.isFinite(y))return false
   const dx=b[0]-x,dz=b[1]-z,n=Math.ceil(Math.hypot(dx,dz)/.0901)
   for(const dir of [1,-1]){
     for(let j=0;j<n;j++)[x,y,z]=estate.move(x,z,y,dir*dx/n,dir*dz/n)
     const q=dir>0?b:a
     if(Math.hypot(q[0]-x,q[1]-z)>.008)return false
   }
   return true
 }
 const gates=buildings.filter(b=>b.structure==='gate')
 const halls=buildings.filter(b=>['hall','service','pavilion','tower','sundial'].includes(b.structure))
 for(const b of gates){
   const k=index(...b.center)
   for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)img.set([255,195,27],(k+i+j*cols)*3)
   const xs=span(b.grid[0])
   const gaps=['arch','moon','postern'].includes(b.form)?arches(b).map(([x])=>x):xs.slice(1).map((u,i)=>(u+xs[i])/2)
   const d=b.depth*.5+Math.max(.58,b.platform*2.5+.5)
   const wall=['신무문','광무문','계무문'].includes(b.name)
   if(wall)north.push(b.name)
   for(const [bay,u] of gaps.entries()){
     const a=at(b,u,-d),q=at(b,u,d),key=b.id+' '+(bay+1)
     gateBays++
     const line=clear(estate,a,q,radius),walk=cross(a,q)
     if(line&&walk)openBays++
     if(line===wall||walk===wall)gateFailures.push(key)
     if(![-1,0,1].some(s=>hit[index(...at(b,u,s*d))]===1))isolatedGates.push(key)
   }
 }
 for(const b of halls){
   let seen=false
   for(const side of [-1,1])for(let i=0;i<=12;i++){
     const t=i/12-.5
     for(const offset of [1,1.6,2.5]){
       for(const [u,v] of [[t*b.width,side*(b.depth*.5+offset)],[side*(b.width*.5+offset),t*b.depth]]){
         if(hit[index(...at(b,u,v))]===1)seen=true
       }
     }
   }
   if(!seen)unreached.push(b.id)
 }
 // At least one approach to every well must be walkable from the gate.
 // Also reject a footprint occupied by another structure or a planted tree.
 const wellApproaches={}
 for(const q of wells){
    const {x,z,rim:r,name}=q
    assert.equal(estate.blockedBy(x,z),name,name+' 중심의 충돌')
    let samples=0
    for(let k=0;k<16;k++){
       const theta=Math.PI*k/8,d=r+.951
       const a=x+Math.sin(theta)*d,b=z+Math.cos(theta)*d
       if(hit[index(a,b)]===1&&Number.isFinite(estate.walkY(a,b,radius)))samples++
    }
    assert(samples,name+'에 접근 불가')
    wellApproaches[name]=samples
 }
 const pondChecks=waterShapes.map(lake=>{
    for(let i=1;i<9;i++)for(let j=1;j<9;j++){
       const x=lake.l+lake.w*i/10,z=lake.t+lake.d*j/10
       if(estate.blockedBy(x,z)==='물가')return lake.g.name
    }
    throw Error('수면 충돌 없음 '+lake.g.name)
 })
 for(const stop of visits){
    if(hit[index(stop.x,stop.z)]!==1||!Number.isFinite(estate.walkY(stop.x,stop.z)))missedStops.push(stop.id)
 }
 // Continuous crossings exercise the real substepping and cliff limits in
 // both directions, including stairs too steep to sample well on this grid.
 const crossings={}
 function verify(name,from,to,peak,stride=.121){
    const a=estate.walkY(...from),b=estate.walkY(...to)
    assert(Number.isFinite(a+b),name+' 시작·끝 '+[a,b])
    const dx=to[0]-from[0],dz=to[1]-from[1]
    const n=Math.ceil(Math.hypot(dx,dz)/stride)
    let [x,y,z]=[from[0],a,from[1]],high=a
    for(const dir of [1,-1]){
      for(let i=0;i<n;i++){
         ;[x,y,z]=estate.move(x,z,y,dir*dx/n,dir*dz/n)
         high=Math.max(high,y)
      }
      const target=dir===1?to:from
      assert(Math.hypot(x-target[0],z-target[1])<.008,name+' 단절 '+[x,y,z]+' → '+target)
    }
    assert(Math.abs(high-peak)<.004,name+' 최고점 '+high)
    crossings[name]=+high.toFixed(3)
 }
 for(const u of [-8.06,0,8.06])verify('광화문 '+u,[u,101],[u,-19],u===0?.698:.66)
 const front=platforms.find(p=>p.kind==='woldae')
 const approach=front.ramps.find(p=>p.kind==='drive')
 assert.equal(front.ramps.filter(p=>p.kind==='plain'&&p.n===6).length,2)
 for(const r of rails.filter(r=>r.z>0)){
    for(let j=0;j<20;j++){
       const z=r.z+r.w*(j/19-.5)
       assert.equal(estate.blockedBy(r.x,z),'광화문 월대 난간')
    }
    assert.equal(estate.blockedBy(Math.sign(r.x)*(approach.w/2-.233),approach.z+approach.length-.39),'어도 소맷돌')
 }
 for(const id of ['흥례문','근정문']){
   const b=buildings.find(k=>k.id===id),xs=span(b.grid[0])
   for(let i=1;i<xs.length;i++){
     const u=(xs[i]+xs[i-1])*.5
     const {north,z}=gateYards.find(g=>g.id===id)
     const lip=b.platform-estate.walkY(b.center[0]+u,z-.001)
     assert(lip>.125&&lip<.244,id+' 안마당 문턱 '+lip)
     verify(id+' '+i,at(b,u,8.61),at(b,u,north-b.center[1]-.52),b.platform+(i===2?.044:0),i===2?.004:.121)
   }
 }
 for(const u of [-3,0,3])verify('집옥재 '+u,[libraryStair.x+u,libraryStair.z+4],[libraryStair.x+u,libraryStair.z-2.5],libraryStair.top)
 for(const {x,z} of burners)assert.equal(estate.blockedBy(x,z),'향로')
 for(const {x,z} of waterPots)assert.equal(estate.blockedBy(x,z),'드므')
 assert.equal(rankStones.length,24)
 for(const {x,z} of rankStones)assert.equal(estate.blockedBy(x,z),'품계석')
 assert.equal(cheonrok.length,4)
 for(const {x,z} of cheonrok)assert.equal(estate.blockedBy(x,z),'천록상')
 for(const [x,z] of guardians)assert.equal(estate.blockedBy(x,z),'해태상')
 for(const b of buildings.filter(k=>k.form==='corner')){
   const {landing,ramp:{x,z,angle,length:l}}=towerStair(b)
   verify(b.id,[x+Math.sin(angle)*(l+.41),z+Math.cos(angle)*(l+.41)],landing,b.platform)
 }
 const q=platforms.find(p=>p.kind==='garden')
 for(const x of new Set(q.ramps.map(r=>r.x)))verify('아미산 '+x,[x,q.b+1.48],[x,q.t+2.36],q.y)
 const flights=(title,ramps)=>{
   for(const [i,s] of ramps.entries()){
     const p=v=>[s.x+v*Math.sin(s.angle),s.z+v*Math.cos(s.angle)]
     verify(title+' 계단 '+(i+1),p(s.length+.371),p(-.317),s.top)
   }
 }
 for(const s of platforms)if(s.kind==='bo-gye'||s.kind==='terrace')flights(s.name,s.ramps)
 for(const {name,ramps} of platforms.filter(x=>x.kind==='terrace')){
    const s=ramps.find(q=>q.kind==='carved')
    // The former straight x=2 test path intersects the inner cheek stones.
    assert.equal(estate.blockedBy(2,s.z+.296),'월대 소맷돌')
    assert.equal(estate.blockedBy(-1,s.z+.325),'월대 소맷돌')
    for(const dx of [-2.31,-.76,.76,2.31]){
      verify(name+' 남면 '+dx,[s.x+dx,s.z+s.length+.532],[s.x+dx,s.z-.443],s.top)
    }
 }
 for(const id of ['사정전','강녕전','교태전','수정전','자선당','비현각','계조당','태원전','영사재','자경전','복안당','협경당','선원전','내재실','동진설청','서진설청','배위청','문경전','회안전','흥복전','함화당','집경당','연생전','경성전','응지당','연길당'])flights(id,stepsById.get(id))
 for(const b of buildings.filter(k=>k.form==='office'||k.form==='kitchen'))flights(b.id,stepsById.get(b.id))
 const manse=buildings.find(b=>b.id==='만세문')
 for(const s of [-1,1])verify('만세문 '+s,at(manse,s*1.214,4.351),at(manse,s*1.214,-4.351),manse.platform)
 const shrine=buildings.find(b=>b.id==='태원전')
 verify('경안문에서 태원전까지',at(shrine,.325,34.45),at(shrine,.325,6.612),shrine.platform)
 for(const [name,front,index,back] of [['회안전',.142,28.439,-.119],['문경전',.214,35.08,-.071]]){
   const b=buildings.find(k=>k.id===name),near=b.depth/2+.595
   verify(name+' 남문부터 전면 복도',at(b,front,index),at(b,front,near),b.platform)
   verify(name+' 후면 복도',at(b,back,-near-3.712),at(b,back,-near),b.platform)
 }
 for(const b of buildings.filter(k=>k.form==='cloister')){
   const xs=span(b.grid[0]),s=b.orientation===0?-1:1
   const center=i=>(xs[i]+xs[i+1])/2
   const lane=at(b,center(0),s*b.depth*.25)
   assert.equal(estate.blockedBy(...at(b,center(0),-s*b.depth*.5)),b.id+' 바깥벽')
   if(xs.length>2)verify(b.id+' 통행',lane,at(b,center(xs.length-2),s*b.depth*.25),b.platform)
   verify(b.id+' 진입',at(b,center(Math.floor(b.bays[0]/2)),s*(b.depth*.5+.563)),at(b,center(Math.floor(b.bays[0]/2)),s*b.depth*.25),b.platform)
 }
 // Cross all steps without cutting diagonally through a jar.
 let jars=0
 for(const {rows,name} of stores){
    for(const r of rows)for(const u of r.units){
       assert.equal(estate.blockedBy(u.x,u.z),'장독',name+' 옹기 충돌')
       jars++
    }
    const last=rows.at(-1),f=rows[0]
    const s=Math.sin(f.a),c=Math.cos(f.a)
    // Choose an aisle between adjacent columns of vessels.
    let passed=false
    for(let k=0;k<68&&!passed;k++){
      const u=(k%2?1:-1)*Math.ceil(k/2)/68*(f.width-1.62)
      const pt=(q,v)=>[q.x+v*s+u*c,q.z+v*c-u*s]
      const a=pt(f,f.run/2+.383),b=pt(last,-last.run/2+.327)
      if(hit[index(...a)]!==1||hit[index(...b)]!==1||estate.walkY(...b)!==last.y||!clear(estate,a,b,.28))continue
      verify(name+' 장독대',a,b,last.y)
      passed=true
    }
    assert.ok(passed,name+' 장독 사이 통행')
 }
 // Verify the deck joins the shore in both directions. Cross the
 // physical seam, even where a corner falls between raster samples.
 const bridges=buildings.filter(b=>b.structure==='bridge')
 for(const b of bridges){
   const {length,angle}=bridge(b),[x,z]=b.center
   const end=s=>[x+s*(length*.5+.465)*Math.sin(angle),z+s*(length*.5+.465)*Math.cos(angle)]
   const a=end(-1),c=end(1)
   assert(clear(estate,a,c,radius),b.id+' 양안 이음')
   assert.equal(hit[index(x,z)],1,b.id+' 접근')
   verify(b.id,a,c,Math.max(b.height+(raisedSpan(b)?.052:0),estate.walkY(...a),estate.walkY(...c)))
 }
 // Across the middle bridge, through the open undercroft, onto
 // the first step of the western landing. The upper hall stays closed.
 const banquet=buildings.find(b=>b.id==='경회루')
 const middle=buildings.find(b=>b.id==='중석교')
 const crest=banquet.platform+banquetRect.lift
 const [gx,gz]=banquet.center
 const z=middle.center[1]
 for(const [id,bridge] of [['이견문','북석교'],['함홍문','중석교'],['자시문','남석교']]){
   const gate=buildings.find(b=>b.id===id),span=bridges.find(b=>b.id===bridge)
   assert.equal(gate.center[1],span.center[1])
   verify(id+'에서 '+bridge,[-59.2,gate.center[1]],[-77.11,gate.center[1]],bridge==='중석교'?banquet.platform:.31+(raisedSpan(span)?.052:0))
 }
 verify('경회루 동서',[-63.1,z],[jetty.r-.213,z],crest)
 verify('경회루 남북',[gx,banquetIsland.b-1],[gx,banquetIsland.t+1],crest)
 for(const d of [-1,1])verify('남석교 '+d,[-64.165,-400.188+d*1.84],[-77.63,-400.188+d*1.84],.31)
 for(const {x,near,far} of banquetStairs)assert.equal(estate.blockedBy(gx+x,gz+(near+far)/2),'경회루 누상계단')
 const sideFlights=[]
 for(const b of buildings.filter(b=>b.form==='arch')){
   const flights=interiorStairs(b)
   assert.equal(flights.length,2,b.name)
   for(const q of flights){
     const x=t=>q.s*(q.start+t*q.run)
     for(const t of [.076,.517,.925])assert.equal(estate.blockedBy(...at(b,x(t),q.z0)),b.id+' 육축계단')
     assert(q.w>2.9&&q.n>=17&&q.length>6&&q.z0<0)
     sideFlights.push({id:b.id,side:q.s,top:at(b,x(0),q.z0),toe:at(b,x(1),q.z0),treads:q.n,landing:q.landing})
   }
 }
 assert.equal(sideFlights.length,8)
 const report={
    crossings,bridges:bridges.length,sideFlights,jars,wellApproaches,pondChecks,islands:isles.length,
    step,radius,freeSamples:free,connectedSamples:end,connectedPercent:+(end*100/free).toFixed(3),
    gates:gates.length,gateBays,openBays,north,gateFailures,isolatedGates,
    buildings:halls.length,unreached,stops:visits.length,missedStops,
    trees:estate.planting.trees.length,shrubs:estate.planting.shrubs.length
 }
 console.log(report)
 mkdirSync('artifacts',{recursive:true})
 await sharp(img,{raw:{width:cols,height:rows,channels:3}}).png().toFile('artifacts/reach.png')
 writeFileSync('artifacts/reach.json',JSON.stringify(report,null,2)+'\n')
 assert.equal(north.length,3)
 assert.deepEqual(gateFailures,[],'문을 관통하는 통행 칸 또는 북쪽 경계 확인 필요')
 assert.deepEqual(isolatedGates,[],'고립된 문 확인 필요')
 assert.deepEqual(missedStops,[],'지도 방문 지점의 접근로 확인 필요')
 assert.deepEqual(unreached,[],'전각 주변 접근로 확인 필요')
 if(process.argv.includes('--guide')){
   const {guide}=await import('./waypoints.mjs')
   await guide({server,estate,visits,h,hit,step,ox,oz,cols,rows,index,east,south,clear})
 }
}finally{await server.close()}
