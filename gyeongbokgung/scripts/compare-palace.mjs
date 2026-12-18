// Render exactly the same fixed-time poses on both sides of the data split.
// Run once on the original project with --before, then without that flag.
import {app,at,desktop,launch,server,blob} from './browser.mjs'
import fs from 'node:fs'
import sharp from 'sharp'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const before=process.argv.includes('--before'),dir='artifacts/gyeongbokgung/'
fs.mkdirSync(dir,{recursive:true})
const s=await server(true),browser=await launch()
try{
  const {page,check,device}=await app(browser,s.url+(before?'':'gyeongbokgung/'),desktop)
  const views=[]
  for(const [file,id] of [['gate','광화문'],['hall','근정전'],['lake','경회루'],['pond','향원정'],['library','집옥재']]){
    await at(page,id,false)
    const {data,state}=await page.evaluate(()=>{
      const state=palaceTest.advance(0)
      return {data:palaceTest.png(),state}
    })
    const png=blob(data),prefix=dir+file,hash=createHash('sha256').update(png).digest('hex')
    const {pos,eye,label,tris,calls}=state
    const row={file,id,pos,eye,label,tris,calls,sha256:hash}
    fs.writeFileSync(prefix+(before?'-before':'-after')+'.png',png)
    if(!before){
      const pixels=async image=>sharp(image).removeAlpha().raw().toBuffer()
      const old=await pixels(prefix+'-before.png'),now=await pixels(png)
      assert.equal(old.length,now.length)
      let changed=0,maxDelta=0,delta=0
      for(let i=0;i<old.length;i+=3){
        const d=[0,1,2].map(k=>Math.abs(old[i+k]-now[i+k]))
        if(d.some(n=>n))changed++
        maxDelta=Math.max(maxDelta,...d)
        delta+=d[0]+d[1]+d[2]
      }
      Object.assign(row,{changedPixels:changed,maxDelta,meanDelta:delta/old.length})
    }
    console.log(row)
    views.push(row)
  }
  check()
  fs.writeFileSync(dir+(before?'before':'after')+'.json',JSON.stringify({device,views},null,2)+'\n')
  if(!before)assert(views.every(v=>v.changedPixels===0),'경복궁 렌더 차이 확인 필요')
}finally{await browser.close();await s.close()}
