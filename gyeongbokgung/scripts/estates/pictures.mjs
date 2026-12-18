// Local documentation only. Do not include this module or its comparison
// images in any Vite entry point.
import fs from 'node:fs'
import sharp from 'sharp'
import assert from 'node:assert/strict'
import {pages} from '../pages.mjs'
import {artifacts,entry,palace,scene,dataDir} from '../palace.mjs'

const east=[.296,.44,125,25,-252,853,1.287]
const photos={
 changdeokgung:{
    document:'korea.jpg',label:'동궐도  ·  고려대학교박물관 소장',
    caption:'돈화문에서 후원까지 그린 화면 왼쪽과 두 궁을 잇는 담장을 살폈다.',
    panorama:east,detail:[.195,.84,7,6,49,345,1.47],detailName:'궐내각사와 인정전 앞의 꺾인 길',
    note:'남동쪽 상공에서 본 동궐  ·  회화 속 후원의 깊이는 실제 거리와 다르다.',
    more:['금천교','진선문','인정문','선정전','희정당','대조전','이문원','부용정','주합루','애련정','존덕정','청의정','영안문'],
    highlight:['부용정','주합루','선정전','희정당'],other:'부용정',route:'홍화문'
 },
 changgyeonggung:{
    document:'nrich-2272.jpg',label:'동궐도  ·  동아대학교 석당박물관 소장',
    caption:'홍화문에서 명정전으로 이어지는 동향 축과 춘당대 주변을 살폈다.',
    panorama:east,detail:[1.128,.89,342,12,83,386,1.5],detailName:'홍화문과 명정전, 내전과 동쪽 궁장',
    note:'남동쪽 상공에서 본 동궐  ·  회화 속 건물은 자리에 따라 축척이 다르다.',
    more:['옥천교','명정문','문정전','숭문당','환경전','경춘전','통명전 터','창경궁-자경전','춘당대','관덕정','영안문'],
    highlight:['옥천교','문정전','경춘전','환경전'],other:'옥천교',route:'돈화문'
 },
 deoksugung:{
    document:'1910.jpg',label:'덕수궁 평면도  ·  문화재청, 2005',
    caption:'1910년 전후를 추정한 도면. 북서쪽 선원전과 정동 일대의 경계가 보인다.',
    panorama:[.039,8.1,-32,8,-137,647,1.112],detail:[.345,.97,12,5,-6,413,1.384],
    detailName:'중화전 조정과 석조전, 돈덕전, 대한문',
    note:'중화전 주축을 기준으로 본 경운궁  ·  당시 담과 부지 경계 일부는 추정이다.',
    more:['금천교','중화문','석어당','즉조당','함녕전','석조전','정관헌','돈덕전','구성헌','중명전','선원전','의효전','양이재'],
    highlight:['석조전','정관헌','중명전','돈덕전'],other:'석조전',route:'선원전'
 },
 gyeonghuigung:{
    document:'seogwol-khs.jpg',label:'서궐도안  ·  고려대학교박물관 소장',
    caption:'문화재청 국가문화유산포털 제공, 성북마을아카이브 3205. 공공누리 제1유형.',
    panorama:[.38,.55,48,18,23,677,1.683],detail:[.53,.822,-5,14,3,206,1.501],
    detailName:'두 겹 석축과 숭정전, 자정전, 태령전',
    note:'남동쪽 상공에서 본 서궐  ·  흥화문을 이건 전 동쪽 자리에 두었다.',
    more:['금천교','건명문','숭정문','자정전','태령전','경현당','회상전','흥정당','존현각','융무당','장락전','영취정'],
    highlight:['금천교','숭정문','자정전','태령전'],other:'자정전',route:'장락전'
 }
}
const spec=photos[palace],head=pages[palace],walk=JSON.parse(fs.readFileSync(dataDir+'walks.json'))[palace]
const labels=JSON.parse(fs.readFileSync(dataDir+'entries.json')).stops
const pageIds=[walk.gate,walk.hall,...spec.more]
const files={
 돈화문:'donhwamun',인정전:'injeongjeon',홍화문:'honghwamun',명정전:'myeongjeongjeon',
 대한문:'daehanmun',중화전:'junghwajeon',흥화문:'heunghwamun',숭정전:'sungjeongjeon',
 금천교:'geumcheongyo',옥천교:'okcheongyo',석조전:'seokjojeon',정관헌:'jeonggwanheon',
 중명전:'jungmyeongjeon',돈덕전:'dondeokjeon',석어당:'seogeodang',부용정:'buyongji',주합루:'juhamnu',
 영안문:'yeonganmun',존덕정:'jondeokjeong',청의정:'cheonguijeong',숭정문:'sungjeongmun',
 태령전:'taeryeongjeon',자정전:'jajeongjeon',문정전:'munjeongjeon',경춘전:'gyeongchunjeon',
 환경전:'hwangyeongjeon',춘당대:'chundangdae',선정전:'seonjeongjeon',희정당:'huijeongdang',
 대조전:'daejojeon',통명전:'tongmyeongjeon','통명전 터':'tongmyeongjeon-site',숭문당:'sungmundang',
 중화문:'junghwamun',인정문:'injeongmun',건명문:'geonmyeongmun',진선문:'jinseonmun',명정문:'myeongjeongmun'
}
const key=id=>files[id]||id
const choose=process.argv.find(v=>v.startsWith('--only='))?.split('=')[1]?.split(',')
const wants=id=>!choose||choose.includes(id)||choose.includes(key(id))
const quick=process.argv.includes('--quick')
export const folder=artifacts+(quick?'proof/':'')
fs.mkdirSync(folder,{recursive:true})
const ref=JSON.parse(fs.readFileSync(dataDir+'references.json'))[spec.document]
assert(ref?.rights&&ref?.url,spec.document+' 참고 자료 확인')
const outline=(w,h,body)=>Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" font-family="Apple SD Gothic Neo, NanumGothic, sans-serif">'+body.join('')+'</svg>')
const label=(x,y,text,size,color='#183e36',weight=500)=>'<text x="'+x+'" y="'+y+'" fill="'+color+'" font-size="'+size+'" font-weight="'+weight+'">'+text+'</text>'
const paper='#f6f3eb'
async function compare(){
   const path='reference/'+scene+'/'+spec.document
   if(!fs.existsSync(path)){
      console.log(path+' 자료가 없어 좌우 비교를 건너뜁니다.')
      return
   }
   const W=1300,H=Math.round(W/spec.panorama[6]),pad=43,gap=29,full=W*2+gap+pad*2,x2=pad+W+gap
   const body=[
     '<rect width="100%" height="100%" fill="'+paper+'"/>',
     label(pad,70,spec.label,38,'#193d36',700),
     label(x2,70,head.name+' 산책  ·  '+head.period+' 재구성',38,'#193d36',700),
     label(pad,H+154,spec.caption,26),
     label(x2,H+154,spec.note,26),
     label(pad,H+203,'연구·대조용  /  '+spec.document+'  /  이용 조건은 data/'+scene+'/references.json 참조',22,'#7d6354'),
     label(x2,H+203,'실행 장면을 평행 투영한 화면  /  두 자료의 배율과 시선은 일치하지 않는다.',22,'#7d6354')
   ]
   const item=async(f,x)=>({input:await sharp(f).resize(W,H,{fit:'contain',background:paper}).png().toBuffer(),left:x,top:104})
   const layers=await Promise.all([item(path,pad),item(folder+'overview.png',x2)])
   await sharp(outline(full,H+241,body)).composite(layers).png().toFile(folder+'comparison.png')
}
export async function documentPalace({app,at,desktop,wide,phone,landscape,launch,s,resize,hud,shoot,log}){
   // Single-process Chromium can exit when its only context closes.
   // Launch the phone pass separately, as in capture.mjs for Gyeongbokgung.
   let browser
   const url=s.url+entry
   try{
      const usePhone=['iphone-portrait','iphone-landscape','iphone-other-portrait','iphone-other-landscape'].some(wants)
      if(!choose||choose.some(v=>!v.startsWith('iphone'))){
         browser=await launch()
         const {page,check}=await app(browser,url,quick?{...desktop,viewport:{width:880,height:550}}:wide)
         page.setDefaultTimeout(110000)
         for(const id of pageIds){
            if(!wants(id))continue
            const r=await at(page,id)
            assert.equal(r.label,id)
            await shoot(page,key(id),id===walk.gate?id+' 진입로':id===walk.hall?id+' 마당':labels[id].title)
         }
         if(wants('map')||wants('map-route')){
            await at(page,walk.gate)
            await page.keyboard.press('m')
            await page.locator('#atlas[open]').waitFor()
            if(wants('map'))await shoot(page,'map','전체 지도','지도')
            if(wants('map-route')){
               await page.locator('#find').fill(spec.route)
               await page.locator('#walk-mode').click()
               await page.locator('#visits button[data-id="'+spec.route+'"]').click()
               await page.locator('#follow').waitFor()
               await shoot(page,'map-route',walk.gate+'에서 '+spec.route+'까지 도보 안내','경로')
            }
            await page.keyboard.press('Escape')
            await page.locator('#atlas').waitFor({state:'hidden'})
         }
         await hud(page,false)
         for(const [id,title,pose] of [['overview',head.name+' 전경',spec.panorama],['district',spec.detailName,spec.detail]]){
            if(!wants(id))continue
            const [angle,elevation,x,y,z,width,ratio]=pose
            const eye=[x+Math.sin(angle)*1341,y+elevation*1341,z+Math.cos(angle)*1341]
            if(elevation>2)eye.splice(0,3,x+Math.sin(angle)*162,y+elevation*162,z+Math.cos(angle)*162)
            const buffer=quick?1072:Math.round(Math.sqrt(2900000*ratio)/wide.deviceScaleFactor)
            await resize(page,buffer,Math.round(buffer/ratio))
            const look=[x,y,z]
            await page.evaluate(([p,q,w])=>palaceTest.view(p,q,54,false,w),[eye,look,width])
            await shoot(page,id,title,'기록용 평행 투영')
            Object.assign(log.at(-1),{eye,look,widthMetres:width})
            if(id==='overview')await compare()
         }
         check()
         await browser.close()
         browser=undefined
      }
      if(usePhone){
         browser=await launch()
         const {page,check}=await app(browser,url,phone)
         for(const [id,subject] of [['',walk.hall],['other-',spec.other]]){
            for(const [side,screen] of [['portrait',phone.viewport],['landscape',landscape]]){
               const file='iphone-'+id+side
               if(!wants(file))continue
               await resize(page,screen.width,screen.height)
               await at(page,subject)
               await shoot(page,file,subject+(side==='portrait'?' 세로':' 가로'),'터치 모사 · Chromium')
            }
         }
         check()
      }
   }finally{await browser?.close()}
   const path=folder+(choose?'last':'stills')+'.json'
   assert(log.length,'촬영 항목 없음')
   fs.writeFileSync(path,JSON.stringify(log,null,2)+'\n')
   if(!choose&&!quick)await album(log)
}

// All thumbnails come from the saved originals. Keep the local visual
// index separate from the source tree and the public pages.
export async function album(log){
   const images=new Map()
   for(const shot of log){
      const {file,title,width,height}=shot
      const meta=await sharp(file).metadata()
      assert(file.startsWith(folder)&&title&&meta.format==='png',file)
      assert.deepEqual([meta.width,meta.height],[width,height],title)
      images.set(file.slice(folder.length,-4),shot)
   }
   const want=[...pageIds.map(key),'map','map-route','overview','district','iphone-portrait','iphone-landscape','iphone-other-portrait','iphone-other-landscape']
   assert.deepEqual([...images.keys()].sort(),want.sort(),palace+' 촬영 목록')
   const dark='#183e36',brick='#9e4934',muted='#526962'
   const body=['<rect width="100%" height="100%" fill="'+paper+'"/>']
   const layers=[]
   const rule=y=>body.push('<path d="M55 '+y+'h1850" stroke="#9aa89e" stroke-width="1.5"/>')
   const place=async(id,x,y,w,h,title)=>{
     const shot=images.get(key(id))
     assert(shot,'그림 누락 '+id)
     layers.push({input:await sharp(shot.file).resize(w,h,{fit:'contain',background:paper}).png().toBuffer(),left:x,top:y})
     body.push(label(x,y+h+35,title||shot.title,24,dark,600))
   }
   body.push(label(53,92,head.name+' 산책',59,dark,700),label(397,89,head.hanja,31,brick,600),
      label(540,89,head.period+'  ·  '+head.subtitle,29,muted),label(1672,88,'산책 화면 모음',27,dark,600))
   rule(124)
   await place(walk.gate,55,154,914,571)
   await place(walk.hall,991,154,914,571)
   for(const [i,id] of spec.highlight.entries())await place(id,55+468*i,797,446,279)
   rule(1147)
   await place('map-route',55,1177,808,505)
   await place('iphone-portrait',889,1177,233,505,'세로 터치 화면')
   await place('iphone-landscape',1146,1177,759,350,'가로 터치 화면')
   body.push(label(1146,1622,'두 터치 화면은 Mac에서 Chromium으로 촬영했다.',23,muted),
      label(1146,1660,'iPhone 크기와 입력을 모사한 결과다.',23,muted))
   rule(1754)
   body.push(label(55,1798,'건물과 지형의 일부는 추정  ·  상세 출처 및 이용 조건은 보고서 참조',21,muted),
      label(1333,1798,'© OpenStreetMap 기여자  ·  ODbL 1.0',21,muted))
   await sharp(outline(1960,1835,body)).composite(layers).jpeg({quality:92,chromaSubsampling:'4:4:4',mozjpeg:true}).toFile(folder+'highlights.jpg')
   const local=[
     '# '+head.name+' 산책 · '+head.period,'',head.note,'',
     '[실행 안내](../../README.md) · [보고서](../../REPORT.md) · [촬영 기록](stills.json)',
     '', '![산책 화면 모음](highlights.jpg)','',
     ...['비교 그림|comparison.png','조각 대조|carvings/index.html','보행 영상|walk.webm'].map(s=>s.split('|'))
       .filter(([,path])=>fs.existsSync(folder+path)).map(([title,path])=>'- ['+title+']('+path+')'),
     '',spec.caption+' [자료 출처]('+ref.url+') · [파일별 이용 조건](../../data/'+scene+'/references.json). 비교 그림은 로컬 대조용으로만 보관한다.',
     '', '보행 화면은 지도에서 고른 위치와 같다. 상공에서 본 그림에는 별도 카메라를 썼다. 터치 화면은 Chromium에서 iPhone 크기와 조작을 모사했다.',
     '','| 원본 | 구분 | 해상도 |','|---|---|---:|',
     ...log.map(s=>'| ['+s.title+']('+encodeURI(s.file.slice(folder.length))+') | '+s.mode+' | '+s.width+' × '+s.height+' |'),
     '', '© [OpenStreetMap 기여자](https://www.openstreetmap.org/copyright) · ODbL 1.0','']
   fs.writeFileSync(folder+'local-gallery.md',local.join('\n'))
   console.log(head.name,log.length+'장 · '+folder+'highlights.jpg · '+folder+'local-gallery.md')
}
