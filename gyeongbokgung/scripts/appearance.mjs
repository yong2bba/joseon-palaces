// Golden frames were produced by the old synchronous generator with the
// new WOFF2 and the same ink. Compare decoded RGB, not the PNG encoder.
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import {launch,server,app,blob} from './browser.mjs'

const sha=bytes=>createHash('sha256').update(bytes).digest('hex')
const ref=JSON.parse(fs.readFileSync('artifacts/appearance.json','utf8'))
assert.equal(sha(fs.readFileSync('data/inscriptions.woff2')),ref.fontSha256)
const s=await server(true)
let browser
try{
  browser=await launch()
  const {page,device,check}=await app(browser,s.url,{viewport:{width:912,height:648},deviceScaleFactor:1,locale:'ko-KR'})
  assert.match(device.gpu,/SwiftShader/,'동일한 소프트웨어 렌더러에서 원시 화소를 비교하세요.')
  for(const r of ref.results){
    const result=await page.evaluate(async id=>{
       const t=window.palaceTest
       t.hud(false)
       const {levels,mainCalls,mainTris,synchronous}=await t.jump(id)
       return {levels,mainCalls,mainTris,synchronous,png:t.png()}
    },r.place)
    const rgb=await sharp(blob(result.png)).removeAlpha().raw().toBuffer()
    assert.equal(rgb.length,912*648*3)
    assert.deepEqual(result.levels,r.levels,r.place)
    assert.equal(result.mainCalls,r.mainCalls,r.place)
    assert.equal(result.mainTris,r.mainTris,r.place)
    assert.deepEqual(result.synchronous,{palace:0,groves:0},r.place)
    assert.equal(sha(rgb),r.controlHash,r.place+' RGB 차이')
    console.log(r.place,'RGB·상세 단계·호출·삼각형 일치')
  }
  check()
}finally{
  await browser?.close()
  await s.close()
}
