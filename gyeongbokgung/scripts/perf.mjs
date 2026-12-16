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
function verifyCapture(name,r,html){
   assert.equal(r.htmlSha256,html,name+' HTML 변경 후 다시 측정 필요')
}
const labels={chrome:'Chrome 창 모드',webkit:'Mac WebKit 모사',chromium:'Chromium SwiftShader'}
function verifyFrames(run){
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
const runs=[]
for(const engine of ['chrome','webkit','chromium']){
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
      assert.match(d.gpu,engine==='chromium'?/SwiftShader/:/Apple/)
      if(engine==='chrome')assert(!d.headless)
      assert(d.dpr===d.nativeDpr)
      const [x,y]=d.css
      const ratio=Math.min(d.dpr,2,Math.sqrt(2960000/(x*y)))
      assert.deepEqual(d.buffer,[Math.floor(x*ratio),Math.floor(y*ratio)])
      for(const run of d.runs)verifyFrames(run)
      runs.push({name,...d})
   }
}
const {measurements:timing,heapControls}=read('startup')
const first=runs.find(r=>r.engine==='chrome')
const ua=first?.ua.match(/Chrome\/([\d.]+)/)?.[1]
const gpu=first?.gpu.match(/Apple M\d+[^,)]*/)?.[0]??first?.gpu
const list=runs.map(r=>link(r.name,labels[r.engine]+' '+r.css.join('×')+' DPR '+r.dpr+' → '+r.buffer.join('×'))).join(' · ')
const series=timing.filter(r=>r.trials?.length)
assert(first&&series.length>0)
const shots=first.runs.map(r=>r.name)
const size=read('size')
const verifyAssets=(data,sha,html)=>{
   assert.equal(data.files.find(f=>f.name==='index.html').sha256,html)
   assert.equal(data.files.find(f=>/^assets\/index-.*\.js$/.test(f.name)).sha256,sha)
   for(const [key,assets] of [['all',data.files],['initial',data.files.filter(f=>f.initial)]]){
      assert.equal(assets.length,data[key].files)
      for(const k of ['bytes','gzipBytes'])assert.equal(assets.reduce((n,f)=>n+f[k],0),data[key][k])
   }
}
verifyAssets(size.after,distHash,distHtml)
for(const item of size.after.files){
  assert.equal(createHash('sha256').update(fs.readFileSync(join('dist',item.name))).digest('hex'),item.sha256)
}
const baseline=read('before-fix3/build')
// The baseline was archived without WebKit performance. A later Mac
// verification may supply a standalone run, never substitute a prior round.
const paired=runs.filter(r=>exists('before-fix3/'+r.name))
for(const r of runs)assert(paired.includes(r)||r.engine==='webkit',r.name+' 수정 전 측정 누락')
verifyAssets(size.before,baseline.dist.entrySha256,baseline.dist.htmlSha256)
const pair=(a,b,d=0)=>format(a,d)+' → '+format(b,d)
const delta=(a,b)=>{
  const percent=(b/a-1)*100
  return format(Math.abs(percent)<.005?0:percent,2)+'%'
}
write('### 파일 크기','',
  '단위는 바이트다. '+link('size','파일별 크기와 SHA-256')+'에서 경로당 한 번씩 합산했다. gzip 6단계를 파일마다 적용하고 WOFF2는 그대로 더했다. 첫 화면에는 페이지와 워커가 함께 쓰는 코드가 한 번 들어간다. 전체에는 길 찾기와 허가문도 들어간다. 서버의 실제 응답 헤더와 캐시 동작은 제외했다.','',
  row(['범위','파일 수 전 → 후','원본 전 → 후','압축 전 → 후','압축 크기 증감']),'|:---|---:|---:|---:|---:|')
for(const [key,name] of [['initial','첫 화면'],['all','전체']]){
  const a=size.before[key],b=size.after[key]
  write(row([name,pair(a.files,b.files),pair(a.bytes,b.bytes),pair(a.gzipBytes,b.gzipBytes),
    format(b.gzipBytes-a.gzipBytes,0)+' ('+delta(a.gzipBytes,b.gzipBytes)+')']))
}
write('','원형과 부조는 코드로 보내고 브라우저에서 만든다. 집옥재의 용·연꽃 도안, 월대와 기와의 처리 코드가 바뀌었다. 글꼴은 전후가 같다. 워커와 화면이 조각 모듈을 공유한다. 도면은 항목별로 묶고 모서리의 좌표 차이를 mm 단위로 보낸다. 빌드마다 원문에서 내부 출처 메모만 뺀 모든 값이 복원되는지 확인한다.','',
  '### 프레임 속도','',
  gpu+' Mac에서 Chrome '+ua+' 창을 열고 다섯 곳에서 최소 7초씩 측정했다. 아래 각 칸은 **3차 수정 전 → 후**다. 호출·삼각형은 그림자와 반사를 포함한 프레임당 평균이다. 프레임 간격은 중앙값과 95백분위(p95), 속도는 마지막 GPU 대기까지 포함한 초당 프레임 수다. Chromium SwiftShader는 같은 Mac의 CPU 렌더링이며 화면당 최소 12프레임을 수집했다.','',
  '수정 전 원자료 · '+paired.map(r=>link('before-fix3/'+r.name,labels[r.engine]+' DPR '+r.dpr)).join(' · '),'',
  '수정 후 원자료 · '+list,'',
  row(['환경 · 버퍼','장소·동작','프레임','fps','중앙 ms','p95 ms','호출','삼각형']),'|:---|:---|---:|---:|---:|---:|---:|---:|')
const summary=[],detailRows=[],shortFrames=[],dragonCost=[]
for(const d of paired){
  const name='before-fix3/'+d.name
  const before=read(name)
  for(const r of [d,before])assert.deepEqual(r.runs.map(t=>t.name),shots)
  assert.equal(before.entrySha256,baseline.test.entrySha256,name+' 이전 빌드와 불일치')
  assert.equal(before.htmlSha256,baseline.test.htmlSha256)
  for(const k of ['gpu','css','buffer','dpr','samples'])assert.deepEqual(before[k],d[k],name+' '+k)
  for(const [i,r] of d.runs.entries()){
    const b=before.runs[i]
    verifyFrames(b)
    const action=r.moving?'보행':r.pan?'회전':'정지'
    write(row([labels[d.engine]+' '+d.buffer.join('×'),r.name+' '+action,pair(b.frames,r.frames),pair(b.fps,r.fps,2),
       pair(b.medianMs,r.medianMs,1),pair(b.p95Ms,r.p95Ms,1),pair(b.calls,r.calls),pair(b.triangles,r.triangles)]))
  }
  if(d.engine==='chrome'){
    assert.equal(d.details.length,5)
    assert.equal(before.details.length,d.details.length)
    for(const [i,r] of d.details.entries()){
      const b=before.details[i]
      assert.equal(b.name,r.name)
      assert.deepEqual(b.pose,r.pose)
      assert.deepEqual(b.pos,r.pos)
      assert.deepEqual(b.eye,r.eye)
      for(const t of [r,b]){
        verifyFrames(t)
        assert.equal(t.metres,0)
        assert(Math.hypot(t.pos[0]-t.pose.x,t.pos[2]-t.pose.z)<.01)
      }
      detailRows.push(row([d.buffer.join('×'),r.name,pair(b.frames,r.frames),pair(b.fps,r.fps,2),
        pair(b.medianMs,r.medianMs,1),pair(b.p95Ms,r.p95Ms,1),pair(b.calls,r.calls),pair(b.triangles,r.triangles)]))
      if(r.name==='집옥재 쌍룡판')dragonCost.push(d.buffer.join('×')+'에서 호출 '+(r.calls-b.calls)+'회, 삼각형 '+format(r.triangles-b.triangles,0)+'개')
    }
  }
  const avg=(data,k)=>data.runs.reduce((sum,v)=>sum+v[k],0)/data.runs.length
  if(d.engine==='chrome')shortFrames.push(row([
    '다섯 곳 평균 fps · '+d.buffer.join('×'),format(avg(before,'fps'),2),format(avg(d,'fps'),2)
  ]))
  summary.push({engine:d.engine,label:labels[d.engine]+' DPR '+d.dpr,fps:pair(avg(before,'fps'),avg(d,'fps'),2),
    fpsChange:delta(avg(before,'fps'),avg(d,'fps')),
    calls:delta(avg(before,'calls'),avg(d,'calls')),triangles:delta(avg(before,'triangles'),avg(d,'triangles')),
  })
}
write('','각 장소에 같은 가중치를 준 평균 fps는 '+summary.map(r=>r.label+' '+r.fps).join(', ')+'다.')
const desktopRuns=summary.find(r=>r.label===labels.chrome+' DPR 2')
write('',
  'Chrome DPR 2의 다섯 곳에서 평균 호출 수 변화는 '+desktopRuns.calls+', 평균 삼각형 수 변화는 '+desktopRuns.triangles+'다. 집옥재는 이 다섯 곳에서 보이지 않아 아래에 계단 앞을 별도로 측정했다.')
const cpu=summary.filter(r=>r.engine==='chromium')
if(cpu.length===2)write('',
  'SwiftShader에서 큰 화면과 휴대폰 크기 순으로 평균 삼각형 수 변화율은 '+cpu.map(r=>r.triangles).join('·')+', 평균 fps 변화율은 '+cpu.map(r=>r.fpsChange).join('·')+'다. 변화율은 장소별 fps의 평균을 반올림하기 전에 계산했다. [측정기](src/benchmark.ts)는 경과 시간에 맞춰 카메라를 돌린다. 소프트웨어 렌더링은 장소별 표본 수가 적어 프레임 간격이 바뀌면 회전 중 관측한 각도와 그려진 부재 수도 달라진다. 기와와 같은 인스턴스의 조명·그림자 정점 계산이 바뀌었지만 이 비용만 따로 측정하지는 않았다.')
if(paired.length<runs.length)write('','Mac WebKit은 3차 수정 전 측정값이 없어 수정 후 원자료만 연결했다.')
const phone=runs.find(r=>r.engine==='chrome'&&r.name.endsWith('phone'))
const measured=runs.flatMap(r=>r.runs)
write('',
  '두 크기 모두 Mac에서 측정했다. '+(first.framed?'Chrome은 사이트 확대율로 실제 DPR을 맞췄고 화면에 맞게 바깥 프레임만 축소했다. ':'')+
  '모든 기기에 같은 규칙을 적용한다. DPR은 최대 2, 픽셀 수는 최대 296만이다. Chrome MSAA는 '+(first.samples===phone.samples?'두 크기 모두 '+first.samples+'배':'큰 화면 '+first.samples+'배, 휴대폰 크기 '+phone.samples+'배')+'였다. '+
  format(measured.reduce((n,r)=>n+r.frames,0),0)+'프레임에서 준비가 늦어 즉시 생성한 구역은 '+measured.reduce((n,r)=>n+r.unprepared,0)+'개다. iPhone 실기 성능은 확인하지 못했다.')
if(!runs.some(r=>r.engine==='webkit')){
   const f='perf-webkit-unavailable'
   const blocked=read(f)
   assert.equal(blocked.entrySha256,testHash)
   assert.equal(blocked.htmlSha256,testHtml)
   write('','Mac WebKit은 두 크기 모두 [측정하지 못했다]('+file(f)+'). 실행 기록은 “'+blocked.skipped+'”다.')
}
write('','### 조각과 기와 앞 다섯 자리','',
  '위 다섯 곳의 평균과 별도로 Chrome 창에서 각각 7초 이상 정지했다. 흥례문 두 시점에 집옥재 중앙 계단, 건청궁 서쪽 담과 자경전 꽃담을 더했다. 선비의 위치, 시선 방향과 실제 카메라 좌표가 전후에 일치하는지 확인했다. 단위와 원자료는 위 표와 같다.','',
  row(['실제 버퍼','시점','프레임','fps','중앙 ms','p95 ms','호출','삼각형']),
  '|:---|:---|---:|---:|---:|---:|---:|---:|',...detailRows,'',
  '집옥재 계단 앞은 '+dragonCost.join(', ')+'가 늘었다. 쌍룡과 넝쿨, 월대의 연꽃을 새긴 격자와 돌의 모서리를 추가한 비용이다. 화면 비율에 따라 보이는 범위와 그림자 영역도 달라진다.')
const previous=read('before-fix3/resources'),current=read('resources')
assert.deepEqual(previous.log.map(r=>r.id),current.log.map(r=>r.id))
assert.equal(previous.device.gpu,current.device.gpu)
for(const data of [previous,current]){
  assert.deepEqual([data.device.width,data.device.height],[786,1704])
  assert.equal(data.log.length,50)
  assert.equal(new Set(data.log.map(r=>r.id)).size,25)
  assert(data.log.every(r=>r.mainTris>0&&r.mainCalls>0))
}
const loadAt=(data,place,key)=>{
   const rows=data.log.filter(r=>place==='25곳 평균'||r.id===place)
   assert.equal(rows.length,place==='25곳 평균'?50:2)
   return rows.reduce((s,v)=>s+v[key],0)/rows.length
}
write('','### 지도에서 이동한 직후의 형상','',
 'Chromium 786×1704에서 [수정 전](artifacts/before-fix3/resources.json)과 [수정 후](artifacts/resources.json) 같은 순서로 지도 25곳을 두 번 방문했다. 도착한 첫 장면의 주 시점만 세고 그림자와 반사 화면은 뺐다. 다섯 곳의 연속 보행·회전 시험과 별개다.','',
 row(['장소','호출 전 → 후','증감','삼각형 전 → 후','증감']),'|:---|---:|---:|---:|---:|')
for(const place of ['광화문','흥례문','영제교','근정문','근정전','강녕전','교태전','경회루','향원정','집옥재','25곳 평균']){
   const cells=[place]
   for(const key of ['mainCalls','mainTris']){
     const a=loadAt(previous,place,key),b=loadAt(current,place,key)
     cells.push(pair(a,b),delta(a,b))
   }
   write(row(cells))
}
write('','집옥재에서는 경사판, 계단 앞면과 월대의 두 연꽃 띠가 추가됐다. 근경·원경은 시점과 부재 사이의 거리로 정한다. 기와의 변화는 같은 형상의 조명과 그림자 방향에 있다.')
const resident=[previous,current].map(data=>{
  const peak=data.log.reduce((a,b)=>a.bytes>b.bytes?a:b)
  const max=fn=>Math.max(...data.log.map(s=>fn(s.sizes)))/2**20
  assert.equal(+(peak.bytes/2**20).toFixed(2),data.peakMiB)
  assert.equal(+max(s=>s.standby||0).toFixed(2),data.standbyMiB)
  assert.equal(max(s=>s.images||0),0)
  return {...data,place:peak.id,allStandby:max(s=>(s.standby||0)+(s.grovesStandby||0))}
})
const retained=key=>pair(...resident.map(r=>r[key]),2)+'MiB'
write('','장면과 대기 구역·공유 원형에 남은 형상과 원본 화소의 합은 최대 '+retained('peakMiB')+'였다. 최대를 기록한 지점은 '+(resident[0].place===resident[1].place?'전후 모두 '+resident[0].place:resident.map(r=>r.place).join(' → '))+'이다. 대기 중인 건물만 따로 재면 최대 '+retained('standbyMiB')+', 수목까지 합치면 최대 '+retained('allStandby')+'였다. [업로드 뒤](src/render/pixels.ts) 텍스처의 원본 화소는 0바이트였다. GPU와 생성 중 임시 배열은 시동 측정에서 따로 다뤘다.')
const walks=[]
let routeMetres
for(const d of runs){
  const name=d.name.replace(/-(retina|phone)$/,'-walk-$1')
  if(!exists(name))continue
  for(const stage of ['before','after']){
    const prior=stage==='before',key=(prior?'before-fix3/':'')+name
    if(!exists(key)&&prior)continue
    const r=read(key),w=r.walk
    verifyCapture(key,r,prior?baseline.test.htmlSha256:testHtml)
    assert.equal(r.engine,d.engine)
    assert.equal(r.gpu,d.gpu)
    assert.equal(r.entrySha256,prior?baseline.test.entrySha256:testHash,key+' 빌드 변경 후 종주 재측정 필요')
    assert.deepEqual(r.buffer,d.buffer)
    assert.equal(r.nativeDpr,d.dpr)
    assert.equal(w.checkpoints.at(-1).name,'신무문')
    assert(Math.abs(w.metres-1208.459)<.05)
    routeMetres??=w.metres
    assert.equal(w.metres,routeMetres)
    assert.equal(w.unprepared,0)
    const sorted=w.trace.frameMs.toSorted((a,b)=>a-b)
    const p=q=>format(sorted[Math.floor((sorted.length-1)*q)])
    assert.equal(sorted.length,w.frames)
    walks.push(row([link(key,labels[d.engine]+' '+r.buffer.join('×')+(prior?' 수정 전':' 수정 후')),format(w.frames,0),p(.5),p(.95),p(.99),p(1),
      sorted.filter(t=>t>50).length,w.unprepared]))
  }
}
if(walks.length){
   write('','### 장거리 보행 중 구역 전환','',
     '광화문 안에서 신무문까지 '+format(routeMetres,3)+'m의 경로를 미리 계산하고, 빠른 걸음으로 매 화면을 그렸다. 표시 프레임마다 최대 115ms씩 진행해 구역 전환을 자주 일으키는 가속 시험이다. 간격은 ms 단위다.','',
     row(['환경 · 실제 버퍼','프레임','중앙','p95','p99','최대','50ms 초과','즉시 생성']),
     '|:---|---:|---:|---:|---:|---:|---:|---:|',...walks)
}
for(const r of timing){
  const prior=r.stage==='before'
  assert.equal(r.entrySha256,prior?baseline.dist.entrySha256:distHash,r.engine+' 시동 빌드 불일치')
  verifyCapture('startup-'+r.stage,r,prior?baseline.dist.htmlSha256:distHtml)
}
write('','### 시동과 지도 이동','',
  link('startup','수정 전후 시동·메모리 원자료')+'에서 배포본을 비교했다. '+first.css.join('×')+' CSS px, DPR '+first.dpr+'의 실제 버퍼는 '+first.buffer.join('×')+'다. 시간은 ms 단위다. 첫 장면과 첫 이동은 중앙값, 간격과 지도 이동은 최댓값이다.','',
  row(['환경','시점','시동 횟수','첫 장면','첫 이동','최장 프레임 간격']),
  '|:---|:---|---:|---:|---:|---:|')
const memory=[],transitions=[],threads=[]
const chrome={},shortMemory=[]
const order=['chrome','chromium','webkit']
const stageLabel={before:'수정 전',after:'수정 후'}
for(const engine of order){
  const pair=series.filter(r=>r.engine===engine).sort((a,b)=>a.stage==='before'?-1:1)
  if(engine!=='webkit')assert.deepEqual(pair.map(d=>d.stage),['before','after'],engine+' 시동 자료 확인')
  for(const {stage,trials,entrySha256,htmlSha256,allocation} of pair){
    if(stage==='after'){
       assert.equal(entrySha256,distHash,engine+' 배포본 변경 후 다시 측정 필요')
    }else{
       assert.equal(entrySha256,baseline.dist.entrySha256,engine+' 수정 전 배포본 확인')
       assert.equal(htmlSha256,baseline.dist.htmlSha256)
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
    assert.equal(trials.length,3,engine+' 시동 횟수')
    for(const j of jumps){
       assert(j.readyMs>=j.handlerMs)
       assert(j.gpuReadyMs>=j.readyMs,engine+' '+stage+' 지도 GPU 완료 시점 확인 필요')
       assert.equal(j.maxBlockingMs,Math.max(j.maxCallbackMs,j.handlerMs))
    }
    if(engine==='chrome')chrome[stage]={
       first:median(trials.map(t=>t.firstFrameMs)),input:median(trials.map(t=>t.interactiveMs)),
       blocking:Math.max(...jumps.map(j=>j.maxBlockingMs)),transition:Math.max(...jumps.map(j=>j.gpuReadyMs)),
       slowest:jumps.reduce((a,b)=>a.maxBlockingMs>b.maxBlockingMs?a:b).id,
       last:jumps.reduce((a,b)=>a.gpuReadyMs>b.gpuReadyMs?a:b).id
    }
    const id=[labels[engine],stageLabel[stage]]
    write(row([...id,trials.length,med('firstFrameMs'),med('interactiveMs'),max(trials,'largestStartupFrameGapMs')]))
    const progress=jumps.flatMap(j=>j.progressCallbacksMs)
    assert(progress.length>0&&progress.every(Number.isFinite))
    transitions.push(row([...id,jumps.length,max(jumps,'handlerMs'),progress.length?format(Math.max(...progress)):'미분리',
      max(jumps,'maxBlockingMs'),max(jumps,'frameGapMs'),max(jumps,'readyMs'),max(jumps,'gpuReadyMs')]))
    const m=allocation.memory
    if(engine==='chrome')shortMemory.push(mib(m.peakWebGLBytesEstimate))
    const sum=k=>m.workers.reduce((n,w)=>n+w[k],0)
    assert.equal(sum('transferredAll'),m.receivedBytes)
    assert.equal(m.arrays.allocated+sum('allocated')-sum('transferred'),m.allocatedIncludingWorkers)
    assert.equal(m.workers.length,3)
    assert.equal(sum('jobs'),542)
    threads.push(row([...id,m.workers.length,sum('jobs'),mib(sum('allocated')),mib(sum('transferred')),
       mib(sum('allocated')-sum('transferred')),mib(m.allocatedIncludingWorkers)]))
    memory.push(row([...id,mib(m.peakUsedJSHeapBytes),mib(m.arrays.allocated),mib(m.arrays.maxBeforeFinalizers),mib(m.peakWebGLBytesEstimate)]))
  }
}
const change=key=>{
  const delta=(chrome.after[key]/chrome.before[key]-1)*100
  return format(Math.abs(delta))+'% '+(delta<0?'줄':'늘')
}
// Observed progress is sampled at rAF boundaries. The difference is a
// window on the loading screen, not an isolated duration of a JS function.
const cost=['[시동 순서](src/main.ts)를 바꿔 글꼴을 불러오는 동안 워커 세 개가 석재를 만들기 시작한다. 글자를 그릴 때는 글꼴을 끝까지 기다린다. 부조 텍스처는 준비 중에 GPU에 올리고 입력용 화소를 해제한다.']
const windowMs=(stage,a,b)=>series.find(r=>r.engine==='chrome'&&r.stage===stage).trials.map(r=>{
  const at=v=>r.progress.find(p=>p.value===v)?.ms
  return at(b)-at(a)
})
const interval=(a,b)=>{
  const old=windowMs('before',a,b),now=windowMs('after',a,b)
  if([...old,...now].every(Number.isFinite))return pair(median(old),median(now),1)
}
const reliefs=interval(46,51),stones=interval(66,68)
if(reliefs&&stones){
  cost.push('Chrome에서 진행률 46~51%의 부조 준비 구간은 '+reliefs+'ms, 66~68%의 원형 준비 막바지는 '+stones+'ms였다. 세 번의 중앙값으로 각 진행률이 처음 표시된 화면 사이를 쟀다. 두 작업이 겹쳐 부조 계산에서 아낀 시간의 일부는 남은 원형을 기다리는 시간으로 옮겨갔다.')
}
cost.push('시동 때 공통 원형을 준비해 보행 도중 석물과 목조 부재를 새로 깎는 일을 피한다.')
const oldChrome=read('before-fix3/startup').measurements.filter(t=>t.engine==='chrome')
const bake=read('relief-bake'),comparison=read('carving-comparison')
const firstFrame=run=>median(run.trials.map(t=>t.firstFrameMs))
assert.equal(oldChrome.find(t=>t.stage==='after').entrySha256,baseline.dist.entrySha256)
assert.deepEqual(comparison.before,baseline.test)
assert.deepEqual(comparison.after,{entrySha256:testHash,htmlSha256:testHtml})
assert.equal(comparison.after.entrySha256,bake.finalTest)
assert.equal(comparison.frames.length,bake.finalIdenticalRGB)
assert.equal(bake.identicalRGB,bake.renderings)
assert.equal(bake.finalIdenticalRGB,bake.renderings)
for(const f of comparison.frames)assert.equal(bake.beforeRGB[f.file],f.afterRGB,f.file+' 시동 최적화 전후 비교')
const upload=bake.textureAudit
let textureNote=''
if(upload){
   const {before,after,newPages,unchangedPages}=upload
   const generated=read('carving-check').library.relief
   assert.equal(bake.font,'Bukgwol')
   assert.equal(generated.font,bake.font)
   assert.equal(generated.atlasSha256,bake.atlasSha256)
   assert.deepEqual([before.entrySha256,before.htmlSha256],[baseline.dist.entrySha256,baseline.dist.htmlSha256])
   assert.deepEqual([after.entrySha256,after.htmlSha256],[distHash,distHtml])
   assert.equal(after.relief.sha256,bake.atlasSha256)
   assert.deepEqual(after.paint,before.paint)
   assert.deepEqual(after.flagstones,before.flagstones)
   assert.deepEqual(newPages,[3,8])
   assert.equal(before.relief.pages.length,unchangedPages)
   assert.deepEqual(after.relief.pages.filter((_,i)=>!newPages.includes(i)),before.relief.pages)
   textureNote=' 산책과 똑같이 Bukgwol 글꼴을 기다린 뒤 검사한 부조 28장의 해시는 배포본이 WebGL에 넘긴 자료와 같았다. 배포본끼리 비교하면 색상 '+after.paint.depth+'장, 박석 '+after.flagstones.depth+'장, 기존 부조 '+unchangedPages+'장의 자료가 수정 전후에 바이트 단위로 일치했다.'
}
assert.equal(bake.identicalAtlas,bake.before.ms.length+bake.after.ms.length)
for(const stage of [bake.before,bake.after])assert.equal(median(stage.ms),stage.median)
const history=['before','after'].map(stage=>firstFrame(oldChrome.find(t=>t.stage===stage)))
const spread=['before','after'].map(stage=>{
  const times=series.find(t=>t.engine==='chrome'&&t.stage===stage).trials.map(t=>t.firstFrameMs)
  return format(Math.min(...times))+'~'+format(Math.max(...times))
})
const headedMemory=stage=>series.find(t=>t.engine==='chrome'&&t.stage===stage).allocation.memory
const memoryCost=stage=>headedMemory(stage).atPeak.textures
const softwareJumps=['before','after'].map(stage=>series.find(t=>t.engine==='chromium'&&t.stage===stage).trials.flatMap(t=>t.jumps))
const softwareMedian=key=>pair(...softwareJumps.map(rows=>median(rows.map(r=>r[key]))),1)
const slowestSoftware=softwareJumps.map(rows=>rows.reduce((a,b)=>a.maxBlockingMs>b.maxBlockingMs?a:b))
const longest=(key)=>chrome.before[key]===chrome.after[key]?'전후 모두 '+chrome.after[key]+' 이동':'수정 전 '+chrome.before[key]+' 이동, 수정 후 '+chrome.after[key]+' 이동'
write('',
  'Chrome에서 첫 장면까지 걸린 시간은 '+change('first')+'었고 첫 이동까지는 '+change('input')+'었다. 첫 장면은 페이지 탐색 시작부터 첫 렌더링의 GPU 완료 신호를 화면 갱신 때 확인한 상한이다. 이어 위쪽 방향키를 보내 작은 지도의 좌표가 처음 바뀔 때까지 쟀다. Chromium은 헤드리스 소프트웨어 렌더링이다.','',
  cost.join(' '),'',
  '**시동 비용을 분리한 대조**　'+link('before-fix3/startup','2차 당시의 첫 장면 중앙값')+'은 '+pair(...history,1)+'ms였다. 3차에서는 같은 2차 배포본부터 다시 쟀다. 이번 Chrome의 세 표본 범위는 전후 각각 '+spread.join('ms, ')+'ms다. 표본 수가 적어 작은 차이가 반복될지는 알 수 없다.','',
  '[부조 계산](src/render/carvings/relief.ts)에서 이웃 화소를 읽는 배열 양끝에 여백을 둬 범위 밖 접근을 없앴다. '+link('relief-bake','Chromium에서 같은 문양 28장을 다섯 번씩 만든 시간')+'의 중앙값은 '+pair(bake.before.median,bake.after.median,1)+'ms다. 생성된 '+format(bake.bytes,0)+'바이트의 해시는 열 번 모두 같았다. 배열만 고친 3차 중간본의 M4 Chrome 첫 장면은 '+format(firstFrame(bake.intermediate))+'ms였다. 그림과 형상을 고정하고 배열·준비 순서만 바꾸기 전후로 '+link('carving-comparison','같은 '+bake.finalIdenticalRGB+'개 시점')+'에서 RGB가 일치했다.'+textureNote,'',
  row(['환경','시점','이동 횟수','클릭 처리','준비 작업','연속 작업','프레임 간격','지명 확인까지','GPU 완료 확인까지']),
  '|:---|:---|---:|---:|---:|---:|---:|---:|---:|',...transitions,'',
  'Chrome의 지도 이동 중 가장 긴 연속 작업은 '+change('blocking')+'었다. 여러 프레임에 걸쳐 주변을 준비하면서 클릭부터 목적지 장면의 GPU 완료 확인까지 걸린 최장 시간은 '+format(chrome.before.transition)+'ms에서 '+format(chrome.after.transition)+'ms로 바뀌었다.','',
  '연속 작업은 '+longest('slowest')+' 때 가장 길었다. GPU 완료 확인까지 걸린 시간은 '+longest('last')+' 때 가장 길었다. 구역을 미리 만들어도 새로 보이는 부재의 버퍼 전송과 그림자·반사까지 포함한 첫 그리기는 같은 프레임에 몰릴 수 있다.','',
  'SwiftShader에서 이동별 최장 연속 작업의 중앙값은 '+softwareMedian('maxBlockingMs')+'ms, GPU 완료 확인까지의 중앙값은 '+softwareMedian('gpuReadyMs')+'ms였다. 연속 작업 최댓값은 '+slowestSoftware.map(r=>r.id+' '+format(r.maxBlockingMs)+'ms').join(' → ')+'였다. 이 값은 목적지 하나로 이동한 한 번의 결과이며 정점 계산·자료 전송·렌더링 대기 비용을 각각 분리하지 못했다.','',
  '시동마다 열 곳을 방문했다. 클릭 처리는 동기 실행 구간이다. 준비 작업은 진행률을 갱신한 콜백만 집계했다. 연속 작업은 클릭 처리와 모든 프레임 콜백(이어진 마이크로태스크 포함) 중 가장 긴 시간이다. 프레임 간격에는 렌더링 대기도 들어간다. 새 측정기는 지명이 바뀔 때 GPU에 신호를 넣고 시동과 같은 방법으로 완료 시점을 확인한다.','',
  row(['환경','시점','페이지 JS 힙 최대 표본 MiB','페이지 배열 누적 MiB','회수 통지 전 최대 MiB','WebGL 추정 최대 MiB']),
  '|:---|:---|---:|---:|---:|---:|',...memory,'',
  'Chrome의 WebGL 추정 최대치에서 텍스처가 '+format((memoryCost('after')-memoryCost('before'))/2**20,2)+'MiB 늘었다. 문양 두 장의 512×512 RGBA와 밉맵을 추가한 크기에 해당한다.','',
  '메모리는 별도 로드에서 생성 중에도 표본을 수집했다. 창 모드 Chrome은 힙 값의 갱신 간격이 길고 다른 프레임의 영향도 받는다. Chromium은 정밀 측정 옵션으로 매번 새로 실행했다. 페이지로 전송된 워커의 배열과 임시 배열·캔버스 픽셀 등 4 KiB 이상 관측한 버퍼는 중복을 제외했다. 회수 통지는 지연될 수 있다. 배열을 힙과 더하지 않는다. WebGL은 버퍼·밉 포함 텍스처·렌더버퍼·색상·깊이·MSAA 할당 추정치다. 드라이버 내부의 실제 상주량은 알 수 없다.','',
  row(['환경','시점','워커','원형','워커 누적 MiB','전송 MiB','워커 내부 MiB','페이지·워커 합계 MiB']),
  '|:---|:---|---:|---:|---:|---:|---:|---:|',...threads,'',
  '전후 모두 메모리 검사에서만 워커에 배열 할당과 전송을 세는 코드를 먼저 읽혔다. 4 KiB 이상 버퍼의 누적값에서 두 스레드가 함께 센 전송분을 한 번 뺐다. 워커 내부 수치는 전송되지 않은 임시 배열 등을 포함한다. 각 스레드의 최대 시점이 달라 최대치를 합산하지 않았다. 일반 JS 배열과 워커의 힙 전체는 측정 범위 밖이다.')
const formerHeap=oldChrome.find(r=>r.stage==='after').allocation.memory
const notifications=stage=>headedMemory(stage).arrays.finalizations
write('','**JS 힙 표본의 해석**　창 모드에서 같은 수정 전 빌드의 최대 표본이 2차에는 '+mib(formerHeap.peakUsedJSHeapBytes)+'MiB, 이번에는 '+mib(headedMemory('before').peakUsedJSHeapBytes)+'MiB였다. 3차 전후로 측정이 끝날 때까지 받은 배열 회수 통지는 '+pair(notifications('before'),notifications('after'))+'건이다. 통지 수와 갱신 시점이 달라 위의 힙 차이 전부를 새 조각의 상주 비용으로 해석하기 어렵다.')
if(heapControls?.before&&heapControls?.after){
  const pageBytes=[],heapPeaks=[]
  const controls=['before','after'].map(stage=>{
    const r=heapControls[stage]
    const ref=series.find(t=>t.stage===stage&&t.engine==='chromium')
    assert.equal(r.entrySha256,ref.entrySha256)
    assert.equal(r.htmlSha256,ref.htmlSha256)
    const peaks=r.samples.map(s=>{
      assert.equal(s.gpu,ref.allocation.gpu)
      assert.deepEqual(s.buffer,ref.allocation.buffer)
      assert.match(s.heapMethod,/enable-precise-memory-info/)
      assert(s.peakUsedJSHeapBytes>0&&s.heapSamples>0)
      return s.peakUsedJSHeapBytes
    })
    pageBytes.push(median(r.samples.map(s=>s.arrays.allocated)))
    heapPeaks.push(median(peaks))
    return stageLabel[stage]+' '+peaks.length+'회 '+mib(median(peaks))+'MiB ('+mib(Math.min(...peaks))+'~'+mib(Math.max(...peaks))+'MiB)'
  })
  // Two extra readbacks, two RGBA pages and one reusable input buffer.
  // Include its 16 guard bytes and 4 + 20 rows of float padding.
  const extraBytes=5*512*512*4+16+(4+20)*512*4
  write('','같은 배포본을 매번 새 Chromium 프로세스에서 정밀 측정한 '+link('startup','추가 대조')+'에서 시동 중 JS 힙 최대 표본의 중앙값과 범위는 '+controls.join(', ')+'였다. 이 시험에는 SwiftShader를 썼다. 창 모드의 원래 측정값은 위에 그대로 두었다.','',
    '두 중앙값의 차이는 '+format((heapPeaks[1]-heapPeaks[0])/2**20,1)+'MiB다. 별도로 집계한 페이지 배열의 누적 할당량 중앙값은 '+format(pageBytes[1]-pageBytes[0],0)+'바이트 늘었다. 새 문양 두 장의 캔버스 읽기와 저장 공간, 재사용하는 입력 배열과 필터 여백만 합해도 '+format(extraBytes,0)+'바이트다. 누적 할당량만으로 힙 최대치나 회수 뒤 남은 양을 설명할 수는 없다.')
}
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
const parentName='before-fix3/test'
const mac=read(parentName).find(r=>r.engine==='webkit')
assert.equal(mac.emulation.gpu,'Apple GPU')
assert.deepEqual([mac.emulation.width,mac.emulation.height],[786,1704])
assert.deepEqual(mac.touch.map(t=>[t.width,t.height]),[[393,852],[852,393]])
assert(mac.touch.every(t=>t.diagonal&&t.pinch&&t.resizeHeld&&t.multiTouch.includes('synthetic')))
const browserText=[
   '**부모 실행 · Mac WebKit 통과** — 2026년 12월 17일 샌드박스 밖에서 3차 수정 직전 `node scripts/test.mjs --require-webkit`을 실행했다. '+link(parentName,'부모가 남긴 두 엔진 기능 시험')+'에서 Apple GPU, 세로 버퍼 786×1704와 세로·가로 터치를 확인했다. 대각선과 핀치는 합성 DOM PointerEvent로 검사했다.'
]
for(const engine of ['chromium','webkit']){
  const r=checks.find(row=>row.engine===engine)
  const label=engine==='webkit'?'Mac WebKit':'Chromium'
  if(r.skipped){
     browserText.push('**'+label+' 샌드박스 미실행** — '+r.skipped+'. 페이지를 만들기 전에 종료했다.')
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
const readme=fs.readFileSync('README.md','utf8')
const i=readme.indexOf(start),j=readme.indexOf(end)
assert(i>=0&&j>i,'README.md의 성능 표 경계 주석 확인')
const quickRow=(label,key)=>row([label,format(chrome.before[key]),format(chrome.after[key])])
const short=[
  row([gpu+' Mac · Chrome 창 모드','수정 전','수정 후']),'|:---|---:|---:|',
  row(['첫 화면 압축 바이트',format(size.before.initial.gzipBytes,0),format(size.after.initial.gzipBytes,0)]),
  row(['배포본 전체 압축 바이트',format(size.before.all.gzipBytes,0),format(size.after.all.gzipBytes,0)]),
  ...shortFrames,
  quickRow('첫 장면 중앙값 (ms)','first'),quickRow('첫 이동 중앙값 (ms)','input'),
  quickRow('지도 이동 중 가장 긴 연속 작업 (ms)','blocking'),
  row(['WebGL 할당 추정 최대 (MiB)',...shortMemory]),'',
  '시동은 큰 화면에서 전후 세 번씩, 지도 이동은 30번씩 측정했다. 두 화면 크기 모두 같은 Mac의 Chrome에서 쟀다. '+
  (runs.some(r=>r.engine==='webkit')?'':'Mac WebKit 성능과 ')+'iPhone 실기 성능은 미측정이다. 압축 크기는 WOFF2 원본과 나머지 파일별 gzip 6단계의 합이다. [파일별 크기](artifacts/size.json)와 [프레임·시동·메모리 결과](REPORT.md#성능)를 참고하면 된다.'
]
const updated=readme.slice(0,i+start.length)+'\n\n'+short.join('\n')+'\n\n'+readme.slice(j)
if(next!==md)fs.writeFileSync('REPORT.md',next)
if(updated!==readme)fs.writeFileSync('README.md',updated)
console.log('REPORT.md 갱신 · 프레임 측정',measured.length,'개 · 시동',series.reduce((s,r)=>s+r.trials.length,0),'회')
