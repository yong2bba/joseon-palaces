// Run the same page that a visitor gets, with no query string, debug API,
// simulated clock, direct teleport, or access to the internal player object.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import {app,desktop,landscape,launch,phone,server} from './browser.mjs'

const built=process.argv.includes('--built')
const result={built,engine:'Playwright Chromium headless',urlQuery:'',clock:'requestAnimationFrame'}
const {url,close}=await server(built,true)
const frames=(p,n)=>p.evaluate(n=>new Promise(ok=>{
   function tick(){if(--n<=0)ok();else requestAnimationFrame(tick)}
   requestAnimationFrame(tick)
}),n)
const pos=page=>page.locator('#mini').evaluate(el=>el.dataset.position.split(' ').map(Number))
const advance=(page,start,min)=>page.waitForFunction(([x,z,d])=>{
  const [a,b]=document.querySelector('#mini').dataset.position.split(' ').map(Number)
  return Math.hypot(a-x,b-z)>d
},[start[0],start[1],min],{timeout:30000})
const delta=(a,b)=>+Math.hypot(a[0]-b[0],a[1]-b[1]).toFixed(3)
async function stopped(page){
  await frames(page,3)
  const a=await pos(page)
  await frames(page,5)
  assert.equal(delta(a,await pos(page)),0,'키를 놓거나 메뉴를 연 뒤 정지')
}
async function inspect(page){
  const shape=await page.evaluate(()=>{
    const c=document.querySelector('#palace'),gl=c.getContext('webgl2')
    const gpu=gl.getExtension('WEBGL_debug_renderer_info')
    return {
      gpu:gpu?gl.getParameter(gpu.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),
      debug:'palaceTest' in window,css:[c.clientWidth,c.clientHeight],buffer:[gl.drawingBufferWidth,gl.drawingBufferHeight],
      samples:gl.getParameter(gl.SAMPLES),ready:document.documentElement.dataset.ready
    }
  })
  assert.equal(shape.debug,false)
  assert.equal(shape.ready,'true')
  return shape
}
async function keys(page){
  const initial=await pos(page),shape=await inspect(page)
  await page.keyboard.down('ArrowUp')
  await advance(page,initial,.55)
  assert((await pos(page))[1]<initial[1]-.5,'위쪽 화살표로 전진')
  await page.keyboard.press('m')
  await page.locator('#atlas[open]').waitFor()
  await stopped(page)
  const halt=await pos(page)
  await page.keyboard.up('ArrowUp')
  await page.keyboard.press('Escape')
  await page.locator('#atlas[open]').waitFor({state:'detached'})
  await stopped(page)
  assert.equal(delta(halt,await pos(page)),0,'지도에서 돌아온 뒤 위치')
  await page.keyboard.down('ArrowRight')
  await advance(page,halt,.43)
  await page.keyboard.up('ArrowRight')
  await stopped(page)
  const after=await pos(page)
  assert(after[0]>halt[0]+.39,'오른쪽 화살표')
  await page.keyboard.press('h')
  await page.locator('#help[open]').waitFor()
  await page.keyboard.down('ArrowUp')
  await stopped(page)
  await page.keyboard.up('ArrowUp')
  await page.locator('#return').click()
  assert.equal(delta(after,await pos(page)),0,'도움말을 연 동안 위치')
  return {shape,forward:delta(halt,initial),right:delta(halt,after),pausedMap:true,pausedHelp:true}
}
async function sample(page){
  // Take only the middle of the 3D view, clear of the controls.
  const {width:w,height:h}=page.viewportSize()
  const image=await page.screenshot({scale:'css',clip:{x:Math.floor(w*.196),y:Math.floor(h*.294),width:Math.floor(w*.608),height:Math.floor(h*.391)}})
  const pixels=await sharp(image).resize(92,64,{fit:'fill'}).greyscale().raw().toBuffer()
  const mean=pixels.reduce((s,v)=>s+v,0)/pixels.length
  const sigma=Math.sqrt(pixels.reduce((s,v)=>s+(v-mean)**2,0)/pixels.length)
  assert(sigma>12&&mean>25&&mean<233,'WebGL 화면 명암 '+[mean,sigma])
  return {pixels,mean:+mean.toFixed(1),sd:+sigma.toFixed(1)}
}
async function restore(page){
  const a=await sample(page),where=await pos(page)
  console.log('WebGL 중단 직전',where)
  const supported=await page.evaluate(()=>{
    const c=document.querySelector('#palace')
    const ext=c.getContext('webgl2').getExtension('WEBGL_lose_context')
    if(!ext)return false
    c.addEventListener('webglcontextlost',()=>c.dataset.recovery='lost',{once:true})
    c.addEventListener('webglcontextrestored',()=>c.dataset.recovery='restored',{once:true})
    window.restoreGraphics=()=>ext.restoreContext()
    ext.loseContext()
    return true
  })
  assert(supported,'WEBGL_lose_context')
  await page.locator('#palace[data-recovery=lost]').waitFor()
  assert(await page.locator('#splash:not(.out)').isVisible())
  await frames(page,4)
  await page.evaluate(()=>window.restoreGraphics())
  await page.locator('#palace[data-recovery=restored]').waitFor()
  await page.waitForFunction(()=>parseFloat(getComputedStyle(document.querySelector('#splash')).opacity)<.001)
  await frames(page,5)
  const b=await sample(page)
  console.log('WebGL 복구',b.mean,b.sd)
  const mae=a.pixels.reduce((s,v,j)=>s+Math.abs(v-b.pixels[j]),0)/a.pixels.length
  assert(mae<16,'복원 전후 화면 차이 '+mae)
  assert.equal(delta(where,await pos(page)),0)
  const shape=await inspect(page)
  return {method:'WEBGL_lose_context',success:true,brightness:[a.mean,b.mean],contrast:[a.sd,b.sd],mae:+mae.toFixed(2),shape}
}
async function mobile(page){
  const client=await page.context().newCDPSession(page)
  const send=(type,touchPoints=[])=>client.send('Input.dispatchTouchEvent',{type,touchPoints})
  const button=async (n,id)=>{
     const r=await page.locator('[data-dir="'+n+'"]').boundingBox()
     assert(r?.width>36&&r.height>36)
     return {x:r.x+r.width/2,y:r.y+r.height/2,id}
  }
  const portrait=await inspect(page),start=await pos(page)
  assert.deepEqual(portrait.buffer,[786,1704])
  await send('touchStart',[await button(1,1)])
  await advance(page,start,.61)
  await send('touchCancel')
  console.log('세로 화면 터치 취소')
  await stopped(page)
  const first=await pos(page)
  assert(first[1]<start[1]-.55)
  await page.locator('#map').tap()
  await page.locator('#atlas[open]').waitFor()
  await page.setViewportSize(landscape)
  await frames(page,4)
  await page.locator('#visits button').filter({hasText:'경회루'}).tap()
  await page.locator('#atlas[open]').waitFor({state:'detached'})
  await page.waitForFunction(()=>document.getElementById('name').textContent==='경회루')
  await frames(page,5)
  const lake=await pos(page),horizontal=await inspect(page)
  assert.deepEqual(horizontal.buffer,[1704,786])
  assert(delta(lake,first)>400)
  const recovery=await restore(page)
  await page.locator('#map').tap()
  await page.locator('#visits button').filter({hasText:'광화문'}).tap()
  await page.waitForFunction(()=>document.getElementById('name').textContent==='광화문')
  const a=await pos(page)
  await send('touchStart',[await button(1,7),await button(2,8)])
  await advance(page,a,.65)
  await send('touchEnd')
  await stopped(page)
  const b=await pos(page)
  assert(b[0]>a[0]+.22&&b[1]<a[1]-.22,'가로 화면 두 손가락 이동')
  await page.setViewportSize(phone.viewport)
  await frames(page,4)
  assert.deepEqual((await inspect(page)).buffer,portrait.buffer)
  assert.equal(delta(b,await pos(page)),0)
  // Change the actual mobile viewport without releasing the original
  // finger or sending another pointerdown/pointermove to the pad.
  await send('touchStart',[await button(1,9)])
  await advance(page,b,.22)
  await page.setViewportSize(landscape)
  await frames(page,2)
  assert.deepEqual((await inspect(page)).buffer,horizontal.buffer)
  const turning=await pos(page)
  await advance(page,turning,.4)
  const held=delta(turning,await pos(page))
  await send('touchEnd')
  await stopped(page)
  await page.setViewportSize(phone.viewport)
  await frames(page,3)
  assert.deepEqual((await inspect(page)).buffer,portrait.buffer)
  return {portrait,horizontal,forward:delta(start,first),diagonal:delta(a,b),mapTravel:delta(lake,first),
    touchCancel:true,rotatedWithMap:true,returnedToPortrait:true,heldAfterRotationMetres:held,recovery}
}
try{
 for(const [kind,view,test] of [['desktop',desktop,keys],['touchEmulated',phone,mobile]]){
   const browser=await launch()
   try{
     const {page,check}=await app(browser,url,view,'')
     console.log('실시간 검증',kind)
     result[kind]=await test(page)
     check()
     console.log(kind,result[kind])
   }finally{await browser.close()}
 }
 fs.writeFileSync('artifacts/live.json',JSON.stringify(result,null,2)+'\n')
}finally{await close()}
