import {detail,board} from '../details.mjs'

export function masters(e){
  // 서남쪽에서 본 동궐도. 월대의 세 계단 아래쪽으로 긴 어도가
  // 이어지고, 월대 끝에서는 가운데 한 계단만 거리로 내려선다.
  const lanes=[-4.96,0,4.96]
  detail(e,'돈화문',{
    form:'portal',platform:1.538,height:14.94,
    survey:{
      postWidth:.608,eave:8.062,overhang:3.293,upper:[19.375,5.58],
      upperBase:9.298,upperCrown:11.132,upperEave:12.571,upperOverhang:3.197,
      figurines:5,chwidu:1.146,ganpo:[[2,2,3,2,2],[2,2]],upperGanpo:[[1,2,3,2,1],[1,1]],
      tablet:board(2.785,.987,.092,.224,.142),
      court:{
        beds:[[0,14.12,25,18,1,3],[0,0,23.86,10.24,1.538,4]],
        flights:[
          [0,23.12,0,5.184,2.165,6,0,1,'sill'],
          ...lanes.map(x=>[x,5.12,0,x?3.643:4.217,1.139,3,1,1.538,'sill']),
          ...lanes.map(x=>[x,-5.12,180,x?3.643:4.217,3.187,9,0,1.538,'sill'])
        ],
        blocks:[[-9.223,-4.431,1.449,1.406],[9.223,-4.431,1.449,1.406]],
        drive:[[0,14.12,3.691,17.929,1]]
      }
    },
    note:'매일경제 1996.09.02 복원 기사 월대 약 25×18×1 m. 국가유산청 1904년 사진·정면·후면·상층 사진과 동궐도 병독. 월대 상하 단차와 계단 수, 어도 및 상부·현판·단청은 비례 추정. 궁궐지 외5포, 2026.11.09 현장 설명 보도에 따라 변경 전 잡상 5개씩으로 추정'
  })
  detail(e,'금천교',{
    form:'ansang',height:.492,survey:{panels:5},
    grid:[[3.55,5.4,3.55],[6.45,6.45]],
    note:'국가유산청 1121117620000 설명 및 구 사진 gc-10, 2021·2025년 자료 gc-8, gc-12. 판석 한 쪽 5장, 2개씩 안상 투각. 남 해태·북 거북. 삼도 중 5.4 m, 양협도 2.1 m씩, 개구 폭 2.5 m, 높이 1.5 m, 법수 간격 2.5 m 높이 1.1 m는 발굴보고서 154쪽. 난간과 석상은 상면 12.9 m 기준 비례 추정'
  })
  for(const id of ['진선문','숙장문']){
    const jin=id==='진선문'
    const {width,depth,grid}=e.get(id)
    const d=+(depth+1.341).toFixed(3)
    detail(e,id,{
      tier:jin?'A':'B',form:'portal',platform:.18,
      survey:{
        postWidth:jin?.522:.514,eave:jin?6.014:6.008,overhang:jin?2.718:2.694,
        up:.804,sweep:.328,gable:.387,inset:.521,
        figurines:5,chwidu:.817,tablet:board(jin?2.51:2.42,.913,.086,.194,.164),
        ...(jin?{ganpo:[[2,2,2],[2,2]]}:{}),
        court:{beds:[[0,0,width+.774,d,.18,1]],flights:[],drive:[[0,0,grid[0][1]-.732,d-.065,.18]]}
      },
      note:'궁궐지 258쪽과 동궐도의 단층 팔작 문·석로. 진선문은 금천교 발굴조사보고서 원색사진 2·4의 철거 전 및 복원 후 모습, 숙장문은 도상 및 진선문 참조. 지붕 곡선과 현판 비례, 잡상 5기씩 추정'
    })
  }
  // A 0.90 m plinth against the approach, only 0.285 m against the
  // north court. The grade breaks under the gatehouse. Extend this
  // difference to the flanking ranges as an approximation.
  e.district('인정전','인정문 정밀실측 표 4-2, 조정 전체 단차 추정')
    .plane('bench',-41.09,-19,41.13,68,{height:.615,radius:2,style:'finish',name:'인정문 안쪽 지면'})
  for(const id of ['좌월랑','우월랑']){
    const b=e.get(id)
    b.platform=.9
    b.height=6.187
    b.columnHeight=3.179
    b.bracket='ikgong'
    b.survey={...b.survey,datum:0,abut:id==='좌월랑'?-1:1}
    b.source.notes+=' / 인정문 실측 381쪽 월랑 기단과 정면 회벽, 내부 높이는 추정'
  }
  detail(e,'인정문',{
    form:'portal',platform:.9,height:10.793,columnHeight:4.861,bracket:'dapo',
    source:{height:'실측 정면도 381쪽 용마루와 취두 기준 역산',column:'실측 평주 평균 4.677 m에 주초 0.184 m 포함'},
    survey:{
      datum:0,postWidth:.52,postBase:.184,eave:7.059,overhang:2.98,up:.831,sweep:.379,gable:.435,inset:.495,
      figurines:5,chwidu:.946,crestDepth:.817,
      figures:[['master',328,468,304],['monkey',112,357,320],['horse',105,318,276],['turned',117,276,307],['low',98,293,299]],
      dragon:[.225,.361,.465],oldDragon:[.225,.467,.489],tosu:[.267,.245,.462],
      ganpo:[[2,3,2],[1,1]],tablet:board(2.347,1.006,.149,.45,.123),
      openTruss:true,leaves:[[3.405,3.885,4],[4.025,4.395,5],[3.433,3.935,4]],
      court:{
        beds:[[.004,.006,15.927,10.212,.9,3],[-.016,11.452,4.914,10.57,.225,1]],
        flights:[
          [-5.2165,5.112,0,5.486,1.406,4,0,.9],
          [  -.016,5.112,0,4.914,1.055,3,.225,.9],
          [ 5.2045,5.112,0,5.527,1.406,4,0,.9]
        ],
        blocks:[[-2.473,5.83,.399,1.427,1],[2.441,5.81,.344,1.398,1]],
        drive:[[-.016,11.452,2.218,10.555,.225]]
      }
    },
    note:'인정문 정밀실측(2010) 149~169·194~215·381·390·469쪽. 기단과 석계, 소맷돌 짐승 둘과 간포·잡상 5기, 서까래 노출. 3단 중앙계단 앞 어도와 4단 양옆 계단. 어도 높이·연장 길이 및 색·지붕 곡률 추정, 대한제국기 이화장 제외'
  })
  throneHall(e)
  councilHall(e)
  huijeongdang(e)
  daejojeon(e)
  lotus(e)
  archives(e)
  detail(e,'어수문',{
     tier:'B',form:'canopyGate',bracket:'dapo',
     survey:{postWidth:.21,datum:11.503,roofSize:[5.64,3.14],eave:3.91,overhang:1.02,
       dapo:3,ganpo:[[4],[1]],reach:.36,openTruss:true,up:.153,sweep:.057,figurines:0,dragon:[.146,.232,.321],
       tablet:board(1.289,.455,.058,0,0,'ink')},
     note:'주합루 실측 307~313쪽 일각문, 우진각, 3출목 다포 18조, 청판살문과 청룡·황룡 투각. 현 검정 세로 편액 대신 동아대본의 흰 가로 글판·녹색 문, 주합루에 딸린 출입문으로 B에 포함. 수평 길이와 현판, 층계 소맷돌의 양각 높이와 위치는 추정'
  })
  detail(e,'애련정',{
    tier:'B',rank:2,bracket:'plain',
    survey:{eave:3.223,up:.527,sweep:.216,hipTimbers:[.172,.194,.143,.521],figurines:0,
      tablet:board(1.154,.497,.049,0,0,'ink')},
    note:'1902년 중건·1932년 지붕 수리(보고서 전자 98쪽). 전자 70~82쪽 모접은 초석과 각기둥, 겹처마와 네 면의 하부 결구를 참조. 앞 세 면 낮은 난간에 녹색 궁판과 풍혈을 두고 북쪽에 출입구. 호리병 난간과 현 금속 절병통, 주련을 소급하지 않고 동아대본 2281에 그려진 형태로 추정. 절병통·현판 폭과 공포·누마루 높이는 비례 추정'
  })
}

function throneHall(e){
  const {plane}=e.district('인정전','1998 인정전 정밀실측 247~250쪽 배면과 동궐도. 원래 지표는 단면 비례로 추정')
  plane('bench',-12.65,-16.4,10.44,-11.72,{name:'인정전 뒤의 높은 대지',style:'finish',height:3.156,radius:5.55})
  // 247, 248. Heights from the front approach. In plan the three rear
  // aprons terminate close to, but not in line with, the rear wall.
  const lower=[0,18.64,39.2,19.38,1.38,3,.30]
  const upper=[0,5.53,32.48,35.48,2.736,3,.342]
  const sill=[0,-.345,29.018,23.71,3.123,2]
  const y=([,v,,d,h,,fall],z)=>+(h-(fall??0)*(.5+(z-v)/d)).toFixed(4)
  const south=(b)=>b[1]+b[3]*.5
  const a=south(lower),b=south(upper),c=south(sill)
  const approach={style:'injeong',border:.25,inner:[1.215,.25],panel:['injeong',.90,1.02,3]}
  const flights=[
    [0,a,0,6.236,1.59,6,.062,y(lower,a),{...approach,decorated:[4,5]}],
    [0,b,0,6.236,1.64,6,y(lower,b+1.64),y(upper,b),{...approach,decorated:[0,1,2,3,4]}]
  ]
  const z=14.6
  for(const dir of [-1,1]){
     flights.push(
        [dir*lower[2]/2,z,dir*90,2.126,1.524,6,0,y(lower,z),{style:'arc',border:.247}],
        [dir*upper[2]/2,z,dir*90,2.156,1.548,6,y(lower,z),y(upper,z),{style:'cloud',border:.23}]
     )
  }
  for(const x of [-5.31,0,5.31])flights.push([x,c,0,x?1.976:3.274,.826,3,y(upper,c+.826),sill[4]])
  // The three stone paths connecting the centre flight to the gate,
  // plate 243 and Donggwoldo. Rise and brick lengths estimated.
  const front=a+1.59,back=69.68-5.112,run=back-front,mid=(front+back)/2
  const way=[[0,mid,6.236,run,.062,1],[0,mid,2.18,run,.143,1]]
  // Small individual door stones under the centre bays, as drawn in
  // volume 2287. Modelled as part of the setting under the lower frame.
  detail(e,'인정전',{
    height:23.187,platform:sill[4],columnHeight:5.154,form:'audience',
    source:{height:'실측 150·247·251쪽 상층 암키와 +23.187 m, 어칸 용마루 상단선 +24.55 m. 취두 상단 +26.03 m는 그림 축척으로 추정',column:'실측 주초 상면 +3.426, 창방 하단 +8.277 m. 하층 주열 높이에 주초 포함'},
    survey:{
      datum:.615,postBase:.303,postWidth:.608,eave:10.062,overhang:3.608,upperPost:.505,
      upper:[21.389,15.278],upperBase:11.893,upperCrown:14.168,upperEave:16.031,upperOverhang:3.847,
      dapo:3,reach:1.008,ganpo:[[2,2,3,2,2],[2,2,2,2]],upperGanpo:[[1,2,3,2,1],[1,2,2,1]],
      figurines:9,figures:[
        ['master',250,335,273],['monkey',77,285,220],['turned',97,330,250],
        ['high',83,310,215],['low',75,300,240],['horse',75,300,270],
        ['chest',95,310,220],['bent',70,280,230],['stripes',88,270,240]
      ],
      dragon:[.224,.372,.59],tosu:[.25,.36,.45],chwidu:1.485,crestDepth:.955,ridgeSection:[24.55,26.03],vent:[1.49,18.745,.59,1.097],hipTimbers:[.38,.488,.403,4.189],
      tablet:{frame:[3.16,1.313],field:[2.81,.983],outline:[4.135,1.735],color:'ink'},
      court:{drive:[[0,mid,2.18,run,.143]],beds:[...way,lower,upper,sill,...[-5.343,0,5.343].map(x=>[x,9.84,x?2.408:2.768,1.166,3.277,1])],flights}
    },
    note:'실측 68~72·85~105·136~139·150~153·188~189·243~251·363쪽, 정면도와 측면도의 월대 단차·기울기·석계 비례. 한국의 전통문양 1087·1170·1171·1172·1041. 동궐도 양본의 붉은 꽃살, 중앙 세 칸 궁판, 양끝 전돌, 금속 이화장 이전의 회마루와 밝은 현판. 1904년과 다르게 협칸도 네 짝으로 해석. 두 월대 서수·구름무늬, 좌우 12쌍 품계석(중심에서 4.92 m)·삼도와 잡상 9기+용두, 색채·높이와 소실 부재 등 추정'
  })
}

function councilHall(e){
  const upper=1.153,base=1.574
  detail(e,'선정전',{
    platform:base,columnHeight:4.203,height:12.024,
    source:{height:'2014 A-04·06 취두 꼭대기 약 13.05 m를 기준으로 역산. 기단과 회전축 위치는 측면도 비례',column:'궁궐지 265쪽 기둥 13자에 주초 약 0.18 m 더한 추정'},
    survey:{
      postWidth:.427,postBase:.18,eave:7.367,overhang:3.079,up:.838,sweep:.668,
      ganpo:[[2,2,2],[1,2,1]],dapo:2,reach:.654,
      glaze:0x206968,figurines:0,chwidu:.695,crestDepth:.625,
      dragon:[.214,.349,.425],tosu:[.254,.286,.391],hipTimbers:[.29,.321,.277,2.835],
      tablet:board(2.118,.771,.072,.141,.041,'white'),
      court:{
        beds:[
          [0,2.077,16.566,18.118,upper,3],
          [0,.007,15.124,12.415,base,1],
          ...[-4.29,0,4.3].map(x=>[x,5.492,x?1.622:2.158,.882,1.718,1])
        ],
        flights:[
          [0,11.136,0,4.873,1.49,5,.156,upper,'sill'],
          [0,6.2145,0,3.264,.627,2,upper,base],
          ...[-1,1].map(x=>[x*8.283,8.355,x*90,1.986,1.561,6,0,upper,{style:'arc',border:.254}])
        ],
        blocks:[[-7.173,10.539,.79,.79,1.68],[7.173,10.539,.79,.79,1.68]]
      }
    },
    note:'동궐도 양본의 녹청색 기와·붉은 띠살문·복도각과 2014 배치·정면·양측면. 현 사진에서 양성바름과 잡상 없음. 용두·취두·토수·간포 수와 현판은 A-04, 1904·2021~2025 국가유산청 사진의 비례 추정. 그림에서 보이지 않는 작은 드므 두 점은 한국민족문화대백과와 사진에서 소급한 추정'
  })
}

function huijeongdang(e){
  const deck=2.09,paving=.137
  detail(e,'희정당',{
    platform:deck,height:9.34,bracket:'ikgong',
    source:{height:'동아대본 2282·2285와 고려대본. 장초석 높이와 지붕 곡선은 누상 기둥·칸 너비에 대한 비례 추정'},
    survey:{
      postWidth:.283,eave:6.323,overhang:2.168,up:.723,sweep:.54,
      figurines:0,chwidu:.978,crestDepth:.693,
      dragon:[.238,.447,.449],tosu:[.248,.244,.342],
      tablet:board(2.563,.661,.071,0,0,'ink'),
      boards:[[-6.2,'賞春樓'],[6.2,'望月樓']],
      court:{
        raised:deck,
        beds:[
          [.749,1.318,18.172,12.734,paving,1],
          [0,0,16.02,8.89,deck,1],
          [8.476,3.087,.932,1.42,deck,1]
        ],
        flights:[
          ...[-3.1,0,3.1,6.2].map(x=>[x,4.445,0,1.213,2.184,10,paving,deck]),
          [8.476,3.797,0,.932,2.168,10,paving,deck]
        ]
      }
    },
    note:'동궐도 짙은 붉은 살창·아래 녹색 머름·석주와 양성마루, 나무계단 4+1. 중앙 희정당과 좌우 상춘루·망월루 편액은 동아대본과 국립고궁박물관 해설. 이익공은 1647년 의궤 기록을 간접 참조. 1833년 화재 전 치수·색·동측 계단참·문짝·배면은 추정'
  })
}

function daejojeon(e){
  const top=2.152,court=1.677
  detail(e,'대조전',{
    source:{height:'중앙 솟을부 상단 12.42 m와 양 옆 11.17 m, 단면은 동아대본의 어칸 폭 비례로 추정'},
    survey:{
       postWidth:.359,postBase:.162,eave:7.958,overhang:2.689,up:.762,sweep:.418,
       tablet:board(2.973,.924,.086,0,0,'ink'),
       figurines:3,figures:[['master',134,366,247],['monkey',118,326,286],['turned',109,311,273]],dragon:[.224,.345,.461],tosu:[.213,.208,.361],
       court:{
          beds:[
            [0,0,32.714,14.226,court,4],
            [0,9.9805,11.512,5.735,court,4],
            [0,-7.613,3.031,1,court,4],
            [0,0,32.173,13.674,top,1]
          ],
          drive:[[0,10.398,1.967,4.815,court]],
          blocks:[[-6.742,13.79,1.151,1.151,1.23],[6.742,13.79,1.151,1.151,1.23]],
          flights:[
            [0,12.848,0,2.629,2.929,9,0,court,{style:'head',border:.341}],
            ...[-1,1].map(s=>[s*5.756,9.564,90*s,2.631,2.717,9,0,court,{style:'roll',border:.286}]),
            ...[-3.72,0,3.72].map(x=>[x,6.837,0,1.739,.937,3,court,top]),
            [0,-8.113,180,2.963,2.348,9,0,court],
            [0,-6.837,180,2.866,.792,3,court,top],
            ...[-1,1].map(s=>[14.871*s,7.113,0,1.802,2.499,9,0,court])
          ]
       }
    },
    note:'동아대본 2285·고려대본과 역주조선왕조실록, 국립고궁박물관 대조전 6쪽. 가운데 세 칸만 높은 솟을무량각·붉은 방주·띠살, 월대의 판장과 청색 휘장 세 벌. 월대 길이 18자 5치는 궁궐지 263쪽, 폭은 도형 주석의 36자에 장대석 폭을 보탰다. 4단 석축 높이와 두 서수, 측면 소매 나선, 배면은 추정'
  })
  for(const id of ['융경헌','흥복헌']){
    const b=e.get(id)
    Object.assign(b,{platform:1.031,form:'linkedHall',columnHeight:2.765,height:6.134,bracket:'ikgong',
       survey:{eave:4.615,postWidth:.219,overhang:1.512,figurines:0}})
    b.source.notes+=' / 대조전보다 낮은 앞툇마루 난간과 장초석은 도상 비례'
  }
  e.get('집상전').survey.tablet=board(2.461,.763,.061,0,0,'ink')
  const b=e.get('징광루')
  b.survey={...b.survey,glaze:0x197866,figurines:4,chwidu:.948,postWidth:.309,
     eave:5.14,overhang:2.529,upperBase:6.668,upperCrown:9.247,upperEave:10.417,upperOverhang:2.187,
     upper:[11.624,7.157],boards:[[0,'景薰閣']],
     tablet:board(2.819,.833,.067,0,0,'ink')}
}

// First tablet on the post at the north jamb of the eastern door.
// Read clockwise from the water towards the hill and back.
function lotus(e){
  const verses=['千叢艶色霞流彩','十里淸香麝裂臍','閬苑列仙張翠蓋','大羅千佛擁香城','翠丹交暎臨明鏡','花葉俱香透畫簾','晴萼三千宮臉醉','雨荷五百佛珠圓','龜戲魚遊秋水裏','露繁風善早涼時']
  const e1=3.8655,e2=2.86,e3=1.855
  const z1=-4.178,z2=-1.552,z3=2.168,z4=3.173,z5=4.178,mid=.308
  const rails=[
     [-e3,z1,e3,z1],
     ...[-1,1].flatMap(s=>[
       [s*e3,z1,s*e3,z2],
       [s*e3,z2,s*e1,z2],
       [s*e1,z2,s*e1,mid-.52],[s*e1,mid+.52,s*e1,z3],
       [s*e1,z3,s*e2,z3],[s*e2,z3,s*e2,z4],
       [s*e2,z4,s*e3,z4],[s*e3,z4,s*e3,z5],
       [s*e3,z5,s*.52,z5]
     ])
  ]
  detail(e,'부용정',{
    survey:{postWidth:.165,eave:3.409,overhang:1.251,spire:0,
       tablet:board(.99,.4,.035,0,0,'ink'),
       verses:verses.map((text,i)=>[i,text,.138,1.202]),
       portico:{
         head:2.767,
         plinths:[[-4.445,-1.268,4.445,2.748,.2],[-3.44,2.748,3.44,3.753,.2],[-2.435,3.753,2.435,4.758,.2]],
         slabs:[[-e3,z1,e3,z2],[-e1,z2,e1,z3],[-e2,z3,e2,z4],[-e3,z4,e3,z5]],
         rooms:[[-1.235,-3.558,1.235,-.932],[-3.2455,-.932,3.2455,1.548],[-2.24,1.548,2.24,2.553],[-1.235,2.553,1.235,3.558]],
         posts:[],rails,stairs:[[-e1,mid,-90,1.027,1.087,4],[e1,mid,90,1.027,1.087,4],[0,z5,0,1.027,1.087,4]]
       }
    },
    note:'해체실측 전자 112~125·288~318쪽. 네 합각, 네 팔의 취두와 가운데 절병통은 2012년 동궐도 고증 수리 후. 물가 완자살과 나머지 띠살·서로 다른 높이의 계자난간과 평난간, 편액 990×400 mm, 주련 10판. 주련의 자형·문색과 못방향 석주 물속 부분은 추정'
  })
}

// Juhamnu. The dimension strings in the horizontal datum plan are
// slightly different on opposite sides. Both decks use the lower grid.
function archives(e){
  const b=e.get('주합루'),h=1.455
  const {plane}=e.district('규장각 기단','주합루 정밀실측 139, 143, 460~461쪽',b.center,b.orientation)
  // West, east and rear are higher than the front court. Stop the
  // transition before the steps rather than tilting the stone treads.
  for(const [x,z,w,d,t] of [[-9.59,1.24,4.1,3.57,.155],[9.57,1.24,4.09,3.57,.164],[0,-7.19,4.13,3.92,.225]]){
     plane('bench',x-w/2,z-d/2,x+w/2,z+d/2,{name:'주합루 계단 하단',height:14.343+t,radius:2.3,style:'finish'})
  }
  const plain={style:'flight',border:0}
  detail(e,'주합루',{
    bracket:'ikgong',height:11.956,
    source:{height:'2016 정밀실측 139·153·266·447쪽, 앞 지면에서 기단 +1.455, 중앙 용마루 상단 +9.501 m. 좌측 취두 높이 1 m를 더한 추정'},
    survey:{
       datum:14.343,postBase:.303,lowerFloor:1.811,upperBase:4.19,eave:6.765,overhang:2.26,
       ridgeSection:[10.956,11.956],chwidu:1,figurines:0,dragon:[.18,.352,.418],hipDragon:.724,tosu:[.355,.417,.525],
       hipTimbers:[.236,.243,.213,1.516],up:.914,sweep:.462,gable:.423,inset:.363,
       tablet:board(1.964,.885,.126,0,0,'ink'),
       court:{beds:[[0,0,17.345,13.016,h,4]],flights:[
          [0,6.508,0,2.52,1.655,6,0,h,{style:'juham',border:.345}],
          [-3.079,6.508,0,1.548,1.553,6,0,h,plain],
          [3.109,6.508,0,1.55,1.573,6,0,h,plain],
          [-8.6725,1.24,-90,1.55,1.283,5,.155,h,plain],
          [8.6725,1.24,90,1.55,1.238,5,.164,h,plain],
          [0,-6.508,180,1.55,1.238,5,.225,h,plain]
       ]}
    },
    note:'동아대본 2280의 두 층 붉은 난간과 녹색 궁판, 상층 흰 바탕 편액. 잡상 줄은 그림에서 읽히지 않아 생략, 현 건물 귀마다 5개(실측 267~268쪽)의 설치 연대 미상. 실측 143·145·153·206·266·282~291·444~451·460~462쪽. 계단 장대석 앞 5단·나머지 4단에 갑석까지 한 단씩 더했다. 앞·뒤·좌·우 기단 높이와 포작·창살·주련 없는 면 색 추정'
  })
}
