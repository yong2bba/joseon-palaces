// Document the live renderer. All views use the production shaders and geometry.
// The historical illustration is composited for comparison only after capture.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import sharp from 'sharp'
import {gateScreens,detailScreens} from './carving-views.mjs'
import {entry,buk,artifacts} from './palace.mjs'
import {app,at,blob,desktop,landscape,launch,phone,server} from './browser.mjs'

const detail=process.argv.find(k=>k==='--carvings'||k.startsWith('--carvings='))
const s=await server(!!detail||process.argv.includes('--built'))
const log=[]
const dest=artifacts+(!buk&&process.argv.includes('--quick')?'proof/':'')
const wide={...desktop,deviceScaleFactor:1.5}
const resize=async(page,width,height)=>{
   await page.setViewportSize({width,height})
   await page.waitForFunction(([w,h])=>{
      const device=palaceTest.device(),aspect=device.width/device.height
      return innerWidth===w&&innerHeight===h&&Math.abs(aspect-w/h)<.002
   },[width,height])
}
const hud=(page,on)=>page.evaluate(async on=>{
   palaceTest.hud(on)
   await Promise.all(document.querySelector('#hud').getAnimations().map(a=>a.finished))
},on)
async function shoot(page,key,title,mode='일반 시점'){
   const [w,h]=await page.evaluate(()=>[innerWidth,innerHeight])
   const path=dest+key+'.png'
   const file=await page.screenshot({path,animations:'disabled',timeout:50000})
   const {width,height}=await sharp(file).metadata()
   const {channels}=await sharp(file).resize(32,32).stats()
   assert.ok(channels[0].stdev>8&&channels[1].stdev>8,key+' 이미지 확인 필요')
   const state=await page.evaluate(()=>palaceTest.state())
   const row={file:path,title,mode,width,height,viewport:[w,h]}
   if(mode.startsWith('일반')||mode.startsWith('터치')){
      assert.ok(state.cameraSafe>.99)
      Object.assign(row,{label:state.label,pos:state.pos.map(n=>+n.toFixed(3))})
   }
   log.push(row)
   console.log(title,width+'×'+height,path)
}
async function comparison(page){
   const before=fs.readFileSync('reference/01-birdseye-gojong-era.jpg').toString('base64')
   const now=(await sharp('artifacts/overview.png').resize(1050,828).png().toBuffer()).toString('base64')
   const result=await page.evaluate(async([before,now])=>{
      const canvas=document.createElement('canvas')
      canvas.width=2172;canvas.height=976
      const g=canvas.getContext('2d')
      g.fillStyle='#fbfaf5';g.fillRect(0,0,2172,976)
      g.fillStyle='#3a4942'
      g.font='600 30px Apple SD Gothic Neo, sans-serif'
      g.fillText('고종 연간 경복궁 조감도',24,51)
      g.fillText('북궐도형으로 재구성한 경복궁',1098,51)
      for(const [x,src] of [[24,'jpeg;base64,'+before],[1098,'png;base64,'+now]]){
         const picture=new Image()
         picture.src='data:image/'+src
         await picture.decode()
         g.imageSmoothingQuality='high'
         g.drawImage(picture,x,78,1050,828)
         g.strokeStyle='#a99e8755';g.lineWidth=1
         g.strokeRect(x+.5,78.5,1049,827)
      }
      g.fillStyle='#5b6359'
      g.font='400 21px Apple SD Gothic Neo, sans-serif'
      g.fillText('제공 자료 01  ·  외관과 수목 분포 참고',24,948)
      g.fillText('실행 화면  ·  남동쪽 상공에서 바라본 궁궐 전역',1098,948)
      return canvas.toDataURL()
   },[before,now])
   fs.writeFileSync('artifacts/comparison.png',blob(result))
}
async function scene(){
   const browser=await launch()
   try{
      const {page,check}=await app(browser,s.url,wide)
      for(const [key,title,id] of [
        ['gwanghwamun','광화문과 월대','광화문'],
        ['geunjeongjeon','근정전 마당','근정전'],
        ['gyeonghoeru','경회루','경회루'],
        ['hyangwonjeong','향원지와 향원정','향원정'],
        ['sajeongjeon','사정전','사정전'],
        ['gangnyeongjeon','강녕전과 보계','강녕전'],
        ['gyotaejeon','교태전과 양쪽 익각','교태전'],
        ['sujeongjeon','수정전','수정전'],
        ['geoncheonggung','건청궁 장안당','장안당'],
        ['sojubang','내소주방','내소주방'],
        ['jibokjae','집옥재와 팔우정','집옥재'],
        ['sinmumun','신무문 안쪽','신무문'],
        ['heungnyemun','흥례문과 금천 앞마당','흥례문'],
        ['geunjeongmun','근정문과 행각','근정문'],
        ['geumcheon','영제교 동쪽','영제교'],
        ['jagyeongjeon','자경전과 청연루','자경전'],
        ['donggung','동궁 자선당','자선당'],
        ['seonwonjeon','선원전','선원전'],
        ['taewonjeon','태원전과 복도','태원전'],
        ['yakbang','궐내각사 약방','약방'],
        ['geonchunmun','건춘문','건춘문'],
        ['yeongchumun','영추문','영추문'],
        ['naesabok','내사복 대청','내사복'],
        ['janggo','예성문 안쪽 장고','서장고'],
        ['heungbokjeon','흥복전과 만의루','흥복전']
      ]){
         const r=await at(page,id)
         assert.equal(r.label,id)
         await shoot(page,key,title)
      }
      await at(page,'광화문')
      await page.keyboard.press('m')
      await page.locator('#atlas').waitFor({state:'visible'})
      await shoot(page,'map','지도','전체 지도')
      await page.locator('#find').fill('함화당')
      await shoot(page,'map-search','함화당과 주변 행각 검색','지명 검색')
      await page.locator('#walk-mode').click()
      await page.locator('#visits button[data-id="함화당"]').click()
      await page.locator('#follow').waitFor()
      await shoot(page,'map-route','광화문에서 함화당까지 도보 안내','길 찾기')
      await page.keyboard.press('Escape')
      await page.locator('#atlas').waitFor({state:'hidden'})
      await hud(page,false)
      for(const [key,title,p,aim,fov] of [
        ['haetae','광화문 서쪽 해태',[-12.11,2.89,87.19],[-14.75,2.13,82.7],46],
        ['haetae-carving','해태의 얼굴과 비늘·갈기',[-13.073,3.824,85.505],[-14.404,3.014,82.918],42],
        ['woldae-guardians','광화문 어도의 서수와 난간석',[-4.843,1.127,62.997],[.27,1.978,51.768],54],
        ['woldae','광화문 앞 월대',[-20.13,6.42,90.477],[-6.254,5.008,20.79],32],
        ['yeongjegyo','금천의 영제교와 천록',[14.41,1.592,-145.627],[6,-.088,-151.109],55],
        ['geunjeongjeon-tablet','근정전 현판과 위층 공포',[1,9,-250],[.333,15.917,-278],12],
        ['geunjeongjeon-eaves','근정전 귀포와 겹처마',[-20,4.9,-274.02],[-12.434,9.279,-279],47],
        ['geunjeongjeon-terrace','근정전의 월대와 답도',[-3.813,1.86,-251],[0,3.41,-258],53],
        ['gyeonghoeru-pillars','경회루 석주와 우물반자',[-93.66,1.971,-405.63],[-93.35,3.004,-434.91],67],
        ['chwihyanggyo','향원지 북안에서 본 취향교와 연꽃',[-6.43,1.296,-751.451],[-2.101,3.535,-718.76],43],
        ['hyangwonjeong-close','향원정 남면의 주련과 난간',[-4.096,1.677,-701.624],[-.424,5.417,-713.55],51],
        ['jagyeongjeon-chimney','자경전 십장생 굴뚝과 꽃담',[89.451,1.663,-505.271],[87.749,1.617,-510.561],43],
        ['bihyeongak','비현각 정면',[122.173,1.917,-333.215],[125.197,3.148,-350.88],43],
        ['amisan','교태전 뒤 아미산 화계와 굴뚝',[-16.67,5.571,-463.152],[-15.822,2.84,-474],62.75],
        ['amisan-chimneys','육각 굴뚝과 석지',[-14.977,3.812,-466.761],[-11.759,3.498,-472.071],45],
        ['hamhwadang','함화당 정면과 주련',[-47.46,2.15,-618.17],[-47.46,3.041,-635.63],46],
        ['jipgyeongdang','집경당과 복도',[-25.02,1.998,-620.161],[-30.79,3.166,-629.25],56],
        ['marang','내사복 좌마랑',[-174.2,1.633,-45.83],[-159.386,1.83,-53.319],51],
        ['gwollae-gaksa','궐내각사와 경회지',[-77,80,-158],[-132,1,-284],41],
        ['kitchens','소주방과 동쪽 전각군',[132,42,-340],[92.9,2,-407.3],40],
        ['sojubang-well','내소주방 우물과 동쪽의 출입문',[84.56,1.711,-395.244],[87.478,.361,-391.971],51],
        ['jibokjae-facade','집옥재의 주련과 상부 창살',[-86.547,3.347,-834.76],[-86.393,4.772,-842],42],
        ['jibokjae-dragons','집옥재 답도의 쌍룡과 여의주',[-85.88,2.401,-832.964],[-85.88,1.6528,-834.108],42],
        ['geoncheonggung-front','건청궁 남행각과 솟을문',[18.881,1.901,-763.2],[17.584,2.512,-778.905],37],
        ['jangandang','장안당과 추수부용루',[6.22,1.733,-788.1],[-3.55,4.05,-800.5],49],
        ['gonnyeonghap','곤녕합·옥호루와 서복도',[28.381,3.382,-803.2],[17.672,3.33,-816],44],
        ['geoncheonggung-court','건청궁 일곽',[19,12,-762],[1,3,-800],44]
      ]){
         await page.evaluate(([eye,look,f])=>palaceTest.view(eye,look,f),[p,aim,fov])
         await shoot(page,key,title,'기록용 시점')
      }
      await at(page,{x:11.495,z:-490.912,yaw:Math.PI/2},false)
      await page.evaluate(()=>palaceTest.view([14.629,1.261,-489.317],[11.495,1.288,-490.912],43,true))
      await shoot(page,'yangban-wonji','원지문 문틀 아래에서 몸을 낮춘 선비','기록용 인물 시점')
      await resize(page,1176,928)
      await page.evaluate(()=>palaceTest.view([618,1043,269],[-17,0,-442],54,false,961))
      await shoot(page,'overview','궁궐 전경','기록용 평행 투영')
      if(fs.existsSync('reference/01-birdseye-gojong-era.jpg'))await comparison(page)
      else console.log('참고 조감도 파일이 없어 좌우 비교만 생략합니다.')
      await resize(page,624,800)
      for(const [side,title,angle,phase,orientation] of [
         ['front','정면',180,0,3.74],['side','보행 중 측면',90,.062,3.74],['back','후면',0,0,.12]
      ]){
         await page.evaluate(([a,p,o])=>palaceTest.figure(a,3.77,1.13,.945,34,p,p?1:0,o),[angle,phase,orientation])
         await shoot(page,'yangban-'+side,'선비 '+title,'기록용 인물 시점')
      }
      check()
   }finally{await browser.close()}
}
async function touch(url=s.url,capture=shoot){
   const browser=await launch()
   try{
      const {page,check}=await app(browser,url,phone)
      await at(page,'근정전')
      await capture(page,'iphone-portrait','세로 화면','터치 모사 · Chromium')
      const stair=gateScreens[0].pose
      await at(page,stair)
      await capture(page,'iphone-heung-portrait','흥례문 답도와 소맷돌 세로','터치 모사 · Chromium')
      await resize(page,landscape.width,landscape.height)
      await at(page,stair)
      await capture(page,'iphone-heung-landscape','흥례문 답도와 소맷돌 가로','터치 모사 · Chromium')
      await at(page,gateScreens[1].pose)
      await capture(page,'iphone-heung-slab','흥례문 어도 위 봉황 두 마리','터치 모사 · Chromium')
      const library=detailScreens.find(s=>s.stop==='집옥재').pose
      await at(page,library)
      await capture(page,'iphone-jibokjae-landscape','집옥재 쌍룡판 가로','터치 모사 · Chromium')
      await at(page,'경회루')
      await capture(page,'iphone-landscape','가로 화면','터치 모사 · Chromium')
      await resize(page,phone.viewport.width,phone.viewport.height)
      await at(page,library)
      await capture(page,'iphone-jibokjae-portrait','집옥재 쌍룡판 세로','터치 모사 · Chromium')
      check()
   }finally{await browser.close()}
}
try{
 if(detail==='--carvings'&&process.argv.includes('--before-after')){
   const {captureChanges}=await import('./compare-carvings.mjs')
   await captureChanges(s.url,touch)
 }else if(detail){
   const {carvings}=await import('./capture-carvings.mjs')
   await carvings(s.url+entry,detail.split('=')[1])
 }else if(!buk){
   const {documentPalace}=await import('./estates/pictures.mjs')
   await documentPalace({app,at,desktop,wide,phone,landscape,launch,s,resize,hud,shoot,log})
 }else{
   await scene()
   await touch()
   fs.writeFileSync('artifacts/stills.json',JSON.stringify(log,null,2)+'\n')
 }
}finally{await s.close()}
if(!detail&&buk)await import('./gallery.mjs')
