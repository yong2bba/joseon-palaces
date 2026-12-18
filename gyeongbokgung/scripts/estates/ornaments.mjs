// Inspect instanced shapes at the actual position and angle of each building.
// These are checks of the reconstruction recorded in data/carvings.md.
// A match to an estimated dimension does not certify a historical dimension.
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {join,extname} from 'node:path'
import {artifacts,palace,scene,dataDir,expectedCarvings} from '../palace.mjs'
import {patterns} from './patterns.mjs'

const east=scene==='donggwol',west=scene==='gyeonghuigung'
const seats=east?{
 돈화문:40,금천교:0,진선문:20,인정문:20,인정전:72,선정전:0,대조전:24,희정당:0,주합루:0,부용정:0,
 홍화문:40,옥천교:0,명정전:20,명정문:20,문정전:20,숭문당:0,경춘전:0,환경전:12
}:west?{흥화문:28,금천교:0,건명문:20,숭정문:20,숭정전:28,자정문:20,자정전:20,태령전:20}
 :{대한문:28,금천교:0,조원문:28,중화문:28,중화전:36,석어당:0,정관헌:0,석조전:0,돈덕전:0,중명전:0}
const counts=east?{
 돈화문:{'보계 소맷돌':14,'궁문 문정 열':30},
 금천교:{'금천교 네잎 안상 난간':10,'금천교 이주석 돌짐승':4,'금천교 연화보주 법수':8,'금천교 멍엣돌 짐승머리':8,'금천교 홍예 귀면':2,'금천교 남면 해태':1,'금천교 북면 거북':1},
 진선문:{'협문 인방 풍혈':32,'궁문 문정 열':30},
 인정문:{'인정문 소맷돌 서수':2,'인정문 판문 위 머름':7},
 인정전:{'인정전 운문 빗소매':8,'인정문 소맷돌 서수':8,'인정전 하월대 둥근 소매':4,'인정전 사엽문':2,'인정전 육엽문':2,'인정전 붉은 꽃살 8':44,'인정전 붉은 꽃살 6':16},
 선정전:{'선정전 붉은 띠살':36,'선정전 녹유 토수':4},
 대조전:{'인정문 소맷돌 서수':2,'인정전 하월대 둥근 소매':6},
 희정당:{'희정당 붉은 정자살':60,'인정전 하층 교창':32},
 주합루:{'주합루 계단 소맷돌 구름과 연화 법수':2,'주합루 물고기 토수':4},
 어수문:{'어수문 용지판 당초':40,'어수문 여의주와 청룡·황룡 투각':1},
 부용정:{'부용정 계자각':79,'부용정 궁판 안상':70,'부용정 평난간 빗살과 고리':22,'부용정 완자살':12,'부용정 띠살':36,'부용정 취두 권운과 이빨':4,'부용정 절병통 삼단 호':1},
 불로문:{'불로문 상단 음각':2},
 애련정:{'애련정 보통초석':2,'애련정 장주초석':2,'애련정 녹색 궁판':14},
 존덕정:{'애련정 녹색 궁판':32,'후원 정자의 호형 절병통':1},
 '존덕정과 반월지-존덕정동쪽돌다리-001':{'존덕정 홍예교 하엽':4},
 외부:{'어수문 방승과 구름·삼태극':2,'부용지 잉어 비늘과 지느러미':1,'부용지 석누조 위 꽃과 넝쿨':1,'부용지 서쪽 이무기 입수구':1,'존덕정 일영대 연덩굴과 구름':1,'존덕정 괴석받침 모란과 사슬':2,'존덕정 석누조 구름':1,'옥류천 소요암 어필과 유상곡수':1},
 홍화문:{'홍화문 사화상 나':7,'홍화문 사화상 가':1,'홍화문 문정 11':20,'홍화문 문정 12':10},
 옥천교:{'옥천교 청정무사 남':1,'옥천교 청정무사 북':1,'옥천교 쌍사 기둥':12,'옥천교 법수 상대와 하대':4,'옥천교 법수 해태':4,'옥천교 풍혈과 하엽동자':10,'옥천교 복발 보주':8},
 명정문:{'명정문 외소맷돌 구름':2,'명정문 궁창 풍혈':9,'명정문 잡상 3':4,'명정문 잡상 4':4,'명정문 잡상 5':4},
 명정전:{'명정전 하월대 태극 소맷돌':2,'명정전 눈썹과 갈기 석수':4,'명정전 상월대 권운 소맷돌':2,'명정전 둥근 꽃살':42},
 문정전:{'희정당 붉은 정자살':44},
 숭문당:{'소목 정자살':46,'소목 초익공':20},
 경춘전:{'애련정 장주초석':22,'희정당 붉은 정자살':14},
 환경전:{'애련정 장주초석':22,'희정당 붉은 정자살':32}
}:west?{
 흥화문:{'흥화문 문정 10':30},
 금천교:{'금천교 홍예 귀면':2,'서궐 금천교 끝 석수':4,'서궐 금천교 안상과 연화동자':10,'서궐 금천교 둥근 보주':8,'서궐 금천교 마모된 멍엣돌':8},
 건명문:{'숭정문 빗장 위 풍혈':18,'숭정문 문정 9':30},
 숭정문:{'숭정문 빗장 위 풍혈':18,'숭정문 문정 9':30},
 외부:{'숭정문 소맷돌 해태':4},
 숭정전:{'숭정전 바깥 운문 짐승돌':4,'숭정전 안쪽 당초문 짐승돌':4,'숭정전 하월대 무쇠 드므':2,'숭정전 상월대 무쇠 드므':2,'숭정전 문고리와 배목':36,'숭정전 솟을빗살 분합':48,'숭정전 빗교창':48,'숭정전 화반':18},
 자정문:{'자정문 바깥 운문 짐승돌':2,'자정문 안쪽 당초문 짐승돌':2,'자정문 문정 8':30},
 자정전:{'자정전 평주와 방형 초석':12,'자정전 네 짝 띠살문':36,'자정전 쇠서와 흰 보아지':20},
 태령전:{'태령전 띠살과 두 궁창':36,'숭정전 빗교창':18,'태령전 익공 채화':22}
}:{
 대한문:{'대한문 용두 조각석':2,'대한문 문정 11':20,'대한문 문정 13':10},
 금천교:{'금천교 보주 법수':4,'금천교 염주 동자석':18},
 조원문:{'대한문 문정 11':20,'대한문 문정 13':10},
 중화문:{'중화문 소맷돌 석수':2,'대한문 문정 11':20,'대한문 문정 13':10},
 중화전:{'중화전 바깥 소매 머리':2,'중화전 하월대 비늘 석수':2,'중화전 굽은 소매 머리':2,'중화전 상월대 비늘 석수':2,'중화전 향로 귀':4,'중화전 향로 파도와 연판':52,'중화전 드므 몸체와 띠':4,'중화전 드므 만자문':12,'중화전 드므 囍聖壽萬歲':1,'중화전 드므 國泰平萬年':1,'중화전 황색 삼분합창':36,'중화전 황색 교창':56,'중화전 황색 청판분합':20},
 석어당:{'석어당 정자살':68,'석어당 띠살':68,'석어당 보아지':44,'석어당 미늘창':4},
 정관헌:{'정관헌 기단 풍혈':12,'정관헌 외진주와 꽃 주두':18,'정관헌 낙양 모란':34,'정관헌 활낙양 오색구름':34,'정관헌 낙양 국화':28,'정관헌 낙양 박쥐':14,'정관헌 정면 어칸 쌍룡과 염화보주':1,'정관헌 양 측면 보문':2,'정관헌 난간 사슴과 소나무·박쥐':42,'정관헌 회랑 한 등 샹들리에':8},
 석조전:{'석조전 지층 전면 각주':44,'석조전 계단 끝 사각 기둥':2,'석조전 이오니아식 원주':14,'석조전 주두 소용돌이':44,'석조전 회랑 각기둥':30,'석조전 현관 벽부등':6,'석조전 장문의 철제 장식창':49,'석조전 병 모양 난간동자':475,'석조전 옥상 난간 머리':54,'석조전 벽난로 굴뚝':11,'석조전 박공 오얏꽃과 잎가지':3},
 돈덕전:{'돈덕전 기둥 마름모 맞쌓기':1363,'돈덕전 아치와 쐐기돌':62,'돈덕전 철제 난간 오얏꽃':153},
 중명전:{'중명전 회랑 세 겹 이형벽돌 아치':56,'중명전 회랑 돌난간 동자':282,'중명전 회랑 세 갈래 등':16,'중명전 1층 처마 아래 내쌓기':74},
 외부:{'석조전 뜰의 사각 석대':8}
}

// Width and inclined length of plates, in m, lower flight first.
// The south gate of Sungjeongjeon has its relief on a separate ground flight.
const reliefs=east?{
 인정전:[[.900,1.020],[.900,1.020]],명정전:[[.860,1.110],[.870,1.180]]
}:west?{
 숭정전:[[.890,1.103],[.890,1.083]],자정문:[[.770,1.226]],외부:[[.892,1.102]]
}:{
 중화문:[[.845,1.163]],중화전:[[.881,1.161],[.752,.763]]
}
const round=x=>+x.toFixed(4)
const same=(x,y,label,tol=.0015)=>assert(Math.abs(x-y)<tol,label+' '+x+' ≠ '+y)
const suffix=/\.pdf-\d+r?\.png$/
const json=f=>JSON.parse(readFileSync(f,'utf8'))

// Measurements and placement checks do not require local photographs.
// --images additionally audits the full local comparison set.
async function references(ids){
   const {default:add}=await import('../views/'+palace+'.mjs')
   const records=json(dataDir+'references.json')
   const views=new Map(),covered=new Set(),sources=new Set()
   const local=process.argv.includes('--images'),root=join(artifacts,'carvings')
   add((topic,id,rows)=>{
      assert(topic>=49&&topic<=58,id)
      covered.add(id)
      for(const [key,title,ref,,walk] of rows){
         const [source,deg]=ref.split(':')[0].split('@')
         const asset=extname(source)?source:source+'.jpg'
         const file=asset.replace(suffix,'.pdf')
         assert([0,90,180,270].includes(Number(deg||0)),ref)
         assert(records[file]?.rights&&records[file]?.url,key+' 참고 자료 '+file)
         assert(!views.has(key)&&title&&ref,key)
         if(local)assert(existsSync(join('reference',scene,asset)),key+' 원본')
         sources.add(file)
         views.set(key,{ref,id,topic,extra:walk[2]<30})
      }
   })
   for(const id of ids)assert(covered.has(id),id+' 대조 시점')
   if(local){
      const {report,device}=json(join(root,'index.json'))
      assert.equal(report.length,views.size)
      assert.equal(device.width,1120)
      assert.equal(device.height,875)
      const {default:sharp}=await import('sharp')
      for(const {key,files,ref,topic,id} of report){
         const r=views.get(key)
         assert(r?.ref===ref&&r.id===id&&r.topic===topic,key+' 사진 출처')
         assert.deepEqual(files.map(f=>f.mode),r.extra?['close','walk','context']:['close','walk'])
         for(const f of files){
            const m=await sharp(join(root,f.file)).metadata()
            assert(m.width===1120&&m.height===875,key+' 해상도')
            if(f.mode!=='close')assert.equal(f.standing,'보행 거리',key)
         }
         const pair=await sharp(join(root,key+'-compare.jpg')).metadata()
         assert(pair.width>1900&&pair.height>=610,key+' 사진 대조표')
         views.delete(key)
      }
      assert(!views.size&&existsSync(join(root,'index.html')),palace+' 대조표')
      return {local,pairs:report.length,sources:sources.size}
   }
   return {local,pairs:views.size,sources:sources.size}
}

export async function ornaments({read,render,meshes,pairs}){
 const {known,buildings,local,rad}=await read('plan')
 const {build}=await read('render/architecture')
 const {gardenGroups}=await read('render/gardens')
 const {waterLevel}=await read('render/site')
 const {buildingBase}=await read('land')
 const {templates}=await read('render/carvings/chisel')
 const used=await patterns(read,templates)
 if(!process.argv.includes('--write-patterns'))assert.equal(used.length*2,expectedCarvings)
 assert.equal(new Set(templates.map(x=>x.name)).size,templates.length)
 const heroes=buildings.filter(b=>b.tier==='A')
 assert.deepEqual(heroes.map(b=>b.id).sort(),Object.keys(seats).sort())
 const own=heroes.filter(b=>b.palace==={changdeokgung:'창덕궁',changgyeonggung:'창경궁',deoksugung:'덕수궁',gyeonghuigung:'경희궁'}[palace])
 assert(own.length>=6&&own.length<=10,'주요 건물 수 '+own.length)
 const report={palace,scene,heroes:own.length,sceneHeroes:heroes.length,available:templates.length,templates:used.length*2,instances:0,
    references:await references(own.map(b=>b.id)),reliefs:[],sculptures:[],inventory:{}}
 const extra=scene==='deoksugung'?buildings.filter(b=>b.id.includes('굴뚝')&&b.area.includes('석어당')).map(b=>b.id):[]
 for(const id of new Set([...Object.keys(counts),...extra])){
    const site=id==='외부'
    const b=site?known(west?'숭정문':east?'주합루':'석조전'):known(id)
    const all=render(id,g=>{
       if(site)for(const {list} of gardenGroups(waterLevel)){
          for(const draw of list)draw(g,true)
       }
       else build(g,b,2)
    })
    const names=new Map()
    for(const m of all){
       assert(m.mat.elements.every(Number.isFinite),id+' '+m.id+' 변환 행렬')
       if(!pairs.has(m.id)&&!/^홍화문 문정 /.test(m.id))continue
       if(!names.has(m.id))names.set(m.id,[])
       names.get(m.id).push(m)
       report.instances++
    }
    const items=name=>names.get(name)??[]
    const expected={...counts[id]}
    if(id in seats)expected['잡상 받침기와']=seats[id]
    for(const [name,n] of Object.entries(expected)){
       assert.equal(items(name).length,n,id+' '+name)
    }
    report.inventory[id]=Object.fromEntries([...names].map(([name,rows])=>[name,rows.length]))
    const xyz=p=>[local(b,p.x,p.z)[0],p.y-buildingBase(b),local(b,p.x,p.z)[1]]
    const az=b.orientation*rad
    const a=m=>m.x*Math.cos(az)-m.z*Math.sin(az),d=m=>m.x*Math.sin(az)+m.z*Math.cos(az)
    const slabs=all.filter(m=>m.id.includes('답도')).sort((a,b)=>a.p.y-b.p.y)
    assert.equal(slabs.length,reliefs[id]?.length??0,id+' 경사판 수')
    for(const [j,m] of slabs.entries()){
       const [w,l]=reliefs[id][j],pos=xyz(m.p)
       same(pos[0],0,id+' 계단 중심',.015)
       same(a(m.x),w,id+' 답도 폭')
       same(m.y.length(),l,id+' 답도 길이')
       assert(m.y.y>0&&d(m.y)<0&&d(m.z)>0&&m.z.y>0,id+' 조각면 방향')
       same(m.y.dot(m.z),0,id+' 그림과 법선 직교')
       assert(m.g.index.count>=112*120*6,id+' 부조 밀도')
       if(j)assert(pos[2]<xyz(slabs[j-1].p)[2],id+' 기단 순서')
       report.reliefs.push({id:b.id,type:m.id,base:pos.map(round),width:round(a(m.x)),length:round(m.y.length()),rise:round(m.y.y)})
    }
    for(const [k,ms] of names){
       const transverse=/홍예 귀면|청정무사|남면 해태|북면 거북/.test(k)
       const forward=/소맷돌 서수|소맷돌 석수|비늘 석수|운문 짐승돌|당초문 짐승돌|눈썹과 갈기 석수/.test(k)
       if(!transverse&&!forward)continue
       const points=ms.map(m=>{
          const pos=xyz(m.p),side=Math.sign(pos[0])
          if(transverse){
             assert(a(m.z)*side>m.z.length()*.99,id+' 교각 바깥쪽 조각 '+k)
             if(/남면 해태|청정무사 남/.test(k))assert(side<0&&m.z.z>0,k)
             if(/북면 거북|청정무사 북/.test(k))assert(side>0&&m.z.z<0,k)
          }else assert(d(m.z)>m.z.length()*.99,id+' 계단 아래 방향 '+k)
          return pos.map(round)
       })
       if(ms.length>1)assert.equal(points.filter(p=>p[0]>0).length,ms.length/2,id+' 양쪽 짝 '+k)
       report.sculptures.push({id,name:k,points})
    }
 }
 // Every sculpted prototype in a selected scene must have a valid
 // near/far pair, with the shared instance matrices tested by render().
 const workers=new Set(templates.map(o=>o.name))
 report.workerTypesUsed=[...meshes.keys()].filter(x=>workers.has(x)&&!x.endsWith(' 원경')).length
 assert(report.workerTypesUsed>30)
 return report
}
