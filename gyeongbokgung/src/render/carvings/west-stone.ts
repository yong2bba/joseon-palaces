// At the doorway the head projects just beyond two paws. The back is
// nearly straight. Compare the 2012 side view and KCISA 111976–7.
import type {Surface} from '../surface'
import {Stone} from '../sculpt'
import {carving,curl,frame,finishBlock,ridge} from './chisel'

const {abs,max,sin,cos,PI}=Math
export const gateGuardian=carving('숭정문 소맷돌 해태',(g,fine)=>{
 const s=new Stone([-.251,-.057,-.051],[.502,.951,1.492],fine?.0068:.027)
 const {top}=frame(s)
 // Keep the end of the coping square. The lower edge disappears into
 // a different tread on each of the two flights.
 s.tool([-.173,-.046,-.018],[.173,.849,1.13],.012,(x,y,z)=>{
    const h=.838-.496*max(.027,z)
    return max(abs(x)-.135,-z+.022,z-1.077,y-h+.022,h-.374-y)-.022
 })
 s.tool([-.16,-.042,.869],[.16,.123,1.291],.024,(x,y,z)=>
    max(abs(x)-.126,abs(z-1.094)-.135,y-.031)-.023)
 forehead(s,0,fine,false)
 if(fine)s.reduction=(_,y,z)=>z<.618||z<.883&&y<.238?3:z<.948?2:1
 finishBlock(g,s,fine,()=>{
    for(const k of [-1,1]){
       whiskers(g,s,0,k)
       for(const [x,z,r] of [[.108,.919,.037],[.039,.979,.034],[.091,.741,.046]]){
          ridge(g,s,t=>{
             const [u,v]=curl(t,PI*.394,1.152)
             return top(k*(x+u*r),z+v*r,.902,.692)
          },.0091,23,.97,.213)
       }
       for(let i=0;i<3;i++)ridge(g,s,t=>top(k*(.115+.011*i+.011*sin(5*t+i*.63)),.64-.551*t,.927,.735),
         .0089,17,.93,.251)
    }
    ridge(g,s,t=>{
       const [u,v]=curl(t,-.62,1.292)
       return top(u*.063,.844+v*.061,.847,.559)
    },.0096,29,.927,.17)
 })
},13)

function forehead(s:Stone,d:number,fine:boolean,hall:boolean){
 const {oval,pen}=frame(s,[0,0,d])
 oval(0,.239,1.018,.153,.156,.159,.027)
 oval(0,.287,1.098,.184,.104,.126,.025)
 oval(0,.228,1.116,.161,.063,.147,.026)
 oval(0,.271,1.182,.162,.061,.121,.023,0,-.231)
 oval(0,.254,1.243,.153,.018,.073,-.004,0,-.198)
 oval(0,.298,1.212,.116,.046,.094,.012,0,-.231)
 pen(.02,[0,.373,.978,.043],[0,.418,.897,.037],[0,.463,.756,.021])
 for(const k of [-1,1]){
    // Broad flattened snout and projecting, very round brows.
    oval(.048*k,hall?.329:.337,1.238,.061,.031,.057,.014,0,-.319)
    oval((hall?.102:.093)*k,.375,1.116,.068,.05,.065,-.006)
    oval((hall?.102:.093)*k,.374,1.114,.051,.049,.052,.006)
    pen(.01,[k*.012,.37,1.144,.019],[k*.051,.378,1.069,.017],
       [k*.107,.389,1.055,.019],[k*.144,.388,1.028,.015])
    oval(k*.153,.36,1.018,.038,.039,.081,.013,k*.385,.205)
    oval(k*.147,.282,1.038,.04,.076,.081,.016)
    pen(.023,[k*.059,.175,1.034,.071],[k*.069,.104,1.108,.071],
        [k*.072,.077,1.157,.064])
    for(let i=0;i<4;i++)oval(k*(.023+i*.035),.08,1.218-.004*i,.024,.052,.054,.004)
    if(hall){
       // Low, flared foot. A few millimetres of channel separate
       // each pair of toes. The chin is continuous across the front.
       oval(k*.078,.063,1.171,.084,.081,.085,.023)
       oval(k*.066,.105,1.126,.082,.083,.091,.015,0,.343)
       oval(k*.106,.345,1.15,.048,.052,.047,.014)
       oval(k*.116,.352,1.183,.041,.036,.037,-.004)
       oval(k*.116,.352,1.185,.032,.024,.033,.004)
    }
    if(!fine)continue
    oval(k*.056,.354,1.281,.015,.009,.02,-.004,k*.453,-.314)
    oval(k*.094,.402,1.148,.015,.013,.014,.006)
    oval(k*.166,.377,1.013,.018,.021,.051,-.006,.254*k,.272)
    for(let i=0;i<3;i++){
       const x=k*(.041+i*.035),z=1.259-.004*i
       if(hall)pen(-.004,[x,.018,z+.01,.007],[x,.063,z+.015,.007],[x,.105,z-.01,.007],[x,.121,z-.065,.007])
       else pen(-.003,[x,.05,z,.008],[x,.108,z-.007,.008],[x,.129,z-.062,.006])
    }
    pen(.007,[k*.016,.472,.785,.027],[k*.044,.487,.717,.028],
        [k*.091,.53,.642,.024],[k*.115,.539,.621,.014])
 }
 if(hall){
    oval(0,.208,1.172,.143,.064,.141,.018)
    oval(0,.29,1.182,.161,.048,.139,.014)
    oval(0,.251,1.249,.154,.008,.093,-.003,0,-.162)
    pen(.008,[0,.291,1.303,.016],[0,.334,1.255,.035],[0,.351,1.22,.025])
    for(const k of [-1,1]){
       oval(k*.055,.351,1.277,.02,.017,.033,-.004,k*.551,-.261)
       oval(k*.084,.192,1.262,.037,.025,.031,-.007)
       pen(-.004,[k*.138,.255,1.198,.01],[k*.115,.244,1.254,.012],[k*.084,.257,1.279,.012],[k*.05,.257,1.311,.012],[0,.258,1.321,.012])
    }
 }
}
function whiskers(g:Surface,s:Stone,d:number,k:number){
 const {side}=frame(s,[0,0,d])
 for(const [h,z,r] of [[.27,1.055,.05],[.315,.961,.046],[.221,.973,.041]]){
    ridge(g,s,t=>{
       const [u,v]=curl(t,-.31,1.204)
       return side(k,h+u*r,z+v*r,.227,.142)
    },.0089,22,.944,.21)
 }
 for(let i=0;i<5;i++)ridge(g,s,t=>{
    const z=1.018-.376*t-i*.022
    return side(k,.164+.309*t+i*.043+.021*sin(t*PI*3.632+i*.57),z,.226,.156)
 },.0084,24,.902,.187)
}

// sh-6, sh-7 and KCISA 72210. The outer cheek is a single arch with
// high scrolls over four square fields. The inner one has an inscribed
// ribbon on its narrower, straight back and ends one tread earlier.
function guardian(outside:boolean,north=false){
 return carving((north?'자정문 ':'숭정전 ')+(outside?'바깥 운문':'안쪽 당초문')+' 짐승돌',(g,fine)=>{
    const d=outside?north?.952:.257:0,H=outside?north?1.5:1.047:north?1.019:.844
    const s=new Stone([-.245,-.058,-.062],[.49,H+.111,1.463+d],fine?.007:.028)
    const {top,side,front}=frame(s)
    const total=north?2.022:1.32
    const profile=(z:number)=>outside?H-(H-.293)*(1-Math.sqrt(max(0,1-.934*(z/total)**2))):H-(north?.735:.552)*z
    s.tool([-.194,-.061,-.039],[.194,H+.017,1.111+d],.014,(x,y,z)=>{
       const crown=profile(z)
       return max(abs(x)-.138,-z+.028,z-(1.059+d),y-crown+.024,outside?-.022-y:crown-.374-y)-.021
    })
    s.tool([-.165,-.038,.691+d],[.165,.176,1.297+d],.017,(x,y,z)=>
       max(abs(x)-.13,abs(z-.998-d)-.199,y-.042)-.023)
    forehead(s,d,fine,true)
    if(fine)s.reduction=(_,y,z)=>z<d+.579||z<.887+d&&y<.129?3:z<d+.952?2:1
    finishBlock(g,s,fine,()=>{
       for(const k of [-1,1]){
          whiskers(g,s,d,k)
       for(const j of [0,1])ridge(g,s,t=>front(k*.138*t,.277-.026*j-.026*t*t+.004*sin(8*t),d+1.403,.242),.008,24,.93,.17,j?0xa8927c:0xfffdea)
       for(const [y,x,r] of [[.196,.076,.028],[.337,.052,.021]])ridge(g,s,t=>{
          const [u,v]=curl(t,.968,1.119)
          return front(k*(x+u*r),y+v*r,d+1.402,.25)
       },.0084,17,.994,.23)
          const field=(v:number,z:number)=>side(k,v,z,.238,.153)
          const relief=(v:number,z:number)=>north&&outside?field(v*1.429,z*1.542):field(v,z)
          const line=(y:number,z:number,h:number,l:number,r=.009,shade=0xfff8ed)=>
             ridge(g,s,t=>relief(y+h*t,z+l*t),r,11,.838,.046,shade)
          const scroll=(y:number,z:number,r:number,start:number,n:number)=>
             ridge(g,s,t=>{
                const [a,b]=curl(t,start,n)
                return relief(y+r*a,z+r*b)
             },outside?.0186:.012,26,1.069,.114)
          for(let j=0;j<3;j++)ridge(g,s,t=>{
             const z=.034+(outside?total-.183:.762)*t
             return field(profile(z)-.039-.032*j,z)
          },.01,25,.86,.11,j===1?0xafa396:0xfff6e9)
          if(outside){
             for(let j=0;j<4;j++){
                const u=.176+j*.285
                for(let i=0;i<6;i++){
                   const a=i*PI/3
                   ridge(g,s,t=>relief(.116+.052*cos(a)+.031*cos(a+6.3*t),u+.064*sin(a)+.034*sin(a+6.3*t)),.0082,11,.954,.234)
                }
                for(const c of [-1,1]){
                   line(.116+.087*c,u-.099,0,.198)
                   line(.027,u+.099*c,.176,0)
                   line(.116+.071*c,u-.08,0,.16,.007,0xb6ac99)
                   line(.047,u+.081*c,.138,0,.007,0xb6ac99)
                }
                scroll(.114,u,.048,.714,1.103)
                line(.02,u-.135,.202,0,.006,0xb6aa96)
             }
             line(.241,.019,0,1.135,.012)
             line(.261,.019,0,1.135,.008,0xb0a692)
             ridge(g,s,t=>relief(.444+.279*t+.04*sin(7*t),.634-.391*t+.049*cos(7*t)),.017,26,1.037,.249)
             // Four cloud points grow from the large central roll.
             for(const [y,z,a,b,r] of [[.506,.424,1.154,1.189,.143],[.412,.274,4.471,-1.22,.084],
                 [.629,.245,.474,1.318,.074],[.644,.471,2.887,1.246,.083],
                 [.38,.548,5.44,1.151,.077],[.525,.646,-1.212,-1.4,.073]]){
                scroll(y,z,r,a,b)
             }
             for(const [y,z,h,l] of [[.584,.264,.218,-.163],[.572,.388,.188,.124],
                     [.456,.552,-.115,.317],[.418,.39,-.091,-.274]]){
                for(const j of [-1,1])ridge(g,s,t=>relief(y+h*t+.027*sin(9*t)+j*.029*(1-t),
                   z+l*t+.013*sin(t*6.7)),.019,23,1.025,.284)
             }
          }else{
             for(let j=0;j<2;j++)ridge(g,s,t=>top(k*(.092+.031*j),.067+t*.541,.958,.752),.009,13,.966,.216)
             for(const z of [.076,.623])ridge(g,s,t=>top(k*.093*t,z,.922,.729),.01,8)
             for(let j=0;j<2;j++){
                const z=.21+.28*j
                ridge(g,s,t=>{
                   const a=t*PI
                   return top(k*.078*sin(a),z+.13*cos(a),.965,.791)
                },.012,16,.937,.14)
                for(let i=-1;i<2;i++)ridge(g,s,t=>{
                   const [u,v]=curl(t,.648+i*.307,1.084)
                   return top(k*(.033+.038*u),z+i*.056+.041*v,.92,.699)
                },.008,15,.984,.239)
             }
          }
          for(const [x,z] of [[.066,.813],[.108,.941],[.04,1.013]])ridge(g,s,t=>{
             const [u,v]=curl(t,.579,1.154)
             return top(k*(x+.041*u),z+d+v*.043,.852,.711)
          },.009,21,.96,.204)
          for(const z of [1.164,1.198])ridge(g,s,t=>top(k*(.04+.099*t),z+d-.022*sin(t*4.73),.489,.267),.008,17)
       }
    },([x,y,z])=>{
       const d0=z-d
       if(d0>1.18&&abs(y-.254+.026*(x/.133)**2)<.005)return .754
       if(d0>1.261&&abs(y-.35)<.012&&abs(abs(x)-.056)<.019)return .526
       if(d0>1.113&&abs(x)<.006&&y<.11)return .762
       return 1
    })
 },13)
}
export const inside=guardian(false),outside=guardian(true)
export const innerBeast=guardian(false,true),outerBeast=guardian(true,true)
