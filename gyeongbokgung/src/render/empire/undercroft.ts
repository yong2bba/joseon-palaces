import {local,rad,type Building,type Rect} from '../../plan'
import {stepsById,type Ramp} from '../../sections'
import type {Level} from '../roofs'
import type {Brush} from '../brush'
import {foundationPier,stairPier,buff,warm,sand,ivory,soot,white} from '../carvings/neo-stone'
import {Tex,tint} from '../palette'
import {block,glass,plane} from './joinery'

const {PI,sin,min}=Math
export const postPitch=47.55/17,sidePitch=2.784,sideAxis=-2.747

// Smooth walling inside the ambulatories. The sills stand forward of
// the jambs. The outer pillars have much deeper shadows under each bed.
export function masonry(g:Brush,rect:Rect,low:number,high:number,lod:Level,base=false){
 const [l,t,r,v]=rect,d=v-t,w=r-l,h=high-low,u=(l+r)/2,z=(v+t)/2
 const col=base?0xd7c9b8:0xeee4d5
 if(lod!==2){
    block(g,rect,low,high,col,Tex.Blocks)
    return
 }
 const n=Math.max(1,Math.round(h/(base?.319:.451))),dy=h/n
 g.box(u,(low+high)/2,z,w,h,d,col,Tex.Granite,w*.61,h*.61,.941,.985,3)
 for(let j=0;j<n;j++){
    const y=low+j*dy,c=base?0x86705a:0xb4a08b
    if(j)g.box(u,y,z,w+.004,.011,d+.004,c,Tex.Granite,w,.017,.812,.981,3)
    for(const [a,f] of [[w,0],[d,1]]){
       const m=Math.max(1,Math.round(a/(base?.839:1.179)))
       for(let i=1-.5*(j%2);i<m;i++){
          const offset=a*(i/m-.5)
          if(!f)g.box(u+offset,y+dy/2,z,.009,dy-.013,d+.004,c,Tex.Granite,.017,.33,.896,.979,7)
          else g.box(u,y+dy/2,z+offset,w+.004,dy-.013,.009,c,Tex.Granite,.106,.33,.896,.979,3)
       }
    }
 }
}

// Exposed lamps and a short dark outlet box are repeated in the soffits.
export function pendant(g:Brush,x:number,y:number,z:number,lod:Level){
 if(!lod)return
 g.part('roll',x,y-.039,z,.109,.076,.109,0x482c20,Tex.Iron)
 if(lod===2){
    g.part('roll',x,y-.016,z,.145,.035,.145,0x675142,Tex.Iron)
    g.part('roll',x,y-.087,z,.058,.048,.058,0x4e4034,Tex.Bronze)
    g.ball(x,y-.163,z,.038,.059,.038,0xe3dbc2,Tex.Pane)
 }
}

// The basement casements are recessed between the exposed rusticated
// pillars. Select the number of wrought-iron lights from sheet 393.
function lowerSash(g:Brush,x:number,lod:Level,entrance=false,w=1.227){
 const y=.037,h=2.091,head=h+y,v=h*.746
 g.pin(x,y+h*.5,.022,w+.051,h+.022,.053,soot)
 glass(g,x,y,.052,w,h,0xc1bbaa)
 if(!lod)return
 const nx=entrance?4:2
 for(let i=0;i<=nx;i++){
    const u=x+w*(i/nx-.5),heavy=i===nx||!i
    g.pin(u,y+h*.5,.067,heavy?.075:.051,h,.08,soot,Tex.Iron)
 }
 for(const t of [0,v*.343,v*.668,v,1.767,h])g.pin(x,y+t,.069,w,.057,.079,soot,Tex.Iron)
 g.pin(x,y+.126,.062,w,.248,.095,soot,Tex.Iron)
 g.pin(x,head+.113,.066,w+.42,.232,.213,buff,Tex.Granite,w*.71,.165)
 if(lod===2){
    for(const k of [-1,1]){
       const u=x+k*(w/2+.107)
       g.pin(u,1.111,.068,.177,2.038,.16,sand,Tex.Granite)
       g.pin(u,.141,.131,.24,.271,.249,sand,Tex.Granite)
       if(entrance)g.pin(x+k*.111,.955,.137,.019,.238,.064,0xa87d48,Tex.Bronze)
    }
    g.pin(x,head+.19,.113,.231,.165,.243,warm,Tex.Granite)
 }
}
function stairWall(g:Brush,b:Building,q:Ramp,lod:Level){
 const {top,bottom,length:l,w}=q,d=top-bottom
 // The broad front stair has straight coping stones. The side stairs
 // have a descending triangular parapet on the projecting edge only.
 if(w>5)for(const k of [-1,1]){
    const x=k*6.992,run=5.23
    g.box(x,.5*(top+bottom),run*.5,.979,d,run+.093,buff,Tex.Blocks,.43,1.233)
    g.pin(x,top-.286,run*.5,1.108,.123,run+.183,warm,Tex.Granite)
    g.pin(x,top-.171,run*.5,1.193,.11,run+.278,buff,Tex.Granite)
    g.pin(x,top-.052,run*.5,1.262,.129,run+.306,ivory,Tex.Granite)
    g.part(lod===2?stairPier.near:stairPier.far,x,bottom-.01,l-.024,1,d/2.876,1,white)
 }else{
    const [u]=local(b,q.x,q.z)
    const k=Math.sign(u*Math.cos(q.angle-b.orientation*rad)),x=1.514*k
    for(const s of [-1,1]){
       const v=x+s*.371
       g.tri([v,bottom-.079,-.037],[v,bottom-.079,l+.048],[v,top+.016,-.037],sand,Tex.Blocks,l*.366,d*.582)
    }
    g.quad([x-.37,bottom,l+.047],[x+.37,bottom,l+.047],[x+.37,top,-.051],[x-.37,top,-.051],buff,Tex.Granite,.792,3.17)
    g.quad([x-.37,bottom,-.051],[x-.37,top,-.051],[x+.37,top,-.051],[x+.37,bottom,-.051],buff,Tex.Granite,.792,1.87)
    g.beam([x,top+.011,0],[x,bottom+.032,l],.824,.148,warm,'cube',Tex.Granite,.55,3.421)
    if(lod)g.beam([x,top+.093,-.012],[x,bottom+.118,l],.879,.06,ivory,'cube',Tex.Granite,.548,3.284)
 }
}


function flight(g:Brush,b:Building,q:Ramp,lod:Level){
 const {x,z,angle,w,top,bottom,n,length:l}=q
 g.set(x,0,z,angle)
 stairWall(g,b,q,lod)
 if(lod===0){
    g.quad([-w/2,bottom,l],[w/2,bottom,l],[w/2,top,0],[-w/2,top,0],buff,Tex.Paving,w,l)
    return
 }
 const dy=(top-bottom)/n,dz=l/n
 for(let j=0;j<n;j++){
    const y=top-dy*j,h=y-bottom+.048
    g.box(0,bottom+h/2-.048,dz*(j+.5),w,h,dz+.006,sand,Tex.Granite,.466*w,.822,.772,.969,1)
    const count=Math.round(w/1.21),shift=j%2*.5
    if(lod===1){
       g.pin(0,y-.028,(j+1)*dz,w,.054,.062,warm,Tex.Granite)
       continue
    }
    for(let i=0;i<count+shift;i++){
       const a=(Math.max(0,i-shift)/count-.5)*w,r=(min(count,i+1-shift)/count-.5)*w
       g.pin((a+r)/2,y-.046,(j+.549)*dz,r-a-.004,.101,dz+.027,
          tint(warm,.962+sin(3.741*j+2.31*i)*.045),Tex.Granite,(r-a)*.747,.168)
    }
 }
}

export function* basement(g:Brush,b:Building,lod:Level){
 const p=b.survey!.portico!,{soffit,enclosed}=p.arcade!
 const y=b.platform
 for(const q of p.slabs){
    const [l,t,r,v]=q
    block(g,q,soffit,y-.129,sand,Tex.Granite)
    block(g,q,y-.129,y,buff,Tex.Granite,.01)
    const u=(l+r)*.5,z=(t+v)*.5,w=r-l,d=v-t
    g.floor(u,y+.002,z,w,d,0xfff8ec,Tex.SquarePaver,w*.631,d*.631)
    if(lod){
       g.floor(u,.003,z,w,d,0xfff9f1,Tex.SquarePaver,w*.957,d*.957)
       g.quad([l,soffit-.003,t],[r,soffit-.003,t],[r,soffit-.003,v],[l,soffit-.003,v],
          0xf8f7f1,Tex.PressedCeiling,w*.694,d*.694)
    }
 }
 for(const rect of p.rooms.concat(enclosed)){
    masonry(g,rect,-.218,soffit,lod,true)
    if(lod){
       block(g,rect,-.176,.177,0xbba88e,Tex.Granite,.105)
       block(g,rect,.177,.233,sand,Tex.Granite,.086)
    }
 }
 yield
 for(const [x,z] of p.posts)g.part(lod===2?foundationPier.near:foundationPier.far,x,0,z,1,1,1,
      tint(white,.971+.026*sin(13.3*x-z*5)))
 for(const s of [-1,1]){
    const main=s*12.515
    plane(g,b,main,9.392)
    for(let j=-3;j<=2;j++){
       const a=(j+.5)*postPitch
       lowerSash(g,a,lod,false)
       if(j%2===0)pendant(g,a,soffit,1.651,lod)
    }
    plane(g,b,20.852*s,0,s*PI/2)
    for(const z of [8.49,5.86,3.059,-8.77,-11.3,-13.77]){
       lowerSash(g,-s*z,lod,false,1.167)
       pendant(g,-s*z,soffit,1.322,lod)
    }
    plane(g,b,27.081*s,sideAxis,s*PI/2)
    for(let j=-1;j<=1;j++){
       const x=j*sidePitch
       g.pin(x,1.61,.051,1.081,.736,.118,buff,Tex.Granite)
       glass(g,x,1.344,.126,.881,.507,0xadae9c)
       for(let i=-1;i<=1;i++)g.pin(x+i*.449,1.576,.131,.044,.559,.079,soot,Tex.Iron)
       g.pin(x,1.3,.085,1.177,.104,.227,sand,Tex.Granite)
    }
    plane(g,b,s*22.188,-15.512,PI)
    g.pin(0,.921,.04,.953,1.83,.102,0x8b7763,Tex.Wood)
    if(lod)g.ball(.354,.887,.124,.047,.047,.057,0xa48851,Tex.Bronze)
 }
 plane(g,b,0,12.042)
 lowerSash(g,0,lod,true,2.17)
 for(const k of [-1,1])lowerSash(g,k*2.798,lod,false,1.11)
 yield
 for(const q of stepsById.get(b.id)!)flight(g,b,q,lod)
 g.origin(b)
}
