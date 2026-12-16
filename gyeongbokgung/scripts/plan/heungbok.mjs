import {areaOf,buildings,C,H,S,G,wall,row,opening} from './kit.mjs'
import {m} from '../coordinates.mjs'

// Handwritten uses in sheet order. The north row includes the two corner
// rooms. The four-bay turn at the south end belongs to the west range.
export function range(tag,l,t,r,b,angle,rooms,doors,sections,depth=1,extra={}){
   const offset=buildings.length
   const n=rooms.length
   const note=(extra.note??'흥복전지 발굴조사보고서 도면 8')+', 원도 '+tag+' '+rooms+'. 주=廚, 청=廳, 미=판독 미상'
   row(l,t,r,b,n,depth,doors.map(([i,label])=>[i,label,1,{platform:.129,tag:tag+'문',note:note+'. '+(i+1)+'번째 門'}]),
     {angle,vertical:angle%180===90,tag,sections,platform:.271,height:4.793,post:2.434,rank:0,form:'rearRange',...extra,note})
   const parts=buildings.slice(offset)
   let j=0
   for(const p of parts){
      const seg=rooms.slice(j,j+=p.bays[0])
      if((p.structure==='gate')!==seg.includes('문'))throw Error(tag+' 오류 '+p.id)
      p.survey={...p.survey,rooms:angle===90||angle===180?[...seg].reverse().join(''):seg,
         eave:extra.eave??3.246,overhang:extra.overhang??1.165,postWidth:extra.postWidth??.207,up:0}
   }
   return angle===90||angle===180?parts.reverse():parts
}
export function corner(a,b){
   const left=a.at(-1),right=b[0]
   for(const [p,index,neighbor] of [[left,1,right],[right,0,left]]){
      p.survey.roofTurns??=[null,null]
      p.survey.roofTurns[index]=neighbor.id
   }
}

export function heungbok(){
   areaOf('흥복전','restored')
   // Keep the center of the CAD grid. The independent excavation gives
   // slightly wider support intervals than 0.31 m per 建築尺.
   const w=24.22,d=8.52,side=17*w/77
   const x=690+w/(2*m),y=779.25-d/(2*m)
   const base={rank:2,form:'rearHall',platform:1.354,bracket:'ikgong',height:8.666}
   H('흥복전|興福殿',665,770,715,788.5,9,4,{...base,size:[w,d],
      survey:{eave:5.187,overhang:2.612,postWidth:.328,porch:[1.296,1.875],rooms:'누방방청청청방방누',figurines:5,
       alcove:{name:'만의루',hanja:'萬宜樓',bay:0}},
      note:'궁궐지 219쪽과 2008년 흥복전지 발굴조사 55쪽 주간의 중간값. 원도와 실록사전 흥복전의 서쪽 끝 누마루가 만의루. 가운데 대청과 양 옆의 온돌방. 궁능유적본부 5763~5767 참조'})
   S('흥복전 침방',x-side/m,y-10.977,x,y,2,2,{...base,post:2.79,tier:'B',height:7.084,form:'rearWing',roof:'paljak',
     survey:{eave:4.984,overhang:1.778,postWidth:.305,porch:[.718,.411],figurines:0},
     note:'원도 동북쪽에 돌출한 房 네 칸. 궁궐지 219쪽 주 15. 흥복전 동쪽 두 주간과 맞춤. 당호 미상'})
   C(643.16,783.67,690-w/(2*m),788.17,4,1,{name:'흥복전 서복도',rank:0,form:'highLink',platform:1.47,post:1.997,height:5.46,
      survey:{eave:4.154,overhang:1.094,postWidth:.235,porch:[.143,.14]},
      note:'궁궐지 219쪽 서쪽 複道 4칸. 원도 양끝 退, 만의루와 서행각을 잇는 높은 복도. 궁능유적본부 5763'})
   const north=range('북행각',638,731.04,747,736.2,0,'방청청문고방청방방주방방청청청방방방문청청방',
      [[3,'광순문|光順門'],[18,'상화문|祥和門']],[null,'태지당·홍안당|泰祉堂·弘安堂',null])
   const west=range('서행각',638,736.2,643.16,837.6,90,'방주주문방주방방청청문주방방방주문미방방',
      [[3,'적경문|積慶門'],[10,'선의문|宣義門'],[16,'수다문|受多門']],[null,'계향당|啓香堂',null,null])
   const south=range('서행각남익',638,837.6,655.5,842.76,180,'방청방방',[])
   const east=range('동행각',741.84,736.2,747,777,270,'방주청방방주청방',[])
   corner(west,north);corner(north,east);corner(south,west)
   // Both the original and the aerial photographs show a low wall with
   // a narrow door here. The cartouche on the CAD is not a separate hall.
   wall('658.5,736.2 658.5,743.5 667.38,743.5',{height:1.919,note:'북행각 안쪽 담. CAD 계향당 글자 북쪽, 원도와 5763 대조'})
   wall('672.45,743.5 685.5,743.5 685.5,736.2',{height:1.919})
   G(null,667.38,741.37,672.45,745.64,1,1,{tag:'북행각일각문',rank:0,note:'북행각 대청 앞 남쪽 꺾임'})
}

// The upper two cross ranges are north-facing on the handwritten plan.
// Keep support intervals from the CAD, with the order of 門, 退 and 庫
// checked against the partially excavated area in figure 14.
export function gwangwon(){
  areaOf('광원당')
  const survey='흥복전지 발굴조사보고서 도면 14, '
  range('중행각',622,710.16,746.5,715.34,180,'청청방방주문주방방청청방방주문주방방청청방방청청',
   [[5,'경소문|景昭門'],[14,'숭광문|崇廣門']],undefined,1,
   {name:'중행각|中行閣',note:survey+'궁궐지 219쪽 24칸. 동쪽 모서리 청 포함. 양통 2.45 근사'})
  const high={post:2.577,height:5.317,eave:3.493,overhang:1.336}
  range('북행각',622,684.5,741,692.5,180,'고주방청청방주문주방청주방청주방청청방방주주고',[[7,'수후문|綏厚門']],undefined,1.5,
    {...high,name:'흥복전 북행각',note:survey+'궁궐지 219쪽 북행각 34칸 반. 서쪽에서 8번째 칸 남쪽 계단 기초'})
  const a=668.565
  const halls=range('광원당',622,658.91,741,669.59,0,'방방청청청청방주문고고주주방방청청청청방방방주',
   [[8,'일신문|日新門']],['회광당|會光堂','광원당|廣元堂'],2,
   {post:2.87,height:6.137,eave:4.012,postWidth:.255,overhang:1.673,platform:.547,rank:1,
    note:survey+'궁궐지 220쪽. 23칸 한 줄, 일신문 양쪽 당호. 전면 퇴 포함 2칸, 두 당호가 맞배지붕을 공유한 것으로 추정',
    grid:[null,[3,1]]})
  for(const h of halls)if(h.structure!=='gate'){
     h.structure='hall'
     h.tier='B'
  }
  S('광원당 곳간|庫',a,669.59,a+10.35,680,2,2,{height:4.707,vertical:false,
     note:'원도 庫 남쪽으로 나온 네 칸. 흥복전지 발굴조사보고서 68쪽의 위치·수량, 평면에서 원도와 차이. CAD 생략. 맞배 방향 추정'})
  wall('663,669.59 658.1,679.3 658.1,684.5')
  wall('668.565,680 668.565,684.5')
  range('서중행각',614.18,644,622,783.5,270,'미미청주주주고고고고문방방청주방청청방주문주방청방청방',
   [[10,'서안문|瑞安門'],[20,'숭희문|崇禧門']],undefined,1.5,
   {...high,note:survey+'원도 상단 今無 2칸과 회광당 서쪽 모서리 포함. 서외행각 쪽을 정면으로 비정'})
  range('동쪽행각',741,644,746.5,710.16,90,'미미미주주주고고고고주방방',[],undefined,1,
   {note:'원도 광원당 동쪽 모서리 두 칸과 북쪽 今無 세 칸 포함'})
  opening(746.5,715.34,746.5,731.04,5.36,10.24,'협인문|協仁門','궁궐지 219쪽, 흥복전 동행각 북쪽 사잇담. 원도 꺾임, CAD 협인문')
  row(589.5,633,746.5,644,31,2,[[3,'몽화문|夢和門',2],[15,null],[24,null]],
    {tag:'북소주방',note:'궁궐지 220쪽 광원당 북쪽 소주방 61칸. 원도 今無이나 CAD 몽화문과 주열 반영. 원도에서 문 세 곳과 기능은 판독 불가'})
}
