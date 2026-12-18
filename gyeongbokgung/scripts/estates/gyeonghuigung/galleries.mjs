import {joinRange} from '../../plan/kit.mjs'
import {restored,repeat} from '../kit.mjs'

// 숭정전 월랑. 2022 A-201~203, 219~220, 237~238. The staggered
// breaks in the interior stair and the roof are deliberately different.
// Each parcel carries its own datum even where two share one roof.
const profile={
  form:'cloister',...restored,post:3.37,height:6.199,platform:.384,rank:1,bracket:'ikgong',
  postRef:'A-226 및 A-239 남월랑 단면 200 mm 초석과 기둥부 3170 mm. 경사지 대응 높이는 입면 비례 추정',
  heightRef:'A-204·206·225·226 및 239 입면. 처마·종도리와 지붕 두께, 단차는 주간에 비례해 추정',
  note:'A-226 단면 평주 450, 고주 420, 처마도리 310, 대보 280×460. 화방벽과 살창·강회다짐 바닥은 복원 사진. 19세기 색과 바닥고·기둥별 높이 추정'
}
const round=x=>Math.round(x*1000)/1000
const surface=(datum,outside)=>({postWidth:.45,postBase:.2,overhang:2.055,eave:4.024,up:0,
    datum,outside,openTruss:true,porch:[0,.453],court:{beds:[],flights:[],across:true}})
export function galleries({C,G}){
  for(const s of [-1,1]){
    const east=s>0
    const wing=east?'동':'서',turn=-90*s
    const x=east?31.841:-29.199
    const grid=east?[2.635,...repeat(6,3.41),2.79,2.79]:[2.79,2.79,2.79,...repeat(5,3.41),1.985]
    const sv='2022 A-201~203 월랑 너비 27.405·13.330·28.675 m, 깊이 5.580 m'
    const face=C(null,[east?20.2935:-21.0765,57.228],east?28.675:27.405,5.58,9,2,{...profile,
       survey:surface(9.929,1),grid:[grid,[2.79,2.79]],sizeRef:sv,tag:wing+'남월랑'})
    face.survey.court.beds.push([0,0,face.width,6.486,.384,1],[0,-3.431,face.width,.384,.186,1])
    if(!east)face.survey.court.blocks=[[-face.width*.5+1.395,-2.79,2.79,.277,3.44]]
    const sizeRef=east?'A-219·220 동월랑 41.044+32.240 m, 북단 두 칸 2.79 m. 나머지 3.224 m'
                  :'A-237·238 서월랑 38.192+32.240 m, 북단 네 칸 3.1 m. 나머지 3.224 m'
    const data={...profile,sizeRef,tag:wing+'월랑'}
    let z=54.438
    const run=[]
    // The longitudinal drawing counts from the south. Reverse east
    // sections and the stair vectors together when writing local coords.
    const section=(bays,datum,door=false)=>{
       const width=round(bays.reduce((n,v)=>n+v,0))
       const survey=surface(datum,-1)
       const pt=[x,round(z-width/2),turn]
       const a=door?G(east?'여춘문|麗春門':'의추문|宜秋門',pt,width,5.58,1,2,
          {...data,form:'inset',survey,rank:2,note:'정조 경희궁지 '+wing+'문, 현 '+wing+'월랑 통행칸. '+profile.note})
         :C(null,pt,width,5.58,bays.length,2,{...data,survey,grid:[east?[...bays].reverse():bays,[2.79,2.79]]})
       z=round(z-width)
       run.push(a)
       const {beds,flights}=survey.court
       const pos=u=>round((width/2-u)*s)
       const at=y=>round(y-datum)
       // Two small stairways fit between the three rows of posts.
       // Landings are set back from the break in the roof above.
       function flight(end,n,y,h){
         const d=.3*(n-1)
         for(const j of [-1,1])flights.push([pos(end),1.395*j,s*90,1.2,round(d),n,at(y),at(h),'plain'])
       }
       function ledge(l,r,y,h=y){
         const u=pos((l+r)/2),w=round(r-l),v=at(east?h:y),drop=round((h-y)*s)
         beds.push([u,0,w,6.486,v,2,drop])
         if(door)beds.push([u,-3.433,w,.389,round(v-.191),1,drop])
         if(y!==h||door)beds.push([u,3.433,w,.389,round(v-.191),1,drop])
       }
       return {width,flight,ledge}
    }
    // Y3 to Y14. The short first run continues to the V of the
    // southern roof. Ramp in the paving rises beneath straight eaves.
    const slope=(n,base,low,high,door=false)=>{
      const {ledge,width}=section(repeat(n,3.224),base,door)
      ledge(0,width,low,high)
    }
    slope(2,9.929,10.313,10.46)
    slope(7,10.851,10.46,11.054)
    slope(1,10.851,11.054,11.14,true)
    slope(1,10.851,11.14,11.235)
    for(const [datum,low,high,grid] of [
      [11.91,11.235,12.294,repeat(4,3.224)],
      [12.961,12.294,13.345,east?repeat(4,3.224):[3.224,3.224,3.224,3.1]]
    ]){
       const {ledge,width,flight}=section(grid,datum)
       ledge(0,1.52,low);ledge(1.52,width,high)
       flight(1.52,5,low,high)
    }
    const y=east?14.184:14.381,top=east?15.394:15.773
    const {ledge,width,flight}=section(east?[3.224,3.224,2.79,2.79]:repeat(3,3.1),round(top-.384))
    const first=east?1.22:1.52,second=width-(east?5.58:3.1)+.822
    ledge(0,first,13.345);ledge(first,second,y);ledge(second,width,top)
    flight(first,east?4:5,13.345,y)
    flight(second,east?6:7,y,top)
    joinRange(run)
    for(const b of run){
       b.survey.openEnds=[true,true]
       b.survey.eave=4.024
    }
    run.at(-1).survey.openEnds[east?0:1]=false
    face.survey.valley=[run[0].id,true]
    run[0].survey.valley=[face.id,false]
  }
}

// Single aisles at the sides of Jajeongjeon. The wing leading out of
// the hall has open bays on both sides. Where it turns south a red
// plaster wall and latticed lights back the stone-faced return.
export function privyGalleries(R){
 const common={...restored,m:1,tag:'자정전동서월랑',post:2.823,form:'cloister',height:5.186,
    platform:.219,rank:1,bracket:'ikgong',
    note:'A-101 주열과 국가유산청 경희궁지 48·60·68~71, 서울시 양인억 자정전. 연접한 개방 행각에서 한 줄의 월랑으로 이어짐. 석축과 문, 기둥 높이·단차는 사진 비례 추정'}
 function arrange(parts,outside,across=false,rise=false){
    for(const [i,b] of parts.entries()){
       const high=rise&&!i,door=b.structure==='gate'
       const diff=across?1.336:high?.85:0
       const w=b.width,d=b.depth+.505,a=w/2
       const beds=[],flights=[]
       const sideSlope=high?1.555-diff:.219
       if(high){
          const end=-a+.686,last=end+1.742
          beds.push([end-.343,0,.686,d,sideSlope,2],[(a+last)/2,0,round(a-last),d,.219-diff,2])
          flights.push([round(end),0,90,2.153,1.742,7,round(.219-diff),round(sideSlope),'plain'])
       }else beds.push([0,0,w,d,.219,1])
       if(across){
          b.open=true
          if(!door)b.form='covered'
       }
       b.platform=.219
       b.columnHeight=common.post
       b.bracket=common.bracket
       b.height=common.height
       b.survey={...b.survey,openEnds:[across||i>0||rise,across||i<parts.length-1],
          overhang:1.582,postWidth:.339,postBase:.187,
          outside,openTruss:true,datum:round(15.036+diff),up:0,eave:3.525,
          porch:[0,.253],court:{beds,flights,across:true}}
       if(door)b.source.notes+=' / '+common.note
    }
 }
 arrange(R([-15.621,-1.052],[-5.735,-1.052],4,2.414,[],common),-1,true)
 arrange(R([5.735,-1.052],[15.653,-1.052],4,2.414,[[1,null,1,{note:'명덕문과 자정전 뒤로 통하는 동월랑 한 칸으로 추정',tag:'명덕문쪽월랑'}]],common),-1,true)
 arrange(R([-14.414,.155],[-14.414,9.136],3,2.414,[[1,'건경문|建慶門']],common),1,false,true)
 arrange(R([-24.412,10.348],[-13.207,10.348],4,2.424,[[1,null]],common),1)
 arrange(R([14.446,.155],[14.446,13.426],5,2.414,[[1,'함화문|咸和門']],common),-1,false,true)
}
