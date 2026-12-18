import {detail,board} from '../details.mjs'

const sides=[-1,1]
// Read with the sheet's A3 scale. An entrance measured after two moves
// tells us the spacing of the posts, not where the forecourt ended.
// Small figures modelled on the surviving 3 × 2 palace-door form.
const gateFigures=[
  ['master',161,331,166],['monkey',107,314,215],['turned',89,311,231],
  ['ears',97,288,207],['bent',96,289,248]
]

export function masters(e){
  audience(e)
  northGate(e)
  privy(e)
  portrait(e)
  const threshold=.384
  detail(e,'숭정문',{
    form:'portal',platform:threshold,columnHeight:4.173,height:9.432,bracket:'dapo',
    source:{height:'2018년 복원 정면 사진과 어칸 및 총 너비의 투시비. 월대 아래 박석 기준 추정',
      column:'주초 포함. 정면 사진 세 칸 270 px, 기둥과 초석 높이 85 px, 2022 평면도 폭과 대조한 추정'},
    survey:{
      postWidth:.536,postBase:.211,datum:9.929,eave:6.174,overhang:3.126,sweep:.611,up:.844,inset:.656,
      ridgeSection:[8.813,9.432],chwidu:.764,crestWidth:.162,crestDepth:.557,
      dapo:2,innerDapo:3,reach:.614,ganpo:[[3,3,3],[2,2]],openTruss:true,
      tablet:board(2.086,.895,.104),
      figurines:5,figures:gateFigures,dragon:[.228,.372,.481],oldDragon:[.197,.354,.473],tosu:[.253,.284,.358],
      leaves:[[3.664,3.316,5],[3.966,3.351,5],[3.664,3.316,5]],
      court:{
        beds:[[0,0,15.725,11.78,threshold,1]],
        flights:[
          ...[-1,0,1].map(s=>[s*4.623,5.89,0,2.689,.425,2,0,threshold,'plain']),
          [0,-5.89,180,15.717,.441,2,.039,threshold,'plain']
        ]
      }
    },
    note:'2024 숭정문 확대배치도 29쪽(기둥 중심선과 돌바닥), 2018년 국가유산청 사진 12·14~19·26~29, 2012년 7월 정·측면. 복원 단층 다포를 도상과 대조, 어칸과 양협칸을 모두 개방. 위아래 석축과 계단·가운데 답도, 앞뒤 두 쌍의 해태는 도면과 한국문화정보원 자료로 추정. 서쪽 축대는 동쪽에서 유추. 복원 잡상 다섯, 단청과 공포의 세부·현판 비례·문정은 사진비 추정'
  })
  const arm=.326
  detail(e,'건명문',{
    form:'portal',platform:arm,columnHeight:4.176,height:9.898,
    source:{height:'서궐도안 측면과 숭정문 비례 추정. 다른 전각의 보수도면은 건명문의 실측 근거가 아님',
      column:'단층 삼문 추정. 같은 궁 숭정문의 주간 대비 기둥 높이 비례'},
    survey:{
      postWidth:.471,postBase:.132,eave:6.112,overhang:2.609,sweep:.484,up:.789,inset:.56,
      ridgeSection:[9.209,9.898],chwidu:.811,crestWidth:.171,crestDepth:.594,
      dapo:2,innerDapo:2,reach:.602,ganpo:[[2,3,2],[2,2]],openTruss:true,
      tablet:board(2.013,.781,.079),
      figurines:5,figures:gateFigures,dragon:[.218,.371,.498],oldDragon:[.185,.346,.443],tosu:[.26,.286,.381],
      leaves:[[3.413,3.421,5],[3.694,3.426,5],[3.413,3.421,5]],
      court:{
        beds:[[0,.034,13.319,10.247,arm,1]],
        flights:[1,-1].flatMap(k=>[
          [0,.034+5.1235*k,k>0?0:180,3.962,2.128,2,0,arm,'incline'],
          ...sides.map(s=>[4.045*s,.034+5.1235*k,k>0?0:180,4.128,.908,2,0,arm])
        ])
      }
    },
    note:'정조 경희궁지·서궐도안 팔작 측면과 한 단의 섬돌. 영조실록 38년 7월 21일 조참을 한 중문. 건물 소실. 잡상의 수와 형상, 공포의 출목과 간격, 창방·전방, 현판과 기둥, 낮은 기단과 통로의 경사는 현지 숭정문 복원과 흥화문을 비교하여 추정. 석수와 답도 문양은 근거 부족으로 보류'
  })
  detail(e,'금천교',{
    rank:2,height:.213,
    source:{column:'법수 높이와 안상 폭은 2021~24년 사진의 기둥 사이 거리 대비 추정',
      height:'교면의 한가운데 솟은 높이 추정. 중앙 어도의 67 mm는 별도'},
    survey:{panels:5,deck:{ends:[.061,.071],lift:.067,rail:.442,span:[3.146,1.573],spring:-2.239,waterDepth:2.703}},
    note:'서궐도안. 난간은 양인억·이정규·최용수의 서울시 사진. 홍예 둘, 귀면, 판석마다 구멍 두 곳과 복련·앙련, 끝 돌짐승 넷, 어두운 멍엣돌. 2001년 옛 부재 및 동궐 다리 참조 복원이라 세부에는 불확실성이 큼. 법수 중심 간격 약 2.58 m에 비례해 경간과 높이·기둥·두겁 추정. 교면과 어도·수위도 추정'
  })
  const flank=e.get('흥원문과 남쪽 궁장-담장-021')
  flank.form='gatewayWall'
  flank.source.notes+=' / 국립중앙박물관 흥화문 옛 사진의 하부 난석과 상부 벽, 담 두께와 살대 간격 추정'
  const base=.307
  detail(e,'흥화문',{
    form:'portal',platform:base,columnHeight:4.562,height:10.203,
    source:{height:'옛 정면 사진의 용마루와 취두, 기둥 주간으로 투시를 보정한 비례 추정',
      column:'사진 속 앞쪽 기둥 높이 약 105 px, 전체 세 칸 폭 328 px와 비교. 주초 포함 추정'},
    survey:{
      postWidth:.484,postBase:.149,eave:6.525,overhang:2.952,sweep:.592,up:1.079,inset:1.049,
      ridgeSection:[9.506,10.203],chwidu:.821,crestWidth:.147,crestDepth:.603,
      dapo:2,innerDapo:2,reach:.606,ganpo:[[3,3,3],[2,2]],openTruss:true,
      tablet:board(2.42,.936,.109),
      figurines:7,figures:[
        ['master',169,389,182],['monkey',111,339,204],['turned',92,325,248],
        ['ears',92,301,212],['bent',87,296,213],['horse',89,301,224],['curlBack',89,309,244]
      ],dragon:[.248,.441,.492],tosu:[.247,.251,.375],
      leaves:[[4.084,3.869,5],[4.088,3.875,5],[4.084,3.869,5]],
      court:{
        beds:[[0,.172,16.587,10.54,base,1]],
        flights:[1,-1].flatMap(k=>[
          [0,.172+5.27*k,k>0?0:180,4.257,k>0?3.85:3.42,3,0,base,'incline'],
          ...sides.map(s=>[4.549*s,.172+5.27*k,k>0?0:180,4.841,1.183,2,0,base])
        ])
      }
    },
    note:'서궐도안과 국립중앙박물관 사진의 평기와 궁장과 낮은 섬돌. 대백과사전 흥화문 설명의 내외 2출목·문인방 위 전방·어칸 연등·양 협칸 우물천장, 주열은 2022 A-101의 4열×3열 채택. 백과의 약 88㎡와 도면 판독 면적 98.8㎡ 차이 있음. 단청과 편액·문정은 이건 후, 잡상 수는 문헌·옛 사진, 잡상 개별 크기와 자세, 철물·어도·뒷면 계단은 추정. 사진에서 닫힌 협문도 관람을 위해 개방'
  })
}


// A-201. The CAD line endpoints give about 21 mm per graphic unit.
// Use that accuracy only for reading the restored plan. The height is
// a perspective estimate from the glass plate before the relocation.
function audience(e){
 const datum=10.81,low=1.167,high=2.326,base=2.679
 const tread=(a,b,panel,extent)=>({
    style:'sungjeong',border:.317,inner:[1.238,.317],innerExtent:[-.007,extent],outerExtent:[-.016,1.544],
    panel:[panel,.89,Math.hypot(.915,3*(b-a)/6),3]
 })
 const turn={style:'roll',border:.317,outerExtent:[-.014,1.542]}
 detail(e,'숭정전',{
   platform:base,columnHeight:3.805,height:12.944,
   source:{
     height:'이건 전 유리건판 숭정전 정면의 기둥 너비 588 px·처마선 176 px·취두 끝 289 px, 경희궁지 2018년 정면·측면과 대조. 월대와 카메라 원근 보정 추정',
     column:'국립중앙박물관 유리건판 정면의 지대석~창방 높이와 18.6 m 폭으로 추정. 주초 포함'
   },
   survey:{
     datum,postWidth:.492,postBase:.174,eave:7.798,overhang:3.493,sweep:.561,up:1.437,inset:.517,hipTimbers:[.293,.337,.263,2.785],
     ridgeSection:[12.143,12.944],chwidu:.891,crestWidth:.173,crestDepth:.634,
     dapo:2,reach:.709,ganpo:[[0,0,0,0,0],[0,0,0,0]],
     tablet:board(3.039,1.113,.097,.328,.372),
     figurines:7,figures:[
       ['master',179,388,193],['monkey',126,361,213],['turned',107,342,226],['ears',108,303,237],
       ['bent',98,314,262],['horse',102,306,224],['curlBack',92,298,236]
     ],
     dragon:[.263,.428,.502],oldDragon:[.211,.39,.491],tosu:[.292,.294,.374],
     court:{
       blocks:sides.flatMap(k=>[
          [.032+k*17.748,22.242,.974,.974,low+.617],[.032+k*14.483,17.482,.919,.919,high+.547]
       ]),
       beds:[
         [.032,9.483,39.012,27.54,low,4],
         [.032,4.456,30.63,27.688,high,6],
         [.011,0,23.56,17.972,base,1]
       ],
       flights:[
         [0,23.253,0,6.52,1.545,6,-.064,low,tread(-.064,low,'lower',1.249)],
         [0,18.3,0,6.52,1.545,6,low,high,tread(low,high,'upper',1.228)],
         ...sides.flatMap(s=>[
           [.032+19.506*s,13.781,90*s,2.223,1.545,6,.046,low,turn],
           [.032+15.315*s,13.781,90*s,2.223,1.545,6,low,high,turn]
         ]),
         ...[-1,0,1].map(s=>[s*4.191,8.986,0,s?1.863:2.498,.36,2,high,base,'plain'])
       ]
     }
   },
   note:'서울역사박물관 2022 A-201 어계 및 동·서계, 어칸과 월대는 발굴 후 복원 도면. 상하 월대석 원형에 차이. 1988~89년 발굴 당시 확인한 어계의 축과 차이 있다는 서울역사박물관 복원연혁. 한국민족문화대백과사전 숭정전과 국립중앙박물관 유리건판 정면·측면·석조 계단. 주간포와 평방이 없는 외2출목 주심포, 공포 사이 화반과 전면 2·3·4·3·2짝 창호, 합각 한 곳 구멍. 잡상 일곱 윤곽, 위·아래 답도와 계단석 무늬는 옛 사진과 현황에서 추정. 개별 잡상 자세·이건 전 채색 및 계단 높이, 손상된 전계석과 서수의 발·갈기, 양쪽 상하 드므(2012년 현장사진, 시점 소급) 등 추정'
 })
}

// 2024 보수도면 13·14면, S1 단면. S2는 위에서 두 번째
// 디딤너비가 5 mm 다르다. 좌우 접합선은 같은 위치로 정리했다.
// 지대석 380 중 포장에 묻힌 250 mm를 빼고 노출된 130 mm부터 걷는다.
function northGate(e){
 const landing=2.13
 const faces=[0,.015,.345,.655,.985,1.305,1.63,1.95,2.28,2.595]
 const motif={
    style:'jajeong',border:.31,inner:[2.015,.31],innerExtent:[0,1.275],
    outerExtent:[-.33,1.95],panel:['jajeong',.77,Math.hypot(.75,.97),3],
    section:{edges:faces,rise:.25}
 }
 detail(e,'자정문',{
    form:'portal',platform:landing,columnHeight:4.196,height:10.157,bracket:'ikgong',
    source:{
      height:'2024 삼중계 2.13 m, 처마·취두는 2018년 측면(49)과 삼문(57) 폭으로 소실점 보정 추정',
      column:'2018년 정면도상 좌우 끝 기둥 간 460 px 대비 높이 168 px와 위쪽 측면을 비교한 비례, 주초 포함'
    },
    survey:{
      datum:12.906,postWidth:.518,postBase:.183,eave:7.348,overhang:2.673,
      up:.95,sweep:.475,inset:.557,hipTimbers:[.25,.266,.212,2.334],
      ridgeSection:[9.505,10.157],chwidu:.667,crestWidth:.158,crestDepth:.466,
      openTruss:true,tablet:board(1.714,.689,.081,.181,.196),
      figurines:5,figures:gateFigures,dragon:[.242,.34,.453],oldDragon:[.183,.284,.42],tosu:[.235,.271,.327],
      leaves:[[3.018,2.97,5],[3.336,3.012,5],[3.018,2.97,5]],
      court:{
         beds:[
            [0,.074,14.165,11.732,landing,5],
            [-13.498,1.006,12.83,9.868,1.751,5],
            [12.657,1.187,11.149,9.496,1.709,5]
         ],
         flights:[[0,5.94,0,11.43,2.595,9,0,landing,motif]]
      }
    },
    note:'역주실록 자정문 3×2칸 익공. 남월랑 앞 석축은 2024년 보수도면 전자 11·13·14·21·25면. S1 단면의 디딤선, 지대석과 8단. S2는 상부 디딤너비 ±5 mm 차이, 한 선으로 정리. 해태와 서수·쌍봉 답도 및 모서리 꽃, 대문 다섯 줄 광두정과 풍혈. 장대석 동쪽 길이·양옆 상면·지붕 높이·잡상 다섯과 현판은 추정. 2018년 일부 닫힌 판문도 보행을 위해 개방.'
 })
}

// A-102, A-103, A-105 and the lengthwise section. The 12,001
// dimension is to the middle of the white ridge, not the end finials.
// The slight fall of the court paving is taken out in the bottom stone.
function privy(e){
 const lower=1.555,base=2.322,rear=1.903
 const straight=(rise,edges)=>({style:'flight',border:0,section:{edges,rise}})
 detail(e,'자정전',{
    platform:base,columnHeight:4.23,height:12.998,
    source:{
       column:'2022 보수도면 종단면 4.030 m+초석 0.20 m. 기둥 아래 434 mm, 상부 404 mm',
       height:'같은 도면 앞마당에서 용마루 가운데 상부 12.001 m. 취두 높이까지는 정면도 도상비 추정'
    },
    survey:{
       postWidth:.434,postBase:.2,datum:15.036,eave:7.509,overhang:2.79,
       up:.951,sweep:.666,inset:.529,hipTimbers:[.211,.217,.186,2.17],
       ridgeSection:[12.001,12.998],chwidu:.785,crestDepth:.588,crestWidth:.161,
       figurines:5,figures:gateFigures,dragon:[.214,.293,.41],oldDragon:[.176,.298,.458],tosu:[.212,.306,.379],
       tablet:board(2.013,.811,.085),
       court:{
          beds:[[0,1.855,15.222,13.66,lower,5],[0,.195,13.67,10.34,base,2],
             ...sides.map(k=>[10.207*k,1.437,5.192,2.352,1.367,4])],
          flights:[
             ...sides.map(k=>[12.001*k,2.613,0,1.582,1.72,6,0,1.367,'plain']),
             [0,8.685,0,2.4,1.86,7,0,lower,straight(.24,[0,.008,.31,.62,.93,1.24,1.55,1.86])],
             ...[-3.875,0,3.875].map(x=>[x,5.365,0,2.4,.62,3,lower,base,straight(.25,[0,.009,.31,.62])]),
             [0,-4.975,180,1.1,.46,2,rear,base,straight(.222,[0,.014,.46])]
          ]
       }
    },
    note:'평면·입면·종단면은 2022년 자정전 보수도면 전자 8·9·11·15·17면에 따라 수정. 장대석 두 층, 앞마당과 뒤뜰의 단차, 837 mm 초석과 기둥, 주심과 익공·화반. 정면 네 짝, 측면 두 짝의 세살문과 하부 청판. 알판과 단청·잡상 다섯 크기, 뒤뜰 바깥의 지표 연결은 추정. 석축 위 작은 물매는 평탄화. 사진의 열린 어칸도 도면처럼 닫음.'
 })
}

// The portrait hall was reconstructed with little surviving above
// ground. Read the plinth and stair widths off A-101. The corresponding
// roof heights, colours and fittings follow the reconstruction photos.
function portrait(e){
 const base=1.536,landing=.879
 const cheeks=upper=>({style:'flight',border:.301,outerExtent:[0,upper?.715:1.024],
    section:{edges:upper?[0,.012,.304,.613]:[0,.012,.312,.622,.927],rise:upper?.219:.217}})
 const flights=[]
 for(const k of [-1,0,1]){
    const width=k?2.109:2.402
    flights.push([3.1*k,6.964,0,width,.927,4,0,landing,cheeks(false)])
    flights.push([3.1*k,4.577,0,width,.613,3,landing,base,cheeks(true)])
 }
 flights.push([9.31,-1.581,90,2.102,.927,4,0,landing,cheeks(false)])
 flights.push([8.003,-1.581,90,2.102,.613,3,landing,base,cheeks(true)])
 detail(e,'태령전',{
    columnHeight:3.291,platform:base,height:8.556,bracket:'ikgong',
    source:{
       column:'국가유산청 경희궁지 2018년 정면 84번. 양 끝 주심 거리 391 px에 창방·주초 높이 약 96 px로 추정',
       height:'같은 정면과 85번 사면, 89번 배면을 대조. 용마루·취두는 투시비 추정'
    },
    survey:{
       datum:14.053,postWidth:.385,postBase:.246,eave:5.636,overhang:2.655,
       up:.743,sweep:.538,inset:.637,hipTimbers:[.196,.188,.163,2.058],
       ridgeSection:[7.869,8.556],chwidu:.649,crestDepth:.511,crestWidth:.158,
       figurines:5,figures:gateFigures,dragon:[.202,.263,.368],oldDragon:[.184,.246,.33],tosu:[.217,.281,.369],
       tablet:board(1.755,.712,.097,.117,.088),
       court:{beds:[[0,1.149,18.62,11.63,landing,3],[0,.046,16.006,9.062,base,2]],flights}
    },
    note:'경희궁지와 서궐도안의 위치. 정조 때 창덕궁 선원전 등으로 옮긴 어진은 그리지 않음. 2022 A-101 기단 둘과 정면·동면의 8개 계단. 복원사진의 이익공·화반과 궁창·띠살·교창, 뒤 세 칸 회벽과 양끝 두 짝 문을 소급. 잡상 수는 gg-4-99, 색과 크기 및 당시의 현판 모양은 추정.'
 })
}
