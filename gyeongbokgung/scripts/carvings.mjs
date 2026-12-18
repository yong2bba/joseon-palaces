// Probe the emitted instance matrices, not just the inventory. In particular
// a registered prototype is no evidence that the scene actually uses it.
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {createServer} from 'vite'
import {MeshBasicMaterial,Vector3,Matrix4} from 'three'
import {tileNormals} from './tile-normals.mjs'
import {launch,server} from './browser.mjs'
import {select,artifacts,buk} from './palace.mjs'

const v=await createServer({appType:'custom',server:{middlewareMode:true,watch:null,hmr:false,ws:false,preTransformRequests:false}})
const read=file=>v.ssrLoadModule('/src/'+file+'.ts')
const near=(u,t,eps=.0001)=>assert.ok(Math.abs(u-t)<eps,u+' ≠ '+t)
const round=x=>+x.toFixed(4)
async function run(){
 await select(v)
 const {Brush,carvingDistance,repeatGroup}=await read('render/brush')
 const material=new MeshBasicMaterial()
 const meshes=new Map(),pairs=new Set()
 function render(name,make){
   const brush=new Brush(true)
   make(brush)
   const group=brush.finish(material,name)
   const all=[]
   for(const m of group.children){
      if(!m.isInstancedMesh)continue
      const id=m.name.slice(name.length+3)
      const g=m.geometry,attrs=g.attributes
      if(meshes.has(id)){
         const base=meshes.get(id)
         assert.equal(base.getIndex(),g.getIndex(),id+' 인덱스 재사용')
         for(const k of ['position','normal','uv','ink']){
            assert.equal(base.attributes[k],attrs[k],id+' '+k+' 재사용')
         }
      }else meshes.set(id,g)
      if(id.endsWith(' 원경'))continue
      const far=group.children.find(x=>x.name===m.name+' 원경'&&x.instanceMatrix===m.instanceMatrix)
      if(far){
         assert.equal(m.instanceMatrix,far.instanceMatrix,id)
         assert.equal(attrs.iInk,far.geometry.attributes.iInk,id)
         assert.equal(attrs.iUv,far.geometry.attributes.iUv,id)
         assert.ok(far.geometry.index.count<g.index.count,id)
         const {x,z}=m.boundingSphere.center
         for(const d of [0,1000,0]){
            carvingDistance(group,x+d,z)
            assert.equal(m.visible,!d,id)
            assert.equal(far.visible,!!d,id)
         }
         pairs.add(id)
      }
      for(let i=0;i<m.count;i++){
         const mat=new Matrix4()
         m.getMatrixAt(i,mat)
         const axis=k=>new Vector3().setFromMatrixColumn(mat,k)
         const x=axis(0),y=axis(1),z=axis(2),p=axis(3)
         all.push({id,x,y,z,p,g,mat,texture:attrs.iInk.array[i*4+3],uv:[attrs.iUv.getX(i),attrs.iUv.getY(i)]})
      }
   }
   return all
 }
 function save(report){
    for(const [id,g] of meshes){
       const p=g.getAttribute('position')
       for(const k of p.array)assert.ok(Number.isFinite(k),id)
       for(const k of g.index.array)assert.ok(k<p.count,id)
    }
    report.sharedLevels=[...pairs].sort()
    mkdirSync(artifacts,{recursive:true})
    writeFileSync(artifacts+'carving-check.json',JSON.stringify(report,null,2)+'\n')
 }
 if(!buk){
    const {ornaments}=await import('./estates/ornaments.mjs')
    const report=await ornaments({read,render,meshes,pairs})
    save(report)
    console.log(report.palace,'A',report.heroes,'조각 배치',report.instances,'거리별 공유 원형',pairs.size,'쌍')
    return
 }
 const {stair,stoneGate}=await read('render/masonry')
 const {terraceFigures,terraceRail}=await read('render/terrace')
 const {platforms,stepsById,rails}=await read('sections')
 const {known}=await read('plan')
 const report={posts:[],stairs:[],gates:{}}
 for(const name of ['광화문','건춘문','신무문','영추문']){
    const gate=known(name)
    const all=render(name,g=>stoneGate(g.origin(gate),gate,2))
    const named=key=>all.filter(x=>x.id===key)
    const spouts=all.filter(x=>x.id.endsWith(' 누조'))
    report.gates[name]={spouts:spouts.length}
    assert.equal(spouts.length,name==='광화문'?12:4)
    for(const k of spouts){
       const dot=(k.p.x-gate.center[0])*k.z.x+(k.p.z-gate.center[1])*k.z.z
       assert.ok(dot>0,name+' 누조 방향')
    }
    if(name==='광화문'){
       assert.equal(named('광화문 용두 누조').filter(k=>k.z.z>0).length,6)
       assert.equal(named('광화문 연잎 누조').filter(k=>k.z.z<0).length,6)
       assert.equal(named('광화문 여장 끝 석수').length,2)
       assert.equal(named('광화문 여장 화문').length,20)
       assert.equal(named('광화문 여장 격자').length,6)
       assert.equal(named('광화문 협문 구름').length,2)
       for(const [i,x] of [0,-8.06,8.06].entries()){
          const keys=named(['정면 용 종석','서협문 용 종석','동협문 용 종석'][i])
          assert.equal(keys.length,1);near(keys[0].p.x,x)
          near(keys[0].p.y,i?4.96:5.425)
          assert(keys[0].p.z>6.545)
       }
    }
    if(name==='건춘문')assert.equal(named('건춘문 협문 용전돌').length,2)
 }
 const {yeongjegyo,stoneGuardians}=await read('render/yeongje')
 const bridge=known('영제교')
 const jade=render('영제교',g=>yeongjegyo(g,bridge,2))
 const dragons=jade.filter(k=>k.id==='영제교 좌룡')
 const drums=jade.filter(k=>k.id==='하엽동자')
 assert.equal(dragons.length,4)
 assert.equal(drums.length,30)
 for(const d of dragons){
    const u=d.p.x-bridge.center[0],v=d.p.z-bridge.center[1]
    assert.ok(u*d.x.x<0,'좌룡이 다리 안쪽을 향함')
    near(d.p.y,bridge.height+.091+.857)
    near(d.y.length(),.315)
    near(Math.abs(u),bridge.width/2-.338)
    near(Math.abs(v),bridge.depth/2-.2075)
    const row=drums.filter(p=>Math.abs(p.p.x-d.p.x)<.001)
    assert.equal(row.length,15)
    assert.equal(row.filter(p=>p.x.length()>.55).length,13)
 }
 const banks=render('호안',g=>stoneGuardians(g,2)).filter(k=>k.id.startsWith('천록 '))
 assert.equal(banks.length,4)
 report.bridge={dragons:dragons.length,balusters:drums.length,figures:[]}
 for(const {id,p,g,x,y,z} of banks){
    const u=p.x-bridge.center[0],v=p.z-bridge.center[1]
    assert.equal(id,'천록 '+(v<0?'북':'남')+(u<0?'서':'동'))
    near(p.y,.239)
    assert.ok(u*x.x<0&&v*z.z<0)
    g.computeBoundingBox()
    const box=g.boundingBox.clone()
    for(const v of [box.min,box.max])v.multiply(new Vector3(x.length(),y.length(),z.length())).setZ(v.z+.095)
    const {min,max}=box
    assert.ok(min.x>-.8&&min.x<-.73&&max.x>.6&&max.x<.79)
    assert.ok(min.y<-.14&&min.y>-.26&&max.y>.433&&max.y<.513)
    assert.ok(max.z>.617&&max.z<.757&&min.z>-.363)
    report.bridge.figures.push({id,min:min.toArray().map(round),max:max.toArray().map(round)})
 }
 const {guardianSeat}=await read('render/carvings/stone-bands')
 const seat=new Brush()
 guardianSeat(seat,true,2.206,0xd6c8b1)
 const west=seat.finish(material,'석좌')
 const east=repeatGroup(west)
 for(const [sign,group] of [[-1,west],[1,east]]){
    group.position.set(sign*14.75,0,82.72)
    group.rotation.y=-sign*Math.PI/2
    group.scale.x=-sign
    for(const d of [0,80,0]){
       carvingDistance(group,sign*14.75+d,82.72)
       for(const name of ['대좌 겹연꽃','대좌 꽃넝쿨']){
          const find=(g,n)=>g.getObjectByName('석좌 · '+n)
          const here=find(group,name)
          assert.equal(here.visible,!d)
          assert.equal(find(group,name+' 원경').visible,!!d)
          assert.equal(here.instanceMatrix,find(west,name).instanceMatrix)
          assert.equal(here.geometry,find(west,name).geometry)
       }
    }
 }
 const specs=[
   ['흥례문',.895,.99],['근정문',.895,.99],
   ['상월대',.885,1.045],['하월대',.9,1.17]
 ]
 for(const [name,w,l] of specs){
    const gate=name.endsWith('문')
    const flights=gate?stepsById.get(known(name).id):
       platforms.find(g=>g.kind==='terrace'&&Boolean(g.base)===(name==='상월대')).ramps
    const list=render(name,g=>flights.forEach(s=>stair(g,s,2)))
    const slabs=list.filter(k=>k.id.startsWith('봉황 답도'))
    assert.equal(slabs.length,1,name+' 답도')
    const slab=slabs[0]
    near(slab.x.length(),w);near(slab.y.length(),l);near(slab.z.length(),1)
    near(slab.y.dot(slab.z),0)
    assert.ok(slab.z.y>0&&slab.z.z>0&&slab.y.y>0&&slab.y.z<0)
    const beasts=list.filter(k=>k.id==='궁문 와상')
    if(gate){
       assert.equal(beasts.length,2,name+' 소맷돌')
       near(beasts[0].p.x+beasts[1].p.x,slab.p.x*2)
       for(const item of beasts){
          near(Math.abs(item.p.x-slab.p.x),1.63,.01)
          near(item.z.z,1)
       }
    }else{
       const leaves=list.filter(k=>k.id==='하엽동자')
       assert.equal(leaves.length,8)
       assert.equal(leaves.filter(k=>k.x.length()>.5).length,4)
       for(const m of leaves){
          near(m.x.dot(m.y),0);near(m.x.dot(m.z),0);near(m.y.dot(m.z),0)
          assert.ok(m.x.y>0&&m.x.z<0)
       }
       for(const id of ['근정전 와상','근정전 돌계단 용머리']){
          const figures=list.filter(k=>k.id===id)
          assert.equal(figures.length,2)
          for(const {x,y,z,p} of figures){
             near(z.z,z.length())
             if(id==='근정전 와상'){
                near(Math.abs(p.x-slab.p.x),1.32)
                near(p.y,flights[0].top-4/7*(flights[0].top-flights[0].bottom))
                near(x.length(),.332)
                near(p.z+z.length()/2-slab.p.z,name==='상월대'?.174:.168)
             }else{
                near(x.length(),.57);near(y.length(),.668);near(z.length(),1.107)
                near(Math.abs(p.x-slab.p.x),(flights[0].w-.435)*.5)
                near(p.y,flights[0].bottom+.073)
                near(p.z,flights[0].z+flights[0].length+.615)
             }
          }
       }
    }
    const bands=Array.from({length:4},(_,i)=>list.filter(k=>k.id==='넝쿨문 '+(i+1)).length)
    assert.deepEqual(bands,[2,2,2,3])
    report.stairs.push({name,width:round(slab.x.length()),length:round(slab.y.length()),bands})
 }
 const {Estate}=await read('navigation')
 const {cheekEdge}=await read('sections')
 const plot=new Estate()
 report.returns={}
 for(const flight of [...platforms.filter(q=>q.kind==='terrace').flatMap(q=>q.ramps.slice(1)),
    stepsById.get(known('사정전').id)[0]]){
    const {x,z,angle,length,n,top,bottom,kind}=flight
    const high=bottom>1
    const key=kind==='council'?'사정전 소맷돌':
       angle===Math.PI?'월대 북쪽 소맷돌':high&&z>-280?'상월대 계단 서수':'월대 태극 소맷돌'
    const all=render('돌계단',g=>stair(g,flight,2))
    const ends=all.filter(m=>m.id===key)
    assert.equal(ends.length,2,key)
    for(const m of ends){
       near(m.p.y,bottom+(top-bottom)*(kind==='council'?1:2)/n-.006)
       near(m.p.y+m.y.length(),top+.005)
       near(m.z.clone().normalize().dot(new Vector3(Math.sin(angle),0,Math.cos(angle))),1)
       if(key==='상월대 계단 서수'){near(m.x.length(),.3);near(m.z.length(),1.37)}
    }
    for(let k=0;k<n;k++){
       const a=cheekEdge(flight,k),b=cheekEdge(flight,k+1),d=(a+b)/2,h=top-k*(top-bottom)/n
       const X=x+Math.sin(angle)*d,Z=z+Math.cos(angle)*d
       near(plot.floorAt(X,Z),h)
       // The surface boxes are part of the merged stair mesh. The
       // thin lip protrudes along each edge of a non-ceremonial tread.
       const trim=all.find(m=>m.id==='cube'&&Math.abs(m.y.length()-.03)<.001&&
          Math.abs(m.p.y-h+.014)<.0001)
       assert.ok(trim,key+' 디딤면 '+k)
       near(Math.hypot(trim.p.x-x,trim.p.z-z),b)
    }
    report.returns[key]=(report.returns[key]??0)+ends.length
 }
 assert.equal(report.returns['상월대 계단 서수'],4)
 assert.equal(report.returns['월대 태극 소맷돌'],12)
 assert.equal(report.returns['월대 북쪽 소맷돌'],4)
 assert.equal(report.returns['사정전 소맷돌'],2)
 const counts=[21,11,19,21,11,19,25,25,23,23,15,11,11,15,11,11,21,21,19,19]
 const runs=rails.filter(r=>r.z<0)
 assert.equal(runs.length,20)
 const wall=render('월대 돌란대',g=>runs.forEach(r=>terraceRail(g,r,2)))
 const bands=wall.filter(m=>m.id==='하엽동자')
 assert.equal(bands.length,392)
 for(const [i,r] of runs.entries()){
    const {x,y,z,w,side}=r
    const here=bands.filter(m=>Math.abs(m.p.y-y)<.001&&
       Math.abs(side?m.p.x-x:m.p.z-z)<.005&&Math.abs(side?m.p.z-z:m.p.x-x)<w/2)
    assert.equal(here.length,counts[i]+2)
    assert.equal(here.filter(m=>m.x.length()>.59).length,counts[i])
 }
 report.rails={runs:counts,full:bands.filter(m=>m.x.length()>.59).length}
 const positions=[]
 const pins=Array.from({length:4},(_,i)=>render('월대'+i,g=>terraceFigures(g,2,i))).flat()
 assert.equal(pins.filter(k=>k.id==='월대 엄지기둥').length,36)
 const corners=pins.filter(m=>m.id.startsWith('모서리 '))
 const families=pins.filter(m=>m.id.startsWith('쌍법수 '))
 assert.equal(corners.length,8)
 assert.equal(families.length,16)
 report.corners=[]
 for(const q of platforms.filter(q=>q.kind==='terrace')){
    for(const sx of [-1,1])for(const sz of [-1,1]){
       const u=q.x+sx*(q.w*.5-.205),v=q.z+sz*(q.d*.5-.205)
       const here=m=>Math.hypot(m.p.x-u,m.p.z-v)<.001
       const upright=pins.find(m=>m.id==='월대 엄지기둥'&&here(m))
       const figure=corners.find(here)
       near(upright.p.y,q.y);near(upright.x.x,1);near(upright.z.z,1)
       near(figure.p.y,q.y+.911)
       near(figure.z.x*sx,figure.z.length())
       near(figure.x.z*sz,figure.x.length())
       const side=families.filter(m=>Math.hypot(m.p.x-u,m.p.z-v)<1.1)
       assert.equal(side.length,sz>0?4:0)
       if(sz>0){
          const extra=side.find(m=>m.id==='쌍법수 새끼'),seat=side.find(m=>m.id==='쌍법수 연화좌')
          assert.ok(extra&&seat)
          near(seat.z.x*sx,Math.SQRT1_2)
          near(seat.z.z,Math.SQRT1_2)
          near(extra.p.y,seat.p.y)
          const adults=side.filter(m=>m!==extra&&m!==seat)
          assert.notEqual(adults[0].id,adults[1].id)
          for(const m of adults){
             near(m.z.x*sx,m.z.z)
             near(m.p.y,q.y-.003)
             assert.ok(m.z.length()>.65&&m.z.length()<.73)
             assert.equal(m.y.length()>.32,!q.base)
          }
       }
       report.corners.push({x:round(u),z:round(v),animals:side.length?4:1})
    }
 }
 for(const [id,ramp,upper,lower] of [
    ['남쪽 아래',0,'말','해치'],['남쪽 위',0,'주작','범'],['북쪽',1,'현무','쥐'],
    ['서쪽',2,'백호','닭'],['남서쪽',3,'양','원숭이'],['동쪽',4,'청룡','토끼'],['남동쪽',5,'뱀','소']
 ]){
    for(const high of [false,true]){
       const name=high?upper:lower,base=id==='남쪽 아래'
       const stair=platforms.find(g=>g.kind==='terrace'&&Boolean(g.base)===high).ramps[ramp]
       const actors=pins.filter(a=>a.id==='월대 '+name)
       assert.equal(actors.length,2,name+' 석수 개수')
       const [a,b]=actors
       assert.equal(a.g,b.g,name+' 한 쌍의 공유')
       assert.ok(!positions.includes(a.g),name+' 고유 원형')
       positions.push(a.g)
       a.g.computeBoundingBox()
       const box=a.g.boundingBox
       near(box.min.y,0);near(box.max.y,1);near(box.min.x,-.5);near(box.max.x,.5)
       near(box.min.z,-.5);near(box.max.z,.5)
       const raised=(base?stair.bottom+.7:stair.top)+.911
       const dimensions=[]
       for(const {x,y,z,p} of actors){
          const goal=new Vector3(stair.x,raised,stair.z+(base?stair.length+.112:0))
          const out=new Vector3(Math.sin(stair.angle),0,Math.cos(stair.angle))
          if(!base)goal.addScaledVector(out,-.205)
          const inward=goal.sub(p),d=inward.length()
          near(d,(stair.w-(ramp?.309:.435))/2)
          near(p.y,raised)
          near(out.dot(x.clone().normalize()),1)
          near(inward.normalize().dot(z.clone().normalize()),1)
          near(y.y,y.length())
          const mm=[x.length(),y.length(),z.length()].map(v=>Math.round(v*1000))
          assert.ok(mm.every(m=>m>=270&&m<=430),name)
          dimensions.push(mm)
       }
       report.posts.push({name,stair:id,layer:high?2:1,dimensions})
    }
 }
 const {courtVessels,courtTablets}=await read('render/court')
 const {burners,waterPots,rankStones}=await read('sections')
 const tablets=render('품석',g=>courtTablets(g,2))
 const letters=tablets.filter(k=>k.id==='품계석 음각')
 const eyes=tablets.filter(k=>k.id==='조정 차일고리')
 const titles=['正一','從一','正二','從二','正三','從三','正四','正五','正六','正七','正八','正九']
 assert.equal(rankStones.length,24)
 assert.equal(letters.length,72)
 assert.equal(eyes.length,4)
 for(const [i,q] of rankStones.entries()){
    const here=m=>Math.abs(m.p.x-q.x)<.01&&Math.abs(m.p.z-q.z)<.11
    const find=id=>tablets.find(m=>here(m)&&m.id==='품계석 '+id)
    const base=find('지대석'),shaft=find('비신')
    near(base.x.x,q.width);near(base.y.y,q.sill);near(base.z.z,q.depth)
    near(shaft.x.x,q.sw);near(shaft.y.y,q.stone);near(shaft.z.z,q.sd)
    near(shaft.p.y,q.sill+.015)
    const title=letters.filter(here).sort((a,b)=>b.p.y-a.p.y).map(m=>{
       near(m.p.z,q.z+q.sd/2);near(m.z.z,1)
       const [u,v]=m.uv
       return '正從一二三四五六七八九品'[u*4+12-v*16]
    }).join('')
    assert.equal(title,titles[i%12]+'品')
    if(i%12)near(q.z-rankStones[i-1].z,2.76)
 }
 for(const {p} of eyes){
    assert(p.z>rankStones[2].z&&p.z<rankStones[3].z)
    assert(p.x<rankStones[0].x||p.x>rankStones[12].x)
 }
 report.rankStones={rows:2,titles,letters:letters.length,rings:eyes.length}
 const {build}=await read('render/architecture')
 report.porches={}
 for(const name of ['함홍각','원길헌','교태전']){
    const b=known(name),all=render(name,g=>build(g,b,2))
    const panels=all.filter(m=>m.id==='교태전 난간 살과 하엽')
    const front=panels.filter(m=>m.z.z>0),back=panels.filter(m=>m.z.z<0)
    const queen=name==='교태전'
    assert.equal(front.length,queen?0:38)
    assert.equal(back.length,queen?74:name==='원길헌'?41:40)
    for(const {p,x,z} of panels){
       if(z.z>0||queen)assert(Math.abs(p.x-b.center[0])-x.length()*.18>.584)
       assert(Math.abs(p.z-b.center[1])>b.depth/2+.414)
    }
    report.porches[name]=[front.length,back.length]
 }
 for(const {name,ramps} of platforms.filter(q=>q.kind==='bo-gye')){
    const all=render(name,g=>ramps.forEach(s=>stair(g,s,2)))
    const edges=all.filter(m=>m.id==='보계 소맷돌')
    assert.equal(edges.length,name==='강녕전 보계'?6:2)
    report.porches[name]=edges.length
 }
 const vessels=render('기물',g=>courtVessels(g,2))
 report.censers=[]
 for(const {x,y,z} of burners){
    const at=id=>vessels.filter(m=>m.id==='용향로 '+id&&Math.hypot(m.p.x-x,m.p.z-z)<1)
    const top=id=>{
       const [m]=at(id)
       m.g.computeBoundingBox()
       return m.g.boundingBox.max.y*m.y.y+m.p.y-y
    }
    assert.equal(at('용두').length,1)
    assert.equal(at('몸체와 투각 뚜껑').length,1)
    assert.equal(at('수면문 다리').length,3)
    assert.equal(at('봉황 손잡이').length,2)
    assert.equal(at('복련과 수파문').length,30)
    near(top('용두'),1.709)
    const plinth=top('받침돌'),height=top('봉황 손잡이')-plinth
    near(plinth,.382);near(height,1.135,.001)
    const vertices=at('몸체와 투각 뚜껑')[0].g.attributes.position
    const rim=[]
    for(let i=0;i<vertices.count;i++){
       const h=vertices.getY(i)
       if(h>1.311&&h<1.337)rim.push(Math.hypot(vertices.getX(i),vertices.getZ(i)))
    }
    near(Math.max(...rim)*2,.708);near(Math.min(...rim)*2,.49)
    report.censers.push({x:round(x),z:round(z),plinth:round(plinth),height:round(height)})
 }
 assert.equal(waterPots.length,2)
 for(const {x,y,z} of waterPots){
    const here=id=>vessels.filter(m=>m.id==='드므 '+id&&Math.hypot(m.p.x-x,m.p.z-z)<1)
    const [pot]=here('몸체')
    near(pot.p.y,y)
    pot.g.computeBoundingBox()
    near(pot.g.boundingBox.max.y,.741)
    assert.equal(here('만자문').length,4)
    assert.equal(here('원문').length,4)
    assert.equal(here('굄돌').length,3)
    const stair=platforms.find(a=>a.kind==='terrace'&&a.base).ramps[x<0?3:5]
    near(Math.abs(x-stair.x),.793)
    near(stair.z-stair.w/2-z,.628)
    near(plot.floorAt(x,z),y)
 }
 const {gardenPanels}=await read('render/carvings/amisan')
 const {Tex}=await read('render/palette')
 report.amisan=[]
 for(let i=0;i<4;i++){
   const b=known(i?'아미산굴뚝-'+(i+1):'아미산굴뚝')
   const all=render(b.id,g=>build(g,b,2))
   const items=n=>all.filter(x=>x.id===n)
   const scroll=items('아미산 당초문'),figures=items('아미산 벽사상'),main=items('아미산 중앙 부조')
   assert.equal(figures.length,12);assert.equal(main.length,6);assert.equal(scroll.length,6)
   assert.equal(items('연가').length,4)
   const four=items('아미산 처마 4')
   assert.equal(four.length,i===2?1:0)
   assert.equal(items('아미산 처마 5').length,6-four.length)
   const row=[]
   near(plot.floorAt(...b.center),2.745)
   for(let j=0;j<6;j++){
      const a=-j*Math.PI/3
      const dir=new Vector3(Math.sin(a),0,Math.cos(a))
      const align=m=>m.z.clone().normalize().dot(dir)>.999
      const tile=[...scroll,...main,...figures].filter(align).sort((a,b)=>b.p.y-a.p.y)
      assert.equal(tile.length,4)
      const code=tile.map(({uv,texture})=>2*(texture-Tex.GardenTile+uv[0]))
      assert.deepEqual(code,[8,...gardenPanels[i][j].slice(0,3)])
      row.push(code)
      for(const [k,{x,y,p,uv}] of tile.entries()){
         near(x.length(),gardenPanels[i][j][3+2*k]*.001)
         near(y.length(),gardenPanels[i][j][4+2*k]*.001)
         near(uv[1],k===2?176/512:0)
         near(Math.hypot(p.x-b.center[0],p.z-b.center[1]),b.width*Math.sqrt(3)/4+.009)
      }
   }
   report.amisan.push(row)
 }
 const {gardenStones}=await read('sections')
 const {gardenStone}=await read('render/carvings/garden-stone')
 assert.equal(gardenStones.length,9)
 const elements=render('아미산 석물',g=>{for(const q of gardenStones)gardenStone(g,q,true)})
 const namedStones=name=>elements.filter(m=>m.id===name)
 assert.equal(namedStones('연화형 수조 두꺼비').length,8)
 assert.equal(namedStones('석함 음각').length,2)
 assert.deepEqual(namedStones('석함 음각').map(m=>m.uv[0]),[0,.5])
 assert.equal(namedStones('앙부일구대 연화주').length,1)
 assert.equal(namedStones('앙부일구대 방형').length,1)
 report.garden=[]
 for(const [i,q] of gardenStones.entries()){
    const {x,y,z,h}=q
    near(y,[.824,.824,.824,1.791,1.791,1.791,1.791,1.791,2.745][i])
    near(plot.floorAt(x,z),y)
    const under=elements.filter(m=>Math.hypot(m.p.x-x,m.p.z-z)<.635)
    assert.ok(under.length,q.name)
    let top=y
    for(const m of under){
       m.g.computeBoundingBox()
       const bb=m.g.boundingBox.clone().applyMatrix4(m.mat)
       top=Math.max(top,bb.max.y)
    }
    near(top-y,h,.006)
    report.garden.push({name:q.name,x:round(x),z:round(z),y,h:round(top-y)})
 }
 const {buildings}=await read('plan')
 const gardenWalls=buildings.filter(b=>b.form?.startsWith('amisan'))
 assert.deepEqual([...new Set(gardenWalls.map(b=>b.form.slice(-1)))].sort(),['A','B','C','D','E'])
 report.amisanWalls=[]
 for(const b of gardenWalls){
    const all=render(b.id,g=>build(g,b,2)),key=b.form.slice(-1)
    const tiles=all.filter(p=>p.id==='꽃담 문양전')
    const patterned=key>'B'&&b.width>1.7
    assert.equal(tiles.length>0,patterned)
    if(patterned){
       for(const tx of [Tex.WallTile,Tex.WallSeal])assert.ok(tiles.some(t=>t.texture===tx))
       for(const t of tiles)assert.ok(t.p.y+t.y.length()*.5<b.height-.21)
    }
    report.amisanWalls.push({id:b.id,key,height:b.height,tiles:tiles.length})
 }
 // 108-114, 132-140. Both the direction across the bridge and
 // the east/west subject change. Check the world matrices.
 const {lakeBridges,banquetIsland,islandRails,jetty}=await read('sections')
 const {lakeside}=await read('render/lakeside')
 const shore=render('경회루 섬',g=>lakeside(g,2))
 const rows=lakeBridges.map(b=>render(b.id,g=>build(g,b,2)))
 report.lake=[]
 for(const [i,props] of [
   ['경회루 용',.447],['경회루 기린',.431],['경회루 리',.394],['경회루 추우',.411],['북석교 코끼리',.424],
   ['경회루 북교 해치',.45],['경회루 동귀',.421],['경회루 서귀',.409],['경회루 포구',.36]
 ].entries()){
    const [id,h]=props,q=2-(i>>1),b=lakeBridges[q],all=b?rows[q]:shore
    const figures=all.filter(m=>m.id===id).sort((a,b)=>a.p.z-b.p.z)
    assert.equal(figures.length,2,id)
    for(const [j,{p,x,y,z}] of figures.entries()){
       const side=j*2-1
       const post=all.find(m=>m.id===(i===8?'선착장 법수':'경회루 연화 법수')&&Math.abs(m.p.x-p.x)<.01&&Math.abs(m.p.z-p.z)<.01)
       assert.ok(post,id);near(p.y-post.p.y,i===8?1.018:1.044)
       near(y.y,h);near(post.p.y,.31)
       if(b){
          near(p.x,b.center[0]+(1-2*(i%2))*(b.width/2-.192))
          near(p.z,b.center[1]+side*(b.depth/2-.19))
          assert.ok(z.z*side<0&&x.x>0)
          if(i%2)near(p.x,banquetIsland.r-.18,.011)
       }else if(i===8){
          near(p.x,banquetIsland.l+.18);near(p.z,jetty.z+side*jetty.d*.5)
          assert.ok(z.x<0&&x.z*side<0)
       }else{
          near(p.x,i===6?banquetIsland.r-.18:banquetIsland.l+.18)
          near(p.z,banquetIsland.z+side*(banquetIsland.d*.5-.18))
          assert.ok(z.z*side>0&&x.x*(i===6?-1:1)>0)
       }
    }
    report.lake.push({id,h,plan:132+i,locations:figures.map(m=>m.p.toArray().map(round))})
 }
 for(const row of rows)assert.equal(row.filter(k=>k.id==='하엽동자').length,22)
 const leaves=shore.filter(k=>k.id==='하엽동자')
 assert.equal(leaves.length,islandRails.length*2+39*2+23*2+5+15+17+1)
 const {northBeds,inlets,pondStones,lakeLevel}=await read('sections')
 const {lakeWater}=await read('render/carvings/lake-water')
 const {banquetShore,geumcheon}=await read('render/site')
 assert.ok(banquetShore&&banquetShore!==geumcheon)
 const intake=render('경회지',g=>lakeWater(g,northBeds,pondStones,inlets,true))
 report.pond=[]
 for(const [i,id] of ['경회지 북안 용두와 발','경회지 동안 용두'].entries()){
    const a=inlets[i],found=intake.filter(m=>m.id===id)
    assert.equal(found.length,1,id)
    const {x,y,z,p}=found[0]
    near(x.length(),a.w);near(y.y,a.h);near(z.length(),a.d)
    near(z.z,i?0:.826);near(z.x,i?-.323:0)
    near(p.y,a.y)
    if(!i){
       near(x.x,.758);near(y.y,.968);near(p.y-lakeLevel,.064)
    }
    report.pond.push({id,at:p.toArray().map(round),height:round(y.y)})
 }
 assert.equal(intake.filter(m=>m.id==='쌍두 수조 귀면').length,2)
 for(const q of pondStones.filter((q,i)=>i!==5)){
    const here=intake.filter(m=>m.id!=='cube'&&Math.hypot(m.p.x-q.x,m.p.z-q.z)<.01)
    assert.equal(here.length,1,q.name)
    near(here[0].p.y,q.y)
    report.pond.push({id:here[0].id,at:here[0].p.toArray().map(round)})
 }
 near(plot.floorAt(pondStones[6].x,pondStones[6].z),.18)
 assert.ok(.18-.167*(jetty.steps-1)<lakeLevel)
 const pavilion=known('경회루')
 const banquet=render('경회루 난간',g=>build(g,pavilion,2))
 const col=id=>banquet.filter(m=>m.id==='경회루 '+id)
 assert.equal(col('원주').length,24)
 assert.equal(col('방주').length,24)
 assert.equal(col('계자 초각').length,2*(52+44+7+5))
 assert.equal(col('궁판 풍혈').length,2*(52*2+44*2-7-5))
 assert.equal(col('누상계단 투각').length,2*(17*2+3))
 for(const p of [...col('방주'),...col('원주')]){
    near(p.p.y,.47)
    near(p.y.y*4.805,pavilion.survey.stoneShaft)
    const u=Math.abs(p.p.x-pavilion.center[0]),v=Math.abs(p.p.z-pavilion.center[1])
    assert.equal(p.id==='경회루 방주',u>17.18||v>14.24)
 }
 report.banquet={stone:col('원주').length+col('방주').length,brackets:col('계자 초각').length,openings:col('궁판 풍혈').length}
 const hyang=known('향원정'),chwi=known('취향교')
 const pavilionMesh=render('향원정',g=>build(g,hyang,2))
 const wood=id=>pavilionMesh.filter(m=>m.id==='향원정 '+id)
 const lowerRing=hyang.survey.lowerFloor,upperRing=hyang.survey.upperBase
 const pa=wood('궁판 꽃과 잎')
 const upperPetals=pa.filter(m=>m.p.y>upperRing)
 const lowerPetals=pa.filter(m=>m.p.y<lowerRing+.3)
 assert.equal(upperPetals.length,120)
 assert.equal(lowerPetals.length,56)
 assert.equal(pa.length,180)
 assert.equal(wood('계자 넝쿨').length,60)
 assert.equal(wood('모서리 난간기둥').length,6)
 assert.equal(wood('낙양 물결').length,6)
 assert.equal(wood('완자살').length,48)
 assert.equal(wood('창호 연화 머름').length,54)
 for(const height of [lowerRing,upperRing]){
    const ext=wood('창호 연화 머름').filter(m=>Math.abs(m.p.y-height-.047)<.002)
    assert.equal(ext.length,height===upperRing?2:4)
    for(const m of ext){
       near(Math.abs(m.p.x-hyang.center[0]),.3184,.001)
       if(height===upperRing)assert.ok(m.p.z>hyang.center[1])
    }
 }
 const pr=stepsById.get(hyang.id)
 assert.equal(pr.length,4)
 assert.ok(pr.every(m=>m.n===2))
 for(const s of [-1,1])near(plot.floorAt(hyang.center[0],hyang.center[1]+s*3.315),lowerRing)
 const ends=render('취향교',g=>build(g,chwi,2)).filter(k=>k.id==='취향교 흰 엄지기둥')
 assert.equal(ends.length,4)
 for(const m of ends){
    assert.ok(m.p.z<hyang.center[1])
    near(Math.abs(m.p.z-chwi.center[1]),12.35)
    near(Math.abs(m.p.x-chwi.center[0]),chwi.width*.5-.061)
 }
 report.pavilion={upperPetals:upperPetals.length,lowerPetals:lowerPetals.length,stairs:pa.length-176,panels:wood('창호 연화 머름').length}
 const {spring}=await read('render/carvings/spring')
 const head=render('열상진원',g=>spring(g,0,0,true)).filter(q=>q.id==='열상진원 예서')
 assert.equal(head.length,1)
 near(head[0].x.length(),1.262)
 near(head[0].y.length(),.254)
 near(head[0].p.z,-.375)
 assert.ok(head[0].z.z>0)
 assert.deepEqual(head[0].uv,[0,0])
 report.spring={name:'洌上眞源',width:round(head[0].x.length())}
 const {libraryStair,librarySlab}=await read('sections')
 const jib=render('집옥재',g=>build(g,known('집옥재'),2))
 const curbs=['반점 해태','안쪽 소맷돌 머리','비늘 법수석'].map(k=>jib.filter(m=>m.id==='집옥재 '+k))
 for(const [i,list] of curbs.entries()){
    assert.equal(list.length,2)
    const [w,h,d]=[[.548,1.458,2.243],[.515,.574,.727],[.703,.579,.593]][i]
    for(const m of list){
       near(m.x.length(),w);near(m.y.length(),h);near(m.z.length(),d)
       near(Math.abs(m.p.x-libraryStair.x),i===1?1.576:4.569)
       assert.ok(m.z.z>0)
       if(i===2)assert.ok(m.x.x*(m.p.x-libraryStair.x)>0)
    }
 }
 {
    const dragons=jib.filter(m=>m.id==='집옥재 쌍룡 답도')
    assert.equal(dragons.length,1)
    const slab=dragons[0],low=librarySlab.crest-2*librarySlab.h
    assert.ok(pairs.has(slab.id))
    near(slab.p.x,libraryStair.x)
    near(slab.p.y,low)
    near(slab.p.z,libraryStair.z+librarySlab.end)
    near(slab.x.x,.557)
    near(slab.y.length(),.72)
    near(slab.y.y,2*libraryStair.top/libraryStair.n)
    near(slab.y.z,librarySlab.start-librarySlab.end)
    near(slab.z.length(),1)
    near(slab.x.clone().cross(slab.y).normalize().dot(slab.z),1)
    for(const name of [slab.id,slab.id+' 원경']){
       const {ink,uv,position}=meshes.get(name).attributes
       for(let i=0;i<position.count;i++){
          assert.equal(ink.array[4*i+3],Tex.DapdoDragon)
          near(uv.getX(i),position.getX(i)+.5)
          near(uv.getY(i),position.getY(i))
       }
    }
    assert.deepEqual(slab.uv,[1,1])
    const bands=jib.filter(m=>m.id==='집옥재 석단 부조')
    const bottom=bands.filter(m=>m.uv[1]===0)
    assert.equal(bottom.length,1)
    near(bottom[0].p.z,slab.p.z)
    near(bottom[0].p.y,low-.21)
    near(bottom[0].x.x,.557)
    near(bottom[0].y.y,.21)
    const lotus=[0,0]
    for(const m of bands){
       assert.equal(m.g.attributes.ink.array[3],Tex.LibraryBand)
       const strip=Math.round(m.uv[1]*3)
       if(!strip)continue
       near(m.uv[1],strip/3)
       near(m.y.y,strip===1?.17:.20)
       near(m.y.dot(m.z),0)
       assert.ok(strip===1?m.z.y>0:m.z.y<0)
       lotus[strip-1]++
    }
    assert.deepEqual(lotus,[44,36])
    near(plot.floorAt(libraryStair.x,libraryStair.z+(librarySlab.start+librarySlab.end)/2),librarySlab.crest-librarySlab.h)
    report.library={cheeks:curbs.map(q=>q.length),plateWidth:round(slab.x.length()),twinDragons:dragons.length,
       plateLength:round(slab.y.length()),riser:round(bottom[0].y.length()),invertedPetals:lotus[0]*3,uprightPetals:lotus[1]*3}
 }
 const birdPanels=jib.filter(q=>/^집옥재 [동서]벽 /.test(q.id))
 assert.equal(birdPanels.length,2)
 for(const q of birdPanels){
    assert.ok(q.z.x*(known('집옥재').center[0]-q.p.x)>0)
    near(q.p.y,4.734)
 }
 assert.equal(jib.filter(q=>q.id==='집옥재 뒤 원창').length,1)
 assert.equal(jib.filter(q=>q.id==='집옥재 뒤 홍예창').length,4)
 assert.equal(jib.filter(q=>q.id==='집옥재 사각 빗살').length,34)
 assert.equal(jib.filter(q=>q.id==='집옥재 궁판 연꽃').length,71)
 assert.equal(jib.filter(q=>q.id==='집옥재 머름청판').length,16)
 const oct=render('팔우정',g=>build(g,known('팔우정'),2))
 assert.equal(oct.filter(q=>q.id==='팔우정 하부 초각').length,16)
 assert.equal(oct.filter(q=>q.id==='경회루 계자 초각').length,56)
 assert.equal(oct.filter(q=>q.id==='팔우정 부채 풍혈').length,168)
 assert.equal(oct.filter(q=>q.id==='팔우정 쌍희자 창').length,32)
 assert.equal(oct.filter(q=>q.id==='팔우정 하엽').length,56)
 report.library.wood={birds:birdPanels.length,arches:4,round:1,sashes:34}
 const qhouse=render('자경전',g=>build(g,known('자경전'),2))
 assert.equal(qhouse.filter(q=>q.id.startsWith('자경전 해치')).length,0)
 const {towerStair}=await read('sections')
 report.jagyeong={figures:0,station:'서십자각 북측 석주'}
 report.towers=[]
 for(const name of ['동십자각','서십자각']){
   const b=known(name),east=name==='동십자각'
   const {side,ramp}=towerStair(b)
   const all=render(name,g=>build(g,b,2))
   const pieces=label=>all.filter(q=>q.id===label)
   const keep=pieces(east?'동십자각 계단 석수':'자경전 해치')
   const cap=pieces(east?'동십자각 석주':'자경전 해치 갑석')
   assert.equal(keep.length,1)
   assert.equal(cap.length,1)
   const pos=keep[0].p,face=keep[0].z
   near(pos.y+keep[0].y.length(),east?1.563:1.8)
   near(face.length(),east?.554:.751)
   near(pos.z,cap[0].p.z)
   near(pos.x,cap[0].p.x)
   const dx=pos.x-ramp.x,dz=pos.z-ramp.z,co=Math.cos(ramp.angle),si=Math.sin(ramp.angle)
   near(dx*co-dz*si,side*(ramp.w/2-.154))
   near(dx*si+dz*co,ramp.length-.267)
   near((face.z*co+face.x*si)/face.length(),1)
   assert.equal(pieces('십자각 소문').length,1)
   assert.equal(pieces('십자각 곱은 누조').length,4)
   assert.equal(pieces('광화문 용두 누조').length,4)
   const holes=pieces('십자각 여장 십자공')
   const front=holes.filter(q=>q.z.z>.96)
   if(east)assert.equal(front.length,34)
   report.towers.push({name,x:pos.x,z:pos.z,h:round(pos.y+keep[0].y.length()),holes:holes.length,spouts:8})
 }
 const mural=render('십장생굴뚝',g=>build(g,known('십장생굴뚝'),2))
 const flues=mural.filter(q=>q.id==='연가'),fields=mural.filter(q=>q.id==='자경전 십장생')
 const clay=mural.filter(q=>q.id==='아미산 벽사상')
 assert.equal(flues.length,10)
 assert.equal(clay.length,5)
 assert.equal(fields.length,3)
 const beasts=clay.filter(q=>q.texture===Tex.GardenTile3)
 assert.equal(beasts.length,2)
 for(const b of beasts)assert.ok((b.p.x-fields[1].p.x)*b.x.x<0)
 for(const v of flues)near(v.p.y+.355,3.212)
 for(const [i,q] of fields.entries()){
    assert.equal(q.texture,Tex.Life1+i)
    near(q.x.x,1.008)
    near(q.y.y,.851)
    near(q.p.x,fields[0].p.x+i*1.008)
 }
 report.jagyeong.chimney={flues:flues.length,w:3.024,h:.851,plaques:clay.length}
 const gardenWest=known('자경전꽃담')
 near(gardenWest.orientation,270)
 const paintings=render(gardenWest.id,g=>build(g,gardenWest,2))
 const flowers=paintings.filter(p=>p.id==='자경전 꽃나무')
 assert.equal(flowers.length,9)
 for(const [j,q] of flowers.entries()){
    assert.equal(q.texture,Tex.FlowerTree+(j>>2))
    near(q.uv[0],(j%2)*.5)
    near(q.uv[1],(1-((j>>1)%2))*.5)
    if(j)assert.ok(q.p.z>flowers[j-1].p.z)
    assert.ok(Math.abs(q.p.z-known('유하문').center[1])>2.13)
    near(q.y.length(),j<4?.701:.681)
    near(q.z.x,-1)
 }
 const inner=paintings.filter(p=>p.id==='자경전 문자전'&&p.z.x>0)
 assert.equal(inner.length,4)
 const northWall=buildings.find(b=>b.form==='flowerChimney')
 const stamps=render(northWall.id,g=>build(g,northWall,2)).filter(p=>p.id==='자경전 문자전')
 assert.equal(stamps.length,4)
 near(known('십장생굴뚝').center[0]-1.893-northWall.center[0]+northWall.width/2,2.976,.008)
 assert.ok(stamps.every(p=>p.p.x>known('십장생굴뚝').center[0]+1.893))
 report.jagyeong.wall={pictures:flowers.length,inner:inner.length,byChimney:stamps.length}
 const {windStand}=await read('sections')
 const {windStone}=await read('render/carvings/wind')
 const wind=render('풍기대',g=>windStone(g,windStand.x,windStand.z,true))
 assert.equal(wind.filter(q=>q.id==='풍기대 기둥 구름').length,79)
 assert.equal(plot.blockedBy(windStand.x,windStand.z),'풍기대')
 near(windStand.h,2.243)
 const dial=known('일영대')
 const dialSet=render(dial.id,g=>build(g,dial,2))
 assert.equal(dialSet.filter(q=>q.id==='앙부일구 운룡각').length,4)
 const instrument=dialSet.find(q=>q.id==='일영대 앙부일구')
 near(instrument.p.y+.121,dial.height)
 near(instrument.z.z,1)
 const nSteps=stepsById.get(dial.id)[0]
 for(let j=0;j<3;j++)near(plot.floorAt(nSteps.x,nSteps.z-(j+.5)*nSteps.length/3),.199*(3-j))
 near(plot.floorAt(dial.center[0]+.84,dial.center[1]),.796)
 report.instruments={wind:windStand.h,sundial:dial.height,steps:nSteps.n}
 const rangeParts=[]
 for(const [i,id] of ['이견문','함홍문','자시문'].entries()){
    const b=known(id),parts=render(id,g=>build(g,b,2))
    near(b.center[0],-62.415,.002)
    near(b.center[1],known(['북석교','중석교','남석교'][i]).center[1])
    assert.equal(parts.filter(m=>m.id==='일각문 네모 판문').length,2)
    assert.equal(parts.filter(m=>m.id==='경회루 이익공').length,4)
    const sign=parts.find(m=>m.id==='부속 현판 글씨')
    assert.ok(sign&&sign.z.x>.999)
    rangeParts.push([id,...b.center])
 }
 report.lakeGates=rangeParts
 const tileCount={}
 for(const name of ['영추문','신무문','연휘문','선장문','함형문','원지문','건순문']){
    const b=known(name),parts=render(name,g=>build(g,b,2))
    const marks=parts.filter(o=>o.texture===Tex.MoonTile)
    tileCount[name]=marks.length
    if(name==='영추문'){
       assert.equal(marks.length,4)
       assert.equal(marks.filter(m=>m.z.z<0&&m.x.x<0).length,1)
       assert.equal(marks.filter(m=>m.z.z>0&&m.x.x>0).length,2)
       assert.equal(parts.filter(o=>o.id==='영추문 월문 꺾인 띠').length,1)
    }else if(name==='신무문'){
       assert.equal(marks.length,2)
       assert.equal(parts.filter(o=>o.id==='협문 소맷돌 소용돌이').length,2)
       for(const m of marks){near(m.x.length(),.215);near(m.y.length(),.12)}
    }else{
       const leaves=parts.filter(o=>o.id===(name==='원지문'?'일각문 네모 판문':'일각문 아치 판문'))
       assert.equal(leaves.length,2,name)
       near(plot.floorAt(...b.center),name==='연휘문'?.32:b.platform)
       if(name==='연휘문'){
          assert.equal(marks.length,6)
          assert.equal(marks.filter(o=>o.uv[0]===.5).length,2)
          assert.equal(marks.filter(o=>o.z.x>0).length,3)
          for(const m of marks.filter(o=>!o.uv[0]))assert.ok((m.p.z-b.center[1])*m.x.z<0)
       }
    }
 }
 for(const [i,name] of ['계무문','광무문'].entries()){
    const b=known(name),parts=render(name,g=>build(g,b,2))
    const marks=parts.filter(o=>o.id==='품계석 음각')
    tileCount[name]=marks.length
    assert.equal(parts.filter(o=>o.id==='북궁장 홍예').length,1)
    assert.equal(parts.filter(o=>o.id==='북궁장 판문 장석').length,4)
    assert.deepEqual(marks.map(o=>o.uv),[[.5+i*.25,0],[.25,0],[0,0]])
    assert.ok(marks.every(o=>o.z.z<-.97))
    assert.ok(marks[0].p.x<marks[2].p.x)
 }
 report.smallDoors=tileCount
 const {bridge:span}=await read('sections')
 const spans=buildings.filter(b=>b.structure==='bridge'&&b.form==='stone'&&b.area!=='경회루'&&b.id!=='영제교')
 assert.equal(spans.length,15)
 const decks={}
 for(const b of spans){
    const k=span(b),parts=render(b.id,g=>build(g,b,2))
    const posts=parts.filter(q=>q.id==='어구 돌다리 모접은 난간주')
    assert.equal(posts.length>0,k.rails)
    for(const o of posts)near(o.p.y,b.height)
    const key=b.id.split('-')[1]
    if(key==='영추문교')assert.deepEqual([k.runs,k.slabs,posts.length],[3,11,12])
    if(key==='빈청교')assert.deepEqual([k.runs,k.slabs,posts.length],[0,6,0])
    near(plot.floorAt(...b.center),b.height)
    decks[key]=[k.runs,k.slabs,posts.length]
 }
 report.crossings=decks
 const roofFigures={}
 for(const [id,n,rows] of [['광화문',7,8],['흥례문',7,8],['근정문',7,8],['근정전',7,8],
       ['경회루',11,4],['사정전',7,4],['교태전',7,4],['강녕전',7,4],['태원전',5,4],['흥복전',5,4],['협길당',5,4],['동십자각',7,4]]){
    const b=known(id),items=render(id,g=>build(g,b,2))
    const dolls=items.filter(q=>q.id.startsWith('잡상 ')&&q.id!=='잡상 받침기와')
    const seats=items.filter(q=>q.id==='잡상 받침기와')
    assert.equal(dolls.length,n*rows,id)
    assert.equal(dolls.length,seats.length,id)
    assert.equal(dolls.filter(q=>q.id==='잡상 1 대당사부').length,rows)
    for(const o of dolls){
       const x=o.p.x-b.center[0],z=o.p.z-b.center[1]
       assert.ok(x*o.z.x+z*o.z.z>0,id+' '+o.id+' 바깥 방향')
       const plate=seats.filter(q=>Math.abs(o.p.x-q.p.x)<.005&&Math.abs(o.p.z-q.p.z)<.005&&Math.abs(o.p.y-q.p.y)<.006)
       assert.equal(plate.length,1)
       near(o.p.y-plate[0].p.y,.004)
       if(id==='근정전'){
          const [w,h,d]=[[250,362,227],[115,317,294],[80,320,279],[111,324,234],
                       [70,279,244],[80,323,327],[90,323,238]][Number(o.id[3])-1]
          near(o.x.length(),w/1000);near(o.y.length(),h/1000);near(o.z.length(),d/1000)
       }
    }
    const types=new Set(dolls.map(q=>q.id)).size
    if(id==='사정전')assert.equal(types,11)
    if(id==='경회루')assert.equal(types,7)
    const heads=items.filter(q=>/^용두 (긴|나선)/.test(q.id))
    const ends=items.filter(q=>q.id.startsWith('취두 '))
    const caps=items.filter(q=>/^토수 (여의|치켜)/.test(q.id))
    assert.equal(heads.length,id==='근정전'?12:id==='동십자각'?4:8,id)
    assert.equal(ends.length,['교태전','강녕전','동십자각'].includes(id)?0:2,id)
    assert.equal(caps.length,rows,id)
    assert.equal(items.filter(q=>q.id==='토수 뒤 감잡이').length,rows)
    for(const o of [...heads,...caps,...ends]){
       const v=(o.p.x-b.center[0])*o.z.x+(o.p.z-b.center[1])*o.z.z
       assert.ok(ends.includes(o)?v<0:v>0,id+' '+o.id+' 입 방향')
       if(id==='근정전'||id==='경회루'){
          const r=ends.includes(o)?[.5,1.716,1.121]:caps.includes(o)?[.233,.328,.404]:
             o.z.length()>.6?[.265,.45,.785]:[.189,.321,.56]
          near(o.x.length(),r[0],.001);near(o.y.length(),r[1],.001);near(o.z.length(),r[2],.001)
       }
    }
    roofFigures[id]={rows,perCorner:n,total:dolls.length,types,heads:heads.length,caps:caps.length,ends:ends.length}
 }
 for(const id of ['천추전','만춘전','비현각','집옥재','향원정','팔우정','동십자각','서십자각','육우정']){
    const b=known(id),items=render(id,g=>build(g,b,2))
    if(['천추전','만춘전','비현각'].includes(id)){
       assert.equal(items.filter(q=>q.id.startsWith('용두 ')).length,6)
       assert.ok(!items.some(q=>q.id.startsWith('취두 ')||q.id.startsWith('잡상 ')))
    }else if(id==='집옥재'){
       const pair=items.filter(q=>q.id==='집옥재 용마루 녹청룡')
       assert.equal(pair.length,2)
       assert.ok(pair.every(q=>q.z.x*(q.p.x-b.center[0])<0))
    }else{
       const pots=items.filter(q=>q.id.startsWith('절병통 '))
       assert.equal(pots.length,1)
       const {p,mat,g}=pots[0]
       near(p.x,b.center[0]);near(p.z,b.center[1])
       g.computeBoundingBox()
       const bounds=g.boundingBox.clone().applyMatrix4(mat)
       if(id!=='육우정')near(bounds.max.y,b.height)
       if(id==='향원정')near(p.y,b.height-2.437)
    }
 }
 const courses={}
 const tileSamples=[]
 for(const [name,runs,uv] of [['광화문',8,[.5,.5]],['흥례문',8,[0,.5]],['근정문',8,[0,.5]],['근정전',8,[0,.5]],
       ['경회루',4,[0,.5]],['교태전',4,[0,.5]],['향원정',6,[0,0]],['만세문',2,[.5,0]],
       ['만춘전',4,[.5,.5]],['팔우정',8,[0,.5]],['집옥재',2,[0,.5]],['자경전꽃담',2,[0,0]]]){
    const b=known(name),items=render(name,g=>build(g,b,2))
    const rings=items.filter(q=>q.id==='수막새 드림새'),lower=items.filter(q=>q.id==='암막새 드림새')
    assert.ok(rings.length>12,name)
    assert.equal(rings.length-lower.length,runs,name+' 막새 한 줄당 맨 끝의 수키와 한 장')
    for(const item of rings){
       assert.deepEqual(item.uv,uv)
       const d=item.y.length()
       assert.ok(d>.228&&d<.38)
       if(name==='근정전')near(d,.355)
       if(name==='향원정')near(d,.252,.001)
    }
    for(const item of lower)assert.deepEqual(item.uv,[0,uv[0]===0&&uv[1]===0?0:.5])
    if(name==='향원정')assert.equal(items.filter(q=>q.id==='향원정 망와').length,6)
    if(name==='자경전꽃담')tileSamples.push([name,[...rings,...lower]])
    courses[name]=[rings.length,lower.length]
 }
 const backyard=known('건청궁-담장-009')
 const plain=render(backyard.id,g=>build(g,backyard,2)).filter(q=>q.id==='담장 수키와 마구리')
 assert.equal(plain.length,92)
 near(backyard.depth,.52)
 tileSamples.push([backyard.id,plain])
 // A grid alone could still carry a blank or misnumbered texture.
 // Sample the actual baked height and slope, including the central pearl.
 const browser=await launch()
 try{
    const page=await browser.newPage()
    report.tileNormals=await tileNormals(page,read,tileSamples)
    const dev=await server()
    try{
       await page.goto(dev.url+'fonts/OFL.html')
       await page.addStyleTag({url:dev.url+'src/inscriptions.css'})
       const stats=await page.evaluate(async({dragon,band})=>{
          // Two other reliefs include inscriptions. Match the renderer's
          // font barrier before hashing the complete array of 28 pages.
          const faces=await document.fonts.load('30px Bukgwol','光化門경복궁')
          if(!faces.length||faces.some(f=>f.status!=='loaded'))throw Error('부조 글꼴 준비 실패')
          const {reliefs}=await import('/src/render/carvings/relief.ts')
          const texture=reliefs(),{data,width,height,depth}=texture.image
          function sample(layer,l,t,r,b){
             let low=255,high=0,sloped=0,points=0
             for(let y=Math.floor(t*height);y<b*height;y++)for(let x=Math.floor(l*width);x<r*width;x++){
                const i=4*((layer*height+y)*width+x)
                low=Math.min(low,data[i+3]);high=Math.max(high,data[i+3])
                if(Math.hypot(data[i]-128,data[i+1]-128)>20)sloped++
                points++
             }
             return {low,high,sloped,points}
          }
          const upperHead=sample(dragon,.24,.28,.43,.45)
          const lowerHead=sample(dragon,.57,.55,.76,.72)
          const pearl=sample(dragon,.44,.45,.56,.55)
          const bands=[0,1,2].map(i=>sample(band,.1,(i+.09)/3,.9,(i+.9)/3))
          const hash=await crypto.subtle.digest('SHA-256',data)
          const atlasSha256=Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('')
          texture.dispose()
          return {width,height,depth,font:faces[0].family,atlasSha256,upperHead,lowerHead,pearl,bands}
       },{dragon:Tex.DapdoDragon-Tex.Dapdo,band:Tex.LibraryBand-Tex.Dapdo})
       assert.equal(stats.font,'Bukgwol')
       assert.deepEqual([stats.width,stats.height,stats.depth],[512,512,Tex.PanEnd-Tex.Dapdo+1])
       assert.equal(Tex.PanEnd,255)
       for(const part of [stats.upperHead,stats.lowerHead,stats.pearl,...stats.bands]){
          assert(part.high-part.low>68&&part.sloped>part.points*.18,JSON.stringify(part))
       }
       report.library.relief=stats
    }finally{await dev.close()}
 }finally{await browser.close()}
 report.joinery={}
 for(const [name,n,count,buds] of [
    ['근정전',3,168,152],['근정문',2,80,64],['흥례문',2,80,64],['광화문',2,108,92],
    ['사정전',2,48,40],['집옥재',1,16,15]
 ]){
    const house=known(name),items=render(name,g=>build(g,house,2))
    const arms=items.filter(m=>m.id==='dapo'+n)
    assert.equal(arms.length,count,name+' 주심·간포·귀포')
    const crests=items.filter(m=>m.id===(name==='집옥재'?'집옥재 화반':name==='사정전'?'구름 판화반':'연화 화반'))
    assert.equal(crests.length,buds,name+' 화반')
    for(const m of crests)assert.ok(m.y.length()>.3&&m.y.length()<.6&&m.x.length()>.345,name+' 화반 실치수')
    if(n===3){
       const geo=meshes.get('dapo3').getAttribute('position')
       const arm=arms.find(q=>q.p.y<10&&q.z.z>.99&&Math.abs(q.z.x)<.01)
       // Contract coordinates relative to the main shaft. Look for the
       // extreme projection in each of the three successive cuts.
       const distances=[1.134,1.386,1.736]
       for(const [i,d] of distances.entries()){
         let ext=0
         for(let j=0;j<geo.count;j++){
           const t=(geo.getY(j)-.108)/(.739/4)
           if(t>i+.32&&t<i+.96)ext=Math.max(ext,geo.getZ(j))
         }
         near(ext*arm.z.z,d,.01)
       }
    }
    report.joinery[name]=[count,buds]
 }
 for(const [name,expected] of [
   ['향원정',{'향원정 귀한대':6,'향원정 주간포':12,'향원정 툇마루 보아지':6}],
   ['경회루',{'경회루 이익공':24,'구름 판화반':84}],
   ['강녕전',{'연덩굴 이익공':32,'침전 화반':94}],['교태전',{'연덩굴 이익공':26,'침전 화반':74}],
   ['자선당',{'연덩굴 이익공':22,'침전 화반':44}],
   ['협길당',{'옥색 구름 이익공':16}],['집옥재',{'옥색 구름 이익공':6}],
   ['장안당',{'소목 이익공':20}],['흥복전',{'소목 초익공':26}],['유화문',{dapo2:30}]
 ]){
    const house=known(name),items=render(name,g=>build(g,house,2))
    for(const [k,n] of Object.entries(expected)){
       const units=items.filter(m=>m.id===k)
       assert.equal(units.length,n,name+' '+k)
       if(name==='향원정'&&k!=='향원정 주간포'){
          for(const {p,z} of units){
            const radius=p.clone().setY(0).sub(new Vector3(house.center[0],0,house.center[1]))
            assert.ok(radius.normalize().dot(z.clone().normalize())>.999,name+' 귀 방향')
          }
       }
    }
    report.joinery[name+' 받침']=expected
 }
 report.tablets={}
 const {buildings:facades}=await read('plan')
 const {plaque}=await read('render/paint')
 for(const b of facades.filter(b=>b.survey?.tablet)){
    const all=render(b.id,g=>build(g,b,2)),{frame,field,outline}=b.survey.tablet
    const plates=all.filter(m=>m.id==='현판 알판')
    assert.equal(plates.length,1,b.id)
    const [face]=plates,t=plaque(b.hanja)
    near(face.x.length(),field[0])
    near(face.y.length(),field[1])
    assert.equal(face.texture,t.tex)
    near(face.uv[0],t.u0);near(face.uv[1],t.v0)
    const tails=all.filter(m=>/ 운두$| 운각$/.test(m.id))
    assert.equal(tails.length,outline[0]>frame[0]?4:0,b.id+' 운두와 운각')
    for(const m of tails){
       if(m.id.endsWith('운두')){
          near(m.x.length(),(outline[0]-frame[0])/2)
          assert.ok(m.x.dot(m.p.clone().sub(face.p))>0)
       }else near(m.x.y,frame[1]-outline[1])
    }
    if(b.id==='향원정')assert.equal(all.filter(m=>m.id==='향원정 현판 운공').length,2)
    report.tablets[b.id]={frame,field,tails:tails.length}
 }
 assert.equal(Object.keys(report.tablets).length,22)
 for(const [name,word,n,w,h] of [
    ['집옥재','집옥재',6,.216,1.791],['함화당','함화당',3,.166,1.08],['함화당 서익','함화당',2,.166,1.08],
    ['옥호루','옥호루',3,.182,1.521],['곤녕합','곤녕합',5,.182,1.521],['향원정','향원정',5]
 ]){
    const all=render(name,g=>build(g,known(name),2))
    const panels=all.filter(m=>m.id===word+' 주련 글씨')
    assert.equal(panels.length,n,name)
    if(w)for(const m of panels){near(m.x.length(),w);near(m.y.length(),h)}
    if(name==='옥호루')assert.equal(panels.filter(m=>m.z.x>.999).length,2)
    if(name==='집옥재')assert.equal(all.filter(m=>m.id==='세로 현판 알판').length,1)
 }
 const checks={
    흥례문:{'중문 빗살창':28,'협문 인방 풍혈':32},근정문:{'중문 빗살창':28,'협문 인방 풍혈':32},
    광화문:{'광화문 빗살창':68},일화문:{'궁문 장석':2,'단조 문고리':2},
    천추전:{'편전 두 짝 띠살':24,'편전 네 짝 띠살':16,'편전 청판 띠살':8,'침전 빗살 교창':20,'들문 들쇠':8},
    만춘전:{'편전 청판 띠살':8,'편전 네 짝 띠살':16,'편전 두 짝 띠살':24,'침전 빗살 교창':0,'들문 들쇠':8},
    교태전:{'침전 완자살':54,'침전 빗살 교창':52,'들문 들쇠':12,'머름청판과 동자':112},
    강녕전:{'침전 완자살':34,'침전 빗살 교창':44,'들문 들쇠':12,'머름청판과 동자':194},
    수정전:{'침전 채색 띠살':100,'침전 빗살 교창':56},자경전:{'내전 녹색 띠살':92,'내전 빗살 교창':56},
    선원전:{'선원전 정자살':56},청연루:{'내전 녹색 띠살':24},협길당:{'선원전 정자살':12,'내전 빗살 교창':6},
    장안당:{'소목 정자살':52,'건청궁 띠살':10,'들문 들쇠':12},옥호루:{'건청궁 띠살':20},
    함화당:{'함화당 긴 띠살':40,'함화당 정자살':28},흥복전:{'흥복전 띠살':88,'들문 들쇠':12},
    융문루:{'내전 녹색 띠살':24,'교태전 난간 살과 하엽':0},융무루:{'내전 녹색 띠살':24,'교태전 난간 살과 하엽':0},
    육선루:{'교태전 난간 살과 하엽':68},집화루:{'교태전 난간 살과 하엽':82},
    근정전:{'근정전 소슬꽃살 6':12,'근정전 소슬꽃살 7':24,'근정전 소슬꽃살 8':24,'근정전 교창':60,
       '근정전 상층 빗살':52,'창호 두 짝 경첩':276,'창호 새발 귀장식':240,'창호 가운데 새발장식':144,'국화 바탕쇠':88},
    사정전:{'사정전 교창':40,'사정전 작은 띠살':48,'사정전 어간 띠살':16,'창호 두 짝 경첩':320,'창호 새발 귀장식':256}
 }
 for(const [id,pattern] of Object.entries(checks)){
    const parts=render(id,g=>build(g,known(id),2))
    for(const [name,n] of Object.entries(pattern))assert.equal(parts.filter(x=>x.id===name).length,n,id+' '+name)
    if(id==='광화문'||id==='흥례문'||id==='근정문'){
       const front=parts.filter(m=>m.id.endsWith('빗살창')&&m.z.z>0.99)
       assert.equal(front.length,id==='광화문'?26:10)
       if(id==='광화문')assert.equal(front.filter(m=>m.p.y>10&&Math.abs(m.p.x)<3.42).length,5)
       else assert.equal(front.filter(m=>Math.abs(m.p.x)<2.92).length,4)
    }
    if(id==='천추전'){
       const front=parts.filter(x=>x.id.startsWith('편전 ')&&x.id.endsWith('띠살')&&x.z.z>.9).sort((a,b)=>a.p.x-b.p.x)
       assert.equal(front.length,20)
       near(front[0].y.length(),1.57)
       near(front[0].p.z-front[6].p.z,1.787)
       assert.deepEqual(front.map(r=>r.id.slice(3,4)).join(''),'두두네네네네청청청청청청청청네네네네두두')
    }
    if(id==='융문루'||id==='융무루'){
       const pane=parts.find(m=>m.id==='현판 알판')
       assert.ok(pane.z.x*pane.p.x<0)
    }
    if(id==='근정전'){
       const leaves=parts.filter(x=>x.id.includes('소슬꽃살')&&x.z.z>.9).sort((a,b)=>a.p.x-b.p.x)
       assert.equal(leaves.length,18)
       for(const [i,n] of [[0,7],[2,7],[3,8],[14,8],[15,7],[17,7]])assert.ok(leaves[i].id.endsWith(''+n))
       near(leaves[9].x.length()*.179*Math.sqrt(.75)*8,1.246)
       near(leaves[9].y.length()*.179*11.5,2.071)
       assert.ok(leaves[9].p.y>leaves[0].p.y)
    }
 }
 const {stores}=await read('jars')
 const {jarTerraces}=await read('render/jangdok')
 const jars=render('장고',g=>stores.forEach(s=>jarTerraces(g,s,true))).filter(m=>m.id.startsWith('옹기 '))
 assert.equal(jars.length,218)
 const crocks={}
 for(const id of ['옹기 긴독','옹기 넓은독','옹기 무늬독']){
    const pieces=jars.filter(k=>k.id===id)
    assert.ok(pieces.length>10,id)
    crocks[id]=pieces.length
    for(const {x,y,z,p} of pieces){
       near(x.length(),z.length())
       assert.ok(x.length()<y.length())
       assert.equal(plot.blockedBy(p.x,p.z),'장독')
    }
 }
 const clockParts=render('종각',g=>build(g,known('종각'),2))
 const dials=clockParts.filter(k=>k.id==='종각 시계 테와 바늘')
 assert.equal(dials.length,4)
 assert.equal(clockParts.filter(k=>k.id==='종각 모서리 장식').length,4)
 for(const {p,y} of dials){
    near(p.y,8.9545)
    assert.ok((p.x+112.955)*y.x+(p.z+814.435)*y.z>1.6)
 }
 for(const id of ['천추전','만춘전']){
    const b=known(id),parts=render(id,g=>build(g,b,2))
    const flues=parts.filter(k=>k.id==='연가')
    assert.equal(flues.length,2)
    const shafts=parts.filter(k=>k.id==='편전 전돌 굴뚝').sort((a,b)=>a.p.x-b.p.x)
    assert.equal(shafts.length,2)
    assert.equal(parts.filter(k=>k.id==='편전 연통 기와').length,8)
    for(const [j,{p}] of shafts.entries()){
       near(p.x-b.center[0],2.767*(2*j-1))
       near(p.z-b.center[1],-6.718)
       assert.equal(plot.blockedBy(p.x,p.z),id+' 굴뚝 받침')
       const tip=flues.find(k=>Math.abs(k.p.x-p.x)<.001)
       near(tip.p.z,p.z)
       near(tip.p.y+.355*tip.y.length(),j?4.743:4.798)
    }
    assert.equal(stepsById.get(id).length,2)
 }
 report.fittings={crocks,clockFaces:dials.length,stacks:4}
 report.sashes=checks
 report.eaves=courses
 report.roofFigures=roofFigures
 save(report)
 console.log('봉황 답도',report.stairs.length,'개, 쌍룡 답도',report.library.twinDragons,'개, 월대 계단 옆 석수',report.posts.length*2,'기, 거리별 공유 원형',pairs.size,'쌍')
}
try{await run()}finally{await v.close()}
