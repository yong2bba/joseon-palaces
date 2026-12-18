import {easternMasters} from './changgyeong-masters.mjs'
import {audit} from './audit.mjs'
import {boundary,ridges} from './ridges.mjs'
import {altar,riteRoad,westernGarden} from './altar.mjs'
import {hillside,eastPark,fields} from './farm.mjs'
import {aeryeon,reception,jondeok,north} from './garden.mjs'
import {buyong,library} from './pond.mjs'
import {east,wing,officials,stables} from './east.mjs'
import {audience,munjeong,joinCourts,life} from './changgyeong.mjs'
import {prince,guards,sugang} from './prince.mjs'
import {inner,quarters} from './inner.mjs'
import {council} from './council.mjs'
import {west,northwest} from './west.mjs'
import {estate} from '../kit.mjs'
import {masters} from './masters.mjs'
import {outer} from './outer.mjs'

export function donggwol(){
  const e=estate('donggwol')
  outer(e)
  west(e)
  northwest(e)
  council(e)
  inner(e)
  quarters(e)
  prince(e)
  guards(e)
  sugang(e)
  audience(e)
  munjeong(e)
  joinCourts(e)
  life(e)
  east(e)
  wing(e)
  officials(e)
  stables(e)
  buyong(e)
  library(e)
  aeryeon(e)
  reception(e)
  jondeok(e)
  north(e)
  hillside(e)
  eastPark(e)
  fields(e)
  altar(e)
  riteRoad(e)
  westernGarden(e)
  boundary(e)
  ridges(e)
  masters(e)
  easternMasters(e)
  audit(e)
  return e
}
