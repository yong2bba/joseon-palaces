// Dimensions transcribed from the reports. Never infer a reference
// dimension from the model or from the corresponding modern OSM way.
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
const url=id=>'https://portal.nrich.go.kr/kor/originalUsrView.do?info_idx='+id+'&menuIdx=1046'
const mean=a=>a.reduce((v,x)=>v+Math.abs(x),0)/a.length
const f=x=>(Math.abs(x)<.005?0:x).toFixed(2)
const pair=a=>a.map(f).join(' × ')
const errors=(a,b)=>a.map((x,i)=>100*(x/b[i]-1))
const table=rows=>['| 전각·주열 | 인쇄 쪽수 | 모델 | 보고서 기준 | 차이 % | 근거·범위 |','|:--|--:|--:|--:|--:|:--|',
 ...rows.map(r=>'| '+[r.label,r.page,pair(r.actual),pair(r.ref),pair(r.err),r.note].join(' | ')+' |'),''].join('\n')
function stats(rows){
  const values=rows.flatMap(r=>r.err)
  const within=values.filter(x=>Math.abs(x)<3).length
  return values.length+'변 중 '+within+'변이 3% 미만이며 평균 절대 오차 '+f(mean(values))+'%, 최대 '+f(Math.max(...values.map(Math.abs)))+'%다.'
}
// Span the actual vertices in a frame parallel to the building. A
// passage within a gallery is a record of its own, not a break in its roof.
function span(parts,axis=parts[0].orientation){
 const a=axis*Math.PI/180,c=Math.cos(a),s=Math.sin(a)
 const vertices=parts.flatMap(b=>b.footprint.map(([x,z])=>[x*c-z*s,z*c+x*s]))
 return [0,1].map(i=>{
   const data=vertices.map(p=>p[i])
   return Math.max(...data)-Math.min(...data)
 })
}
function survey(label,page,actual,ref,note){
   assert.equal(actual.length,ref.length)
   assert([...actual,...ref].every(x=>x>0&&Number.isFinite(x)),label)
   return {label,page,actual,ref,err:errors(actual,ref),note}
}
export function excavation(bs){
 const find=id=>{
   const b=bs.find(b=>b.id===id)
   assert(b,'조사 대조 대상 없음 '+id)
   return b
 }
 const bedroom=[
   ['강녕전',11,5,35.6,13.5],['연생전',7,4,15.3,8],['경성전',7,4,15.3,8],
   ['연길당',4,3,9.8,6.4],['응지당',4,3,9.8,6.4],['교태전',9,4,27,10],
   ['흠경각',6,4,16,8.6],['함원전',6,4,15.3,8.6]
 ].map(([label,x,y,w,d])=>{
   const p=find(label)
   assert.deepEqual(p.bays,[x,y],label+' 조사서 주칸과 차이')
   return survey(label,323,span([p]),[w,d],x+' × '+y+'칸'+(x===4?' · 원도 우선':''))
 })
 const fronts=[
   ['강녕전',35.7,'전면 장대석 적심 간'],['교태전',27,'전면 장대석 적심 간'],
   ['근정전',30.21,'전면 주칸 합, 모델은 2003년 실측을 사용'],
   ['사정전',17.86,'전면 주칸 합'],['경회루',33.73,'전면 주칸 합. 모델은 별도 자료 34.40'],
   ['자경전',42.96,'140자 대응 범위를 협경당까지로 가정']
 ].map(([label,w,note])=>{
    const row=[find(label)]
    if(label==='자경전')row.push(find('협경당'))
    return survey(label,322,[span(row)[0]],[w],note)
 })
 const north=[]
 const group=(area,tag)=>bs.filter(b=>b.area===area&&(b.name===tag||b.id.startsWith(area+'-'+tag+'-')))
 const gallery=(label,page,parts,k,bay,depth,description)=>{
   const n=parts.reduce((s,q)=>s+q.bays[0],0)
   assert.equal(n,k,label+' 문 포함 칸수')
   assert(parts.every(p=>p.orientation===parts[0].orientation),label+' 방향')
   north.push(survey(label,page,span(parts),[bay*k,depth],description))
 }
 const hall=find('흥복전')
 north.push(survey('흥복전 본채',55,span([hall]),[2.73*9,8.67],'9주간으로 환산. 문헌과 절충'))
 const inner=a=>bs.filter(p=>p.area==='흥복전'&&p.orientation===a&&p.survey?.rooms&&p.form!=='rearHall')
 gallery('흥복전 동행각',58,inner(270),8,2.45,2.45,'북쪽 4칸 확인')
 gallery('흥복전 서행각',59,inner(90),20,2.45,2.45,'북쪽 13칸 확인. 남단 꺾이는 부분 4칸 제외')
 gallery('흥복전 북행각',61,inner(0),22,2.45,2.45,'7칸 확인. 양 끝 모서리 포함')
 gallery('동서 중행각',65,[...group('광원당','중행각'),find('경소문'),find('숭광문')],24,2.45,2.45,'7~17번째 11칸 확인. 양통 보정')
 gallery('중행각의 북행각',67,[...group('광원당','흥복전 북행각'),find('수후문')],23,2.465,3.73,'9~16번째 8칸 확인')
 const middle=[find('회광당'),find('일신문'),find('광원당')]
 gallery('회광당·광원당',68,middle,23,2.45,5,'서쪽부터 10·11, 13~16번째 칸 확인. 양통 보정')
 const widths=span(middle)
 const ham=[]
 const row=n=>bs.filter(b=>b.area==='함화당·집경당'&&b.name===n)
 const outer=find('함화당 외행각')
 const west=[...row('함화당 서행각'),find('진덕문')]
 const ext=span(west)
 // The corner post at the west end of the outer range is shared.
 // The public register counts 13 bays including both returns, whereas
 // the archaeological description documents eleven inner intervals.
 ext[0]+=span([outer])[1]
 ham.push(survey('함화당 서행각',51,ext,[8*2.45,2.45],'진덕문과 외행각 서쪽 모서리 포함'))
 const south=[...row('함화당 남행각'),find('승광문')]
 ham.push(survey('함화당 남행각',52,span(south),[11*2.45,2.45],'발굴 11칸'))
 ham.push(survey('함화당 외행각',55,[outer.grid[0].slice(1,-1).reduce((x,y)=>x+y,0),span([outer])[1]],[11*2.45,2.45],'모델 정면 13칸 가운데 11주간'))
 ham.push(survey('집경당 동행각',61,span(row('집경당 동행각')),[5*2.45,2.45],'증축 전 대응 5칸. 남쪽 봉양문 한 칸 별도'))
 const h=bs.filter(b=>b.form==='twinHall')
 assert.deepEqual(h.map(b=>b.bays[0]).sort(),[7,9])
 for(const [name,n] of [['함화당',17],['집경당',28.5]]){
   const grouped=bs.filter(b=>b.id.startsWith(name)&&['twinHall','twinWing','innerLoft'].includes(b.form))
   assert.equal(grouped.reduce((v,b)=>v+b.bays[0]*b.bays[1],0),n)
 }
 const test=bs.filter(b=>b.form==='rearRange'||b.form==='twinRange'||b.form==='inset'&&b.survey?.rooms)
 assert(test.length>30)
 for(const p of test){
    const t=p.survey.rooms
    assert.equal(t.length,p.bays[0],p.id)
    assert.equal(t.includes('문'),p.structure==='gate',p.id)
 }
 const doc=[
  '# 발굴조사보고서와 주열 길이 대조',
  '',
  '`npm run check:scale`이 [판독 원자료](../scripts/plan/)에서 생성한 `data/buildings.json`의 다각형을 정면과 측면 축에 투영해 다시 계산한다. 단위는 m, 쪽수는 인쇄면 기준이다. 차이는 (모델/보고서 − 1) × 100이다. 면적을 기입한 표도 주간·기단 표기 범위가 달라 각 변의 길이를 대조했다. 툇간과 문은 포함하고 독립된 익각은 별도로 취급했다.',
  '',
  '## 1995년 침전 지역',
  '',
  '[문화재관리국 국립문화재연구소 『경복궁 침전지역 발굴조사보고서』]('+url(112)+') 323쪽 「각 건물의 내부 제원」의 길이값을 옮겼다. 마지막 열 머리글은 기단 포함 면적이다. 모델은 주열선이므로 경계가 다를 수 있다. 보고서가 고증한 값에는 문헌에 근거한 환산도 포함된다.',
  '',
  table(bedroom),
  stats(bedroom)+' 응지당·연길당은 『궁궐지』 217쪽에는 5×3, 원도·CAD와 이 표에는 4×3이다. 모델은 후자의 칸수를 적용했다. 정면 주간은 각 8자로 보고 이 조사서의 1자 0.3075m로 환산했다. [문헌 대조표](scale.md)에는 5칸 40자로 환산한 값도 그대로 남겨 두었다.',
  '',
  '322쪽 본문에서 제시한 적심 간격과 조사 당시 현존하던 전각의 정면 주간 실측값은 표와 따로 대조했다.',
  '',
  table(fronts),
  stats(fronts)+' 강녕전은 표와 본문에 0.1m 차이가 있다. 교태전은 보고서가 정면 88자로 환산했고 모델은 『궁궐지』 9칸 각 10자를 적용했다. 자경전은 동일한 양 끝 기둥인지 확정되지 않았다.',
  '',
  '## 2008년 흥복전지',
  '',
  '[국립문화재연구소 『경복궁 흥복전지 발굴조사보고서』]('+url(310)+')의 정면 한 주간에 해당 주열의 정면 칸수를 곱했다. 본채 양통은 보고서의 8.67m다. 행각에서 유구가 발견되지 않은 칸까지 연장한 가정이므로 전장 실측과 다르다.',
  '',
  table(north),
  stats(north)+' 회광당·광원당의 정면 간격은 같은 쪽에 2.45와 2.50이 함께 적혀 있다. 후자를 쓰면 정면은 '+f(23*2.5)+'m, 차이는 '+f(errors(widths,[57.5,5])[0])+'%다. 창고의 평면은 도형과 유구에 차이가 있어 본채에서 분리했다.',
  '',
  '## 2008년 함화당·집경당 행각지',
  '',
  '[국립문화재연구소 『경복궁 함화당·집경당 행각지 발굴조사보고서』]('+url(311)+') 본문 51~61쪽을 대조했다. 유구의 정면과 측면은 각 2.45m를 기준으로 한다. 집경당 행각에 시기가 다른 기초가 확인되어 남행각은 수치 비교에서 제외하고 동행각의 증축분은 주석에 표시했다.',
  '',
  table(ham),
  stats(ham)+' 모서리를 끊는 기준과 행각 한 줄의 길이는 [칸수 대조표](kan.md)에서 함께 볼 수 있다. 진덕문·승광문·백상문·봉양문·향명문은 인접한 행각에서 따로 분리한 출입구다.',
  '',
  '발굴 수치의 일부를 배치와 깊이 조정에 사용했다. 위 여러 표의 값은 서로 겹치는 기준과 실측·추정을 함께 담고 있으므로 하나의 독립 오차율로 합산하지 않았다. 보고서의 사진·도판은 게임 자산으로 이용하지 않았다.',
  ''
 ]
 writeFileSync('data/excavation.md',doc.join('\n'))
 for(const [label,rows] of Object.entries({침전:bedroom,정면:fronts,흥복전:north,함화당:ham}))console.log(label,stats(rows))
}
