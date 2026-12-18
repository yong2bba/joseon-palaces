// Apply non-zero CSS safe-area insets to a running scene. This tests
// viewport-fit cover, not WebKit, a physical notch, or the Safari toolbar.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {artifacts,entry} from './palace.mjs'
import {app,launch,phone,server} from './browser.mjs'
const samples=[
  [393,852,59,0,34,0],[852,393,0,59,21,59],
  [375,712,47,0,34,0],[812,320,0,47,21,47],
  [430,932,59,0,34,0],[932,430,0,59,21,59],
  [320,568,0,0,0,0],[568,320,0,0,0,0]
]
const result={method:'Chromium 터치 모사 · 가상 안전 영역 CSS px · 실제 iPhone과 Safari는 미확인',runs:[]}
const errors=[]
const hud=['#sign','#map','#sound','#help-open','#speed','#recenter',...[1,2,4,8].map(k=>'[data-dir="'+k+'"]')]
async function read(page,selectors){
 return page.evaluate(async names=>{
   await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))
   return names.map(selector=>{
      const elem=document.querySelector(selector)
      const box=elem.getBoundingClientRect()
      const {left,top,right,bottom,width,height}=box
      const x=left+width*.5,y=top+height*.5
      const hit=elem.contains(document.elementFromPoint(x,y))
      return {selector,left,top,right,bottom,width,height,hit}
   })
 },selectors)
}
// The optional layout pass keeps the live input handlers, real CDP
// taps and device insets, but only repaints 3D when the screen changes.
const paused=process.argv.includes('--layout')
if(paused)result.method+=' · 검사 중 3D 연속 재생 정지'
const s=await server(process.argv.includes('--built'),!paused)
try{
 const browser=await launch()
 try{
   const {page,check}=await app(browser,s.url+entry,phone,paused?'?test':'')
   page.setDefaultTimeout(95000)
   const cdp=await page.context().newCDPSession(page)
   for(const [width,height,top,right,bottom,left] of samples){
      const insets={top,right,bottom,left}
      await page.setViewportSize({width,height})
      await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets})
      await page.waitForFunction(([w,h])=>innerWidth===w&&innerHeight===h,[width,height])
      const before=errors.length
      const inspect=async selectors=>{
         const boxes=await read(page,selectors)
         for(const box of boxes){
           const {selector}=box
           if(box.width<1||box.height<1||box.left<left-.5||box.right>width-right+.5||
               box.top<top-.5||box.bottom>height-bottom+.5)errors.push([width,height,selector,'영역 침범',box])
           if(!box.hit&&selector!=='#sign')errors.push([width,height,selector,'터치 중심 가림'])
         }
         return boxes
      }
      const boxes=await inspect(hud)
      // Check that the side or top override actually reached env().
      if(top>30)assert.ok(Math.abs(boxes[1].top-top)<1)
      if(right>30)assert.ok(Math.abs(boxes[1].right-(width-right))<1)
      const minTarget=Math.min(...boxes.slice(1).map(b=>Math.min(b.width,b.height)))
      assert.ok(minTarget>=40)
      for(let i=0;i<boxes.length;i++)for(const a of boxes.slice(i+1)){
         const b=boxes[i]
         // The pad has circular hit regions. Adjacent bounding-box
         // corners are transparent and meet inside the diagonal wedge.
         if([a,b].every(p=>p.selector.startsWith('[data-dir'))){
           const d=Math.hypot(a.left+a.right-b.left-b.right,a.top+a.bottom-b.top-b.bottom)/2
           assert(d>=(a.width+b.width)*.5)
           continue
         }
         if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>.5&&
            Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>.5)errors.push([width,height,a.selector,b.selector,'겹침'])
      }
      await page.locator('#map').tap()
      await page.locator('#atlas[open]').waitFor()
      const [atlas]=await inspect(['#atlas','#atlas .close','#find','#walk-mode','#visits button'])
      await page.locator('#atlas .close').tap()
      await page.locator('#atlas[open]').waitFor({state:'detached'})
      await page.locator('#help-open').tap()
      await page.locator('#help[open]').waitFor()
      const [help]=await inspect(['#help','#help .close','#return'])
      const sources=page.locator('#credits summary')
      await sources.scrollIntoViewIfNeeded()
      await inspect(['#credits summary'])
      await sources.tap()
      await page.locator('#credits[open]').waitFor()
      // Links can wrap onto multiple lines, so check an actual fragment
      // rather than the centre of the element's enclosing rectangle.
      const license=page.locator('#credits a[href$="OFL.html"]')
      await license.scrollIntoViewIfNeeded()
      const accessible=await license.evaluate(link=>{
         const scroll=document.querySelector('#help .scroll')
         return scroll.scrollWidth<=scroll.clientWidth+1&&Array.from(link.getClientRects()).some(rect=>
            link.contains(document.elementFromPoint(rect.left+rect.width/2,rect.top+rect.height/2)))
      })
      assert(accessible,'출처 링크 도달 불가 '+width+'×'+height)
      await page.locator('#credits li:last-child').scrollIntoViewIfNeeded()
      await inspect(['#credits li:last-child','#help .close','#return'])
      if(width===320||height===320)await page.screenshot({path:artifacts+'credits-'+width+'x'+height+'.png'})
      await sources.tap()
      await page.locator('#credits[open]').waitFor({state:'detached'})
      await page.locator('#return').tap()
      await page.locator('#help[open]').waitFor({state:'detached'})
      const bounds=b=>[b.left,b.top,b.width,b.height].map(x=>+x.toFixed(1))
      result.runs.push({viewport:[width,height],insets,minTarget,atlas:bounds(atlas),help:bounds(help),credits:accessible})
      console.log(width,height,'배치·터치 오류',errors.length-before)
   }
   check()
 }finally{await browser.close()}
}finally{await s.close()}
if(errors.length)console.table(errors.map(([w,h,s,e,b])=>({w,h,s,e,x:b?.left,y:b?.top,p:b?.right,q:b?.bottom})))
assert.equal(errors.length,0,'화면 가장자리와 터치 검사')
fs.writeFileSync(artifacts+'safe-area.json',JSON.stringify(result,null,2)+'\n')
