// Inventory independent of renderer mesh counts and of the number of
// files used to trace the plan. Group attached ranges in each precinct.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import polygons from 'polygon-clipping'
import {metres,sheet,m} from './coordinates.mjs'

const data=JSON.parse(fs.readFileSync('data/buildings.json','utf8'))
const sum=(a,measure)=>a.reduce((s,b)=>s+measure(b),0)
const num=n=>n.toLocaleString('en-US',{maximumFractionDigits:2})
const pct=(n,r)=>((n/r-1)*100).toFixed(2)+'%'
const names={hall:'전각',pavilion:'누정',tower:'십자각',service:'부속채',gate:'문',corridor:'행각',wall:'담장',bridge:'다리',chimney:'굴뚝',sundial:'일영대'}
const distances=(u,v)=>Math.hypot(u[0]-v[0],u[1]-v[1])
const by=(d,k,v)=>d.filter(b=>b[k]===v)
const kan=b=>['wall','bridge','chimney'].includes(b.structure)?0:b.kan??b.bays[0]*b.bays[1]
const base=b=>['hall','pavilion','tower','service'].includes(b.structure)
const range=b=>b.structure==='corridor'||b.form==='inset'||(b.structure==='gate'&&!!b.survey?.sharedRoof)
const mainGate=b=>b.structure==='gate'&&!range(b)&&kan(b)>0
const ids=new Set()
for(const b of data){
   for(const key of ['id','name','area','roof','structure','bracket','tier','existence'])assert.ok(b[key]?.length,b.id+' '+key)
   assert.ok(names[b.structure]&&typeof b.hanja==='string'&&!ids.has(b.id),b.id)
   ids.add(b.id)
   assert.ok(['surviving','restored','lost'].includes(b.existence)&&['A','B','C'].includes(b.tier),b.id)
   assert.ok(b.orientation>=0&&b.orientation<360&&b.height>0&&b.width>0&&b.depth>0,b.id)
   assert.ok(Number.isFinite(kan(b))&&kan(b)>=0&&Number.isInteger(4*kan(b)),b.id+' 면적 칸수')
   assert.ok(b.source.notes&&b.source.height&&b.source.column,b.id)
   assert.ok(distances(metres(...sheet(...b.source.cad)),b.center)<.002,b.id+' 도면 중심')
   assert.ok([4,6,8].includes(b.footprint.length)&&b.footprint.flat().every(Number.isFinite),b.id)
   for(const i of [0,1]){
      assert.ok(b.bays[i]>0&&b.grid[i].length===Math.ceil(b.bays[i])&&b.grid[i].every(n=>n>0),b.id+' 주간')
      if(b.footprint.length===4){
         const size=i?b.depth:b.width
         assert.ok(Math.abs(size-distances(b.footprint[i+1],b.footprint[i]))<.002,b.id+' 외곽')
         if(!['arch','corner'].includes(b.form))assert.ok(Math.abs(size-sum(b.grid[i],x=>x))<.001*b.grid[i].length+.001,b.id+' 주열')
      }
   }
}
function distanceToEdges(p,q){
  let best=Infinity
  for(const [x,z] of p.footprint){
     for(let k=0;k<q.footprint.length;k++){
        const [u,v]=q.footprint[k],[u1,v1]=q.footprint[(k+1)%q.footprint.length]
        const dx=u1-u,dz=v1-v,t=Math.max(0,Math.min(1,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz)))
        best=Math.min(best,Math.hypot(x-u-t*dx,z-v-t*dz))
     }
  }
  return best
}
function gap(p,q){
  let across=false
  for(const b of [p,q]){
     const t=b.orientation*Math.PI/180,c=Math.cos(t),s=Math.sin(t)
     for(const [x,z] of [[c,-s],[s,c]]){
        const proj=([u,v])=>u*x+v*z
        const a=p.footprint.map(proj),d=q.footprint.map(proj)
        if(Math.min(...a)>Math.max(...d)||Math.min(...d)>Math.max(...a))across=true
     }
  }
  if(!across)return 0
  return Math.min(distanceToEdges(p,q),distanceToEdges(q,p))
}
const ranges=data.filter(range),pairs=[]
for(const [i,p] of ranges.entries())for(let j=0;j<i;j++){
   const q=ranges[j]
   if(p.area!==q.area||distances(p.center,q.center)>(Math.hypot(p.width,p.depth)+Math.hypot(q.width,q.depth))*.5+1.01)continue
   const d=gap(p,q)
   if(d<=1.001)pairs.push([i,j,d])
}
function groups(tol){
   const roots=ranges.map((_,i)=>i)
   function root(i){return roots[i]===i?i:(roots[i]=root(roots[i]))}
   for(const [i,j,d] of pairs)if(d<=tol+.001)roots[root(i)]=root(j)
   return ranges.filter((_,i)=>root(i)===i)
}
// A shared post line has zero area. Check the actual traced polygons,
// including unnamed ranges, after the survey-based width corrections.
// Walls can end inside a building. Bridges can pass under a gate.
const ring=JSON.parse(fs.readFileSync('data/grounds.json')).ring
const sites=data.filter(b=>base(b)||b.structure==='gate'||b.structure==='corridor')
const straddle=[]
const bounds=sites.map(p=>{
   const axis=i=>p.footprint.map(v=>v[i])
   return [Math.min(...axis(0)),Math.max(...axis(0)),Math.min(...axis(1)),Math.max(...axis(1))]
})
for(const [i,p] of sites.entries()){
   if(polygons.difference([p.footprint],[ring]).length)straddle.push(p.id)
   const [l,r,t,b]=bounds[i]
   for(let j=0;j<i;j++){
      const [x,y,u,v]=bounds[j]
      if(l>=y||r<=x||t>=v||b<=u)continue
      const other=sites[j]
      assert.equal(polygons.intersection([p.footprint],[other.footprint]).length,0,'주열 겹침 '+p.id+' / '+other.id)
   }
}
assert.deepEqual([...straddle].sort(),['광화문','서십자각','영추문','신무문','계무문','광무문','건춘문','동십자각'].sort())
console.log('주열 겹침 0건 /',sites.length,'개 다각형, 궁장 중심선에 놓인 문과 십자각',straddle.length,'곳')
const linked=groups(m)
const total=sum(data,kan),units=data.filter(base),doors=data.filter(mainGate)
const estimated=linked.length+units.length+doors.length
const single=doors.filter(b=>b.bays[0]===1)
const multi=doors.filter(b=>b.bays[0]>1)
const simpleCount=estimated-single.length
const list=key=>[...new Set(data.map(b=>b[key]))]
const fmt=(rows,cols)=>rows.map(r=>'| '+cols(r).map(v=>typeof v==='number'?num(v):v).join(' | ')+' |').join('\n')
const areas=list('area'),walls=by(data,'structure','wall')
const report=[
'# 건물과 칸수 집계',
'',
'[배치 원자료](../scripts/plan/)에서 생성한 `data/buildings.json`을 사용한다. `npm run check:inventory`로 식별자·위치 역산·외곽과 주열·칸수·출전 항목을 검사하고 집계한다.',
'',
'## 집계 단위',
'',
'- '+num(data.length)+'행은 렌더링과 통행 판정을 위한 배치 단위다. '+areas.length+'개 구역 안에서 문과 행각, 담의 굽은 지점은 나눴다. 기둥·기와나 개별 방은 별도 행이 아니다.',
'- 전각·누정·십자각·부속채 '+units.length+'건과 행각 속 통로를 제외한 지붕 있는 문 '+doors.length+'건을 각각 세었다. 행각 '+by(data,'structure','corridor').length+'구간과 행각 안 통로 '+data.filter(b=>b.structure==='gate'&&range(b)).length+'구간은 같은 구역에서 주열 외곽 간격이 '+m+'m(작업 도면 한 화소) 이하면 이어진 것으로 보았다. 이 방법으로 이어지는 행각 무리는 '+linked.length+'개다.',
'- 세 항목의 합은 **'+estimated+'개**다. 국립고궁박물관의 [복원정비계획 설명](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=204&callmode=admin&catimage=&eclang=ko&start=46&um=s)에 적힌 약 500동을 500으로 잡으면 '+pct(estimated,500)+' 차이다. 이 방법에서는 꺾여 붙은 행각도 한 무리이며, 이름이 다른 부속채나 솟을문은 맞닿아도 별개다. '+[.01,.25,1].map(d=>d+'m에서 '+groups(d).length+'무리').join(', ')+'로 집계 기준에 따라 달라진다. 동수만으로 누락·중복을 판정할 수 없다.',
'- 이 가운데 독립된 지붕을 얹은 문은 정면 한 칸 '+single.length+'건, 두 칸 이상 '+multi.length+'건이다. **한 칸 문을 담에 딸린 시설로 분류**하면 '+simpleCount+'개('+pct(simpleCount,500)+')다. 한 칸 문들의 합계는 '+sum(single,kan)+'칸으로 남겨 두고 동수 구분만 달리했다. 두 방식 모두 무명 사잇문과 명칭이 판독된 문을 같은 기준으로 다룬다.',
'- **'+num(total)+'칸**은 가로×세로를 더한 평면 환산치다. 반 칸은 0.5, 반의반 칸은 0.25다. 문헌의 면적 합계에 퇴칸 등이 포함되면 외관의 주간 수(bays)와 별도로 kan에 기록하고 그 값을 우선했다. 중층은 평면을 한 번만 셌다. 월문·석문, 일영대, 담장, 다리, 굴뚝은 0칸이다. [국역 궁궐지 해제 21쪽 표 1](https://www.gogung.go.kr/ebook/access/ecatalogt.jsp?Dir=203&callmode=admin&catimage=&eclang=ko&start=200&um=s)의 후원 제외 7,225칸과 '+num(total-7225)+'칸('+pct(total,7225)+') 차이다. 해제에 실린 원래의 전체 합계를 썼다. 도면의 반 칸 판독, 퇴칸·중층·복도 처리와 조사 시점 차이가 있다.',
'- 존속 구분은 같은 이름·범위에 대응하는 현존 여부의 추정이다. 행각·담은 개별 부재의 연대를 알 수 없어 일곽별 추정이 많다. 실제 현존 건물 동수로 해석할 수 없다.',
'',
'## 주열 다각형의 겹침',
'',
'전각·누정·십자각·부속채·문·행각의 주열 '+num(sites.length)+'개에서 서로 양의 면적을 공유하는 쌍은 0개다. 평면에서 맞닿은 기둥선은 겹침으로 세지 않는다. 다각형의 모서리는 중심 좌표와 너비를 각각 반올림하기 전에 계산하고 마지막에 1mm 단위로 저장한다. 원자료의 측량 정밀도를 뜻하지 않는다. 접속하는 지붕, 건물에 잇댄 담, 처마·기단, 다리와 수문은 이 검사의 대상이 아니다.',
'',
'궁장 중심선 밖으로 일부가 나온 주열은 '+straddle.join('·')+'의 '+straddle.length+'개다. 모두 궁장선 위의 문과 모서리 각이다. 나머지 '+num(sites.length-straddle.length)+'개는 안에 있다.',
'',
'## 구분별 행 수',
'',
'| 종류 | 행 | 이름 표기 | A | B | C | 현존 | 복원 | 소실 | 칸 |',
'|:--|--:|--:|--:|--:|--:|--:|--:|--:|--:|',
fmt([...Object.keys(names),'합계'],k=>{
   const a=k==='합계'?data:by(data,'structure',k)
   return [names[k]??k,a.length,a.filter(b=>b.name!=='미상').length,...['A','B','C'].map(t=>by(a,'tier',t).length),...['surviving','restored','lost'].map(t=>by(a,'existence',t).length),sum(a,kan)]
}),
'',
'## 구역별 배치',
'',
'전각류는 전각·누정·십자각·부속채다. 문 수에는 행각 속 통로와 월문도 들어 있다. 담선은 수문 및 낮은 돌담 등을 포함하여 각 구간의 중심선을 합산한 값이다. 궁성 폐곡선과의 차이는 [축척 검산](scale.md)에 설명했다.',
'',
'| 구역 | 전체 | 전각류 | 문 | 행각 | 행각 무리 | 담 | 담선(m) | 칸 |',
'|:--|--:|--:|--:|--:|--:|--:|--:|--:|',
fmt([...areas,'합계'],area=>{
   const all=area==='합계',d=all?data:by(data,'area',area),w=all?walls:by(walls,'area',area)
   return [area,d.length,d.filter(base).length,by(d,'structure','gate').length,by(d,'structure','corridor').length,all?linked.length:by(linked,'area',area).length,w.length,sum(w,b=>b.width),sum(d,kan)]
}),''].join('\n')
fs.writeFileSync('data/inventory.md',report)
console.log({rows:data.length,precincts:areas.length,units:units.length,gates:doors.length,ranges:linked.length,estimated,kan:total})
