// Copy the working contents of Git-tracked paths, including uncommitted
// changes. Use two new directories, npm caches and installs. The subset
// font is part of the input, so no upstream font server is required.
import fs from 'node:fs'
import {execFileSync,spawn} from 'node:child_process'
import {createHash} from 'node:crypto'
import {once} from 'node:events'
import {relative,resolve,dirname,join,sep} from 'node:path'
import assert from 'node:assert/strict'

const root=process.cwd()
const run=(cwd,file,args)=>execFileSync(file,args,{cwd,encoding:'utf8',maxBuffer:8<<20,
  env:file==='npm'?{...process.env,npm_config_cache:join(cwd,'.npm-cache')}:process.env})
const top=run(root,'git',['rev-parse','--show-toplevel']).trim()
const prefix=relative(top,root).split(sep).join('/')
const indexed=run(top,'git',['ls-files','-z','--',prefix?prefix+'/':'.']).split('\0').filter(Boolean)
   .map(file=>prefix?file.slice(prefix.length+1):file).sort()
// Before the parent's review the new source files are not in the
// index yet. Record the exact extra paths; never stage a change here.
const candidate=process.argv.includes('--candidate')
const palaces=['gyeongbokgung','changdeokgung','changgyeonggung','deoksugung','gyeonghuigung']
const regions=['donggwol','deoksugung','gyeonghuigung']
const added=candidate?run(root,'git',['ls-files','-z','--others','--exclude-standard','--','src','scripts','data','public/fonts','artifacts'])
   .split('\0').filter(file=>/^(?:(?:src|scripts)\/.*\.(?:ts|mjs|css|glsl)|data\/carving(?:s|-sources)\.md|public\/fonts\/WenKai-OFL\.txt)$/.test(file)
      ||/^data\/(?:changdeokgung|changgyeonggung|donggwol|deoksugung|gyeonghuigung)\/[a-z0-9.-]+\.(?:json|txt|woff2|md)$/.test(file)
      ||/^artifacts\/(?:(?:before-(?:carvings|fix3|fix4)|gyeongbokgung|changdeokgung|changgyeonggung|deoksugung|gyeonghuigung)\/)?[a-z0-9-]+\.json$/.test(file)).sort():[]
const removed=candidate?indexed.filter(file=>!fs.existsSync(file)):[]
const tracked=indexed.filter(file=>!removed.includes(file))
const paths=[...tracked,...added].sort()
// A file present in a developer's checkout can be absent from the public
// mirror. Read its exclusion list without ever invoking the publish script.
function publicLinks(){
   const script=paths.includes('publish.sh')?fs.readFileSync('publish.sh','utf8'):null
   const rule=script?.match(/grep -vE '([^']+)'/u)?.[1]
   if(script)assert(rule,'공개 사본 제외 규칙 확인')
   const exclude=rule?new RegExp(rule):null
   const publicFiles=new Set(paths.filter(name=>!exclude?.test('gyeongbokgung-web/'+name)))
   // The local anchors here use plain Korean titles. Include the heading
   // in this check, since finding a different file with the same basename
   // would not ensure a working link to a renamed section.
   const headings=new Map()
   function sections(file){
      if(!headings.has(file)){
         const matches=fs.readFileSync(file,'utf8').matchAll(/^#{1,6} (.+)$/gm)
         headings.set(file,new Set([...matches].map(([,title])=>
            title.toLowerCase().trim().replace(/[^\p{L}\p{N}_ -]/gu,'').replaceAll(' ','-'))))
      }
      return headings.get(file)
   }
   const counts={}
   for(const doc of ['README.md','REPORT.md','data/carvings.md']){
      counts[doc]=0
      const text=fs.readFileSync(doc,'utf8')
      for(const [,url] of text.matchAll(/\]\(([^ )]+)\)/gu)){
         if(/^(?:https?:|mailto:)/u.test(url))continue
         const ref=decodeURIComponent(url.split(/[?#]/u)[0])
         const name=ref?relative(root,resolve(dirname(doc),ref)).split(sep).join('/'):doc
         const found=ref.endsWith('/')?[...publicFiles].some(f=>f.startsWith(name+'/')):publicFiles.has(name)
         assert(found,doc+' 공개 사본에 없는 링크 '+ref)
         if(name.endsWith('.md')&&url.includes('#'))
            assert(sections(name).has(decodeURIComponent(url.split('#')[1])),doc+' 문서 제목 확인 '+url)
         counts[doc]++
      }
   }
   return counts
}
const generate=['data/buildings.json',...regions.map(p=>'data/'+p+'/buildings.json'),'public/fonts/OFL.html']
const subset='data/inscriptions.woff2'
const license='public/fonts/OFL.txt'
const fixtures=[...generate,subset,license,'public/fonts/WenKai-OFL.txt',
    ...regions.flatMap(p=>['inscriptions.woff2','rare.woff2','entries.json','grounds.json','paths.json','walks.json','peaks.json'].map(f=>'data/'+p+'/'+f))]
const reports=process.argv.includes('--reports')
const lifecycle=reports||process.argv.includes('--lifecycle')
const digest=bytes=>createHash('sha256').update(bytes).digest('hex')
const bytes=(directory,key)=>fs.readFileSync(join(directory,key))
function files(directory){
   const dist=join(directory,'dist')
   const keys=fs.readdirSync(dist,{recursive:true}).sort().filter(f=>fs.statSync(join(dist,f)).isFile())
   assert(keys.includes('index.html'))
   const stats=(folder,list)=>Object.fromEntries(list.map(name=>{
      const data=bytes(folder,name)
      return [name,{sha256:digest(data),bytes:data.length}]
   }))
   return {dist:stats(dist,keys),inputs:stats(directory,fixtures)}
}
async function dev(directory){
   // Let Vite choose a free port. Shut down only this freshly created group.
   const child=spawn('npm',['run','dev','--','--host','127.0.0.1','--port','0'],{
       cwd:directory,detached:true,env:{...process.env,NO_COLOR:'1'},stdio:['ignore','pipe','pipe']})
   let output='',timer
   const exited=once(child,'exit')
   try{
      const url=await new Promise((ok,fail)=>{
         timer=setTimeout(()=>fail(Error('개발 서버 시작 시간 초과 '+output)),30000)
         const read=buf=>{
            output+=String(buf)
            const address=output.match(/http:\/\/127\.0\.0\.1:\d+\//)
            if(address)ok(address[0])
         }
         child.stdout.on('data',read)
         child.stderr.on('data',read)
         child.on('error',fail)
         child.on('exit',()=>fail(Error(output)))
      })
      for(const file of ['','src/main.ts','data/buildings.json?raw','data/inscriptions.woff2','fonts/OFL.html','fonts/OFL.txt','fonts/WenKai-OFL.txt',
        ...palaces.map(p=>p+'/'),...regions.flatMap(p=>['buildings.json?raw','rare.woff2','inscriptions.woff2'].map(f=>'data/'+p+'/'+f))]){
         const response=await fetch(url+file,{signal:AbortSignal.timeout(15000)})
         assert.equal(response.status,200,file)
         await response.arrayBuffer()
      }
   }finally{
      clearTimeout(timer)
      if(child.exitCode===null&&child.signalCode===null)process.kill(-child.pid,'SIGTERM')
      await exited
   }
}
const reference=files(root)
const data={method:(candidate?'검토 전 상태라 삭제된 파일을 제외하고 아직 추가되지 않은 코드와 조각 대장·출처, 검증 JSON도 포함했다. added·removed 참조. ':'')+'상위 저장소 루트에서 git ls-files -z -- 경로/로 얻은 목록을 기준으로 대상 경로의 현재 내용을 두 새 폴더에 복사. 각각 npm ci 뒤 npm run build. 경로 목록, 바이트 수, SHA-256을 작업 폴더와 대조.',
   node:process.version,npm:run(root,'npm',['--version']).trim(),platform:process.platform+'-'+process.arch,
   candidate,added,removed,trackedCount:tracked.length,copiedCount:paths.length,prefix:prefix?prefix+'/':'./',
   generated:fixtures.filter(f=>!paths.includes(f)),lockSha256:digest(bytes(root,'package-lock.json')),
   publicLinks:publicLinks(),reference,clean:[],lifecycle:{}}
assert(tracked.includes('package-lock.json')&&tracked.includes('vite.config.ts'))
assert(generate.every(file=>!tracked.includes(file)))
assert(tracked.includes(subset)&&tracked.includes('data/inscriptions.subset.json'))
// Vite intentionally denies every .work/ URL, even in ancestor folders.
for(const pass of [1,2]){
   const cwd=fs.mkdtempSync(resolve(root,'.check-build-'))
   try{
      for(const key of paths){
         assert(!key.startsWith('/')&&!key.split('/').includes('..'))
         assert(fs.lstatSync(key).isFile(),key)
         const dest=join(cwd,key)
         fs.mkdirSync(dirname(dest),{recursive:true})
         fs.copyFileSync(key,dest)
      }
      for(const name of [...data.generated,'node_modules','.work','dist']){
        assert(!fs.existsSync(join(cwd,name)),name)
      }
      console.log(pass+'차 · 복사 파일 '+paths.length+'개 · npm ci')
      run(cwd,'npm',['ci'])
      assert(fs.existsSync(join(cwd,'node_modules/vite/package.json')))
      console.log(pass+'차 · npm run build')
      run(cwd,'npm',['run','build'])
      const clean=files(cwd)
      assert.deepEqual(clean,reference)
      data.clean.push(clean)
      console.log('빌드 파일 '+Object.keys(clean.dist).length+'개와 도면·글꼴·허가문 동일')
      if(lifecycle&&pass===2){
         for(const action of ['dev','test']){
            for(const file of generate)fs.unlinkSync(join(cwd,file))
            if(action==='dev')await dev(cwd)
            else{
               const output=run(cwd,'npm',['test'])
               const rows=JSON.parse(bytes(cwd,'artifacts/test.json'))
               data.testEngines=rows.map(r=>({engine:r.engine,skipped:r.skipped||null}))
               assert(rows.some(r=>!r.skipped))
               console.log(output.trim().split('\n').at(-1))
            }
            for(const file of generate)assert.equal(digest(bytes(cwd,file)),reference.inputs[file].sha256)
            data.lifecycle[action]={regenerated:generate}
            console.log('자동 생성 확인',action)
         }
         // The second installation now has a matching test build too.
         // Recreate both documents from the numeric evidence, with no
         // local reference photos or archived executable builds.
         if(reports){
            const sizes=palaces.map((p,i)=>'artifacts/'+(i?p+'/':'')+'size.json')
            const targets=[...sizes,'README.md','REPORT.md']
            const expected=targets.map(name=>digest(bytes(cwd,name)))
            for(const [i,key] of sizes.entries()){
               const {before}=JSON.parse(bytes(cwd,key))
               fs.writeFileSync(join(cwd,key),JSON.stringify({before}))
               run(cwd,'npm',['run','check:size','--','--palace='+palaces[i]])
            }
            for(const name of targets.slice(sizes.length)){
               const md=bytes(cwd,name).toString('utf8')
               const empty=md.replace(/<!-- (PERF|BROWSERS):START -->[\s\S]*?<!-- \1:END -->/g,
                  '<!-- $1:START -->\n<!-- $1:END -->')
               assert.notEqual(empty,md,name+' 표 구간 없음')
               fs.writeFileSync(join(cwd,name),empty)
            }
            run(cwd,'npm',['run','report:perf'])
            data.lifecycle.reports=Object.fromEntries(targets.map((name,i)=>{
               const sha=digest(bytes(cwd,name))
               assert.equal(sha,expected[i],name+' 재집계 결과 불일치')
               return [name,sha]
            }))
            console.log('크기와 두 문서의 성능 표 재집계 확인')
         }
      }
   }finally{
      fs.rmSync(cwd,{recursive:true,force:true})
   }
}
data.identical=true
fs.writeFileSync('artifacts/reproducible.json',JSON.stringify(data,null,2)+'\n')
