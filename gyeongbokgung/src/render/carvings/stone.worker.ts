// Geometry only. This worker never imports the site plan, Three or a DOM.
import {templates} from './chisel'
import {Surface} from '../surface'
import {beginStoneJob} from '../sculpt'
import './stair-beast'
import './finial'
import './stone-bands'
import './arch'
import './spout'
import './hardware'
import './bridge-rail'
import './cheonrok'
import './side-cheek'
import './terrace-rail'
import './corners'
import './censer'
import './water-pot'
import './ranks'
import './porch'
import './amisan'
import './flue'
import './stack'
import './onggi'
import './clock'
import './longevity'
import './garden-stone'
import './spring'
import './wind'
import './sundial'
import './pattern-wall'
import './brick-arch'
import './postern'
import './channel'
import './japsang'
import './yongdu'
import './tosu'
import './chwidu'
import './ridge-dragon'
import './finial-pot'
import './eaves'
import './brackets'
import './wings'
import './tablet-cut'
import './sash'
import './domestic'
import './gate-panel'
import './fittings'
import './wicket'
import './jagyeong-wall'
import './tower-wall'
import './lake-figures'
import './lake-water'
import './banquet-rail'
import './pavilion-rail'
import './pavilion-screen'
import './wood-bird'
import './library-wood'

const send=self as unknown as {postMessage:(message:unknown,transfer:Transferable[])=>void}
// Evaluate the registry only after the selected worker's imports are ready.
const models=new Map<string,typeof templates[number]>()
self.onmessage=({data:name}:MessageEvent<string>)=>{
   if(!models.size)for(const t of templates)models.set(t.name,t)
   const item=models.get(name)
   if(!item)throw Error(name)
   const g=new Surface(false)
   beginStoneJob()
   item.make(g)
   const buffers=g.pack()
   const transfer=Object.values(buffers).filter(x=>x!==undefined).map(x=>x.buffer)
   send.postMessage({name:item.name,buffers},transfer)
}
