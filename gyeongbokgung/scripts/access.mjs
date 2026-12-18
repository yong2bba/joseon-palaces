// Compute a conservative, sampled reachability map with the real floor/obstacle functions.
// Green = connected to Gwanghwamun, gold = a raised floor on that route, red = isolated.
import {artifacts,buk,dataDir,select} from './palace.mjs'
import {createServer} from 'vite'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import sharp from 'sharp'

const server=await createServer({appType:'custom',server:{middlewareMode:true,watch:null,hmr:false,ws:false,preTransformRequests:false}})
try{
 await select(server)
 const {start:entry}=await server.ssrLoadModule('/src/walk.ts')
 const {buildingBase,flights:gardenFlights}=await server.ssrLoadModule('/src/land.ts')
 const {stores}=await server.ssrLoadModule('/src/jars.ts')
 const {Estate}=await server.ssrLoadModule('/src/navigation.ts')
 const {clear}=await server.ssrLoadModule('/src/routes.ts')
 const {buildings,at,span,extent}=await server.ssrLoadModule('/src/plan.ts')
 const {gateYards,rails,arches,bridge,interiorStairs,towerStair,banquetStairs,banquetIsland,jetty,banquetRect,raisedSpan,platforms,guardians,cheonrok,burners,waterPots,rankStones,libraryStair,stepsById,wells,waterShapes,isles}=await server.ssrLoadModule('/src/sections.ts')
 const {visits}=await server.ssrLoadModule('/src/stops.ts')
 const estate=new Estate()
 const radius=.319,step=.35
 const ox=buk?-341:Math.floor(extent.l-14),oz=buk?-889:Math.floor(extent.t-14)
 const cols=buk?1970:Math.ceil((extent.r+14-ox)/step),rows=buk?2860:Math.ceil((extent.b+14-oz)/step),size=cols*rows
 const index=(x,z)=>Math.round((x-ox)/step)+cols*Math.round((z-oz)/step)
 const east=k=>ox+(k%cols)*step,south=k=>oz+Math.floor(k/cols)*step
 const h=new Float32Array(size),hit=new Uint8Array(size),queue=new Int32Array(size)
 let free=0
 for(let k=0;k<size;k++){
   h[k]=estate.walkY(east(k),south(k),radius)
   if(Number.isFinite(h[k]))free++
   else hit[k]=2
 }
 const start=buk?index(0,-8):index(entry.x,entry.z)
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
 const gateFailures=[],closedSides=[],north=[],unreached=[],isolatedGates=[],missedStops=[]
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
   const wall=buk?['신무문','광무문','계무문'].includes(b.name):b.form==='shut'
   if(wall)north.push(b.name)
   for(const [bay,u] of gaps.entries()){
     const a=at(b,u,-d),q=at(b,u,d),key=b.id+' '+(bay+1)
     if(b.survey?.passages){
        const [first,count]=b.survey.passages
        if(bay<first||bay>=first+count){
           const name=estate.blockedBy(...at(b,u,0))
           assert.equal(name,b.id+' 협칸 벽')
           assert(!cross(a,q)&&!clear(estate,a,q,radius),key+' 벽체 관통')
           closedSides.push(key)
           continue
        }
     }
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
 if(buk){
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
 }else{
   // Check the centre of each surveyed flight in both directions,
   // including its joint with the landing. A hall door may close the
   // route at the very top. Stop on the upper tread in that case.
   for(const b of buildings)if(b.form==='hex'&&b.open){
      const cap=buildingBase(b)+b.platform
      for(const u of [-.24,0,.24])verify(b.name+' 마루 '+u,at(b,u,b.depth/2+1.41),at(b,u,-1.612),cap,.04)
      assert(estate.blockedBy(...at(b,0,-b.survey.upper[1]/2)).includes('난간'),b.name+' 뒤 난간')
   }
   for(const link of buildings.filter(b=>b.form==='screenRoad')){
      const hall=buildings.find(b=>b.id==='문정전')
      const peak=buildingBase(hall)+hall.platform
      for(const u of [-.247,0,.247])verify('문정전 내복도에서 문턱 '+u,at(hall,u,26),at(hall,u,5.46),peak,.042)
      for(const side of [-1,1])assert(estate.blockedBy(...at(link,0,side*link.depth/2)).startsWith(link.id),'복도 창살')
   }
   if(buildings.some(b=>b.id==='정양문'&&b.area==='통명전 터')){
      // Both ends and all 50 mm samples miss the 320 mm plinth corner.
      // A real 41 ms frame used to land on it and slide off course.
      const p=[254.135,44.72],q=[231.725,23.97]
      for(const [u,v] of [[p,q],[q,p]])assert(!clear(estate,u,v,.347),'정양문 남서 모서리')
   }
   for(const b of buildings.filter(v=>v.survey?.portico?.arcade)){
      const base=buildingBase(b),hi=base+b.platform
      for(const k of [-1,1]){
         const px=at(b,k*47.55*6/17,11.034)
         const gate=at(b,k*47.55*6/17,14.736)
         const under=at(b,k*47.55*6/17,12.867)
         assert.match(estate.blockedBy(...under),/난간/)
         assert.equal(estate.blockedBy(...under,.258,base),'')
         assert(Math.abs(estate.walkY(...px)-hi)<.01&&estate.lowerWalk(...px,base))
         assert(!estate.lowerWalk(...px,hi))
         assert(!clear(estate,px,gate)&&clear(estate,px,gate,.324,base),'지층과 회랑의 문턱을 구분')
         for(const [p,q] of [[gate,px],[px,gate]]){
            const [x,y,z]=estate.move(...p,base,q[0]-p[0],q[1]-p[1])
            assert(Math.hypot(x-q[0],z-q[1])<.001&&Math.abs(y-base)<.08,'지층 각주 사이 왕복')
         }
         const [x,y,z]=estate.move(...px,hi,gate[0]-px[0],gate[1]-px[1])
         assert(y===hi&&Math.hypot(x-gate[0],z-gate[1])>1.78,'회랑 난간')
         assert.equal(estate.blockedBy(...at(b,k*47.55*6.5/17,12.565),.258,base),b.id+' 지층 각주')
         assert(estate.eye([px[0],base+1.45,px[1]],[px[0],hi+.65,px[1]])<.54,'층간 카메라 간섭')
         assert(Math.abs(estate.floorAt(...px,undefined,base)-base)<.08,'지층 발 디딤')
      }
   }
   for(const [id,segments] of [
      ['구성헌',[[-.455,6.771,-.455,4.206],[-4.739,4.119,4.743,4.119],[-4.785,4.135,-4.785,-4.226],[4.785,4.135,4.785,-4.226]]],
      ['돈덕전',[[0,22.442,0,16.128],[-3.994,19.837,-.82,19.837],[3.994,19.837,.82,19.837],[-4.219,20.991,-.867,19.704],[4.219,20.991,.867,19.704],[-14.863,16.16,14.863,16.16],[-18.81,1.261,-14.36,1.261],[-14.36,8.592,-14.36,-6.753],[18.833,-1.255,14.42,-1.255],[14.42,4.001,14.42,-6.761],[3.381,-21.836,3.381,-18.015],[3.381,-18.015,-14.731,-18.015]]],
      ['중명전',[[-.052,15.036,-.052,9.681],[-9.213,9.703,9.222,9.703],[-9.188,9.768,-9.188,-7.759],[9.211,9.703,9.211,-9.831]]],
      ['정관헌',[[0,9.113,0,5.517],[-8.62,5.517,8.62,5.517],[-8.62,5.517,-8.62,-5.811],[8.62,5.517,8.62,-5.811]]]
   ]){
      const b=buildings.find(q=>q.id===id&&q.survey?.portico)
      if(!b)continue
      const high=buildingBase(b)+b.platform
      for(const [i,[x,z,u,v]] of segments.entries())verify(id+' 베란다 '+(i+1),at(b,x,z),at(b,u,v),high,.035)
      assert(estate.blockedBy(...at(b,0,0)).startsWith(id),id+' 몸채')
      const rail=id==='돈덕전'?[2.64,19.156]:[id==='구성헌'?2.427:2.949,b.depth/2]
      assert(estate.blockedBy(...at(b,...rail)).includes('난간'),id+' 전면 난간')
   }
   const jung=buildings.find(b=>b.id==='중화문'&&b.area==='중화전')
   if(jung){
      const wing=buildings.find(b=>b.area===jung.area&&b.form==='cloister')
      const level=buildingBase(wing)+wing.platform
      for(const sign of [-1,1]){
         const turn=at(jung,28.186*sign,-1.459)
         verify('중화문 남행각 '+sign,at(jung,11.138*sign,-1.459),turn,level,.027)
         verify('중화문 모서리 '+sign,turn,at(jung,28.186*sign,-13.607),level,.027)
         assert(estate.blockedBy(...at(jung,7.91*sign,2.907)).includes('곁담'),'중화문 곁담')
      }
   }
   const study=buildings.find(b=>b.id==='숭문당')
   if(study){
      const peak=buildingBase(study)+study.platform
      for(const u of [-.132,0,.132])verify('숭문당 목계에서 동퇴 북단까지 '+u,at(study,7.525,-3.419+u),at(study,-4.771,-3.419+u),peak,.033)
      verify('숭문당 남퇴',at(study,4.477,-3.419),at(study,4.477,3.783),peak,.028)
      for(const [u,v] of [[-.925,-4.378],[5.402,.743],[4.201,4.36]])assert(estate.blockedBy(...at(study,u,v)).includes('난간'),'숭문당 난간')
      assert(estate.blockedBy(...at(study,-.925,-2.487)).startsWith('숭문당'),'숭문당 뒷문')
   }
   for(const name of ['경춘전','환경전']){
      const b=buildings.find(b=>b.id===name)
      if(!b)continue
      const gc=name==='경춘전'
      const front=gc?5.429:4.992,back=gc?-5.431:-3.89
      const right=gc?10.53:10.19,left=gc?-11.373:-10.221
      const peak=buildingBase(b)+b.platform
      const walk=(label,x,z,u,v)=>verify(name+' '+label,at(b,x,z),at(b,u,v),peak,.043)
      walk('앞쪽 툇마루',left,front,right,front)
      walk('오른쪽 모서리',right,front,right,back)
      walk('왼쪽 모서리',left,front,left,back)
      if(gc){
         walk('배면',left,back,right,back)
         walk('목계',left,0,-14.792,0)
      }else{
         walk('동계',right,3.39,13.281,3.39)
         for(const s of [-1,1])walk('협칸 '+s,3.075*s,8.79,3.075*s,3.157)
      }
      assert(estate.blockedBy(...at(b,2,b.depth/2+1.284)).includes('난간'),name+' 난간')
      assert(estate.blockedBy(...at(b,0,0)).startsWith(b.id),name+' 실내')
   }
   const exterior=[...gardenFlights]
   if(gardenFlights.some(s=>s.stone)){
      const gate=buildings.find(b=>b.id==='숭정문')
      for(const row of gardenFlights.filter(q=>q.stone)){
         for(const k of [-1,1]){
            const u=row.stone.inner[0]*k,v=.847
            const x=row.x+u*Math.cos(row.angle)+v*Math.sin(row.angle)
            const z=row.z-u*Math.sin(row.angle)+v*Math.cos(row.angle)
            assert.equal(estate.blockedBy(x,z),'월대 소맷돌',row.name+' 석수')
         }
      }
      const hall=buildings.find(b=>b.id==='숭정전')
      for(const s of [-1,1]){
         const west=s<0
         // Go all the way around each inside corner without hopping
         // a column or crossing onto the court at a roof step.
         for(const r of [-1.395,1.007]){
            const u=(west?-29.199:31.841)+s*r
            const turn=at(hall,u,57.228+r),title=(west?'서':'동')+'월랑 '+r
            verify(title+' 숭정문에서 모서리',at(hall,10.17*s,57.228+r),turn,10.313,.038)
            verify(title+' 모서리에서 북단',turn,at(hall,u,west?-14.636:-17.441),west?15.773:15.394,.031)
         }
         assert(estate.blockedBy(...at(hall,16.743*s,60.018)).includes('바깥벽'),'숭정문 남면 화방벽')
      }
      // Both stone flights along all three axes, up to the sill or
      // across the bare landing. Check each handle and cheek separately.
      for(const k of [-1,0,1]){
         verify('숭정전 남계 두 단 '+k,at(hall,2.211*k,25.383),
            at(hall,2.211*k,k?9.488:7.581),buildingBase(hall)+(k?2.326:hall.platform),.031)
         if(!k)continue
         verify('숭정전 동서계 두 단 '+k,at(hall,k*22.375,13.781),at(hall,k*13.515,13.781),
           buildingBase(hall)+2.326,.031)
         for(const z of [18.927,23.997])for(const x of [1.238,3.101]){
            assert.equal(estate.blockedBy(...at(hall,x*k,z)),'월대 소맷돌','숭정전 상하월대 짐승돌')
         }
      }
      for(const [x,z] of hall.survey.court.blocks)
         assert(estate.blockedBy(...at(hall,x,z)).startsWith(hall.id),'숭정전 드므')
      const north=buildings.find(b=>b.id==='자정문')
      for(const u of [-3.88,-1.144,0,1.144,3.88])
        verify(north.id+' 지대석·팔단·뒷마당 '+u,at(north,u,9.765),at(north,u,-6.4),buildingBase(north)+north.platform,.038)
      const privy=buildings.find(b=>b.id==='자정전')
      for(const k of [-1,0,1]){
         const x=k*3.875
         verify('자정전 섬돌 '+k,at(privy,x,k?7.1:11.661),at(privy,x,4.622),17.358,.035)
         if(!k)continue
         const u=k>0?13.962:-13.905
         verify('자정전 월랑 안 '+k,at(privy,u,k>0?9.529:7.529),at(privy,u,-3.522),16.591,.037)
         verify('자정전 곁 석축 '+k,at(privy,12.001*k,5.175),at(privy,12.001*k,-3.521),16.591,.037)
         verify('자정전 측면 개방 행각 '+k,at(privy,12.063*k,-1.05),at(privy,6.933*k,-1.05),16.591,.037)
      }
      const portrait=buildings.find(b=>b.id==='태령전')
      const high=buildingBase(portrait)+portrait.platform
      for(const u of [-3.1,0,3.1])
         verify('태령전 앞 두 단 '+u,at(portrait,u,9.656),at(portrait,u,3.828),high,.041)
      verify('태령전 동쪽 두 단',at(portrait,10.809,-1.581),at(portrait,7.193,-1.581),high,.041)
      for(const f of stepsById.get(portrait.id)){
         const offset=(f.w-f.stone.border)*.5
         for(const k of [-1,1]){
            const x=f.x+Math.cos(f.angle)*k*offset+Math.sin(f.angle)*.273
            const z=f.z-Math.sin(f.angle)*k*offset+Math.cos(f.angle)*.273
            assert.equal(estate.blockedBy(x,z),'월대 소맷돌','태령전 소맷돌 16점')
         }
      }
      for(const u of [-4.543,0,4.543])
        verify(gate.id+' 두 축대와 석계 '+u,at(gate,u,21.553),at(gate,u,-9.132),buildingBase(gate)+gate.platform,.004)
   }
   for(const b of buildings)if(b.survey?.court||b.survey?.portico||b.survey?.railing){
      for(const f of stepsById.get(b.id))exterior.push({...f,name:b.id,base:buildingBase(b)})
   }
   for(const [i,f] of exterior.entries()){
      const {name,x,z,angle,length,top,bottom,base=0,n}=f
      const path=v=>[x+Math.sin(angle)*v,z+Math.cos(angle)*v]
      const from=path(length+.186),end=path(-.151)
      const to=Number.isFinite(estate.walkY(...end))?end:path(Math.min(.063,length/n*.467))
      const label=name+' 계단 '+(i+1)
      const lo=estate.walkY(...from),hi=estate.walkY(...to)
      assert(Math.abs(lo-base-bottom)<.294&&Math.abs(hi-base-top)<.236,label+' 계단참 '+[lo-base-bottom,hi-base-top])
      const peak=Math.max(...Array.from({length:127},(_,j)=>{
         const p=j/126
         return estate.walkY(from[0]+(to[0]-from[0])*p,from[1]+(to[1]-from[1])*p)
      }))
      verify(label,from,to,peak,.032)
   }
 }
 // Cross all steps without cutting diagonally through a jar.
 let jars=0
 for(const {rows,name,base} of stores){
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
      if(hit[index(...a)]!==1||hit[index(...b)]!==1||Math.abs(estate.walkY(...b)-(last.y+base))>.0001||!clear(estate,a,b,.28))continue
      verify(name+' 장독대',a,b,last.y+base)
      passed=true
    }
    assert.ok(passed,name+' 장독 사이 통행')
 }
 // Verify the deck joins the shore in both directions. Cross the
 // physical seam, even where a corner falls between raster samples.
 const bridges=buildings.filter(b=>b.structure==='bridge')
 for(const b of bridges){
   const {length,angle,lift}=bridge(b),[x,z]=b.center
   const end=s=>[x+s*(length*.5+.465)*Math.sin(angle),z+s*(length*.5+.465)*Math.cos(angle)]
   const a=end(-1),c=end(1)
   assert(clear(estate,a,c,radius),b.id+' 양안 이음')
   assert.equal(hit[index(x,z)],1,b.id+' 접근')
   verify(b.id,a,c,Math.max(buildingBase(b)+b.height+(raisedSpan(b)?lift:0),estate.walkY(...a),estate.walkY(...c)))
   if(b.survey?.deck)for(const side of [-1,1]){
      const offset=side*(raisedSpan(b)+b.width-.78)/4
      verify(b.id+' 협로 '+side,at(b,offset,-length/2-.465),at(b,offset,length/2+.465),buildingBase(b)+b.height)
      const end=at(b,0,(length/2-.001)*side)
      assert(Math.abs(estate.walkY(...end)-buildingBase(b)-lift-b.survey.deck.ends[side>0?1:0])<.002,b.id+' 어로 끝 높이')
   }
 }
 // Across the middle bridge, through the open undercroft, onto
 // the first step of the western landing. The upper hall stays closed.
 if(buk){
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
 }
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
 if(buk)assert.equal(sideFlights.length,8)
 const report={
    crossings,bridges:bridges.length,sideFlights,jars,wellApproaches,pondChecks,islands:isles.length,
    step,radius,freeSamples:free,connectedSamples:end,connectedPercent:+(end*100/free).toFixed(3),
    gates:gates.length,gateBays,openBays,...closedSides.length?{closedSides}:{},north,gateFailures,isolatedGates,
    buildings:halls.length,unreached,stops:visits.length,missedStops,
    trees:estate.planting.trees.length,shrubs:estate.planting.shrubs.length
 }
 console.log(report)
 mkdirSync(artifacts,{recursive:true})
 await sharp(img,{raw:{width:cols,height:rows,channels:3}}).png().toFile(artifacts+'reach.png')
 writeFileSync(artifacts+'reach.json',JSON.stringify(report,null,2)+'\n')
 if(buk)assert.equal(north.length,3)
 assert.deepEqual(gateFailures,[],'문을 관통하는 통행 칸 또는 북쪽 경계 확인 필요')
 assert.deepEqual(isolatedGates,[],'고립된 문 확인 필요')
 assert.deepEqual(missedStops,[],'지도 방문 지점의 접근로 확인 필요')
 assert.deepEqual(unreached,[],'전각 주변 접근로 확인 필요')
 if(process.argv.includes('--guide')){
   const {guide}=await import('./waypoints.mjs')
   await guide({server,dataDir,estate,visits,h,hit,step,ox,oz,cols,rows,index,east,south,clear})
 }
}finally{await server.close()}
