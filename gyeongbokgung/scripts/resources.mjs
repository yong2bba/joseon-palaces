// Stress repeated long map jumps. These figures describe resident typed
// arrays for mesh attributes, indices and source pixels, not system RAM,
// the JS heap, driver-side resource sizes or the process high water mark.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import {app,blob,launch,phone,server} from './browser.mjs'
import {detailScreens} from './carving-views.mjs'

const s=await server(process.argv.includes('--built'))
const brief=process.argv.includes('--quick')
let browser
try{
  browser=await launch('chromium')
  const {page,device,check}=await app(browser,s.url,phone)
  const ids=await page.evaluate(()=>palaceTest.visits.map(v=>v.id))
  const targets=brief?['광화문','근정전','경회루','향원정','내소주방','장안당','영제교','교태전','신무문','광화문']:[...ids,...ids]
  const log=[]
  const mib=n=>Number((n/1048576).toFixed(2))
  for(const id of targets){
    const sample=await page.evaluate(async id=>{
       const t=palaceTest
       const {levels,ms,mainCalls,mainTris,synchronous}=await t.jump(id)
       const slices=await t.settle()
       return {id,levels,ms,mainCalls,mainTris,synchronous,slices,...t.resources(),records:t.ids.length}
    },id)
    assert.deepEqual(sample.synchronous,{palace:0,groves:0},id+' 준비되지 않은 구역')
    assert.ok(sample.bytes>0&&sample.records>0)
    if(log.length)assert.equal(sample.records,log[0].records)
    log.push(sample)
    console.log(id,mib(sample.bytes),'MiB, 대기',mib(sample.sizes.standby||0),'MiB, 구역',sample.retained,'개')
  }
  const recoveries=[]
  // Lose the context in front of the newly uploaded reliefs too. These
  // extra visits are outside the 25-stop memory comparison above.
  const closeups=detailScreens.filter(view=>view.stop)
  for(const {name:id,stop,pose=id} of [{name:'경회루'},{name:'근정전'},...closeups]){
    if(stop)await page.evaluate(async({stop,pose})=>{
       await palaceTest.jump(stop)
       palaceTest.visit(pose)
       await palaceTest.settle()
    },{stop,pose})
    const picture=async()=>{
       const uri=await page.evaluate(target=>{
          palaceTest.visit(target)
          return palaceTest.png()
       },pose)
       return sharp(blob(uri)).removeAlpha().raw().toBuffer()
    }
    const before=await picture()
    const start=Date.now()
    await page.evaluate(async()=>{
       const canvas=document.getElementById('palace')
       const ext=canvas.getContext('webgl2').getExtension('WEBGL_lose_context')
       if(!ext)throw Error('WEBGL_lose_context 사용 불가')
       await new Promise((resolve,reject)=>{
          const timeout=setTimeout(()=>reject(Error('WebGL 복구 시간 초과')),45000)
          canvas.addEventListener('webglcontextlost',()=>setTimeout(()=>ext.restoreContext(),75),{once:true})
          canvas.addEventListener('webglcontextrestored',()=>{
             clearTimeout(timeout)
             resolve()
          },{once:true})
          ext.loseContext()
       })
    })
    const after=await picture()
    assert.equal(after.length,before.length)
    const mae=before.reduce((s,p,i)=>s+Math.abs(p-after[i]),0)/before.length
    const recovery={id,elapsedMs:Date.now()-start,mae:Number(mae.toFixed(5)),identical:before.equals(after)}
    console.log('그래픽 복구',recovery)
    assert.ok(mae<2.5,id+' 복구 전후 픽셀 비교 오차 '+mae)
    recoveries.push(recovery)
  }
  check()
  const peakMiB=mib(Math.max(...log.map(s=>s.bytes)))
  const texturesMiB=mib(Math.max(...log.map(s=>s.sizes.images||0)))
  const standbyMiB=mib(Math.max(...log.map(s=>s.sizes.standby||0)))
  console.log({peakMiB,texturesMiB,standbyMiB})
  fs.writeFileSync(brief?'.work/resources.json':'artifacts/resources.json',JSON.stringify({
    note:'Chromium 터치 화면 모의. 각 목적지를 사전 생성한 뒤 장면 및 대기 중인 건물·수목 및 공유 원형의 정점·색·색인·인스턴스·원본 픽셀 배열 바이트 합계. 공유 버퍼는 한 번만 셌다. 그래픽 메모리, JS 힙, 기타 자료, 생성 중 일시적인 배열은 포함하지 않는다.',
    device,peakMiB,texturesMiB,standbyMiB,recoveries,log
  },null,2)+'\n')
}finally{
  await browser?.close()
  await s.close()
}
