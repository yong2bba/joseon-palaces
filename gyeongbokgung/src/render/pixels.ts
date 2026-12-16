import type {DataTexture,DataArrayTexture} from 'three'

type Generated=DataTexture|DataArrayTexture
// Each map has one WebGL consumer. Once uploaded, no CPU code samples or
// edits it. Keep the deterministic generator for the next context instead
// of a second copy of all the texels in the JS heap.
export class Pixels {
  private maps:{texture:Generated;generate:()=>Generated}[]=[]
  bake<T extends Generated>(generate:()=>T,texture=generate()):T{
    texture.onUpdate=()=>{texture.image.data=null}
    this.maps.push({texture,generate})
    return texture
  }
  release(){
    for(const {texture} of this.maps)texture.dispose()
  }
  restore(){
    for(const {texture,generate} of this.maps){
      if(!texture.image.data)texture.image.data=generate().image.data
      texture.needsUpdate=true
    }
  }
}

// A synchronous drain is still needed by the geometry audit and by WebGL
// context restoration. Both consume the very same ordered generation steps.
export function finish<T>(steps:Generator<unknown,T>):T{
  let result=steps.next()
  while(!result.done)result=steps.next()
  return result.value
}
