// Local measurement runner. Playwright drives pages directly by default.
// --window opens a one-use runner URL for an already running, headed Mac
// browser. Both paths run the same page code and verify actual buffer sizes.
import fs from 'node:fs'
import {resolve,relative,extname,join} from 'node:path'
import {createServer} from 'node:http'
import {execFileSync} from 'node:child_process'
import {randomBytes,createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {build} from 'vite'
import {artifacts,buk,dataDir,palace,expectedCarvings} from './palace.mjs'
import {launch,summary,route as originalRoute} from './browser.mjs'
import {detailScreens} from './carving-views.mjs'
import {measurePage,measureWorker} from './measure-page.mjs'

const walk=buk?undefined:JSON.parse(fs.readFileSync(dataDir+'walks.json'))[palace]
const route=buk?originalRoute:walk.routes.axis.stops
const flag=s=>process.argv.includes('--'+s)
const option=(s,d)=>process.argv.find(t=>t.startsWith('--'+s+'='))?.split('=')[1]??d
const quick=flag('quick'),framed=flag('window')
const stage=flag('before')?'before':'after',startup=flag('startup')
// Compare the old single HTML entry with the actual page used by Pages.
assert(buk||stage==='after','4차 수정 전에는 경복궁 한 곳만 있었습니다.')
const subfolder=stage==='before'?'':palace+'/'
const walking=flag('walk'),heapOnly=flag('memory-only')
assert(!walking||!startup,'종주 측정은 perf 명령으로 실행')
const engine=option('engine',framed||!startup?'chrome':'chromium')
assert(['chrome','webkit','chromium'].includes(engine))
assert(!framed||engine==='chrome')
assert(!heapOnly||(startup&&!quick&&engine==='chromium'),'--memory-only는 Chromium 시동의 별도 정밀 측정에 사용하세요.')
const baseline=resolve(option('baseline',startup?'.work/fix4/base/dist':'.work/fix4/base/dist-test'))
const folder=stage==='before'?baseline:resolve(startup?'dist':'.work/dist-test')
assert(relative('.',folder)&&!relative('.',folder).startsWith('..'))
if(buk&&startup&&stage==='after'&&flag('compare')){
   assert(relative('.',baseline)&&!relative('.',baseline).startsWith('..'))
   if(fs.existsSync(join(baseline,'index.html'))){
      execFileSync(process.execPath,[...process.argv.slice(1),'--before'],{stdio:'inherit'})
   }else console.warn('이 작업 폴더에 수정 전 배포본이 없어 수정 후만 측정합니다.')
}
if(!startup&&stage==='after')await build({mode:'test',logLevel:'warn'})
const base=fs.readFileSync(join(folder,subfolder,'index.html'),'utf8')
const entry=base.match(/<script type="module"[^>]*src="([^"]+)"/)[1]
const sha=createHash('sha256').update(fs.readFileSync(join(folder,subfolder,entry))).digest('hex')
const desktop={name:'retina',width:1280,height:839,dpr:2}
const phone={name:'phone',width:393,height:852,dpr:3}
const trials=quick?1:Number(option('trials',3))
assert(Number.isInteger(trials)&&trials>=1&&trials<=10)
// The allocation probe gets its own load before the timing series. In a
// normal Chrome window this avoids retaining data from earlier test frames.
const loads=heapOnly?Array(trials).fill('memory'):['memory',...Array(trials).fill('startup')]
const cases=(flag('phone')?[phone]:startup||quick||flag('retina')?[desktop]:[desktop,phone]).flatMap(screen=>
   (startup?loads:[walking?'walk':'perf']).map(kind=>({
     ...screen,kind,stage,quick,framed,
     places:walk?.jumps,views:walk?.samples,from:walk?.routes.axis.start,slug:palace,
     details:!quick&&kind==='perf'&&engine==='chrome'?(buk?detailScreens:(walk.details??[])):[],
     precise:!framed&&engine!=='webkit',route:walking?route:undefined
   })))
const suffix=walking?'-walk':''
const token='/'+randomBytes(16).toString('hex')+'/'
const timeout=quick?150000:600000
// Keep the parent's earlier results in before-fix4/ intact when repeating
// the baseline on the current Mac, with both runs using today's runner.
const repeat=!quick&&stage==='before'&&!startup
const out=quick?'.work/fix4/quick/'+palace:repeat?'artifacts/gyeongbokgung':artifacts
fs.mkdirSync(out,{recursive:true})
const save=(name,r)=>fs.writeFileSync(join(out,(repeat?'before-':'')+name+'.json'),JSON.stringify(r,null,2)+'\n')
const notes={
  timing:'탐색 시작 기준 ms. ready는 첫 장면 제출과 입력 허용, firstFrame은 바로 뒤에 넣은 WebGL 동기화 신호를 다음 프레임부터 확인한 상한, interactive는 ArrowUp에 작은 지도가 처음 움직인 시점, splashGone은 초기 화면 전환 종료다. frameGap은 rAF 간격이다. longtask를 지원하는 엔진은 50ms 이상 작업도 기록한다.',
  jumps:'지도의 실제 이동 단추를 누른다. handler는 클릭 동기 실행 시간, maxCallback은 각 rAF 콜백 시작부터 이어지는 마이크로태스크가 끝나고 같은 프레임의 다음 관측 콜백이 시작할 때까지의 최장 시간, maxBlocking은 둘 중 큰 값이다. progressCallbacksMs는 준비 진행률 글자를 갱신한 콜백의 시간이다. frameGap은 최장 rAF 간격이다. ready는 지도를 닫고 목적지 장면을 제출해 지명이 바뀌었을 때, gpuReady는 그 직후 넣은 WebGL 신호의 완료를 화면 갱신 때 확인한 상한이다.',
  memory:'속도와 분리한 별도 로드. peakUsedJSHeapBytes는 준비 도중 큰 배열 생성·Canvas 픽셀 추출·GL 할당을 포함한 표본 최대값이다. 엔진이 값을 제공하지 않으면 null이다. arrays는 임시 배열 포함 4 KiB 이상 관측한 backing store의 누적량과 최종화 알림 전 상한이다. arrays에 페이지로 넘어온 워커의 배열을 포함한다. workers는 메모리 시험에서만 워커의 첫 의존성으로 측정기를 넣어 집계한 임시 배열과 전송량이다. allocatedIncludingWorkers는 4 KiB 이상 관측한 양쪽 할당량에서 전송분 중복을 뺀 값이다. 스레드별 최대 시점은 다르며 힙에 합산하지 않는다.',
  webgl:'버퍼·텍스처(배열·밉 포함)·렌더버퍼의 할당 및 삭제와 캔버스 RGBA8·깊이·MSAA·해상도에서 추정한 바이트다. 드라이버 내부 캐시, 컴포지터, 실제 GPU 상주량은 웹 API로 확인할 수 없다.'
}
const metadata={palace,engine,entrySha256:sha,htmlSha256:createHash('sha256').update(base).digest('hex'),
 stage,measuredAt:new Date().toISOString(),headless:!framed&&engine!=='chrome',
 emulation:engine==='webkit'?'macOS WebKit · 화면 모사 · iPhone 실기 아님':engine==='chrome'?'macOS Chrome · Apple GPU':'Chromium headless'}
const records=[]
function persist(skipped){
 if(!startup){
    if(skipped)save('perf-'+engine+suffix+'-unavailable',{...metadata,skipped})
    return
 }
 const filename=flag('phone')?'startup-phone':'startup'
 const path=join(out,filename+'.json')
 const log=fs.existsSync(path)?JSON.parse(fs.readFileSync(path)):{notes,measurements:[]}
 if(heapOnly){
   if(skipped)return
   // Start each process independently; do not replace the original
   // allocation probe, timing trials, or their respective build ids.
   log.heapControls??={}
   log.heapControls[stage]={...metadata,samples:records.map(({memory,gpu,buffer,dpr})=>({gpu,buffer,dpr,...memory}))}
   save(filename,log)
   return
 }
 const record={...metadata,skipped,trials:records.filter(r=>r.kind==='startup'),allocation:records.find(r=>r.kind==='memory')}
 log.measurements=log.measurements.filter(r=>r.engine!==engine||r.stage!==stage)
 log.measurements.push(record)
 log.notes={...notes}
 if(log.measurements.some(r=>!r.htmlSha256&&r.trials?.length)){
   log.notes.earlier='HTML 해시가 없는 최초 Chrome 측정분은 클릭 때와 화면 갱신 때 지명을 확인했다. 초기에 기록한 maxCallbackMs·maxBlockingMs에는 마지막 그리기의 일부가 누락될 수 있어 연속 작업 비교에서 제외한다. 지도 GPU 완료와 준비 전용 콜백은 미측정이다.'
 }
 save(filename,log)
}
function receive(index,data){
 assert.equal(index,records.length)
 const job=cases[index]
 assert(!data.error,data.error)
 assert.equal(data.kind,job.kind)
 assert.equal(data.stage,stage)
 assert.deepEqual(data.css,[job.width,job.height])
 assert.equal(data.dpr,job.dpr)
 assert.equal(data.nativeDpr,job.dpr)
 if(job.kind==='startup'){
   assert(data.firstFrameMs>=data.readyMs&&data.interactiveMs>=data.firstFrameMs)
   assert.equal(data.jumps.length,quick?2:(job.places?.length??10))
   for(const j of data.jumps){
     assert(j.frames>0&&j.gpuReadyMs>=j.readyMs&&j.readyMs>=j.handlerMs)
     assert.equal(j.maxBlockingMs,Math.max(j.handlerMs,j.maxCallbackMs))
     assert(j.progressCallbacksMs.every(v=>v>=0&&v<=j.maxCallbackMs))
   }
   const progress=data.progress.map(e=>e.value)
   assert(progress.length>=3&&progress.at(-1)===100,'시작 진행 표시')
   assert.deepEqual(progress,progress.toSorted((a,b)=>a-b))
 }
 if(engine==='chrome')assert(/Apple/.test(data.gpu)&&/Chrome\//.test(data.ua),'Mac Chrome Apple GPU 필요 '+data.gpu)
 if(engine==='webkit')assert(/Apple/.test(data.gpu)&&!data.ua.includes('Chrome/'),'Mac WebKit Apple GPU 필요')
 if(job.kind==='memory'){
   assert.deepEqual(data.memory.unknownFormats,[])
   assert.equal(data.memory.canvasBuffer.width,data.buffer[0])
   assert(data.memory.peakWebGLBytesEstimate>0&&data.memory.arrays.largest>0)
   const workers=data.memory.workers
   assert.equal(workers.length,3)
   assert(workers.every(w=>w&&w.allocated>=w.transferred&&w.transferred>0))
   assert.equal(workers.reduce((n,w)=>n+w.jobs,0),expectedCarvings)
   assert.equal(workers.reduce((n,w)=>n+w.transferredAll,0),data.memory.receivedBytes)
 }
 if(data.kind==='perf'){
   assert.equal(data.runs.length,quick?1:5)
   const poses=items=>items.map(({name,pose})=>({name,pose}))
   assert.deepEqual(poses(data.details),poses(job.details))
   for(const m of [...data.runs,...data.details]){
     assert(m.calls>0&&m.triangles>0&&m.frames>0)
     assert.equal(m.frames,m.trace.frameMs.length)
     assert.equal(m.unprepared,0,'보행 중 구역 생성')
   }
   fs.rmSync(join(out,'perf-'+engine+'-unavailable.json'),{force:true})
   save('perf-'+engine+'-'+job.name,{...metadata,...data})
 }
 if(data.kind==='walk'){
   const m=data.walk
   assert(m.frames>0&&m.elapsedMs>0)
   for(const arr of Object.values(m.trace))assert.equal(arr.length,m.frames)
   assert.equal(m.checkpoints.length,quick?1:route.length)
   if(!quick&&buk)assert(Math.abs(m.metres-1208.459)<.05,'종주 거리')
   assert.equal(m.unprepared,0,'보행 중 구역 즉시 생성')
   fs.rmSync(join(out,'perf-'+engine+suffix+'-unavailable.json'),{force:true})
   save('perf-'+engine+suffix+'-'+job.name,{...metadata,...data})
 }
 records.push(data)
 if(startup&&records.length===cases.length)persist()
 console.log(data.gpu,data.buffer,data.kind,data.runs?.map(x=>[x.name,x.fps,x.p95Ms])??data.memory??data.walk?.summary??
    {ready:data.readyMs,first:data.firstFrameMs,input:data.interactiveMs,jumps:data.jumps.map(j=>[j.id,j.maxBlockingMs,j.readyMs])})
}

const mime={'.css':'text/css','.js':'text/javascript','.woff2':'font/woff2','.txt':'text/plain','.json':'application/json'}
let finish,fail
const completion=new Promise((ok,bad)=>{finish=ok;fail=bad})
const server=createServer(async(req,res)=>{
 const reply=(status,body,type='text/plain')=>{
   res.writeHead(status,{'content-type':type,'cache-control':'no-store'})
   res.end(body)
 }
 try{
   if(req.headers.host!==host||!req.url.startsWith(token))return reply(404,'')
   const publicPath=new URL(req.url,origin).pathname.slice(token.length)
   if(framed&&publicPath===''){
      return reply(200,`<!doctype html><html lang="ko"><meta charset="utf-8"><title>${palace} · 로컬 측정</title>
  <style>body{overflow:hidden;background:#19332d;color:#fff0df;font:14px system-ui;text-align:center;margin:0} iframe{border:none;transform-origin:top left} p{margin:8px}</style>
  <p id="state">${palace} · 자료를 준비하고 있습니다</p><div id="sample"></div>
  <script>
  const jobs=${JSON.stringify(cases)}
  let i=0
  const statusLine=document.querySelector('#state')
  let stable=0
  function run(){
    const panel=document.querySelector('#sample')
    panel.replaceChildren()
    if(i>=jobs.length){statusLine.textContent='측정 완료 · 결과를 저장했습니다';return}
    const job=jobs[i]
    if(devicePixelRatio!==job.dpr||stable<6){
      stable=devicePixelRatio===job.dpr?stable+1:0
      const msg='현재 DPR '+devicePixelRatio+' · 브라우저 확대/축소로 DPR '+job.dpr+'에 맞춰 주세요'
      if(statusLine.textContent!==msg)statusLine.textContent=msg
      requestAnimationFrame(run)
      return
    }
    stable=0
    statusLine.textContent=(i+1)+' / '+jobs.length+' · '+job.kind+' · '+job.width+' × '+job.height+' · DPR '+devicePixelRatio
    const frame=document.createElement('iframe')
    frame.width=job.width
    frame.height=job.height
    const scale=Math.min(1,(innerHeight-60)/job.height,innerWidth/job.width)
    frame.style.transform='translateX('+Math.max(0,(innerWidth-job.width*scale)*.5)+'px) scale('+scale+')'
    frame.src='./run/'+i+'/${subfolder}'+(job.kind==='perf'||job.kind==='walk'?'?test':'')
    panel.append(frame)
  }
  window.addEventListener('message',async e=>{
    if(e.origin!==location.origin||e.source!==document.querySelector('iframe')?.contentWindow)return
    const result=await fetch('./result/'+i,{method:'POST',body:JSON.stringify(e.data)})
    if(!result.ok){statusLine.textContent='측정 실패 · '+await result.text();return}
    i++;run()
  })
  run()
  </script></html>`,'text/html; charset=utf-8')
   }
   const post=publicPath.match(/^result\/(\d+)$/)
   if(framed&&post&&req.method==='POST'&&req.headers.origin===origin){
     let body=''
     req.setEncoding('utf8')
     for await(const part of req){body+=part;assert(body.length<1000000)}
     receive(+post[1],JSON.parse(body))
     reply(200,'ok')
     if(records.length===cases.length)finish()
     return
   }
   const m=publicPath.match(/^run\/(\d+)\/(.*)$/)
   if(!m||!cases[m[1]])return reply(404,'')
   if(m[2]===subfolder){
     const init=`<script>window.measurement=(${measurePage.toString()})(${JSON.stringify(cases[m[1]])}).catch(e=>({error:e.stack+' '+e}));${framed?"measurement.then(record=>parent.postMessage(record,location.origin))":''}</script>`
     return reply(200,base.replace('<head>',()=>'<head>'+init),'text/html; charset=utf-8')
   }
   if(!/^(assets|fonts)\/[a-zA-Z0-9._-]+$/.test(m[2])||!mime[extname(m[2])])return reply(404,'')
   if(cases[m[1]].kind==='memory'){
      if(m[2]==='assets/allocation-probe.js')return reply(200,'('+measureWorker.toString()+')()',mime['.js'])
      if(/^assets\/(?:stone|donggwol|deoksugung|gyeonghuigung)\.worker-[\w-]+\.js$/.test(m[2])){
         return reply(200,'import "./allocation-probe.js";\n'+fs.readFileSync(join(folder,m[2]),'utf8'),mime['.js'])
      }
   }
   reply(200,fs.readFileSync(join(folder,m[2])),mime[extname(m[2])])
 }catch(e){reply(400,e.message);if(framed)fail(e)}
})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const host='127.0.0.1:'+server.address().port,origin='http://'+host,url=origin+token
let browser,timer
try{
 if(framed){
   console.log('이 컴퓨터의 '+engine+' 창에서 열기',url)
   timer=setTimeout(()=>fail(Error('측정 시간 초과')),timeout)
   await completion
 }else{
   for(const [i,job] of cases.entries()){
     try{browser=await launch(engine,engine!=='chrome',true)}
     catch(e){persist(summary(e));throw new Error(engine+' '+summary(e))}
     const viewport={width:job.width,height:job.height}
     const page=await browser.newPage({viewport,screen:viewport,deviceScaleFactor:job.dpr,locale:'ko-KR',isMobile:job.name==='phone',hasTouch:job.name==='phone'})
     page.on('pageerror',err=>console.error(err))
     page.on('console',msg=>{if(msg.type()==='error')console.error(msg.text())})
     await page.goto(url+'run/'+i+'/'+subfolder+(job.kind==='perf'||job.kind==='walk'?'?test':''),{timeout})
     const data=await page.evaluate(()=>window.measurement)
     receive(i,data)
     await browser.close()
     browser=undefined
   }
 }
}finally{
 clearTimeout(timer)
 await browser?.close()
 server.close()
}
