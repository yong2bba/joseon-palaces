import {type Building,type V3} from '../plan'
import {bridge,cheonrok,raisedSpan} from '../sections'
import type {Brush} from './brush'
import {paint as p,Tex,tint} from './paint'
import {Stone,stampStone} from './sculpt'
import {terraceRail} from './terrace'
import type {Level} from './roofs'
const {PI,cos,sin,abs}=Math

// Two barrel vaults. The arch stones stand slightly proud of the spandrels.
// Below the springing, the pier and abutments continue into the water.
function vaults(g:Brush,w:number,top:number,lod:Level){
 const c=1.645,y=-1.665,r=1.353,end=w/2-.09
 const n=lod===2?17:9
 for(const s of [-1,1]){
   for(let j=0;j<n;j++){
     const a=PI*j/n,b=PI*(j+1)/n
     const u=s*c-r*cos(a),v=s*c-r*cos(b),h=y+r*sin(a),k=y+r*sin(b)
     const f=tint(0xcac0ab,.975+.039*cos(j*9.735))
     g.quad([-end,h,u],[end,h,u],[end,k,v],[-end,k,v],f,Tex.Blocks,w/2.47,.296,.715,.718,0,j*.296)
     for(const t of [-1,1]){
       const x=end*t
       g.quad([x,h,u],[x,k,v],[x,top,v],[x,top,u],p.slab,Tex.Blocks,(v-u)/3.312,(top-h)/1.819,.691,1,u/3.312)
       const ring=(x:number,angle:number,radius:number):V3=>[x,y+radius*sin(angle),s*c-radius*cos(angle)]
       const edge=x+t*(.062+.012*cos(j*1.7)),R=r+(j===(n-1)/2?.331:.279)
       const a0=a+.003,b0=b-.003
       const p1=ring(edge,a0,r),p2=ring(edge,b0,r),p3=ring(edge,b0,R),p4=ring(edge,a0,R)
       g.quad(p1,p2,p3,p4,f,Tex.Granite,.33,.282)
       g.quad(p1,ring(x,a,r),ring(x,b,r),p2,p.granite,Tex.Granite)
       g.quad(p3,ring(x,b,R),ring(x,a,R),p4,p.slab,Tex.Granite)
       g.quad(p1,p4,ring(x,a,R),ring(x,a,r),p.slab,Tex.Granite)
       g.quad(p2,p3,ring(x,b,R),ring(x,b,r),p.granite,Tex.Granite)
     }
   }
   const length=3.636-(c+r)
   g.box(0,(top-2.04)/2,s*(c+r+length*.5),2*end,top+2.04,length,0xb8ad98,Tex.Blocks,w/3.312,(top+2.04)/1.8,.674,.979)
 }
 g.box(0,(top-2.03)/2,0,2*end,top+2.03,(c-r)*2,0xbab09c,Tex.Blocks,w/3.22,1.07,.678,.996)
 g.pin(0,y-.11,0,w,.246,.812,p.granite,Tex.Granite,w*.58)
}

let dragon:ReturnType<Stone['mesh']>|undefined
function newel(g:Brush,lod:Level){
 g.pin(0,.09,0,.484,.232,.473,p.slab,Tex.Granite)
 g.pin(0,.463,0,.375,.711,.392,p.stone,Tex.Granite)
 g.pin(0,.832,0,.411,.104,.42,p.stone,Tex.Granite)
 if(lod===1)return g.ball(0,1.026,0,.418,.39,.443,p.stone)
 // Coiled dragon above the square post, with its chin on the cap.
 if(!dragon){
    const d=new Stone([-.34,-.086,-.31],[.68,.58,.681],.034)
    d.volume([0,.068,-.015],[.178,.128,.203],.041)
    d.volume([0,.194,-.021],[.164,.163,.147],.062)
    d.volume([0,.135,.138],[.118,.092,.13],.032)
    d.volume([0,.101,.203],[.124,.018,.103],-.008)
    for(const t of [-1,1]){
      d.volume([.096*t,.279,-.05],[.032,.042,.163],.021,t*.22,.364)
      d.volume([.121*t,.227,.063],[.076,.055,.082],.022,0,-.423)
      for(let i=0;i<3;i++)d.volume([.145*t,.153-.03*i,-.029-.047*i],[.063,.04,.122],.018,-.193*t,.614)
      d.volume([.061*t,.188,.202],[.034,.034,.045],.013)
    }
    d.plane(0)
    dragon=d.mesh(([,y,z])=>z>.112&&abs(y-.101)<.031?.735:1)
 }
 stampStone(g,dragon,1,p.stone,.857)
 for(const t of [-1,1]){
    g.ball(.127*t,1.052,.123,.049,.052,.056,p.shadeStone)
    g.ball(.058*t,1.032,.242,.03,.025,.018,p.granite)
 }
}

export function yeongjegyo(g:Brush,b:Building,lod:Level){
 const {width:w,length:d,surface}=bridge(b),[x,z]=b.center
 const y=b.height,h=d*.5,mid=raisedSpan(b)/2,r=w/2-.338
 g.origin(b)
 if(lod)vaults(g,w,y-.24,lod)
 else g.pin(0,-.88,0,w,1.757,6.944,p.granite,Tex.Blocks)
 const stops=[-h,1.836-h,0,h-1.836,h]
 for(let i=1;i<stops.length;i++){
    const a=stops[i-1],c=stops[i],u=surface(a),v=surface(c)
    const paving=(width:number,y:number,col:number,scale:number)=>
      g.quad([-width,v+y,c],[width,v+y,c],[width,u+y,a],[-width,u+y,a],
        col,Tex.Avenue,2*width/scale,(c-a)/scale,1,1,(x-width)/scale,-(z+c)/scale)
    paving(w/2,0,0xddd7c9,3.74)
    paving(mid,.052,0xe6decb,3.08)
    for(const s of [-1,1]){
       const X=s*w/2
       g.quad([X,u-.244,a],[X,v-.244,c],[X,v,c],[X,u,a],p.stone,Tex.Blocks,(c-a)/3.693,.231,.832,1)
       g.beam([s*mid,u+.031,a],[s*mid,v+.031,c],.176,.075,p.slab,'cube',Tex.Granite,1,(c-a)*.88)
       if(lod)g.beam([s*r,u-.027,a],[s*r,v-.027,c],.527,.105,p.stone,'cube',Tex.Granite)
    }
 }
 for(const s of [-1,1]){
    const X=x+s*r
    if(!lod){
       g.pin(s*r,y+.437,0,.167,.827,d,p.stone,Tex.Granite)
       continue
    }
    terraceRail(g,{x:X,z,y,w:d-.415,side:true},lod)
    for(const t of [-1,1]){
       g.set(X,y,z+t*(h-.2075),t>0?0:PI)
       g.pin(0,-.063,0,.516,.215,.482,p.slab,Tex.Granite)
       newel(g,lod)
    }
 }
}

// Four carvings cut from blocks laid lengthwise along the banks. Their backs
// curve around the corner and the two forefeet and jaws hang over the edge.
// The datum of the sculpture is the underside of the stone coping.
function* creature(nw:boolean,se:boolean){
 const t=new Stone([-.88,-.128,-.49],[1.76,.998,1.309],.021)
 const add=(x:number,y:number,z:number,w:number,h:number,d:number,lean=0,k=.023,yaw=0)=>
   t.volume([x,y,z],[w,h,d],k,yaw,lean)
 const x=.326,down=nw?.032:0
 // Rear haunches, flexed hock, extended hind leg and raised pad of the tail.
 add(-.095,.559,-.087,.424,.186,.263,.116,.045)
 add(-.284,.499,-.027,.223,.226,.248,.211,.061)
 add(-.453,.415,-.004,.102,.137,.238,.231,.066,1.48)
 add(-.587,.339,.039,.18,.085,.107,0,.056)
 add(-.669,.296,.057,.089,.067,.145,0,.031,.641)
 add(-.097,.735,-.062,.129,.041,.132,0,.011)
 add(-.181,.702,-.193,.056,.045,.127,.235,.021,.611)
 for(let j=-1;j<=1;j++)add(-.699+j*.028,.284,.117+j*.049,.062,.053,.035)
 // Broad shoulders and the neck leaning down. Keep the flat surface
 // inside the hollow under the belly, characteristic of a carved coping.
 add(.173,.529,-.031,.279,.214,.302,.081,.093)
 add(.201,.466,-.081,.249,.221,.279,.123,.093)
 add(.321,.492,.175,.212,.193,.293,.725,.061)
 for(const s of [-1,1]){
    const u=x+s*(s<0?.247:.228)
    add(u,.467,.128,.121,.126,.259,.521,.036,.131*s)
    add(u+s*.05,.336,.301,.108,.097,.186,.379,.047,-.186*s)
    add(u+s*.021,.243,.439,.089,.128,.094,.157,.024)
    for(let j=-1;j<=1;j++)add(u+s*.026+.049*j,.196,.476,.033,s<0?.12:.092,.055,.217,.012)
    for(let i=0;i<4;i++)add(u+s*.019,.409+i*.048,.389-i*.062,.097,.035,.079,.44,.008)
    add(u+.123*s,.331,.181,.051,.056,.151,.154,.02,.439*s)
 }
 // Rounded cheeks, brows, horn, whiskers and the curls above the eyes.
 const head=(u:number,y:number,z:number,a:number,b:number,c:number,lean=0,k=.012,yaw=0)=>
   add(x+u,y-down,z,a,b,c,lean,k,yaw)
 head(0,.277,.395,.17,.208,.19,.654,.03)
 head(0,.378,.418,.183,.181,.125,.7,.035)
 head(0,.225,.506,nw?.128:.154,.114,.086,0,.034)
 head(0,.14,.501,.121,.055,.076,.169,.02)
 head(0,.227,.572,.064,.039,.046,.079,.019)
 head(0,.467,.402,.028,.03,.192,.694,.019)
 for(const s of [-1,1]){
    head(.061*s,.411,.468,.022,.038,.086,.648,.009,.752*s)
    head(.107*s,.391,.522,.051,.058,.041,0,.009)
    head(.128*s,.281,.478,.043,.069,.078,0,.011)
    head(.116*s,.216,.534,.043,.068,.048,.215,.017)
    head(.056*s,.309,.555,.065,.053,.064,.166,.009)
    head(.061*s,.261,.569,.038,.035,.04,.158,.009)
    head(.029*s,.227,.606,.021,.018,.019,.237,-.003)
    head(.051*s,.177,.601,.08,.021,.053,-.268,-.006)
    if(se)head(.04*s,.175,.575,.025,.029,.023)
 }
 if(nw)head(.002,.123,.579,.056,.082,.025,.142,.006)
 t.plane(.021)
 return yield* t.planes(([a,y,z],[u,v,w])=>{
    const dx=a-x,dy=y+down
    if(z>.494&&abs(dx)<.17){
       for(const s of [-1,1]){
         const r=Math.hypot(dx-.055*s,dy-.313)
         if(r<.05&&w>.02)return 1+.156*cos(252*r)
       }
       if(dy<.188&&dy>.139&&abs(dx)>.049)return .77
    }
    if(y>.397&&dx>-.158&&dx<.174&&z>.255&&w>.359)return 1+.096*cos(279*dx+2.3*sin(y*36))
    if(a<.131&&y>.368&&v>-.326){
       const band=10.91*(a-y*.267+.22*cos(z*3.19))
       const arc=cos((y*.618-z*.769)*53+PI*Math.round(band))*.188
       return abs(band-Math.round(band)-arc)<.132?.845:1.022
    }
    return .99
 })
}

export function* stoneGuardians(g:Brush,lod:1|2){
 const ordinary=lod===2?yield* creature(false,false):null
 for(const {x,z,yaw,turn,nw,se} of cheonrok){
    g.set(x,.09,z,yaw)
    g.pin(0,-.058,.048,1.56,.284,.803,0xbdb3a2,Tex.Granite,1.427,.62)
    if(!ordinary){
       g.ball(-turn*.07,.301,0,1.121,.466,.59,p.slab,Tex.Granite)
       g.ball(turn*.326,.124,.305,.439,.444,.497,p.stone,Tex.Granite)
       continue
    }
    const col=nw?0xc7c0b4:0xd1c7b9,base=-.196
    stampStone(g,nw||se?yield* creature(nw,se):ordinary,turn,col,base)
    for(const s of [-1,1]){
       const u=turn*(.326+.061*s),h=.066-(nw?.032:0)
       g.ball(u,h,.593,.046,.046,.045,0x9c9483)
       g.ball(u,h,.606,.032,.032,.032,p.slab)
       g.ball(u,h-.001,.62,.017,.017,.011,0x716a5b)
    }
 }
}
