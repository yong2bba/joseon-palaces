import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {outerPoints} from './estates/survey.mjs'
import {barScale,m,rasterScale} from './coordinates.mjs'
import {buk,palace,scene,artifacts,dataDir} from './palace.mjs'
import {measure,measureGeometry,gwanghwamun,distance} from './survey.mjs'
import {auditDistances} from './distance-audit.mjs'
import {drawComparisons} from './scale-figure.mjs'
import {excavation} from './excavation.mjs'
import {kitchenSurvey} from './kitchen-survey.mjs'
import {measureRoofs} from './roof-survey.mjs'
import {records,ja} from './plan/measures.mjs'
const bs=JSON.parse(readFileSync(dataDir+'buildings.json'))
const {ring}=JSON.parse(readFileSync(dataDir+'grounds.json'))
const get=name=>bs.find(b=>b.name===name&&b.structure!=='corridor')
const avg=a=>a.reduce((s,v)=>s+Math.abs(v),0)/a.length
const pct=(a,b)=>(a/b-1)*100
const fmt=(a,d=2)=>a.toFixed(d), pair=(a,d)=>a.map(v=>fmt(v,d)).join(' × ')
if(buk){
const comparisonIds={광화문:170199440,흥례문:1583598361,유화문:279961013,근정문:279958876,근정전:170199428,사정문:381956863,사정전:170199423,
  천추전:170199439,만춘전:170199441,강녕전:170199477,경성전:170199424,연생전:170199416,응지당:170199464,연길당:170199444,교태전:279961704,함원전:170199463,흠경각:170199447,
  흥복전:810681793,경회루:170199469,수정전:170199467,비현각:170199443,계조당:1412675430,태원전:279963612,신무문:279963625,건춘문:279963624,향원정:842192001,자선당:170199448,자경전:170199400,집옥재:224707447,
  동십자각:236942291,장안당:279961004,곤녕합:279961005,함화당:279961008,집경당:279961009,경안문:279963616,건숙문:446786083}
const outlines=Object.fromEntries(Object.entries(comparisonIds).map(([n,id])=>[n,n==='광화문'?gwanghwamun():measure(id)]))
const surveys=Object.keys(comparisonIds).map(n=>{
  const b=get(n), s=outlines[n], rec=records[n]
  const [w,d]=[b.width,b.depth],raw=b.source.sheetSize.map(x=>x*m)
  const a=b.orientation*Math.PI/180
  const draw=[w,d].map((d,i)=>{
     const v=b.footprint.map(([x,z])=>i?Math.sin(a)*x+Math.cos(a)*z:Math.cos(a)*x-Math.sin(a)*z)
     return Math.max(...v)-Math.min(...v)
  })
  // For near-square outlines, preserve the direction of OSM's actual front edge.
  const frontFirst=Math.abs(Math.cos((s.angle+b.orientation)*Math.PI/180))>Math.SQRT1_2
  const outline=frontFirst?[s.w,s.d]:[s.d,s.w]
  let theta=(s.angle+(frontFirst?0:90))*Math.PI/180
  theta-=Math.PI*Math.round((theta+a)/Math.PI)
  const trace=s.points.map(([x,z])=>[(x-s.x)*Math.cos(theta)+(z-s.z)*Math.sin(theta),(z-s.z)*Math.cos(theta)-(x-s.x)*Math.sin(theta)])
  const published=rec?.front&&n!=='자경전'&&b.form!=='arch'?[rec.front,rec.side].map(seq=>seq.reduce((a,e)=>a+e,0)*ja):null
  const diff=(a,z)=>a.map((v,i)=>pct(v,z[i]))
  return {n,b,s,trace,draw,raw,published,outline,err:published&&diff(draw,published),cadErr:published&&diff(raw,published),osmErr:diff(draw,outline)}
})
excavation(bs)
const courts=kitchenSurvey(bs)
const allRoofs=await measureRoofs([...surveys,...courts.footprints])
const eaves=allRoofs.slice(0,surveys.length)
await drawComparisons(surveys,eaves)
const roofErr=eaves.flatMap(e=>e.err)
const comparable=surveys.filter(t=>t.published)
const err=comparable.flatMap(t=>t.err),cadErr=comparable.flatMap(t=>t.cadErr),osmErr=surveys.flatMap(t=>t.osmErr)
const spans=[
  ['광화문','흥례문'],['광화문','근정문'],['광화문','근정전'],['광화문','사정전'],['광화문','강녕전'],['광화문','교태전'],['광화문','경회루'],
  ['광화문','향원정'],['광화문','신무문'],['근정전','교태전'],['근정전','경회루'],['경회루','향원정'],['근정전','태원전'],['근정전','건춘문'],['향원정','신무문'],
  ['광화문','동십자각'],['광화문','건춘문'],['광화문','태원전'],['광화문','장안당'],
  ['건춘문','동십자각'],['신무문','동십자각'],['태원전','건춘문'],['태원전','동십자각']
].map(([a,b])=>{
 const [x,z]=get(a).center,[u,v]=get(b).center
 const value=Math.hypot(u-x,v-z),ref=distance(outlines[a],outlines[b])
 return {name:a+'–'+b,bar:value*barScale/m,value,ref,error:pct(value,ref)}
})
const perimeter=ring.reduce((s,[x,z],i)=>{let [u,v]=ring[(i+1)%ring.length];return s+Math.hypot(x-u,z-v)},0)
const area=ring.reduce((s,[x,z],i)=>{let [u,v]=ring[(i+1)%ring.length];return s+(x*v-z*u)*.5},0)
const count=structure=>bs.filter(b=>b.structure===structure).length
const gates=bs.filter(b=>b.structure==='gate')
const walls=bs.filter(b=>b.structure==='wall')
const kan=bs.reduce((s,b)=>s+(['wall','bridge','chimney'].includes(b.structure)?0:b.kan??b.bays[0]*b.bays[1]),0)
const sums={건물:count('hall')+count('pavilion')+count('tower')+count('service'),전각:count('hall'),누정:count('pavilion'),십자각:count('tower'),부속채:count('service'),문:gates.length,행각안문:gates.filter(g=>g.form==='inset'||g.survey?.sharedRoof).length,문이름확인:gates.filter(g=>g.name!=='미상').length,행각:count('corridor'),담장:walls.length,다리:count('bridge'),굴뚝:count('chimney'),일영대:count('sundial'),전체:bs.length,칸:kan,
  전체담선:fmt(walls.reduce((s,b)=>s+b.width,0)),내부담선:fmt(walls.filter(b=>b.area!=='궁성').reduce((s,b)=>s+b.width,0)),
  궁성중심둘레:fmt(perimeter),면적:fmt(area),A:bs.filter(b=>b.tier==='A').length,B:bs.filter(b=>b.tier==='B').length,C:bs.filter(b=>b.tier==='C').length}
const overview=spans.slice(0,9),additional=spans.slice(15)
const primary=spans.slice(0,15),mean=a=>avg(a.map(e=>e.error))
const maximum=a=>Math.max(...a.map(Math.abs))
const fort=walls.filter(b=>b.form==='fortress').reduce((s,b)=>s+b.width,0)
const sluices=walls.filter(b=>b.form==='sluice').reduce((s,b)=>s+b.width,0)
const degrees=Math.atan2(outlines.근정전.x-outlines.광화문.x,outlines.광화문.z-outlines.근정전.z)
for(const e of surveys){
    const x=e.s.x-outlines.광화문.x,z=e.s.z-outlines.광화문.z
    const c=Math.cos(degrees),s=Math.sin(degrees)
    e.offset=[e.b.center[0]-(c*x+s*z),e.b.center[1]-(c*z-s*x)]
    e.delta=Math.hypot(...e.offset)
}
// The original fitting log mentions the main axis without documenting
// individual weights. Exclude all nine radial observations conservatively.
const independent=spans.slice(overview.length)
const confirmed=new Set(['광화문–근정전','광화문–경회루','광화문–향원정'])
const selected=spans.map((e,i)=>({
   name:e.name,role:i<9?(confirmed.has(e.name)?'calibration':'axis-excluded'):'independent',
   later:i>=15,model:e.value,osm:e.ref,bar:e.bar,barError:pct(e.bar,e.ref),error:e.error
}))
const signed=n=>(n>0?'+':'')+fmt(n)
const missed=spans.filter(e=>Math.abs(e.error)>=3)
const table=items=>[
   '| 구간 | 축척 막대만 m | 막대 오차 % | 보정 후 m | OSM m | 보정 후 오차 % |',
   '|:---|---:|---:|---:|---:|---:|',
   ...items.map(e=>'| '+[e.name+(confirmed.has(e.name)?' ＊':''),fmt(e.bar),signed(pct(e.bar,e.ref)),fmt(e.value),fmt(e.ref),signed(e.error)].join(' | ')+' |')
].join('\n')
const allPairs=await auditDistances(surveys,bs,ring,barScale/m,selected)
const delta=surveys.map(e=>e.delta).sort((a,b)=>a-b)
const report=`# 북궐도형 축척 및 외곽 검산

`+`\`npm run check:scale\` 실행 시 다시 계산된다. 길이는 m, 면적은 ㎡, 오차는 비교값에 대한 부호 있는 백분율이다. 평균은 절댓값의 산술평균(MAPE)이다.

## 1. 축척 보정에 사용한 거리

- CAD 2,730 × 3,930화소에서 검은 막대의 0점 y=2350, 150m점 y=2940. 막대만 쓰면 ${fmt(barScale/rasterScale,6)}m/px. 남북 중심축을 0.0103 rad 정렬하고 1,400 폭 작업 격자로 옮겼다.
- 광화문–근정전·경회루·향원정(＊) 등을 참고해 단일 계수 ${fmt(m/barScale,5)}를 적용했다. 최종 ${fmt(m/rasterScale,6)}m/px(작업 격자 ${m}m). 당시 기록에 개별 가중치가 없어 광화문에서 잰 중심부·남북축 9구간을 모두 독립 검산에서 뺐다. 이 표의 보정 후 값은 적합 잔차다.
- © OpenStreetMap contributors, [ODbL 1.0](https://www.openstreetmap.org/copyright). data/osm-overpass*.json의 각 way에서 최소면적 직사각형 중심을 WGS84 지역 접평면으로 환산했다. 광화문은 양옆 계단을 뺀 육축의 네 모서리(0부터 6, 10, 20, 24번 점)를 썼다.

${table(overview)}

이 9구간의 평균 절대 오차율은 막대만 쓰면 ${fmt(avg(overview.map(e=>pct(e.bar,e.ref))))}%, 보정 뒤 ${fmt(mean(overview))}%다.

## 2. 독립 검산

보정에 참조한 구간 밖의 ${independent.length}개다. 같은 건물들이 여러 번 등장하며 통계적으로 독립인 표본을 뜻하지 않는다. 이 중 처음 15구간을 점검한 뒤 별도 추가한 마지막 8구간의 결과도 구분했다.

${table(independent)}

- 독립 ${independent.length}구간 평균 ${fmt(mean(independent))}%, 그중 나중에 추가한 8구간 평균 ${fmt(mean(additional))}%. 최대 절대 오차율 ${fmt(maximum(independent.map(e=>e.error)))}%.
- 두 표를 합친 ${spans.length}구간 평균 ${fmt(mean(spans))}%. 3% 미만 ${spans.length-missed.length}구간, 미달 ${missed.length}구간(${missed.map(e=>e.name+' '+signed(e.error)+'%').join(', ')}).
- [태원전·동십자각·신무문·향원정의 재판독](position-review.md)에서 중심을 CAD 화소로 역산해 확인했다. 현대 지도와 다른 곳은 옛 도면 안의 배치를 유지했다.

${allPairs}

## 주열과 현대 외곽

국립고궁박물관 국역 [궁궐지](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&start=212) 전자책의 주간을 각각 합산해 1자 ≈ 0.31m로 환산했다. 동·서퇴와 전·후퇴 포함. 자료에 정면 합계가 누락됐거나 상충하는 자선당·자경전, 정다각형, 육축과 문루가 다른 성문은 주열 오차 집계에서 제외했다. 원도 중심은 유지했다. ‘도면’은 위치 축척 보정 후 주열 보정 전, ‘모델’은 문헌·실측 주간으로 세부 조정한 값이다. **문헌을 사용해 보정한 부분의 잔차는 독립적인 측량 정확도가 아니다.** 자료 출전과 적용된 보정은 각 행의 source에 남겼다.

| 전각 | 도면 | 모델 | 문헌 주열 | 모델/문헌 오차 % | OSM 외곽 | 모델/OSM 차이 % | way |
|:--|--:|--:|--:|--:|--:|--:|--:|
${surveys.map(e=>'| '+[e.n,pair(e.raw),pair(e.draw),e.published?pair(e.published):'—',e.err?pair(e.err):'—',pair(e.outline),pair(e.osmErr),e.s.id].join(' | ')+' |').join('\n')}

문헌과 주열을 대조한 ${comparable.length}동 ${err.length}변의 평균 오차는 도면 ${fmt(avg(cadErr))}%, 모델 ${fmt(avg(err))}%, 보정 후 최대 ${fmt(Math.max(...err.map(Math.abs)))}%. 현대 OSM 사각형과의 평균 차이는 ${fmt(avg(osmErr))}%. OSM은 항공사진 처마·기단·익각을 함께 두른 것처럼 보이는 외곽도 있고, 집옥재는 여러 채가 한 외곽으로 묶여 있다. 주열로 간주해 건물을 늘리지 않았다.

응지당·연길당은 『궁궐지』 5칸 대신 도형과 발굴조사서의 4칸을 적용했다. [1995년과 2008년 발굴조사서 대조](excavation.md)에 8개 침전, 6개 정면과 뒤쪽 11개 건물·행각의 주간을 따로 정리했다.

## 처마 끝과 중심 위치

로컬 그림 \`artifacts/footprint-check.png\`에서 OSM과 모델을 각 중심에 맞춰 겹쳐 볼 수 있다. 이 그림에서만 위치를 맞춘다.

실제 근거리 건축 생성기의 기와 면 꼭짓점을 각 건물의 도리통·양통 방향으로 투영했다. 뒤에 덧붙은 별동은 표에 나열한 경우만 함께 쟀다. 처마선의 휨까지 포함한다. 용두·잡상·처마 바깥 서까래는 제외했다. OSM 도형은 처마·기단·주열 중 어느 선인지 구분돼 있지 않아 위와 같은 전체 표본을 두 번 대조했다. 결과가 가까운 쪽만 골라 합산하지 않았다.

위치는 광화문 중심을 일치시키고 현대 좌표를 광화문–근정전 기준으로 약 ${fmt(degrees*180/Math.PI,3)}° 회전한 뒤, 모델 주열 중심에서 OSM 사각형 중심을 뺀 값이다. +X는 동쪽, +Z는 남쪽이다. 양쪽 좌표를 맞추기 위해 추가로 크기나 변형을 적용하지 않았다.

| 건물 또는 측정 묶음 | 기와 면 외곽 | OSM | 두 변의 차이 % | 중심 ΔX, ΔZ | 중심 간격 |
|:---|---:|---:|---:|---:|---:|
${eaves.map((e,i)=>'| '+[e.group.join('·'),pair(e.size),pair(e.outline),pair(e.err),surveys[i].offset.map(x=>fmt(x)).join(', '),fmt(surveys[i].delta)].join(' | ')+' |').join('\n')}

기와 면과 OSM 외곽의 평균 차이는 ${fmt(avg(roofErr))}%, 최대 차이는 ${fmt(maximum(roofErr))}%다. 중심 간격은 중앙값 ${fmt((delta[Math.floor((delta.length-1)/2)]+delta[Math.floor(delta.length/2)])/2)}m, 최대 ${fmt(delta.at(-1))}m다. 묶어서 지어진 건물, 복원 전후 배치가 다른 터와 도면 외곽부에서는 OSM 사각형 중심이 역사 주열 중심과 크게 다르다. 개별 전각을 현대 좌표로 옮기는 용도로 쓰지 않았다.

${courts.summary(allRoofs.slice(surveys.length))}
## 수량 및 경계

${Object.entries(sums).map(([k,v])=>'- '+k+' '+v).join('\n')}

궁성 중심선은 문을 가로지르며 남북·동서 길이의 합과 다르다. 문을 뺀 성벽 ${fmt(fort)}m, 별도 수문 ${fmt(sluices)}m다. [경복궁 안내서](https://m.korea.kr/expertWeb/resources/files/data/document_file/2012/%EA%B2%BD%EB%B3%B5%EA%B6%81%EA%B0%80%EC%9D%B4%EB%93%9C.pdf)의 담장 2,404m와 차이 ${fmt(pct(perimeter,2404))}%(문과 수문을 뺀 성벽만 ${fmt(pct(fort,2404))}%), [사적 면적](https://www.auri.re.kr/publicationFileDirect.es?bid=research&list_no=2213&seq=1#page=44) 432,703㎡와 차이 ${fmt(pct(area,432703))}%. [고종조 중창된 경복궁 후원 규모 및 건축 구성에 관한 연구, 도 9](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=192&callmode=admin&catimage=&eclang=ko&start=16&um=s)의 신무문 남쪽 궁역 추정치 447,743㎡와의 차이는 ${fmt(pct(area,447743))}%다. 광화문 전면의 약 3,000㎡와 신무문 북쪽은 면적에서 제외했다. 사적 고시 경계, 실재 담장 길이와 역사 도면 폐곡선의 차이가 있어 크기 비교로만 썼다. 칸은 가로×세로에 반칸과 별도 집계(kan)를 반영한 평면 합계다. 두 층을 두 번 세지 않았다.
`
writeFileSync('data/scale.md',report)
console.table(spans.map(t=>[t.name,fmt(t.value),fmt(t.ref),fmt(t.error)]))
console.log(sums)
console.log('문헌 주열',comparable.length,'동 평균 오차(%) CAD',fmt(avg(cadErr)),'모델',fmt(avg(err)),'최대',fmt(Math.max(...err.map(Math.abs))),'OSM 외곽 차이',fmt(avg(osmErr)))
console.log('OSM 처마 외곽 차이',fmt(avg(roofErr)),'중심 간격 평균(%)',fmt(mean(spans)),'주요 15',fmt(mean(primary)),'추가 8',fmt(mean(additional)))
assert(comparable.length>=10&&independent.length>=3)
assert.equal(new Set(spans.map(e=>e.name)).size,spans.length)
console.log("독립 검산",independent.length,"구간 평균",fmt(mean(independent))+"% · 전체 절대 오차 3% 이상",missed.length,"구간")
assert(avg(err)<3&&avg(spans.map(t=>t.error))<3)
assert(bs.every(b=>b.width>0&&b.depth>0&&b.height>0&&b.source.cad.every(Number.isFinite)))
assert.equal(new Set(bs.map(b=>b.id)).size,bs.length)

}else{
 // Model grid and eaves are distinct. Record the source of each measurement
 // and never count a fitted pair or a moved gate as independent validation.
 const checks=JSON.parse(readFileSync(dataDir+'checks.json'))[palace]
 const osm=new Map(checks.osmFiles.flatMap(name=>JSON.parse(readFileSync('data/'+name)).elements)
   .filter(e=>e.type==='way'&&e.geometry||e.type==='relation'&&e.members?.some(m=>m.role==='outer'&&m.geometry)).map(e=>[e.id,e]))
 const records=new Map(bs.map(b=>[b.id,b]))
 const get=id=>{const b=records.get(id);assert(b,id);return b}
 assert.equal(records.size,bs.length)
 for(const b of bs){
   assert(b.name&&b.area&&b.id&&b.source.notes&&b.source.height&&b.source.column,b.id+' 근거')
   assert(b.width>0&&b.depth>0&&b.height>0&&b.center.concat(...b.footprint,b.orientation).every(Number.isFinite),b.id)
 }
 const metric=m=>{
   const raw=osm.get(m.osm)
   assert(raw,'OSM '+m.osm)
   const vertices=outerPoints(raw)
   return measureGeometry(m.corners?m.corners.map(i=>vertices[i]):vertices,m.osm,m.id)
 }
 const measured=new Map(checks.buildings.filter(m=>m.osm).map(m=>[m.id,metric(m)]))
 const surveys=checks.buildings.filter(m=>m.surface==='roof').map(m=>{
    const a=measured.get(m.id),outline=m.size??(m.swap?[a.d,a.w]:[a.w,a.d])
    return {n:m.id,b:get(m.id),selected:m.group??[m.id],outline}
 })
 const roofs=new Map((surveys.length?await measureRoofs(surveys):[]).map(r=>[r.n,r]))
 const buildings=checks.buildings.map(m=>{
    const b=get(m.id),a=measured.get(m.id)
    assert(b.existence==='surviving'||b.existence==='restored',b.id+' 현존·복원 여부')
    assert(m.role&&m.surface&&m.source,m.id+' 비교 기준')
    const ref=m.size??(m.swap?[a.d,a.w]:[a.w,a.d])
    // Measure the written polygon even when the geometry is a cross, L,
    // or quay. The axes, not a north-aligned bounding box, are compared.
    const aRad=b.orientation*Math.PI/180
    const polygon=[0,1].map(k=>{
       const edge=b.footprint.map(([x,z])=>k?Math.sin(aRad)*x+Math.cos(aRad)*z:Math.cos(aRad)*x-Math.sin(aRad)*z)
       return Math.max(...edge)-Math.min(...edge)
    })
    const model=m.surface==='roof'?roofs.get(m.id).size:polygon
    assert(ref.length===2&&ref.every(f=>f>0),m.id)
    return {...m,model,ref,error:model.map((v,i)=>pct(v,ref[i])),existence:b.existence}
 })
 const spans=checks.distances.map(m=>{
    const [a,b]=m.ids
    const ref=m.metres??distance(measured.get(a),measured.get(b))
    const p=get(a).center,q=get(b).center
    const model=Math.hypot(p[0]-q[0],p[1]-q[1])
    assert(Number.isFinite(ref)&&m.role&&m.source,m.ids)
    return {...m,model,ref,error:pct(model,ref)}
 })
 const outline=new Set(buildings.map(m=>m.id))
 const long=new Set(spans.filter(m=>m.ref>=100).map(m=>[...m.ids].sort().join('–')))
 assert(outline.size>=6&&long.size>=2,'궁궐별 건물 6곳과 100 m 이상 두 구간')
 const aggregate=v=>({count:v.length,mean:v.length?avg(v):null,maximum:v.length?Math.max(...v.map(Math.abs)):null,
                     outside:v.filter(n=>Math.abs(n)>=3).length})
 const summary={plan:aggregate(buildings.flatMap(m=>m.error)),distance:aggregate(spans.map(m=>m.error))}
 for(const role of new Set([...buildings,...spans].map(m=>m.role)))summary[role]={
   plan:aggregate(buildings.filter(m=>m.role===role).flatMap(m=>m.error)),
   distance:aggregate(spans.filter(m=>m.role===role).map(m=>m.error))}
 const count=field=>Object.fromEntries([...new Set(bs.map(b=>b[field]))].map(k=>[k,bs.filter(b=>b[field]===k).length]))
 const counts={total:bs.length,structures:count('structure'),tiers:count('tier'),existence:count('existence'),unknown:bs.filter(b=>b.name==='미상').length,
   wallLength:bs.filter(b=>b.structure==='wall').reduce((s,b)=>s+b.width,0),perimeter:ring.reduce((s,[x,z],i)=>{
     const q=ring[(i+1)%ring.length];return s+Math.hypot(q[0]-x,q[1]-z)},0)}
 const result={palace,scene,counts,summary,buildings,distances:spans}
 writeFileSync(artifacts+'scale.json',JSON.stringify(result,null,2)+'\n')
 console.table(buildings.map(m=>[m.id,m.role,m.surface,pair(m.model),pair(m.ref),pair(m.error)]))
 console.table(spans.map(m=>[m.ids.join('–'),m.role,fmt(m.model),fmt(m.ref),fmt(m.error)]))
 console.log(counts,summary)
}
