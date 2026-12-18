import {footprint} from '../../plan/kit.mjs'
import {points} from '../kit.mjs'
import {northeast} from './east.mjs'
import {south} from './entry.mjs'
import {legationNorth,legationSouth,southwest,westBoundary} from './west.mjs'
import {wing,courtEdge,jut} from './residence.mjs'
import {spirit,funeral,crest} from './north.mjs'
import {hong} from './hongwon.mjs'

export function boundary(e){
 const estate=e.district('수옥헌','서양 공관과 궁장',[wing[0],wing[1]],wing[2])
 e.ring.push(...points(northeast),...points('225.34,32.7 221.966,32.7 221.966,39.64 200.165,39.64'),
   ...points(south),...points(southwest).slice(1,-1),...points(legationSouth),...estate.path(courtEdge).slice(1),
   ...points(crest).slice(1),...points(hong).slice(1),...points(westBoundary).slice(1,-1))
 // 미국공사관을 두른 담 안쪽은 경운궁에서 제외한다. 영국공사관은 외곽선의 오목한 부분에 위치.
 e.holes.push([...points(legationNorth),...estate.path(jut).reverse().slice(1,-1)])
 for(const id of ['건극문','포덕문','생양문','평장문','평성문','흠문각과 환벽정-문-009','수옥헌 서원-문-008']){
   const b=e.get(id)
   e.exterior.push(footprint(...b.center,b.orientation,b.width+6,b.depth+10))
 }
}

export function terraces(e){
 const src='2015년 선원전 복원정비 기본계획의 종단(남서에서 북동), 중명전 복원 배치의 단차. 초고층과 수목이 포함된 현대 SRTM은 서쪽의 높은 추세만 참고. 역사 지반고를 모르는 곳은 추정'
 const {plane,trees,tree}=e.district('정동 언덕',src)
 // 중화전 마당을 0으로 둔 상대 높이. 홍원과 수옥헌은 직접적인 단면이 없어 추정.
 const profile=plane('relief',-400,-480,320,160,{name:'정동의 능선과 완경사',profile:[
  // -400 -320 -240 -160  -80    0   80  160  240  320
      [ 16,  15,  11,   8,   6,   4,   2,   1,   1,   0],
      [ 18,  17,  12,   8,   6,   4,   2,   1,   1,   0],
      [ 19,  18,  13,   9,   6,   5,   3,   1,   1,   0],
      [ 19,  16,  13,   9,   6,   4,   2,   1,   1,   0],
      [ 16,  14,  11,   7,   5,   4,   2,   0,   0,   0],
      [ 12,  10,   6,   4,   2,   2,   2,   0,   0,   0],
      [  8,   5,   2,   1,   0,   0,   0,   0,   0,   0],
      [  7,   4,   2,   1,   0,   0,   0,   0,   0,   0],
      [  6,   4,   2,   1,   0,   0,   0,   0,   0,   0]
 ]})
 e.grounds.pop()
 e.grounds.unshift(profile)
 const level=(x,z,a,l,t,r,b,height,radius,name)=>e.district(name,src,[x,z],a).plane('bench',l,t,r,b,{height,radius,name})
 level(0,0,0,-40,-44,236,134,0,25,'중화전과 금천')
 level(0,0,0,125,-85,227,27,0,37,'동쪽 관서')
 level(0,0,0,-29,-68,37,-44,.714,18,'즉조당 뒤')
 level(0,0,0,40,-95,73,-68,2.181,15,'정관헌 기단 아래')
 level(0,0,0,73,-55,113,-32,.672,16,'함녕전')
 // 궁내청 사진의 2단 잔디 비탈과 두 계단. 높이와 단 사이 거리는 사진 추정.
 const terrace=(l,t,r,b,h,radius,name)=>level(-63.82,-52.995,12.951,l,t,r,b,h,radius,name)
 terrace(-28.11,-21,27,26,1.75,8.7,'석조전 터')
 terrace(-22.412,28.82,16.981,32.711,.912,2.742,'석조전 앞 중단')
 terrace(-22.412,35.213,16.981,45.732,.081,2.576,'석조전 앞 아래 뜰')
 level(-130.558,-126.273,13.751,-22,-24,21,27,4.727,17,'돈덕전 터')
 level(...wing,-30,-32,12,29,4.856,24,'수옥헌 단')
 const veranda=e.district('중명전 회랑',src+' / 2009년 복원도 269·271쪽 터의 물매, 현황 높이는 마당·계단과의 비례 추정',wing.slice(0,2),wing[2])
 veranda.plane('grade',8.156,-10.735,12.29,10.735,{style:'finish',level:4.856,height:5.711,radius:4.234,name:'중명전 동측 물매'})
 veranda.plane('grade',-12.236,-7.529,-8.972,10.735,{style:'finish',level:4.856,height:5.448,radius:3.384,name:'중명전 서측 물매'})
 level(...wing,-32,-53,-12,-45,6.281,8.6,'흠문각 뒤 담장과 중문 사이')
 level(...wing,-48,-93,-6,-67,9.167,18,'환벽정 뒷산')
 level(...spirit,-47,-18,48,46,11.286,12,'선원전 월대 아래')
 level(...funeral,-19.97,-19,20.24,26,9.575,8,'흥덕전 월대 아래')
 level(...funeral,21.673,-13,61.53,27,8.402,9,'흥복전 월대 아래')
 level(...funeral,63.227,33.356,81.492,47.638,6.681,11,'영성문 앞')
 level(-91.322,-328.327,3.162,-24,-14.8,41,36,6.625,16,'의효전 월대 아래')
 level(0,0,0,-67,-287,-34,-264,5.825,12,'장옹대')
 level(0,0,0,-49,-219,12,-203,4.262,13,'양어지 수면 주변')
 level(0,0,0,-28,-201,26,-156,4.052,16,'수학원')
 trees('-219.547,-190.318 -195.743,-180.267 -190.653,-166.162 -197.626,-172.299',4,6.336)
 trees('-161.637,-152.49 -139.723,-160.244 -129.355,-158.033 -148.644,-153.412',5,6.429,'pine')
 trees('-87.274,-59.325 -81.825,-76.413 -74.978,-81.718 -87.766,-58.186',3,6.083)
 trees('-90.752,67.354 -94.059,49.654 -87.589,35.621 -81.602,44.819',5,7.642,'pine')
 trees('-24.942,96.512 -39.61,117.61 -16.176,110.377',5,6.723)
 tree(-45.636,12.353,7.322,'elm')
 tree(-186.637,-157.703,10.355,'pine')
}

