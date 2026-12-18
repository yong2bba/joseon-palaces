import {Tex} from '../render/palette'
import {gateDragons,upperDragons,lowerDragons} from '../render/carvings/junghwa-art'
import {paving,curtains,starFloor,empireBrick,encaustic,lozenges,meander} from '../render/empire/tiles'
import {imperialTablets} from '../render/empire/script'
import type {Edition} from '../edition'
import {itinerary} from '../itinerary'
import carvings from '../../data/deoksugung/carvings.json'
import records from '../../data/deoksugung/buildings.json?raw'
import estate from '../../data/deoksugung/grounds.json?raw'
import entries from '../../data/deoksugung/entries.json?raw'
import approaches from '../../data/deoksugung/approaches.json?raw'
import peaks from '../../data/deoksugung/peaks.json?raw'
const deoksugung:Edition={
  art:{[Tex.Lozenge]:lozenges,[Tex.Encaustic]:encaustic,[Tex.Meander]:meander,
    [Tex.StarFloor]:starFloor,[Tex.EmpireBrick]:empireBrick,[Tex.EmpireHeader]:g=>empireBrick(g,true),
    [Tex.Pane]:curtains,[Tex.SquarePaver]:paving,[Tex.PressedCeiling]:g=>paving(g,true),[Tex.Dapdo]:gateDragons,[Tex.DapdoUpper]:upperDragons,[Tex.DapdoLower]:lowerDragons},
  reliefMetres:{[Tex.Dapdo]:[.845,1.163],[Tex.DapdoUpper]:[.752,.763],[Tex.DapdoLower]:[.881,1.161]},
  name:'경운궁',tablets:imperialTablets,datum:33,records,estate,approaches,peaks,carvings,...itinerary(entries),
  architecture:()=>import('../render/deoksugung'),
  routes:()=>import('../../data/deoksugung/paths.json?raw')
}
export default deoksugung
