import assert from 'node:assert/strict'
import fs from 'node:fs'
import {palace,buk,entry,dataDir,artifacts} from './palace.mjs'
import {app,at,route,desktop,landscape,launch,phone,server,state,step,summary} from './browser.mjs'

const src=JSON.parse(fs.readFileSync(dataDir+'buildings.json','utf8'))
const itinerary=buk?null:JSON.parse(fs.readFileSync(dataDir+'walks.json','utf8'))[palace]
const precision=(v,goal,epsilon=.01,note='')=>assert.ok(Math.abs(v-goal)<epsilon,note+' '+v+' ≠ '+goal)
const length=(p,q)=>Math.hypot(p[0]-q[0],p[2]-q[2])
const checkIds=async page=>{
   const ids=await page.evaluate(()=>palaceTest.ids)
   assert.equal(new Set(ids).size,src.length)
   assert.deepEqual(ids.sort(),src.map(b=>b.id).sort())
}
const mini=page=>page.evaluate(()=>{
  const m=document.querySelector('#mini')
  return {pos:m.dataset.position.split(' ').map(Number),image:m.toDataURL(),name:document.getElementById('name').textContent,hanja:document.getElementById('hanja').textContent}
})
async function walk(page,key,t,draw=false){
   await page.keyboard.down(key)
   try{return await step(page,t,draw)}
   finally{await page.keyboard.up(key)}
}

const westRoute=[
 ['숭양문',-94.55,-245.1],['영화문',-94.55,-268.612],['수정문',-94.55,-299.369],['수정전',-94.55,-314.3]
]
const lakeRoute=[
 ['중석교',-70.442,-421.8],['경회루 동편',-73.18,-421.8],
 ['경회루',-93.48,-421.8],['서편 돌계단',-114.58,-421.8]
]
async function traverse(page,which='axis',journey){
   const west=which==='west',lake=which==='lake'
   const from=await at(page,journey?journey.start:lake?{x:-63.1,z:-421.8,yaw:-Math.PI*.5}:west?{x:-94.55,z:-235,yaw:0}:{x:0,z:-8,yaw:0})
   const result=[]
   let position=from.pos,sectors=0,cameraChecks=0,retractions=0
   // Only the initial location is set directly. Path planning supplies corner
   // coordinates. The virtual clock integrates each physical ArrowUp event.
   for(const [name,tx,tz] of journey?journey.stops:lake?lakeRoute:west?westRoute:route){
      const waypoints=west||lake?[[tx,tz]]:await page.evaluate(to=>palaceTest.path(to),[tx,tz])
      for(const [x,z] of waypoints){
         const dx=x-position[0],dz=z-position[2],d=Math.hypot(dx,dz)
         if(d<.000001)continue
         await page.evaluate(angle=>palaceTest.aim(angle),Math.atan2(dx,-dz))
         await page.keyboard.down('ArrowUp')
         const scan=await page.evaluate(t=>{
            const test=window.palaceTest
            const target=test.state().distance+t
            let remain=t,steps=0,retract=0,clear=1,s
            // Speed falls on stairs. Use actual distance to the turn,
            // leaving the arrow depressed throughout each segment.
            while(remain>1e-6&&steps<Math.ceil(t*3)+12){
              s=test.advance(Math.min(.489,remain/1.73),false)
              remain=target-s.distance
              steps++
              clear=Math.min(clear,s.cameraSafe)
              if(s.range<s.zoom-.05)retract++
            }
            return {steps,retract,clear,pos:s.pos,input:s.keys.forward}
         },d)
         await page.keyboard.up('ArrowUp')
         assert.equal(scan.input,1,'화살표 상태')
         assert.ok(scan.clear>.99,'카메라 관통 '+name+' '+scan.pos+' '+scan.clear)
         sectors++;cameraChecks+=scan.steps;retractions+=scan.retract
         position=scan.pos
         precision(position[0],x,.023,name+' 동서');precision(position[2],z,.023,name+' 남북')
      }
      const end=await step(page,.16,true)
      if(journey?.labels?.[name])assert.equal(end.label,journey.labels[name],'통과 지명 '+name)
      if(name==='근정전 월대')precision(end.height,3.03)
      if(name==='향원정 섬')precision(end.height,.24)
      if(name==='경회루')precision(end.height,.645)
      if(name==='서편 돌계단')precision(end.height,.18)
      if(west||name==='경회루'||name==='근정문'||name==='흥례문'||name==='신무문')assert.equal(end.name,name)
      const map=await mini(page)
      precision(map.pos[0],tx);precision(map.pos[1],tz);precision(map.pos[2],end.heading)
      result.push({name,position:end.pos,label:end.label,distance:+(end.distance-from.distance).toFixed(3)})
   }
   const d=result.at(-1).distance
   if(journey){
      assert(d>journey.minimum&&cameraChecks>10,which+' 거리 또는 시점 표본 부족')
      assert(new Set(result.map(q=>q.label)).size>=2,which+' 지명 변화')
   }else if(lake)precision(d,51.48,.03,'경회루 횡단')
   else if(west)precision(d,79.3,.03,'수정전 삼문')
   else assert.ok(d>1000&&d<1800&&cameraChecks>900&&retractions>0)
   await checkIds(page)
   console.log(journey?which:lake?'경회루 횡단':west?'수정전 삼문 직진':'화살표 종주',d+'m',sectors+'구간',cameraChecks+'시점',retractions+'회 접근 보정')
   return {route:result,distance:d,sectors,cameraChecks,retractions}
}
// Check actual motion into a plane of a hall or wall. A rectangular
// obstacle can be rotated. Resolve permitted sliding in its own frame.
async function surveyKeyboard(page){
   await checkIds(page)
   const initial=await state(page),map=await mini(page)
   assert.equal(initial.label,itinerary.gate)
   assert.equal(map.hanja,src.find(b=>b.id===itinerary.gate).hanja)
   const next=await walk(page,'ArrowUp',.8,true)
   precision(length(initial.pos,next.pos),1.384,.016)
   assert.ok(next.motion>.95)
   const changed=await mini(page)
   assert.notDeepEqual(map.pos,changed.pos)
   assert.notEqual(map.image,changed.image)
   assert.equal((await state(page)).keys.forward,0)
   precision((await step(page,1,false)).motion,0)
   const collisions=[]
   for(const [id,side=1,u=0,run=2.2] of itinerary.collisions){
      const b=src.find(q=>q.id===id)
      assert(b&&!b.open,id)
      const a=b.orientation*Math.PI/180,c=Math.cos(a),s=Math.sin(a),d=b.depth/2
      const pt=v=>[b.center[0]+c*u+s*v,b.center[1]-s*u+c*v]
      const [x,z]=pt(side*(d+run))
      const blocked=await page.evaluate(p=>palaceTest.blocked(...p),b.center)
      assert.equal(blocked,id,'구조물 중심 '+id)
      await at(page,{x,z,yaw:Math.atan2(-s*side,c*side)},false)
      const dist=p=>side*((p[0]-b.center[0])*s+(p[2]-b.center[1])*c)-d
      const stop=await walk(page,'ArrowUp',(run+4)/1.73)
      const held=await walk(page,'ArrowUp',1)
      const gap=dist(held.pos)
      assert(gap>.257&&gap<.343,id+' 벽 간격 '+gap+' 위치 '+held.pos)
      precision(dist(stop.pos),gap,.012)
      assert(held.cameraSafe>.99)
      collisions.push({id,kind:b.structure,gap,position:held.pos})
   }
   assert(collisions.some(c=>c.kind==='hall')&&collisions.some(c=>c.kind==='wall'))
   const stops=await page.evaluate(()=>palaceTest.visits.map(v=>{
      const {label,cameraSafe,pos}=palaceTest.visit(v,false)
      return {id:v.id,label,cameraSafe,pos}
   }))
   for(const v of stops){
      assert.equal(v.label,v.id,'초기 시선 '+v.id)
      assert(v.cameraSafe>.99,'카메라 '+v.id)
   }
   await page.keyboard.press('h')
   const links=await page.locator('.palaces a').evaluateAll(list=>list.map(a=>a.getAttribute('href')))
   assert.equal(new Set(links).size,4)
   assert(!links.includes('../'+palace+'/'))
   await page.keyboard.press('Escape')
   await at(page,itinerary.gate,false)
   console.log(palace,src.length+'개 항목 · '+stops.length+'곳 · 충돌·지도·지명·이동 통과')
   return {records:src.length,stops,collisions,links}
}
async function keyboard(page){
   await checkIds(page)
   const initial=await state(page),first=await mini(page)
   assert.equal(initial.name,'광화문')
   assert.equal(first.hanja,'光化門')
   assert.ok(initial.mainTris>10000)
   const next=await walk(page,'ArrowUp',.8,true)
   precision(length(initial.pos,next.pos),1.384,.016)
   assert.ok(next.motion>.95&&next.pos[2]<initial.pos[2])
   assert.equal((await state(page)).keys.forward,0)
   const idle=await step(page,1,false)
   precision(idle.motion,0)
   const after=await mini(page)
   assert.notDeepEqual(first.pos,after.pos)
   assert.notEqual(first.image,after.image)
   for(const [key,axis,dir] of [['ArrowLeft',0,-1],['ArrowRight',0,1],['ArrowDown',2,1]]){
     const a=await at(page,{x:0,z:-77,yaw:0},false)
     const b=await walk(page,key,.26)
     precision(b.pos[axis]-a.pos[axis],dir*.26*1.73)
   }
   const a=await at(page,{x:0,z:-77,yaw:0},false)
   await page.keyboard.down('ArrowRight')
   const diag=await walk(page,'ArrowUp',.6)
   await page.keyboard.up('ArrowRight')
   precision(diag.pos[0],1.73*.6/Math.SQRT2)
   precision(length(a.pos,diag.pos),1.73*.6)
   const wall=await at(page,{x:32,z:-6,yaw:Math.PI},false)
   const blocked=await walk(page,'ArrowUp',10,true)
   assert.ok(blocked.pos[2]>wall.pos[2]+3&&blocked.pos[2]<-.15)
   const still=await walk(page,'ArrowUp',2)
   // The surveyed wall tilts slightly. Sliding along it is valid.
   const stone=src.find(b=>b.id==='궁성-담장-089'),a1=stone.orientation*Math.PI/180
   const wallGap=p=>Math.abs((p[0]-stone.center[0])*Math.sin(a1)+(p[2]-stone.center[1])*Math.cos(a1))-stone.depth*.5
   for(const s of [blocked,still]){
      assert.ok(s.pos[2]<stone.center[1]&&wallGap(s.pos)>=.2579&&wallGap(s.pos)<.34,'담 통과 '+s.pos)
   }
   await page.evaluate(()=>palaceTest.aim(0))
   const close=await step(page,.1,false)
   assert.ok(close.cut&&close.range<.6,'성벽 뒤 카메라')
   await at(page,{x:0,z:-266,yaw:0},false)
   const hall=await walk(page,'ArrowUp',30,true)
   assert.ok(hall.pos[2]<-279&&hall.pos[2]>-280)
   assert.equal(hall.label,'근정전')
   precision(length(hall.pos,(await walk(page,'ArrowUp',2)).pos),0)
   const map=await mini(page)
   assert.equal(map.name,'근정전');assert.equal(map.hanja,'勤政殿')
   assert.notEqual(first.image,map.image)
   await at(page,{x:-6.8,z:-664,yaw:0},false)
   const bank=await walk(page,'ArrowUp',10)
   assert.ok(bank.pos[2]>-669.3&&bank.pos[2]<-668.9,'연못 통과')
   // The elevated terrace has an impassable edge outside its stairways.
   await at(page,{x:7.34,z:-248,yaw:0},false)
   const rim=await walk(page,'ArrowUp',8)
   assert.ok(rim.pos[2]>-256.3&&rim.pos[2]<-255.5,'계단 없는 기단')
   const stops=await page.evaluate(()=>palaceTest.visits.map(v=>{
      const s=palaceTest.visit(v,false)
      return [v.id,s.label,s.cameraSafe]
   }))
   for(const [id,name,safe] of stops){
      assert.equal(name,id,'초기 시선 '+id)
      assert.ok(safe>.99)
   }
   console.log('장면',src.length+'개','화살표·정지·지명·지도·충돌·시점·이동 지점',stops.length+'곳 통과')
   await at(page,{x:0,z:0,yaw:0},false)
   const screen=page.viewportSize()
   await page.mouse.move(screen.width*.45,screen.height*.169)
   await page.mouse.down()
   await page.mouse.move(screen.width*.45,screen.height*.912,{steps:8})
   await page.mouse.up()
   const ceiling=await step(page,.2,true)
   assert.ok(ceiling.tilt< -1.24&&ceiling.cut&&ceiling.cameraSafe>.991,'광화문 앙판 올려다보기')
   await page.keyboard.press('Space')
   const reset=await step(page,1,true)
   assert.ok(Math.abs(reset.tilt)<.017&&!reset.cut&&reset.cameraSafe>.991)
   await page.keyboard.press('m')
   await page.locator('#atlas').waitFor({state:'visible'})
   assert.ok((await state(page)).paused)
   const center=await state(page)
   await walk(page,'ArrowUp',.5)
   assert.deepEqual(center.pos,(await state(page)).pos)
   await page.locator('#in').click()
   await page.locator('#visits button').filter({hasText:'향원정'}).click()
   await page.locator('#atlas').waitFor({state:'hidden'})
   assert.equal((await state(page)).label,'향원정')
   await page.keyboard.press('h')
   assert.ok(await page.locator('#help').isVisible())
   await page.keyboard.press('Escape')
   assert.ok(!(await state(page)).paused)
   return {records:src.length,stops:stops.length,wall:blocked.pos,hall:hall.pos,bank:bank.pos}
}
async function travel(page){
   const before=await state(page)
   const result=await page.evaluate(async()=>{
     const el=id=>document.getElementById(id)
     const next=()=>new Promise(ok=>requestAnimationFrame(ok))
     const start=id=>{
        el('map').click()
        document.querySelector('#visits button[data-id="'+id+'"]').click()
     }
     const pending=()=>el('atlas').open&&el('atlas-body').inert&&!el('travel').hidden
     const values=[]
     start('내소주방')
     const initial=pending()
     await next()
     const unchanged=palaceTest.state().pos
     window.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',code:'Escape',bubbles:true}))
     const canceled=!el('atlas').open&&!el('atlas-body').inert&&el('travel').hidden
     // Reopen before the older asynchronous work gets another frame.
     start('근정전')
     while(pending()&&values.length<300){
       values.push(Number(el('travel').textContent.match(/(\d+)%/)[1]))
       await next()
     }
     return {initial,unchanged,canceled,values,focused:document.activeElement?.id}
   })
   assert.ok(result.initial&&result.canceled)
   assert.deepEqual(result.unchanged,before.pos)
   assert.ok(result.values.length>1&&result.values[0]===0&&result.values.at(-1)===100)
   assert.deepEqual(result.values,result.values.toSorted((a,b)=>a-b))
   assert.equal(result.focused,'palace')
   const end=await state(page)
   assert.equal(end.label,'근정전')
   assert.deepEqual(end.synchronous,before.synchronous,'도착 화면에서 구역을 즉시 생성')
   await checkIds(page)
   return {...result,arrival:end.label,unprepared:0}
}
async function directory(page){
   const find=page.locator('#find'),atlas=page.locator('#atlas')
   await page.keyboard.press('m')
   await find.click()
   await page.keyboard.type('mhwb')
   assert.ok(await atlas.isVisible())
   assert.equal(await find.inputValue(),'mhwb','검색 중 단축키 입력')
   await page.keyboard.press('Escape')
   assert.equal(await find.inputValue(),'')
   assert.ok(await atlas.isVisible())
   await find.fill('緝敬堂')
   assert.equal(await page.locator('#visits button').count(),1)
   await page.keyboard.press('Enter')
   await atlas.waitFor({state:'hidden'})
   assert.equal((await state(page)).label,'집경당')
   assert.equal((await mini(page)).hanja,'緝敬堂')
   // Two names on the same pavilion. The plan marks the eastern face separately.
   for(const [query,name,hanja] of [['옥호루','옥호루','玉壺樓'],['四時香樓','사시향루','四時香樓']]){
      await page.keyboard.press('m')
      await find.fill(query)
      await page.locator('#visits button[data-id="'+name+'"]').click()
      await atlas.waitFor({state:'hidden'})
      const place=await state(page)
      assert.equal(place.label,name)
      assert.equal((await mini(page)).hanja,hanja)
      assert.ok(name==='옥호루'?place.pos[2]>-813:place.pos[0]>26.22)
   }
   const before=await at(page,'광화문'),map=await mini(page)
   await page.locator('#map').click()
   await page.locator('#walk-mode').click()
   await find.fill('신무문')
   await page.locator('#visits button[data-id="신무문"]').click()
   await page.locator('#follow').waitFor()
   assert.deepEqual((await state(page)).pos,before.pos,'길 찾기 중 이동')
   const indication=page.locator('#waypoint b')
   const meters=async()=>parseInt(await indication.innerText())
   const full=await meters()
   assert(full>875&&full<1250,'길 찾기 거리 '+full)
   await page.locator('#follow').click()
   // Keep a new key held over the deferred native 'close' notification.
   // It must not be mistaken for a key pressed before opening the map.
   await page.keyboard.down('ArrowUp')
   try{
      assert.notEqual((await mini(page)).image,map.image)
      await page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok(true)))))
      assert.equal((await state(page)).keys.forward,1,'지도 닫기 직후 새로 누른 키')
      await step(page,1.81,false)
   }finally{await page.keyboard.up('ArrowUp')}
   const next=await meters()
   assert.ok(next<full&&next>=full-5,'이동 중 남은 거리 갱신 '+full+' → '+next)
   await walk(page,'ArrowLeft',3.61)
   const detour=await meters()
   assert.ok(detour>870&&detour<1250,'길을 벗어났을 때 남은 거리')
   await page.locator('#map').click()
   await page.locator('#cancel-route').click()
   assert.ok(!await indication.isVisible())
   await page.locator('#jump-mode').click()
   await find.fill('자경전 꽃담')
   // One uninterrupted west wall and five segments on the north.
   const walls=await page.locator('#visits button').evaluateAll(buttons=>buttons.map(b=>b.dataset.id).sort())
   assert.deepEqual(walls,['자경전꽃담','자경전꽃담-2','자경전꽃담-3','자경전꽃담-4','자경전꽃담-5','자경전꽃담-6'])
   await page.locator('#visits button').first().click()
   await atlas.waitFor({state:'hidden'})
   assert.equal((await mini(page)).name,'자경전꽃담')
   const result={hanja:'집경당',subdivision:'자경전꽃담',to:'신무문',full,next,detour}
   console.log('지명 검색과 길 찾기',result)
   return result
}
// Installed by the runner before any texture is baked. A successful CSS
// load alone cannot prove that a particular code point was drawn.
function traceGlyphs(){
 const chars=new Set(),drawn=new Set(),bad=new Set()
 for(const method of ['fillText','strokeText']){
    const original=CanvasRenderingContext2D.prototype[method]
    CanvasRenderingContext2D.prototype[method]=function(text,...rest){
       const atlas=this.canvas.id!=='survey'
       if(atlas||/[\p{Script=Han}\p{Script=Hangul}]/u.test(text)){
          const ready=this.font.includes('Bukgwol')&&Array.from(document.fonts).some(f=>f.family.includes('Bukgwol')&&f.status==='loaded')
          for(const ch of text){
            if(atlas)chars.add(ch)
            drawn.add(ch)
            if(!ready||!document.fonts.check(this.font,ch))bad.add(ch)
          }
       }
       return original.call(this,text,...rest)
    }
 }
 window.drawnType=()=>({atlas:[...chars].sort().join(''),drawn:[...drawn],bad:[...bad]})
}
async function glyphs(page){
 const info=JSON.parse(fs.readFileSync(artifacts+'font.json'))
 const actual=await page.evaluate(()=>window.drawnType())
 assert.deepEqual(actual.bad,[],'글꼴 로드 전 또는 다른 글꼴로 그린 글자')
 assert.equal(actual.atlas,info.atlas,'실제 그린 글자와 글꼴 검사 명단')
 // A browser may still accept a missing character if the OS has it.
 // Compare every label we encountered to the checked subset as well.
 const missing=actual.drawn.filter(ch=>!info.glyphs.includes(ch))
 assert.deepEqual(missing,[],'캔버스에서 부분 글꼴 밖의 문자 사용')
 return {face:info.name,drawn:[...actual.atlas].length,withMap:actual.drawn.length,covered:info.count,missing}
}
async function controls(page){
 const canvas=page.locator('#palace')
 const focused=()=>page.evaluate(()=>document.activeElement?.id)
 const menu=selector=>page.locator(selector).evaluate(el=>el.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true})))
 assert.equal(await menu('#palace'),false)
 assert.equal(await menu('[data-dir="1"]'),false)
 await page.locator('#map').click()
 assert.equal(await menu('#find'),true,'검색창 편집 메뉴')
 await page.locator('#atlas .close').click()
 assert.equal(await focused(),'palace')
 await page.keyboard.press('Space')
 assert.equal((await state(page)).paused,false)
 await page.locator('#help-open').click()
 await page.locator('#return').click()
 assert.equal(await focused(),'palace')
 await page.locator('#sound').click()
 assert.equal(await focused(),'palace')
 await page.locator('#sound').click()
 for(const id of ['map','help-open','sound','speed']){
    const button=page.locator('#'+id)
    const pressed=await button.getAttribute('aria-pressed')
    await page.evaluate(()=>palaceTest.aim(.84,.43))
    await button.focus()
    await page.keyboard.press('Space')
    const s=await step(page,1,false)
    assert.ok(!s.paused&&Math.abs(s.tilt)<.01,id+' Space 시점')
    assert.equal(await focused(),'palace')
    await button.focus()
    await page.keyboard.down('ArrowUp')
    assert.equal((await state(page)).keys.forward,1)
    await page.keyboard.up('ArrowUp')
    assert.equal(await focused(),'palace')
    assert.equal(await button.getAttribute('aria-pressed'),pressed)
 }
 // Model the absent arrow keyup independently for each edge of Command.
 for(const [edge,code] of [['keydown','MetaLeft'],['keyup','MetaRight']]){
    await canvas.press('ArrowUp')
    await page.keyboard.down('ArrowRight')
    assert.equal((await state(page)).keys.right,1)
    await page.evaluate(([edge,code])=>window.dispatchEvent(new KeyboardEvent(edge,{code,key:'Meta',metaKey:edge==='keydown'})),[edge,code])
    assert.equal((await state(page)).keys.right,0,code+' 해제')
    await page.keyboard.up('ArrowRight')
 }
 return {focus:true,space:true,cmdDown:true,cmdUp:true,searchContextMenu:true}
}

// Playwright's touchscreen.tap has one contact. For WebKit send simultaneous
// PointerEvents to the surfaces hit at touchStart, retaining those targets on
// moves just like pointer capture. These are untrusted DOM events, not CDP.
const pointerContacts=page=>(type,...pts)=>page.evaluate(([type,pts])=>{
 const active=window.testContacts??=new Map()
 const emit=(point,kind)=>{
   const {id,x,y}=point
   const target=active.get(id)?.target||document.elementFromPoint(x,y)
   const down=kind!=='pointerup'&&kind!=='pointercancel'
   target.dispatchEvent(new PointerEvent(kind,{pointerId:id,pointerType:'touch',clientX:x,clientY:y,bubbles:true,cancelable:true,
        isPrimary:id===1,buttons:down?1:0,button:kind==='pointermove'?-1:0}))
   if(down)active.set(id,{target,point})
   else active.delete(id)
 }
 if(type==='touchEnd'||type==='touchCancel'){
    for(const {point} of active.values())emit(point,type==='touchEnd'?'pointerup':'pointercancel')
 }else for(const point of pts){
    if(type==='touchMove')emit(point,'pointermove')
    else if(!active.has(point.id))emit(point,'pointerdown')
 }
},[type,pts])

async function touch(page,engine){
   const cdp=engine==='chromium'?await page.context().newCDPSession(page):null
   const contact=cdp?(type,...pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts}):pointerContacts(page)
   const pt=(box,id=1)=>({x:box.x+box.width*.5,y:box.y+box.height*.5,id})
   const results=[]
   for(const v of [phone.viewport,landscape]){
      await page.setViewportSize(v)
      await page.waitForFunction(v=>innerWidth===v.width&&innerHeight===v.height,v)
      const pose=buk?{x:0,z:-80,yaw:0}:itinerary.pad
      const initial=await at(page,pose)
      const before=await mini(page)
      const rects=[]
      for(const sel of ['[data-dir="1"]','[data-dir="2"]','[data-dir="4"]','[data-dir="8"]','#map','#help-open','#recenter']){
         const bb=await page.locator(sel).boundingBox()
         assert.ok(bb?.width>40&&bb.height>40&&bb.x>=0&&bb.y>=0&&bb.x+bb.width<=v.width+.1&&bb.y+bb.height<=v.height+.1,sel+' 이동판 범위 '+JSON.stringify(bb))
         rects.push(bb)
      }
      const f=pt(rects[0]),r=pt(rects[1],2)
      if(!cdp){
         await page.evaluate(()=>window.addEventListener('pointerdown',()=>palaceTest.advance(.72,false),{once:true}))
         await page.touchscreen.tap(f.x,f.y)
         precision(initial.pos[2]-(await state(page)).pos[2],1.73*.72)
         await at(page,pose,false)
      }
      await contact('touchStart',f)
      await page.evaluate(()=>window.dispatchEvent(new Event('resize')))
      assert.equal((await state(page)).keys.forward,1,'크기 변경 중 지속 입력')
      const after=await step(page,.72,true)
      assert.ok(after.keys.forward===1&&after.keys.right===0,'터치 전진')
      precision(initial.pos[2]-after.pos[2],1.73*.72)
      await contact('touchStart',f,r)
      const two=await step(page,.5,false)
      assert.ok(two.keys.forward&&two.keys.right)
      precision(two.pos[0]-after.pos[0],1.73*.5/Math.SQRT2)
      precision(length(two.pos,after.pos),1.73*.5)
      await contact('touchEnd')
      await step(page,.1,false)
      await contact('touchStart',f)
      await contact('touchMove',{x:(f.x+r.x)*.5,y:(f.y+r.y)*.5,id:1})
      const slide=await step(page,.41,false)
      assert.ok(slide.keys.forward===1&&slide.keys.right===1,'이동판 사이로 밀기')
      await contact('touchEnd')
      const rest=await step(page,.39,false)
      assert.equal(rest.keys.forward,0)
      assert.equal(rest.keys.right,0)
      precision(length(slide.pos,rest.pos),0)
      for(const i of [1,2,3]){
         const p=pt(rects[i])
         await contact('touchStart',p)
         const s=await step(page,.173,false)
         await contact('touchEnd')
         await step(page,.1,false)
         assert.equal(s.keys.right,[0,1,0,-1][i])
         assert.equal(s.keys.forward,[1,0,-1,0][i])
      }
      const cy=v.height*.464
      const a={id:1,x:v.width*.5-42,y:cy},b={id:2,x:v.width*.5+42,y:cy}
      await contact('touchStart',a,b)
      await contact('touchMove',{...a,x:a.x-30},{...b,x:b.x+30})
      await contact('touchEnd')
      const zoom=await step(page,.4,false)
      assert.ok(zoom.zoom<initial.zoom-.23,'두 손가락 확대')
      await contact('touchStart',a)
      await contact('touchMove',{...a,x:a.x+71})
      await contact('touchEnd')
      assert.ok(Math.abs((await state(page)).yaw-zoom.yaw)>.19,'시점 회전')
      const afterMap=await mini(page)
      assert.notEqual(afterMap.image,before.image)
      await page.locator('#map').tap()
      await page.locator('#atlas').waitFor({state:'visible'})
      await page.locator('#find').tap()
      await page.locator('#find').fill(buk?'아미산 굴뚝':itinerary.hall)
      if(buk)assert.equal(await page.locator('#visits button').count(),4)
      else assert.equal(await page.locator('#visits button').first().getAttribute('data-id'),itinerary.hall)
      await page.locator('#walk-mode').tap()
      await page.locator('#visits button').first().tap()
      await page.locator('#follow').waitFor()
      const dist=parseInt(await page.locator('#journey b').innerText())
      if(buk)assert.ok(dist>390&&dist<750,'아미산 도보 거리')
      else assert(dist>itinerary.routes.axis.minimum*.4&&dist<itinerary.routes.axis.minimum*2,'도보 거리 '+dist)
      await page.locator('#cancel-route').tap()
      await page.locator('#jump-mode').tap()
      await page.locator('#clear-find').tap()
      const hall=buk?'근정전':itinerary.hall
      await page.locator('#visits button[data-id="'+hall+'"]').tap()
      await page.locator('#atlas').waitFor({state:'hidden'})
      const end=await state(page)
      assert.equal(end.label,hall)
      assert.ok(!end.paused)
      results.push({width:v.width,height:v.height,advance:+length(initial.pos,after.pos).toFixed(3),diagonal:true,pinch:true,slide:true,rotate:true,resizeHeld:true,multiTouch:cdp?'CDP Input.dispatchTouchEvent':'DOM PointerEvent (synthetic)',button:rects[0].width})
      console.log('터치',v.width+'×'+v.height,cdp?'CDP':'탭 및 합성 PointerEvent','4방향·동시 누름·밀기·확대·회전·지도 통과')
   }
   await checkIds(page)
   return results
}

async function suite(engine,url){
  const results={engine}
  let browser
  try{
    browser=await launch(engine)
    if(engine==='webkit'){
      const probe=await browser.newPage()
      if(!await probe.evaluate(()=>!!document.createElement('canvas').getContext('webgl2'))){
        await browser.close()
        return {engine,skipped:'헤드리스 WebGL 2 없음'}
      }
      await probe.close()
    }
  }catch(err){
    if(engine==='webkit'){await browser?.close();return {engine,skipped:summary(err)}}
    throw err
  }
  try{
    const {page,device,check}=await app(browser,url,desktop,'?test',traceGlyphs)
    results.device=device
    results.keyboard=buk?await keyboard(page):await surveyKeyboard(page)
    results.controls=await controls(page)
    if(!buk){
      results.traversals={}
      for(const [key,journey] of Object.entries(itinerary.routes))results.traversals[key]=await traverse(page,key,journey)
      results.font=await glyphs(page)
    }else{
    results.travel=await travel(page)
    results.directory=await directory(page)
    results.font=await glyphs(page)
    results.passage=await traverse(page)
    results.west=await traverse(page,'west')
    results.lake=await traverse(page,'lake')
    }
    check()
  }finally{await browser.close()}
  browser=await launch(engine)
  try{
    const {page,device,check}=await app(browser,url,phone)
    results.emulation=device
    results.touch=await touch(page,engine)
    if(engine==='chromium')results.synthetic=await touch(page,'pointer')
    check()
  }finally{await browser.close()}
  return results
}

const s=await server(!process.argv.includes('--dev'))
try{
   const log=[]
   for(const engine of ['chromium','webkit']){
      console.log('검증 시작',engine)
      const result=await suite(engine,s.url+entry)
      if(result.skipped)console.warn('이 환경에서 실행 불가',engine,result.skipped)
      log.push(result)
   }
   fs.writeFileSync(artifacts+'test.json',JSON.stringify(log,null,2)+'\n')
   console.log('통과한 브라우저',log.filter(a=>!a.skipped).map(a=>a.engine).join(', '))
   if(process.argv.includes('--require-webkit'))assert.ok(!log.some(row=>row.skipped),'WebKit까지 두 브라우저 모두 필요')
}finally{await s.close()}
