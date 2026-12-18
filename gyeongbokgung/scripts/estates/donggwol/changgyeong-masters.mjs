import {detail,board} from '../details.mjs'

const hh='2010 홍화문 정밀실측조사보고서 '
export function easternMasters(e){
  const x=[-4.479,0,4.477],r=.271
  detail(e,'홍화문',{
    form:'portal',height:13.479,platform:r,columnHeight:4.445,
    source:{column:hh+'135~136쪽. 평주 4,242 mm와 주초. 4,445 mm는 기단에서 기둥 위까지',height:hh+'345~346쪽 기준점 용마루 +13,208 mm, 취두 +13,704 mm. 기단 앞 지반 -271 mm'},
    survey:{
      openTruss:true,postWidth:.558,postBase:.197,upperPost:.446,eave:6.477,overhang:2.869,
      upper:[11.109,4.336],upperBase:6.827,upperCrown:8.779,upperEave:10.323,upperOverhang:2.968,
      dapo:2,innerDapo:3,reach:.707,ganpo:[[3,3,3],[2,2]],upperGanpo:[[2,3,2],[1,1]],
      ridgeSection:[13.479,13.975],figurines:5,chwidu:.92,crestDepth:.987,
      leaves:[[3.269,3.883,5],[3.562,4.061,5],[3.321,3.665,5]],
      tablet:board(2.085,.79,.075,.221,.162,'ink'),
      court:{
        beds:[[.052,.011,16.841,9.906,r,1]],
        flights:[...x.map(t=>[t,4.964,0,t?1.983:3.342,t?.305:.48,2,0,r]),
          ...x.map(t=>[t,-4.942,180,t?2.218:3.395,.462,2,0,r])],
        blocks:[[7.365,-1.723,1.431,3.219]]
      }
    },
    note:'2010 실측 109~111·123~124·128~136·225~230·243~261쪽, 도면 343~346·349·463~465·480~489쪽. 동아대본 2277과 고려대본에서 붉은 판벽과 밝은 현판. 합각 표현은 허유진·최정우(2026)가 도상 관습으로 보아 현존 우진각 채택. 측문 짝 크기는 범위 내, 기단은 앞뒤 평균. 그림의 사라진 어도와 앞 돌출판, 뒷계단과 상층 태극은 추정'
  })
  const b=detail(e,'옥천교',{
    form:'ansang',height:.47,
    grid:[[1.872,2.576,1.872],[4.95,4.95]],
    source:{height:'2004 정밀실측 그림 29. 동단 -390, 서단 -140, 가운데 +68 mm에서 구배 환산. 양 옆 길의 동단을 지면 위 12 mm로 설정'},
    survey:{panels:5,deck:{ends:[.262,.012],lift:.082}},
    note:'옥천교 정밀실측(2004) 83~87·94~95·104·112·116~124쪽. 어로 1.88 m, 귀틀·협로 폭과 어로 단차는 남북 평균. 청정무사·해태·하엽동자·풍혈·법수 표현. 표 2와 11의 간격과 기둥 높이, 동·서 해태 방향은 그림 31과 본문. 7개 홍예석의 호는 양면을 평균해 근사. 하상·접속 지면·수위 추정'
  })
  e.district(b.area,'2004 옥천교 실측 종단고에 따른 상대고, 석축 폭과 경사 추정',b.center,b.orientation,'창경궁')
   .plane('bench',-4.413,-11.725,4.411,-4.194,{height:.247,style:'finish',name:'옥천교 서쪽 높은 지면',radius:3.115})
  myeongjeongmun(e)
  myeongjeongjeon(e)
  munjeong(e)
  sungmundang(e)
  queenHall(e,true)
  queenHall(e,false)
}

const mj='2010 창경궁 명정문 및 행각 정밀실측조사보고서 '
function myeongjeongmun(e){
  const r=1.595,inside=1.341
  const b=detail(e,'명정문',{
    form:'portal',height:10.717,platform:r,columnHeight:4.603,bracket:'dapo',
    source:{column:mj+'159~165쪽, 도면 454쪽 평주 상단 기준. 주초 포함',
      height:mj+'235~238·454·458·544쪽. 용마루 중앙 +9.775 m와 높이차. 기단 앞 지면은 양측과 어도 높이 차를 단순화'},
    survey:{
      datum:0,openTruss:true,postWidth:.551,postBase:.323,eave:7.672,overhang:2.536,
      dapo:2,innerDapo:3,reach:.691,ganpo:[[2,2,2],[1,1]],
      ridgeSection:[11.37,12.118],up:.764,sweep:.382,gable:.411,inset:.54,figurines:5,chwidu:1.1,crestDepth:.96,
      leaves:[[3.172,3.785,5],[3.536,4.113,5],[3.172,3.785,5]],
      tablet:board(1.75,.98,.08,.34,.211,'ink'),
      court:{
         beds:[[0,-.0445,15.97,10.345,r,4],[.056,12.311,6.108,9.66,.4,2]],
         flights:[
            [-4.591,5.128,0,2.834,2.74,8,0,r],
            [.056,5.128,0,6.108,2.353,7,.4,r],
            [4.539,5.128,0,2.56,2.518,8,0,r],
            [.056,17.141,0,6.108,.692,2,0,.4],
            ...[-4.343,.031,4.351].map(t=>[t,-5.217,180,Math.abs(t)<1?4.494:3.978,.287,2,inside,r])
         ],
         blocks:[[-3.024,6.312,.299,2.368,1.68],[3.133,6.308,.268,2.36,1.68],
            [-6.163,6.494,.31,2.732,1.68],[5.974,6.394,.31,2.532,1.68]],
         drive:[[.056,12.311,2.201,9.643,.4]]
      }
    },
    note:'실측 137~165·235~245·453~458·542~545쪽, 동아대본 2277, 고려대본·1904년 사진 대조. 동쪽 8단과 어도 7단을 구분하고 뒤는 낮은 한 벌로 처리. 장대석·기단 폭은 앞뒤 평균. 동궐도의 바깥 소맷돌·구름무늬, 옅은 현판, 어도 높이 및 끝 계단·월랑의 붉은 판벽은 추정. 삼문 개방'
  })
  // A level change almost as high as the platform. Clip beneath the
  // centreline of the range, where the traveller stands on the paving.
  const d=e.district(b.area,mj+'158·458쪽의 기단 안팎 단차. 마당 전체 상대고와 접속 경사 추정',b.center,b.orientation,'창경궁')
  d.plane('bench',-41.34,-106.39,42.48,-2.17,{height:inside,style:'finish',radius:3.87,name:'명정문 안쪽 조정'})
  d.plane('bench',-37.1,2.37,38.7,20.32,{height:0,style:'finish',radius:1.52,name:'명정문 앞마당'})
}

function myeongjeongjeon(e){
  const b=e.get('명정전'),base=1.341,high=2.45,low=1.23,top=2.713
  const source='2017 창경궁 명정전 월대 보수공사 수리보고서 52~61·68~71·161~166쪽'
  const d=e.district(b.area,source+' 복도 바깥 높이와 땅의 기울기는 추정',b.center,b.orientation,'창경궁')
  const bench=(x,z,u,v,h,r,name)=>d.plane('bench',x,z,u,v,{height:h,radius:r,style:'finish',name})
  bench(-65,-32,-37,26,base,8,'문정전 안팎 마당')
  bench(-28,-33,22.24,4.51,3.791,11.5,'명정전 후면복도와 빈양문 높은 대지')
  bench(-41,10.08,40,45,base,4.3,'명정전 앞 조정')
  bench(-21,-41.27,-11,-38.04,1.676,3.5,'취명문 어귀')
  bench(-69,-41.63,-56.52,-34.25,.293,3.3,'춘방 뒤 행각')
  // The front of the top bed is 1.76 m narrower at its north end.
  // In section the lower terrace turns north, not all the way around.
  const front=7.445,a=front+9,c=a+3.15,from=c+1.47
  const back=-7.87,way=67.865-from
  const twins=(no,w,d)=>({style:'myeongjeong',border:no?.207:.203,
     inner:[no?1.122:1.132,.30],panel:[no?'upper':'lower',w,d,3],decorated:[1,2,3,4]})
  const beds=[
    [-.8775,c-5.22,26.645,10.44,low,3],
    [-1.7575,(a+front)*.5,24.885,9,high,3],
    [-.82,(front+back)/2,26.71,front-back,high,3],
    [-.515,(front+back)/2,23.5,front-back,top,1]
  ]
  // The three tracks run NW by a small fraction of a degree.
  // The median falls within 10 cm of the centreline at the far end.
  beds.push([0,from+way/2,5.474,way,.075,1],[0,from+way/2,1.74,way,.18,1])
  detail(e,'명정전',{
    platform:top,columnHeight:4.568,height:12.501,
    survey:{datum:base,postWidth:.573,postBase:.228,eave:8.984,overhang:3.652,
      dapo:2,innerDapo:3,reach:.764,ganpo:[[1,2,2,2,1],[1,2,1]],
      up:1.039,sweep:.52,inset:.452,gable:.467,ridgeSection:[13.556,14.565],chwidu:1.217,crestDepth:1.027,
      figurines:5,figures:[['master',329,458,207],['monkey',93,353,271],['turned',103,304,288],['triangle',105,311,284],['high',108,382,302]],
      dragon:[.238,.4,.584],oldDragon:[.223,.43,.55],tosu:[.31,.309,.532],
      tablet:board(2.15,.89,.085,.293,.398,'ink'),
      court:{beds,flights:[
        [0,c,0,5.46,1.47,6,.075,low,twins(false,.86,1.11)],
        [0,a,0,5.415,1.565,6,low,high,twins(true,.87,1.18)],
        [-14.2,a-2.096-.782,-90,1.564,2.7,9,0,high,{style:'flight',border:0}],
        [10.685,a-1.938-.745,90,1.49,1.2,5,low,high,{style:'flight',border:0}],
        [12.445,c-4.925-.85,90,1.7,1.23,5,0,low,{style:'flight',border:0}]
      ]}},
    source:{height:'국가유산청 기록물 조사·연구용역 종단면도·횡단면도 비례 추정. 중앙 용마루 높이는 기단 위 10.843 m',
      column:'한국민족문화대백과 E0055322·고종본 271쪽 기둥 14자, 주초와 기둥 지름은 사진 비례'},
    note:source+' 정면 너비에 맞춘 비대칭 월대. 동궐도(동아대본 2277·고려대본) 양쪽과 1904년 사진에서 당대 위치를 확인하지 못한 현 품계석·드므는 생략. 남측 9단, 북측은 상하 4장씩에 기단 턱 포함. 상·하답도와 어도는 실측과 한국의 전통문양 1039·1040·1088·1089·1107·1176, 동아대본 2277과 옛 사진으로 해석. 석계 장대석 두께, 위쪽 소맷돌·지붕·단청·5개 잡상, 밝은 현판은 비례 추정. 1904년 조사 평면과 현재의 깊이를 고종본 35자보다 우선'
  })
}

function munjeong(e){
  const b=e.get('문정전'),datum=2.046,h=.835,high=1.245,base=1.675,r=.177
  const ref='동아대본 2277과 고려대본의 두 벽면·복도각, 고종본 272쪽. 복원부는 국가유산청 2015 문정전 A03~07·처마·2022 정면 및 허호 0773·3516·3555'
  const d=e.district(b.area,ref+' 마당 높이와 뒤편 경계 추정',b.center,b.orientation,'창경궁')
  d.plane('bench',-11.52,-4.73,10.435,15.971,{height:datum,style:'finish',radius:3.102,name:'문정전 석계 발치'})
  d.plane('bench',-17.213,11.795,8.499,28.264,{height:datum,style:'finish',radius:4.212,name:'문정전 복도각 안마당'})
  d.plane('bench',10.235,-4.42,13.236,27.372,{height:datum,style:'finish',radius:2.43,name:'문정문 북쪽 행각'})
  d.plane('bench',9.759,21.716,28.515,29.868,{height:datum,style:'finish',radius:2.995,name:'문정문과 숭화문 사이'})
  d.plane('bench',27.418,23.681,44.581,27.512,{height:datum,style:'finish',radius:4.536,name:'숭화문 밖 복도 끝'})
  d.plane('bench',-23.709,7.788,-14.192,18.353,{height:datum,style:'finish',radius:4.923,name:'통경문과 진설청'})
  d.plane('bench',2.133,-10.081,8.829,-6.461,{height:3.791,style:'finish',radius:1.787,name:'건복문 앞뒤의 높은 단'})
  // The two side flights on the east are distinct in Dong-A 2277.
  // The restored hall has another pair of steps outside the narrower
  // staircase of the main road. Use the painted stepped profile here.
  const flights=[
    [0,11.492,0,2.529,1.19,4,r,h,{style:'munjeong',border:.18}],
    ...[-1,1].flatMap(k=>[
      [k*9.257,9.213,k*90,1.759,1.084,4,0,h],
      [k*8.751,1.849,k*90,1.615,1.643,6,0,high],
      [k*4.221,7.046,0,2.152,.624,2,h,high],
      [k*4.221,5.384,0,2.921,.604,2,high,base]
    ]),
    [0,7.046,0,1.904,.624,2,h,high],
    [0,5.384,0,1.902,.604,2,high,base]
  ]
  detail(e,'문정전',{
    height:11.494,columnHeight:3.818,platform:base,
    source:{column:ref+' 주초 포함 높이 사진 비례',height:ref+' 복원 사진 비례 추정'},
    survey:{datum,postBase:.294,postWidth:.446,eave:7.122,overhang:3.123,innerDapo:3,dapo:2,
      ganpo:[[2,2,2],[1,2,1]],reach:.68,sweep:.543,up:.898,inset:.404,gable:.423,
      ridgeSection:[12.024,12.79],chwidu:.916,crestDepth:.736,
      tablet:board(1.964,.792,.098,.181,.251),
      figurines:5,figures:[['master',235,348,199],['monkey',97,281,272],['turned',99,273,268],['bent',85,266,249],['ears',98,246,255]],
      dragon:[.221,.363,.491],oldDragon:[.18,.411,.381],tosu:[.26,.273,.428],
      court:{beds:[[0,9.269,18.514,4.446,h,3],[0,-.161,17.502,14.414,high,4],[0,-.14,13.986,11.048,base,1]],flights}},
    note:ref+' 현대 정면 아래층 측계 두 개 대신 그림의 옆 계단, 반대쪽은 대칭 추정. 주간·계단 폭에 맞춰 처마곡선과 잡상 높이 추정. 본문 안팎 포수는 외2·내3출목으로 적용'
  })
}

function sungmundang(e){
 const b=e.get('숭문당')
 const ref='창경궁 숭문당 내부 도배공사 수리보고서(표지 2020) 20~22쪽, 동아대본 2277·고려대본 남퇴와 동쪽 돌기둥, 주상문'
 const d=e.district(b.area,ref+' 동쪽 툇마루 아래와 문정전 쪽 담 사이의 지반은 추정',b.center,b.orientation,'창경궁')
 d.plane('bench',-6.04,-6.33,7.733,-3.307,{style:'finish',height:2.701,radius:2.071,name:'숭문당 동쪽 석주 아래'})
 d.plane('bench',-8.591,-1.398,7.731,6.08,{style:'finish',height:3.791,radius:1.77,name:'숭문당 서쪽 대청 앞'})
 d.plane('bench',7.475,-10.485,10.011,-7.376,{style:'finish',height:2.128,radius:2.412,name:'문정전 뒤편 담문'})
 d.plane('bench',-15.38,-4.226,-9.11,2.171,{style:'finish',height:3.791,radius:2.418,name:'빈양문 석계와 주상문 사이'})
 const x=[-5.335,-2.395,.545,3.485,5.335],z=[-4.32,-2.47,0,2.47,4.32]
 const u=x.at(-1),v=z.at(-1),t=.549
 detail(e,b.id,{
   rank:2,height:6.371,platform:t,columnHeight:2.658,bracket:'ikgong',
   source:{column:'도배 보고서 22쪽 2620 mm 천장고와 정면도·사진 비례. 고종본 272쪽 10자5치와 보고서의 인용문 15척5촌이 다름',height:'같은 책 22쪽 단면도·천장 평면도 비례로 추정'},
   survey:{postWidth:.219,eave:3.516,overhang:1.797,figurines:0,inset:.525,gable:.533,
      sweep:.251,up:.486,dragon:[.173,.282,.379],oldDragon:[.164,.272,.366],tosu:[.181,.221,.34],
      openBays:[1,1],tablet:board(1.681,.703,.067,.244,.217,'ink'),
      portico:{head:2.786,
        slabs:[[-u,-v-.12,u+.149,-2.43],[3.38,-2.471,u+.149,v+.069],[-u,-2.47,3.486,v+.283]],
        rooms:[[-u,-2.47,3.485,v]],
        posts:[...x.map(a=>[a,-v,.235,.243]),...z.slice(1).map(c=>[u,c,.22,.229])],
        rails:[[-u,-v-.069,u+.065,-v-.069],[-u-.063,-v,-u-.063,-2.37],[u+.07,-2.519,u+.07,v+.062],[3.485,v+.062,u+.07,v+.062]],
        stairs:[[u+.079,-3.419,90,1.116,1.827,9],[-.925,v+.272,0,1.695,.774,3]]}},
   note:ref+' 1830년 화재 전 모습은 지붕·난간·창호·남쪽 목계를 그림으로 추정. 재건 후 사진에는 양끝 계단이 있으나 동아대본에서 확인되는 남쪽만 적용. 현판은 20쪽에 따라 서쪽. 후면 석축 높이와 용두 크기 추정'
 })
}

// Before the fire, Gyeongchunjeon has stairs on the two fronts and a
// three-bay red enclosure outside the four transverse bays. The two
// stone stairs in front of Hwangyeongjeon straddle the central bay.
function queenHall(e,gc){
 const b=e.get(gc?'경춘전':'환경전'),u=b.width/2,v=b.depth/2,y=gc?1.862:1.724
 const centre=gc?3.39:3.075,depth=b.grid[1][1],p=gc?.279:.248
 const l=-u-(gc?2.213:1.266),t=-v-(gc?1.311:.16),r=u+1.27,z=v+1.284
 const back=gc?-u-.839:-u,span=1.5*centre
 const stairs=gc?[[0,z,0,1.763,2.269,10],[l,0,-90,1.574,2.217,10]]:
     [[-centre,z,0,1.728,2.265,9],[centre,z,0,1.728,2.265,9],[r,3.391,90,1.268,2.123,9]]
 const rails=gc?[
    [l,z,-.93,z],[.93,z,r,z],
    [l,t,l,-.868],[l,.868,l,z],[r,z,r,t],[r,t,l,t]
 ]:[
    [l,t,l,z],[l,z,-centre-.939,z],[-centre+.939,z,centre-.939,z],[centre+.939,z,r,z],
    [r,z,r,4.13],[r,2.663,r,t],[l,t,-u,t],[u,t,r,t]
 ]
 const mid=gc?10.067:9.776,tip=mid+(gc?.827:.794),h=gc?3.14:3.1
 const src='2010 기본계획 '+(gc?'208쪽 그림 4-25':'212쪽 그림 4-28')
 const ref=gc?
  '동아대본 2278·2277, 고려대본과 2010 기본계획 206~209쪽. 남쪽 덧단 가퇴에 세 칸, 그 뒤 네 칸 교창. 폭과 후면 난간은 도상 추정. 동·남쪽 목계. 후면 가퇴는 중건 기록과 흔적도 참조. 금자 편액은 현판을 참조한 추정':
  '동아대본 2277, 고려대본과 2010 기본계획 210~214쪽. 두 석계와 동쪽 목계, 붉은 격자 사이의 작은 문, 밝은 현판. 석계 폭은 1,435 mm 석재와 어칸 2,795 mm 비교, 두 협칸에 추정. 뒤쪽은 추정'
 detail(e,b.id,{
   height:tip,platform:y,columnHeight:h,bracket:'ikgong',
   source:{column:src+' 주고와 고종본 273쪽 10자 참조',height:src+' 상대고를 그림에 보이는 높은 장주초 위로 올린 추정. 용마루 끝 장식 포함'},
   survey:{postWidth:p,eave:y+h+(gc?.716:.694),overhang:gc?2.13:1.92,inset:gc?.453:.471,gable:.432,
      sweep:gc?.364:.328,up:gc?.849:.827,hipTimbers:[.25,.278,.208,1.99],
      figurines:gc?0:3,...(gc?{}:{figures:[['master',142,371,281],['monkey',124,316,311],['turned',127,294,266]]}),
      chwidu:gc?1.007:.913,crestDepth:gc?.74:.658,ridgeSection:[mid,tip],
      dragon:[.189,.307,.425],oldDragon:[.173,.298,.418],tosu:[.218,.268,.394],
      openBays:[2,3],tablet:gc?board(2.164,.846,.086,.193,.18,'gold'):board(2.336,.871,.078,.086,.047,'ink'),
      portico:{head:y+2.384,plinths:[[l-.399,t-.416,r+.46,z+2.704,.127]],
        slabs:[[l-.039,t-.043,r+.051,z+.064]],
        rooms:[[back,-v,u,depth],[back,depth,-span,v],[span,depth,u,v]],
        posts:[-span,-centre/2,centre/2,span].map(x=>[x,v,p,p]),rails,stairs}},
   note:ref+' / 지붕 양성, 긴 말림 장식은 그림에 따라 취두형으로 판독. 받침·장식 크기·난간과 지대석 높이는 비례 추정. 중건 전 실측 없음'
 })
}
