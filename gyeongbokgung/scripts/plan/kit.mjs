import {metres,m,source} from '../coordinates.mjs'
import {records,ja,survived,restored} from './measures.mjs'
export const buildings=[], grounds=[], ring=[]
let area='',status='',sequence=0
const counts=new Map()
const r=a=>Math.round(a*1000+1e-8)/1000, xy=pt=>pt.map(r)
const rad=Math.PI/180
const sum=a=>a.reduce((s,t)=>s+t,0)
const uniform=(n,length)=>{
  const w=length/n, k=Math.floor(n)
  return [...Array(k).fill(w),...(n-k>.01?[(n-k)*w]:[])].map(r)
}
const mapWidth=(s,n,len)=>s?.length===Math.ceil(n)?s.map(v=>r(v*len/sum(s))):uniform(n,len)
const increment=key=>{const num=(counts.get(key)||0)+1;counts.set(key,num);return num}
export function areaOf(precinct,condition='lost'){area=precinct;status=condition;sequence=0}
export function footprint(x,z,a,w,d,sides=4) {
  const p=sides===4?[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]]:Array.from({length:sides},(_,i)=>{
    let theta=2*Math.PI*i/sides+(sides===8?Math.PI/8:0)
    return [Math.cos(theta)*w/2,Math.sin(theta)*d/2]
  })
  const c=Math.cos(a*rad),s=Math.sin(a*rad)
  return p.map(([u,v])=>xy([x+c*u+s*v,z-s*u+c*v]))
}
function put(label,structure,cx,cy,w,d,angle,front,side,opts={}) {
  if(!(w>0&&d>0))throw new Error([label,area,cx,cy,w,d].join(' '))
  if(opts.form==='moon'||opts.form==='postern'){
    const stone=opts.form==='postern'
    opts={height:3.37,...opts,kan:0,platform:0,post:0,postRef:'해당 없음',bracket:'plain',roof:'tile-cap',
      note:[opts.note,stone?'궁궐지 223쪽 궁장 석조 월문. 개구부 치수 추정':'궁궐지 월문. 벽돌 홍예와 기와 얹은 담장으로 추정'].filter(Boolean).join(' / ')}
  }
  const [name,hanja='']=label?.split('|')??['미상']
  const seq=++sequence
  const typeKey={corridor:'행각',service:'부속채',hall:'전각',wall:'담장',gate:'문',bridge:'다리',tower:'망루',pavilion:'누정',chimney:'굴뚝',sundial:'일영대'}[structure]
  const key=name==='미상'?area+'-'+(opts.tag||typeKey)+'-'+String(seq).padStart(3,'0'):name
  const index=increment(key)
  const id=index>1?key+'-'+index:key
  const center=xy(metres(cx,cy)),orientation=r((angle+720)%360)
  const bays=[front,side],tier=opts.tier??(name!=='미상'&&['hall','gate','pavilion','tower'].includes(structure)?'B':'C')
  const rec=structure==='corridor'?null:records[name], royal=tier==='A'
  const roof=opts.roof??({wall:'tile-cap',hall:'paljak',pavilion:'paljak',tower:'ujingak',bridge:'none',chimney:'tile-cap'}[structure]||'matbae')
  const existence=opts.existence??(survived.has(name)?'surviving':restored.has(name)?'restored':status)
  const stone=opts.form==='arch',base=structure==='wall'||structure==='bridge'||structure==='chimney'||structure==='sundial'
  // 기단과 주열은 다르다. 중심과 방향을 고정하고, 판독 오차(도면 1px 안팎)를
  // 넘어서는 현존 건물 주간은 당시의 도리통·양통 치수로 정한다.
  const documented=rec&&!stone&&existence!=='lost'&&name!=='자경전'
  const corrected=[]
  const size=[w*m,d*m].map((x,i)=>{
    if(opts.size)return opts.size[i]
    const seq=i?rec?.side:rec?.front
    const expected=seq?sum(seq)*ja:x
    if(documented&&Math.abs(x-expected)>.27){
      corrected.push(i?'양통':'도리통')
      return expected
    }
    return x
  })
  const [width,depth]=xy(size)
  const rank=opts.rank??(opts.form==='inset'?1:royal?3:tier==='B'?2:structure==='corridor'?1:0)
  const post=rec?.column?rec.column*ja:opts.post??(base?0:Math.max(2.15,Math.min(4.3,(width/(front||1))*.38+1.16+rank*.26)))
  const bracket=opts.bracket??rec?.bracket??(rank>1?'ikgong':'plain')
  const stories=opts.stories??1
  const platform=opts.platform??(opts.form==='cloister'?.273:opts.open?.18:stone?6:base?0:structure==='gate'?.13:rank===3?.96:rank===2?.66:rank===1?.34:.24)
  const upper=opts.form==='corner'?opts.survey.upper:null
  const colW=stone?sum(rec.front)*ja:upper?.[0]??width,colD=stone?sum(rec.side)*ja:upper?.[1]??depth
  const roofRise=opts.rise??(base?0:Math.min(7.8,Math.max(1.08,colD*.207+Math.min(.9,rank*.28)+.53)))
  const extra=opts.upper??(stories===2?post*.79+roofRise*.56+rank*.23:0)
  const height=opts.height??(platform+post+roofRise+rank*.32+extra)
  const shape=opts.sides||4
  // Round each traced corner only once. Rounding the centre and the
  // dimensions first can displace two sides of the same joint by 1 mm.
  const polygon=footprint(...metres(cx,cy),angle,...size,shape)
  const b={id,name,hanja,area,structure,roof,tier,existence,center,footprint:polygon,orientation,width,depth,bays,
    grid:[mapWidth(opts.grid?.[0]??rec?.front,front,colW),mapWidth(opts.grid?.[1]??rec?.side,side,colD)],height:r(height),platform:r(platform),columnHeight:r(post),stories,rank,bracket,
    ...(opts.form?{form:opts.form}:{}),...(opts.signboard?{signboard:opts.signboard}:{}),...(opts.survey?{survey:opts.survey}:{}),...(opts.ridge===false?{ridge:false}:{}),...(opts.open?{open:opts.open}:{}),...(opts.kan!=null?{kan:opts.kan}:{}),
    source:{cad:xy(source(cx,cy)),sheetSize:xy([w,d]),...(rec?{gunggwolji:rec.page}:{}),
      column:base?'해당 없음':rec?.column?'궁궐지 척수 환산':opts.postRef??'유형 추정',height:opts.heightRef??(opts.height?'형식·사진 또는 일곽 유사례로 개별 추정':'건물 유형별 계산값'),
      notes:['북궐도형 CAD 위치·외곽',corrected.length?'궁궐지 '+corrected.join('·')+' 주열 보정':'',opts.note,rec?.note].filter(Boolean).join(' / ')}}
  buildings.push(b)
  return b
}
// 직교 채의 양끝 좌표. 회전각은 남향 0°, 동향 90°(y축 양의 회전).
export function rect(label,structure,left,top,right,bottom,front,side,o={}){
  const vertical=o.vertical??(o.angle===undefined?bottom-top>right-left&&front>=side:Math.abs(Math.sin(o.angle*rad))>Math.SQRT1_2)
  return put(label,structure,(left+right)/2,(top+bottom)/2,vertical?bottom-top:right-left,vertical?right-left:bottom-top,o.angle??(vertical?90:0),front,side,o)
}
export const H=(n,l,t,r,b,nx,ny,o)=>rect(n,'hall',l,t,r,b,nx,ny,o)
export const P=(n,l,t,r,b,nx,ny,o)=>rect(n,'pavilion',l,t,r,b,nx,ny,o)
export const G=(n,l,t,r,b,nx=1,ny=1,o)=>rect(n,'gate',l,t,r,b,nx,ny,o)
export const S=(n,l,t,r,b,nx,ny=1,o)=>rect(n,'service',l,t,r,b,nx,ny,o)
export const C=(l,t,r,b,nx,ny=1,o={})=>rect(o.name,'corridor',l,t,r,b,nx,ny,o)
export const T=(n,l,t,r,b,nx,ny,o)=>rect(n,'tower',l,t,r,b,nx,ny,o)
export const D=(n,l,t,r,b,nx,ny,o)=>rect(n,'bridge',l,t,r,b,nx,ny,o)
export const J=(n,l,t,r,b,o)=>rect(n,'chimney',l,t,r,b,1,1,o)
export function axial(label,type,x1,y1,x2,y2,thick,n,side=1,opts={}){
  const u=x2-x1,v=y2-y1
  return put(label,type,(x1+x2)/2,(y1+y2)/2,Math.hypot(u,v),thick,-Math.atan2(v,u)/rad,n,side,opts)
}
// 행각 속 문도 한 동씩 나누되 정면 칸수의 합은 원래의 주칸 수와 같다.
export function row(l,t,right,b,n,d=1,doors=[],o={}){
  const v=o.vertical??(b-t>right-l),length=v?b-t:right-l
  // A few openings line up with a separate covered walkway. Use the
  // observed end posts of these passages rather than equal subdivisions.
  const pos=k=>o.stations?.[k]??((v?t:l)+length*k/n)
  const first=buildings.length
  // 원문의 ‘반의반 칸’까지 남긴다. 출입구에서 나누어도 행각 전체의 합은 같다.
  const unit=Number.isInteger((o.kan??0)*2)?2:4
  const partial=k=>Math.round(unit*o.kan*k/n)/unit
  let block=0
  function piece(start,end,label,extra) {
    if(end<=start)return
    const args=[v?l:pos(start),v?pos(start):t,v?right:pos(end),v?pos(end):b,end-start,d]
    const opts={...o,vertical:v}
    if(o.kan)opts.kan=partial(end)-partial(start)
    if(label!==undefined)G(label||null,...args,{...opts,form:'inset',note:'행각 내 통로. 문 위치는 주칸·원도·궁궐지 대조 추정',...extra})
    else {
      if(o.sections)opts.name=o.sections[block++]??null
      C(...args,opts)
    }
  }
  let i=0
  for(const [k,label,count=1,info] of doors) {
    if(k<i||k+count>n)throw new Error('행각 칸 오류 '+[area,label,k,n].join(' '))
    piece(i,k);piece(k,k+count,label,info);i=k+count
  }
  piece(i,n)
  const parts=buildings.slice(first)
  joinRange(parts)
  if(o.sections&&block!==o.sections.length)throw new Error('행각 구간명 '+[area,l,t,n,block].join(' '))
  if(sum(parts.map(p=>p.bays[0]))!==n||o.kan&&sum(parts.map(p=>p.kan))!==o.kan)
    throw new Error('행각 분할 칸수 불일치 '+[area,l,t,n].join(' '))
}
export function wall(path,o={}){
  const pts=typeof path==='string'?path.split(/\s+/).filter(Boolean).map(v=>v.split(',').map(Number)):path
  const outer=o.form==='fortress'
  for(let j=1;j<pts.length;j++) {
    const [a,b]=pts[j-1],[c,d]=pts[j]
    const len=Math.hypot(a-c,b-d)*m
    if(!(len>0.16))continue
    axial(o.label,'wall',a,b,c,d,(o.thick??(outer?2.28:.52))/m,Math.max(1,Math.round(len/(outer?3:2.6))),1,{height:outer?5:2.24,...o})
  }
}
export function plot(kind,pt,info={}){
  const p=typeof pt==='string'?pt.split(/\s+/).filter(Boolean).map(v=>v.split(',').map(Number)):pt
  grounds.push({kind,points:p.map(q=>xy(metres(...q))),...info})
}
export function plane(kind,l,t,r,b,info){plot(kind,[[l,t],[r,t],[r,b],[l,b]],info)}
export function border(pt){ring.push(...pt.split(/\s+/).filter(Boolean).map(v=>xy(metres(...v.split(',').map(Number)))))}
export const hero={tier:'A'}
// 행각·담 선형은 그대로 두고 원도의 통행 칸 또는 굴곡부를 문으로 분리한다.
// 문짝의 위치가 확정되지 않으면 배치 근거에 추정임을 명시한다.
export function opening(x1,y1,x2,y2,start,end,name=null,note='',depth=4.2){
 const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy)
 const pt=d=>[x1+d*dx/len,y1+d*dy/len]
 if(start>.38)wall([[x1,y1],pt(start)])
 axial(name,'gate',...pt(start),...pt(end),depth,1,1,{tag:'담장일각문',rank:1,note:'사잇담 문 위치 추정. '+(note||'원도 통행 방향 및 담 굴곡 대조')})
 if(end<len-.38)wall([pt(end),[x2,y2]])
}
export function bayDoor(x1,y1,x2,y2,d,n,m,i,name=null,note=''){
 const first=buildings.length
 const pt=k=>[x1+(x2-x1)*k/n,y1+(y2-y1)*k/n]
 if(i>0)axial(null,'corridor',x1,y1,...pt(i),d,i,m)
 axial(name,'gate',...pt(i),...pt(i+1),d,1,m,{form:'inset',note:'행각 내 통행 칸 추정. '+(note||'마당 연결 및 도면 주칸 대조')})
 if(i+1<n)axial(null,'corridor',...pt(i+1),x2,y2,d,n-i-1,m)
 joinRange(buildings.slice(first))
}

export const joinLast=count=>joinRange(buildings.slice(-count))
export function joinRange(parts){
  if(parts.length<=1)return
  const a=parts[0],b=parts.at(-1),angle=a.orientation*rad
  // The input sequence may run against local +X. Measure its component
  // along the column row, including oblique and west-facing ranges.
  const reversed=(b.center[0]-a.center[0])*Math.cos(angle)-(b.center[1]-a.center[1])*Math.sin(angle)<0
  // A through-bay in a haenggak is separately traversable and may have
  // a name, but the ridge and eave carry straight across it. Raised or
  // separately roofed gates terminate the joined run.
  const along=p=>p&&p.form!=='gate'&&p.roof==='matbae'
  const run=parts.find(p=>p.structure!=='gate')
  if(run&&parts.length>1){
    const crown=run.platform+run.columnHeight
    const eave=r(Math.min(crown+(run.rank>=2?1.05:.53),run.height-.74))
    for(const [i,p] of parts.entries()){
      if(!along(p))continue
      const adj=[parts[i-1],parts[i+1]].map(q=>along(q)?q.id:null)
      if(reversed)adj.reverse()
      if(!adj.some(Boolean))continue
      if(p.form==='inset'){
         if(p.source.gunggwolji)throw Error('문 주간 출처 확인 '+p.id)
         p.source.column='붙은 행각의 창방 높이와 문턱 높이 차이'
         p.source.height='붙은 행각의 지붕마루와 연결'
      }
      // Millimetre rounding of adjacent CAD intervals can otherwise leave
      // a hairline of daylight between the halves in a close roof view.
      p.height=run.height
      p.columnHeight=r(crown-p.platform)
      p.survey={...p.survey,eave,up:0,roofJoints:adj}
    }
  }
}
