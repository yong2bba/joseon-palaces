import os from 'node:os'
import path from 'node:path'
import fs from 'node:fs'
import {build,createServer,preview} from 'vite'
import assert from 'node:assert/strict'

const installed=path.join(os.homedir(),'Library/Caches/ms-playwright')
if(fs.existsSync(installed))process.env.PLAYWRIGHT_BROWSERS_PATH||=installed
process.env.TMPDIR=path.resolve('.work/tmp')
for(const dir of [process.env.TMPDIR,'artifacts'])fs.mkdirSync(dir,{recursive:true})
const {chromium,webkit}=await import('playwright')

export async function server(built=false,production=false){
 const mode=production?'production':'test'
 if(built&&!production)await build({mode,logLevel:'warn'})
 const host='127.0.0.1'
 const s=built?await preview({mode,preview:{host,port:4173,strictPort:false,open:false}}):
    await createServer({mode,logLevel:'error',cacheDir:'.work/verify-vite',server:{host,port:5176,strictPort:false,watch:null,hmr:false,open:false}})
 if(!built)await s.listen()
 const url=s.resolvedUrls.local[0]
 console.log('로컬 검증',url)
 return {url,close:()=>s.close()}
}
// Stops shared by the keyboard, streaming and accelerated GPU traversals.
export const route=[
 ['흥례문',0,-115.187],['영제교',0,-150.1],['근정문',0,-200.687],['근정전 마당',0,-227],['근정전 월대',0,-266],
 ['사정전',0,-336],['강녕전',1,-382],['교태전',0,-430],['향원지',2,-663],['취향교 북안',-1,-756],
 ['향원정 섬',-1,-722],['취향교 복귀',-1,-756],['신무문 앞',-132,-842],['신무문',-132.26,-856.11]
]
export const phone={
   viewport:{width:393,height:852},screen:{width:393,height:852},
   isMobile:true,hasTouch:true,deviceScaleFactor:3,locale:'ko-KR'
}
export const landscape={width:852,height:393}
export const desktop={viewport:{width:1280,height:800},deviceScaleFactor:1,locale:'ko-KR'}
export async function launch(engine='chromium',headless=true,precise=false){
 if(engine==='webkit'){
   if(process.env.PALACE_WEBKIT_WS){
     const local=new URL(process.env.PALACE_WEBKIT_WS)
     assert(['ws:','wss:'].includes(local.protocol)&&['localhost','127.0.0.1','[::1]'].includes(local.hostname),'로컬 WebKit 연결 주소 확인')
     return webkit.connect(local.href,{timeout:18000})
   }
   return webkit.launch({headless,timeout:18000})
 }
 const single=process.platform==='darwin'&&headless&&process.env.MULTIPROCESS!=='1'
 const args=single?['--single-process','--no-zygote','--in-process-gpu']:[]
 if(headless)args.push('--enable-unsafe-swiftshader')
 if(precise)args.push('--enable-precise-memory-info')
 return chromium.launch({headless,args,channel:engine==='chrome'?'chrome':undefined,timeout:18000})
}
export function summary(err){
 // The skip reason goes into the public test record.
 const raw=String(err?.message||err).replaceAll(os.homedir()+'/', '~/')
 if(raw.includes('sandbox denied the right to lookup com.apple.coreservices.launchservicesd'))
   return 'macOS 샌드박스에서 LaunchServices 등록 차단 · 페이지 생성 전 종료'
 const sig=raw.match(/Abort trap: \d+|bootstrap_check_in[^\n]*|signal=SIG\w+|No usable sandbox|Executable doesn't exist[^\n]*/)?.[0]
 return sig||raw.split('\n')[0]
}
export async function app(browser,url,options=desktop,query='?test',init){
 const page=await browser.newPage(options)
 if(init)await page.addInitScript(init)
 const errors=[]
 const base=new URL(url).origin
 page.setDefaultTimeout(45000)
 page.on('pageerror',err=>{console.error(err);errors.push(String(err))})
 page.on('console',msg=>{
   if(msg.type()==='error'||/WebGL: (INVALID|CONTEXT_LOST)|GL_INVALID|Shader Error|돌조각을 주 화면에서/.test(msg.text())){
      errors.push(msg.text())
      console.error(msg.text().slice(0,820))
   }
 })
 page.on('request',req=>{
    if(req.url().startsWith('http')&&new URL(req.url()).origin!==base)errors.push('외부 요청 '+req.url())
 })
 page.on('response',res=>{if(res.status()>=400)errors.push(res.status()+' '+res.url())})
 await page.goto(url+query,{timeout:60000,waitUntil:'load'})
 await page.waitForFunction(()=>document.documentElement.dataset.ready,null,{timeout:70000})
 assert.equal(await page.evaluate(()=>document.documentElement.dataset.ready),'true',errors.join('\n')||'장면 초기화 실패')
 await page.waitForFunction(()=>parseFloat(getComputedStyle(document.getElementById('splash')).opacity)<.001)
 const device=await page.evaluate(()=>window.palaceTest?.device())
 if(device)console.log('WebGL',device.gpu,device.width+'×'+device.height)
 return {page,device,check:()=>assert.deepEqual(errors,[])}
}
export async function at(page,id,draw=true){
 return page.evaluate(([id,draw])=>palaceTest.visit(id,draw),[id,draw])
}
export async function step(page,seconds=0,draw=true){
 return page.evaluate(([s,draw])=>palaceTest.advance(s,draw),[seconds,draw])
}
export async function state(page){
 return page.evaluate(()=>palaceTest.state())
}
export const blob=(uri)=>Buffer.from(uri.slice(uri.indexOf(',')+1),'base64')
