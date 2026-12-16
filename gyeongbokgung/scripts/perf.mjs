// Keep the report tied to captured frames and startup trials. No browser
// invocation or console transcription is involved in this rendering step.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {join} from 'node:path'

const file=name=>'artifacts/'+name+'.json'
const read=name=>JSON.parse(fs.readFileSync(file(name),'utf8'))
const exists=name=>fs.existsSync(file(name))
const link=(name,text)=>'['+text+']('+file(name)+')'
const format=(n,d=1)=>n.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d})
const mib=n=>n?format(n/2**20):'미제공'
const median=a=>{
  const s=a.slice().sort((a,b)=>a-b)
  return (s[Math.floor((a.length-1)/2)]+s[Math.floor(a.length/2)])/2
}
const output=[]
const write=(...args)=>output.push(...args)
const row=cells=>'| '+cells.join(' | ')+' |'
function entrySha(folder){
   const html=fs.readFileSync(join(folder,'index.html'),'utf8')
   const module=html.match(/<script type="module"[^>]*src="([^"]+)"/)[1]
   return createHash('sha256').update(fs.readFileSync(join(folder,module))).digest('hex')
}
const distHash=entrySha('dist')
const testHash=entrySha('.work/dist-test')
const htmlHash=folder=>createHash('sha256').update(fs.readFileSync(join(folder,'index.html'))).digest('hex')
const distHtml=htmlHash('dist'),testHtml=htmlHash('.work/dist-test')
// The initial M4 recordings precede HTML hashing and the second GPU
// fence. Only recognize those exact records. All new runs must pass both
// build hashes, and the old recordings must still match the entry JS.
let priorCapture=false
function verifyCapture(name,r,html){
   if(r.htmlSha256!==undefined){
     if(html)assert.equal(r.htmlSha256,html,name+' HTML 변경 후 다시 측정 필요')
     return
   }
   assert.equal(r.engine,'chrome')
   const fingerprint=createHash('sha256').update(JSON.stringify(r)).digest('hex')
   assert.equal(fingerprint,read('chrome-captures').sha256[name],name+' 이전 측정과 불일치')
   priorCapture=true
}
const labels={chrome:'Chrome 창 모드',webkit:'Mac WebKit 모사',chromium:'Chromium SwiftShader'}
const runs=[]
for(const engine of ['chrome','webkit']){
   const names=['retina','phone'].map(size=>'perf-'+engine+'-'+size)
   if(!names.every(exists)){
     assert(exists('perf-'+engine+'-unavailable'),'측정 결과 없음 '+engine)
     continue
   }
   for(const name of names){
      const d=read(name)
      assert.equal(d.engine,engine)
      verifyCapture(name,d,testHtml)
      assert.equal(d.entrySha256,testHash,name+' 빌드 변경 후 다시 측정 필요')
      assert.equal(d.runs.length,5)
      assert.deepEqual([...d.css,d.dpr],name.endsWith('retina')?[1280,839,2]:[393,852,3])
      assert.match(d.gpu,/Apple/)
      if(engine==='chrome')assert(!d.headless)
      assert(d.dpr===d.nativeDpr)
      const [x,y]=d.css
      const ratio=Math.min(d.dpr,2,Math.sqrt(2960000/(x*y)))
      assert.deepEqual(d.buffer,[Math.floor(x*ratio),Math.floor(y*ratio)])
      for(const run of d.runs){
         const t=run.trace
         for(const column of Object.values(t))assert.equal(column.length,run.frames)
         // Both elapsed seconds and FPS are stored rounded to two decimals.
         assert(Math.abs(run.fps*run.seconds-run.frames)<=(run.fps+run.seconds+.01)*.005)
         assert(run.seconds>=7&&t.frameMs.every(t=>t>=0))
         const mean=a=>Math.round(a.reduce((s,x)=>s+x,0)/a.length)
         assert.equal(mean(t.calls),run.calls)
         assert.equal(mean(t.triangles),run.triangles)
         const sorted=t.frameMs.toSorted((a,b)=>a-b)
         assert.equal(sorted[Math.floor((sorted.length-1)*.5)],run.medianMs)
         assert.equal(sorted[Math.floor((sorted.length-1)*.95)],run.p95Ms)
         assert.equal(run.unprepared,0)
      }
      runs.push({name,...d})
   }
}
const timing=read('startup').measurements
const first=runs.find(r=>r.engine==='chrome')
const ua=first?.ua.match(/Chrome\/([\d.]+)/)?.[1]
const gpu=first?.gpu.match(/Apple M\d+[^,)]*/)?.[0]??first?.gpu
const list=runs.map(r=>link(r.name,labels[r.engine]+' '+r.css.join('×')+' DPR '+r.dpr+' → '+r.buffer.join('×'))).join(' · ')
const series=timing.filter(r=>r.trials?.length)
assert(first&&series.length>0)
const shots=first.runs.map(r=>r.name)
write('### 프레임 속도','',
  gpu+' Mac에서 Chrome '+ua+'을 창 모드로 열고 명소별로 7초씩 측정했다. 호출·삼각형 수는 그림자와 반사를 포함한 프레임당 평균이다. 프레임 간격은 중앙값과 95백분위(p95)로 표시했다. fps 계산에는 마지막 GPU 대기도 포함했다.','',list,'')
write(row(['브라우저 · 실제 버퍼','장소·동작','프레임','fps','중앙 ms','p95 ms','호출','삼각형']),'|:---|:---|---:|---:|---:|---:|---:|---:|')
for(const d of runs){
  assert.deepEqual(d.runs.map(r=>r.name),shots)
  for(const r of d.runs){
    const action=r.moving?'보행':r.pan?'회전':'정지'
    write(row([labels[d.engine]+' '+d.buffer.join('×'),r.name+' '+action,r.frames,format(r.fps,2),
       format(r.medianMs),format(r.p95Ms),format(r.calls,0),format(r.triangles,0)]))
  }
}
const phone=runs.find(r=>r.engine==='chrome'&&r.name.endsWith('phone'))
const measured=runs.flatMap(r=>r.runs)
write('',
  '두 크기 모두 Mac에서 측정했다. '+(first.framed?'Chrome은 사이트 확대율로 실제 DPR을 맞췄고 창에 들어오도록 바깥 프레임만 줄였다. ':'')+
  '모든 기기에 같은 규칙을 적용한다. DPR은 최대 2, 픽셀 수는 최대 296만이다. Chrome MSAA는 순서대로 '+[first,phone].map(d=>d.samples+'배').join('·')+'였다. '+
  format(measured.reduce((n,r)=>n+r.frames,0),0)+'프레임에서 준비가 늦어 즉시 생성한 구역은 '+measured.reduce((n,r)=>n+r.unprepared,0)+'개다. iPhone 실기 성능은 확인하지 못했다.')
if(!runs.some(r=>r.engine==='webkit')){
   const f='perf-webkit-unavailable'
   const blocked=read(f)
   assert.equal(blocked.entrySha256,testHash)
   assert.equal(blocked.htmlSha256,testHtml)
   write('','Mac WebKit은 두 크기 모두 [측정하지 못했다]('+file(f)+'). 실행 기록은 “'+blocked.skipped+'”다.')
}
const walks=[]
let routeMetres
for(const d of runs){
  const name=d.name.replace(/-(retina|phone)$/,'-walk-$1')
  if(!exists(name))continue
  const r=read(name),w=r.walk
  verifyCapture(name,r,testHtml)
  assert.equal(r.engine,d.engine)
  assert.equal(r.gpu,d.gpu)
  assert.equal(r.entrySha256,testHash,name+' 빌드 변경 후 종주 재측정 필요')
  assert.deepEqual(r.buffer,d.buffer)
  assert.equal(r.nativeDpr,d.dpr)
  assert.equal(w.checkpoints.at(-1).name,'신무문')
  assert(Math.abs(w.metres-1204.915)<.05)
  routeMetres??=w.metres
  assert.equal(w.metres,routeMetres)
  assert.equal(w.unprepared,0)
  const sorted=w.trace.frameMs.toSorted((a,b)=>a-b)
  const p=q=>format(sorted[Math.floor((sorted.length-1)*q)])
  assert.equal(sorted.length,w.frames)
  walks.push(row([link(name,labels[d.engine]+' '+r.buffer.join('×')),format(w.frames,0),p(.5),p(.95),p(.99),p(1),
    sorted.filter(t=>t>50).length,w.unprepared]))
}
if(walks.length){
   write('','### 장거리 보행 중 구역 전환','',
     '광화문 안에서 신무문까지 '+format(routeMetres,3)+'m의 경로를 미리 계산하고, 빠른 걸음으로 매 화면을 그렸다. 표시 프레임마다 최대 115ms씩 진행해 구역 전환을 자주 일으키는 가속 시험이다. 간격은 ms 단위다.','',
     row(['환경 · 실제 버퍼','프레임','중앙','p95','p99','최대','50ms 초과','즉시 생성']),
     '|:---|---:|---:|---:|---:|---:|---:|---:|',...walks)
}
for(const r of series)verifyCapture('startup-'+r.stage,r,r.stage==='after'?distHtml:null)
if(priorCapture)write('','[기존 Chrome 측정분](artifacts/chrome-captures.json)은 출처의 허가문 링크를 TXT에서 전용 읽기 페이지로 바꾸기 전에 저장했다. 당시 HTML 해시는 수집하지 않았다. 측정 원자료의 무결성과 수정본의 배포용·시험용 진입 JS 일치를 각각 SHA-256으로 검증했다.')
write('','### 시동과 지도 이동','',
  link('startup','수정 전후 시동·메모리 원자료')+'에서 배포본을 비교했다. '+first.css.join('×')+' CSS px, DPR '+first.dpr+'의 실제 버퍼는 '+first.buffer.join('×')+'다. 시간은 ms 단위다. 첫 장면과 첫 이동은 중앙값, 간격과 지도 이동은 최댓값이다.','',
  row(['환경','시점','시동 횟수','첫 장면','첫 이동','최장 프레임 간격']),
  '|:---|:---|---:|---:|---:|---:|')
const memory=[],transitions=[]
const chrome={}
const order=['chrome','chromium','webkit']
const stageLabel={before:'수정 전',after:'수정 후'}
for(const engine of order){
  const pair=series.filter(r=>r.engine===engine).sort((a,b)=>a.stage==='before'?-1:1)
  if(engine!=='webkit')assert.deepEqual(pair.map(d=>d.stage),['before','after'],engine+' 시동 자료 확인')
  for(const {stage,trials,entrySha256,htmlSha256,allocation} of pair){
    if(stage==='after'){
       assert.equal(entrySha256,distHash,engine+' 배포본 변경 후 다시 측정 필요')
    }
    const med=key=>format(median(trials.map(r=>r[key])))
    const max=(arr,key)=>format(Math.max(...arr.map(r=>r[key])))
    assert(allocation.memory)
    for(const r of [allocation,...trials]){
       assert.equal(r.dpr,first.dpr)
       assert.deepEqual(r.buffer,first.buffer)
    }
    const jumps=trials.flatMap(t=>t.jumps)
    assert.equal(jumps.length,10*trials.length)
    const complete=htmlSha256!==undefined
    for(const j of jumps){
       assert(j.readyMs>=j.handlerMs)
       if(complete)assert(j.gpuReadyMs>=j.readyMs,engine+' '+stage+' 지도 GPU 완료 시점 확인 필요')
       assert.equal(j.maxBlockingMs,Math.max(j.maxCallbackMs,j.handlerMs))
    }
    if(engine==='chrome')chrome[stage]={
       first:median(trials.map(t=>t.firstFrameMs)),input:median(trials.map(t=>t.interactiveMs)),
       complete,blocking:Math.max(...jumps.map(j=>j.maxBlockingMs)),transition:Math.max(...jumps.map(j=>j.gpuReadyMs)),
       ready:Math.max(...jumps.map(j=>j.readyMs)),gap:Math.max(...jumps.map(j=>j.frameGapMs))
    }
    const id=[labels[engine],stageLabel[stage]]
    write(row([...id,trials.length,med('firstFrameMs'),med('interactiveMs'),max(trials,'largestStartupFrameGapMs')]))
    const progress=complete?jumps.flatMap(j=>j.progressCallbacksMs):[]
    if(complete&&stage==='after')assert(progress.length>0&&progress.every(Number.isFinite))
    transitions.push(row([...id,jumps.length,max(jumps,'handlerMs'),progress.length?format(Math.max(...progress)):'미분리',
      complete?max(jumps,'maxBlockingMs'):'미측정',max(jumps,'frameGapMs'),max(jumps,'readyMs'),complete?max(jumps,'gpuReadyMs'):'미측정']))
    const m=allocation.memory
    memory.push(row([...id,mib(m.peakUsedJSHeapBytes),mib(m.arrays.allocated),mib(m.arrays.maxBeforeFinalizers),mib(m.peakWebGLBytesEstimate)]))
  }
}
const change=key=>{
  const delta=(chrome.after[key]/chrome.before[key]-1)*100
  return format(Math.abs(delta))+'% '+(delta<0?'줄':'늘')
}
write('',
  'Chrome에서 첫 장면까지 걸린 시간은 '+change('first')+'었고 첫 이동까지는 '+change('input')+'었다. 첫 장면은 페이지 탐색 시작부터 첫 렌더링의 GPU 완료 신호를 화면 갱신 때 확인한 상한이다. 이어 위쪽 방향키를 보내 작은 지도의 좌표가 처음 바뀔 때까지 쟀다. Chromium은 헤드리스 소프트웨어 렌더링이다.','',
  row(['환경','시점','이동 횟수','클릭 처리','준비 작업','연속 작업','프레임 간격','지명 확인까지','GPU 완료 확인까지']),
  '|:---|:---|---:|---:|---:|---:|---:|---:|---:|',...transitions,'',
  chrome.before.complete&&chrome.after.complete?
  'Chrome의 지도 이동 중 가장 긴 연속 작업은 '+change('blocking')+'었다. 여러 프레임에 걸쳐 주변을 준비하면서 클릭부터 목적지 장면의 GPU 완료 확인까지 걸린 최장 시간은 '+format(chrome.before.transition)+'ms에서 '+format(chrome.after.transition)+'ms로 바뀌었다.':
  'Chrome 지도 이동 중 최장 프레임 간격은 '+format(chrome.before.gap)+'ms에서 '+format(chrome.after.gap)+'ms로 줄었다. 주변을 여러 프레임에 걸쳐 준비하면서 클릭부터 목적지 지명 확인까지 걸린 최장 시간은 '+format(chrome.before.ready)+'ms에서 '+format(chrome.after.ready)+'ms로 늘었다. 초기 Chrome 측정기는 지명 변경을 화면 갱신 때 확인했고 마지막 그리기 작업 일부를 빠뜨릴 수 있어 연속 작업 비교에서 제외했다. macOS 창 연결이 끊겨 새 측정기의 Chrome 재실행은 하지 못했다.','',
  '시동마다 열 곳을 방문했다. 클릭 처리는 동기 실행 구간이다. 준비 작업은 진행률을 갱신한 콜백만 집계했다. 연속 작업은 클릭 처리와 모든 프레임 콜백(이어진 마이크로태스크 포함) 중 가장 긴 시간이다. 프레임 간격에는 렌더링 대기도 들어간다. 새 측정기는 지명이 바뀔 때 GPU에 신호를 넣고 시동과 같은 방법으로 완료 시점을 확인한다.','',
  row(['환경','시점','JS 힙 표본 최대 MiB','배열 누적 MiB','회수 통지 전 최대 MiB','WebGL 추정 최대 MiB']),
  '|:---|:---|---:|---:|---:|---:|',...memory,'',
  '메모리는 별도 로드에서 생성 중에도 표본을 수집했다. 창 모드 Chrome은 힙 값의 갱신 간격이 길고 다른 프레임의 영향도 받는다. Chromium은 정밀 측정 옵션으로 매번 새로 실행했다. 임시 배열과 캔버스 픽셀 등 4 KiB 이상 관측한 버퍼는 중복을 제외했다. 회수 통지는 지연될 수 있다. 배열을 힙과 더하지 않는다. WebGL은 버퍼·밉 포함 텍스처·렌더버퍼·색상·깊이·MSAA 할당 추정치다. 드라이버 내부의 실제 상주량은 알 수 없다.')
const missing=timing.filter(r=>r.engine==='webkit'&&r.skipped)
if(missing.length)write('','Mac WebKit의 '+missing.map(r=>stageLabel[r.stage]).sort().join('·')+' 시동과 메모리는 페이지가 열리지 않아 미측정이다.')
const stream=read('streaming'),stress=read('streaming-stress')
assert.equal(stream.walkBudgetMs,3)
assert.equal(stress.walkBudgetMs,.35)
assert.equal(stream.metres,stress.metres)
write('','### 구역 준비 작업','',
  '렌더링을 분리한 '+link('streaming','보행 검사')+'는 최대 보폭 '+stream.maxStride+'m로 '+format(stream.metres,3)+'m를 이동하고 명소를 50회 방문했다. 보행 중 준비 작업은 p95 '+format(stream.walkJobs.p95,2)+'ms·최대 '+format(stream.walkJobs.max,2)+'ms, 지도 이동 중에는 p95 '+format(stream.mapJobs.p95,2)+'ms·최대 '+format(stream.mapJobs.max,2)+'ms였다. 기본 예산 '+stream.walkBudgetMs+'ms와 '+link('streaming-stress',stress.walkBudgetMs+'ms 부하 검사')+'에서 준비가 늦은 지점은 각각 '+stream.misses.length+'곳과 '+stress.misses.length+'곳이다. '+stream.reorderedAfterEveryYield.target+'으로 이동할 때는 작업 순서를 '+format(stream.reorderedAfterEveryYield.rescheduled,0)+'번 다시 정해도 완료했다.')
if(stress.walkJobs.above8>0||stress.mapJobs.above8>0)write('',
  '시간 예산은 작업 사이에서 확인한다. 기본 시동 중 구역 작업의 최댓값은 '+format(stream.startup.max,2)+'ms였다. 부하 검사에서는 8ms를 넘긴 작업이 보행 중 '+stress.walkJobs.above8+'회(최대 '+format(stress.walkJobs.max,2)+'ms), 지도 이동 중 '+stress.mapJobs.above8+'회(최대 '+format(stress.mapJobs.max,2)+'ms) 있었다.')
const places=read('streaming-places')
assert.equal(new Set(places.checked).size,places.destinations)
assert.equal(places.cancelled.length,places.cancellations)
assert.equal(places.destinations,read('directions').tests[0].count)
assert.deepEqual(places.misses,[])
write('',
  link('streaming-places','검색 지점 '+places.destinations+'곳')+'을 남북으로 번갈아 방문하며 '+places.cancellations+'번 취소하고 도착 직후 방향을 바꿔 걸었다. 총 '+format(places.metres,3)+'m에서 즉시 생성은 0회였다. 경과가 8ms를 넘긴 준비 작업은 보행 중 '+places.walkJobs.above8+'/'+format(places.walkJobs.samples,0)+'회(최대 '+format(places.walkJobs.max,2)+'ms), 지도 이동 중 '+places.mapJobs.above8+'/'+format(places.mapJobs.samples,0)+'회(최대 '+format(places.mapJobs.max,2)+'ms)였다. 이 중 '+(places.gc.map+places.gc.walking)+'회는 Node.js의 메모리 회수와 겹쳤다.')
const start='<!-- PERF:START -->',end='<!-- PERF:END -->'
const md=fs.readFileSync('REPORT.md','utf8')
const a=md.indexOf(start),b=md.indexOf(end)
assert(a>=0&&b>a,'REPORT.md의 성능 표 경계 주석 확인')
const performanceSection=md.slice(0,a+start.length)+'\n\n'+output.join('\n')+'\n\n'+md.slice(b)
const checks=read('test')
const browserText=[]
for(const engine of ['chromium','webkit']){
  const r=checks.find(row=>row.engine===engine)
  const label=engine==='webkit'?'Mac WebKit':'Chromium'
  if(r.skipped){
     browserText.push('**'+label+' 수정본 미실행** — '+r.skipped+'. 대각선과 핀치도 이 엔진에서 확인하지 못했다.')
     continue
  }
  assert(r.touch.length===2&&r.touch.every(t=>t.pinch&&t.diagonal&&t.resizeHeld))
  assert(r.controls.space&&r.controls.cmdDown&&r.controls.cmdUp&&r.controls.searchContextMenu)
  assert.equal(r.travel.unprepared,0)
  assert.deepEqual(r.font.missing,[])
  browserText.push('**'+label+' 통과** — 종주 '+format(r.passage.distance,3)+'m, 세로·가로 '+
    (engine==='webkit'?'탭과 합성 PointerEvent':'CDP·합성 PointerEvent')+', 건축과 지도에서 그린 '+r.font.withMap+'자 확인.')
}
const begin='<!-- BROWSERS:START -->',finish='<!-- BROWSERS:END -->'
const c=performanceSection.indexOf(begin),d=performanceSection.indexOf(finish)
assert(c>=0&&d>c)
const next=performanceSection.slice(0,c+begin.length)+'\n\n'+browserText.map(s=>'- '+s).join('\n')+'\n\n'+performanceSection.slice(d)
if(next!==md)fs.writeFileSync('REPORT.md',next)
console.log('REPORT.md 갱신 · 프레임 측정',measured.length,'개 · 시동',series.reduce((s,r)=>s+r.trials.length,0),'회')
