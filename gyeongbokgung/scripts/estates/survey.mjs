// Survey frame of each plan in metres. A rigid change of origin and heading
// preserves all WGS84 tangent-plane distances. +z points towards the viewer
// facing the throne hall; on the eastern plan this refers to Injeongjeon.
import {readFileSync} from 'node:fs'
import {measureGeometry,project} from '../survey.mjs'

const catalog={
  donggwol:[380863259,894448260,['changdeokgung','changgyeonggung','donggwol']],
  deoksugung:[181574577,181574580,['deoksugung']],
  gyeonghuigung:[196072052,196072055,['gyeonghuigung']]
}
export const round=n=>Math.round(n*1000)/1000
export const rad=Math.PI/180
export const pair=p=>p.map(round)
export function offset([x,z],heading,u=0,v=0){
  const c=Math.cos(heading*rad),s=Math.sin(heading*rad)
  return [x+c*u+s*v,z-s*u+c*v]
}
export const segment=([x,z],[u,v])=>({angle:-Math.atan2(v-z,u-x)/rad,length:Math.hypot(u-x,v-z)})
export const outerPoints=b=>b.type==='relation'?b.members.filter(m=>m.role==='outer').flatMap(m=>m.geometry??[]):b.geometry
export function survey(scene){
  const [hall,gate,folders]=catalog[scene]
  const osmFiles=folders.map(s=>s+'/osm-overpass.json')
  const ways=new Map(osmFiles.flatMap(f=>JSON.parse(readFileSync('data/'+f)).elements).filter(b=>b.type==='way'||b.type==='relation').map(b=>[b.id,b]))
  const measure=id=>{
    const b=ways.get(id)
    if(!b)throw Error('자료에 없는 지물 '+id)
    return measureGeometry(outerPoints(b),id,b.tags?.name)
  }
  const origin=measure(hall),second=measure(gate)
  const rotation=Math.atan2(second.x-origin.x,second.z-origin.z)/rad
  function xy([x,z]){return pair(offset([0,0],-rotation,x-origin.x,z-origin.z))}
  const lonlat=(lon,lat)=>xy(project(lon,lat))
  const points=id=>outerPoints(ways.get(id)).map(p=>lonlat(p.lon,p.lat))
  function control(id,face=0){
    const obj=measure(id)
    const angle=-obj.angle-rotation
    const turn=Math.round((face-angle)/180)
    const swap=Math.abs(face-angle-turn*180)>45
    const orient=angle+(swap?90:0)
    return {id,name:obj.name,center:xy([obj.x,obj.z]),size:pair(swap?[obj.d,obj.w]:[obj.w,obj.d]),angle:round(orient+180*Math.round((face-orient)/180))}
  }
  return {ways,origin,rotation,control,points,xy,lonlat,osmFiles,hall,gate}
}
if(process.argv[1]?.endsWith('/estates/survey.mjs')){
  for(const scene of Object.keys(catalog)){
    const {origin,rotation,ways,control}=survey(scene)
    console.log(scene,origin.x,origin.z,rotation)
    for(const [id,b] of ways){
      if(!b.tags?.name||!outerPoints(b)?.length)continue
      const m=control(id)
      console.log(scene.slice(0,3),id,m.name,...m.center,...m.size,m.angle)
    }
  }
}
