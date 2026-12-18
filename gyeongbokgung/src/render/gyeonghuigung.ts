import type {Building} from '../plan'
import type {Builder} from '../edition'
import {taeryeongmun,chamber} from './west/taeryeongmun'
import {taeryeongjeon} from './west/portrait'
import {jajeongmun,jajeongjeon} from './west/privy'
import {sungjeongjeon} from './west/royal'
import {range} from './west/gallery'
import {geonmyeong,sungjeongmun} from './west/triple'
export {ornament} from './west/spring'
export {approach} from './west/approach'
import {westernBridge} from './west/bridge'
import {heunghwa,curtain} from './west/east-gates'

export default function design(b:Building):Builder|undefined{
 if(b.survey?.outside)return range
 if(b.form==='gatewayWall')return curtain
 if(b.id==='건명문')return geonmyeong
 if(b.id==='태령문')return taeryeongmun
 if(b.id==='태령전과 서암-태령문행랑-001')return chamber
 if(b.id==='태령전')return taeryeongjeon
 if(b.id==='자정전')return jajeongjeon
 if(b.id==='자정문')return jajeongmun
 if(b.id==='숭정전')return sungjeongjeon
 if(b.id==='숭정문')return sungjeongmun
 if(b.id==='금천교')return westernBridge
 if(b.id==='흥화문')return heunghwa
}
