// Cross-check the court ranges, including every through-bay, against
// the excavated support spacing. Also report both rings of the OSM
// relations which treat each courtyard as a separate multipolygon.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {m} from './coordinates.mjs'
import {measureGeometry} from './survey.mjs'

const local=JSON.parse(readFileSync('data/osm-overpass.json')).elements
const pair=v=>v.map(t=>t.toFixed(2)).join(' × ')
const errors=(a,b)=>a.map((t,i)=>(t/b[i]-1)*100)
const avg=series=>series.reduce((a,t)=>a+Math.abs(t),0)/series.length
function box(pts){
  return [0,1].map(i=>{
    const values=pts.map(q=>q[i])
    return Math.max(...values)-Math.min(...values)
  })
}
export function kitchenSurvey(bs){
  const table=[],footprints=[]
  const defs=[
    // name, related OSM polygon, front bays, CAD width and height
    // before adjustment to the 2008 survey, N/E/S range depths.
    ['내소주방',6647165,9,45.5,42.5,11,5.5,6],
    ['난지당',6647164,11,56.5,42,11,6,6],
    ['복회당',6647166,11,56,43.5,10.5,6,6]
  ]
  for(const [n,id,bays,w,d,north,side,south] of defs){
    const group=bs.filter(b=>b.survey?.cookhouse===n)
    assert(group.length>4&&group.every(b=>b.existence==='restored'))
    for(const [orientation,title] of ['본채','서행각','남행각','동행각'].entries()){
      const wings=group.filter(b=>b.orientation===orientation*90)
      const p=box(wings.flatMap(b=>b.footprint))
      const lateral=orientation%2===1
      const baysAlong=lateral?5:bays
      const draw=lateral?p.reverse():p
      const initial=(lateral?[d-north-south,side]:[w,orientation===0?north:south]).map(t=>t*m)
      const ref=[baysAlong*2.45,orientation===0?4.9:2.45]
      assert.equal(wings.reduce((s,b)=>s+b.bays[0],0),baysAlong)
      assert(wings.every(b=>b.survey.rooms.length===b.bays[0]&&b.survey.rooms.includes('문')===(b.structure==='gate')))
      const err=errors(draw,ref)
      table.push({name:n+' '+title,draw,ref,initial,err,raw:errors(initial,ref)})
    }
    const members=local.find(q=>q.type==='relation'&&q.id===id).members
    const extent=role=>{
       const member=members.find(q=>q.role===role)
       const {w,d}=measureGeometry(member.geometry)
       return [w,d]
    }
    const b=group.find(p=>p.id===n)
    const inside=[0,90,180,270].map(angle=>{
      const pieces=group.filter(q=>q.orientation===angle)
      const i=angle%180===0?1:0,starts=angle<180
      const boundaries=pieces.flatMap(q=>q.footprint.map(pt=>pt[i]+(starts?1:-1)*q.survey.overhang))
      return (starts?Math.max:Math.min)(...boundaries)
    })
    const interior=[inside[3]-inside[1],inside[2]-inside[0]]
    footprints.push({n,b,id,selected:group.map(q=>q.id),outline:extent('outer'),hole:extent('inner'),interior})
  }
  const raw=avg(table.flatMap(q=>q.raw)),residual=avg(table.flatMap(q=>q.err))
  const worst=Math.max(...table.flatMap(q=>q.err).map(Math.abs))
  assert.equal(table.length,12)
  assert(worst<3,'소주방 조사값과 차이 3% 이상')
  console.log('소주방 세 마당 12면 주열 도면',raw.toFixed(2),'보정 후',residual.toFixed(2),'최대',worst.toFixed(2))
  function summary(eaves){
    const rows=table.map(q=>'| '+[q.name,pair(q.initial),pair(q.draw),pair(q.ref),pair(q.err)].join(' | ')+' |')
    const osm=footprints.map((q,i)=>{
       const model=eaves[i]
       assert(q.n===model.n)
       const interior=q.interior
       return '| '+[q.n,q.id,pair(model.size),pair(q.outline),pair(model.err),pair(interior),pair(q.hole)].join(' | ')+' |'
    })
    return [
     '## 세 부엌의 초석 간격과 마당',
     '',
     '[국립문화재연구소 소주방지 발굴조사보고서](https://portal.nrich.go.kr/kor/originalUsrView.do?info_idx=309&menuIdx=1046) 도면 11·12·14와 각 건물지 본문을 대조했다. 주간 약 2.45를 정면 칸수에 곱하고 본채 양통은 4.90으로 잡았다. 조사에서 유구가 소실돼 추정한 곳을 포함한다. 이 표의 12면은 세 마당에 속하며 별동 12동을 추가한 수치가 아니다. 퇴와 담은 빼고 문은 같은 주열 안에 넣었다.',
     '',
     '| 주열 | 처음 판독한 CAD | 모델 | 발굴 기준 | 차이 % |',
     '|:--|--:|--:|--:|--:|',...rows,'',
     '24변의 평균 절대 오차는 CAD '+raw.toFixed(2)+'%, 주간 보정 후 '+residual.toFixed(2)+'%, 보정 후 최대 '+worst.toFixed(2)+'%다. 정면 폭은 도면을 유지했다. 발굴 치수를 깊이 보정에 썼으므로 잔차를 독립적인 측량 오차로 볼 수 없다.',
     '',
     '같은 구역의 OSM 다중 폴리곤 세 건은 각각 바깥 고리와 안쪽 빈 마당의 최소 사각형으로 측정했다. 모델은 이음부를 포함한 네 지붕의 꼭짓점과 처마 안쪽 마당 폭이다. OSM에서는 본채와 바깥행각·연결 지붕을 어디까지 한 묶음으로 넣었는지 불확실해 위의 단독 way 평균과 구분했다.',
     '',
     '| 마당 | OSM relation | 모델 지붕 | OSM 바깥 | 차이 % | 모델 안뜰 | OSM 안뜰 |',
     '|:--|--:|--:|--:|--:|--:|--:|',...osm,''
    ].join('\n')
  }
  return {footprints,summary}
}
