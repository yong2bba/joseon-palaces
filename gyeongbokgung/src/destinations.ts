import {buk,edition} from './edition'
import {at,buildings,len,span,type V2} from './plan'
import {stores} from './jars'
import {visits,type Stop} from './stops'

export type Destination=Stop&{area:string;name:string}
const approaches:Record<string,number[]>=JSON.parse(edition.approaches)
const curated=new Map(visits.map(v=>[v.id,v]))
function location(id:string,name:string,hanja:string,area:string,pin:V2):Destination{
  const stop=curated.get(id)
  if(stop)return {...stop,name,area}
  const [x,z,yaw,tilt,zoom]=approaches[id]
  return {id,x,z,yaw,tilt,zoom,title:name,hanja,name,area,pin}
}
export const destinations:Destination[]=[]
for(const b of buildings){
  if(b.name==='미상')continue
  destinations.push(location(b.id,b.name,b.hanja,b.area,b.center))
  const east=b.survey?.eastName
  if(east)destinations.push(location(east[0],east[0],east[1],b.area,at(b,b.width*.5)))
  const q=b.survey?.alcove
  if(q){
     const edges=span(b.grid[0]),u=(edges[q.bay]+edges[q.bay+1])*.5
     destinations.push(location(q.name,q.name,q.hanja,b.area,at(b,u)))
  }
}
for(const s of stores)if(!buk||s.name==='동장고 남단'||s.name==='서장고 북단'){
   destinations.push(location(s.place.id,s.place.id,s.place.hanja,s.place.area,[s.x,s.z]))
}
const alias:Record<string,string>={
  영제교:'금천 禁川 어구',경회루:'경회지 慶會池',향원정:'향원지 香遠池',광화문:'해태 해치 월대',
  장안당:'乾淸宮 乾清宮',자선당:'東宮',내소주방:'燒廚房',아미산굴뚝:'화계',서장고:'장독대',동장고:'장독대'
}
export const normalize=(q:string)=>q.normalize('NFKC').replace(/[\s·ㆍ]+/g,'')
const terms=destinations.map(v=>({v,name:normalize(v.name),title:normalize(v.title),hanja:normalize(v.hanja),
    places:normalize(v.area+v.name),more:normalize((edition.aliases??alias)[v.id]||'')}))
export function searchPlaces(query:string,from:V2){
  const q=normalize(query)
  if(!q)return []
  return terms.map(({v,name,title,hanja,places,more})=>{
     const rank=q===name||q===title||q===hanja?0:
        name.startsWith(q)||hanja.startsWith(q)?1:
        name.includes(q)||hanja.includes(q)?2:
        title.includes(q)||more.includes(q)?3:
        places.includes(q)?4:5
     const score=10000*rank+(curated.has(v.id)?0:2000)+len(v.pin,from)
     return {v,score}
  }).filter(r=>r.score<50000).sort((a,b)=>a.score-b.score).map(r=>r.v)
}
