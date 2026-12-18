// Rebuild the two reports from captured trials. The round 3 tables are
// historical, with their own inputs archived separately in before-fix4/.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {join} from 'node:path'
import {pages} from './pages.mjs'

const slugs=Object.keys(pages)
const file=name=>'artifacts/'+name+'.json'
const read=name=>JSON.parse(fs.readFileSync(file(name),'utf8'))
const link=(name,text)=>'['+text+']('+file(name)+')'
const format=(n,d=1)=>n.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d})
const num=v=>format(v,0)
const sum=values=>values.reduce((a,b)=>a+b,0)
const mean=values=>sum(values)/values.length
const median=a=>{
  const s=a.toSorted((a,b)=>a-b)
  return (s[Math.floor((a.length-1)/2)]+s[Math.floor(a.length/2)])/2
}
const row=cells=>'| '+cells.join(' | ')+' |'
const digest=f=>createHash('sha256').update(fs.readFileSync(f)).digest('hex')
function hashes(folder){
   const index=join(folder,'index.html'),html=fs.readFileSync(index,'utf8')
   const module=html.match(/<script type="module"[^>]*src="([^"]+)"/)[1]
   return {entrySha256:digest(join(folder,module)),htmlSha256:digest(index)}
}
function verifyFrames(run){
  const t=run.trace
  for(const column of Object.values(t))assert.equal(column.length,run.frames)
  // Both elapsed seconds and FPS are stored rounded to two decimals.
  assert(Math.abs(run.fps*run.seconds-run.frames)<=(run.fps+run.seconds+.01)*.005)
  assert(run.seconds>=7&&t.frameMs.every(ms=>ms>=0))
  for(const key of ['calls','triangles','mainCalls','mainTriangles']){
     assert.equal(Math.round(mean(t[key])),run[key])
     assert(run[key]>0)
  }
  for(const [key,p] of [['medianMs',.5],['p95Ms',.95]]){
     const sorted=t.frameMs.toSorted((a,b)=>a-b)
     assert.equal(sorted[Math.floor((sorted.length-1)*p)],run[key])
  }
  assert.equal(run.peakCalls,Math.max(...t.calls))
  assert.equal(run.peakTriangles,Math.max(...t.triangles))
  assert.equal(run.unprepared,0)
}
function verifyAssets(data,build,slug,before){
   assert.equal(data.files.find(f=>f.name===(before?'':slug+'/')+'index.html').sha256,build.htmlSha256)
   assert.equal(data.files.find(f=>/^assets\/index-.*\.js$/.test(f.name)).sha256,build.entrySha256)
   for(const [key,assets] of [['all',data.files],['initial',data.files.filter(f=>f.initial)]]){
      assert.equal(assets.length,data[key].files)
      for(const k of ['bytes','gzipBytes'])assert.equal(sum(assets.map(f=>f[k])),data[key][k])
   }
   if(!before)for(const f of data.files)assert.equal(digest(join('dist',f.name)),f.sha256,f.name)
}
function verifyBuild(r,expected,slug,stage){
   assert.equal(r.palace,slug)
   assert.equal(r.stage,stage)
   assert.equal(r.engine,'chrome')
   assert.equal(r.headless,false)
   for(const k of ['entrySha256','htmlSha256'])
     assert.equal(r[k],expected[k],slug+' '+stage+' 빌드 확인 뒤 재측정 필요 · '+k)
}
function verifyDevice(d,screen){
   assert.deepEqual([...d.css,d.dpr],screen==='retina'?[1280,839,2]:[393,852,3])
   assert.match(d.gpu,/Apple/)
   assert.match(d.ua,/Chrome\//)
   assert.equal(d.dpr,d.nativeDpr)
   const [x,y]=d.css
   const ratio=Math.min(d.dpr,2,Math.sqrt(2960000/(x*y)))
   assert.deepEqual(d.buffer,[Math.floor(x*ratio),Math.floor(y*ratio)])
}
function timing(prefix,screen,build,slug,stage,workers){
   const path=prefix+(screen==='retina'?'startup':'startup-phone')
   const data=read(path).measurements.find(r=>r.engine==='chrome'&&r.stage===stage)
   assert(data&&!data.skipped,path+' '+stage+' 시동 측정 누락')
   verifyBuild(data,build,slug,stage)
   const {trials,allocation}=data
   assert.equal(trials.length,3)
   for(const record of [allocation,...trials])verifyDevice(record,screen)
   const m=allocation.memory
   assert.deepEqual(m.unknownFormats,[])
   assert(m.peakWebGLBytesEstimate>0)
   assert.equal(m.workers.length,3)
   assert.equal(sum(m.workers.map(w=>w.jobs)),workers)
   assert.equal(sum(m.workers.map(w=>w.transferredAll)),m.receivedBytes)
   const jumps=trials.flatMap(t=>t.jumps)
   for(const t of trials){
      assert(t.firstFrameMs>=t.readyMs&&t.interactiveMs>=t.firstFrameMs)
      assert.equal(t.jumps.length,10)
      const steps=t.progress.map(i=>i.value)
      assert.equal(steps.at(-1),100)
      assert.deepEqual(steps,steps.toSorted((a,b)=>a-b))
   }
   for(const j of jumps){
      assert(j.gpuReadyMs>=j.readyMs&&j.readyMs>=j.handlerMs)
      assert.equal(j.maxBlockingMs,Math.max(j.handlerMs,j.maxCallbackMs))
      assert(j.progressCallbacksMs.every(t=>t>=0&&t<=j.maxCallbackMs))
   }
   const med=key=>median(trials.map(t=>t[key]))
   return {path,ready:med('readyMs'),first:med('firstFrameMs'),move:med('interactiveMs'),
      trials:trials.map(r=>r.firstFrameMs),peak:m.peakWebGLBytesEstimate/2**20,
      jump:median(jumps.map(r=>r.gpuReadyMs)),block:Math.max(...jumps.map(r=>r.maxBlockingMs))}
}
function collect(slug,before=false){
   const {name,scene}=pages[slug]
   const buk=slug==='gyeongbokgung',prefix=buk?'':slug+'/',stage=before?'before':'after'
   const build=before?read('before-fix4/build'):{dist:hashes(join('dist',slug)),test:hashes(join('.work/dist-test',slug))}
   const size=read(prefix+'size')[stage]
   verifyAssets(size,build.dist,slug,before)
   const workers=buk?542:2*JSON.parse(fs.readFileSync('data/'+scene+'/carvings.json')).length
   const screenResult=screen=>{
      const path=(before?'gyeongbokgung/before-':prefix)+'perf-chrome-'+screen
      const data=read(path)
      verifyBuild(data,build.test,slug,stage)
      verifyDevice(data,screen)
      assert.equal(data.runs.length,5)
      for(const run of [...data.runs,...data.details])verifyFrames(run)
      const avg=key=>mean(data.runs.map(r=>r[key]))
      return {path,data,fps:avg('fps'),calls:avg('calls'),tris:avg('triangles'),main:avg('mainCalls'),mainTris:avg('mainTriangles'),
         max95:Math.max(...data.runs.map(r=>r.p95Ms)),timing:timing(prefix,screen,build.dist,slug,stage,workers)}
   }
   const retina=screenResult('retina'),phone=screenResult('phone')
   const poses=r=>r.data.runs.map(v=>[v.name,v.moving,v.pan])
   assert.deepEqual(poses(retina),poses(phone))
   return {title:before?'경복궁 수정 전':name,slug,prefix,retina,phone,size,workers}
}

// Keep the test build check above independent of the production entry.
// Neither the developer server nor SwiftShader contributes a timing here.
const rows=[collect('gyeongbokgung',true),...slugs.map(slug=>collect(slug))]
const [prior,current]=rows
const device=current.retina.data
const ua=device.ua.match(/Chrome\/([\d.]+)/)[1]
const gpu=device.gpu.match(/Apple M\d+[^,)]*/)?.[0]??device.gpu
const chrome='macOS · '+gpu+' · Chrome '+ua+' 창 모드'
const screens=[['retina','큰 화면'],['phone','휴대폰 크기']]
const jump=(a,b)=>format(b-a,3)
const browserText=[
  row(['페이지와 기록','장면 행','방문점','중심 보행 (m)','Chromium','Mac WebKit']),
  '|:--|--:|--:|--:|:--|:--|'
]
for(const {slug,title,prefix} of rows.slice(1)){
   const tests=read(prefix+'test'),web=tests.find(r=>r.engine==='webkit')
   const cr=tests.find(r=>r.engine==='chromium')
   assert(cr&&!cr.skipped&&web,slug+' 브라우저 확인 필요')
   assert.equal(cr.keyboard.records,read(prefix+'geometry').checked/3)
   assert.equal(cr.emulation.width,786)
   assert.equal(cr.emulation.height,1704)
   for(const series of [cr.touch,cr.synthetic]){
      assert.deepEqual(series.map(r=>[r.width,r.height]),[[393,852],[852,393]])
      assert(series.every(t=>t.advance>0&&t.diagonal&&t.pinch&&t.slide&&t.rotate&&t.resizeHeld))
   }
   assert(cr.touch.every(t=>t.multiTouch.startsWith('CDP')))
   assert.equal(read(prefix+'safe-area').runs.length,8)
   const visitCount=Array.isArray(cr.keyboard.stops)?cr.keyboard.stops.length:cr.keyboard.stops
   const route=cr.passage??cr.traversals.axis
   browserText.push(row([link(prefix+'test',title),num(cr.keyboard.records),visitCount,
     format(route.distance,3),'통과',web.skipped?'미실행':'통과']))
}
const quick=[
   chrome+'에서 보행 두 곳, 시선을 돌린 두 곳, 정지한 한 곳을 각각 7초 이상 측정한 평균이다. 첫 장면은 배포본을 세 번 연 시간의 중앙값이다.','',
   row(['궁궐','첫 접속 압축 (B)','큰 화면 fps','휴대폰 크기 fps','첫 장면 (ms) 큰 화면 / 휴대폰 크기']),
   '|:--|--:|--:|--:|--:|',
   ...rows.map(r=>row([link(r.prefix+'size',r.title),num(r.size.initial.gzipBytes),format(r.retina.fps,2),
      format(r.phone.fps,2),format(r.retina.timing.first)+' / '+format(r.phone.timing.first)])),
   '',
   '두 화면의 3D 버퍼는 2125×1392와 786×1704다. 둘 다 같은 Mac에서 쟀다. iPhone 실기와 WebKit 성능은 미측정이다. [궁별 호출·삼각형 수, 시동과 측정 조건](REPORT.md#성능)에서 원자료를 볼 수 있다.'
]
const output=[]
const write=(...args)=>output.push(...args)
const percent=(a,b)=>format((b/a-1)*100,2)+'%'
write('### 페이지별 다운로드','',
   '각 하위 주소를 처음 열어 요청한 파일을 경로마다 한 번씩 더했다. 전체에는 길 찾기와 허가문까지 포함한다. 파일별 gzip 6단계 합산값에 WOFF2 원본 크기를 더했다. 단위는 바이트다. 실제 호스트의 압축 설정·응답 헤더·캐시와 인터넷 전송 시간은 포함하지 않는다.','',
   row(['페이지와 파일 명세','처음 / 전체 파일 수','처음 원본','처음 압축','전체 원본','전체 압축']),
   '|:--|--:|--:|--:|--:|--:|')
for(const {title,prefix,size} of rows){
   const {initial:a,all:b}=size
   write(row([link(prefix+'size',title),a.files+' / '+b.files,num(a.bytes),num(a.gzipBytes),num(b.bytes),num(b.gzipBytes)]))
}
const prev=prior.size.initial.gzipBytes,after=current.size.initial.gzipBytes
write('','경복궁은 4차 직전보다 첫 접속 '+num(after-prev)+' B('+percent(prev,after)+'), 전체 '+
   num(current.size.all.gzipBytes-prior.size.all.gzipBytes)+' B('+percent(prior.size.all.gzipBytes,current.size.all.gzipBytes)+') 증가했다. '+
   '공통 엔진에 장면 선택, 여러 궁에서 쓰는 건축·지형 처리와 연결 메뉴가 들어갔고 모듈을 나누면서 압축 단위도 달라졌다. 개별 변경의 기여도는 따로 재지 않았다. 다른 궁의 배치·글꼴·전용 워커가 섞이는지는 요청 목록과 모듈별 소속을 함께 검사했다.',
   '','### 두 화면에서의 그리기 비용','',
   '**'+chrome+'**. CSS 1280×839·DPR 2에서 실제 3D 버퍼 2125×1392, CSS 393×852·DPR 3에서 786×1704를 확인했다. '+
   '휴대폰 크기는 Mac에서 화면 크기와 픽셀 비율을 모사했다. Chrome 사이트 확대율로 기기 픽셀 비율을 맞추고 앞에 보이는 탭에서 실행했다. [시험용 빌드 측정 코드](src/benchmark.ts)는 시점마다 준비 프레임 세 장을 그린 뒤 7초 이상 돈다. '+
   '초당 프레임 수는 프레임 수를 최종 동기화까지의 경과 시간으로 나눈 값이다. 헤드리스 Chromium의 소프트웨어 WebGL, 영상의 재생 속도, 실제 iPhone·Safari의 성능과 구분한다.','',
   '아래 표는 보행 두 곳·좌우 회전 두 곳·정지 한 곳에 같은 가중치를 줬다. 호출과 삼각형은 프레임당 평균이며, 전체에는 그림자 등 별도 그리기가 포함된다. p95 열은 다섯 지점별 프레임 간격의 95백분위 중 가장 큰 값이다. 궁 이름을 누르면 프레임별 원자료를 볼 수 있다.','',
   row(['페이지','화면','호출 전체 / 주 장면','삼각형 전체 / 주 장면','fps','최대 p95 (ms)']),
   '|:--|:--|--:|--:|--:|--:|')
for(const r of rows)for(const [k,label] of screens){
   const x=r[k]
   write(row([link(x.path,r.title),label,num(x.calls)+' / '+num(x.main),num(x.tris)+' / '+num(x.mainTris),
      format(x.fps,2),format(x.max95,2)]))
}
write('','경복궁은 4차 전후 같은 자리, 같은 기기에서 다시 쟀다. 표의 평균을 반올림하기 전에 구한 차이(수정 후 − 수정 전)는 큰 화면에서 '+jump(prior.retina.fps,current.retina.fps)+
  ' fps, 휴대폰 크기에서 '+jump(prior.phone.fps,current.phone.fps)+' fps였다. '+
  '짧은 구간의 값은 화면 갱신 빈도와 당시 시스템 부하에 영향을 받는다. '+
  '경복궁 세부 조각 앞의 별도 측정은 다섯 곳 평균에 합산하지 않았다. 새 네 궁에는 이전 단일 페이지에 대응하는 장면이 없다.',
  '','### 지점별 프레임 기록','',
  '두 수치의 순서는 큰 화면, 휴대폰 크기다. 호출과 삼각형은 전체 그리기 기준이다.','',
  row(['궁궐','장소','동작','호출 수','삼각형 수','fps','p95 (ms)']),
  '|:--|:--|:--|--:|--:|--:|--:|')
for(const r of rows.slice(1))for(const [i,a] of r.retina.data.runs.entries()){
   const b=r.phone.data.runs[i]
   const pair=(key,d=0)=>format(a[key],d)+' / '+format(b[key],d)
   write(row([r.title,a.name,a.moving?'보행':a.pan?'회전':'정지',pair('calls'),pair('triangles'),pair('fps',2),pair('p95Ms',2)]))
}

write('','### 시동과 지도 이동','',
   '배포본을 로컬 서버에서 새 주소와 캐시 비활성 응답으로 세 번씩 열었다. 시간은 탐색 시작부터의 ms다. 입력 가능은 첫 장면을 제출하고 입력을 열었을 때, 첫 장면은 이후의 WebGL 완료 신호를 화면 갱신 때 확인한 상한, 첫 이동은 위 화살표에 작은 지도가 반응한 시점이다. 중앙값과 첫 장면 세 번의 원값을 함께 기록한다.','',
   row(['페이지와 시동 원자료','화면','입력 가능','첫 장면','첫 이동','첫 장면 세 번 (ms)']),
   '|:--|:--|--:|--:|--:|:--|')
for(const r of rows)for(const [k,label] of screens){
   const t=r[k].timing
   write(row([link(t.path,r.title),label,format(t.ready),format(t.first),format(t.move),t.trials.map(n=>format(n)).join(' / ')]))
}
write('',
   '지도에서 직접 이동한 10곳 × 3회에 대해 클릭부터 GPU 신호 확인까지의 중앙값과 가장 긴 연속 작업을 분리했다. 연속 작업은 클릭 처리기와 준비 중 각 화면 갱신 콜백의 관측 시간 중 가장 큰 값이다. 별도로 한 번 더 열어 WebGL 버퍼·텍스처·렌더버퍼와 캔버스의 할당을 추정했다. 드라이버 캐시와 실제 상주량은 알 수 없다. 워커 일감은 가까운 형상과 먼 형상을 각각 센다.','',
   row(['페이지','화면','지도 이동 중앙값 (ms)','최장 연속 작업 (ms)','WebGL 최대 추정 (MiB)','워커 일감']),
   '|:--|:--|--:|--:|--:|--:|')
for(const r of rows)for(const [k,label] of screens){
   const t=r[k].timing
   write(row([r.title,label,format(t.jump),format(t.block),format(t.peak),r.workers]))
}
write('',
  '비교 기준은 [4차 직전 단일 페이지의 빌드 해시](artifacts/before-fix4/build.json)다. 앞선 3차 측정 후 HTML이 바뀌어 이 표에는 두 버전을 같은 측정기로 다시 실행한 값만 썼다. [표 생성기](scripts/perf.mjs)는 하위 페이지별 HTML·진입 스크립트 해시, 요청 목록의 각 파일과 프레임별 통계를 다시 검사한다. [시동 관측 방법](scripts/measure-page.mjs)과 [반복 실행기](scripts/measure.mjs)를 참고한다.')
function replace(md,tag,lines){
   const start='<!-- '+tag+':START -->',end='<!-- '+tag+':END -->'
   const i=md.indexOf(start),j=md.indexOf(end)
   assert(i>=0&&j>i&&i===md.lastIndexOf(start)&&j===md.lastIndexOf(end),tag+' 표 범위 확인')
   return md.slice(0,i+start.length)+'\n\n'+lines.join('\n')+'\n\n'+md.slice(j)
}
const doc=name=>fs.readFileSync(name,'utf8')
const readme=replace(doc('README.md'),'PERF',quick)
const report=replace(replace(doc('REPORT.md'),'PERF',output),'BROWSERS',browserText)
for(const [name,text] of [['README.md',readme],['REPORT.md',report]])if(text!==doc(name))fs.writeFileSync(name,text)
console.log('궁별 두 화면과 시동·용량·브라우저 검산 완료 · '+chrome)
