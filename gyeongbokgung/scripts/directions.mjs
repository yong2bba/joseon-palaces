// Use the same free-space lattice, character radius, stair limits and no-go
// areas as play. Walk the full simplified polylines, including the final joints.
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {createServer} from 'vite'
import {PerspectiveCamera} from 'three'
import {artifacts,palace,select,buk} from './palace.mjs'
import {framing} from './view-cone.mjs'
const server=await createServer({appType:'custom',server:{middlewareMode:true,watch:null,hmr:false,ws:false,preTransformRequests:false}})
const use=name=>server.ssrLoadModule('/src/'+name+'.ts')
try{
 await select(server)
 const {Estate}=await use('navigation')
 const {destinations,searchPlaces}=await use('destinations')
 const {Directions,lengthOf}=await use('directions')
 const {Walk,start}=await use('walk')
 const {visits}=await use('stops')
 const {buildings,at}=await use('plan')
 const estate=new Estate(),walk=new Walk(estate),field=new Directions(estate)
 const camera=new PerspectiveCamera(54,1.6,.081,3740)
 const named=buildings.filter(b=>b.name!=='미상')
 const ids=new Set(destinations.map(v=>v.id))
 assert.equal(ids.size,destinations.length)
 for(const b of named)assert(ids.has(b.id),'이름 누락 '+b.id)
 const from=[start.x,start.z]
 for(const b of named)for(const text of b.survey?.eastName??[]){
   assert.equal(searchPlaces(text,from)[0]?.id,b.survey.eastName[0],'동면 당호 '+text)
 }
 let readings=0
 const selected=new Set(visits.map(v=>v.id))
 const frameCheck=[54,70].map(fov=>({fov,targets:0,rays:0,hits:0,mostBlocked:0,top:[]}))
 const owners=new Map()
 for(const b of named){
    if(b.survey?.eastName)owners.set(b.survey.eastName[0],b.id)
    if(b.survey?.alcove)owners.set(b.survey.alcove.name,b.id)
 }
 for(const place of destinations){
    if(place.hanja)readings++
    for(const s of [place.name,place.hanja].filter(Boolean)){
      assert(searchPlaces(s,from).some(v=>v.id===place.id),'찾을 수 없는 이름 '+place.id+' / '+s)
    }
    walk.visit(place)
    if(!buk)assert.equal(estate.sight(place.x,walk.y,place.z,place.yaw).id,place.id,'도착 지명 '+place.id)
    if(place.id==='사시향루'||place.id==='옥호루')assert.equal(estate.sight(place.x,walk.y,place.z,place.yaw).name,place.name)
    for(const fov of [54,70]){
      camera.fov=fov
      assert(walk.camera(camera,true),place.id+' 시야가 좁음')
      assert(estate.eye(walk.pivot(),camera.position.toArray())>.991,place.id+' 시점 간섭')
      if(selected.has(place.id))continue
      const owner=owners.get(place.id)??place.id
      const {blocked}=framing(estate,camera.position.toArray(),place.yaw,-camera.rotation.x,owner,walk.range)
      const r=frameCheck.find(q=>q.fov===fov)
      r.targets++;r.rays+=28;r.hits+=blocked
      if(blocked>r.mostBlocked){r.mostBlocked=blocked;r.top=[]}
      if(blocked===r.mostBlocked)r.top.push(place.id)
      if(place.id==='사시향루')assert.equal(blocked,0,'사시향루 앞 청휘문 기둥 간섭')
    }
 }
 // Look towards the same floor while going round the southern corner.
 const titles=[]
 if(buk)for(const [x,z] of [[24.866,-809.9],[25.1,-810.7],[26.5,-811],[27.7,-811.6],[28.91,-812.66],[29.2,-814],[29.3,-815],[29.4,-816]]){
   assert(!estate.blockedBy(x,z))
   const name=estate.sight(x,0,z,Math.atan2(24.866-x,z+816.026)).name
   if(titles.at(-1)!==name)titles.push(name)
 }
 if(buk)assert.deepEqual(titles,['옥호루','사시향루'])
 console.log({frameCheck})
 const summary={frameCheck,aroundCorner:titles,records:named.length,stops:visits.length,search:destinations.length,hanja:readings,tests:[]}
 const failures=[]
 for(const b of buildings.filter(v=>v.survey?.portico?.arcade)){
    const {buildingBase}=await use('land')
    const base=buildingBase(b)
    const goal=visits.find(q=>q.id===b.id)
    assert(field.setTarget([goal.x,goal.z]))
    let count=0
    for(const s of [-1,1])for(const [u,v] of [[11.2,10.79],[21.925,6.463],[22.199,-10.883],[1,13.699]]){
       const start=at(b,u*s,v)
       assert(estate.lowerWalk(...start,base)&&Number.isFinite(estate.walkY(...start,.258,base)),b.id+' 지층 '+[u*s,v])
       const route=field.route(start,base)
       assert(route.length>=2,'지층 출구 안내 '+[u*s,v])
       let [x,z]=start,y=base
       for(const [p,q] of route.slice(1)){
          ;[x,y,z]=estate.move(x,z,y,p-x,q-z)
          assert(Math.hypot(x-p,z-q)<.002,'지층 출구로 나가서 목적지까지 '+[u*s,v,x,p,z,q])
       }
       assert(Math.hypot(x-goal.x,z-goal.z)<.002)
       count++
    }
    summary.arcadeExits=count
 }
 const north=visits.find(v=>v.id==='신무문')
 const other={changdeokgung:['명정전','청의정'],changgyeonggung:['인정전','주합루'],deoksugung:['중명전','선원전'],gyeonghuigung:['자정전','양덕당']}
 const starts=buk?[['광화문 앞',from],['광화문 안',[0,-8]],['신무문 안',[north.x,north.z]]]:
    [[visits[0].id+' 앞',from],...other[palace].map(name=>{
       const {x,z}=visits.find(v=>v.id===name)
       return [name+' 앞',[x,z]]
    })]
 for(const [title,base] of starts){
    assert(field.setTarget(base))
    let total=0,far=0,count=0,longest='',tested=0
    for(const v of destinations){
       const path=field.route([v.x,v.z])
       assert.ok(path.length>=2,title+' → '+v.id+' 도보 경로 없음')
       const meters=lengthOf(path)
       total+=meters
       if(meters>far){far=meters;longest=v.id}
       count++
       for(let j=1;j<path.length;j++){
          for(const [a,b] of [[path[j-1],path[j]],[path[j],path[j-1]]]){
             const [x,,z]=estate.move(...a,estate.walkY(...a),b[0]-a[0],b[1]-a[1])
             if(Math.hypot(b[0]-x,b[1]-z)>.005)failures.push({title,id:v.id,a,b,at:[x,z]})
             tested++
          }
       }
    }
    const result={base:title,count,km:+(total/1000).toFixed(3),longest,meters:+far.toFixed(2),segmentsBothWays:tested}
    console.log(result)
    summary.tests.push(result)
 }
 console.log('경로 이탈',failures.length,failures.slice(0,4))
 mkdirSync(artifacts,{recursive:true})
 writeFileSync(artifacts+'directions.json',JSON.stringify({...summary,failures},null,2)+'\n')
 assert.equal(failures.length,0,'경로 단절')
}finally{await server.close()}
