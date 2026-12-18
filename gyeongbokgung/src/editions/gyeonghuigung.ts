import {Tex} from '../render/palette'
import {flyEnd,blossoms,lotusHead,silk,galleryStone,tie} from '../render/west/painted'
import {westTablets} from '../render/west/script'
import {northCourt,lowerCourt,upperCourt,courtRisers,westGateBirds,westRisers,westRoll} from '../render/carvings/west-phoenix'
import type {Edition} from '../edition'
import {itinerary} from '../itinerary'
import carvings from '../../data/gyeonghuigung/carvings.json'
import records from '../../data/gyeonghuigung/buildings.json?raw'
import estate from '../../data/gyeonghuigung/grounds.json?raw'
import entries from '../../data/gyeonghuigung/entries.json?raw'
import approaches from '../../data/gyeonghuigung/approaches.json?raw'
import peaks from '../../data/gyeonghuigung/peaks.json?raw'
const gyeonghuigung:Edition={
  name:'서궐',datum:39,records,estate,approaches,peaks,carvings,...itinerary(entries),
  tablets:westTablets,
  art:{[Tex.SquareEnd]:flyEnd,[Tex.TabletGreen]:blossoms,[Tex.WestSilk]:silk,[Tex.WestLotus]:lotusHead,
    [Tex.GalleryStone]:galleryStone,[Tex.WestTie]:tie,
    [Tex.Dapdo]:westGateBirds,[Tex.DapdoUpper]:upperCourt,[Tex.DapdoLower]:lowerCourt,
    [Tex.MyeongRiser]:courtRisers,[Tex.DapdoDragon]:northCourt,[Tex.ScrollStone]:westRisers,[Tex.RollEnd]:westRoll},
  reliefMetres:{[Tex.Dapdo]:[.892,1.102],[Tex.DapdoUpper]:[.89,1.083],[Tex.DapdoLower]:[.89,1.103],
      [Tex.MyeongRiser]:[.65,.819],[Tex.DapdoDragon]:[.77,1.226],[Tex.ScrollStone]:[.892,.788]},
  architecture:()=>import('../render/gyeonghuigung'),
  routes:()=>import('../../data/gyeonghuigung/paths.json?raw')
}
export default gyeonghuigung
