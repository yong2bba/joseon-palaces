import {bullo,blueCoffer,honghwaCoffer,jeongjo,preface,soyo,soyoLines} from '../render/carvings/rock-art'
import type {Edition} from '../edition'
import {Tex} from '../render/palette'
import {injeong,flowerBands} from '../render/carvings/east-phoenix'
import {upper,lower,palmettes} from '../render/carvings/myeong-art'
import {itinerary} from '../itinerary'
import carvings from '../../data/donggwol/carvings.json'
import records from '../../data/donggwol/buildings.json?raw'
import estate from '../../data/donggwol/grounds.json?raw'
import entries from '../../data/donggwol/entries.json?raw'
import approaches from '../../data/donggwol/approaches.json?raw'
import peaks from '../../data/donggwol/peaks.json?raw'
const donggwol:Edition={
  art:{[Tex.Life1]:bullo,[Tex.Life2]:soyo,[Tex.Dapdo]:injeong,[Tex.ScrollStone]:flowerBands,
    [Tex.DapdoUpper]:upper,[Tex.DapdoLower]:lower,[Tex.MyeongRiser]:palmettes,
    [Tex.BlueCoffer]:blueCoffer,[Tex.HonghwaCoffer]:honghwaCoffer,[Tex.Jeongjo]:jeongjo},
  lettering:preface.concat(soyoLines).join(''),
  name:'동궐',datum:38,records,estate,approaches,peaks,carvings,...itinerary(entries),
  architecture:()=>import('../render/donggwol'),
  routes:()=>import('../../data/donggwol/paths.json?raw')
}
export default donggwol
