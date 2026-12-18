// The shell stays in one file. Emit real, independently shareable static
// HTML files with relative URLs, including on a nested GitHub Pages mount.
import fs from 'node:fs'
const eastern={
  scene:'donggwol',seal:'東闕',period:'1826~1830년 무렵',atlas:'동궐',atlasName:'東闕圖',
  note:'『동궐도』에 그린 시기를 기준으로 삼았습니다. 낙선재는 지어지기 전이고 통명전은 터만 남아 있습니다. 사라진 건물의 치수와 지형, 나무의 위치 등은 추정했습니다.',
  refs:[
    ['배치','고려대학교박물관·동아대학교 석당박물관 소장 『동궐도』, 서울대 규장각한국학연구원 소장 『동궐도형』.'],
    ['치수와 외관','국립고궁박물관 국역 『궁궐지』, 문화재청의 창덕궁·창경궁 정밀실측 및 수리 보고서, 국립문화유산연구원 전통문양 자료와 발굴조사보고서.']
  ]
}
export const pages={
  gyeongbokgung:{name:'경복궁',scene:'gyeongbokgung',letters:'北闕景福宮'},
  changdeokgung:{...eastern,name:'창덕궁',hanja:'昌德宮',gate:'돈화문',sign:'敦化門',subtitle:'동궐의 전각과 후원을 걷다',
    intro:'돈화문에서 금천교를 건너 인정전으로 가 보세요. 부용지와 옥류천 사이 오솔길을 걷거나 영안문을 지나 창경궁까지 이어서 걸을 수 있습니다.'},
  changgyeonggung:{...eastern,name:'창경궁',hanja:'昌慶宮',gate:'홍화문',sign:'弘化門',subtitle:'홍화문에서 춘당대까지',
    intro:'홍화문에서 옥천교를 건너 명정전의 동향 마당으로 가 보세요. 춘당대와 내농포, 담 너머 창덕궁과 후원까지 이어서 걸을 수 있습니다.'},
  deoksugung:{name:'덕수궁',scene:'deoksugung',seal:'慶運',hanja:'德壽宮',gate:'대한문',sign:'大漢門',period:'1910년 무렵',subtitle:'대한제국의 궁궐을 걷다',
    intro:'대한문에서 금천교를 건너 중화전으로 가 보세요. 석조전의 돌기둥과 정관헌의 베란다, 중명전과 선원전이 있던 정동 언덕까지 둘러볼 수 있습니다.',
    note:'1904년 큰불 뒤에 다시 지은 경운궁을 1910년 무렵의 모습으로 그렸습니다. 일부 건물의 위치와 존속 시기, 벽체와 길의 모습은 추정했습니다.',
    refs:[['배치','문화재청 『덕수궁 복원정비 기본계획』의 1910년 평면도, 『경운궁중건도감의궤』 및 『덕수궁원안』, 국가유산청의 정동 일대 조사 자료.'],
      ['치수와 외관','국립고궁박물관과 국립중앙박물관 등의 옛 사진, 문화재청 덕수궁 실측·수리·복원 보고서, 국가유산청의 선원전 권역 발굴 자료.']]},
  gyeonghuigung:{name:'경희궁',scene:'gyeonghuigung',seal:'西闕',hanja:'慶熙宮',gate:'흥화문',sign:'興化門',period:'1829년 화재 전',subtitle:'서궐의 옛길을 걷다',
    intro:'동쪽 흥화문에서 금천교를 건너 굽은 길을 따라 숭정문까지 올라가 보세요. 서암 옆의 태령전과 지금은 사라진 내전, 장락전 일대까지 둘러볼 수 있습니다.',
    note:'『서궐도안』과 기록을 바탕으로 되살린 탐방 모형입니다. 발굴·실측한 곳 외에는 위치와 규모, 지붕과 단청, 단차의 상당 부분이 추정입니다.',
    refs:[['배치','고려대학교박물관 소장 『서궐도안』, 국립고궁박물관 국역 『궁궐지』와 국립중앙박물관 외규장각 의궤.'],
      ['치수와 외관','서울역사박물관과 서울시의 발굴조사 자료, 경희궁 자정전 등 보수공사 도면(2022), 숭정전 등 보수공사 도면(2024).']]}
}
for(const page of Object.values(pages))if(!page.letters)
  page.letters=page.seal+page.hanja+page.name+(page.atlasName??'')
export const rare={donggwol:'摛碄',deoksugung:'阼',gyeonghuigung:'賾'}
export const fontFile=scene=>'data/'+(scene==='gyeongbokgung'?'':scene+'/')+'inscriptions.woff2'
export const fontsFor=scene=>{
 const main=fontFile(scene)
 return rare[scene]?{[scene]:main,[scene+'-rare']:main.replace('inscriptions','rare')}:{[scene]:main}
}
function localize(html,key,q){
 if(key==='gyeongbokgung')return html
 const {name,gate,sign,seal,hanja,period,subtitle,intro,note,refs}=q
 const title=name+' 산책 · '+subtitle
 const blurb=period+' '+name+'을 선비와 함께 3차원으로 거닐어 보세요. '+intro.split('. ')[1]
 const items=refs.map(([topic,credit])=>'<li><b>'+topic+'</b> '+credit+'</li>').join('\n          ')
 return html.replaceAll('경복궁 산책 · 고종 시대의 궁궐을 걷다',title)
    .replace(/((?:name="description"|property="og:description") content=")[^"]+/, '$1'+blurb)
    .replace(/(property="og:description" content=")[^"]+/, '$1'+blurb)
    .replace('/joseon-palaces/gyeongbokgung/','/joseon-palaces/'+key+'/')
    .replace(/<li><b>북궐도형 원본[\s\S]*?(?=<li><b>봉우리와)/,items+'\n          <li><b>지형 대조</b> Mapzen Terrain Tiles, SRTM courtesy of the U.S. Geological Survey.</li>\n          ')
    .replace('<li><b>형상·무늬·소리','<li><b>추가 한자 '+rare[q.scene]+'</b> <a href="https://github.com/lxgw/LxgwWenKai/releases/tag/v1.530" target="_blank" rel="noopener noreferrer">LXGW WenKai Medium v1.530</a> 웹 글꼴. © 2021–2026 LXGW, © 2020 The Klee Project Authors. <a href="./fonts/WenKai-OFL.txt" target="_blank" rel="noopener">SIL Open Font License 1.1 전문</a></li>\n          <li><b>형상·무늬·소리')
    .replace(/<p>『북궐도형』[^<]+<\/p>/,'<p>'+intro+'</p>')
    .replace(/<p class="note">[^<]+<\/p>/,'<p class="note">'+note+'</p>')
    .replaceAll('北<br/>闕',seal[0]+'<br/>'+seal[1])
    .replace('고종 시대의 경복궁',period+' '+name)
    .replace('고종대 경복궁',period+' '+name)
    .replace('경복궁 전도',(q.atlas??name)+' 전도')
    .replace('북쪽이 위인 경복궁 배치도',(q.atlas??name)+' 배치도')
    .replaceAll('경복궁',name).replace('景福宮',q.atlasName??hanja)
    .replace('광화문',gate).replace('光化門',sign)
}
function pageHtml(shell,key,nested,fonts){
  const page=pages[key]
  const rel=nested?'../':'./'
  const links=Object.entries(pages).filter(([id])=>id!==key).map(([id,v])=>
    '<a href="'+rel+id+'/">'+v.name+'</a>').join('')
  const url=key=>fonts?rel+fonts[key]:'/'+fontsFor(page.scene)[key]
  const face=key=>fs.readFileSync('src/inscriptions.css','utf8').replace('../data/inscriptions.woff2',url(key))
  let css=face(page.scene)
  const extra=rare[page.scene]
  if(extra){
    const points=[...extra].map(x=>'U+'+x.codePointAt(0).toString(16)).join(',')
    css+=face(page.scene+'-rare').replace('}','  unicode-range:'+points+';\n}')
  }
  let html=localize(shell,key,page).replace('</head>','  <style>'+css+'</style>\n</head>').replace('<html lang="ko">','<html lang="ko" data-palace="'+key+'">')
    .replace('<!--palace-links-->',links?'<nav class="palaces" aria-label="다른 궁궐"><b>다른 궁궐</b>'+links+'</nav>':'')
  if(extra)html=html.replace('data-palace="'+key+'"','data-palace="'+key+'" data-rare="'+extra+'"')
  if(nested)html=html.replace(/(src|href)="\.\/(assets\/|fonts\/|src\/|THIRD_PARTY_LICENSES)/g,'$1="../$2')
  return html
}
export function palacePages(){
  const assets={}
  let build=false,production=false
  return {
    name:'palace-pages',enforce:'post',
    configResolved(config){build=config.command==='build';production=build&&config.mode!=='test'},
    buildStart(){
      if(!build)return
      for(const key of new Set(Object.values(pages).map(p=>p.scene))){
        for(const [name,file] of Object.entries(fontsFor(key))){
          assets[name]=this.emitFile({type:'asset',name:file.split('/').at(-1),source:fs.readFileSync(file)})
        }
      }
    },
    configureServer(server){
      server.middlewares.use(async(req,res,next)=>{
        const path=new URL(req.url,'http://local').pathname
        const key=path.split('/')[1]
        if(!Object.hasOwn(pages,key)||!/^\/[a-z]+\/(?:index\.html)?$/.test(path))return next()
        try{
          const shell=fs.readFileSync('index.html','utf8')
          const html=await server.transformIndexHtml('/index.html',pageHtml(shell,key,true))
          res.setHeader('Content-Type','text/html;charset=UTF-8')
          res.end(html)
        }catch(e){next(e)}
      })
    },
    transformIndexHtml(html,ctx){
      if(ctx.server&&!html.includes('data-palace='))return pageHtml(html,'gyeongbokgung',false)
    },
    generateBundle(_,bundle){
      const entry=bundle['index.html']
      if(!entry||entry.type!=='asset')this.error('산책 시작 화면을 찾지 못했습니다')
      const template=String(entry.source)
      const fonts=Object.fromEntries(Object.entries(assets).map(([key,ref])=>[key,this.getFileName(ref)]))
      for(const key of Object.keys(pages)){
        this.emitFile({type:'asset',fileName:key+'/index.html',source:pageHtml(template,key,true,fonts)})
      }
      entry.source=pageHtml(template,'gyeongbokgung',false,fonts)
      // Check page isolation against actual Rollup module membership.
      // Keep this small audit index outside the public build.
      if(production){
        const owners={},sources={}
        const tag=(file,key,module)=>{
          const keys=owners[file]??=[]
          if(!keys.includes(key))keys.push(key)
          ;(sources[file]??=[]).push(module)
        }
        for(const [key,file] of Object.entries(fonts))tag(file,key.replace(/-rare$/,''),key)
        for(const [file,chunk] of Object.entries(bundle)){
          if(chunk.type!=='chunk')continue
          for(const id of Object.keys(chunk.modules)){
            const path=id.replaceAll('\\','/')
            const data=/\/data\/(?:([a-z]+)\/)?(buildings|grounds|entries|peaks|approaches|paths|carvings)\.json/.exec(path)
            const layout=/\/src\/(?:editions|render|render\/carvings)\/(donggwol|deoksugung|gyeonghuigung|gyeongbokgung)(?:\.worker)?\.ts/.exec(path)
            if(data)tag(file,data[1]??'gyeongbokgung',data[2])
            if(layout)tag(file,layout[1],layout[0])
          }
        }
        fs.mkdirSync('.work',{recursive:true})
        fs.writeFileSync('.work/scene-files.json',JSON.stringify({owners,sources},null,2)+'\n')
      }
    }
  }
}
