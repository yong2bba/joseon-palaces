import {areaOf,C,H,S} from './kit.mjs'
import {corner,range} from './heungbok.mjs'

// At each of the two halls the end nu belong to the front line.
// The projecting sections, including the NW rooms of Jipgyeongdang,
// are separate records so that the remaining yards stay navigable.
export function hamhwa(){
  areaOf('함화당·집경당','restored')
  const source='궁궐지 221쪽과 실록사전 함화당, 궁능유적본부 5768~5772. '
  const base={rank:2,bracket:'plain',platform:1.212,post:2.741,form:'twinHall',existence:'surviving'}
  const common={postWidth:.295,figurines:0,up:.814}
  H('함화당|咸和堂',592,550.25,627,561.25,7,2,{...base,height:7.438,
    grid:[[1.16,1,1,1,1,1,1.16],[4,3]],
    survey:{...common,porch:[.362,1.128],eave:4.945,overhang:1.933,daechong:[1,3],rooms:'누청청청방방누'},
    note:source+'서쪽 누 뒤쪽은 房. 누마루 사이 대청 세 칸과 방 두 칸. 정면 7칸 양통 2칸과 두 익각 합계 17칸'})
  H('집경당|緝敬堂',642.5,557.75,687.5,572.6,9,2.5,{...base,height:7.873,
    grid:[[1.05,1,1,1,1,1,1,1,1.05],[.5,1,1]],
    survey:{...common,porch:[.371,1.314],eave:5.026,overhang:2.116,daechong:[3,3],rooms:'누방방청청청방방누'},
    note:source+'정면 주열에 서쪽 樓도 포함한다. 전면 퇴와 뒤 반 칸, 서북 침방 4칸과 서남 누 2칸을 더하면 28칸 반'})
  const loft={form:'innerLoft',angle:0,height:6.921,platform:.149,post:2.561,roof:'paljak',rank:2,tier:'B',bracket:'plain',
    survey:{daechong:[0,0],porch:[.423,.471],postWidth:.277,eave:4.831,overhang:1.782,lowerFloor:1.537,figurines:0,up:.68}}
  const room={...base,form:'twinWing',tier:'B',angle:0,roof:'paljak',height:6.849,post:2.654,
    survey:{daechong:[0,0],porch:[.429,.425],postWidth:.252,eave:4.759,overhang:1.769,figurines:0,up:.68}}
  S('함화당 서익',592,561.25,597.546,568.56,1,1,{...loft,note:source+'원도 정면 서쪽 끝 밖으로 나온 누마루 한 칸'})
  S('함화당 동익',616.67,544.84,627,550.25,2,1,{...room,note:source+'동북쪽 房 두 칸'})
  S('집경당 서익',642.5,572.6,647.69,582.64,1,2,{...loft,note:source+'서쪽 누마루의 남쪽 두 칸. 백상문 북쪽 서행각까지 이어짐'})
  S('집경당 북익',642.5,547.53,652.64,557.75,2,2,{...room,note:source+'누마루와 온돌방 뒤쪽에 붙은 房 네 칸'})
  C(627,556.93,642.5,561.25,3,1,{name:'함화당 복도',form:'twinLink',rank:1,bracket:'plain',height:5.637,
    platform:.13,post:2.294,survey:{daechong:[0,0],porch:[.074,.081],lowerFloor:1.537,postWidth:.232,eave:4.278,overhang:1.194,up:.048},
    note:source+'원도와 두 전각을 연결하는 복도 3칸. 장주초에 걸친 마루 높이 추정'})
  // A baek-sang-mun through-bay is the middle of the five-bay west
  // gallery. The southward projection of the loft is a different roof.
  const survey='함화당·집경당 행각지 발굴조사보고서(2008) 도면 10·15 및 발굴 기록. '
  const row=(name,l,t,r,b,angle,s,doors,desc)=>{
    const parts=range(name,l,t,r,b,angle,s,doors,undefined,1,{name,note:survey+desc,rank:1,
      form:'twinRange',post:2.494,platform:.226,height:4.912,eave:3.374,overhang:1.19})
    return parts
  }
  const outer=row('함화당 외행각',582.5,612.32,647.66,617.48,180,'방방주청방방주방방주방방청',[],
    '양 끝 모서리를 포함한 13칸. 가운데 발굴 11칸')
  const west=row('함화당 서행각',582.5,576.2,587.66,612.32,90,'주방방청방방문',[[6,'진덕문|進德門']],
    '원도 일곱 번째 門. 서행각 다섯 번째와 여덟 번째에서 각각 남행각과 외행각이 동쪽으로 이어짐')
  corner(outer,west)
  row('함화당 남행각',587.66,596.84,642.5,602,180,'방주방방문방방주방방방',[[4,'승광문|承光門']],
    '서쪽에서 다섯 번째 門, 서행각과 교차하는 기둥 포함')
  row('집경당 서행각',642.5,582.64,647.66,612.32,90,'방방문방방청',[[2,'백상문|百祥門']],
    '원도 서쪽 다섯 칸과 남행각 교차부. 남쪽 끝 칸은 함화당 외행각으로 집계')
  // Split at the corners in the inventory without altering the
  // intervals of the roof purlins shown in the handwritten plan.
  const southJ=row('집경당 남행각',647.66,607.16,695.84,612.32,180,'주방방청문주방방청청',[[4,'향명문|嚮明門']],
    '동쪽 모서리 포함 열 칸. 향명문은 서쪽 다섯 번째. 초기 유구의 위치에 차이')
  const eastJ=row('집경당 동행각',690.68,576.2,695.84,607.16,270,'주방방청청문',[[5,'봉양문|鳳陽門']],
    '증축 뒤 동행각 여섯 칸. 발굴된 초기 유구는 다섯 칸')
  corner(eastJ,southJ)
}
