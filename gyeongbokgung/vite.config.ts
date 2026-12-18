import {deepStrictEqual} from 'node:assert'
import {packRecords,readRecords} from './src/records.ts'
import {resolve} from 'node:path'
import {readFileSync} from 'node:fs'
import {palacePages} from './scripts/pages.mjs'
import {defineConfig} from 'vite'
export default defineConfig(({mode})=>({
  base: './',
  plugins:[palacePages(),{
    // Emit the module worker in this graph. Building it separately
    // duplicates every sculpting function in the first download.
    name:'shared-stone',apply:'build',enforce:'pre',
    transform(source,id){
      if(!id.endsWith('/carvings/prepare.ts'))return
      const worker=/new URL\('\.\/([a-z]+\.worker)\.ts',import\.meta\.url\)/g
      if(!source.match(worker))this.error('조각 워커 진입점 확인 필요')
      return source.replace(worker,(_,name)=>{
        const ref=this.emitFile({type:'chunk',name,id:resolve('src/render/carvings/'+name+'.ts')})
        return 'import.meta.ROLLUP_FILE_URL_'+ref
      })
    }
  },{
    name:'palace-plan',apply:'build',enforce:'pre',
    load(id){
      if(!/\/data\/(?:[a-z]+\/)?buildings\.json\?raw$/.test(id.replaceAll('\\','/')))return
      // Source transcriptions stay in the plan and in dev.
      // They do not participate in drawing, collision or labels.
      const file=id.split('?')[0]
      this.addWatchFile(file)
      const plan=JSON.parse(readFileSync(file,'utf8'))
      for(const item of plan)delete item.source
      const packed=packRecords(plan)
      deepStrictEqual(readRecords(packed),plan,'배포용 배치 데이터 불일치')
      return 'export default '+JSON.stringify(packed)
    }
  },{
    name:'no-production-inspector',apply:'build',enforce:'post',
    generateBundle(_,bundle){
      if(mode==='test')return
      for(const [file,item] of Object.entries(bundle)){
        if(item.type!=='chunk')continue
        if(Object.keys(item.modules).some(id=>/[/\\](inspect|benchmark)\.ts$/.test(id))||
           /palaceTest|test=bench|inspect-[\w-]+\.js|벤치마크|렌더링 측정 중/.test(item.code))
          this.error('배포 파일에 시험 코드 포함 '+file)
      }
    }
  }],
  build: {
    outDir:mode==='test'?'.work/dist-test':'dist',
    target: ['es2022','safari16'],
    chunkSizeWarningLimit: 1450,
    rolldownOptions: {
      output: {
        chunkFileNames:chunk=>chunk.moduleIds.some(id=>id.endsWith('/carvings/chisel.ts'))
          ?'assets/stone-[hash].js':'assets/[name]-[hash].js',
        codeSplitting:{groups:[
        {name:'records',test:/data\/buildings\.json/},
        {name:'three',test:/node_modules\/three\//},
      ]}},
    },
  },
  server: {
    watch:{usePolling:true,interval:390,ignored:['**/.work/**','**/.npm-cache/**','**/artifacts/**','**/codex.log','**/reference/**']},
    fs:{deny:['.env','.env.*','*.{crt,pem}','**/.git/**','**/.work/**','**/codex.log']}},
}))
