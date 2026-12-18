import {studRow} from './hardware'
import {windHole} from './banquet-rail'
import {carving} from './chisel'

// Heunghwamun, 2018 survey. Two slightly domed heads for each board.
export const ten=studRow('흥화문',10,.052,.051)

// The 2018 Sungjeongmun leaves have nine nails, the two outer
// boards a little wider than the three in the middle.
export const nine=studRow('숭정문',9,.061,.051)
export const eight=studRow('자정문',8,.053,.043)
export const transom=carving('숭정문 빗장 위 풍혈',(g,fine)=>{
   windHole(g,1,.246,.066,.373,.074,fine,0x75a68c)
},13)
