import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import sharp from 'sharp'
import {mapCoords,metres,sheet,source} from './coordinates.mjs'
import {distance} from './survey.mjs'

// Use every unordered pair. Neither the bands nor the OSM frame registration
// affects the model. Rotation/translation cancel out in every distance.
const fixed=x=>x.toFixed(2)
const compact=x=>+x.toFixed(4)
const median=a=>{
   const v=a.slice().sort((a,b)=>a-b)
   return (v[Math.floor((v.length-1)*.5)]+v[Math.floor(v.length*.5)])*.5
}
function stats(label,list){
   assert.ok(list.length,label)
   const mean=f=>list.reduce((x,y)=>x+Math.abs(f(y)),0)/list.length
   const worst=list.reduce((x,y)=>Math.abs(x.error)>=Math.abs(y.error)?x:y)
   return {
     label,count:list.length,under3:list.filter(r=>Math.abs(r.error)<3).length,
     barMape:compact(mean(r=>r.unadjusted)),mape:compact(mean(r=>r.error)),
     medianAbsPct:compact(median(list.map(r=>Math.abs(r.error)))),
     meanAbsMetres:compact(mean(r=>r.metres)),worst:worst.a+'–'+worst.b,
     worstPct:compact(worst.error)
   }
}
// Independent readings of the marked plans in reference/. Left/top is the
// origin, in native image pixels. The two photographs are not the same
// raster. These checks deliberately do not load fitted OSM world coordinates
// as control points and never modify the building plan.
function positionChecks(places){
  const cad={
     태원전:[[364,527],[429,520],[433,570],[368,576]],
     동십자각:[[2207,3613],[2239,3610],[2243,3644],[2205,3647]],
     신무문:[[800,172],[847,169],[848,189],[802,192]],
     향원정:[[1349,767],[1360,748],[1381,748],[1392,767],[1381,785],[1360,785]]
  }
  const photo={광화문:[2004,5573],근정전:[2011,3802],태원전:[489,874],동십자각:[3336,5497],신무문:[1164,374],향원정:[2013,1252]}
  const lookup=id=>{
    const p=places.find(p=>p.n===id)
    // Guard against pairing a gate or a hall with a neighbouring outline.
    assert.equal(p.s.name?.replace(/^경복궁 /,''),id,'OSM 건물 이름과 비교 대상 불일치')
    return p
  }
  const delta=(a,b)=>a.map((x,i)=>x-b[i])
  const gap=(a,b)=>Math.hypot(...delta(a,b))
  const [u,v]=delta(photo.근정전,photo.광화문)
  const angle=Math.atan2(u,-v)
  const ratio=Math.hypot(...lookup('근정전').b.center)/Math.hypot(u,v)
  const c=ratio*Math.cos(angle),s=ratio*Math.sin(angle)
  const adjacent={태원전:['경안문','건숙문'],동십자각:['건춘문'],신무문:['집옥재'],향원정:['장안당','곤녕합']}
  const entries=Object.entries(cad).map(([id,corners])=>{
    const {b,offset,s:way}=lookup(id)
    const model=b.center,osm=delta(model,offset)
    const centre=[0,1].map(i=>corners.reduce((n,row)=>n+row[i],0)/corners.length)
    const fromCad=metres(...sheet(...centre))
    const [x,y]=delta(photo[id],photo.광화문),fromPhoto=[x*c+y*s,y*c-x*s]
    const round=xy=>xy.map(compact)
    const pixel=source(...mapCoords(...model))
    assert(gap(pixel,b.source.cad)<.01,'좌표 역변환 '+id)
    assert(gap(fromCad,model)<1,'CAD 재판독 중심 차이 1m 이상 '+id)
    const neighbours=adjacent[id].map(name=>{
       const item=lookup(name)
       return {name,way:item.s.id,offset:round(item.offset),relative:round(delta(offset,item.offset)),
         modelSpan:compact(gap(model,item.b.center)),osmSpan:compact(gap(osm,delta(item.b.center,item.offset)))}
    })
    return {id,way:way.id,osmName:way.name,corners,cadRead:round(centre),cadModel:round(pixel),differencePx:compact(gap(centre,pixel)),
      differenceMetres:compact(gap(fromCad,model)),model,osm:round(osm),offset:round(offset),
      displacement:compact(Math.hypot(...offset)),photoPosition:round(fromPhoto),
      photoMinusOsm:round(delta(fromPhoto,osm)),neighbours}
  })
  return {cad:'02-bukgwol-dohyeong-cad-kogl1.jpg 2730×3930',original:'03-bukgwol-dohyeong-original-3840.jpg 3840×5728',
    reading:'좌상단 기준 화소. CAD 네 귀·육각 꼭짓점 재판독과 전각 중심 역변환을 비교했다. 원도 사진은 광화문 원점, 근정전 방향·거리만 사용한 참고치다. 측량 좌표가 아니다.',
    photo,entries}
}

export async function auditDistances(surveys,buildings,ring,barRatio,selected){
 const places=[...surveys].sort((a,b)=>b.b.center[1]-a.b.center[1])
 const data=[]
 for(const [i,left] of places.entries())for(let j=i+1;j<places.length;j++){
    const right=places[j],[x,z]=left.b.center,[u,v]=right.b.center
    const model=Math.hypot(x-u,z-v),osm=distance(left.s,right.s)
    assert.ok(model>0&&osm>0)
    // A second calculation with registered coordinates guards the signs
    // of the east/south offsets used to draw the position comparison.
    assert(Math.abs(osm-Math.hypot(x-left.offset[0]-u+right.offset[0],z-left.offset[1]-v+right.offset[1]))<1e-6)
    data.push({a:left.n,b:right.n,i,j,model,osm,metres:model-osm,
       error:(model/osm-1)*100,unadjusted:(model*barRatio/osm-1)*100})
 }
 assert.equal(data.length,places.length*(places.length-1)/2)
 const edges=[0,100,200,400,600,Infinity]
 const rows=edges.slice(0,-1).map((lo,i)=>{
   const hi=edges[i+1]
   return stats(lo===0?'100m 미만':hi===Infinity?lo+'m 이상':lo+'m 이상 '+hi+'m 미만',
       data.filter(e=>e.osm>=lo&&e.osm<hi))
 })
 assert.equal(rows.reduce((s,r)=>s+r.count,0),data.length)
 const longer=stats('200m 이상 소계',data.filter(e=>e.osm>=200))
 const all=stats('전 구간',data)
 const groups=[...rows,longer,all]
 const records=data.map(({a,b,model,osm,metres,error,unadjusted})=>({
   a,b,model:compact(model),osm:compact(osm),metres:compact(metres),
   error:compact(error),unadjusted:compact(unadjusted)
 }))
 const centres=places.map(({n,b,s,offset},i)=>({
   index:i+1,name:n,way:s.id,model:b.center,osm:b.center.map((x,j)=>compact(x-offset[j]))
 }))
 const source='문화재청 북궐도형 모사도 · 공공누리 제1유형, © OpenStreetMap 기여자 · ODbL 1.0 · https://www.openstreetmap.org/copyright'
 writeFileSync('artifacts/distances.json',JSON.stringify({
   source,units:'길이 m. 오차율 %. +동·+남 좌표. metres는 모델−OSM, error는 (모델/OSM−1)×100, unadjusted는 축척 막대만 적용한 오차율.',
   selected,positions:positionChecks(places),groups,centres,records
 },null,2)+'\n')
 await diagram(places,data,buildings,ring)
 console.log('OSM 중심 전체 쌍',all.count,'평균',fixed(all.mape)+'%','200m 이상',longer.count,'평균',fixed(longer.mape)+'%')
 return [
    '### 모든 중심점 쌍의 거리',
    '',
    '대조 대상 '+places.length+'곳을 남쪽부터 번호로 표시했다. 로컬 그림 `artifacts/distance-check.png`의 왼쪽은 위치 차이, 오른쪽은 [모든 '+data.length+'쌍](../artifacts/distances.json)의 거리 차이다. 위 표와 같은 모델을 쓰며 추가 보정은 없다. 각 쌍은 한 번만 셌다. 두 기준점이 여러 쌍에 반복되므로 개별 오차가 서로 독립적이지 않다.',
    '',
    '| OSM 기준 거리 | 쌍 | 3% 미만 | 막대 평균 % | 보정 평균 % | 보정 중앙값 % | 평균 차이 m | 최대 차이 구간과 오차 % |',
    '|:---|---:|---:|---:|---:|---:|---:|:---|',
    ...groups.map(r=>'| '+[r.label,r.count,r.under3,...[r.barMape,r.mape,r.medianAbsPct,r.meanAbsMetres].map(fixed),r.worst+' '+fixed(r.worstPct)].join(' | ')+' |'),
    '',
    '평균과 중앙값은 차이의 절댓값으로 구했다. 최대 차이 열은 절대 오차율이 가장 큰 구간의 부호를 살렸다. 짧은 구간은 작은 위치 차이에도 백분율이 커진다. 현대 OSM이 여러 채를 한 도형으로 묶은 경우에도 대표 건물과 그 도형의 중심을 그대로 썼다. 거리에는 위치와 윤곽 선택의 영향도 포함된다.'
 ].join('\n')
}

async function diagram(places,records,buildings,ring){
 const p=41,n=places.length,ox=1447,oy=275,W=ox+n*p+64,H=oy+n*p+169
 const bg='#f7f5ed',ink='#233b35',soft='#596e65',blue='#225878',red='#984928'
 const bits=['<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" font-family="Apple SD Gothic Neo, NanumGothic, Noto Sans CJK KR, sans-serif">']
 const put=s=>bits.push(s)
 const rect=(x,y,w,h,c)=>put('<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>')
 const circle=(x,y,r,c,b=c,width=1)=>put('<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+b+'" stroke-width="'+width+'"/>')
 const txt=(x,y,s,size=21,c=ink,weight=500,align='start')=>put('<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+c+'" font-weight="'+weight+'" text-anchor="'+align+'">'+s+'</text>')
 const line=(a,b,c,w=1)=>put('<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" stroke="'+c+'" stroke-width="'+w+'"/>')
 const colour=(v)=>Math.abs(v)<3?'#dce9db':v<0?(v<=-10?'#2d6686':'#97bece'):(v>=10?'#9f4a2f':'#e8b18e')
 rect(0,0,W,H,bg)
 txt(61,78,'경복궁 전각 사이의 거리',48,ink,750)
 txt(63,133,'모델 주열 중심과 현대 지도 외곽 중심  ·  남쪽부터 번호를 매겨 '+n+'곳의 '+records.length+'개 구간을 비교했다.',26,soft)
 circle(79,207,15,ink)
 txt(107,215,'모델 중심',24)
 circle(313,207,10,bg,red,4)
 txt(337,215,'현대 OSM 중심',24)
 txt(687,215,'광화문 원점  ·  근정전 방향이 위쪽',22,soft)
 const map=([x,z])=>[667+x*1.735,1788+z*1.735]
 const poly=(ps,c,b,w)=>put('<polygon points="'+ps.map(v=>map(v).map(fixed).join(',')).join(' ')+'" fill="'+c+'" stroke="'+b+'" stroke-width="'+w+'"/>')
 poly(ring,'#fffef9','#52655e',4)
 for(const b of buildings){
    const wall=b.structure==='wall'
    poly(b.footprint,wall?'#ebe9de':'#e3e2d8',wall?'#cdcdbf':'#bbbdb1',wall?.88:1.31)
 }
 for(const {b,offset} of places){
    const point=map(b.center),target=map(b.center.map((v,i)=>v-offset[i]))
    line(point,target,red,3)
    circle(...target,8,'#fffaf1',red,3)
 }
 for(const [i,{b}] of places.entries()){
    const [x,y]=map(b.center)
    circle(x,y,14,ink,bg,1.6)
    txt(x,y+5.5,i+1,15.5,'white',700,'middle')
 }
 line([78,1807],[78+173.5,1807],ink,3)
 for(let i=0;i<3;i++)line([78+86.75*i,1799],[78+86.75*i,1814],ink,3)
 txt(269,1814,'100 m',20)
 txt(ox-139,78,'오른쪽 위  |  차이의 절댓값 (%)      ·      왼쪽 아래  |  차이의 절댓값 (m)',30,ink,700)
 txt(ox-139,128,'색은 양쪽 모두 거리 오차율에 따르며, 짧고 긴 방향은 OSM을 기준으로 했다.',23,soft)
 for(const [i,[q,label]] of [[-11,'10% 이상 짧음'],[-6,'3~10% 짧음'],[0,'3% 미만'],[6,'3~10% 긺'],[11,'10% 이상 긺']].entries()){
   const x=ox-139+i*321
   rect(x,166,43,27,colour(q))
   txt(x+58,188,label,22)
 }
 for(const [j,o] of places.entries()){
    const y=oy+j*p,x=ox+j*p
    txt(ox-58,y+28,o.n,21.5,ink,610,'end')
    txt(ox-24,y+28,j+1,20,soft,600,'middle')
    txt(x+p/2,oy-15,j+1,20,soft,600,'middle')
    txt(x+p/2,oy+p*n+32,j+1,20,soft,600,'middle')
    rect(x,y,p-1,p-1,ink)
    txt(x+p/2,y+27,j+1,19,'white',700,'middle')
 }
 for(const {i,j,metres,error} of records)for(const [r,c,v] of [[i,j,error],[j,i,metres]]){
   const x=ox+c*p,y=oy+r*p
   rect(x,y,p-1,p-1,colour(error))
   const u=Math.abs(v),label=u<.05?'·':u.toFixed(u<10?1:0)
   txt(x+p/2,y+26,label,17.5,Math.abs(error)>=10?'#ffffff':Math.abs(error)<3?ink:error<0?'#113954':'#522817',550,'middle')
 }
 txt(ox-139,H-73,'표시는 반올림했다. 가운데 점은 0.05 미만이며, 겹친 위치 표식은 모델 번호를 위에 표시했다.',22,soft)
 txt(63,H-33,'문화재청  ·  북궐도형 모사도      /      © OpenStreetMap contributors, ODbL 1.0  ·  https://www.openstreetmap.org/copyright',20,soft)
 put('</svg>')
 await sharp(Buffer.from(bits.join(''))).png().toFile('artifacts/distance-check.png')
}
