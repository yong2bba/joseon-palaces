// Review files stay under artifacts. Keep the caption list inline so
// index.html also works when opened directly from Finder, without a server.
import {existsSync,readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {extname,relative} from 'node:path'
import {pages} from './pages.mjs'
import {buk,palace,scene} from './palace.mjs'
function originalIndex(report){
   // Keep the gallery's filter and the published coverage table in sync.
   const topics=[]
   const rows=readFileSync('data/carvings.md','utf8').split('## 항목별 화면 번호').at(-1)
   for(const [,id,name,ranges] of rows.matchAll(/^\| \*\*(\d+)\*\* \| ([^|]+) \| ([\d ,–]+) \|$/gm)){
      const entries=[]
      for(const range of ranges.split(', ')){
         const [first,last=first]=range.split('–').map(Number)
         assert(first>0&&first<=last&&last<=report.length,name+' 화면 번호 확인')
         for(let n=first;n<=last;n++)entries.push(n)
      }
      topics.push({id,name,entries})
   }
   assert.equal(topics.length,48,'대장 48항목')
   assert.equal(new Set(topics.flatMap(t=>t.entries)).size,report.length,'항목별 화면 번호 누락')
   // Bind every view to the published source table. A running serial number
   // alone could silently point at another photo after the views are edited.
   const sources=readFileSync('data/carving-sources.md','utf8')
   const citations=new Map()
   for(const [,name,url,ids] of sources.matchAll(/^\| \[`([^`]+)`\]\((https?:\/\/[^)]+)\) \| ([\d, ]+) \|$/gm)){
      for(const id of ids.split(', ').map(Number)){
         assert(id>=1&&id<=report.length&&!citations.has(id),name+' 출처 번호 확인')
         citations.set(id,{name,url})
      }
   }
   assert.equal(citations.size,report.length,'화면별 원출처 누락')
   return {topics,citations}
}
function referenceIndex(report){
   const citations=new Map(),topics=[]
   const rights=JSON.parse(readFileSync('data/'+scene+'/references.json','utf8'))
   for(const [i,{ref,topic,id}] of report.entries()){
      assert(topic>=49&&topic<=58,id+' 장식 대장 항목')
      const key=ref.split(/[:@]/)[0]
      const name=extname(key)?key.replace(/\.pdf-\d+r?\.png$/,'.pdf'):key+'.jpg'
      const record=rights[name]
      assert(record?.rights&&record?.url,name+' 비교 자료 확인')
      citations.set(i+1,{name,url:record.source??record.url})
      const n=String(topic)
      let item=topics.find(v=>v.id===n)
      if(!item){item={id:n,name:'',names:[],entries:[]};topics.push(item)}
      item.entries.push(i+1)
      if(!item.names.includes(id))item.names.push(id)
      item.name=item.names.join('·')
   }
   return {topics,citations}
}
export function carvingGallery(out,report){
   const {topics,citations}=buk?originalIndex(report):referenceIndex(report)
   const root=relative(out,buk?'reference/carvings':'reference/'+scene).split('\\').join('/')+'/'
   const proof=out+'/fix3/after/last.json'
   const pairs=new Set(existsSync(out+'/fix3/index.html')&&existsSync(proof)?
      JSON.parse(readFileSync(proof,'utf8')).report.map(r=>r.key):[])
   const list=report.map(({key,title,files,ref},i)=>{
      const file=ref.split(/[:@]/)[0]
      const local=extname(file)?file:file+'.jpg'
      const source=citations.get(i+1)
      // PDF excerpts and two measurement plates have local PNG previews.
      const original=local.replace(/\.pdf-\d+r?\.png$/,'.pdf').replace(/^(k05[46])\.png$/,'$1.jpg')
      assert.equal(source.name,original,key+' 출처와 참고 파일 확인')
      return {key,title,extra:files.length===3,ref:root+local,url:source.url,pair:pairs.has(key)||undefined}
   })
   const html=`<!doctype html>
<html lang="ko">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="referrer" content="no-referrer">
<meta http-equiv="x-dns-prefetch-control" content="off">
<title>${pages[palace].name} 조각 대조</title>
<style>
*{box-sizing:border-box} body{max-width:1780px;margin:auto;padding:1.3rem;color:#243730;background:#f7f5ee;font:16px/1.6 system-ui,sans-serif;word-break:keep-all}h1{font:600 1.8rem/1.3 serif;margin:0}
header{background:#f7f5ee;position:sticky;top:0;z-index:1;padding:.7rem 0;border-bottom:1px solid #92876a;display:flex;gap:.8rem;align-items:center;flex-wrap:wrap}
p{max-width:78rem}input,select{padding:.44rem .8rem;border:1px solid #8a978b;border-radius:6px;font:inherit;max-width:96%;min-width:12rem}output{font-variant-numeric:tabular-nums}
figure{margin:1rem 0 2.6rem;scroll-margin-top:8rem}img{width:100%;display:block;aspect-ratio:2014/629;background:#e6e1d2}a{color:#184836;text-underline-offset:4px}
figcaption{padding:.55rem;display:flex;align-items:center;flex-wrap:wrap;gap:.7rem 1.3rem}b{margin-right:auto}figure:target{outline:3px solid #926c39}
a:focus-visible,input:focus-visible,select:focus-visible{outline:3px solid #925829;outline-offset:3px}a[target]{color:#78471f}
@media(max-width:620px){body{padding:.6rem}header{gap:.5rem}h1{font-size:1.25rem}header{position:static}select{width:100%}input{width:65%;min-width:0}
figcaption{gap:.5rem 1rem}b{width:100%}}
</style>
<header><h1>${pages[palace].name} 조각 대조</h1><select id="topic" aria-label="대장 항목 선택"><option value="">대장 전체 · ${topics.length}항목</option></select><input id="query" type="search" placeholder="지점 또는 자료 번호" aria-label="대조 사진 검색"><output></output></header>
${existsSync(out+'/iphone/index.json')?'<p><a href="iphone/index.html">흥례문 소맷돌·봉황 답도 수정 전후 · 휴대폰 화면</a></p>':''}
${existsSync(out+'/fix3/index.html')?'<p><a href="fix3/index.html">집옥재 쌍룡 답도·월대와 기와 끝 수정 전후</a></p>':''}
<p>왼쪽부터 참고 사진이나 실측도, 세부 또는 배치, 사람 눈높이에서 본 모습입니다. 거리는 카메라와 주시점 사이입니다. 좁은 화각으로 확대한 부분에는 같은 자리에서 본 세로 화각 54°의 장면을 덧붙였습니다. 누상·육축계단·궁장 밖은 이동 제한 너머에서 찍은 검토용 시점입니다.</p>
<p>연구용 자료를 모은 로컬 대조표입니다. ‘참고 원본’은 이 컴퓨터의 파일을 열고 ‘출처 ↗’는 외부 자료를 새 탭에서 엽니다. 자료별 기록은 ${buk?'data/carving-sources.md에서 화면 번호로':'data/'+scene+'/references.json에서 참고 원본 파일명으로'} 찾을 수 있습니다.</p>
<main></main>
<script>
const list=${JSON.stringify(list).replaceAll('<','\\u003c')}
const topics=${JSON.stringify(topics).replaceAll('<','\\u003c')}
const topic=document.querySelector('select')
for(const {name,id} of topics)topic.add(new Option(id+'  '+name,id))
const root=document.querySelector('main'),query=document.querySelector('input'),count=document.querySelector('output')
const link=(file,name)=>{const a=document.createElement('a');a.href=file;a.textContent=name;return a}
const normalize=s=>s.normalize('NFKC').replace(/\\s/g,'').toLowerCase()
const items=list.map(({key,title,extra,ref,url,pair},i)=>{
  const section=document.createElement('figure'),caption=document.createElement('figcaption'),b=document.createElement('b')
  section.id=key
  const preview=link(key+'-compare.jpg','')
  const img=new Image()
  img.loading='lazy';img.decoding='async';img.alt=title+' 대조 사진';img.src=preview.href
  preview.append(img)
  const number=String(i+1).padStart(3,'0')
  b.append(link('#'+key,number+'  '+title))
  const source=link(url,'출처 ↗')
  source.target='_blank';source.rel='noopener noreferrer';source.title=new URL(url).hostname
  source.setAttribute('aria-label',title+' 출처 · '+source.title+' 새 탭에서 열기')
  caption.append(b,link(ref,'참고 원본'),source,link(key+'-close.png','세부 · 배치'),link(key+'-walk.png','눈높이'))
  if(extra)caption.append(link(key+'-context.png','같은 자리 54°'))
  if(pair)caption.append(link('fix3/index.html#'+key+'-close','수정 전후'))
  section.append(preview,caption);root.append(section)
  return {section,n:i+1,number,terms:normalize(number+title+key+ref.split('/').at(-1))}
})
function update(){
   const filter=normalize(query.value)
   const selected=topics.find(t=>t.id===topic.value)
   let total=0
   const serial=/^\\d{3}$/.test(filter)
   for(const {section,n,number,terms} of items){
      section.hidden=(serial?number!==filter:!terms.includes(filter))||Boolean(selected&&!selected.entries.includes(n))
      if(!section.hidden)total++
   }
   count.value=total+' / '+items.length
}
topic.onchange=()=>{query.value='';update();window.scrollTo(0,0)}
query.oninput=()=>{update();window.scrollTo(0,0)};update()
if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView()
</script></html>`
   writeFileSync(out+'/index.html',html)
}
