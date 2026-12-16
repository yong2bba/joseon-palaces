import {readFileSync,writeFileSync,mkdirSync,existsSync,renameSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {buildings,grounds,ring} from './plan/kit.mjs'
import {tablets} from './plan/surveys.mjs'
import './plan/axis.mjs'
import './plan/east.mjs'
import './plan/quarters.mjs'
import './plan/north.mjs'
import './plan/offices.mjs'
import './plan/west-garden.mjs'
import './plan/enclosure.mjs'
import './plan/water.mjs'
const ids=new Set()
for (const b of buildings){
  if(ids.has(b.id)||!Number.isFinite(b.width+b.depth+b.height+b.orientation+b.bays[0]+b.bays[1])||b.height<=0)throw new Error(JSON.stringify(b))
  ids.add(b.id)
  if(tablets[b.id])b.survey={...b.survey,tablet:tablets[b.id]}
}
for(const id of Object.keys(tablets))if(!ids.has(id))throw new Error('현판 대상 '+id)
mkdirSync('data',{recursive:true})
const output=rows=>'[\n'+rows.map(b=>'  '+JSON.stringify(b)).join(',\n')+'\n]\n'
save('data/buildings.json',output(buildings))
save('data/grounds.json',JSON.stringify({ring,grounds},null,2)+'\n')
function save(path,source){
  const bytes=Buffer.from(source)
  if(existsSync(path)&&readFileSync(path).equals(bytes))return
  const temp=path+'.'+process.pid+'.tmp'
  writeFileSync(temp,bytes)
  renameSync(temp,path)
}

if(process.argv.includes('--prepare')||process.argv.includes('--check-font')){
  await prepareFont(process.argv.includes('--check-font'))
}else{
  console.log([...new Set(buildings.map(b=>b.structure))].map(s=>[s,buildings.filter(b=>b.structure===s).length]))
  console.log('전체',buildings.length,'칸',buildings.reduce((s,b)=>s+(['wall','bridge','chimney'].includes(b.structure)?0:b.kan??b.bays[0]*b.bays[1]),0),'부지',grounds.length)
}

// Use the same lists as the renderer. In particular, a search result can
// become a map caption even if the building has no physical name board.
async function lettering(){
  const {createServer}=await import('vite')
  const v=await createServer({configFile:false,appType:'custom',server:{middlewareMode:true,watch:null,hmr:false,preTransformRequests:false}})
  try{
    const {inscriptions}=await v.ssrLoadModule('/src/render/paint.ts')
    const {destinations}=await v.ssrLoadModule('/src/destinations.ts')
    const labels=destinations.map(d=>d.title+d.hanja).join('')
    const unique=s=>[...new Set(s)].sort().join('')
    const atlas=unique(inscriptions())
    return {atlas,glyphs:unique(atlas+labels+'北闕景福宮')}
  }finally{await v.close()}
}

function sha(bytes){return createHash('sha256').update(bytes).digest('hex')}
async function fetchPinned(file,url,digest){
  if(existsSync(file)&&sha(readFileSync(file))===digest)return readFileSync(file)
  const response=await fetch(url,{signal:AbortSignal.timeout(90000)})
  if(!response.ok)throw Error(url+' HTTP '+response.status)
  const bytes=Buffer.from(await response.arrayBuffer())
  assert.equal(sha(bytes),digest,'글꼴 배포 파일 SHA-256 '+url)
  save(file,bytes)
  return bytes
}

// Plain-text top-level tabs make Chrome request /favicon.ico at the host
// root. Use the site's inline seal for this standalone, script-free reader.
function licensePage(original,version){
  const icon=readFileSync('index.html','utf8').match(/<link\b[^>]*\brel="icon"[^>]*>/)?.[0]
  assert(icon?.includes('href="data:image/svg+xml,'),'산책 화면의 인장 아이콘')
  const text=original.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  return `<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="theme-color" content="#263b34">
  <title>글꼴 이용 허가문 · 경복궁 산책</title>
  ${icon}
  <style>
    body{margin:0;background:#faf6eb;color:#203c33;font:1rem/1.65 system-ui,sans-serif}
    main{max-width:48rem;margin:auto;padding:clamp(1.25rem,5vw,4rem)}
    header{border-bottom:1px solid #b9b39d;padding-bottom:1.5rem;margin-bottom:1.5rem}
    p{margin:0;color:#874127;font-size:.93rem;text-wrap:balance}
    h1{margin:.5rem 0 .75rem;font:600 clamp(1.25rem,6.4vw,2.2rem)/1.25 serif;text-wrap:balance}
    a{display:inline-block;color:#205b48;text-underline-offset:.23em;padding:.55rem 0}
    pre{font:1rem/1.65 ui-monospace,monospace;white-space:pre-wrap;overflow-wrap:anywhere}
  </style>
</head>
<body>
  <main>
    <header>
      <p>경복궁 산책 · LXGW WenKai KR Medium ${version}</p>
      <h1 lang="en">SIL Open Font License 1.1</h1>
      <a href="./OFL.txt" download="OFL.txt">허가문 원본 내려받기 (TXT)</a>
    </header>
    <pre lang="en">${text}</pre>
  </main>
</body>
</html>
`
}

async function prepareFont(checkOnly){
  const {create}=await import('fontkit')
  const {atlas,glyphs}=await lettering()
  const version='v0.902',name='LXGWWenKaiKR-Medium.ttf'
  const url='https://github.com/lxgw/LxgwWenkaiKR/releases/download/'+version+'/'+name
  const source='3966813554d5a24574f7d90da480835a5a3018b72d41f24c39566d0154edec34'
  const license='e270ddb6be9ebd4d25c460dcddb7ca2255508ae5ae560c514f2e5b07daed764b'
  const font='data/inscriptions.woff2',ofl='public/fonts/OFL.txt'
  // Tracked with the woff2 so a fresh clone (CI) does not download the 14 MB source font.
  const stamp='data/inscriptions.subset.json'
  const input=sha(glyphs+source+readFileSync('package-lock.json'))
  if(!checkOnly){
    mkdirSync('.work/fonts',{recursive:true})
    mkdirSync('public/fonts',{recursive:true})
    await fetchPinned(ofl,'https://raw.githubusercontent.com/lxgw/LxgwWenkaiKR/'+version+'/OFL.txt',license)
    const cache=existsSync(stamp)&&JSON.parse(readFileSync(stamp))
    if(!existsSync(font)||cache.input!==input||cache.output!==sha(readFileSync(font))){
      const {default:subset}=await import('subset-font')
      const bytes=await fetchPinned('.work/fonts/'+name,url,source)
      const out=await subset(bytes,glyphs,{targetFormat:'woff2',preserveNameIds:[0,13,14]})
      save(font,out)
      save(stamp,JSON.stringify({input,output:sha(out)}))
    }
  }
  // document.fonts.check alone can succeed with OS fallback. Check both
  // the cmap and the contours of every non-space in the shipped subset.
  const bytes=readFileSync(font)
  const face=create(bytes)
  assert.equal(sha(readFileSync(ofl)),license,'OFL 저작권·이용 조건')
  const page=licensePage(readFileSync(ofl,'utf8'),version)
  if(!checkOnly)save('public/fonts/OFL.html',page)
  assert.equal(readFileSync('public/fonts/OFL.html','utf8'),page,'허가문 페이지를 다시 생성하세요.')
  const missing=[...glyphs].filter(ch=>{
    const glyph=face.glyphForCodePoint(ch.codePointAt(0))
    return !glyph.id||ch.trim()&&!glyph.path.commands.length
  })
  assert.deepEqual(missing,[],'글리프 누락 '+missing.join(''))
  assert.equal(face.characterSet.length,[...glyphs].length,'글꼴을 현재 명단으로 다시 만드세요.')
  const record={name:face.fullName,version,url,sourceSha256:source,license:'SIL OFL 1.1',bytes:bytes.length,
    sha256:sha(bytes),atlasCount:[...atlas].length,count:[...glyphs].length,atlas,glyphs,missing}
  mkdirSync('artifacts',{recursive:true})
  save('artifacts/font.json',JSON.stringify(record,null,2)+'\n')
  console.log(record.name,record.count+'자 (건축 무늬 '+record.atlasCount+'자)',bytes.length+' bytes · 누락 없음')
}
