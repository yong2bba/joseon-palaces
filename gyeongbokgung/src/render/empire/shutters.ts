import type {Brush} from '../brush'
import type {Level} from '../roofs'
import type {V3} from '../../plan'
import {Tex,tint} from '../palette'
import {glass} from './joinery'
const {PI,sin,cos,round}=Math
export const paint=0x57817e,deep=0x233937,stone=0xe9d9c3,face=0xfffff8

// Segmental arch of alternating header blocks. A separate stone
// weather mould can be retained, omitted or projected over a door.
export function segment(g:Brush,x:number,h:number,w:number,rise:number,lod:Level,coping:boolean,brick=0xc1b8aa){
 const radius=w*w/(8*rise)+rise*.5,y=h+rise-radius
 const angle=Math.asin(w*.5/radius),n=lod===2?round(w/.153)*2+1:lod?13:6
 const pt=(i:number,d:number,z:number):V3=>{
    const a=angle*(i*2/n-1),r=radius+d
    return [x+r*sin(a),y+r*cos(a),z]
 }
 for(let j=0;j<n;j++){
    const a=pt(j,0,.048),b=pt(j+1,0,.048),u=pt(j,.221,.058),v=pt(j+1,.221,.058)
    const c=lod===2?tint(brick,.936+.144*sin(j*3.258)):brick
    g.quad(a,b,v,u,c,Tex.Granite,.058,.237,.852,.983)
    g.quad(u,v,pt(j+1,.221,0),pt(j,.221,0),c,Tex.Granite)
    g.quad(a,b,pt(j+1,0,0),pt(j,0,0),c,Tex.Granite)
    if(lod===2&&j%2===1){
       g.beam(a,u,.008,.009,0x9e9b92,'cube',Tex.Granite)
       g.beam(b,v,.008,.009,0x9e9b92,'cube',Tex.Granite)
    }
    if(coping&&lod){
       g.beam(pt(j,.271,.069),pt(j+1,.271,.069),.159,.093,0xd3ba9e,'cube',Tex.Granite)
       if(lod===2)g.beam(pt(j,.308,.081),pt(j+1,.308,.081),.216,.036,stone,'cube',Tex.Granite)
    }
 }
}

export function shutters(g:Brush,x:number,y:number,w:number,h:number,lod:Level,one=false,c=paint){
 const head=y+h
 g.pin(x,y+h*.5,.023,w+.043,h+.084,.073,deep,Tex.Wood)
 segment(g,x,head+.042,w+.132,.166,lod,true)
 g.pin(x,y-.065,.14,w+.224,.132,.334,stone,Tex.Granite)
 if(!lod){
    g.pin(x,y+h*.5,.062,w,h,.064,c,Tex.Wood)
    return
 }
 for(const k of [-1,1]){
    g.pin(x+k*(w*.5+.005),y+h*.5,.083,.049,h+.04,.115,paint,Tex.Wood)
    g.pin(x+k*(w*.5-.054),y-.146,.099,.094,.107,.199,stone,Tex.Granite)
    g.pin(x,y+h*(k+1)/2,.096,w,.076,.112,c,Tex.Wood)
 }
 const n=one?1:2
 for(let j=0;j<n;j++){
    const a=x+w*((j+.5)/n-.5),b=w/n
    for(const k of [-1,1]){
       g.pin(a+k*(b*.5-.039),y+h*.5,.094,.058,h,.092,c,Tex.Post)
       if(lod===2)g.pin(a+k*(b*.5-.075),y+h*.5,.134,.019,h-.132,.022,deep,Tex.Wood)
    }
    g.pin(a,y+h*.5,.103,b-.04,.086,.091,c,Tex.Wood)
    const d=b-.124
    for(let k=0;k<2;k++){
       const lo=y+.061+h*k/2,rise=h*.5-.106,m=lod===2?19:9
       for(let i=0;i<m;i++){
          const v=lo+i*rise/m
          g.quad([a-d/2,v,.145],[a+d/2,v,.145],[a+d/2,v+rise/m,.082],[a-d/2,v+rise/m,.082],
             c,Tex.Post,1,.184,1,.421)
       }
    }
    if(lod===2)for(const t of [.165,.887]){
       const hinge=a+(j?1:-1)*(b*.5-.044)
       g.part('wood',hinge,y+t*h,.151,.019,.093,.019,0x433f32,Tex.Bronze)
    }
 }
}

export function doors(g:Brush,x:number,y:number,lod:Level,front=true){
 const w=front?1.807:1.108,h=front?2.66:2.076,body=front?2.137:h
 const n=front?2:1
 const c=front?0x535c51:0x49706c
 g.pin(x,y+.5*h,.064,w+.18,h+.088,.152,deep,Tex.Wood)
 segment(g,x,y+h+.021,w+.18,.169,lod,!front,front?0xb19983:0xbab5a8)
 for(const s of [-1,1])g.pin(x+s*(w*.5+.049),y+.5*h,.102,.116,h,.139,c,Tex.Post)
 if(front){
    glass(g,x,y+body,.146,w,h-body,0xafaa93)
    for(const s of [-1,1])g.pin(x+s*w/6,y+(body+h)*.5,.147,.068,h-body,.093,c,Tex.Wood)
    g.pin(x,y+body,.163,w,.092,.121,c,Tex.Wood)
 }
 for(let j=0;j<n;j++){
    const u=x+w*((j+.5)/n-.5),b=w/n
    g.pin(u,y+body*.5,.151,b-.012,body,.074,c,Tex.Post)
    if(lod)for(const s of [-1,1]){
       const a=u+s*.207*b
       for(const [t,v] of [[.229,.338],[.572,.289],[.846,.168]]){
          g.pin(a,y+t*body,.199,b*.35,v*body,.033,deep,Tex.Wood)
          g.pin(a,y+t*body,.216,b*.303,v*body-.033,.032,tint(c,1.18),Tex.Wood)
          if(lod===2){
             g.pin(a,y+t*body,.237,b*.278,v*body-.081,.029,deep,Tex.Wood)
             g.pin(a,y+t*body,.251,b*.233,v*body-.129,.027,c,Tex.Wood)
          }
       }
    }
    if(lod){
       const hand=u+(!j&&front?1:-1)*(b*.5-.065)
       g.pin(hand,y+.954,.206,.056,.185,.061,0x714f33,Tex.Iron)
       g.ball(hand,y+.991,.26,.084,.083,.071,0xd3a253,Tex.Bronze)
    }
 }
}

