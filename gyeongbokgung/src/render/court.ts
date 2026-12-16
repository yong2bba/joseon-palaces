import {waterPot} from './carvings/water-pot'
import {incense} from './carvings/censer'
import {rank,tieDown} from './carvings/ranks'
import {rankStones,burners,waterPots,awningRings} from '../sections'
import type {Brush} from './brush'

export function courtTablets(g:Brush,lod:1|2){
   for(const q of rankStones)rank(g.set(q.x,.015,q.z),q,lod===2)
   for(const {x,z,angle} of awningRings)tieDown(g.set(x,.015,z,angle),lod===2)
}
export function courtVessels(g:Brush,lod:1|2){
   for(const {x,y,z} of burners)incense(g.set(x,y,z),lod===2)
   for(const {x,y,z} of waterPots)waterPot(g.set(x,y,z,Math.sign(x)*Math.PI/2),lod===2,x<0)
}
