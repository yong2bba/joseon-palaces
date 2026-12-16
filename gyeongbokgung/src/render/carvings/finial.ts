import {seatedHaechi} from './haechi'
import {monkeyPost,rat,rabbit} from './hunched'
import {oxPost,sheepPost,horsePost} from './hooves'
import type {Brush} from '../brush'
import type {V3} from '../../plan'
import {paint} from '../palette'
import {rooster,jujak} from './birds'
import {serpent,blueDragon} from './dragon'
import {lowerTiger,whiteTiger} from './tiger'
import {hyeonmu} from './turtle'

// 2003 survey 338–355. Width out from the hall, height above the cap,
// width along the rail, in mm. Approximate readings: paired widths
// from perpendicular elevations, representative heights across faces.
// 340 L has two partial views. Use the full height on the north view.
function blocks(shape:typeof jujak,left:V3,right:V3){
   return {shape,left,right}
}
const figures={
  해치:blocks(seatedHaechi,[327,365,337],[347,373,312]),
  범:blocks(lowerTiger,[298,347,330],[305,327,314]),
  뱀:blocks(serpent,[342,381,352],[325,372,327]),
  닭:blocks(rooster,[312,357,337],[330,388,337]),
  원숭이:blocks(monkeyPost,[329,371,326],[336,363,311]),
  쥐:blocks(rat,[332,290,341],[333,318,336]),
  토끼:blocks(rabbit,[336,366,348],[323,350,337]),
  소:blocks(oxPost,[332,370,337],[340,350,336]),
  양:blocks(sheepPost,[346,342,350],[342,375,340]),
  말:blocks(horsePost,[317,329,341],[334,352,327]),
  주작:blocks(jujak,[329,380,354],[340,372,331]),
  청룡:blocks(blueDragon,[316,419,336],[325,363,327]),
  백호:blocks(whiteTiger,[336,353,333],[330,398,333]),
  현무:blocks(hyeonmu,[334,354,337],[340,359,340])
}
export type Finial=keyof typeof figures
export function finial(g:Brush,animal:Finial,y:number,side:number,detail:boolean){
   const {shape,left,right}=figures[animal]
   const [w,h,d]=side<0?left:right
   g.stamp(detail?shape.near:shape.far,[0,y,0],[0,0,w*.001],[0,h*.001,0],[-side*d*.001,0,0],paint.stone)
}
