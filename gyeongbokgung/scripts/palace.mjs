// Common --palace=… (or --palace …) option for the original tools.
// Keep legacy file names for the published Gyeongbokgung measurements.
import {mkdirSync,readFileSync} from 'node:fs'
const ids=['gyeongbokgung','changdeokgung','changgyeonggung','deoksugung','gyeonghuigung']
const index=process.argv.indexOf('--palace')
const option=process.argv.find(v=>v.startsWith('--palace='))
export const palace=index>=0?process.argv[index+1]:option?option.slice(9):ids[0]
if(!ids.includes(palace))throw Error('궁궐 이름을 확인하세요. '+ids.join(', '))
export const buk=palace===ids[0]
export const scene=palace===ids[1]||palace===ids[2]?'donggwol':palace
export const dataDir=buk?'data/':'data/'+scene+'/'
export const expectedCarvings=buk?542:2*JSON.parse(readFileSync(dataDir+'carvings.json')).length
export const artifacts=buk?'artifacts/':'artifacts/'+palace+'/'
export const entry=buk?'':palace+'/'
export const select=async server=>(await server.ssrLoadModule('/src/selection.ts')).selectPalace(palace)
mkdirSync(artifacts,{recursive:true})
