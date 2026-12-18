// A local reading index for the captured views. The full-size originals
// stay untouched. No re-render or network access is necessary.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import {buk} from './palace.mjs'
if(!buk){
   const {album,folder}=await import('./estates/pictures.mjs')
   await album(JSON.parse(fs.readFileSync(folder+'stills.json')))
}else{

const dir='artifacts/'
const shots=JSON.parse(fs.readFileSync(dir+'stills.json','utf8'))
const key=r=>r.file.slice(dir.length,-4)
const files=new Map(shots.map(r=>[key(r),r]))
assert.equal(files.size,shots.length)
for(const r of shots){
   const m=await sharp(r.file).metadata()
   assert.equal(m.format,'png')
   assert.deepEqual([m.width,m.height],[r.width,r.height])
}
const W=1992,H=2020,pad=56
const base='#f6f3ea',ink='#193832',red='#903d27',muted='#556860'
const layers=[],bits=['<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" font-family="Apple SD Gothic Neo, NanumGothic, Noto Sans CJK KR, sans-serif">']
const label=(x,y,s,size=22,col=ink,weight=500,anchor='start')=>bits.push('<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+col+'" font-weight="'+weight+'" text-anchor="'+anchor+'">'+s+'</text>')
const rule=y=>bits.push('<path d="M56 '+y+'H1936" stroke="#a7afa2" stroke-width="1.6"/>')
async function place(id,x,y,w,h,caption,baseline=y+h+35){
   const r=files.get(id)
   assert.ok(r,'촬영 누락 '+id)
   const input=await sharp(r.file).resize(w,h,{fit:'contain',background:base}).png().toBuffer()
   layers.push({input,left:x,top:y})
   label(x,baseline,caption||r.title,23,ink,600)
}
label(pad,93,'경복궁 산책',57,ink,750)
label(391,92,'고종 연간의 궁궐을 그린 『북궐도형』에 따른 재구성',28,muted)
label(W-pad,90,'실행 화면 발췌',25,red,650,'end')
rule(126)
const selected=['gwanghwamun','geunjeongjeon','gyeonghoeru','hyangwonjeong','geoncheonggung','kitchens','gwollae-gaksa','amisan-chimneys','geunjeongjeon-eaves']
for(const [i,item] of selected.entries()){
   await place(item,pad+i%3*634,154+447*Math.floor(i/3),612,383)
}
rule(1481)
const figures=['yangban-front','yangban-side','yangban-back']
for(const [i,id] of figures.entries())await place(id,pad+325*i,1511,305,391)
await place('iphone-portrait',1031,1511,180,391,'세로 터치 화면')
await place('iphone-landscape',1231,1511,705,325,'가로 터치 화면')
label(1231,1917,'두 화면 모두 Chromium에서 터치 입력을 모사했다.',20,muted)
rule(1963)
label(56,1999,'문화재청  ·  북궐도형 모사도     /     산봉우리 자료  © OpenStreetMap 기여자, ODbL 1.0',20,muted)
label(W-pad,1999,'원본과 촬영 조건은 같은 폴더의 README.md에 수록',19,muted,500,'end')
bits.push('</svg>')
layers.push({input:Buffer.from(bits.join('')),top:0,left:0})
await sharp({create:{width:W,height:H,channels:3,background:base}}).composite(layers)
   .jpeg({quality:91,chromaSubsampling:'4:4:4',mozjpeg:true}).toFile(dir+'highlights.jpg')

const groups=[
 ['산책 시점','지도에 나오는 주요 지점과 같은 자리에서 촬영했다.',r=>r.mode.startsWith('일반')],
 ['지도와 도보 안내','주요 지점 목록, 검색 결과와 길 찾기를 담았다.',r=>['map','map-search','map-route'].includes(key(r))],
 ['인물과 터치 화면','인물은 고정한 카메라로 촬영했다. 세로와 가로는 실제 iPhone에서 얻은 화면이 아니며 Chromium 터치 모사 결과다.',r=>/^(yangban|iphone)-/.test(key(r))],
 ['건축과 경관','위치와 화각을 지정해 촬영했다. 상공이나 일반 보행으로 접근할 수 없는 시점도 포함한다.',r=>r.mode.startsWith('기록용')&&!key(r).startsWith('yangban-')]
]
const out=[
 '# 경복궁 산책 · 화면과 검증 자료',
 '',
 '[실행 안내](../README.md) · [복원 보고서](../REPORT.md) · [산책 영상](walk.webm) · [궁궐 전경](overview.png) · [조감도 대조](comparison.png)',
 '',
 '표의 제목을 누르면 원본을 볼 수 있다. [전체 '+shots.length+'장 촬영 목록](stills.json)에 해상도와 시점 종류, 일반 시점의 지명과 위치를 기록했다. 그림과 영상은 로컬에 보관한다.',
 '',
 '조각은 별도 촬영한다. 로컬 비교표는 `artifacts/carvings/index.html`에서 열고, 참고 자료가 없는 사본에서는 `npm run capture -- --carvings --render-only`로 두 거리의 화면을 만든다.',
 '',
 '![궁궐 전각과 선비의 복식, 세로와 가로 터치 화면](highlights.jpg)'
]
const indexed=new Set()
for(const [heading,note,accept] of groups){
 const rows=shots.filter(accept)
 out.push('','## '+heading+' · '+rows.length+'장','',note,'','| 원본 링크 | 브라우저 화면(CSS px) | 원본 해상도(px) |','|:--|--:|--:|')
 for(const r of rows){
    assert(!indexed.has(key(r)))
    indexed.add(key(r))
    out.push('| ['+r.title+']('+key(r)+'.png) | '+r.viewport.join(' × ')+' | '+r.width+' × '+r.height+' |')
 }
}
assert.equal(indexed.size,shots.length)
out.push('','## 도면과 측정 결과','',
 '- [CAD 평면 중첩](cad-overlay.png) · [칸 판독](cad-cells.png) · [우물과 방지](wells.png) · [도보 접근 범위](reach.png)',
 '- [주열·처마·현대 외곽](footprint-check.png) · [현대 좌표와의 거리 비교](distance-check.png) · [축척 검산표](../data/scale.md)',
 '- [브라우저 종주](test.json) · [일반 화면 입력](live.json) · [화면 안전 영역](safe-area.json) · [문과 계단](reach.json) · [길 찾기](directions.json) · [보행 동작](actor.json)',
 '- [조각 수량과 배치](carving-check.json) · [조각 대조 대장](../data/carvings.md) · [사진 번호](../data/carving-sources.md) · [근접과 보행 시점](../scripts/carving-views.mjs) · [배포 용량 증감](size.json)',
 '- [건축 형상](geometry.json) · [시점과 통행](sightlines.json) · [메모리와 화면 복구](resources.json)',
 '- [Chrome DPR 2](perf-chrome-retina.json) · [Chrome DPR 3](perf-chrome-phone.json) · [시동·메모리](startup.json) · [구역 준비](streaming.json) · [영상 구간](walk.json)',
 '- [보행 준비 부하 검사](streaming-stress.json) · [검색 지점 전체 이동과 취소](streaming-places.json)',
 ...(fs.existsSync(dir+'perf-chrome-walk-retina.json')&&fs.existsSync(dir+'perf-chrome-walk-phone.json')?
    ['- [Chrome 장거리 보행 DPR 2](perf-chrome-walk-retina.json) · [장거리 보행 DPR 3](perf-chrome-walk-phone.json)']:[]),
 '- [시작 진행률](loading.png) · [출처 세로](credits-320x568.png) · [출처 가로](credits-568x320.png) · [글꼴 허가문](license-320x568.png)',
 '- [글꼴](font.json) · [조각 동기 생성과 워커 화소 비교](appearance.json) · [하위 경로](subpath.json) · [두 번의 새 설치](reproducible.json)',
 '- 3차 수정 [집옥재·기와 화면 대조](carving-comparison.json) · [부조 생성 시간과 화소 비교](relief-bake.json) · [수정 전 기와 법선](before-fix3/tile-normals.json)',
 '- 3차 수정 전 [Chrome 실측](before-fix3/perf-chrome-retina.json) · [부모 실행 Mac WebKit 기능 시험](before-fix3/test.json) · Mac WebKit 성능은 미측정이다.',
 '- 2차 수정 전 [Chrome 실측](before-carvings/perf-chrome-retina.json) · [Mac WebKit 모사](before-carvings/perf-webkit-retina.json) · [시동](before-carvings/startup.json) · [시험](before-carvings/test.json)',
 '- 1차 수정 전 기록은 [브라우저 시험](test-before.json), [Chrome DPR 1](chrome-m4.json), [소프트웨어 렌더링](perf.json)에 따로 보존했다.',
 '',
 '자료는 문화재청 『북궐도형』 모사도(공공누리 제1유형), © [OpenStreetMap 기여자](https://www.openstreetmap.org/copyright)(ODbL 1.0) 등에서 왔다. 상세한 출처와 이용 조건은 [보고서](../REPORT.md)에 정리했다. 조감도 대조는 제공 이미지를 포함한 로컬 검토용이다.')
const local=out.join('\n')+'\n'
fs.writeFileSync(dir+'local-gallery.md',local)
// The public tree contains no images or video. Keep filenames useful
// without sending readers to missing binary files on GitHub.
const summary=local
   .replace('표의 제목을 누르면 원본을 볼 수 있다.', '`npm run capture -- --built`로 화면 모음과 클릭할 수 있는 `artifacts/local-gallery.md`를 만든다. 영상은 `npm run video -- --built`로 따로 생성한다. 조감도 대조에는 별도의 참고 자료가 필요하다.')
   .replace(/^!\[.+?\]\(highlights\.jpg\)$/m,'화면 모음은 `highlights.jpg`에 저장된다.')
   .replace(/\[([^\]\n]+)\]\(([^)]+\.(?:png|webm))\)/g,'$1 `$2`')
   .replaceAll('| 원본 링크 |','| 제목과 파일명 |')
fs.writeFileSync(dir+'README.md',summary)
console.log('산책 화면',shots.length,'장 · artifacts/README.md · artifacts/highlights.jpg')
}
