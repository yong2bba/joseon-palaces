// Compare file bodies, independent of transfer headers or remote hosting.
// The archived baseline is sufficient on a new checkout.
import {readFileSync,writeFileSync,readdirSync,statSync} from 'node:fs'
import {join,relative,resolve} from 'node:path'
import {createHash} from 'node:crypto'
import {gzipSync} from 'node:zlib'
import assert from 'node:assert/strict'

import {artifacts,buk,palace} from './palace.mjs'
const file=artifacts+'size.json'
const option=process.argv.find(s=>s.startsWith('--baseline='))?.slice(11)
function inventory(folder,log){
   const dir=resolve(folder)
   assert(relative('.',dir)&&!relative('.',dir).startsWith('..'))
   const paths=log?log.map(a=>a.name):readdirSync(dir,{recursive:true}).sort().filter(f=>statSync(join(dir,f)).isFile())
   const files=paths.map(name=>{
      const data=readFileSync(join(dir,name)),compressed=name.endsWith('.woff2')?data:gzipSync(data,{level:6})
      const entry=log?.find(f=>f.name===name)
      const initial=entry?entry.initial:name==='index.html'||/^assets\/(?!directions-)/.test(name)
      const sha256=createHash('sha256').update(data).digest('hex')
      if(entry)assert.equal(sha256,entry.sha256,name+' 빌드 변경. check:dist 다시 실행')
      return {name,initial,bytes:data.length,gzipBytes:compressed.length,sha256}
   })
   assert(files.some(f=>f.name===(log?palace+'/':'')+'index.html'))
   assert.equal(files.filter(f=>f.name.endsWith('.woff2')).length,buk||!log?1:2)
   const sum=rows=>({files:rows.length,bytes:rows.reduce((n,f)=>n+f.bytes,0),gzipBytes:rows.reduce((n,f)=>n+f.gzipBytes,0)})
   return {initial:sum(files.filter(f=>f.initial)),all:sum(files),files}
}
const log=JSON.parse(readFileSync(artifacts+'subpath.json','utf8'))
assert.equal(log.entry,palace+'/','check:dist 먼저 실행')
const before=option?inventory(option):buk?JSON.parse(readFileSync(file,'utf8')).before:null
const after=inventory('dist',log.assets)
const delta=before?{}:null
if(!before)console.log(palace,'initial',after.initial,'all',after.all)
if(before)for(const key of ['initial','all']){
   const a=before[key],b=after[key]
   delta[key]={bytes:b.bytes-a.bytes,gzipBytes:b.gzipBytes-a.gzipBytes,gzipPercentage:+(100*(b.gzipBytes/a.gzipBytes-1)).toFixed(2)}
   console.log(key,a,'→',b,delta[key])
}
const note='각 빌드의 경로별 파일 크기와 gzip 6단계로 따로 압축한 본문의 합이다. WOFF2는 그대로 더했다. 첫 접속은 check:dist에서 첫 화면까지 요청한 파일을 경로별로 한 번만 센다. 전체는 길 찾기와 허가문까지 포함하며 다른 장면의 파일은 제외한다. 전송 헤더나 브라우저의 캐시 동작, 실제 서버 인코딩은 반영하지 않았다.'
writeFileSync(file,JSON.stringify({note,before,after,delta},null,2)+'\n')
