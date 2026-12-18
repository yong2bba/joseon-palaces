// Short survey notation used in the transcriptions. Coordinates are metres.
// Each line is drawn in a local frame (south = 0°, east = 90°).
// Keep computations and picture/text references here, outside the web bundle.
import {readFileSync,writeFileSync,renameSync,existsSync} from 'node:fs'
import {footprint,joinRange} from '../plan/kit.mjs'
import {offset,pair,rad,round,segment,survey} from './survey.mjs'
import {dong,ja} from './measurements.mjs'

const kinds={hall:'전각',pavilion:'누정',gate:'문',corridor:'행각',wall:'담장',bridge:'다리',service:'부속채',tower:'망루',chimney:'굴뚝',sundial:'일영대',foundation:'터'}
const roofs={hall:'paljak',pavilion:'paljak',wall:'tile-cap',bridge:'none',tower:'ujingak',foundation:'none',sundial:'none',chimney:'tile-cap'}
const sum=a=>a.reduce((s,v)=>s+v,0)
const uniform=(count,size)=>Array.from({length:Math.ceil(count)},(_,i)=>round(size*Math.min(count-i,1)/count))
const widths=(a,n,total)=>a?a.map(w=>round(total*w/sum(a))):uniform(n,total)
export const points=path=>typeof path==='string'?path.trim().split(/\s+/).map(p=>p.split(',').map(Number)):path
const labelParts=label=>!label?['미상','']:Array.isArray(label)?label:label.split('|')
export const surviving={existence:'surviving'},restored={existence:'restored'}
export const repeat=(n,v)=>Array(n).fill(v)
export const mid=(p,q,t=.5)=>p.map((v,i)=>v+(q[i]-v)*t)
export const at=(b,u,v)=>offset(b.center,b.orientation,u,v)
export function estate(scene){
  const buildings=[],grounds=[],ring=[],exterior=[],holes=[],checks={},walks={},visits={},stops={}
  const map=survey(scene),folder='data/'+scene+'/',counts=new Map(),byId=new Map()
  const aliases={}
  const name=scene==='donggwol'?'창덕궁':scene==='deoksugung'?'덕수궁':'경희궁'
  const control=map.control
  function get(id){const b=byId.get(id);if(!b)throw Error('도면에 없음 '+id);return b}
  function add(area,palace,basis,structure,label,center,orientation,w,d,n,m,o){
    const [title,hanja='']=labelParts(label)
    const anonymous=title==='미상'
    const key=anonymous?area+'-'+(o.tag||kinds[structure]):title
    const j=(counts.get(key)??0)+1
    counts.set(key,j)
    const id=o.id??(anonymous?key+'-'+String(j).padStart(3,'0'):key+(j>1?'-'+j:''))
    if(byId.has(id))throw Error('중복 '+id)
    const g=scene==='donggwol'&&o.measure!==false&&['hall','gate','pavilion'].includes(structure)?dong[o.measure||title]:null
    const sq=g?[g.x,g.z]:[],site=o.metres??[]
    const size=pair([w,d].map((x,i)=>site[i]?sum(site[i]):sq[i]?sum(sq[i])*ja:x))
    const [width,depth]=size
    const bays=[site[0]?.length??g?.x?.length??n,site[1]?.length??g?.z?.length??m]
    const grid=size.map((v,i)=>widths(o.grid?.[i]??site[i]??sq[i],bays[i],v))
    const theta=round((orientation+720)%360)
    const base=['wall','bridge','chimney','sundial','foundation'].includes(structure)
    const tier=o.tier??(anonymous||!['hall','pavilion','gate','tower'].includes(structure)?'C':'B')
    const rank=o.rank??(o.form==='inset'?1:tier==='A'?3:tier==='B'?2:structure==='corridor'?1:0)
    const roof=o.roof??roofs[structure]??'matbae',stories=o.stories??1
    const bracket=o.bracket??g?.bracket??(rank>=2?'ikgong':'plain')
    const columnHeight=round(base?0:o.postRef&&o.post?o.post:g?.h?g.h*ja:o.post??Math.max(2.16,Math.min(4.3,width/bays[0]*.38+1.16+rank*.26)))
    const platform=structure==='foundation'?o.platform??.58:base?0:o.platform??(o.form==='cloister'?.263:o.open?.18:structure==='gate'?.125:rank===3?.96:rank===2?.63:rank===1?.32:.24)
    const rise=Math.max(1.15,Math.min(7.5,depth*.207+rank*.28+.53))
    const height=round(o.height??(structure==='service'&&roof==='none'?platform+columnHeight+.053:structure==='foundation'?platform+.17:platform+columnHeight+rise+rank*.32+(stories===2?columnHeight*.79+rise*.56+rank*.23:0)))
    if(![...center,theta].every(Number.isFinite)||![width,depth,height,...bays,...grid.flat()].every(v=>v>0&&Number.isFinite(v))||grid.some((a,i)=>a.length!==Math.ceil(bays[i])))
      throw Error('수치 확인 '+JSON.stringify({id,center,theta,width,depth,height,bays,grid}))
    const b={id,name:title,hanja,area,palace,structure,roof,tier,existence:o.existence??'lost',center:pair(center),
      footprint:footprint(...center,theta,width,o.sides===6?width:depth,o.sides??4),orientation:theta,width,depth,bays,grid,
      height,platform:round(platform),columnHeight,stories,rank,bracket}
    for(const k of ['form','ridge','open','kan','survey','signboard'])if(o[k]!==undefined)b[k]=o[k]
    // Where detail is lost, align the kitchen/office hall to the
    // central one or two bays. survey also carries drawing parameters.
    if(['office','kitchen'].includes(b.form)&&!b.survey?.openBays){
      const n=grid[0].length,count=n>5?(n%2?3:2):(n%2?1:2),first=(n-count)/2
      b.survey={...b.survey,openBays:[first,count]}
      if(b.form==='kitchen')b.survey.rooms='방'.repeat(first)+'주'.repeat(count)+'방'.repeat(first)
    }
    if(b.form==='wicket')b.survey={postWidth:b.roof==='none'?.184:.149,roofSize:b.roof==='none'?size:[round(width+.764),round(depth+.95)]}
    const placement=o.position??(o.osm?'현대 외곽 중심 참조':'도상 상대위치 추정')
    if(site.length&&!o.sizeRef)throw Error('실측 출처 '+id)
    const sizeRef=o.sizeRef??(g?.x&&g.z?'궁궐지 주간 환산':g?.x||g?.z?'부분 주간 환산과 추정':'칸수·평면 비례 추정')
    b.source={...(o.px?{imagePoint:o.px}:{}),...(o.osm?{osm:o.osm}:{}),...(g?{gunggwolji:g.page}:{}),
      ...(o.unknownHanja?{inscription:'공개 도판 한글명, 한자 미상'}:{}),position:placement,size:sizeRef,column:base?'해당 없음':o.postRef??(g?.h?'궁궐지 기둥길이 환산':'유형·비례 추정'),
      height:o.heightRef??(o.height?'개별 비례 추정':'유형별 산식 추정'),
      notes:[basis,g?'고종 연간 궁궐지 '+g.page+'쪽 소급':null,g?.note,b.survey?.openBays?'대청 위치와 창호 추정':null,o.note].filter(Boolean).join(' / ')}
    byId.set(id,b);buildings.push(b)
    return b
  }
  // A district can be attached to a control point, an angled street or another district.
  function district(area,basis,origin=[0,0],angle=0,palace=name){
    if(!basis)throw Error('근거 누락 '+area)
    const xy=(x,z)=>offset(origin,angle,x,z)
    const local=([x,z])=>pair(offset([0,0],-angle,x-origin[0],z-origin[1]))
    const plac=(id,face=0)=>{
      const ctrl=control(id,face+angle)
      return [...local(ctrl.center),round(ctrl.angle-angle)]
    }
    const path=pts=>points(pts).map(p=>pair(xy(...p)))
    const put=(type,label,pos,w,d,n,m,o={})=>{
      const [x,z,a=0]=pos
      return add(area,palace,basis,type,label,xy(x,z),a+angle,w,d,n,m,o)
    }
    const rect=type=>(label,pos,w,d,n=Math.max(1,Math.round(w/2.6)),m=Math.max(1,Math.round(d/2.6)),o={})=>put(type,label,pos,w,d,n,m,o)
    const H=rect('hall'),G=rect('gate'),P=rect('pavilion'),S=rect('service'),C=rect('corridor'),D=rect('bridge'),B=rect('foundation')
    const through=(label,pos,opts={})=>G(label,pos,opts.w??2.48,opts.d??1.18,opts.n??1,opts.m??1,{rank:1,post:2.376,height:3.78,platform:.099,...opts})
    function line(type,label,p,q,depth,n,m,o={}){
      const {angle:a,length:w}=segment(p,q)
      if(w<=.13)throw Error('짧은 선 '+[area,type,p,q].join(' '))
      return put(type,label,[...mid(p,q),a+(o.reverse?180:0)],w,depth,n??Math.max(1,Math.round(w/2.73)),m,o)
    }
    function W(pts,o={}){
      const pp=points(pts)
      return pp.slice(1).map((v,i)=>line('wall',o.label,pp[i],v,o.thick??.55,null,1,{height:2.32,...o}))
    }
    // Wall with doors. Opening centre by distance from first endpoint,
    // or station as a fraction in [0,1]. A door is never a hole in a solid collider.
    function F(p,q,doors,o={}){
      const {angle:a,length:w}=segment(p,q)
      const at=t=>mid(p,q,t/w)
      let prev=0
      for(const [t,label,width=2.48,opt={}] of doors){
        const c=t<=1?w*t:t,l=c-width/2,r=c+width/2
        if(l<prev-.002||r>w+.002)throw Error('담문 범위 '+[area,p,q,t,label,prev,width,w])
        if(l-prev>.13)W([at(prev),at(l)],o)
        through(label,[...at(c),a+(opt.reverse?180:0)],{w:width,...opt})
        prev=r
      }
      if(w-prev>.13)W([at(prev),q],o)
    }
    // One continuous row. Number the bays from p to q, excluding none.
    function R(p,q,n,d=2.54,doors=[],o={}){
      const at=i=>mid(p,q,i/n),m=o.m??Math.max(1,Math.round(d/2.87)),parts=[]
      let k=0,j=0
      function row(end){
        if(end>k)parts.push(line(o.structure||'corridor',o.labels?.[j++]||null,at(k),at(end),d,end-k,m,o))
        k=end
      }
      for(const [index,label,count=1,opt={}] of doors){
        if(index<k||index+count>n)throw Error('행각 문 '+[area,p,q,n,index,label])
        row(index)
        parts.push(line('gate',label,at(k),at(k+count),d,count,m,{reverse:o.reverse,form:'inset',measure:false,rank:1,existence:o.existence,
          note:'행각 통행 칸. 위치·문 높이 추정',...opt}))
        k+=count
      }
      row(n)
      joinRange(parts)
      return parts
    }
    function plot(kind,pts,opts={}){const g={kind,points:path(pts),...opts};grounds.push(g);return g}
    const point=(kind,x,z,opts)=>plot(kind,[[x,z]],opts)
    const plane=(kind,l,t,r,b,opts={})=>plot(kind,[[l,t],[r,t],[r,b],[l,b]],opts)
    const road=(width,pts,style)=>plot('path',pts,{width,...(style?{style}:{})})
    const tree=(x,z,height,style)=>point('tree',x,z,{height,style})
    const trees=(pts,count,height=9,style='garden')=>plot('trees',pts,{count,height,style})
    const sub=(tag,pos,ref=basis)=>district(tag,ref,xy(...pos),angle+(pos[2]??0),palace)
    return {xy,local,plac,path,put,H,G,P,S,C,D,B,through,line,W,F,R,plot,point,plane,road,tree,trees,sub}
  }
  function validate(){
    const edges=[...ring,...holes.flat(),...exterior.flat(),...grounds.flatMap(g=>g.points)]
    if(ring.length<3||edges.some(pt=>pt.length!==2||pt.some(x=>!Number.isFinite(x))))throw Error(scene+' 경계')
    for(const b of buildings){
      if(b.name!=='미상'&&!b.hanja&&!b.source.inscription)throw Error('한자 근거 확인 '+b.id)
      if(!b.source.notes)throw Error('출전 확인 '+b.id)
    }
  }
  function save(){
    validate()
    const write=(key,value,spaces=2)=>{
      const file=folder+key+'.json',bytes=Buffer.from(JSON.stringify(value,null,spaces)+'\n')
      if(existsSync(file)&&readFileSync(file).equals(bytes))return
      const tmp=file+'.'+process.pid+'.tmp'
      writeFileSync(tmp,bytes)
      renameSync(tmp,file)
    }
    write('buildings',buildings,0)
    write('grounds',{ring,...(holes.length?{holes}:{}),grounds})
    if(Object.keys(walks).length)write('walks',walks)
    if(Object.keys(checks).length)write('checks',checks)
    if(!existsSync(folder+'approaches.json'))write('approaches',{})
    if(!existsSync(folder+'paths.json'))write('paths',{})
    write('entries',{exterior,visits,stops,aliases})
    const peaks=JSON.parse(readFileSync('data/peaks.json'))
    const nodes=JSON.parse(readFileSync('data/osm-overpass-peaks.json')).elements
    for(const p of Object.values(peaks.peaks)){
      const n=nodes.find(e=>e.id===p.node)
      const [x,z]=map.lonlat(n.lon,n.lat)
      Object.assign(p,{x,z})
    }
    peaks.north=round(map.rotation)
    write('peaks',peaks)
    console.log(scene,buildings.length,'항목',buildings.filter(b=>b.name!=='미상').length,'이름',grounds.length,'지물')
  }
  return {scene,folder,buildings,grounds,ring,exterior,holes,checks,walks,visits,stops,aliases,map,get,control,district,validate,save}
}
