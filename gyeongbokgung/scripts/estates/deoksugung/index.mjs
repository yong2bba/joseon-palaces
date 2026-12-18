import {masters} from './masters.mjs'
import {porches} from './porches.mjs'
import {audit} from './audit.mjs'
import {boundary,terraces} from './land.mjs'
import {memorial,eastGate,school,street} from './hongwon.mjs'
import {funeralCourt,mourning,ancestral,service,groves} from './north.mjs'
import {legation,portraits,westernHomes,southernHomes} from './residence.mjs'
import {arches,guards,links} from './west.mjs'
import {pavilion,stone,hotel} from './pavilions.mjs'
import {queen,lady,kitchens,bureaux} from './east.mjs'
import {axis,offices} from './entry.mjs'
import {shrine,quarters} from './chambers.mjs'
import {throne,oldHalls,gajeong} from './court.mjs'
import {estate} from '../kit.mjs'

export function deoksugung(){
  const e=estate('deoksugung')
  throne(e)
  oldHalls(e)
  gajeong(e)
  shrine(e)
  quarters(e)
  axis(e)
  offices(e)
  queen(e)
  lady(e)
  kitchens(e)
  bureaux(e)
  pavilion(e)
  stone(e)
  hotel(e)
  arches(e)
  guards(e)
  legation(e)
  portraits(e)
  westernHomes(e)
  southernHomes(e)
  links(e)
  funeralCourt(e)
  mourning(e)
  ancestral(e)
  service(e)
  groves(e)
  memorial(e)
  eastGate(e)
  school(e)
  boundary(e)
  terraces(e)
  street(e)
  porches(e)
  masters(e)
  audit(e)
  return e
}
