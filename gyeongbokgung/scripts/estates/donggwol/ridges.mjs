import {footprint} from '../../plan/kit.mjs'
import {points} from '../kit.mjs'
import {northwestRim} from './altar.mjs'
import {northEdge} from './garden.mjs'
import {eastEdge} from './farm.mjs'

const western='-136,169 -146.4,112.1 -147,107.6 -155,60 -157.4,48 -162.9,4 -166.1,-29 -170,-54 -165,-163 -162,-176 -156,-181 -137,-184 -135,-201'
const se='463.51,-98.7 471.98,67.46 471.98,71.76 465.62,71.4 464.49,104.29 463.9,117.56 463.21,150.92 469.92,152.78 471.52,153.48 479.5,225.49 480.21,233.16 482.8,256.77 493.9,317.93 472.22,369.76 471.49,378.81 431.46,388.17 387.77,368.48 351.44,353.81 334.51,346.38 314.38,322.65 299.06,316.07 296.19,315.65'
const sw='272.39,307.16 232.73,264.89 191.05,233.61 154.31,221.88 127.75,208.71 116.86,180.04 89.52,129 76.46,129.31 56.43,141.72 7.05,180.65 -11,189.5 -31.34,193.74 -36.45,195 -50,201 -68,199 -84,188 -89.5,172 -89,164.4 -103.55,165.42 -125.73,167.94'
export function boundary(e){
  const {W}=e.district('서북 원장','동궐도와 동궐도형의 대보단 바깥 담, OSM 789965985 현 경계 대조. 북변 산등성이와 의효전 부근의 변화는 추정')
  const rim=points(northwestRim)
  W(rim,{height:3.38,thick:.89,form:'red',tag:'서북변궁장'})
  e.ring.push(...points(western),...rim,...points(northEdge).slice(1),...points(eastEdge).slice(1),...points(se),...points(sw))
  for(const id of ['금호문','단봉문','경추문','요금문','건무문','옥청문','집춘문','월근문','통화문-2','선인문','북장문']){
    const b=e.get(id)
    // Narrow turning aprons only. The South wall stops at Jongmyo.
    e.exterior.push(footprint(...b.center,b.orientation,b.width+5.4,b.depth+(id==='북장문'?5.4:16)))
  }
}

// Contour interpretation, not a survey. 80 m intervals. The broad shape
// was compared to 1" SRTM (Mapzen N37E126); local structures, canopy and
// late grading make modern radar heights inappropriate for the courtyards.
// The peak at Neungheojeong is about 90 m above sea level (2012 report on
// Buyongjeong, p. 206). Take ~38 m as a notional shared lower court datum.
export function ridges(e){
 const {plane,plot}=e.district('후원 지형','동궐도, 부용정 해체실측(2012) 206쪽, Mapzen SRTM N37E126 추세. 단면과 수면 간 단차는 추정')
 const relief=plane('relief',-240,-960,560,0,{name:'후원의 능선과 골짜기',profile:[
  //  -240 -160  -80    0   80  160  240  320  400  480  560
      [ 46,  54,  59,  58,  48,  39,  33,  31,  28,  23,  14],
      [ 43,  49,  54,  52,  46,  39,  32,  30,  23,  21,  15],
      [ 38,  38,  41,  44,  42,  35,  31,  23,  17,  14,  12],
      [ 34,  31,  37,  43,  48,  35,  34,  20,  16,  16,  11],
      [ 29,  25,  30,  48,  39,  33,  31,  22,  16,  13,  12],
      [ 26,  23,  34,  45,  33,  29,  23,  18,  13,  11,   8],
      [ 26,  18,  24,  40,  32,  25,  15,  13,  13,   9,   6],
      [ 18,  12,  14,  28,  29,  15,  10,   7,  15,  11,   8],
      [ 11,   8,   8,  15,  26,  14,  10,   5,   9,  10,   5],
      [  4,   2,   3,  11,  17,  10,  10,   5,   4,   5,   2],
      [  0,   0,   0,   2,   8,   6,   6,   1,   1,   0,   0],
      [  0,   0,   0,   0,   0,   0,   1,   0,   0,   0,   0],
      [  0,   0,   0,   0,   0,   0,   0,   0,   0,   0,   0]
 ]})
 e.grounds.pop()
 e.grounds.unshift(relief)
 const hill=(x,z,w,d,h)=>plane('hill',x-w*.5,z-d*.5,x+w*.5,z+d*.5,{height:h})
 const level=(l,t,r,b,h,fade,name)=>plane('bench',l,t,r,b,{height:h,radius:fade,name})
 const pad=(name,h,fade,w=4,d=w)=>{
   const b=e.get(name)
   const x=b.width*.5+w,z=b.depth*.5+d
   e.district('산지 평탄부','처마선과 주초 주변 흙다짐',b.center,b.orientation).plane('bench',-x,-z,x,z,{height:h,radius:fade,name:name+' 터'})
 }
 const pool=(name,h,fade,w=2)=>{
   const b=e.grounds.find(q=>q.kind==='pond'&&q.name===name)
   const xs=b.points.map(p=>p[0]),zs=b.points.map(p=>p[1])
   level(Math.min(...xs)-w,Math.min(...zs)-w,Math.max(...xs)+w,Math.max(...zs)+w,h,fade,name+' 물가')
 }
 // The western ridge culminates directly under the open pavilion.
 hill(-13.9,-627.6,111,184,5.4)
 hill(-69.5,-616.3,71,194,3.6)
 hill(101.3,-755.9,132,168,4.1)
 hill(302.1,-652.7,99,116,3.2)
 hill(405.1,-321.2,114,139,4.3)
 hill(75.3,-221.9,109,127,3.2)
 hill(47.6,-401.6,77,167,3.6)
 hill(117.1,-493.9,102,161,3.8)
 hill(163.8,-683.3,97,79,4.5)
 hill(278.7,-166.3,94,75,6.71)
 hill(29.3,-137.6,80,84,6.36)
 hill(252.1,-65.4,88,90,5.53)
 // High ground below Hwajeon and Gwangnyemun is outside most of the
 // south-side houses. The terrace limits are essential on that slope.
 level(77,27,235,134,0,11,'동궁 북쪽 낮은 마당')
 level(166,130,350,216,0,11,'춘방 마당')
 level(269,209,376,249,0,11,'광례문 길')
 level(-183,-179,8,-39,0,31,'요금문 아래와 선원전')
 level(-51,-142,30,1,0,15,'인정전 뒤')
 level(60,-99,180,-22,0,9,'대조전과 성정각')
 level(108,-188,179,-99,4.42,18,'수정전 일곽')
 level(208,-32,359,9,0,12,'통명전 터와 집복헌')
 level(294,-127,474,21,0,19,'건극당에서 동쪽 궁장')
 level(-138,-244,-98,-173,.42,24,'요금문')
 level(-111,-217,-13,-192,1.06,21,'중일각')
 level(358,-157,485,-121,.37,18,'청양문과 춘운문')
 pad('봉모당',11.84,18,7,8)
 pad('국출신번소',10.91,13)
 pad('국출신번소-2',9.67,15,3,3)
 pad('국별장직소',10.54,12,3)
 pad('서소위장직소',7.52,14,18,6)
 pad('명례문',9.18,13)
 pad('영숙문',9.43,10)
 pad('부군당-2',12.47,10)
 pad('능허정',52,16,4)
 pad('취규정',38.36,15)
 pad('사가정',34.51,20)
 pad('백운사',31.98,17)
 pad('산단',32.11,15)
 pad('청심정',27.71,13)
 // Dae-bo-dan: a stepped field cut into the slope under the outer wall.
 level(-206,-795,-171,-717,32.61,27,'악생청과 전사청')
 level(-180,-808,-88,-677,33.62,25,'대보단 바깥뜰')
 const rite=e.district('단유','황단증수의 해제, 유 밖 지형 3층',[-129.41,-764.12],-5.47)
 rite.plane('bench',-31.8,-27,32,23.9,{height:34.78,radius:4})
 rite.plane('bench',-30,-26,31,20.61,{height:35.48,radius:3})
 rite.plane('bench',-18,-16.27,18,18.18,{height:35.96,radius:3})
 rite.plane('bench',-30.1,24.63,30.26,48.94,{height:33.62,radius:2.21})
 pad('만세송은',36.12,18,6,8)
 pad('한려청',31.87,13)
 pool('재전 남쪽 못',33.44,14)
 const block=e.district('집춘문 북쪽 대지','동궐도의 축대와 단차',[308,-531],-26)
 block.plane('bench',-45,-66,35,46.21,{height:21.68,radius:17})
 block.plane('bench',-2,44,11,52,{name:'목교 북쪽 다리머리',height:21.68,radius:12})
 block.plane('bench',-3.7,78.67,10.2,89.34,{name:'목교 남쪽 다리머리',height:21.68,radius:23.78})
 block.plane('bench',-44,-65,16.83,-44.38,{height:23.14,radius:5.8})
 pad('집춘문',13.16,17,6)
 pad('관덕정',12.54,23,9,8)
 pad('수궁-3',9.24,12,5)
 pad('잠단 터',11.91,12,5)
 pad('집성문',46.21,10)
 level(142,-798,204,-755,33.71,23,'상림삼정')
 // The upper two pavilions and the fork lie uphill of the basin in
 // the rock. Transition to the lower pavilion at the lip of the fall.
 const upstream=e.district('옥류천','상류 수구와 소요암 사이의 추정 표고',[166.781,-785.643],16.793)
 upstream.plane('bench',-25,-32,44,11.6,{height:34.755,radius:6.147,name:'옥류천 상류'})
 upstream.plane('bench',-8.554,11.3,-3.128,16.86,{height:34.542,radius:2.7,name:'소요암 도수로'})
 level(182,-840,202,-813,35.123,10,'동쪽 수구')
 level(171,-730,211,-684,33.98,19,'옥류천 중류')
 pad('취한정',32.68,9)
 const j=e.district('존덕지','다섯 연못의 단차',[208.15,-503.074],30.274)
 j.plane('bench',-26,-31,15,25,{height:20.86,radius:13})
 j.plane('bench',-8.6,26.85,9.34,45.29,{height:20.02,radius:4.1})
 j.plane('bench',-8.42,46.9,9.07,61.07,{height:19.33,radius:3.6})
 j.plane('bench',-10.62,62.31,10.96,84.29,{height:18.41,radius:4.6})
 pad('천향각',21.65,10)
 pad('척뇌당',18.81,12)
 // Preserve the sloping shoulder to the north of Aeryeonji. A sharp
 // trough appeared between the 80 m grid and the small paper plan.
 plane('grade',194,-434,232,-380,{name:'심추정 동쪽 어깨',height:17.667,level:12.87,radius:15})
 pad('후원-연경당',16.14,17,19.42,20.86)
 level(164,-408,202,-380,14.84,13,'수궁과 고')
 pad('심추정',15.845,7,2.164,2.481)
 level(151,-381,236,-334,12.87,11,'어수당과 애련지')
 level(189,-328,229,-293,11.86,8,'이안재 마당')
 pool('불로지',10.67,7)
 pool('백련담',6.11,15)
 const plots=e.district('내농포','동궐도형 및 옥천 상류',[348,-250],38)
 plots.plane('bench',-17.55,-49.3,17.55,78.61,{height:3.01,radius:26})
 plots.plane('grade',-17.55,-49.3,19,78.61,{height:4.27,level:1.98,radius:14})
 plots.plane('bench',-17.51,49,24.37,77.72,{height:1.99,radius:10})
 pad('수궁-4',8.34,17,8,14.26)
 // The two measured risers at Eosumun and the third flight define the
 // upper (14.343) and lower (9.900) terraces, in the actual local frame.
 const ju=e.district('규장각 사면','주합루 정밀실측 309~312쪽',[171.378,-275.78],17.099)
 ju.plane('bench',-49,-29,28,11.21,{height:14.343,radius:16})
 ju.plane('bench',-31,22.87,35.24,68.39,{height:9.9,radius:9})
 ju.plane('bench',-35,68.23,28,109,{height:9.36,radius:13})
 ju.plane('bench',-71,-25,-39.11,22.28,{height:14.09,radius:14})
 for(const [t,b,height,level] of [[11.21,14.61,14.343,12.713],[14.61,16.27,12.713,12.713],[16.27,18.37,12.713,11.503],[18.37,20.27,11.503,11.503],[20.27,22.87,11.503,9.9]])
    ju.plane('grade',-38.82,t,26.66,b,{height,level,radius:1.35})
 const exam=e.district('춘당대 높이','창경궁 복원정비 기본계획 314쪽',[208.451,-253.182],22.606)
 exam.plane('bench',-1.67,-22,54.68,36.82,{height:9.9,radius:13})
 pad('곳간',8.75,14,9,5)
}
