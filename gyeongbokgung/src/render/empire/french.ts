import type {Building,V3} from '../../plan'
import type {Brush} from '../brush'
import {Tex} from '../palette'
import {buff,warm,sand,ivory,soot,white,sunburst,wallLight} from '../carvings/neo-stone'
import type {Level} from '../roofs'
import {block,glass,plane} from './joinery'
import {masonry,pendant,postPitch,sideAxis,sidePitch} from './undercroft'

const {PI,round,abs}=Math
export const upperFloor=7.84
export const balconyBase=7.371
const gold=0xc7a165,brass=0x91673d,bronze=0x705939,patina=0x77604e
const iron=0x322f2c

// Three stepped bands, with a row of small projecting teeth below the cap.
// The pediment of the entrance door is wider than the two narrow sidelights.
function lintel(g:Brush,x:number,y:number,w:number,lod:Level,triangle:boolean,entrance:boolean){
 const r=w*.5+.218,h=r*(entrance?.332:.286)
 g.pin(x,y+.091,.112,w+.266,.197,.263,sand,Tex.Granite)
 if(triangle){
    g.tri([x-r,y+.183,.116],[x+r,y+.183,.116],[x,y+.183+h,.116],warm,Tex.Granite,w*.67,.36)
    g.tri([x+r,y+.183,-.035],[x-r,y+.183,-.035],[x,y+.183+h,-.035],sand,Tex.Granite,w*.67,.36)
 }
 g.pin(x,y+.172,.161,w+.411,.062,.338,warm,Tex.Granite)
 for(const s of [-1,1]){
    if(triangle){
       const a:V3=[x+s*r,y+.199,.154],b:V3=[x,y+.199+h,.154]
       g.beam(a,b,.331,.126,sand,'cube',Tex.Granite,r*.59,.195)
       if(lod===2){
          g.beam([a[0],a[1]+.051,.165],[b[0],b[1]+.051,.165],.367,.034,ivory,'cube',Tex.Granite)
          g.beam([a[0]-s*.239,a[1]+.002,.147],[b[0],b[1]-.086,.147],.119,.044,buff,'cube',Tex.Granite)
       }
    }
    const u=x+s*(r-.159)
    g.pin(u,y-.014,.117,.114,.22,.236,buff,Tex.Granite)
    if(lod===2){
       g.pin(u,y-.118,.076,.081,.16,.181,sand,Tex.Granite)
       g.pin(u,y+.063,.144,.154,.068,.291,ivory,Tex.Granite)
    }
 }
 if(lod!==2)return
 g.pin(x,y+.034,.142,w+.209,.046,.301,ivory,Tex.Granite)
 g.pin(x,y+.103,.139,w+.189,.076,.263,0xb9a58e,Tex.Granite)
 g.pin(x,y+.213,.184,w+.438,.033,.369,ivory,Tex.Granite)
 const n=round((w+.209)/.109)
 for(let i=0;i<n;i++)g.pin(x+(w+.209)*((i+.5)/n-.5),y+.107,.289,.056,.076,.048,warm,Tex.Granite)
 if(entrance){
    for(let i=0;i<n;i++){
       const t=(i+.5)/n-.5
       g.pin(x+t*w*1.045,y+.109+h*(1-abs(t)*1.792),.232,.064,.072,.063,warm,Tex.Granite)
    }
 }
}

// Survey 327–329. The original 1911 portrait shows a cremone, a single
// handle turning two rods, different from the modern reproduction lock.
function cremone(g:Brush,x:number,foot:number,h:number,z:number){
 const y=foot+1.086
 g.part('wood',x,foot+h*.5,z,.014,h-.019,.014,bronze,Tex.Bronze)
 for(const p of [foot+.066,foot+h-.066,y-.146,y+.151]){
    g.pin(x,p,z,.034,.058,.032,gold,Tex.Bronze)
 }
 g.pin(x,y,z,.057,.198,.051,bronze,Tex.Bronze)
 g.ball(x,y,z+.051,.065,.073,.079,gold,Tex.Bronze)
 g.beam([x,y,z+.078],[x+.136,y+.017,z+.089],.02,.019,gold,'wood',Tex.Bronze)
 g.ball(x+.142,y+.019,z+.089,.032,.026,.029,gold,Tex.Bronze)
}

type Kind='room'|'short'|'narrow'|'front'|'outside'
function french(g:Brush,x:number,y:number,lod:Level,kind:Kind){
 const high=y===upperFloor,entrance=kind==='front',short=kind==='short'
 const arch=kind==='room',narrow=kind==='narrow',rear=kind==='outside'
 const w=entrance?2.49:short?1.42:narrow?1.019:rear?1.513:1.607
 const foot=y+(short||rear?.664:.01)
 const head=y+(high?2.903:entrance?3.229:arch?3.248:3.019)
 const h=head-foot,split=arch?.766:0,shoe=entrance?.771:.259
 const height=h-split,frame=entrance?brass:soot
 const f=foot+shoe,body=height-shoe
 g.pin(x,foot+h*.5,.023,w+.091,h+.027,.056,0x302819)
 glass(g,x,f,.057,w,h-shoe,high?0xc5d2ce:0xbec9c2)
 g.pin(x,foot+.5*shoe,.062,w,shoe,.124,frame,entrance?Tex.Bronze:Tex.Iron)
 if(!lod)return
 if(short||rear){
    g.pin(x,foot-.062,.139,w+.283,.132,.321,sand,Tex.Granite)
    if(lod===2)for(const s of [-1,1])g.pin(x+s*(w*.5-.019),foot-.233,.087,.116,.206,.195,buff,Tex.Granite)
 }
 for(const s of [-1,1]){
    const u=x+s*w*.5
    g.pin(u,foot+h*.5,.077,.074,h,.117,iron,Tex.Iron)
    g.pin(u+s*.082,foot+h*.5,.079,.117,h,.177,buff,Tex.Granite)
    if(lod===2){
       g.pin(u+s*.124,foot+h*.5,.031,.054,h,.071,ivory,Tex.Granite)
       for(const t of [.134,.489,.881])g.part('wood',u,foot+t*height,.139,.036,.127,.036,gold,Tex.Bronze)
       g.pin(u,foot+.053,.099,.078,.091,.116,iron,Tex.Iron)
    }
 }
 const n=entrance?6:4
 for(let i=1;i<n;i++){
    const middle=i===n/2
    if(!middle&&lod===1)continue
    const u=x+w*(i/n-.5)
    g.pin(u,foot+height*.5,.079,middle?.083:.028,height,middle?.109:.058,
       entrance?bronze:iron,Tex.Iron)
 }
 const ny=entrance?4:5
 for(let j=0;j<=ny;j++){
    if(lod===1&&j>0&&j<ny)continue
    const strong=j===0||j===ny||entrance&&j===ny-1
    g.pin(x,f+body*j/ny,.081,w,strong?.071:.029,strong?.101:.057,frame,Tex.Iron)
 }
 if(arch)g.part(lod===2?sunburst.near:sunburst.far,x,head-split,.107,w/1.615,1,1,white)
 if(entrance){
    for(const k of [-1,1]){
       const u=x+k*w*.25
       g.pin(u,foot+.395,.134,w*.404,.593,.054,bronze,Tex.Bronze)
       g.pin(u,foot+.395,.17,w*.357,.477,.052,brass,Tex.Bronze)
       if(lod===2){
          g.pin(u,foot+.408,.198,w*.32,.291,.039,patina,Tex.Bronze)
          g.pin(u,foot+.409,.212,w*.302,.244,.034,brass,Tex.Bronze)
          g.ball(u,foot+.549,.261,.064,.081,.073,gold,Tex.Bronze)
       }
    }
 }
 if(lod===2)cremone(g,x+.029,foot,height,entrance?.221:.156)
 const triangle=!high&&!narrow&&!rear
 lintel(g,x,head,w,lod,triangle,entrance)
}

function drain(g:Brush,u:number,bottom:number,high:number,lod:Level){
 if(!lod)return
 const patina=0x665949
 g.pin(u,(bottom+high)/2,.124,.139,high-bottom-.194,.171,patina,Tex.Bronze)
 g.pin(u,high-.116,.151,.212,.186,.241,0x534434,Tex.Bronze)
 g.beam([u,bottom+.197,.114],[u,bottom+.046,.317],.143,.148,patina,'cube',Tex.Bronze)
 if(lod!==2)return
 g.pin(u,bottom+.055,.341,.122,.081,.014,0x392e27)
 for(let y=bottom+.916;y<high;y+=1.488)g.pin(u,y,.134,.164,.042,.197,0x6b806d,Tex.Bronze)
}

function vestibule(g:Brush,b:Building,lod:Level,s=0){
 const side=!!s,y=b.platform,high=balconyBase
 const x=side?s*23.412:0,z=side?sideAxis:12.039,a=s*PI/2
 const dx=side?2.305:4.165,d=side?2.568:2.653
 plane(g,b,x,z,a)
 french(g,0,y,lod,'front')
 for(const k of [-1,1]){
    if(!side)french(g,k*2.784,y,lod,'short')
    const u=k*dx,lamp=k*(side?1.737:1.578)
    if(lod)g.part(lod===2?wallLight.near:wallLight.far,lamp,y+1.911,.081,1,1,1,white)
    g.part('pillar',u,y+2.144,0,.419,4.212,.419,warm,Tex.Granite)
    if(!lod)continue
    for(const [h,r,t] of [[.079,.58,.145],[.149,.52,.094],[.258,.48,.104],[4.028,.509,.085],[4.125,.572,.133],[4.225,.596,.068]]){
       g.part('wood',u,y+h,0,r,t,r,sand,Tex.Granite)
    }
    if(lod===2){
       for(let j=1;j<10;j++)g.part('wood',u,y+j*.404,0,.426-j*.002,.009,.426-j*.002,0xa9917a,Tex.Granite)
    }
 }
 if(lod)for(const [offset,thickness,depth,c] of [[.321,.126,.205,buff],[.225,.048,.243,warm],[.157,.087,.217,ivory]]){
    g.pin(0,high-offset,.024,dx*2+.333,thickness,depth,c,Tex.Granite)
 }
 for(const k of [-1,1]){
    plane(g,b,x+k*dx*Math.cos(a)-d*.5*Math.sin(a),z-k*dx*Math.sin(a)-d*.5*Math.cos(a),a+k*PI/2)
    french(g,0,y,lod,'short')
 }
}

export function* elevations(g:Brush,b:Building,lod:Level){
 const p=b.survey!.portico!,low=b.platform,top=11.011
 for(const rect of p.rooms){
    const vestibule=rect[3]>9.39||rect[2]>20.85||rect[0]<-20.85
    masonry(g,rect,low,vestibule?balconyBase:top,lod)
    if(lod){
       block(g,rect,low,low+.141,sand,Tex.Granite,.075)
       if(!vestibule)block(g,rect,upperFloor-.141,upperFloor+.041,buff,Tex.Granite,.094)
    }
 }
 for(const k of [0,1,-1])vestibule(g,b,lod,k)
 yield
 for(const level of [low,upperFloor]){
    const high=level===upperFloor,cap=high?top:balconyBase
    plane(g,b,0,9.386)
    // 15 openings on the upper floor. The centre three are behind the
    // projecting glazed lobby on the piano nobile.
    for(let i=-7;i<=7;i++){
       if(!high&&abs(i)<2)continue
       const x=i*2.786
       french(g,x,level,lod,!high&&abs(i)===2?'narrow':'room')
       if(!(i%2))pendant(g,x,cap,1.667,lod)
    }
    for(const s of [-1,1])for(const i of [2.5,6.5])drain(g,s*postPitch*i,level,cap,lod)
    if(!high){
       for(const i of [-1,0,1])pendant(g,i*postPitch,top,13.939-9.386,lod)
    }
    plane(g,b,0,-15.5,PI)
    for(const i of [-2,-1,1,2])french(g,(i-Math.sign(i)*.5)*2.823,level,lod,'outside')
    yield
    for(const s of [-1,1]){
       plane(g,b,s*20.844,0,s*PI/2)
       for(let i=0;i<8;i++){
          const z=12.565-(i+2)*sidePitch
          if(!high&&(i===3||i===4))continue
          french(g,-s*z,level,lod,!high&&(i===2||i===5)?'narrow':'room')
          if(!(i%2))pendant(g,-s*z,cap,1.481,lod)
       }
       for(const k of [-1,1]){
          drain(g,-s*(sideAxis+k*sidePitch*2),level,cap,lod)
          if(!high)pendant(g,-s*(sideAxis+k*sidePitch*.677),top,4.078,lod)
       }
       for(const [x,z] of [[16.867,-15.5],[9.742,-10.475]]){
          plane(g,b,s*x,z,PI)
          for(const j of [-1,1])french(g,j*(x>12?1.56:1.195),level,lod,'outside')
       }
       plane(g,b,s*6.597,-12.923,s*PI/2)
       french(g,0,level,lod,'outside')
    }
    yield
 }
 g.origin(b)
}
