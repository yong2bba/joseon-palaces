// The mount has no root alias and no SPA fallback: every referenced file
// must exist under the same prefix GitHub Pages will use.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {extname,join} from 'node:path'
import {createHash} from 'node:crypto'
import {palace,scene,buk,artifacts,expectedCarvings} from './palace.mjs'
import {pages} from './pages.mjs'
import {launch,app} from './browser.mjs'

const prefix='/joseon-palaces/'
const entry=palace+'/'
const {owners,sources}=JSON.parse(fs.readFileSync('.work/scene-files.json'))
const destination={gyeongbokgung:'신무문',changdeokgung:'청의정',changgyeonggung:'인정전',deoksugung:'선원전',gyeonghuigung:'자정전'}[palace]
const published='https://yong2bba.github.io'+prefix+entry
const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.woff2':'font/woff2','.txt':'text/plain; charset=utf-8'}
const files=new Map(),requests=new Set(),rejected=[]
const forbidden=/palaceTest|test=bench|\b(?:inspect|benchmark)-[\w-]+\.js|렌더링 측정 중|\.get\(["']test["']\)|\/reference\//
for(const entry of fs.readdirSync('dist',{recursive:true}).sort()){
   const path=join('dist',entry)
   assert(!fs.lstatSync(path).isSymbolicLink())
   if(!fs.statSync(path).isFile())continue
   assert(/^((?:(?:gyeongbokgung|changdeokgung|changgyeonggung|deoksugung|gyeonghuigung)\/)?index\.html|THIRD_PARTY_LICENSES\.txt|fonts\/(?:WenKai-)?OFL\.(html|txt)|assets\/(index|preload-helper|paths|gyeongbokgung|donggwol|deoksugung|gyeonghuigung|directions|three|records|inscriptions|(?:stone|donggwol|deoksugung|gyeonghuigung)\.worker|cut|lettering|groves|samtaegeuk|tile-art|west-bridge|censer|stag|treads|twin-dragons|phoenix|pond|sundial|geumcheon|watergate|stone|measure|routes|rare|itinerary|plan|timber|wind)-[\w-]+\.(js|css|woff2))$/.test(entry),'배포 파일 확인 필요 '+entry)
   const bytes=fs.readFileSync(path)
   if(extname(entry)!=='.woff2')assert(!forbidden.test(bytes.toString()),'시험 코드 또는 참고 자료 '+entry)
   files.set(entry,bytes)
}
const server=createServer((req,res)=>{
   const path=new URL(req.url,'http://localhost').pathname
   const key=path.slice(prefix.length)+(path.endsWith('/')?'index.html':'')
   if(!path.startsWith(prefix)||!files.has(key)){
      rejected.push(path)
      res.writeHead(404);res.end()
      return
   }
   requests.add(key)
   res.writeHead(200,{'content-type':mime[extname(key)],'x-content-type-options':'nosniff'})
   res.end(files.get(key))
})
await new Promise(done=>server.listen(0,'127.0.0.1',done))
const base='http://127.0.0.1:'+server.address().port+prefix
// A fresh context and a held WOFF2 response ensure even a warm cache or an
// installed system font cannot mask a race between loading and painting.
async function delayedFont(browser){
   const page=await browser.newPage({viewport:{width:320,height:568},deviceScaleFactor:3,isMobile:true,hasTouch:true})
   const errors=[]
   let resume
   const barrier=new Promise(ok=>{resume=ok})
   page.on('pageerror',error=>errors.push(String(error)))
   page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(base))errors.push(r.url())})
   await page.addInitScript(()=>{
      const stone={workers:0,received:0,unique:0,bytes:0,failures:[]}
      const log=window.lettering={before:0,total:0,progress:[],stone}
      const names=new Set()
      window.Worker=class extends Worker{
         constructor(...args){
            super(...args)
            stone.workers++
            this.addEventListener('message',({data})=>{
               names.add(data.name)
               stone.received++
               stone.unique=names.size
               for(const a of Object.values(data.buffers))if(a)stone.bytes+=a.byteLength
            })
            this.addEventListener('error',e=>stone.failures.push(e.message))
         }
      }
      for(const method of ['strokeText','fillText']){
         const proto=CanvasRenderingContext2D.prototype,draw=proto[method]
         proto[method]=function(...args){
            log.total++
            if(!Array.from(document.fonts).some(f=>f.family.includes('Bukgwol')&&f.status==='loaded'))log.before++
            return draw.apply(this,args)
         }
      }
      requestAnimationFrame(function record(){
         const n=document.getElementById('progress')?.value
         if(n!==undefined&&log.progress.at(-1)!==n)log.progress.push(n)
         if(n!==100)requestAnimationFrame(record)
      })
   })
   await page.route('**/*.woff2',async r=>{await barrier;await r.continue()})
   try{
      await page.goto(base+entry,{waitUntil:'domcontentloaded'})
      await page.waitForFunction(()=>Array.from(document.fonts).some(f=>f.family.includes('Bukgwol')&&f.status==='loading'))
      await page.evaluate(async()=>{for(let i=0;i<5;i++)await new Promise(requestAnimationFrame)})
      const held=await page.evaluate(()=>({draws:window.lettering.total,ready:document.documentElement.dataset.ready||null,
         status:document.getElementById('status').innerText,progress:document.getElementById('progress').value}))
      assert.equal(held.draws,0)
      assert.equal(held.ready,null)
      assert.equal(held.progress,0)
      assert.match(held.status,/글꼴/)
      resume()
      await page.waitForFunction(()=>document.getElementById('progress').value>=10)
      await page.screenshot({path:artifacts+'loading.png'})
      await page.waitForFunction(()=>window.lettering.progress.at(-1)===100,null,{timeout:60000})
      const final=await page.evaluate(()=>window.lettering)
      assert.equal(final.before,0)
      const {workers,received,unique,bytes,failures}=final.stone
      assert.deepEqual(failures,[])
      assert.equal(workers,3)
      assert.equal(unique,received,'조각 원형 중복 생성')
      assert.equal(received,expectedCarvings,'조각 원형 누락')
      assert(bytes>0)
      assert(final.total>0&&final.progress.length>=4)
      assert.deepEqual(final.progress,final.progress.toSorted((a,b)=>a-b))
      assert.deepEqual(errors,[])
      return {held,final}
   }finally{resume();await page.close()}
}
let browser
try{
   browser=await launch()
   const {page,check}=await app(browser,base+entry,{viewport:{width:960,height:650},locale:'ko-KR'},'?test=bench')
   const initialFiles=[...requests].sort()
   const metadata=await page.evaluate(()=>{
      const title=document.title,og=key=>document.querySelector('meta[property="og:'+key+'"]')?.content
      return {title,ogTitle:og('title'),url:og('url'),ogDescription:og('description'),
         description:document.querySelector('meta[name=description]')?.content,
         debug:'palaceTest' in window,bench:!!document.querySelector('#bench'),
         font:Array.from(document.fonts).find(f=>f.family.includes('Bukgwol'))?.status}
   })
   assert.equal(metadata.url,published)
   assert.equal(await page.getAttribute('#sign','data-id'),pages[palace].gate??'광화문')
   for(const [file,keys] of Object.entries(owners)){
     if(keys.includes(scene))assert.equal(initialFiles.includes(file),!sources[file].includes('paths'),'최초 요청 확인 '+file)
   }
   for(const k of ['title','ogTitle','description','ogDescription'])assert(metadata[k].includes(pages[palace].name),k+' '+metadata[k])
   assert(!metadata.debug&&!metadata.bench)
   assert.equal(metadata.font,'loaded')
   const initial=await page.getAttribute('#mini','data-position')
   await page.keyboard.down('ArrowUp')
   await page.waitForFunction(first=>document.getElementById('mini').dataset.position!==first,initial)
   await page.keyboard.up('ArrowUp')
   const moved=await page.getAttribute('#mini','data-position')
   await page.locator('#help-open').click()
   await page.locator('#credits summary').click()
   const credits=await page.locator('#credits').innerText()
   const terms=buk?['奎貴9978','공공누리 제1유형','문화재원형기록정보시스템','복원정비계획 기술용역','© OpenStreetMap contributors','ODbL','궁궐지','발굴조사보고서','유리건판','근정전 드므','SIL Open Font License','LXGW WenKai KR','CC0']:['© OpenStreetMap contributors','ODbL','SIL Open Font License','LXGW WenKai KR','CC0','LXGW WenKai Medium',pages[palace].refs[0][1].substring(0,10)]
   for(const term of terms)assert(credits.includes(term),term)
   const links=await page.locator('.palaces a').evaluateAll(list=>list.map(a=>[a.innerText,a.href]))
   assert.deepEqual(links,Object.entries(pages).filter(([key])=>key!==palace).map(([key,q])=>[q.name,base+key+'/']))
   if(!buk)assert(await page.evaluate(async()=>{
       const r=await fetch(document.querySelector('#credits a[href$="WenKai-OFL.txt"]').href)
       return r.ok&&(await r.text()).includes('SIL OPEN FONT LICENSE Version 1.1')
   }))
   const [reader]=await Promise.all([
     page.context().waitForEvent('page'),
     page.locator('#credits a[href$="OFL.html"]').click()
   ])
   await reader.waitForLoadState('load')
   assert.equal(reader.url(),base+'fonts/OFL.html')
   await reader.setViewportSize({width:320,height:568})
   const ofl=await reader.evaluate(async()=>{
      const link=document.querySelector('a[download]')
      const r=await fetch(link.href)
      const text=await r.text()
      return {page:location.pathname,path:new URL(link.href).pathname,status:r.status,
         license:text.includes('SIL OPEN FONT LICENSE Version 1.1'),
         exact:document.querySelector('pre').textContent===text.replaceAll('\r\n','\n'),
         inlineIcon:document.querySelector('link[rel=icon]').href.startsWith('data:image/'),
         fits:document.documentElement.scrollWidth<=innerWidth,scriptFree:document.scripts.length===0}
   })
   assert.deepEqual(ofl,{page:prefix+'fonts/OFL.html',path:prefix+'fonts/OFL.txt',status:200,
      license:true,exact:true,inlineIcon:true,fits:true,scriptFree:true})
   await reader.screenshot({path:artifacts+'license-320x568.png'})
   const thirdParty=await page.evaluate(async()=>{
      const link=document.querySelector('#credits a[href$="THIRD_PARTY_LICENSES.txt"]')
      const r=await fetch(link.href)
      const text=await r.text()
      return {path:new URL(link.href).pathname,status:r.status,three:text.includes('three 0.187.0'),mit:text.includes('MIT License')}
   })
   assert.deepEqual(thirdParty,{path:prefix+'THIRD_PARTY_LICENSES.txt',status:200,three:true,mit:true})
   await reader.close()
   await page.bringToFront()
   await page.locator('#return').click()
   await page.locator('#map').click()
   await page.locator('#walk-mode').click()
   await page.locator('#find').fill(destination)
   const selected=page.locator('#visits button[data-id="'+destination+'"]')
   await selected.click()
   await page.locator('#follow').waitFor()
   const distance=await page.locator('#waypoint b').innerText()
   assert(parseInt(distance)>(buk?850:190),distance)
   await page.locator('#follow').click()
   await page.locator('#map').click()
   await page.locator('#cancel-route').click()
   await page.locator('#jump-mode').click()
   await page.locator('#find').fill(destination)
   await selected.click()
   await page.locator('#atlas').waitFor({state:'hidden'})
   const arrived=await page.getAttribute('#sign','data-id')
   assert.equal(arrived,destination)
   check()
   // Single-process Chromium can terminate when the last context closes.
   // Isolate the uncached load in its own browser process as well.
   await browser.close()
   browser=await launch()
   const fontWait=await delayedFont(browser)
   assert.deepEqual(rejected,[])
   for(const name of requests)if(owners[name])assert.deepEqual(owners[name],[scene],name+' 다른 궁궐 자료를 불러옴')
   for(const [file,keys] of Object.entries(owners))if(keys.includes(scene))assert(requests.has(file),'누락 '+file)
   assert.deepEqual([...requests].filter(f=>f.endsWith('/index.html')),[entry+'index.html'])
   const assets=[...requests].sort().map(name=>{
      const bytes=files.get(name)
      return {name,initial:initialFiles.includes(name),bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')}
   })
   const result={prefix,entry,scene,links:links.map(([name,url])=>[name,new URL(url).pathname]),query:'?test=bench',metadata,movement:{initial,moved},distance,arrived,ofl,fontWait,assets,rejected,externalRequests:0}
   fs.writeFileSync(artifacts+'subpath.json',JSON.stringify(result,null,2)+'\n')
   console.log('하위 경로 '+prefix+' · '+assets.length+'개 자산 · 글꼴·출처·보행·경로·이동 확인 · 시험 코드와 외부 요청 없음')
}finally{
   await browser?.close()
   server.close()
}
