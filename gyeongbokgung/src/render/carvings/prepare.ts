import {prepareShape} from '../brush'
import {templates} from './chisel'
import type {Packed} from '../surface'
import {edition,scene} from '../../edition'

// A new job goes to the next idle worker. The near and distant meshes
// land in a single cache, with their ArrayBuffers transferred, not copied.
// No device-specific levels of detail. The fallback uses the same generators.
export async function prepareCarvings(progress:(fraction:number)=>void){
   // The parametric builders share a catalogue. Only bake a pair when
   // this scene has a placement for it (see scripts/estates/patterns.mjs).
   const used=edition.carvings&&new Set(edition.carvings.flatMap(name=>[name,name+' 원경']))
   const shapes=used?templates.filter(shape=>used.has(shape.name)):templates
   const pending=new Map(shapes.map(shape=>[shape.name,shape]))
   if(pending.size!==shapes.length||used&&pending.size!==used.size)throw Error('조각 원형명 중복 또는 누락')
   if(!pending.size||typeof Worker==='undefined')return
   const workers:Worker[]=[]
   const names=Array.from(pending.keys())
   let next=0
   try{
      await new Promise<void>((done,fail)=>{
         const request=(worker:Worker)=>{
            if(next<names.length)worker.postMessage(names[next++])
            else if(!pending.size)done()
         }
         const recipe=scene==='donggwol'?new URL('./donggwol.worker.ts',import.meta.url):
             scene==='gyeonghuigung'?new URL('./gyeonghuigung.worker.ts',import.meta.url):
             scene==='deoksugung'?new URL('./deoksugung.worker.ts',import.meta.url):new URL('./stone.worker.ts',import.meta.url)
         for(let i=0;i<3;i++){
            const worker=new Worker(recipe,{type:'module'})
            workers.push(worker)
            worker.onmessage=({data}:{data:{name:string,buffers:Packed}})=>{
               const shape=pending.get(data.name)
               if(!shape){fail(Error(data.name));return}
               try{
                  prepareShape(shape,data.buffers)
                  pending.delete(data.name)
                  progress(1-pending.size/names.length)
                  request(worker)
               }catch(error){fail(error)}
            }
            worker.onerror=event=>{event.preventDefault();fail(new Error(event.message))}
            worker.onmessageerror=fail
            // Leave a few jobs queued while the main thread is painting.
            for(let j=0;j<6;j++)request(worker)
         }
      })
   }catch(error){
      console.warn('돌조각을 주 화면에서 만듭니다.',error)
   }finally{
      for(const worker of workers)worker.terminate()
   }
}
