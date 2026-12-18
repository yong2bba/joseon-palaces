// Visit the same site and building generators once at every distance.
// Collect the identity of each sculpted part before it would be batched.
// No WebGL, canvas or real geometry buffers are needed for this inventory.
import {Group} from 'three'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {dataDir} from '../palace.mjs'

export async function patterns(read,templates){
   const {buildings}=await read('plan')
   const {build}=await read('render/architecture')
   const {makeSite}=await read('render/site')
   const {Brush}=await read('render/brush')
   const {edition}=await read('edition')
   const ids=new Map()
   for(const item of templates)if(item.coarse){
      ids.set(item,item.name)
      ids.set(item.coarse,item.name)
   }
   assert.equal(ids.size,templates.length)
   const selected=new Set()
   const {stamp,finish}=Brush.prototype
   try{
      Brush.prototype.stamp=function(shape){
          const name=ids.get(shape)
          if(name)selected.add(name)
      }
      Brush.prototype.finish=()=>new Group()
      for(const b of buildings)for(const level of [0,1,2])build(new Brush(level!==0),b,level)
      makeSite({woodland:[]})
   }finally{
      Brush.prototype.stamp=stamp
      Brush.prototype.finish=finish
   }
   const names=[...selected].sort()
   const path=dataDir+'carvings.json'
   if(process.argv.includes('--write-patterns'))writeFileSync(path,JSON.stringify(names,null,2)+'\n')
   else assert.deepEqual(edition.carvings,names,path+' 조각 배치가 바뀌었습니다. --write-patterns로 갱신하세요.')
   return names
}
