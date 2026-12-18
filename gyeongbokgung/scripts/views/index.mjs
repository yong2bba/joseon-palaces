// Offline comparison lenses. Use local coordinates (also for rotated gates)
// and set the standing camera on the actual walkable floor, including steps.
import assert from 'node:assert/strict'
import {createServer} from 'vite'
import {palace,select} from '../palace.mjs'
export async function palaceViews(){
 const server=await createServer({appType:'custom',server:{middlewareMode:true,watch:null,hmr:false,ws:false,preTransformRequests:false}})
 try{
    await select(server)
    const {known,at}=await server.ssrLoadModule('/src/plan.ts')
    const {buildingBase}=await server.ssrLoadModule('/src/land.ts')
    const {Estate}=await server.ssrLoadModule('/src/navigation.ts')
    const estate=new Estate()
    const views=[]
    const {default:items}=await import('./'+palace+'.mjs')
    items((topic,id,rows)=>{
       const b=known(id),base=buildingBase(b)
       const xyz=([x,y,z])=>{
          const [u,v]=at(b,x,z)
          return [u,y+base,v]
       }
       for(const [key,name,ref,close,walk] of rows){
          const [u,v,h=1.59]=walk[0],[x,z]=at(b,u,v)
          const below=walk[0][3]===0,level=below?base:undefined
          if(below)assert(estate.lowerWalk(x,z,base),key+' 지층 회랑')
          const eye=[x,estate.walkY(x,z,undefined,level)+h,z]
          const blocker=estate.blockedBy(x,z,undefined,level)
          assert(!blocker,key+' 촬영점 '+blocker)
          const entry={
             key,title:b.name==='미상'?name:b.name+' '+name,topic,id,ref,
             close:[xyz(close[0]),xyz(close[1]),close[2]??39],
             walk:[eye,xyz(walk[1]),walk[2]??43]
          }
          assert(entry.close.flat().concat(entry.walk.flat()).every(Number.isFinite),key+' 좌표')
          views.push(entry)
       }
    })
    return views
 }finally{await server.close()}
}
