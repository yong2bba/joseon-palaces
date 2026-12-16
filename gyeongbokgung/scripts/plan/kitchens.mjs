// 2008년 국립문화재연구소 『경복궁 발굴조사보고서 1 소주방지』.
// CAD 중심·외곽에서 원도의 쓰임이 바뀌는 칸, 발굴된 초석 간격과
// 『궁궐지』 239쪽의 행각 단위로 분할한다. 구획은 앞에서부터 기록.
// 주 = 廚, 청 = 廳, 고 = 庫, 방 = 房, 문 = 門.
import {areaOf,buildings,H,S,C,opening,plane,plot,row,wall} from './kit.mjs'

// A room facing into a court is read locally left to right in the
// renderer. The historical strings below follow the sheet, W-E or N-S.
function wing(name,l,t,r,b,angle,layout,note,d=1,o={}){
  const n=layout.length
  const doors=[]
  for(let i=0;i<n;i++)if(layout[i]==='문')doors.push([i,null,1,{
    platform:.126,tag:name+'문',note:'원도 '+name+' '+(i+1)+'번째 칸에 門. '+note
  }])
  const start=buildings.length
  row(l,t,r,b,n,d,doors,{angle,vertical:angle%180===90,form:'cookRange',platform:.251,post:2.754,
    height:5.372,rank:1,tag:name,note:'원도 '+name+' '+layout+'. '+note,...o})
  const parts=buildings.slice(start)
  let index=0
  for(const p of parts){
    const section=layout.slice(index,index+=p.bays[0])
    p.survey={...p.survey,rooms:angle===90||angle===180?[...section].reverse().join(''):section}
  }
  return angle===90||angle===180?parts.reverse():parts
}
function courtyard(label,l,t,r,b,rooms,east,south,west,note){
  const id=label.split('|')[0]
  const depth=10.32,side=5.16,front=rooms.length
  const first=rooms.indexOf('청'),count=rooms.split('청').length-1
  if(![9,11].includes(front)||east.length!==5||south.length!==front||west.length!==5)throw Error(id+' 주간 확인')
  const main=H(label,l,t,r,t+depth,front,2,{
    form:'kitchen',rank:1,bracket:'plain',roof:'matbae',platform:.412,height:5.372,post:2.593,
    survey:{rooms,openBays:[first,count],porch:[.31,.696],postWidth:.269},
    note:note+' / 원도 서쪽부터 '+rooms+'. 발굴 주간 약 2.45m, 양통 4.90m. 평면 중심과 도리통은 CAD. 높이는 사진 추정'
  })
  const a=t+depth,z=b-side
  const sides=[[main],
    wing(id+'동행각',r-side,a,r,z,270,east,'본채 동쪽 끝에서 남쪽으로 5주간'),
    wing(id+'남행각',l,z,r,b,180,south,'중간의 퇴는 별도 집계'),
    wing(id+'서행각',l,a,l+side,z,90,west,'본채 서쪽 끝에서 남쪽으로 5주간')]
  for(const [i,pieces] of sides.entries()){
    for(const [j,p] of pieces.entries()){
       p.survey={...p.survey,cookhouse:id,eave:3.535,overhang:1.424,up:0,roofTurns:[
          j===0?sides[(i+3)%4].at(-1).id:null,
          j===pieces.length-1?sides[(i+1)%4][0].id:null
       ]}
    }
  }
  plane('paving',l+side-.15,a-.16,r-side+.15,z+.15,{name:id+' 안마당',source:'2015년 복원 소주방의 포장. 고종 때 재료와 줄눈 추정'})
  return sides
}

export function cookhouses(){
  areaOf('소주방','restored')
  courtyard('복회당|福會堂',896.5,975.54,952.5,1017.35,'주주방방청청청방방주주','방방청문방','청방방주고문청방방청청','청방방주청',
    '생물방(生物房). 궁궐지 239쪽과 소주방지 발굴조사 본채 11×2칸. 원도 양끝 부엌과 가운데 대청')
  wing('복회당동외북채',952.5,975,977,980.5,0,'고고고방청','원도 북쪽 庫 세 칸, 房·廳. 퇴를 본 칸에 포함')
  wing('복회당동외동채',977,969,983.5,1017.35,270,'방방방주문방방주고','원도 가운데 門 한 칸과 남북 각 4칸')
  wing('복회당동외서채',963,985,968,1017.35,90,'주방청고고고','서편 부엌과 대청, 남쪽 곳간 세 칸')
  wing('복회당동외사잇채',968,995.5,977,1004.5,0,'방청','남쪽 퇴 포함 3칸',1.5)
  wall('897,975.54 897,969 915,969 915,972 921,972 921,970 940,970 940,959')
  wall('946,970 958,970 958,972 963,972 963,969 977,969')
  opening(952.5,1017,963,1017,2.02,7.9,null,'원도 복회당 동쪽 사잇담에 꺾인 지점. 복원 조감도 일각문')
  opening(968,1017,977,1017,1.67,7.36,null,'원도 복회당 동쪽 두 번째 사잇담과 복원 조감도')
  courtyard('내소주방|內燒廚房',841,1034.78,886.5,1076.35,'주방청청청방방주주','방방문주방','방청방청고고청청방','주방청주방',
    '수라를 장만하는 부엌. 궁궐지 239쪽과 발굴조사 9×2칸. 동행각 가운데 문은 원도에서 확인')
  wing('내소주방동익북채',886.5,1034.78,901.5,1039.94,0,'청청방','동쪽 ㄱ자 부속채. 궁궐지 239쪽 동행각 11칸 일부')
  wing('내소주방동익동채',895.5,1039.94,901.5,1055.1,270,'방주주','원도 房과 부엌 두 칸')
  opening(886.5,1054.6,895.5,1054.6,1.57,7.03,null,'원도 내소주방 동행각의 협문과 복원 조감도',3.18)
  S('창고|倉庫',891,1077.5,897,1088.5,2,1,{form:'store',angle:270,note:'원도 우물 남쪽 庫 두 칸. 발굴 위치와 다름. 궁궐지 239쪽 2칸'})
  const [,,front]=courtyard('난지당|蘭芝堂',908.5,1034.45,965,1075.91,'주주방방청청청청방방주','주고고문방','주주방방청청청청문청방','방방방고고',
    '외소주방(外燒廚房). 궁궐지 239쪽과 소주방지 발굴조사 11×2칸. 원도 서쪽에서 5~8번째 칸의 廳과 앞쪽 退')
  const pitch=(965-908.5)/11
  C(908.5+4*pitch,1068.19,908.5+8*pitch,1070.75,4,.5,{angle:180,form:'leanTo',tag:'난지당남행각퇴',open:true,
    platform:.251,post:2.754,height:5.372,rank:1,survey:{eave:3.535,porch:[.176,.1],sharedRoof:front.at(-1).id},
    note:'원도 남행각 廳 네 칸 앞의 반 칸 퇴. 발굴에서 기초 미확인. CAD에는 門 앞으로도 이어지나 원도의 4주간을 따름'})
  wing('난지당동외행각',976,1026,983.5,1079,270,'고'.repeat(11),'원도 庫 11칸. 궁궐지 양통과 별도로 도면의 폭 및 반 칸 퇴로 13칸 반',1.5,{form:'store',kan:13.5})
  wall('965,1054 976,1054')
  opening(965,1072,976,1072,2.18,8.56,null,'원도 난지당 동쪽 곳간에 면한 사잇담의 굴곡')
  wall('909.5,1034.45 909.5,1026');opening(909.5,1026,977,1026,21,27,null,'원도 난지당 뒤편 사잇담 굴곡');wall('895,1027 895,1017')
  wall('841,1034.78 841,1027 901,1027');opening(901,1027,901,1034.78,.8,6.7,null,'소주방 뒤 담과 꺾인 행랑 사이 통로 추정')
  wing('내소주방남외행각',847,1091.5,897,1098.5,180,'주방방청청청방방주고','궁궐지 239쪽 10×1.5칸. 원도 서쪽 10주간과 동쪽 꺾인 경계',1.5)
  wing('난지당남외행각',897,1093.41,973,1098.5,180,'고청방방주방방청청방방주방방청','궁궐지 239쪽 15칸. 원도 서쪽 한 칸 庫와 동쪽 14칸')
  wall('842,1076.35 842,1112');wall('973,1091 981,1091 981,1079')
  opening(981,1091,982,1110,1.08,7.1,null,'원도 소주방 남외행각 동남쪽 모서리. 복원 조감도 일각문')
  wall('937,959 937,971')
}
