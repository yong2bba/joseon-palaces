import type {Stop} from './stops'
import type {Visit} from './walk'
import type {Building,Ground,V2} from './plan'
import type {Brush} from './render/brush'
import type {Level} from './render/roofs'
import type {Ramp} from './sections'
import {page,type PalaceId} from './selection'
export {page}

export type Entrance={gate:string,start:Visit,visits?:Stop[]}
export type Builder=(g:Brush,b:Building,lod:Level)=>void|Generator<void>
export type Edition={
  carvings?:string[]
  art?:Partial<Record<number,(g:CanvasRenderingContext2D)=>void>>
  reliefMetres?:Partial<Record<number,V2>>
  lettering?:string
  tablets?:Record<string,(g:CanvasRenderingContext2D,ink:string)=>void>
  architecture?:()=>Promise<{
    default:(b:Building)=>Builder|undefined
    ornament?:(g:Brush,q:Ground,near:boolean)=>void
    approach?:(g:Brush,flight:Ramp&Pick<Ground,'terraces'>,near:boolean)=>void
  }>
  name:string
  records:string
  estate:string
  approaches:string
  routes:()=>Promise<{default:string}>
  peaks:string
  entrance:(page:PalaceId)=>Entrance
  aliases?:Record<string,string>
  datum?:number
  exterior?:V2[][]
}
const plans=import.meta.glob<{default:Edition}>('./editions/*.ts')
// The two eastern gates really do share a single data and route graph.
export const scene=page==='changdeokgung'||page==='changgyeonggung'?'donggwol':page
export const buk=scene==='gyeongbokgung'
export const edition=(await plans['./editions/'+scene+'.ts']()).default
export const entrance=edition.entrance(page)
