import {readFileSync,writeFileSync,existsSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import {mapCoords} from './coordinates.mjs'
const {grounds}=JSON.parse(readFileSync('data/grounds.json'))
const wells=grounds.filter(q=>q.kind==='well')
const ponds=grounds.filter(q=>['pond','roundPond'].includes(q.kind))
const isles=grounds.filter(q=>q.kind==='island')
const other=ponds.filter(q=>q.original)
const features=wells.concat(other)
const types={plain:'원형',round:'원형과 배수로',square:'사각과 배수로',cut:'사각',octagon:'팔각 석대와 원형',kitchen:'원형과 배수로'}

// A numbered key to visual claims. An optional high resolution local copy
// makes the small handwritten 井 marks less ambiguous on the contact sheet.
const original=existsSync('.work/original.jpg')?'.work/original.jpg':'reference/03-bukgwol-dohyeong-original-3840.jpg'
const {data,info}=await sharp(original).greyscale().raw().toBuffer({resolveWithObject:true})
const columns=7,step=168,width=columns*step,height=step*Math.ceil(features.length/columns)
const gray=Buffer.alloc(width*height,242)
const ids=new Set(),loc=new Set()
const notes=[]
let svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'">'
function print([x,z]){return [x,z].map(n=>Number(n.toFixed(3))).join(', ')}
for(const [i,q] of features.entries()){
  const [u,v]=q.original
  assert(!ids.has(q.name)&&!loc.has(q.original.join())&&q.source)
  ids.add(q.name);loc.add(q.original.join())
  const well=i<wells.length
  if(well){
    assert(types[q.style]&&q.source.includes('井'))
    assert(q.width>q.rim*2&&q.rim>q.radius&&q.height>.36)
  }
  const center=[0,1].map(k=>q.points.reduce((s,p)=>s+p[k],0)/q.points.length)
  notes.push('| '+[i+1,q.name,q.mark??'島 추정',print([u,v]),print(mapCoords(...center)),print(center),well?types[q.style]+' '+(2*q.radius).toFixed(3)+' × '+q.height:'방지와 둥근 섬'].join(' | ')+' |')
  const l=i%columns*step,t=Math.floor(i/columns)*step,d=well?122:298
  let ink=0
  for(let y=0;y<step-2;y++)for(let x=0;x<step-2;x++){
    const a=Math.round((u+(x/step-.5)*d)*info.width/8627)
    const b=Math.round((v+(y/step-.5)*d)*info.height/12868)
    const value=data[a+b*info.width]
    gray[l+x+(t+y)*width]=value
    if(value<166&&Math.hypot(x-step/2,y-step/2)<step*28/d)ink++
  }
  assert(ink>24,'원도 중심 표기 확인 '+q.name)
  svg+='<rect x="'+l+'" y="'+t+'" width="28" height="19" fill="#1a5141"/><text x="'+(l+4)+'" y="'+(t+14)+'" style="font:14px sans-serif" fill="white">'+(i+1)+'</text>'
}
mkdirSync('artifacts',{recursive:true})
await sharp(gray,{raw:{width,height,channels:1}}).toColourspace('srgb').composite([{input:Buffer.from(svg+'</svg>')}]).png().toFile('artifacts/wells.png')
const doc=[
  '# 우물과 방지의 위치',
  '',
  '규장각 [북궐도형 奎貴9978 원도](https://upload.wikimedia.org/wikipedia/commons/3/34/%EB%B6%81%EA%B6%90%EB%8F%84%ED%98%95.jpg)에서 원테 안의 井과 작은 겹사각형을 찾았다. 검은 화소의 연결 범위와 동심원 위의 필획으로 후보를 추리고, 글자와 주변 담·전각을 읽어 CAD의 대응 위치로 옮겼다. 우물 '+wells.length+'곳 중 한 곳은 판독이 불확실하다. 물을 그린 곳은 우물 외에도 연못 '+ponds.length+'곳, 섬 '+isles.length+'곳과 열상진원·어구가 있다.',
  '',
  '번호별 원도 확대 `artifacts/wells.png` · [지면 자료](grounds.json) · [입력 좌표](../scripts/plan/water.mjs) · [통행 검사](../artifacts/reach.json)',
  '',
  '원도는 8,627×12,868 화소, 작업 좌표는 CAD를 수평으로 맞추고 폭을 1,400으로 바꾼 값이다. 각각 왼쪽 위를 원점으로 했다. 3D 중심 좌표는 광화문에서 동쪽과 남쪽이 각각 +x, +z다. 우물은 물을 긷는 구멍 지름 또는 안쪽 폭과 돌테 윗면까지의 높이를 m로 적었다. 이름은 위치 설명용이다.',
  '',
  '| 번호 | 위치 | 표기 | 원도 | 작업 좌표 | 중심 x, z | 형식과 크기 |','|---:|:---|:---|---:|---:|---:|:---|',
  ...notes,'',
  '- 강녕전의 팔각, 교태전 부근과 태원전 동쪽의 둥근 석대, 태원전 서쪽 사각 석대는 [서울시 사진](https://mediahub.seoul.go.kr/archives/2003822)과 비교했다. 이 기사는 우물이 50곳을 넘는다고 전하나 해당 수량의 위치 목록이 없어 이 표에는 도형에서 읽은 곳만 수록했다. 원도에서 사각형 안에 井이라 쓴 세답방 북정을 한 칸 부속채와 중복 집계하지 않았다.',
  '- [소주방지 발굴조사보고서](https://portal.nrich.go.kr/kor/originalUsrView.do?info_idx=309&menuIdx=1046) 도면 16을 따른 내소주방의 안지름·돌테 높이·배수로 포함 외경을 제외하면 개별 크기·석재 분할과 배수로 방향은 추정이다. 물이 보이도록 오늘날의 보호 뚜껑·울타리를 생략했다. 몇 곳에 목제 두레박을 두었다.',
  '- 임숙문 동남쪽 사각형 가운데 島가 적힌 동그라미는 작은 섬으로, 사각형은 못으로 해석했다. 원도 바깥선과 동그라미의 지름 비율을 따랐다. 기호만으로 섬의 실제 크기와 식생·단면을 확인할 수는 없다.',
  '',
  'npm run check:water 로 위치표와 대조 그림을 다시 만든다. 제공된 03 이미지로 재현할 수 있고 .work/original.jpg 가 있으면 해상도가 더 높은 그 파일을 쓴다. npm run check:access 는 우물마다 중심부에서의 충돌과 광화문에서 도달 가능한 방향 16곳을 검사한다.',''
]
writeFileSync('data/water.md',doc.join('\n'))
console.log('우물',wells.length,'연못',ponds.length,'섬',isles.length,'원도 확대',features.length)
