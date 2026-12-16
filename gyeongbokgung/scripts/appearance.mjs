// Compare uncompressed RGB in a fixed Chromium build. A new reference
// requires exact agreement with a second run without the worker cache.
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import {launch,server,app,blob} from './browser.mjs'

const sha=bytes=>createHash('sha256').update(bytes).digest('hex')
const file='artifacts/appearance.json'
const refresh=process.argv.includes('--refresh')
const fontSha256=sha(fs.readFileSync('data/inscriptions.woff2'))
const places=['광화문','흥례문','영제교','근정문','근정전','경회루','향원정','내소주방','신무문','집옥재','태원전','교태전']
const s=await server(true)
async function capture(control){
  const browser=await launch()
  try{
    const init=control?()=>{window.Worker=undefined}:undefined
    const {page,device,check}=await app(browser,s.url,{viewport:{width:912,height:648},deviceScaleFactor:1,locale:'ko-KR'},'?test',init)
    assert.match(device.gpu,/SwiftShader/,'동일한 소프트웨어 렌더러에서 원시 화소를 비교하세요.')
    const results=[]
    for(const place of places){
      const {png,...row}=await page.evaluate(async id=>{
         const t=window.palaceTest
         t.hud(false)
         const {levels,mainCalls,mainTris,synchronous}=await t.jump(id)
         return {levels,mainCalls,mainTris,synchronous,png:t.png()}
      },place)
      const rgb=await sharp(blob(png)).removeAlpha().raw().toBuffer()
      assert.equal(rgb.length,912*648*3)
      assert.deepEqual(row.synchronous,{palace:0,groves:0},place)
      results.push({place,...row,controlHash:sha(rgb)})
      console.log(control?'동기':'워커',place,row.mainCalls,row.mainTris)
    }
    check()
    return {device,results,fontSha256}
  }finally{await browser.close()}
}

try{
  const ref=refresh?await capture(true):JSON.parse(fs.readFileSync(file,'utf8'))
  assert.equal(fontSha256,ref.fontSha256)
  assert.deepEqual(ref.results.map(r=>r.place),places)
  const run=await capture(false)
  for(const [i,row] of run.results.entries())assert.deepEqual(row,ref.results[i],row.place+' RGB·상세 단계·호출·삼각형 확인 필요')
  if(refresh)fs.writeFileSync(file,JSON.stringify({
    method:'Chromium SwiftShader 912×648 DPR 1. 안내를 숨기고 같은 순서로 방문한 12곳의 원시 RGB SHA-256, 세 단계의 건물 수와 주 화면 호출·삼각형 수를 대조했다.',
    control:'동일한 수정본에서 Worker가 없는 경우의 메인 스레드 생성 경로다. 이전 조각과 외관을 비교하는 시험은 별도의 사진 대조표를 사용한다.',
    after:'앱의 기본 워커를 이용해 조각을 미리 만든다. synchronous는 도착 시 미리 준비되지 않아 즉시 생성한 구역 수다.',
    ...ref
  },null,2)+'\n')
  console.log(places.length+'곳 RGB·상세 단계·호출·삼각형 일치')
}finally{await s.close()}
