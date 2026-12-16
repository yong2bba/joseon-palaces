// 기록 기준은 원본 JPG의 이진화 판독이다. 알 수 없는 점을 가장 가까운 건물에 붙이지 않는다.
import fs from 'node:fs'
import sharp from 'sharp'
import {source} from './coordinates.mjs'
const read=name=>JSON.parse(fs.readFileSync('.work/'+name+'.json'))
const all=read('cells'),left=read('unmatched')
const data=await sharp('reference/02-bukgwol-dohyeong-cad-kogl1.jpg').greyscale().raw().toBuffer()
const reasons=[
  ['궁성·계단','출입구 옆 계단 또는 수문 돌출부. 궁장선의 수구와 계단을 따로 모델링했다.','609,60 609,73 469,89 463,90 458,90 455,91 449,91 452,91 392,97 406,94 403,95 182,1109 199,1342 199,1380 1120,1861 672,1889 243,1901 249,1901'],
  ['기단·보계','집옥재·강녕전·수정전의 계단·보계나 그 측면, 취향교 끝 석축과 일중문 안 석단이다.','529,140 703,362 713,362 338,409 338,417 338,425 711,1072 728,1073 693,1073 515,1220'],
  ['물과 정원','못·섬·우물·샘과 물길로 읽었다. 취향교 북쪽의 꺾인 선은 열상진원, 경회루 동쪽 두 계단 사이는 물이다. 세답방 동북쪽 네모와 내소주방 동쪽 井은 원도에 명시된 우물이다.','477,154 353,223 631,301 759,525 563,987 398,1032 399,1698 398,1826 894,1070'],
  ['어구 위 옛 측간','원도 옹화문 남쪽. 원도 今無 표기 옆 厠 네 칸은 형상을 복원했다. 양끝은 물길이다.','573,634 574,665'],
  ['흥복전 행각 안팎','북행각 앞의 세 면을 두른 담과 서행각 남쪽으로 내려온 담 사이. 궁능유적본부 5763과 원도의 담만 있는 구획을 대조했다.','673,740 639,846'],
  ['행각 사이의 뜰','방과 행각이 둘러싼 공간이다. 문·글자나 담으로 내부가 구분된 경우도 있다.','758,567 714,608 157,763 602,791 1102,858 1137,940 1117,1006 972,1010 1114,1028 891,1046 971,1063 1031,1158 1057,1158 427,1183 1036,1211 1061,1211 1086,1212 983,1285 941,1287 896,1288 985,1375 980,1563 1069,1569 1041,1685 1047,1721 976,1723'],
  ['다경합 글자','CAD 다경합의 첫 음절 ㄷ 획 안쪽. 원도와 대조해 5×2칸 밖에 부속채를 더하지 않았다.','758,667'],
  ['난지당 퇴','남행각 앞의 좁은 띠. 원도와 소주방지 발굴보고서에는 4주간 퇴만 기록돼 門 쪽의 두 칸은 마당 포장으로 남겼다.','953,1069 957,1069'],
  ['육선루 서쪽','CAD에서는 육선루 네 번째 주간으로 보이나 원도에는 樓가 세 칸이다. 서쪽 한 칸은 꺾인 담과 협문으로 두었다.','434,1322 434,1334'],
  ['사이 공간','회랑·담·행각 사이 좁은 빈터, 벽과 부속채의 간격으로 읽었다. 꺾인 담·퇴칸과 채의 경계는 추정이다.','394,150 731,221 741,223 486,240 473,242 634,702 584,773 1078,802 721,833 649,851 943,945 967,953 1058,1098 1075,1091 1011,1089 1037,1096 855,1105 1034,1124 1101,1326 395,1397 409,1484']
]
const marked=new Map()
for(const [label,,pts] of reasons)for(const pt of pts.split(' ')){
   if(marked.has(pt))throw Error('중복 '+pt)
   marked.set(pt,label)
}
const cols=7,step=154,w=cols*step,h=Math.ceil(left.length/cols)*step,buf=Buffer.alloc(w*h,245)
let svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'">'
const group=new Map(reasons.map(([label,note])=>[label,{note,ids:[]}]))
const extra='추가 검토'
group.set(extra,{note:'이전의 수동 판독 목록에 없던 후보',ids:[]})
const rows=[]
for(const [k,[x,y,n]] of left.entries()){
 const x0=k%cols*step,y0=Math.floor(k/cols)*step
 const key=Math.round(x)+','+Math.round(y),tag=marked.get(key)??extra
 group.get(tag).ids.push(k+1)
 const [i,j]=source(x,y).map(Math.round)
 rows.push('| '+[k+1,key,[i,j].join(','),n,tag].join(' | ')+' |')
 for(let a=0;a<step-1;a++)for(let b=0;b<step-1;b++){
   const [u,v]=source(x+(a-step/2)/3.34,y+(b-step/2)/3.34)
   buf[x0+a+(y0+b)*w]=data[Math.round(u)+Math.round(v)*2730]??255
 }
 svg+='<circle cx="'+(x0+step/2)+'" cy="'+(y0+step/2)+'" r="6.7" fill="#dc4328" fill-opacity=".29" stroke="#d83619" stroke-width="1.3"/><rect x="'+x0+'" y="'+y0+'" width="30" height="19" fill="#1a5141"/><text x="'+(x0+3)+'" y="'+(y0+14)+'" style="font:14px sans-serif" fill="white">'+(k+1)+'</text>'
}
const unknown=group.get(extra).ids
if(!unknown.length)group.delete(extra)
else console.warn('새로운 후보',unknown)
fs.mkdirSync('artifacts',{recursive:true})
fs.copyFileSync('.work/grid.png','artifacts/cad-overlay.png')
await sharp(buf,{raw:{width:w,height:h,channels:1}}).toColourspace('srgb').composite([{input:Buffer.from(svg+'</svg>')}]).png().toFile('artifacts/cad-cells.png')
const doc=[
'# 평면 대조와 미대응 영역',
'',
'문화재청 경복궁 복원정비 연구의 『북궐도형』 모사도(공공누리 제1유형, 제공 자료 02)를 이용했다. 도면에 겹친 배치 `artifacts/cad-overlay.png`와 표본별 확대도 `artifacts/cad-cells.png`는 `npm run overlay`로 생성한다.',
'',
'1. CAD 모사도에서 선과 글자를 구분하고 원도 주칸과 지명을 대조해 [구역별 좌표](../scripts/plan)를 기록했다. 남북 중심축을 맞춘 1,400화소 폭의 작업 좌표로 중심·모서리·굽은 지점과 행각의 문 위치를 입력한다. 도면의 흑선을 지붕 외곽으로 해석하지 않았다.',
'2. 보조 검사로 원본에서 명도가 184를 넘는 연결된 흰 영역을 4방향으로 찾았다. 넓이 28~1,799화소, 가로세로 4~57화소, 최소 채움 비율 63%, 장·단변 비율 4.5 미만의 작은 폐곡선을 골랐다. 범례 부근은 제외했다.',
'3. 총 '+all.length.toLocaleString('en-US')+'개 후보 중 '+(all.length-left.length).toLocaleString('en-US')+'개 중심점이 건물 목록의 회전한 바닥 사각형 안이다(작업 좌표 허용치 0.3화소). 나머지 '+left.length+'개는 아래에서 개별 분류했다. 중첩도의 빨간 점은 이들 중심점이다. 청색은 문, 녹색은 행각, 보라색은 담, 황토색은 그 밖의 배치물이다.',
'',
'이 수치는 복원율이 아니다. 칸막이가 생략된 대전, 개방된 돌출부, 사잇담, 다각형 누정과 굵은 글자의 내부는 검출 조건의 영향을 받는다. 이 검사는 작은 사각형을 놓치지 않았는지 다시 살피기 위한 것이다. 기단·연못·정원은 [지면 자료](grounds.json)에 있고 중첩도의 건물 사각형에는 포함되지 않는다.',
'',
'| 판독 | 수 | 판단 근거 |','|:--|--:|:--|',
...[...group].map(([k,{note,ids}])=>'| '+k+' | '+ids.length+' | '+note+' |'),
'',
'아래 좌표의 원점은 각 그림의 왼쪽 위이며 단위는 화소다. 번호는 확대도의 왼쪽 위부터 가로로 읽는다.',
'',
'| 번호 | 작업 좌표 | 원본 CAD 좌표 | 흰 화소 수 | 분류 |','|---:|---:|---:|---:|:--|',...rows,''
].join('\n')
fs.writeFileSync('data/trace.md',doc)
console.log(left.length+'개 중 '+(left.length-unknown.length)+'개 위치 판독 기록')
