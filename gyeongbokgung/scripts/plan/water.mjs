// 元圖 奎貴9978. The red grid isn't rigidly registered to the CAD plan.
// Keep original pixels next to the interpreted positions, even for tiny
// glyphs which are absent in the modern tracing.
import {plane,plot} from './kit.mjs'

function well(name,x,y,i,j,mark,style,notes,ext={}){
   const spec={
     plain:['circle',.373,.699,.664,2.217],
     round:['circle',.407,.684,.578,3.802],
     square:['square',.361,.663,.626,3.864],
     cut:['square',.34,.623,.612,2.08],
     octagon:['octagon',.479,.822,1.08,4.297],
     kitchen:['circle',.6,.975,.6,4]
   }
   const [shape,radius,rim,height,width]=spec[style]
   const styleSource=style==='kitchen'?'소주방지 발굴조사 도면 16. 위치 해석은 원도 우선':
      style==='plain'||style==='cut'?'원도 기호의 테두리 모양과 복원 우물에 비춰 추정':'복원 우물 사진 참조. 모양·치수 추정'
   plot('well',[[x,y]],{name,original:[i,j],mark,style,shape,radius,rim,height,width,
     source:'북궐도형 원도 '+mark+'. '+notes+'. '+styleSource,...ext})
}

well('세답방 북정',353.31,222.8,2073,1641,'□井','cut','동쪽 두 세답방 중 윗채의 동북 모서리. CAD 사각형')
well('서측세답방 우물',143.765,316.15,637,2222,'□井','square','태원전 서쪽 세답방의 마당. 남행각 출입칸 북쪽',{facing:0})
well('세답방 남정',361.7,314.8,2102,2288,'○井','round','태원전 동쪽 세답방 아래채와 담 사이. CAD 검은 원',{facing:0})
well('육우정 남쪽 우물',864.87,423.69,5610,3032,'○井','plain','남여고 남쪽 마당, 현강문 서남쪽')
well('성안문 남쪽 우물',1163.95,436.2,7707,3169,'□井 추정','cut','성안문 서남쪽. 겹선 중앙의 글자가 매우 작아 불확실')
well('영훈당 우물',759.04,524.6,4828,3725,'○井','plain','함지문 북쪽. 원도보다 CAD의 작은 윤곽을 우선')
well('진전소주방 우물',1047.93,527.48,6910,3746,'○井','plain','북퇴의 서북쪽으로 꺾인 담 안')
well('벽혜당 동편 우물',1181.26,675.61,7854,4714,'○井','plain','동쪽 궁장과 나란한 네 칸 독립채의 서쪽')
well('숙설소 서쪽 우물',389.55,753.9,2306,5149,'○井','plain','임숙문 동쪽. 숙설소 서행각에서 세 주간',{bucket:true})
well('청목문 안 우물',218.936,795.065,1146,4708,'○井','plain','청목문 동측 북행각의 남쪽')
well('침채고 남쪽 우물',598.72,912.04,3743,6206,'○井','round','아미산 서편 담과 경회지 사이. 교태전 부근의 원형 우물 참고',{facing:0})
well('인지당 우물',815.12,985.2,5244,6675,'○井','plain','인지당 서남쪽, 송인당과 가서문 북쪽')
well('응지당 서쪽 우물',631.42,1046.43,3971,7042,'○井','octagon','강녕전 서북쪽. 응지당 서남 모서리와 자선당 사이 사잇담 남쪽 팔각 석대')
well('내소주방 우물',893.83,1069.85,5799,7227,'□井','kitchen','내소주방 동남쪽. CAD와 발굴 위치에 차이가 있음')
well('천추전 앞 우물',625.49,1183.46,3906,7905,'○井','plain','사정전 내정 서편 용신당과 천추전 사이')
well('만춘전 앞 우물',803.61,1182.7,5171,7906,'○井','plain','사정전 내정 동편 건인각과 만춘전 사이')
well('주원 서편 우물',391.6,1236.8,2302,8201,'○井','plain','약방과 주원 사이 길의 우물',{bucket:true})
well('유화문 남쪽 우물',567.87,1544.31,3496,10210,'○井','plain','금천 북안. 배설방과 궐내각사 사이')
well('내사복 북정',399,1698,2303,11112,'○井','plain','내사복 가운데 동서 두 채 사이. CAD의 검은 원',{bucket:true})
well('내사복 남정',398,1826,2305,11943,'○井','plain','중마랑 서쪽. CAD의 검은 원')

// ‘島’ is written inside a tiny circle inside the six-by-six red grid.
// Preserve the square CAD outline and the relative diameter of the island.
plane('pond',322,783,351,813,{name:'임숙문 동쪽 못',original:[1935,5447],
 source:'임숙문 동남쪽. CAD 사각형과 원도의 島를 보고 네모난 못으로 추정'})
plane('island',333.52,795.02,339.48,800.98,{name:'임숙문 동쪽 못의 섬',shape:'circle',source:'원도 둥근 島 기호의 지름 비율. 호안과 수종 추정'})
