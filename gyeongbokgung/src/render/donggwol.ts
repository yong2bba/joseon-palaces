import type {Builder} from '../edition'
import type {Building} from '../plan'
import {seonjeongjeon,coveredRise} from './seonjeongjeon'
import {huijeongdang} from './huijeongdang'
import {screen,portiere} from './screens'
import {daejojeon,jipsang,jinggwangnu,linkedHall,sideKitchen} from './daejohalls'
import {eosumun,archTrellis} from './eosumun'
import {juhamnu} from './juhamnu'
import {buyongjeong} from './buyongjeong'
import {jondeok} from './jondeok'
import {aeryeon,monolith} from './huwon'
import {gardenArch,geumcheon,okcheon} from './east-bridge'
import {injeongjeon} from './injeongjeon'
import {injeongmun} from './injeongmun'
import {queenHall} from './east-chambers'
import {sungmundang} from './sungmundang'
import {munjeong,screenRoad} from './munjeong'
import {myeongjeongjeon} from './myeongjeongjeon'
import {wing,wingLink,myeongjeongmun} from './myeongjeongmun'
import {honghwa} from './honghwa'
import {portal} from './portals'
import {rustic} from './rustic'
import {taegeuk,soyojeong} from './sangnim'
export {ornament} from './waterside'
export default function design(b:Building):Builder|undefined{
 if(b.id==='대조전')return daejojeon
 if(b.id==='징광루')return jinggwangnu
 if(b.id==='집상전')return jipsang
 if(b.form==='linkedHall')return linkedHall
 if(b.form==='sideKitchen')return sideKitchen
 if(b.form==='screen')return screen
 if(b.form==='curtain'||b.form==='blueGate')return portiere
 if(b.form==='ansang')return b.id==='옥천교'?okcheon:geumcheon
 if(b.form==='gardenArch')return gardenArch
 if(b.id==='희정당')return huijeongdang
 if(b.id==='선정전')return seonjeongjeon
 if(b.survey?.canopy)return coveredRise
 if(b.id==='인정전')return injeongjeon
 if(b.id==='인정문')return injeongmun
 if(b.id==='홍화문')return honghwa
 if(b.id==='경춘전'||b.id==='환경전')return queenHall
 if(b.id==='숭문당')return sungmundang
 if(b.id==='문정전')return munjeong
 if(b.form==='screenRoad')return screenRoad
 if(b.id==='명정전')return myeongjeongjeon
 if(b.id==='명정문')return myeongjeongmun
 if(b.survey?.storeEnd)return wing
 if(b.form==='link')return wingLink
 if(b.form==='portal')return portal
 if(b.id==='주합루')return juhamnu
 if(b.form==='canopyGate')return eosumun
 if(b.form==='wicket'&&b.id.includes('어수문협문'))return archTrellis
 if(b.id==='부용정')return buyongjeong
 if(b.id==='불로문')return monolith
 if(b.id==='애련정')return aeryeon
 if(b.name==='존덕정')return jondeok
 if(b.id==='태극정')return taegeuk
 if(b.id==='소요정')return soyojeong
 if(b.roof==='thatch'||b.roof==='bamboo')return rustic
}
