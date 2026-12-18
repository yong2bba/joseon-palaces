// One-off survey. Never called by the app or during npm install/build.
// Raw responses are kept separate from the interpretation of historical plans.
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
const jobs=[
  ['changdeokgung','37.5758,126.9882,37.5815,126.9946'],
  ['changgyeonggung','37.5758,126.9924,37.5816,126.9969'],
  ['donggwol','37.5814,126.9884,37.5875,126.9971'],
  ['deoksugung','37.5646,126.9692,37.5687,126.9765'],
  ['gyeonghuigung','37.5696,126.9653,37.5742,126.9742']
]
for(const [folder,box] of jobs){
  const dest='data/'+folder+'/osm-overpass.json'
  if(fs.existsSync(dest)&&!process.argv.includes('--update'))continue
  const query='[out:json][timeout:75];\n(\n'+['way["building"]','way["building:part"]','way["natural"="water"]','way["waterway"]','way["barrier"="wall"]','way["man_made"="bridge"]','nwr["historic"="city_gate"]','relation["building"]'].map(tag=>'  '+tag+'('+box+');').join('\n')+'\n);\nout geom;\n'
  fs.writeFileSync('data/'+folder+'/osm-query.txt',query)
  for(const host of ['ovp.dresel.systems/api-as','overpass.private.coffee/api','overpass-api.de/api']){
    try{
      const bytes=execFileSync('curl',['-fsSL','--max-time','120','--compressed','-A','JoseonPalacesWalk/1.0 (Korean architectural research)','--data-urlencode','data='+query,'https://'+host+'/interpreter'],{maxBuffer:20<<20})
      const {elements,remark,osm3s}=JSON.parse(bytes)
      if(!elements.length||remark)throw Error(remark||'empty')
      console.log(folder,host,elements.length,bytes.length,osm3s.timestamp_osm_base)
      fs.writeFileSync(dest,bytes)
      break
    }catch(err){console.error(folder,host,err.message.slice(0,105))}
  }
  if(!fs.existsSync(dest))process.exitCode=1
}
// Reference for the terrain fringe, historical gates and surviving paths.
// Do not use a present-day park polygon as the wall line of a former palace.
const context=[
 ['donggwol','37.5758,126.9882,37.5876,126.9971'],
 ['deoksugung','37.5646,126.9692,37.5687,126.9765'],
 ['gyeonghuigung','37.5685,126.9653,37.5742,126.9742']
]
for(const [folder,box] of context){
 const file='data/'+folder+'/osm-context.json'
 if(exists(file))continue
 function exists(filename){return fs.existsSync(filename)&&!process.argv.includes('--update')}
 const query='[out:json][timeout:60];\n(\n'+['way["historic"="castle"]','way["leisure"="park"]','way["landuse"="forest"]','nwr["bridge"]','nwr["historic"]["name"]','node["ele"]','nwr["natural"="peak"]','way["highway"="steps"]','way["water"]'].map(tag=>'  '+tag+'('+box+');').join('\n')+'\n);\nout geom;\n'
 fs.writeFileSync('data/'+folder+'/osm-context-query.txt',query)
 const bytes=execFileSync('curl',['-fsSL','--max-time','120','--compressed','-A','JoseonPalacesWalk/1.0 (Korean architectural research)','--data-urlencode','data='+query,'https://ovp.dresel.systems/api-as/interpreter'],{maxBuffer:20<<20})
 const {elements,remark,osm3s}=JSON.parse(bytes)
 if(!elements.length||remark)throw Error(remark||'empty')
 console.log(folder,elements.length,bytes.length,osm3s.timestamp_osm_base)
 fs.writeFileSync(file,bytes)
}
