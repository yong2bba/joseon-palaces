import {get} from './input'
import type {PalaceWalk} from './main'

const next=()=>new Promise<number>(done=>requestAnimationFrame(done))
const precision=(n:number)=>Math.round(n*100)/100
const average=(values:number[])=>values.reduce((a,b)=>a+b,0)/values.length
function percentile(items:number[],q:number){
 const a=items.slice().sort((x,y)=>x-y)
 return a[Math.floor((a.length-1)*q)]
}
function flush(world:PalaceWalk){
 const gl=world.renderer.getContext()
 const pixel=new Uint8Array(4)
 gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
}
function key(type:'keydown'|'keyup'){
 window.dispatchEvent(new KeyboardEvent(type,{key:'ArrowUp',code:'ArrowUp',bubbles:true,cancelable:true}))
}

// Measure submitted frames in a fixed wall-clock interval plus any remaining
// GPU work. The one-pixel fences are outside the loop. Neither a busy-wait
// between frames nor a forced readback on every draw represents game play.
export async function sample(world:PalaceWalk,name:string,seconds=5,frames=8,move=true,pan=false){
 const calls:number[]=[],main:number[]=[],tris:number[]=[],mainTris:number[]=[],delta:number[]=[],js:number[]=[]
 const gl=world.renderer.getContext()
 for(let i=0;i<3;i++){
   await next()
   world.step(1/60);world.render()
 }
 flush(world)
 await next()
 const clock=performance.now(),start=world.walk.distance,base=world.walk.yaw
 let last=clock
 if(move)key('keydown')
 try{
   do{
      await next()
      if(document.hidden||gl.isContextLost())throw Error('보이는 탭에서 실행해 주세요.')
      const now=performance.now()
      delta.push(now-last)
      if(pan)world.walk.orbit(base+Math.sin((now-clock)*.0013)*.445-world.walk.yaw,0)
      world.step(Math.min(.115,(now-last)/1000))
      world.render()
      const r=world.last
      calls.push(r.calls);main.push(r.mainCalls);tris.push(r.tris);mainTris.push(r.mainTris);js.push(r.ms)
      last=now
   }while(performance.now()-clock<seconds*1000||delta.length<frames)
   flush(world)
 }finally{if(move)key('keyup')}
 const elapsed=(performance.now()-clock)*.001
 return {
    name,seconds:precision(elapsed),frames:delta.length,fps:precision(delta.length/elapsed),metres:precision(world.walk.distance-start),
    medianMs:precision(percentile(delta,.5)),p95Ms:precision(percentile(delta,.95)),cpuMedianMs:precision(percentile(js,.5)),
    calls:Math.round(average(calls)),triangles:Math.round(average(tris)),
    mainCalls:Math.round(average(main)),mainTriangles:Math.round(average(mainTris)),
    peakCalls:Math.max(...calls),peakTriangles:Math.max(...tris),
    trace:{frameMs:delta.map(precision),renderMs:js.map(precision),calls,triangles:tris,mainCalls:main,mainTriangles:mainTris}
 }
}

export async function bench(world:PalaceWalk,visit:(s:string)=>unknown,device:()=>unknown){
 const out=document.createElement('pre')
 out.id='bench'
 Object.assign(out.style,{position:'fixed',left:'3vw',bottom:'4vh',zIndex:22,maxWidth:'94vw',maxHeight:'87vh',font:'13px/1.6 monospace',
   background:'#13241ef4',color:'#fffde8',border:'1px solid #e6ca92',padding:'16px',whiteSpace:'pre-wrap',overflow:'auto',userSelect:'text',WebkitUserSelect:'text'})
 document.body.appendChild(out)
 get('hud').classList.add('off')
 const runs=[]
 try{
    for(const name of ['광화문','근정전','경회루','향원정','내소주방']){
       out.textContent=name+' · 렌더링 측정 중'
       visit(name)
       runs.push(await sample(world,name,7,12,name==='광화문'||name==='근정전',name==='경회루'||name==='내소주방'))
    }
    out.textContent='경복궁 산책 · 측정 완료'
    const add=(s:string)=>{
       const q=document.createElement('div')
       q.textContent=s
       q.style.marginTop='8px'
       out.append(q)
    }
    add(JSON.stringify(device()))
    add('위치 · 동작 · fps · p95(ms) · 평균 그리기 횟수 · 삼각형 수 · 프레임 수 / 경과(초)')
    for(const m of runs){
       const mode=['경회루','내소주방'].includes(m.name)?'회전':m.metres?'보행':'정지'
       add([m.name,mode,m.fps,m.p95Ms,m.calls,m.triangles,m.frames,m.seconds].join('  '))
    }
    add('그림자와 반사를 포함한 프레임 평균값입니다.')
    out.dataset.complete='true'
 }catch(e){out.textContent=String(e);out.dataset.complete='error'}
}
