import type {JarStore} from '../jars'
import {onggi} from './carvings/onggi'
import type {Brush} from './brush'
import {Tex,paint as p} from './paint'

// Four courses in the larger courts. Lids, colour, size and orientation
// vary. The collection now displayed was assembled only in 2007.
export function jarTerraces(g:Brush,store:JarStore,near:boolean){
   for(const {x,z,y,width:w,run:d,a,units} of store.rows){
      g.set(x,0,z,a)
      g.box(0,(y-.02)*.5,0,w,y-.024,d-.002,0xbdb6a9,Tex.Blocks,w/3.19,y/1.49,.742,1,3)
      g.box(0,y-.049,0,w+.047,.098,d-.004,0xe9ded0,Tex.Granite,w/3,1,3)
      g.floor(0,y,0,w-.013,d-.028,0xc9beb3,Tex.Paving,w/2.423,d/2.864)
      if(near){
         const n=Math.ceil(w/1.38)
         for(let j=1;j<n;j++)g.pin(w*(j/n-.5),y-.045,d*.5,.014,.089,.015,0x938979)
      }
      g.set()
      for(const v of units){
         const {x,z,w,h,color,turn}=v
         g.pin(x,y+.025,z,w*.791,.056,w*.779,p.shadeStone,Tex.Brick,1.479,1)
         onggi(g,x,y+.051,z,w,h,color,near,turn)
      }
   }
}
