import fs from 'node:fs'
import path from 'node:path'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import {app,blob,desktop,launch} from './browser.mjs'
import {carvingGallery} from './carving-gallery.mjs'
import {views as original} from './carving-views.mjs'
import {pages} from './pages.mjs'
import {palace,scene,artifacts,buk} from './palace.mjs'
const views=buk?original:await (await import('./views/index.mjs')).palaceViews()

const quick=process.argv.includes('--quick')
const compare=process.argv.includes('--before-after')
const renderOnly=compare||process.argv.includes('--render-only')
const variant=quick?(renderOnly?'quick-render':'quick'):renderOnly?'render':''
const refs=buk?'reference/carvings':'reference/'+scene
const font='Apple SD Gothic Neo, sans-serif'
const line=(x,y,size,t,color='#20332d')=>`<text x="${x}" y="${y}" fill="${color}" font-family="${font}" font-size="${size}">${t.replaceAll('&','&amp;').replaceAll('<','&lt;')}</text>`
const width=650,h=510,background='#eeeae2'
async function pair(out,{key,title,ref},files){
   const [scan,crop]=ref.split(':')
   const [keyName,turn]=scan.split('@'),angleDeg=Number(turn||0)
   assert([0,90,180,270].includes(angleDeg),'도면 방향 '+ref)
   const file=path.extname(keyName)?keyName:keyName+'.jpg'
   const stamp=sharp(path.join(refs,file))
   if(angleDeg)stamp.rotate(angleDeg)
   if(crop){
     const {width:s,height:t}=await stamp.metadata()
     const [w,h]=angleDeg%180?[t,s]:[s,t]
     const [left,top,width,height]=crop.split(',').map((v,i)=>Math.round(+v*(+v<1?i%2?h:w:1)))
     stamp.extract({left,top,width,height})
   }
   const [close,walk]=files
   const near=close.distance>walk.distance?'배치·다른 면':'근접'
   const angle=files.length>2?' · 확대 '+Math.round(walk.fov)+'°':''
   const labels=[['참고 자료',file],[near,close.distance+'m'],[walk.standing,walk.distance+'m'+angle]]
   const w=width*3+64
   const sheet=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h+119}">
     <rect width="100%" height="100%" fill="#faf8f2"/><rect width="100%" height="52" fill="#213a34"/>
     ${line(20,35,24,title,'#fffcf6')}${line(w-373,33,17,pages[palace].name+'  /  조각 대조     ·     '+key,'#e8c893')}
     ${labels.map(([a,b],i)=>line(19+i*(width+16),88,20,a+'     '+b)).join('')}</svg>`
   const source=[stamp,...files.slice(0,2).map(f=>sharp(out+'/'+f.file))]
   const tiles=await Promise.all(source.map(async(s,i)=>({input:await s.resize(width,h,{fit:'contain',background}).png().toBuffer(),top:102,left:16+i*(width+16)})))
   await sharp(Buffer.from(sheet)).composite(tiles).jpeg({quality:95,chromaSubsampling:'4:4:4'}).toFile(out+'/'+key+'-compare.jpg')
}
export async function carvings(url,filter,out=path.join(artifacts,'carvings',variant)){
   const selected=views.filter(q=>!filter||filter.split(',').some(v=>q.key.startsWith(v)))
   assert.ok(selected.length,'촬영 항목 없음')
   assert.equal(new Set(views.map(v=>v.key)).size,views.length,'촬영명 중복')
   fs.mkdirSync(out,{recursive:true})
   const browser=await launch()
   try{
     const {page,check,device}=await app(browser,url,{...desktop,viewport:quick?{width:704,height:550}:{width:1120,height:875}})
     await page.evaluate(()=>palaceTest.hud(false))
     const frames=new Map(),report=[]
     const resume=!quick&&process.argv.includes('--resume')
     const checkpoint='.work/'+(buk?'':palace+'-')+(renderOnly?'carving-renders.jsonl':'carving-frames.jsonl')
     const stamp=createHash('sha256').update(JSON.stringify([
        fs.readdirSync('.work/dist-test/assets').sort(),device,views
     ])).digest('hex')
     const saved=new Set()
     if(resume&&fs.existsSync(checkpoint))for(const line of fs.readFileSync(checkpoint,'utf8').split('\n')){
        if(!line)continue
        const [token,file,bytes]=JSON.parse(line)
        if(token===stamp&&fs.statSync(out+'/'+file,{throwIfNoEntry:false})?.size===bytes)saved.add(file)
     }
     if(!quick&&!filter&&!resume)fs.writeFileSync(checkpoint,'')
     // The same world positions serve two lenses on tall roof details.
     // Check them against the actual walking floor and record exceptions
     // where reaching the other face requires an inspection camera.
     const positions=await page.evaluate(eyes=>eyes.map(([x,y,z])=>({
        blocked:palaceTest.blocked(x,z,y-1.59),height:y-palaceTest.ground(x,z,y-1.59)
     })),selected.map(v=>v.walk[0]))
     for(const [index,entry] of selected.entries()){
        const {key,ref,title}=entry,files=[]
        const {blocked,height}=positions[index]
        const upper=key==='banquet-rail'||key==='banquet-landing'
        let standing='보행 거리'
        if(upper)standing='누상 눈높이'
        else if(blocked==='궁장 경계')standing='궁장 밖'
        else if(blocked.endsWith('육축계단'))standing='육축계단'
        else{
           assert.equal(blocked,'',key+' 시점')
           assert.ok(height>=1.3&&height<=1.91,key+' 눈높이 '+height)
        }
        const modes=['close','walk']
        if(!quick&&entry.walk[2]<30)modes.push('context')
        for(const mode of modes){
          const params=mode==='context'?[entry.walk[0],entry.walk[1],54]:entry[mode],id=JSON.stringify(params)
          const file=key+'-'+mode+'.png'
          if(saved.has(file))frames.set(id,file)
          else if(frames.has(id))fs.copyFileSync(out+'/'+frames.get(id),out+'/'+file)
          else{
             const data=blob(await page.evaluate(([p,target,fov])=>{
                palaceTest.view(p,target,fov)
                return palaceTest.png()
             },params))
             const {channels}=await sharp(data).resize(40).stats()
             assert.ok(channels[0].stdev>5&&channels[1].stdev>5,key+' 빈 화면')
             fs.writeFileSync(out+'/'+file,data)
             frames.set(id,file)
          }
          if(!quick&&!compare&&!saved.has(file))fs.appendFileSync(checkpoint,JSON.stringify([stamp,file,fs.statSync(out+'/'+file).size])+'\n')
          const [p,aim,fov]=params
          files.push({mode,file,p,aim,fov,standing:mode==='close'?undefined:standing,distance:+Math.hypot(...p.map((x,i)=>x-aim[i])).toFixed(2)})
        }
        if(!renderOnly)await pair(out,entry,files)
        report.push({key,title,ref,files,...(buk?{}:{topic:entry.topic,id:entry.id})})
        check()
        console.log(key,title)
     }
     if(!filter&&!renderOnly)carvingGallery(out,report)
     fs.writeFileSync(out+'/'+(filter?'last':'index')+'.json',JSON.stringify({device,report},null,2)+'\n')
     return {device,report}
   }finally{await browser.close()}
}
