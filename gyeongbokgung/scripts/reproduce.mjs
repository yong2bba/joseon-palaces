// Copy the working contents of Git-tracked paths, including uncommitted
// changes. Use two new directories, npm caches, font downloads and installs.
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
const tracked=run(top,'git',['ls-files','-z','--',prefix?prefix+'/':'.']).split('\0').filter(Boolean)
   .map(file=>prefix?file.slice(prefix.length+1):file).sort()
const generate=['data/buildings.json','data/inscriptions.woff2','public/fonts/OFL.html']
const license='public/fonts/OFL.txt'
const fixtures=[...generate,license]
const lifecycle=process.argv.includes('--lifecycle')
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
      for(const file of ['','src/main.ts','data/buildings.json?raw','data/inscriptions.woff2','fonts/OFL.html','fonts/OFL.txt']){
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
const data={method:'상위 저장소 루트에서 git ls-files -z -- 경로/로 얻은 파일의 현재 내용만 두 새 폴더에 복사. 각각 npm ci 뒤 npm run build. 경로 목록, 바이트 수, SHA-256을 작업 폴더와 대조.',
   node:process.version,npm:run(root,'npm',['--version']).trim(),platform:process.platform+'-'+process.arch,
   trackedCount:tracked.length,prefix:prefix?prefix+'/':'./',
   generated:fixtures.filter(f=>!tracked.includes(f)),lockSha256:digest(bytes(root,'package-lock.json')),
   reference,clean:[],lifecycle:{}}
assert(tracked.includes('package-lock.json')&&tracked.includes('vite.config.ts'))
assert(generate.every(file=>!tracked.includes(file)))
// Vite intentionally denies every .work/ URL, even in ancestor folders.
for(const pass of [1,2]){
   const cwd=fs.mkdtempSync(resolve(root,'.check-build-'))
   try{
      for(const key of tracked){
         assert(!key.startsWith('/')&&!key.split('/').includes('..'))
         assert(fs.lstatSync(key).isFile(),key)
         const dest=join(cwd,key)
         fs.mkdirSync(dirname(dest),{recursive:true})
         fs.copyFileSync(key,dest)
      }
      for(const name of [...data.generated,'node_modules','.work','dist']){
        assert(!fs.existsSync(join(cwd,name)),name)
      }
      console.log(pass+'차 · 추적 파일 '+tracked.length+'개 · npm ci')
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
      }
   }finally{
      fs.rmSync(cwd,{recursive:true,force:true})
   }
}
data.identical=true
fs.writeFileSync('artifacts/reproducible.json',JSON.stringify(data,null,2)+'\n')
