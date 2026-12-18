import type {Brush} from '../brush'
import type {Building,V3} from '../../plan'
import {Tex} from '../palette'
import {cross,unit,sub} from '../surface'
import type {Level} from '../roofs'
import {dormer} from './zinc'
import {plane} from './joinery'
import {bricks} from './balcony'

const {PI,hypot}=Math
const metal=0x54615e,wood=0x814325,plaster=0xf5e4cb
const eave=9.14

// Each continuous course follows its own eave, preserving the scale
// and direction of the slipped sheets on either side of the valley.
function sheets(g:Brush,a:V3,b:V3,c:V3,d:V3=c){
 const along=unit(sub(b,a)),normal=unit(cross(along,sub(d,a))),up=cross(normal,along)
 const v=(p:V3)=>{
    const dot=([x,y,z]:V3)=>(p[0]*x+p[1]*y+p[2]*z)/3.556
    return g.vertex(p,normal,0xfff7e9,Tex.Lozenge,dot(along),dot(up))
 }
 const k=v(a)
 v(b);v(c)
 if(c===d)g.face(k,k+1,k+2)
 else{v(d);g.face(k,k+1,k+2,k+3)}
}

function gable(g:Brush,lod:Level){
 const x=-.0525,z=13.139,width=2.274
 const sum=10.924
 const p:V3=[x,sum,z],q:V3=[x,sum,7.93]
 const r:V3=[x+width,eave,z],l:V3=[x-width,eave,z]
 const b:V3=[x-width,eave,11.391],c:V3=[x+width,eave,11.391]
 sheets(g,p,q,b,l)
 sheets(g,r,c,q,p)
 g.beam(p,q,.151,.144,metal,'cube',Tex.Iron)
 g.tri([x,eave+1.544,12.672],[x+2.075,eave-.061,12.672],[x-2.075,eave-.061,12.672],plaster,Tex.Plaster,1.76,1.063)
 g.pin(x,eave-.091,12.615,4.273,.214,.903,wood,Tex.Post)
 g.pin(x,eave+.035,12.813,4.321,.106,.277,metal,Tex.Iron)
 for(const s of [-1,1]){
    g.beam(p,s<0?l:r,.212,.191,metal,'cube',Tex.Iron)
    g.beam(s<0?l:r,s<0?b:c,.168,.132,metal,'cube',Tex.Iron)
    if(lod){
       g.beam([x,sum-.119,13.088],[x+s*width,eave-.119,13.088],.159,.11,wood,'cube',Tex.Post)
       g.beam([x,sum-.253,12.809],[x+s*1.96,eave+.052,12.809],.109,.088,plaster,'cube',Tex.Post)
    }
 }
}

function pipe(g:Brush,x:number,z:number,s:number,base:number,lod:Level){
 const y=9.103,c=0x54504a
 g.beam([x,y,z],[x,base+.186,z],.114,.114,c,'wood',Tex.Iron)
 g.beam([x,y-.241,z],[x,y-.05,z+s*.589],.124,.124,c,'wood',Tex.Iron)
 g.beam([x,base+.192,z],[x,base+.061,z+s*.25],.137,.137,c,'wood',Tex.Iron)
 g.pin(x,base+.039,z+s*.271,.427,.086,.396,0x928372,Tex.Granite)
 if(lod===2){
    g.pin(x,base+.081,z+s*.271,.298,.014,.259,0x473e36)
    for(let i=1;i<8;i++)g.part('wood',x,y-i*1.154,z,.14,.036,.14,0x6f6b64,Tex.Iron)
 }
}

// The west fireplace stack is in the wall of the arcade. The other
// two follow the offsets and unequal widths on the roof plan, p. 263.
function stack(g:Brush,x:number,z:number,w:number,d:number,h:number,lod:Level){
 const rect:[number,number,number,number]=[x-w/2,z-d/2,x+w/2,z+d/2]
 bricks(g,rect,eave-.146,h-eave+.144)
 bricks(g,rect,h-.782,.151,false,.112)
 bricks(g,rect,h-.089,.104,false,.075)
 g.pin(x,h+.021,z,w+.174,.053,d+.174,0x926754,Tex.Granite)
 if(lod){
    g.pin(x,h+.051,z,w-.082,.019,d-.091,0x282421)
    bricks(g,rect,h-.865,.081,false,.067)
    for(const k of [-1,1]){
       g.pin(x,h-.319,z+k*(d*.5+.004),w*.264,.289,.012,0x472d21)
       for(const a of [-1,1])g.pin(x+k*(w*.5+.003),h-.319,z+a*d*.204,.017,.288,.172*d,0x442c22)
    }
 }
}

export function libraryRoof(g:Brush,b:Building,lod:Level){
 g.origin(b)
 const high=b.height-.084
 const p:V3[]=[[-11.201,eave,11.683],[11.238,eave,11.683],[11.238,eave,-11.636],
       [-6.071,eave,-11.636],[-6.071,eave,-6.448],[-11.201,eave,-6.448]]
 const a:V3=[-2.498,high,2.595],v:V3=[2.589,high,2.595],d:V3=[2.589,high,-3.13]
 sheets(g,p[0],p[1],v,a)
 sheets(g,p[1],p[2],d,v)
 sheets(g,p[2],p[3],d)
 sheets(g,p[3],p[4],v,d)
 sheets(g,p[4],p[5],a,v)
 sheets(g,p[5],p[0],a)
 g.beam(a,v,.183,.168,metal,'cube',Tex.Iron)
 g.beam(v,d,.183,.168,metal,'cube',Tex.Iron)
 const bottom=(w:number,back:number,front:number,x=0)=>{
    g.pin(x,eave-.111,(front+back)*.5,w,.216,front-back,wood,Tex.Post,w*.62,(front-back)*.677)
 }
 bottom(22.41,-6.432,11.677)
 bottom(17.293,-11.631,-6.432,2.575)
 bottom(4.267,11.677,12.692,-.052)
 if(lod)for(let i=0;i<p.length;i++){
    const l=p[i],r=p[(i+1)%p.length],u=[a,v,d,d,v,a][i]
    const span=hypot(l[0]-r[0],l[2]-r[2])
    g.beam(l,r,.181,.168,metal,'cube',Tex.Iron)
    g.beam(l,u,.139,.131,metal,'cube',Tex.Iron)
    g.beam([l[0],eave-.133,l[2]],[r[0],eave-.133,r[2]],.119,.139,0x764532,'cube',Tex.Post,1,span*.484)
 }
 gable(g,lod)
 const outer=b.survey!.portico!.rooms[3]
 // The outside pier disappears behind the fascia on sheet 267.
 // Only two vents are cut through the roofing on sheet 263.
 bricks(g,outer,-.137,eave+.061)
 for(const y of [.843,5.145,8.682])bricks(g,outer,y,.176,true,.049)
 stack(g,-7.99,2.991,.752,1.277,13.516,lod)
 stack(g,-.679,-8.817,.725,.967,13.534,lod)
 plane(g,b,2.634,-8.593,PI)
 dormer(g,0,0,10.628,1.301,1.408,3.605,lod)
 g.origin(b)
 if(lod){
    pipe(g,-10.28,11.126,1,.041,lod)
    pipe(g,10.263,11.126,1,.055,lod)
    pipe(g,4.582,-11.133,-1,0,lod)
    plane(g,b,11.097,.034,PI/2)
    pipe(g,0,0,1,.44,lod)
    g.origin(b)
 }
}
