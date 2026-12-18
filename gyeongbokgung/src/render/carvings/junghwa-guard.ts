import type {V3,Building} from '../../plan'
import type {Brush} from '../brush'
import {Stone} from '../sculpt'
import {Tex} from '../palette'
import {frame,carving,profile,ridge,finishBlock,curl,type Stroke} from './chisel'

const {PI,min,max,abs,sin,cos,hypot}=Math

// Junghwajeon 143. The two dragon reliefs face in, above the edge
// of a rectangular saddle. Model in metres along +Z, up +Y.
const crown=carving('취두 중화전 구름 위의 용',(g,fine)=>{
 const s=new Stone([-.179,-.057,-.052],[.358,.979,.958],fine?.0062:.023)
 const h=frame(s)
 if(fine)s.reduction=(x,y)=>abs(x)<.076||y<.069?3:abs(x)<.105?2:1
 // Cross sections of the fired panel, including the long upper curl.
 const line=profile([[0,.61,.011],[.154,.61,0],[.308,.613,0],
    [.381,.626,0],[.43,.653,0],[.521,.783,0],[.567,.824,0],[.619,.844,0],
    [.653,.845,0],[.672,.843,.306],[.703,.835,.393],[.758,.808,.449],
    [.794,.766,.494],[.826,.703,.537],[.838,.641,.607]])
 let last=-1,top=0,low=0
 s.tool([-.141,-.028,-.043],[.141,.89,.89],.002,(x,y,z)=>{
    if(z!==last){last=z;[top,low]=line(z)}
    const l=max(low-y,y-top,-z,z-.837)+.009,w=abs(x)-.098
    return min(0,max(l,w))+hypot(max(l,0),max(w,0))-.009
 })
 for(const k of [-1,1]){
    const relief=(...q:[number,number,number][])=>h.pen(.006,...q.map(([z,y,r]):Stroke=>[.101*k,y,z,r]))
    // The far horn and the long triangular muzzle face the centre.
    relief([.311,.395,.049],[.384,.429,.046],[.435,.524,.042],[.498,.604,.055],
           [.553,.656,.056],[.603,.66,.059],[.691,.693,.042],[.736,.709,.031])
    relief([.592,.621,.038],[.652,.597,.035],[.714,.64,.029])
    h.oval(.146*k,.67,.592,.019,.023,.023,.005)
    h.oval(.139*k,.709,.733,.019,.022,.024,.005)
    relief([.6,.683,.028],[.548,.718,.029],[.461,.688,.023],[.496,.757,.021])
    relief([.519,.61,.03],[.435,.592,.028],[.366,.522,.021])
    // A double coil across the entire side, curling back into a tuft.
    relief([.262,.402,.039],[.386,.354,.058],[.437,.339,.054],[.539,.369,.054],
           [.564,.414,.061],[.509,.449,.055],[.389,.436,.068],[.241,.474,.057],
           [.132,.429,.044],[.095,.496,.039],[.145,.547,.034],[.287,.503,.028])
    for(const [z,y,d] of [[.19,.404,-1],[.309,.382,-1],[.447,.387,1],[.562,.414,1]]){
       relief([z,y,.041],[z+.038*d,y-.074,.035],[z-.016*d,y-.126,.027],
          [z+.012*d,y-.188,.02],[z+.053*d,y-.193,.016])
       if(fine)for(const i of [-1,0,1]){
          relief([z+.016*d,y-.191,.019],[z+.054*d,y-.193+.026*i,.014],
             [z+.072*d,y-.208+.039*i,.012])
       }
    }
    if(fine)for(let i=0;i<3;i++){
       relief([.407+i*.027,.509,.026],[.371+i*.015,.571,.02],[.314+i*.048,.581,.018])
    }
 }
 finishBlock(g,s,fine,()=>{
    for(const k of [-1,1]){
       const side=(z:number,y:number)=>h.side(k,y,z,.184,.126)
       for(const [z,y,r,d] of [[.068,.069,.043,1.216],[.219,.159,.056,-1.218],[.326,.062,.04,1.15],
         [.444,.091,.059,-1.428],[.539,.136,.042,1.162],[.615,.552,.032,1.216],[.571,.738,.047,1.202]]){
          ridge(g,s,t=>{
             const [a,b]=curl(t,-.54,d)
             return side(z+r*a,y+r*b)
          },.011,23,.939,.198)
       }
       ridge(g,s,t=>side(.212+.397*t,.114+.053*sin(PI*4.3*t)),.011,25,.84)
       ridge(g,s,t=>side(.44+.133*t,.56+.173*t+.031*sin(t*4.72)),.0083,17,.864,.24)
       ridge(g,s,t=>side(.482+.115*t,.545+.136*t-.038*sin(t*3.03)),.0089,19,.823,.32)
       ridge(g,s,t=>side(.592+.143*t,.646+.017*sin(t*PI*2)),.006,21,.915,.116)
       ridge(g,s,t=>side(.673+.006*sin(t*PI),.614+.061*t),.0073,9,.828)
       ridge(g,s,t=>side(.634+.004*sin(t*PI),.595+.051*t),.0079,11,.92)
       ridge(g,s,t=>side(.195+.338*t,.387-.057*sin(t*PI)),.0086,21,.925)
       ridge(g,s,t=>side(.177+.338*t,.476-.033*sin(t*PI)),.0097,23,.859)
       ridge(g,s,t=>side(.642+.049*t,.634+.033*t),.012,9)
       ridge(g,s,t=>side(.493+.095*t,.566+.07*t-.033*sin(t*PI)),.012,15)
       ridge(g,s,t=>side(.588+.021*cos(2*PI*t),.672+.014*sin(2*PI*t)),.0065,19,.919,.071)
       for(const [a,b,y,d,rows] of [[.147,.504,.467,-.115,3],[.376,.561,.347,.184,3],
          [.412,.538,.499,1.115,2],[.076,.143,.491,.747,1]]){
          for(let j=0;j<rows;j++)for(let z=a+.011*(j%2);z<b;z+=.029){
             const h=y+.022*(j-(rows-1)*.5)+(z-a)*d
             ridge(g,s,t=>side(z+.019*sin(PI*t),h+.027*(t-.5)),.0058,7,.91,.159)
          }
       }
       for(let j=0;j<2;j++){
          const off=.024+j*.014
          ridge(g,s,t=>side(off,.026+.541*t),.007,16,.949,.24)
          ridge(g,s,t=>side(.641-off,.039+.277*t),.006,13,.916,.24)
          ridge(g,s,t=>side(.013+.626*t,off),.007,16,.924,.06)
          ridge(g,s,t=>{
             const z=.046+.709*t
             return side(z,line(z)[0]-off)
          },.007,46,.831,.191)
       }
    }
 },([x])=>abs(x)<.108?.78:1.067)
},21)

export function tileGuard(g:Brush,b:Building,[x,y,z]:V3,k:number,_size:number,fine:boolean){
 const s=b.survey!,d=s.crestDepth!,w=s.crestWidth!,h=s.chwidu!,base=s.ridgeSection![1]-h
 g.pin(x-k*.271,(base+y)/2-.038,z,.655,base-y+.097,.276,0xc7c1b4,Tex.Granite)
 g.pin(x-k*.256,base-.056,z,.657,.126,.29,0x6e6b63,Tex.Granite)
 g.part(fine?crown.near:crown.far,x-k*.344,base,z,w,h,d,0x545553,Tex.White,1,1,-k*PI/2)
}
