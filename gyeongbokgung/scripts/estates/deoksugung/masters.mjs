import {detail,board} from '../details.mjs'

// Datum here is the street surface. +0 in the 2005 elevations is the
// top of a front plinth stone, about 170 mm above the passage floor.
// The 1915 ledger measures the coping as one total, not individual runs.
export function masters(e){
  seogeodang(e)
  const nine=e.get('구성헌')
  nine.survey.tablet=board(1.23,.42,.037,0,0,'ink')
  nine.source.notes+=' / 1899년 총해관 주변 사진과 아펜젤러의 사진에 관한 설명 참조. 측면 박공, 전면의 넓은 아치 5곳과 좁은 1곳. 굴뚝 두 곳의 위치와 크기·2층 난간 동자·문창 및 현판 위치 추정. 건축사 529호 90·94쪽'
  detail(e,'돈덕전',{
    rank:0,platform:1.24,columnHeight:4.297,height:18.61,
    survey:{tablet:board(.962,.36,.035,0,0,'gold')},
    source:{height:'2016년 정면·우측면 재현도 비례. 지면부터 첨탑 끝까지 추정. 발굴 유구 보존을 위해 바닥 높이를 조정한 현 건물과 구분',
       column:'복원 조사연구 정면 입면의 1·2층 층간 간격 비례 추정'},
    note:'1907·08년 간가도와 2017년 발굴도에 따른 네 면 출입 계단, 1910 한국사진첩, 2016 복원조사연구의 정면 11칸·동남 다각실·서남 및 동북 원탑·지붕창. 덕수궁 현판 도록 424쪽의 96.2×36 cm 편액. 오얏꽃과 마름모 조적은 옛 사진과 재건 후를 대조. 창틀과 난간의 청록색은 현재를 참고한 추정. 동서북쪽 회랑 분할과 계단 폭·단수, 지붕 재료, 현판 위치, 지하 환기구와 낙수관은 추정'
  })
  detail(e,'중명전',{
    rank:0,platform:1.23,columnHeight:4.11,height:13.595,
    survey:{tablet:board(1.563,.586,.058,0,0,'gold')},
    source:{height:'2009년 보고서 273쪽 종단면, 1.230+4.110+3.800+4.000 m에 마루 덧댐 단면 약 0.455 m를 더한 추정',
       column:'2009년 보고서 273쪽 복원 단면, 1층 바닥부터 2층까지 4.110 m'},
    note:'민족문제연구소 2016년 발굴, 1905년 A Photographic Record of the Russo-Japanese War 39쪽의 2층 돌출 현관과 박공. 1907년경 사진(2009년 보고서) 난간·층간 내쌓기. 257·259·263·265·267·269·271·273쪽 복원안의 평면·치수와 벽돌·금속 홈통, 굴뚝 등 참고. 현판은 한국민족문화대백과 중명전 사진의 重眀殿 금자·둥근 귀틀을 참조. 1910년 위치·치수와 박공 폭·높이·결구·색, 뒤채 창호, 2층 포치 난간과 불명확한 주지붕 마감 등은 추정. 1층 외부 회랑과 서북 뒤 계단 개방'
  })
  detail(e,'정관헌',{
    rank:0,platform:1.032,columnHeight:3.224,height:8.53,
    source:{height:'2004년 조사보고서 정면·측면·종단면 척도. 처마 약 4.35 m, 주지붕 마루 약 8.53 m, 굴뚝 미포함',column:'주랑 목주 상단까지, 정면도와 낙양 상세도에서 환산'},
    survey:{tablet:board(.894,.365,.018,0,0,'ink')},
    note:'덕수궁원안 1915년 7월 연와 벽체·쌍여닫이 미늘창 28짝과 외여닫이 1짝, 유리고창 3곳. 허유진·전봉희·장필구(2018) 복원안과 오카다 미쓰구 사진을 참고해 몸채를 닫고 모서리까지 베란다를 둘렀다. 1930년대 사진의 백색 현판을 가정. 난간·주두·낙양의 재료색, 지하실 입구 덮개, 창호의 세부, 용마루 뒤 굴뚝 위치·높이 추정'
  })
  detail(e,'석조전',{
    rank:0,platform:2.876,columnHeight:8.135,height:16.805,
    source:{height:'2014년 종단면도(400쪽). 앞면 지면부터 박공까지 16.318 m, 접견실 지붕은 배면 기준 16.908 m에서 지면차 0.103 m를 뺌',
       column:'준공도 정면의 기둥 하단~상단 축척 환산 추정. 1층 바닥 2.876, 2층까지 4.964, 반자까지 4.421 m'},
    note:'2014년 보고서 전자 351~354·395~403쪽 준공도, 2011년 자료집 103면 궁내청 사진. 이오니아식 주두 및 오얏꽃, 석병 난간, 지층의 각주와 동·서·남쪽 회랑. 지층 주초 폭·주두 지름·박공 문양·머름 돌 수·창문 높이·창살 색 추정. 옥상 굴뚝 11개의 형상과 위치는 2014년 복원안 참고'
  })
  for(const suffix of ['001','002']){
    const wall=e.get('대한문과 조원문-궁장-'+suffix)
    wall.form='ashlar'
    wall.height=4.524
    wall.source.notes+=' / 대한문 월대 1902~03년 사진과 1910년대 엽서의 바른층쌓기, 기둥 대비 높이와 색 추정'
  }
  const h=.618
  const sides=[-1,1]
  detail(e,'대한문',{
    form:'portal',platform:h,columnHeight:5.704,height:13.24,
    source:{height:'2005 실측 마루곡·종단면. 어칸 용마루 +11.969 m, 취두 끝 약 +12.45 m에 주초·월대 추정치 더함',
      column:'앞 기둥 상부 +5.504~5.556 m 평균, 주초와 바닥 사이 약 0.174 m 포함'},
    survey:{
      postWidth:.54,postBase:.174,eave:7.987,overhang:3.078,sweep:.823,up:.676,inset:.877,
      ridgeSection:[12.761,13.24],chwidu:1.1,crestWidth:.17,crestDepth:.756,
      dapo:2,innerDapo:3,reach:.681,ganpo:[[3,4,3],[3,3]],openTruss:true,
      tablet:board(3.78,1.513,.141,.676,.65,'ink'),
      figurines:7,figures:[
        ['master',237,355,175],['monkey',75,284,239],['turned',62,257,226],
        ['ears',72,265,225],['bent',68,257,226],['horse',61,260,220],['curlBack',68,263,260]
      ],dragon:[.175,.45,.529],tosu:[.36,.36,.492],
      leaves:[[3.939,4.86,5],[4.619,5.32,5],[3.691,4.862,5]],
      court:{
        beds:[[0,1.155,18.844,14.51,h,2]],
        flights:[
          [0,8.41,0,5.548,5.43,4,0,h,'incline'],
          [0,-6.1,180,5.72,5.22,4,0,h,'incline'],
          ...sides.flatMap(s=>[[5.556*s,8.41,0,4.924,1.626,3,0,h],[5.31*s,-6.1,180,4.882,1.315,3,0,h]])
        ],
        blocks:sides.flatMap(s=>[
          [s*2.941,9.72,.364,8.24,.946],[s*2.941,13.44,.46,.8,.617],
          [s*8.2,9.223,.364,1.626,.815],[s*8.72,8.228,1.04,.364,.793],
          [s*9.24,4.205,.364,8.41,.793]
        ])
      }
    },
    note:'수리보고서 정·측면도/종단면, 주상포 상세 및 외부 공포대 상세 1·2, 판문·현판·지붕 치장 및 석물상세. 문화재청 2020.4.8 붙임2 국립고궁박물관 엽서(1910년대 추정)에서 중앙 경사로와 양쪽 계단, 1902~03 사진과 차이. 덕수궁원안 34·34-1호 통로 토간, 개방한 대판문 6짝, 용두 포함 소맷돌. 월대 18.844×14.51 m, 높이, 앞뒤 경사 길이 및 소맷돌 분할·위치는 사진과 총연장으로 추정. 치장·기둥·현판 색은 2005년 부재 소급. 세 칸 모두 통행 가능하도록 열어 둠'
  })
  // The 2026 excavation established the position, not the elevation.
  // The floor plan labels the diameter at both ends (450 and 510).
  detail(e,'조원문',{
    form:'portal',platform:.194,columnHeight:5.226,height:11.587,
    source:{height:'2005년 복원안 정면도, 앞 기둥 간격에 비례해 추정',column:'같은 정면도 초석 포함 환산'},
    survey:{
      postWidth:.51,postBase:.201,eave:6.819,overhang:3.152,sweep:.661,up:.775,inset:.498,
      ridgeSection:[10.811,11.587],chwidu:.828,crestWidth:.158,crestDepth:.524,
      dapo:2,innerDapo:3,reach:.656,ganpo:[[3,4,3],[2,2]],openTruss:true,
      figurines:7,figures:e.get('대한문').survey.figures,dragon:[.175,.45,.529],tosu:[.29,.36,.435],
      leaves:[[3.25,4.483,5],[3.928,4.728,5],[3.25,4.483,5]],
      court:{beds:[[0,0,15.181,9.2,.194,1]],flights:[]}
    },
    note:'1904년 화재 전 사진의 팔작과 2026년 4월 궁능유적본부 기단 사진(궁장·소방계 포함), 2005년 정면도와 평면도에서 기단·주간포·문정·잡상 수를 읽음. 복원안 기둥 지름 450~510 mm, 기단 앞뒤 여유 1,530 mm·옆 990 mm, 깊이 주간 3,223·2,917 mm 순서는 동쪽이 넓은 것으로 추정. 입면과 개방한 판문 위치, 잡상 종별·철물·단청·배면은 유사 시기 대한문 등에 따라 추정. 정면도에 안 보이는 현판은 보류'
  })
  const inner=.397,gate=.86
  const jh=detail(e,'중화문',{
    form:'portal',platform:gate,columnHeight:4.846,height:10.652,
    source:{height:'정면 중앙 기둥 사이와 편액 실측에 대한 사진비. 문 밖 바닥 기준 추정',column:'같은 사진비로 초석 포함 추정'},
    survey:{
      postWidth:.545,postBase:.185,eave:7.337,overhang:3.603,sweep:.736,up:.985,inset:.579,
      ridgeSection:[10.001,10.652],crownDragon:true,dragon:[.204,.262,.475],oldDragon:[.164,.339,.44],
      dapo:2,innerDapo:3,reach:.713,ganpo:[[3,4,3],[2,2]],openTruss:true,
      tablet:{frame:[3.457,1.628],field:[2.9,1.16],outline:[4.686,2.17],color:'gold'},
      vent:[0,8.491,1.271,.466],
      figurines:7,figures:e.get('대한문').survey.figures,hipDragon:0,tosu:[.29,.296,.413],
      leaves:[[3.237,4.19,5],[4.052,4.237,5],[3.184,4.17,5]],
      court:{
        beds:[[0,0,15.327,9.218,gate,3]],
        flights:[
          [0,4.609,0,13.333,1.469,5,0,gate,{style:'junghwa',border:0,inner:[2.354,.37],
             panel:['jungGate',.845,1.163,3],innerExtent:[-.273,1.377]}],
          [0,-4.609,180,13.333,.636,3,inner,gate]
        ]
      }
    },
    note:'1915년 원안 제19호, 국가유산청 부속기록물 S01 칠보문·금자 현판 및 중화문 평면, 국립문화유산연구원 1110, 원형기록 2021년 석수와 초석 및 허호 6576~6580·6597. 기단 상단과 앞 석계 네 단, 뒤 두 단. 소맷돌 1,650×370 mm, 머리 높이 약 640 mm로 보고 뒷등까지는 그림에 비례. 장방 쌍룡 845×1,163 mm, 지면 단차, 상부 주간포·판문·측면과 잡상 세부는 추정. 마모된 문양 중앙은 중화전 하월대 유추. 1915년 전등의 설치 연도 불명, 보류'
  })
  const base=e.district(jh.area,'중화문 평면도와 정배면 사진의 돌계단 단수 차이. 기단 상면과 앞뒤 상대 지반고 추정')
  base.plane('bench',-34.012,-26.183,34.012,62.107,{height:inner,radius:4.04,name:'중화문 북쪽 조정 지반',style:'finish'})
  base.plane('bench',-37.2,63.96,37.2,68.8,{height:0,radius:1.95,name:'중화문 바깥 마당',style:'finish'})
  audience(e,inner)
  detail(e,'금천교',{
    form:'shallowArch',height:.113,
    survey:{deck:{ends:[.026,.034],lift:.073,rail:.376,span:[1.65,.45],spring:-1.108}},
    note:'1915년 덕수궁원안 131번과 실측장 489, 석교 1동. 2004 옥천교 정밀실측 표 6(1993년 논문 재인용) 덕수궁 홍예 2칸, 경간 1,650·높이 450 mm. 현 난간 마디·보주·동자석 개수 및 어도는 허호 6732·6738~6740·6742 사진. 1910년의 세부·홍예석 수, 교면 및 개천 깊이와 폭 추정. 하부 근현대 막음 생략'
  })
}

function audience(e,datum){
  // Front and back margins from drawing 115. The column datum
  // stays at zero. Average the rises at the two corners in fig. 113.
  const low=1.263,high=2.05,base=2.677
  const front=28.357,deck=23.375,sill=11.156
  const back=-15.07,inner=-13.274,rear=-11.403
  const end=front+1.748,gate=65.362-4.609-.636
  const mid=(end+gate)*.5,run=gate-end
  const beds=[
     [0,mid,6.43,run,.034,1],[0,mid,2.896,run,.147,1],
     [0,(front+back)/2,40.275,front-back,low,3],
     [0,(deck+inner)/2,33.94,deck-inner,high,2],
     [0,(sill+rear)/2,27.877,sill-rear,base,1]
  ]
  const stone=(border,inner,panel,outerExtent,innerExtent)=>({
     style:'junghwa',border,inner,panel,outerExtent,innerExtent
  })
  // A tread in the inventory is followed by the lip of the platform.
  // Allow the stone cheeks to run beyond the top or bottom tread.
  const flights=[
     [0,front,0,6.892,1.748,6,.034,low,
       stone(.474,[1.321,.408],['jungLow',.881,1.161,3],[-.496,3.199],[-.162,1.493])],
     [0,deck,0,6.816,1.474,5,low,high,
       stone(.398,[1.273,.391],['jungHigh',.752,.763,2],[-.276,1.291],[-.078,1.253])],
     [0,back,180,3.418,1.416,5,.174,low,{style:'roll',border:.345,outerExtent:[-.122,1.348]}],
     [0,inner,180,2.728,.798,3,low,high,{style:'flight',border:0}],
     [0,rear,180,3.31,.57,3,high,base]
  ]
  for(const sign of [-1,1]){
    const z=15.563
    flights.push(
      [20.1375*sign,z,90*sign,3.084,1.39,5,0,low,{style:'roll',border:.345,outerExtent:[-.114,1.356]}],
      [16.97*sign,z,90*sign,2.636,.775,3,low,high,{style:'flight',border:0}],
      [13.9385*sign,1.986,90*sign,3.665,.539,3,high,base]
    )
  }
  for(const x of [-4.939,0,4.939])flights.push([x,sill,0,x?3.52:4.103,.556,3,high,base])
  const braziers=[-1,1].flatMap(k=>[
     [13.469*k,10.684,1.017,1.017,base+1.528],
     [17.811*k,17.603,1.352,1.352,low+1.08],
     [17.811*k,-11.165,1.352,1.352,low+1.08]
  ])
  detail(e,'중화전',{
    form:'audience',platform:base,height:18.562,columnHeight:5.002,
    source:{height:'실측 월대 입면 높이 차이를 단순화한 마당 기준. 2001 정면·종단면에서 용마루와 취두 상단의 비례를 환산한 추정값',
       column:'2001년 종단면 4.807 m와 주좌 0.195 m'},
    survey:{
      datum,postWidth:.571,postBase:.195,
      eave:9.442,overhang:4.025,sweep:.994,up:1.396,inset:.346,vent:[.734,12.056,.725,.821],
      dapo:3,reach:1.016,ganpo:[[2,2,3,2,2],[2,2,2,2]],
      ridgeSection:[17.421,18.562],chwidu:.845,crestWidth:.268,crestDepth:.837,
      figurines:9,figures:[
        ['master',181,338,261],['monkey',102,300,239],['turned',84,313,252],
        ['ears',87,284,254],['bent',80,269,246],['chest',74,317,279],
        ['stripes',109,252,278],['curlBack',78,228,248],['high',87,293,252]
      ],
      dragon:[.231,.394,.544],oldDragon:[.243,.424,.574],tosu:[.41,.395,.63],
      tablet:{frame:[3.878,1.654],field:[3.372,1.225],outline:[5.058,2.082],color:'gold'},
      court:{beds,flights,blocks:braziers,drive:[[0,mid,2.896,run,.147]]}
    },
    note:'2001 실측도 평면 149·월대 113~116·공포 23·지붕 53/122/136·취두 143·토수 145·향로 158. 창호와 계단 수는 덕수궁원안 18번 및 도판 대조. 5+4단 앞 계단 양쪽 바깥 소맷돌과 안쪽 석수는 154·155 및 66·67, 용문 판석 110·109. 같은 시기의 형상이 모두 남았는지 불명. 하월대 측면 돌계단은 1915년 4단 2곳, 정면도와 2005년 안의 배치로 추정. 단높이·행로 높이, 석물 위치·드므, 채색·서까래·용두·제9잡상 세부 추정. 네 귀 드므는 보수 후 평면 116, 향로 두 기는 의궤 사진과 실측도. 보수 전후의 드므 위치 차이는 전면 남측 두 점에 영향'
  })
  const land=e.district('중화전','중화전 월대 배면·북쪽 지반. 후면 4단과 기단 상단을 잇도록 정면보다 약 17 cm 높게 추정')
  land.plane('bench',-4.051,-17.734,4.051,-15.602,{height:datum+.174,radius:3.992,name:'중화전 배면 낙숫길',style:'finish'})
}

// Sheet 34 measures the surviving post axes. The original L-shaped
// footprint also includes the wing and the two shallow rear cupboards.
function seogeodang(e){
 const datum=.388,platform=1.13
 const step={style:'flight',border:0}
 const beds=[
   [-.54,.2175,21.098,9.475,platform,3],
   [-7.69,7.852,1.18,5.794,platform,3],
   [1.38,-4.86,1.898,.68,platform,3]
 ]
 const flights=[
   ...[-1,1].map(k=>[k*1.37,4.955,0,1.9,1.32,5,0,platform,step]),
   [9.087,4.955,0,1.212,1.29,5,0,platform,step],
   [-7.1,9.247,90,1.97,1.326,5,0,platform,step],
   [9.082,-4.52,180,1.697,.662,3,.34,platform,step],
   [1.38,-5.2,180,1.879,.666,3,.34,platform,step]
 ]
 // Leave space in front of the central doors. On either side the
 // projecting cupboards close the back of the raised deck.
 const blocks=[
    [-10.517,0,1.169,7.026,7.627],
    [0,-4.015,5.52,.985,2.183],
    ...[-1,1].map(k=>[k*5.52,-3.976,5.55,.956,4.009])
 ]
 detail(e,'석어당',{
   rank:0,bracket:'plain',height:10.35,platform,columnHeight:2.87,
   source:{height:'2015년 종단면도에서 정면 지반·기단·용마루까지 높이의 합. 양측 높이 차와 배면 보정은 추정',
      column:'수리 종단면도 2.24 m와 주초·귀틀 높이 630 mm. 네모기둥 9촌각과 실측 평면 치수 대조'},
   survey:{
     datum,postWidth:.275,postBase:.63,upperPost:.26,figurines:0,
     crossWing:'즉조당·석어당-석어당서익-001',upper:[16.56,3.65],upperBase:5.945,upperCrown:7.4,upperEave:7.8,upperOverhang:1.74,
     eave:4.59,overhang:1.74,sweep:.363,up:.338,
     tablet:board(.997,.397,.034,0,0,'ink'),
     boards:[[-1.38,'昔御堂御筆',board(1.416,.592,.094,.238,.366,'gold')]],
     court:{beds,flights,blocks}
   },
   note:'의궤 상 52면, 1915 원안 87~89번과 해제 307~310쪽, 1938년 덕수궁사 사진, 2015년 수리 도판 11·13·22·24·34·36·41~43. 주간은 수리도면에 따르고 계단·배면 가퇴·서쪽 날개채를 1906년 도설과 조사표로 보완. 위층 서단의 벽돌 벽과 채광창, 겹치는 처마·계단 위치·기단 돌 수·창호·두 현판의 크기와 아래층 어필 위치는 추정. 고종 어필의 재료는 조선왕실의 현판 I 409쪽'
 })
 const {plane}=e.district('즉조당·석어당','석어당 앞면 기단 4단과 배면 2단의 높이 차이를 보행면에 반영한 추정 지반',[22.579,-41.583])
 plane('bench',-7.371,5.112,9.962,10.234,{height:datum,radius:1.622,name:'석어당 앞마당',style:'finish'})
 plane('bench',-8.737,-6.351,9.968,-4.717,{height:datum+.34,radius:1.267,name:'석어당 뒤뜰',style:'finish'})
}
