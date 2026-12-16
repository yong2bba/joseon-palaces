// Compare like-for-like renders of two local test builds. Neither the
// archived builds nor the photography are part of the published site.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {existsSync,readFileSync,writeFileSync} from 'node:fs'
import {resolve,join,relative} from 'node:path'
import {preview} from 'vite'
import sharp from 'sharp'
import {carvings} from './capture-carvings.mjs'
import {carvingGallery} from './carving-gallery.mjs'
import {views} from './carving-views.mjs'

const out='artifacts/carvings/fix3'
const baseline=resolve(process.argv.find(a=>a.startsWith('--baseline='))?.slice(11)??'.work/fix3/before/dist-test')
const keys='jib-dragons,jib-lotus,tile-yard,tile-wall,tile-kyo'
const hash=bytes=>createHash('sha256').update(bytes).digest('hex')
function build(folder){
   assert(relative('.',folder)&&!relative('.',folder).startsWith('..'))
   const html=readFileSync(join(folder,'index.html'),'utf8')
   const entry=html.match(/<script type="module"[^>]*src="([^"]+)"/)[1]
   return {entrySha256:hash(readFileSync(join(folder,entry))),htmlSha256:hash(html)}
}
// Follow the same visits and rotations as the ordinary touch gallery.
// Include the character, HUD and minimap at the actual device scale.
async function record(url,stage,touch){
   const folder=out+'/'+stage
   await carvings(url,keys,folder)
   const shots=[]
   await touch(url,async(page,id)=>{
      const png=await page.screenshot({animations:'disabled',timeout:50000})
      if(!id.startsWith('iphone-jibokjae-'))return
      const mode=id.endsWith('portrait')?'portrait':'landscape'
      const screen=await page.evaluate(()=>{
         const {pos,yaw,tilt,zoom,eye,label,cameraSafe}=palaceTest.state()
         const {gpu,width,height}=palaceTest.device()
         return {pos,yaw,tilt,zoom,eye,label,cameraSafe,gpu,css:[innerWidth,innerHeight],dpr:devicePixelRatio,buffer:[width,height]}
      })
      assert.equal(screen.label,'집옥재')
      assert(screen.cameraSafe>.99)
      assert.deepEqual(screen.css,mode==='portrait'?[393,852]:[852,393])
      assert.deepEqual(screen.buffer,screen.css.map(n=>n*2))
      assert.equal(screen.dpr,3)
      const {width,height}=await sharp(png).metadata()
      screen.image=[width,height]
      assert.deepEqual(screen.image,screen.css.map(n=>n*screen.dpr))
      const file=id+'.png'
      writeFileSync(folder+'/'+file,png)
      shots.push({mode,file,screen})
   })
   assert.deepEqual(shots.map(r=>r.mode),['landscape','portrait'])
   writeFileSync(folder+'/touch.json',JSON.stringify(shots,null,2)+'\n')
}
export async function captureChanges(url,touch){
   assert(!process.argv.includes('--quick')&&!process.argv.includes('--resume'),'이전 빌드와 같은 해상도와 순서로 촬영하세요.')
   build(baseline)
   const old=await preview({mode:'test',build:{outDir:baseline},preview:{host:'127.0.0.1',port:4176,open:false}})
   try{await record(old.resolvedUrls.local[0],'before',touch)}finally{await old.close()}
   await record(url,'after',touch)
   await pairChanges()
}

export async function pairChanges(){
   function series(stage){
      const read=file=>JSON.parse(readFileSync(out+'/'+stage+'/'+file+'.json','utf8'))
      const shots=read('last')
      shots.report.push({key:'jib-dragons',title:'집옥재 쌍룡판',files:read('touch')})
      return shots
   }
   const before=series('before'),after=series('after')
   assert.deepEqual(before,after,'기기·위치·화각·촬영 순서 불일치')
   const {device,report}=after,frames=[],touch=[]
   assert.deepEqual([device.width,device.height],[1120,875])
   for(const {key,title,files} of report){
      const number=views.findIndex(v=>v.key===key)+1
      for(const {file,mode,p,aim,fov,distance,screen} of files){
         const [w,h]=screen?.image??[device.width,device.height]
         const kind=mode==='close'?'근접':mode==='walk'?'보행 거리':'같은 자리 54°'
         const caption=screen?'터치 모사 '+(mode==='portrait'?'세로':'가로'):kind+' '+distance+'m'
         const label=number+' · '+title+' · '+caption
         const [a,b]=await Promise.all(['before','after'].map(stage=>sharp(out+'/'+stage+'/'+file).removeAlpha().raw().toBuffer()))
         assert.equal(a.length,w*h*3)
         assert.equal(b.length,a.length)
         // For the subtle lighting change keep a separate, explicitly
         // labelled signed difference. The two originals are never filtered.
         const delta=key.startsWith('tile-')?Buffer.alloc(w*h):null
         let different=0,total=0,max=0
         for(let i=0;i<a.length;i+=3){
            const d=Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])
            if(d)different++
            total+=d;max=Math.max(max,d)
            if(delta){
               const v=(b[i]-a[i])*.213+(b[i+1]-a[i+1])*.715+(b[i+2]-a[i+2])*.072
               delta[i/3]=Math.max(0,Math.min(255,Math.round(128+8*v)))
            }
         }
         if(delta)await sharp(delta,{raw:{width:w,height:h,channels:1}}).png().toFile(out+'/difference-'+file)
         const sheet=file.replace('.png','-before-after.jpg')
         const banner='<svg xmlns="http://www.w3.org/2000/svg" width="'+(w*2+48)+'" height="'+(h+94)+'">'+
           '<rect width="100%" height="100%" fill="#f7f5ee"/><g fill="#203832" font-size="26" font-family="Apple SD Gothic Neo, sans-serif">'+
           '<text x="16" y="49">수정 전　'+label+'</text><text x="'+(w+32)+'" y="49">수정 후　'+label+'</text></g></svg>'
         const raw={width:w,height:h,channels:3}
         await sharp(Buffer.from(banner)).composite([{input:a,raw,left:16,top:78},{input:b,raw,left:w+32,top:78}])
           .jpeg({quality:97,chromaSubsampling:'4:4:4'}).toFile(out+'/'+sheet)
         const target=screen?touch:frames
         target.push({number,key,label,file,sheet,mode,p,aim,fov,screen,beforeRGB:hash(a),afterRGB:hash(b),
            changedPixels:different,meanAbsRGB:+(total/a.length).toFixed(6),maxSumRGB:max})
      }
   }
   for(const key of ['jib-dragons','jib-lotus','tile-yard-west','tile-wall-west']){
      for(const mode of ['close','walk'])assert(frames.find(f=>f.key===key&&f.mode===mode)?.changedPixels>0,key+' '+mode)
   }
   assert(touch.length===2&&touch.every(r=>r.changedPixels>0))
   const proof={method:'두 시험 빌드를 같은 순서와 카메라로 촬영했다. frames는 지정 시점, touch는 선비와 조작부를 포함한 Chromium 터치 모사다. 원본 PNG의 알파를 제외한 RGB SHA-256, 다른 화소 수와 채널당 평균 절대차, 한 화소의 채널별 절대차 합의 최댓값이다. 파일은 로컬 artifacts/carvings/fix3에 둔다.',
      before:build(baseline),after:build('.work/dist-test'),device,frames,touch}
   writeFileSync('artifacts/carving-comparison.json',JSON.stringify(proof,null,2)+'\n')
   index([...frames,...touch].sort((a,b)=>a.number-b.number))
   // Running the two captures in either order should give the same
   // links between a source plate and its matching before/after view.
   const catalogue=out+'/../index.json'
   if(existsSync(catalogue)){
      const {report}=JSON.parse(readFileSync(catalogue,'utf8'))
      if(report.length===views.length&&report.every((r,i)=>r.key===views[i].key&&r.ref===views[i].ref))
         carvingGallery(out+'/..',report)
   }
   console.log(frames.length+'개 지정 시점과 터치 모사 '+touch.length+'장 전후 대조',out+'/index.html')
}

function index(frames){
   const start=frames.findIndex(f=>f.key==='jib-dragons')
   const gallery=existsSync(out+'/../index.html')
   writeFileSync(out+'/index.html',`<!doctype html>
<html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>집옥재와 막새 · 수정 전후</title>
<style>
*{box-sizing:border-box}body{max-width:1176px;margin:0 auto;padding:clamp(10px,2.5vw,28px);background:#f7f5ee;color:#213a34;font:16px/1.55 system-ui,sans-serif;word-break:keep-all}
h1{font:600 clamp(1.5rem,4vw,2rem)/1.25 serif;margin:.6em 0}p{margin:.6em 0}
select,input{font:inherit;width:100%;min-height:44px;accent-color:#16483d}select{color:inherit;background:#fffef9;border:1px solid #827454;padding:0 .45em}
a{color:#19493e;text-underline-offset:.21em}nav{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;margin:.6em 0}
:focus-visible{outline:3px solid #af5726;outline-offset:2px}main{position:relative;aspect-ratio:1120/875;overflow:hidden;--cut:50%;touch-action:pan-y;cursor:ew-resize;user-select:none}
img{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}#old{clip-path:inset(0 calc(100% - var(--cut)) 0 0)}
main,input{display:block;margin-inline:auto;max-width:var(--photo,100%)}
main:after{content:"";position:absolute;inset:0 auto 0 var(--cut);border-left:2px solid #fff;box-shadow:0 0 4px #241c12}
</style>
${gallery?'<a href="../index.html">전체 조각 대조표</a>':''}<h1>집옥재와 막새 · 수정 전후</h1>
<select aria-label="촬영 지점">${frames.map(({label},i)=>'<option value="'+i+'"'+(i===start?' selected':'')+'>'+label+'</option>').join('')}</select>
<p>사진을 좌우로 밀거나 아래 조절 막대를 움직여 보세요. 왼쪽은 수정 전, 오른쪽은 수정 후입니다.</p>
<main><img id="now" alt="수정 후"><img id="old" alt="수정 전"></main>
<input aria-label="수정 전 화면의 비율" type="range" min="0" max="100" value="50">
<nav><a id="left">수정 전 원본</a><a id="right">수정 후 원본</a><a id="pair">나란히 보기</a>${gallery?'<a id="source">참고 자료와 대조</a>':''}</nav>
<p id="diff"><a>밝기 변화 8배 확대</a>　회색은 변화 없음, 흰 쪽은 밝아진 부분, 검은 쪽은 어두워진 부분입니다.</p>
<script>
const frames=${JSON.stringify(frames.map(({file,sheet,key,screen})=>({file,sheet,key,image:screen?.image})))}
const find=s=>document.querySelector(s),select=find('select'),slider=find('input'),photo=find('main')
function split(){
 photo.style.setProperty('--cut',slider.value+'%')
 slider.setAttribute('aria-valuetext','수정 전 '+slider.value+'%, 수정 후 '+(100-slider.value)+'%')
}
function drag(e){
 const box=photo.getBoundingClientRect()
 slider.value=100*(e.clientX-box.left)/box.width
 split()
}
photo.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return
 photo.setPointerCapture(e.pointerId)
 drag(e)
}
photo.onpointermove=e=>{if(photo.hasPointerCapture(e.pointerId))drag(e)}
function show(){
 const f=frames[select.value]
 const [w,h]=f.image||[1120,875]
 document.body.style.setProperty('--photo',h>w?'min(100%,393px)':'100%')
 photo.style.aspectRatio=w+'/'+h
 find('#old').src=find('#left').href='before/'+f.file
 find('#now').src=find('#right').href='after/'+f.file
 find('#pair').href=f.sheet
 if(find('#source'))find('#source').href='../index.html#'+f.key
 const tile=f.key.startsWith('tile-')
 find('#diff').hidden=!tile
 if(tile)find('#diff a').href='difference-'+f.file
 else find('#diff a').removeAttribute('href')
 split()
}
const anchor=f=>'#'+f.file.slice(0,-4)
function openShot(){
 const i=frames.findIndex(f=>anchor(f)===location.hash)
 select.value=i<0?select.querySelector('[selected]').value:String(i)
 show()
}
select.onchange=()=>{
 show()
 history.replaceState(null,'',anchor(frames[select.value]))
}
slider.oninput=split
window.onhashchange=openShot
openShot()
</script></html>`)
}
