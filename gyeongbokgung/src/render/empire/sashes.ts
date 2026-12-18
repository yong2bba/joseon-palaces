import type {Building} from '../../plan'
import type {Brush} from '../brush'
import type {Level} from '../roofs'
import {Tex} from '../palette'
import {glass,plane} from './joinery'
import {segment} from './shutters'
import {bricks,slab} from './balcony'

const frame=0x543b2f,light=0x725540,shadow=0x2c211d
const {PI}=Math

function sash(g:Brush,u:number,y:number,w:number,h:number,lod:Level){
 const z=-.193
 glass(g,u,y,z,w,h,0x826c5a)
 for(const k of [-1,1])g.pin(u+k*(w*.5-.034),y+h*.5,z,.074,h,.11,frame,Tex.Post)
 if(lod)for(let i=0;i<=4;i++){
    g.pin(u,y+i*h*.25,z+.025,w,i%2?.034:.074,.069,frame,Tex.Wood)
    if(lod===2&&i%2===0)g.pin(u,y+i*h*.25+.023,z+.062,w,.015,.017,light,Tex.Wood)
 }
 g.pin(u,y+h*.5,z+.026,.057,h,.082,frame,Tex.Post)
 g.pin(u,y-.061,-.081,w+.138,.124,.342,slab,Tex.Granite)
}

function doorway(g:Brush,x:number,y:number,w:number,lod:Level,double:boolean){
 const h=double?2.5:2.525,d=double?2.075:2.11,n=double?2:1,b=w/n
 g.pin(x,y+h*.5,-.196,w,h,.151,shadow,Tex.Post)
 for(const k of [-1,1])g.pin(x+k*(w/2-.043),y+h*.5,-.114,.091,h,.16,frame,Tex.Post)
 for(let j=0;j<n;j++){
    const a=x+(j+.5-n/2)*b
    g.pin(a,y+h*.5,-.123,b-.014,h,.097,frame,Tex.Post)
    if(!lod)continue
    const edge=b-.204
    const carve=(u:number,t:number,m:number,v:number)=>{
       g.pin(u,t,-.068,m,v,.035,light,Tex.Wood)
       g.pin(u,t,-.056,m-.024,v-.024,.036,shadow,Tex.Wood)
       if(lod===2){
          g.pin(u,t,-.041,m-.052,v-.052,.026,frame,Tex.Post)
          g.pin(u,t,-.024,m-.126,v-.117,.016,light,Tex.Post)
       }
    }
    carve(a,y+(h+d)*.5,edge,h-d-.137)
    if(double){
       for(const k of [-1,1]){
          carve(a+k*.187,y+1.736,.297,.449)
          carve(a+k*.187,y+1.196,.297,.454)
       }
       carve(a,y+.484,edge,.693)
    }else{
       for(const k of [-1,1])carve(a+k*.194,y+1.471,.309,1.066)
       carve(a,y+.697,edge,.31)
       carve(a,y+.291,edge,.332)
    }
    const hand=a+(double&&!j?1:-1)*(b*.5-.084)
    g.pin(hand,y+.917,-.049,.048,.152,.031,0x604329,Tex.Bronze)
    g.ball(hand,y+.937,.007,.074,.073,.07,0xd5a855,Tex.Bronze)
 }
}

type Opening=number|[x:number,door:1|2]

// Recess each frame into a two-brick reveal. The grey band at sill
// height continues around the corner onto the rear wing.
function facade(g:Brush,l:number,r:number,base:number,h:number,openings:Opening[],lod:Level){
 let last=l
 const fill=(a:number,b:number)=>{
    if(b-a<.001)return
    const q:[number,number,number,number]=[a,-.283,b,0]
    bricks(g,q,base,.609)
    bricks(g,q,base+.609,.115,true)
    bricks(g,q,base+.724,1.876)
    bricks(g,q,base+2.6,.164,true)
    bricks(g,q,base+2.764,h-2.764)
 }
 for(const op of openings){
    const [u,door]=typeof op==='number'?[op,0]:op
    const w=door?door===2?1.94:.99:1.163
    const a=u-w*.5,b=u+w*.5
    fill(last,a)
    const top=base+(door?door===2?2.5:2.525:2.6)
    if(door)doorway(g,u,base,w,lod,door===2)
    else{
       bricks(g,[a,-.283,b,0],base,.657)
       sash(g,u,base+.74,w,1.86,lod)
    }
    bricks(g,[a,-.283,b,0],top,base+h-top)
    if(lod)segment(g,u,top+.014,w+.018,.131,lod,false,0x918175)
    last=b
 }
 fill(last,r)
 if(lod){
    g.pin((l+r)*.5,base+h-.077,.028,r-l,.147,.096,0xe4d8be,Tex.Plaster)
    g.pin((l+r)*.5,base+h-.147,.026,r-l,.027,.071,0xfff0cb,Tex.Plaster)
 }
}

export function windowsOfLibrary(g:Brush,b:Building,y:number,j:number,lod:Level){
 const h=j?3.304:3.473
 const run=(l:number,r:number,o:Opening[])=>facade(g,l,r,y,h,o,lod)
 plane(g,b,0,7.902)
 if(!j){
    run(-8.326,-1.649,[-6.252,-3.696])
    run(1.546,8.346,[3.752,6.316])
    plane(g,b,0,9.188)
    run(-1.649,1.546,[[-.052,2]])
    for(const k of [-1,1]){
       plane(g,b,k<0?-1.649:1.546,8.414,k*PI/2)
       run(-.741,.741,[0])
    }
 }else run(-8.326,8.346,[-6.252,-3.696,-.052,3.752,6.316])
 plane(g,b,8.346,0,PI/2)
 run(-7.902,11.038,[-6.711,-4.033,-1.341,1.34,4.026,6.709,9.371])
 plane(g,b,0,-11.038,PI)
 run(-8.346,5.253,j?[-6.731,-1.234]:[-6.731,-1.234,2.846])
 plane(g,b,-5.253,0,-PI/2)
 run(-11.038,-5.805,[-9.718,-7.265])
 plane(g,b,-8.326,0,-PI/2)
 run(-5.805,7.902,[[-4.112,1],-2.142,-.366,[4.172,1],5.536,6.934])
 plane(g,b,0,-5.805,PI)
 run(5.253,8.326,j?[7.019]:[6.942])
 g.origin(b)
 // Solid backstops stop the sky from showing at an oblique sill.
 for(const [l,t,r,f] of b.survey!.portico!.rooms.slice(0,j?2:3))
    g.box((l+r)*.5,y+h*.5,(t+f)*.5,r-l-.482,h,f-t-.482,shadow,Tex.Wood)
 if(!lod)return
 plane(g,b,0,-11.038,PI)
 for(const k of [-1,1]){
    const x=k<0?-8.11:5.022
    for(let i=0;i<10;i++){
       const w=i%2?.319:.552
       g.box(x+k*(.219-w*.5),y+.172+i*.326,-.021,w,.321,.069,0xffecda,Tex.EmpireHeader,w/1.26,.486)
    }
 }
 g.origin(b)
}
