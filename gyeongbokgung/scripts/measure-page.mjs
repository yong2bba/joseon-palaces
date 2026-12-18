// Runs in the measured page before its module script. Injected by the
// loopback runner only. No test or measurement code is copied into dist.
export async function measurePage({kind,stage,width,height,dpr,framed,quick,precise,route,details,places,views,from,slug}){
 const clock=()=>performance.now()
 const ms=v=>Math.round(v*100)/100
 const nativeDpr=devicePixelRatio
 if(nativeDpr!==dpr)throw Error('기기 픽셀 비율 불일치 '+nativeDpr+' / '+dpr)
 const raf=window.requestAnimationFrame.bind(window)
 const next=()=>new Promise(resolve=>raf(resolve))
 const until=async fn=>{
   const start=clock()
   while(!fn()){
     if(clock()-start>90000)throw Error('응답 대기 시간 초과 '+fn)
     await next()
   }
 }
 const el=id=>document.getElementById(id)
 const result={kind,stage,css:[width,height],dpr:devicePixelRatio,nativeDpr,framed,
   dprMethod:framed?'Chrome site zoom, native window.devicePixelRatio':'Playwright deviceScaleFactor',ua:navigator.userAgent}
 let failure
 window.addEventListener('error',e=>{failure=e.message})
 const memory=kind==='memory'
 let memoryStats
 if(memory){
   // Sampling includes the synchronous work before the first rAF can
   // observe a completed scene. This pass is separate from the timer run.
   let peak=0,readings=0,last=0,gcNotice=0,allocated=0,unfinalized=0,maxOutstanding=0,largest=0
   const alive=new WeakSet()
   const registry=new FinalizationRegistry(n=>{unfinalized-=n;gcNotice++})
   const mem=performance.memory
   function sample(){
     if(mem){peak=Math.max(peak,performance.memory.usedJSHeapSize);readings++}
   }
   function track(view){
     const b=view?.buffer
     if(!b||b.byteLength<4096||alive.has(b))return
     alive.add(b);registry.register(b,b.byteLength)
     allocated+=b.byteLength;unfinalized+=b.byteLength
     maxOutstanding=Math.max(maxOutstanding,unfinalized)
     largest=Math.max(largest,b.byteLength)
     if(clock()-last>.6||b.byteLength>=262144){sample();last=clock()}
   }
   // The structured clone algorithm creates transferred views without
   // going through the main window's instrumented typed array constructors.
   const workers=[]
   let receivedBytes=0
   if(typeof Worker!=='undefined')window.Worker=class extends Worker{
      constructor(...args){
        super(...args)
        const worker=workers.push(null)-1
        this.addEventListener('message',({data})=>{
           if(data?.allocation)workers[worker]=data.allocation
           const views=Object.values(data?.buffers||{}).filter(Boolean)
           for(const view of views)track(view)
           for(const buffer of new Set(views.map(v=>v.buffer)))receivedBytes+=buffer.byteLength
        })
      }
   }
   for(const name of ['Uint8Array','Uint8ClampedArray','Int8Array','Uint16Array','Int16Array','Int32Array','Uint32Array','Float32Array','Float64Array']){
     window[name]=new Proxy(window[name],{construct(t,a){
       const v=Reflect.construct(t,a)
       track(v)
       return v
     }})
   }
   for(const name of ['createImageData','getImageData']){
     const proto=CanvasRenderingContext2D.prototype,original=proto[name]
     proto[name]=function(...args){const v=original.apply(this,args);track(v.data);return v}
   }
   // Track allocations, not uploads. Replacing a store replaces its old
   // size. texStorage includes all mip levels and all array layers.
   const glp=WebGL2RenderingContext.prototype
   const counts={buffers:0,textures:0,renderbuffers:0,canvas:0}
   const sizes=new WeakMap(),bindings=new Map(),unknown=new Set()
   let unit=0,high=0,byClass={},canvasBuffer
   const setSize=(field,obj,n)=>{
     if(!obj)return
     counts[field]+=n-(sizes.get(obj)||0)
     sizes.set(obj,n)
     const total=Object.values(counts).reduce((a,b)=>a+b)
     if(total>high){high=total;byClass={...counts}}
   }
   const bpp=fmt=>{
     if([glp.R8,glp.RED,glp.ALPHA,glp.LUMINANCE].includes(fmt))return 1
     if([glp.RG8,glp.R16F,glp.DEPTH_COMPONENT16,glp.RGB565,glp.RGBA4].includes(fmt))return 2
     if([glp.RGB,glp.RGB8,glp.SRGB8].includes(fmt))return 3
     if([glp.RGBA,glp.RGBA8,glp.SRGB8_ALPHA8,glp.DEPTH_COMPONENT24,glp.DEPTH_COMPONENT32F,
         glp.DEPTH24_STENCIL8,glp.DEPTH_STENCIL,glp.RG16F,glp.R32F].includes(fmt))return 4
     if([glp.RGBA16F,glp.RG32F,glp.DEPTH32F_STENCIL8].includes(fmt))return 8
     if(fmt===glp.RGBA32F)return 16
     unknown.add(fmt)
     return 0
   }
   function watch(name,done){
     const original=glp[name]
     glp[name]=function(...args){
       const value=original.apply(this,args)
       if(!canvasBuffer&&this.drawingBufferWidth>300){
         const samples=Math.max(1,this.getParameter(this.SAMPLES))
         const depth=this.getContextAttributes().depth?4:0
         // Model one RGBA8 surface, D24 in 32-bit storage, and an
         // additional resolved RGBA8 when multisampling is on.
         canvasBuffer={width:this.drawingBufferWidth,height:this.drawingBufferHeight,samples}
         setSize('canvas',this,this.drawingBufferWidth*this.drawingBufferHeight*((4+depth)*samples+(samples>1?4:0)))
       }
       done(...args)
       if(clock()-last>1){sample();last=clock()}
       return value
     }
   }
   watch('bindBuffer',(t,b)=>bindings.set(t,b))
   watch('bufferData',(t,b,usage,offset=0,length=0)=>setSize('buffers',bindings.get(t),
     typeof b==='number'?b:length?length*b.BYTES_PER_ELEMENT:b.byteLength-offset*(b.BYTES_PER_ELEMENT||1)))
   watch('deleteBuffer',b=>setSize('buffers',b,0))
   watch('activeTexture',u=>unit=u)
   const texKey=t=>unit+':'+(t>=glp.TEXTURE_CUBE_MAP_POSITIVE_X&&t<=glp.TEXTURE_CUBE_MAP_NEGATIVE_Z?glp.TEXTURE_CUBE_MAP:t)
   watch('bindTexture',(t,b)=>bindings.set(texKey(t),b))
   const storage=(t,levels,fmt,w,h,d=1)=>{
     let n=0
     for(let i=0;i<levels;i++){
       n+=w*h*d
       w=Math.max(1,w>>1);h=Math.max(1,h>>1)
       if(t===glp.TEXTURE_3D)d=Math.max(1,d>>1)
     }
     setSize('textures',bindings.get(texKey(t)),n*bpp(fmt)*(t===glp.TEXTURE_CUBE_MAP?6:1))
   }
   watch('texStorage2D',storage);watch('texStorage3D',storage)
   watch('texImage2D',(t,l,f,w,h)=>{if(!l)storage(t,1,f,w,h)})
   watch('texImage3D',(t,l,f,w,h,d)=>{if(!l)storage(t,1,f,w,h,d)})
   watch('deleteTexture',b=>setSize('textures',b,0))
   watch('bindRenderbuffer',(t,b)=>bindings.set(t,b))
   watch('renderbufferStorage',(t,f,w,h)=>setSize('renderbuffers',bindings.get(t),w*h*bpp(f)))
   watch('renderbufferStorageMultisample',(t,s,f,w,h)=>setSize('renderbuffers',bindings.get(t),w*h*bpp(f)*Math.max(1,s)))
   watch('deleteRenderbuffer',b=>setSize('renderbuffers',b,0))
   sample()
   memoryStats=()=>{
     sample()
     return {peakUsedJSHeapBytes:peak||null,heapSamples:readings,
       heapMethod:!mem?'performance.memory unavailable':precise?'performance.memory + --enable-precise-memory-info':'performance.memory (coarse)',
       arrays:{minBytes:4096,largest,allocated,maxBeforeFinalizers:maxOutstanding,finalizations:gcNotice},
       workers,receivedBytes,allocatedIncludingWorkers:allocated+workers.reduce((n,w)=>n+(w?w.allocated-w.transferred:0),0),
       peakWebGLBytesEstimate:high,atPeak:byClass,canvasBuffer,unknownFormats:[...unknown]}
   }
 }
 const stages=[]
 const longTasks=[]
 let observerTasks
 if(kind==='startup'&&PerformanceObserver.supportedEntryTypes.includes('longtask')){
   observerTasks=new PerformanceObserver(list=>{
     for(const e of list.getEntries())longTasks.push({startMs:ms(e.startTime),durationMs:ms(e.duration)})
   })
   observerTasks.observe({type:'longtask',buffered:true})
 }
 let maxCallback=0,frames=0,largestGap=0,previous=clock(),progressNode
 let progressCallbacksMs=[]
 function heartbeat(){
   const time=clock()
   frames++
   largestGap=Math.max(largestGap,time-previous)
   previous=time
   if(!memory){
     const v=el('progress')?.value
     if(v!==undefined&&v!==stages.at(-1)?.value)stages.push({value:v,ms:ms(time)})
   }
   raf(heartbeat)
 }
 raf(heartbeat)
 if(kind==='startup'){
   // Promise handlers triggered by the callback can themselves resolve
   // another promise (prepare -> travel -> draw). One queueMicrotask
   // would run in the middle of that chain. A second, adjacent native
   // rAF callback runs after the browser drains the first one's microtasks.
   window.requestAnimationFrame=cb=>{
     let entered,notice
     const id=raf(t=>{notice=progressNode?.firstChild;entered=clock();cb(t)})
     raf(()=>{
       if(entered===undefined)return
       const duration=clock()-entered
       maxCallback=Math.max(maxCallback,duration)
       // A textContent assignment replaces the text node even if rounding
       // produced the same percentage. The final draw is counted separately.
       if(progressNode&&notice!==progressNode.firstChild)progressCallbacksMs.push(ms(duration))
     })
     return id
   }
 }
 let ready=0,fence
 const observer=new MutationObserver(()=>{
   if(document.documentElement.dataset.ready==='true'){
     ready=clock()
     // Insert the fence before a possible second draw on the next refresh.
     if(kind==='startup'){
       const gl=el('palace').getContext('webgl2')
       fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
       gl.flush()
     }
     observer.disconnect()
   }
 })
 observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-ready']})
 await until(()=>ready||failure||document.documentElement.dataset.ready==='error')
 if(!ready)throw Error(failure||'시작 실패')
 const gl=el('palace').getContext('webgl2')
 const ext=gl.getExtension('WEBGL_debug_renderer_info')
 Object.assign(result,{gpu:gl.getParameter(ext?ext.UNMASKED_RENDERER_WEBGL:gl.RENDERER),
    buffer:[gl.drawingBufferWidth,gl.drawingBufferHeight],samples:gl.getParameter(gl.SAMPLES),webgl:gl.getParameter(gl.VERSION)})
 const ratio=Math.min(dpr,2,Math.sqrt(2960000/(width*height)))
 if(innerWidth!==width||innerHeight!==height||result.buffer[0]!==Math.floor(width*ratio)||result.buffer[1]!==Math.floor(height*ratio))
   throw Error('잘못된 뷰포트 또는 WebGL 버퍼 '+[innerWidth,innerHeight,result.buffer])
 if(memory){
    result.startupMemory=memoryStats()
    await next()
    result.memory=memoryStats()
    return result
 }
 if(document.documentElement.dataset.palace&&document.documentElement.dataset.palace!==slug)throw Error('측정 궁궐 불일치')
 if(kind==='walk'){
   await until(()=>parseFloat(getComputedStyle(el('splash')).opacity)<.001)
   const test=window.palaceTest
   const start=from??{x:0,z:-8,yaw:0}
   // Calculate every turn first. Route finding isn't part of walking.
   let here=start
   const paths=(quick?(from?route.slice(0,1):[['광화문 안',0,-11]]):route).map(([name,x,z])=>{
      test.visit(here,false)
      here={x,z,yaw:0}
      return {name,points:test.path([x,z])}
   })
   test.visit(start)
   for(let i=0;i<(quick?2:15);i++){await next();test.advance(0)}
   const key=(type,code)=>window.dispatchEvent(new KeyboardEvent(type,{
      key:code==='ShiftLeft'?'Shift':code,code,bubbles:true,cancelable:true,shiftKey:type==='keydown'
   }))
   const trace={frameMs:[],renderMs:[],calls:[],triangles:[]}
   const checkpoints=[]
   const first=test.state()
   let s=first,turns=0
   key('keydown','ShiftLeft')
   key('keydown','ArrowUp')
   const pixel=new Uint8Array(4)
   gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
   await next()
   let previous=clock()
   const origin=previous
   try{
     for(const {name,points} of paths){
       for(const [x,z] of points){
          turns++
          const dx=x-s.pos[0],dz=z-s.pos[2]
          const goal=s.distance+Math.hypot(dx,dz)
          test.aim(Math.atan2(dx,-dz))
          while(goal-s.distance>1e-6){
             await next()
             if(document.hidden||gl.isContextLost())throw Error('보이는 탭에서 실행해 주세요.')
             if(failure)throw Error(failure)
             const time=clock()
             trace.frameMs.push(ms(time-previous));previous=time
             const last=s.distance
             s=test.advance(Math.min(.115,(goal-last)/3.02))
             if(!s.keys.fast||s.keys.forward!==1||s.distance<=last||trace.frameMs.length>6000)
               throw Error('이동 중단 '+name+' '+s.pos)
             trace.renderMs.push(ms(s.ms))
             trace.calls.push(s.calls);trace.triangles.push(s.tris)
          }
          if(Math.hypot(x-s.pos[0],z-s.pos[2])>.023)throw Error('경로 이탈 '+name)
       }
       checkpoints.push({name,frame:trace.frameMs.length,position:s.pos,metres:ms(s.distance-first.distance)})
     }
     gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
   }finally{
     key('keyup','ArrowUp')
     key('keyup','ShiftLeft')
   }
   const elapsedMs=ms(clock()-origin)
   const sorted=trace.frameMs.slice().sort((a,b)=>a-b)
   const render=trace.renderMs.slice().sort((a,b)=>a-b)
   const p=(arr,q)=>arr[Math.floor((arr.length-1)*q)]
   const mean=arr=>Math.round(arr.reduce((x,y)=>x+y,0)/arr.length)
   const summary={p50Ms:p(sorted,.5),p95Ms:p(sorted,.95),p99Ms:p(sorted,.99),maxMs:sorted.at(-1),
     over33:sorted.filter(v=>v>33.34).length,over50:sorted.filter(v=>v>50).length,
     renderP95Ms:p(render,.95),renderMaxMs:render.at(-1),calls:mean(trace.calls),triangles:mean(trace.triangles)}
   const unprepared=['palace','groves'].reduce((n,k)=>n+s.synchronous[k]-first.synchronous[k],0)
   result.walk={method:'출발점부터 경로를 미리 계산하고 Shift+ArrowUp으로 전진. 표시 프레임마다 최대 115ms만큼 보행을 진행하는 가속 시험. 실시간 속도 측정과 별도다.',
     metres:Math.round((s.distance-first.distance)*1000)/1000,frames:sorted.length,turns,elapsedMs,unprepared,summary,checkpoints,trace}
   return result
 }
 if(kind==='perf'){
   await until(()=>parseFloat(getComputedStyle(el('splash')).opacity)<.001)
   const test=window.palaceTest
   result.runs=[]
   result.device=test.device()
   const samples=views??[['광화문','move'],['근정전','move'],['경회루','pan'],['향원정','idle'],['내소주방','pan']]
   for(const [name,action] of (quick?samples.slice(0,1):samples)){
     const moving=action==='move'
     const pan=action==='pan'
     await test.jump(name)
     const before=test.state().synchronous
     const run=await test.sample(name,quick?2:7,12,moving,pan)
     const after=test.state().synchronous
     const unprepared=after.palace+after.groves-before.palace-before.groves
     result.runs.push({moving,pan,unprepared,...run})
   }
   // Stationary detail views are separate from the five-screen mean.
   result.details=[]
   for(const {name,pose,stop='흥례문'} of details){
     await test.jump(stop)
     const {pos,eye}=test.visit(pose)
     await test.settle()
     const before=test.state().synchronous
     const run=await test.sample(name,7,12,false,false)
     const after=test.state().synchronous
     const unprepared=after.palace+after.groves-before.palace-before.groves
     result.details.push({pose,pos,eye,unprepared,...run})
   }
   return result
 }
 await until(()=>gl.getSyncParameter(fence,gl.SYNC_STATUS)===gl.SIGNALED)
 gl.deleteSync(fence)
 result.firstFrameMs=ms(clock())
 result.readyMs=ms(ready)
 result.startupFrames=frames
 result.largestStartupFrameGapMs=ms(largestGap)
 result.largestStartupCallbackMs=ms(maxCallback)
 result.progress=stages.slice()
 // Measure actual input response, not just the end of the constructor.
 const key=type=>window.dispatchEvent(new KeyboardEvent(type,{key:'ArrowUp',code:'ArrowUp',bubbles:true,cancelable:true}))
 const start=el('mini').dataset.position
 key('keydown')
 await until(()=>el('mini').dataset.position!==start)
 key('keyup')
 result.interactiveMs=ms(clock())
 await until(()=>parseFloat(getComputedStyle(el('splash')).opacity)<.001)
 result.splashGoneMs=ms(clock())
 if(observerTasks){
    // Observer entries are delivered asynchronously, often one or more
    // refreshes after the long task has finished.
    for(const e of observerTasks.takeRecords())longTasks.push({startMs:ms(e.startTime),durationMs:ms(e.duration)})
    observerTasks.disconnect()
 }
 result.startupLongTasks=observerTasks?longTasks.filter(e=>e.startMs<ready):null
 result.jumps=[]
 places??=['근정전','경회루','향원정','내소주방','신무문','광화문','태원전','교태전','집옥재','사정전']
 for(const id of quick?places.slice(0,2):places){
    el('map').click()
    await next();await next()
    const target=document.querySelector('#visits button[data-id="'+id+'"]')
    if(!target)throw Error('없음 '+id)
    // draw() writes the destination sign after submitting the scene.
    // Capture that mutation without rounding the time up to a full
    // refresh, and test GPU completion independently on the next rAFs.
    let readyAt,arrival
    const changed=new MutationObserver(()=>{
      if(el('atlas').open||el('sign').dataset.id!==id||document.documentElement.hasAttribute('data-travel'))return
      changed.disconnect()
      readyAt=clock()
      arrival=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
      gl.flush()
    })
    changed.observe(el('sign'),{attributes:true,attributeFilter:['data-id']})
    changed.observe(el('atlas'),{attributes:true,attributeFilter:['open']})
    changed.observe(document.documentElement,{attributes:true,attributeFilter:['data-travel']})
    progressNode=el('travel')
    progressCallbacksMs=[]
    frames=maxCallback=largestGap=0
    const t0=previous=clock()
    target.click()
    const handler=clock()-t0
    await until(()=>{
       if(failure||gl.isContextLost()||document.hidden)throw Error(failure||'측정 중 화면 전환 또는 그래픽 중단')
       return arrival&&gl.getSyncParameter(arrival,gl.SYNC_STATUS)===gl.SIGNALED
    })
    const gpuAt=clock()
    gl.deleteSync(arrival)
    progressNode=undefined
    result.jumps.push({id,handlerMs:ms(handler),maxCallbackMs:ms(maxCallback),
       maxBlockingMs:ms(Math.max(handler,maxCallback)),frameGapMs:ms(largestGap),
       readyMs:ms(readyAt-t0),gpuReadyMs:ms(gpuAt-t0),progressCallbacksMs,frames})
    await next()
 }
 if(failure)throw Error(failure)
 return result
}

// Loaded as the worker entry's first dependency in the allocation pass
// only. The timing trials and all files in dist remain byte-for-byte intact.
export function measureWorker(){
 const stats={jobs:0,allocated:0,transferred:0,transferredAll:0,maxBeforeFinalizers:0,largest:0,finalizations:0,
   heapSamples:0,peakUsedJSHeapBytes:null}
 let outstanding=0
 const live=new WeakSet()
 const finalizers=new FinalizationRegistry(bytes=>{outstanding-=bytes;stats.finalizations++})
 function sample(){
    if(performance.memory){
       stats.heapSamples++
       stats.peakUsedJSHeapBytes=Math.max(stats.peakUsedJSHeapBytes||0,performance.memory.usedJSHeapSize)
    }
 }
 function track(buffer){
    const bytes=buffer?.byteLength
    if(!bytes||bytes<4096||live.has(buffer))return
    live.add(buffer)
    finalizers.register(buffer,bytes,buffer)
    stats.allocated+=bytes
    outstanding+=bytes
    stats.largest=Math.max(stats.largest,bytes)
    stats.maxBeforeFinalizers=Math.max(stats.maxBeforeFinalizers,outstanding)
    if(bytes>=262144)sample()
 }
 for(const name of ['ArrayBuffer','Int8Array','Uint8Array','Uint8ClampedArray','Int16Array','Uint16Array','Int32Array','Uint32Array','Float32Array','Float64Array']){
    self[name]=new Proxy(self[name],{construct(t,args){
       const value=Reflect.construct(t,args)
       track(value.buffer||value)
       return value
    }})
 }
 const post=self.postMessage.bind(self)
 self.postMessage=function(data,transfer){
    if(data?.buffers){
       stats.jobs++
       for(const buffer of transfer){
          stats.transferredAll+=buffer.byteLength
          track(buffer)
          // ArrayBuffer becomes detached on transfer. Ownership and its
          // finalizer are now accounted for by the receiving window.
          if(live.delete(buffer)){
             finalizers.unregister(buffer)
             stats.transferred+=buffer.byteLength
             outstanding-=buffer.byteLength
          }
       }
       sample()
       post({...data,allocation:stats},transfer)
    }else post(data,transfer)
 }
}
