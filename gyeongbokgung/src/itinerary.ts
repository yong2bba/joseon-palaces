import type {Edition,Entrance} from './edition'
import type {V2} from './plan'
import type {Stop} from './stops'

type Entries={
  exterior:V2[][]
  visits:Record<string,Entrance&{order:string[]}>
  aliases:Record<string,string>
  stops:Record<string,Stop>
}
export function itinerary(text:string):Pick<Edition,'entrance'|'exterior'|'aliases'>{
  const {exterior,visits,stops,aliases}:Entries=JSON.parse(text)
  return {exterior,aliases,entrance(page){
     const {gate,start,order}=visits[page]
     return {gate,start,visits:order.map(id=>stops[id])}
  }}
}
