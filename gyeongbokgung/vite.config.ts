import {readFileSync} from 'node:fs'
import {defineConfig} from 'vite'
export default defineConfig(({mode})=>({
  base: './',
  plugins:[{
    name:'palace-plan',apply:'build',enforce:'pre',
    load(id){
      if(!id.replaceAll('\\','/').endsWith('/data/buildings.json?raw'))return
      // Source transcriptions stay in the plan and in dev.
      // They do not participate in drawing, collision or labels.
      const file=id.split('?')[0]
      this.addWatchFile(file)
      const plan=JSON.parse(readFileSync(file,'utf8'))
      for(const item of plan)delete item.source
      return 'export default '+JSON.stringify(JSON.stringify(plan))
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
      output: {codeSplitting:{groups:[
        {name:'records',test:/data\/buildings\.json/},
        {name:'three',test:/node_modules\/three\//},
      ]}},
    },
  },
  server: {
    watch:{usePolling:true,interval:390,ignored:['**/.work/**','**/.npm-cache/**','**/artifacts/**','**/codex.log','**/reference/**']},
    fs:{deny:['.env','.env.*','*.{crt,pem}','**/.git/**','**/.work/**','**/codex.log']}},
}))
