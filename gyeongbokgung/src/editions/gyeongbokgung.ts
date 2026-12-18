import type {Edition} from '../edition'
import records from '../../data/buildings.json?raw'
import estate from '../../data/grounds.json?raw'
import approaches from '../../data/approaches.json?raw'
import peaks from '../../data/peaks.json?raw'
const bukgwol:Edition={
  name:'북궐',records,estate,approaches,peaks,
  routes:()=>import('../../data/paths.json?raw'),
  entrance:()=>({gate:'광화문',start:{x:-2.37,z:49.14,yaw:.046,tilt:-.034,zoom:4.87}})
}
export default bukgwol
