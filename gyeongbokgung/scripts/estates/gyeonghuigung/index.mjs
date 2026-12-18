import {relief,woodland} from './land.mjs'
import {audit} from './audit.mjs'
import {queens,tutors,lectures,easternStairs} from './eastern.mjs'
import {mourning,westernCourt,courtRows,shooting,feast,emerald} from './north.mjs'
import {bamboo,westernHills,ridgeSteps} from './summit.mjs'
import {chambers,council,reading} from './chambers.mjs'
import {audience,westYard,residence,eastYard,robes} from './prince.mjs'
import {bounds} from './bounds.mjs'
import {entrance} from './entry.mjs'
import {scribes,physicians,stable,kitchen} from './ministries.mjs'
import {apron,parade} from './ways.mjs'
import {tribute,archive,instruments} from './west.mjs'
import {main,administration,portraits} from './main.mjs'
import {masters} from './masters.mjs'
import {estate} from '../kit.mjs'

export function gyeonghuigung(){
  const e=estate('gyeonghuigung')
  main(e)
  administration(e)
  portraits(e)
  tribute(e)
  archive(e)
  instruments(e)
  apron(e)
  parade(e)
  scribes(e)
  physicians(e)
  stable(e)
  kitchen(e)
  entrance(e)
  bounds(e)
  audience(e)
  westYard(e)
  residence(e)
  eastYard(e)
  robes(e)
  chambers(e)
  council(e)
  reading(e)
  bamboo(e)
  westernHills(e)
  ridgeSteps(e)
  mourning(e)
  westernCourt(e)
  courtRows(e)
  shooting(e)
  feast(e)
  emerald(e)
  queens(e)
  tutors(e)
  lectures(e)
  easternStairs(e)
  masters(e)
  audit(e)
  relief(e)
  woodland(e)
  return e
}
