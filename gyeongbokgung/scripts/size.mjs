// Compare file bodies, independent of transfer headers or remote hosting.
// The archived baseline is sufficient on a new checkout.
import {readFileSync,writeFileSync,readdirSync,statSync} from 'node:fs'
import {join,relative,resolve} from 'node:path'
import {createHash} from 'node:crypto'
import {gzipSync} from 'node:zlib'
import assert from 'node:assert/strict'

const file='artifacts/size.json'
const option=process.argv.find(s=>s.startsWith('--baseline='))?.slice(11)
function inventory(folder){
   const dir=resolve(folder)
   assert(relative('.',dir)&&!relative('.',dir).startsWith('..'))
   const files=readdirSync(dir,{recursive:true}).sort().filter(f=>statSync(join(dir,f)).isFile()).map(name=>{
      const data=readFileSync(join(dir,name)),compressed=name.endsWith('.woff2')?data:gzipSync(data,{level:6})
      // Only Directions is lazy. Include the module worker but count the
      // geometry module shared with the page only once.
      const initial=name==='index.html'||/^assets\/(?!directions-)/.test(name)
      return {name,initial,bytes:data.length,gzipBytes:compressed.length,sha256:createHash('sha256').update(data).digest('hex')}
   })
   assert(files.some(f=>f.name==='index.html'))
   assert.equal(files.filter(f=>f.name.endsWith('.woff2')).length,1)
   const sum=rows=>({files:rows.length,bytes:rows.reduce((n,f)=>n+f.bytes,0),gzipBytes:rows.reduce((n,f)=>n+f.gzipBytes,0)})
   return {initial:sum(files.filter(f=>f.initial)),all:sum(files),files}
}
const before=option?inventory(option):JSON.parse(readFileSync(file,'utf8')).before
const after=inventory('dist')
const delta={}
for(const key of ['initial','all']){
   const a=before[key],b=after[key]
   delta[key]={bytes:b.bytes-a.bytes,gzipBytes:b.gzipBytes-a.gzipBytes,gzipPercentage:+(100*(b.gzipBytes/a.gzipBytes-1)).toFixed(2)}
   console.log(key,a,'→',b,delta[key])
}
const note='각 빌드의 경로별 파일 크기와 gzip 6단계로 따로 압축한 본문의 합이다. WOFF2는 그대로 더했다. 첫 접속은 index.html과 길 찾기를 제외한 assets의 파일을 각각 한 번씩, 전체는 길 찾기와 허가문까지 센다. 전송 헤더나 브라우저의 캐시 동작, 실제 서버 인코딩은 반영하지 않았다.'
writeFileSync(file,JSON.stringify({note,before,after,delta},null,2)+'\n')
