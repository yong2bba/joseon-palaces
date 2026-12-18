import type {Builder} from '../edition'
import {gardenDie,white} from './carvings/neo-stone'
import type {Brush} from './brush'
import type {Ground,Building} from '../plan'
import {junghwamun,junghwaRange,junghwajeon} from './empire/junghwa'
import {deoksuBridge} from './empire/footbridge'
import {daehanmun,flankingWall,jowonmun} from './empire/daehanmun'
import {seogeodang,westWing} from './empire/seogeodang'
import {ondol} from './empire/garden-stacks'
import {guestHall} from './empire/hotel'
import {stoneHall} from './empire/stone'
import {jungmyeong} from './empire/jungmyeong'
import {veranda} from './empire/veranda'
import {office,ironGate} from './empire/offices'
import {brickGallery,villa} from './empire/arcades'
export function ornament(g:Brush,q:Ground,near:boolean){
 if(q.style==='pedestal')g.part(near?gardenDie.near:gardenDie.far,0,0,0,1,1,1,white)
}
export default function design(b:Building):Builder|undefined{
 if(b.structure==='wall')return b.form==='ashlar'?flankingWall:undefined
 if(b.id==='금천교')return deoksuBridge
 if(b.id==='대한문')return daehanmun
 if(b.id==='조원문')return jowonmun
 if(b.area==='중화전'&&b.form==='cloister')return junghwaRange
 if(b.survey?.stack)return ondol
 if(b.id==='석어당')return seogeodang
 if(b.survey?.sharedRoof==='석어당')return westWing
 if(b.id==='중화전')return junghwajeon
 if(b.id==='중화문')return junghwamun
 if(b.form==='metalGate')return ironGate
 if(b.form==='legation')return jungmyeong
 if(b.form==='arcade')return brickGallery
 if(b.form==='villa')return villa
 if(b.form==='hotel')return guestHall
 if(b.form==='classical')return stoneHall
 if(b.form==='veranda')return veranda
 if(b.form==='watch'||b.form==='barrack'&&b.stories===2||b.form==='brick'||b.form==='brickStore'||
     b.roof==='board'||b.roof==='metal')return office
}
