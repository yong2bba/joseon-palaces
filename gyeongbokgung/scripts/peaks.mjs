// Project selected OSM peak nodes onto the axis used for the palace survey.
// The mesh between peaks is procedural. It is not an elevation survey.
import fs from 'node:fs'
import {gwanghwamun,measure,project} from './survey.mjs'
const g=gwanghwamun(),h=measure(170199428)
const theta=Math.atan2(h.x-g.x,g.z-h.z)
const nodes=JSON.parse(fs.readFileSync('data/osm-overpass-peaks.json')).elements
const peaks={}
const take={'북악산':2668271331,'인왕산':6505641385,'구진봉':10252999108,'청운대':13682461151,'말바위':10252999126,'낙산':8910876103,'금화산':10252999164}
for(const [key,node] of Object.entries(take)){
    const p=nodes.find(q=>q.id===node)
    const [a,b]=project(p.lon,p.lat),x=a-g.x,z=b-g.z
    const round=Math.round,c=Math.cos(theta),s=Math.sin(theta)
    peaks[key]={node,x:round(x*c+z*s),z:round(-x*s+z*c),elevation:parseFloat(p.tags.ele)}
}
fs.writeFileSync('data/peaks.json',JSON.stringify({source:'© OpenStreetMap contributors, ODbL 1.0. https://www.openstreetmap.org/copyright',peaks},null,2)+'\n')
