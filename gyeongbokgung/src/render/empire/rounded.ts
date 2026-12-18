import type {Building,V3} from '../../plan'
import type {Brush} from '../brush'
import type {Level} from '../roofs'
import {Tex,plaque} from '../paint'
import {tabletField} from '../carvings/tablet-cut'

const {PI,sin,cos}=Math

// A recessed panel and small blossoms, or a painted lozenge band,
// on a rounded wooden moulding. Draw the quarter-rounds at each corner.
export function tablet(g:Brush,b:Building,lod:Level,x:number,y:number,z:number,border=0x674735){
 if(!lod)return
 const {field:[w,h],frame:[a,d]}=b.survey!.tablet!,t=plaque(b.hanja)!
 const r=(a-w)*.5
 const path=(out:number,depth:number)=>{
    const points:V3[]=[],n=lod===2?7:2
    const round=.011+r*out
    for(let i=0;i<4;i++){
       const u=i===0||i===3?1:-1,v=i<2?1:-1
       for(let j=0;j<=n;j++){
          const alpha=PI*.5*(i+j/n)
          points.push([x+u*(w*.5-.011)+round*cos(alpha),y+v*(h*.5-.011)+round*sin(alpha),z+depth])
       }
    }
    return points
 }
 const trim=(l:V3[],r:V3[],c:number)=>{
    for(let i=0;i<l.length;i++){
       const k=(i+1)%l.length
       g.quad(l[i],l[k],r[k],r[i],c,Tex.Wood,.423,.186)
    }
 }
 const rim=path(1,.024),lip=path(.879,.036),toe=path(.166,.035)
 trim(rim,path(1,-.063),0x34211a)
 trim(lip,rim,0xb58a57)
 trim(toe,lip,border)
 trim(path(0,-.003),toe,0x8b653f)
 g.part(lod===2?tabletField.near:tabletField.far,x,y,z,w,h,1,0xffffff,t.tex,t.u0,t.v0)
 g.pin(x,y,z-.041,w+.011,.5*(d+h),.074,0x2c211a,Tex.Post)
 if(lod!==2)return
 if(b.survey!.tablet!.color==='ink'){
    for(const k of [-1,1]){
       const knot=(x:number,y:number,a:number,d:number)=>{
          for(const s of [-1,1])for(const u of [-1,1]){
             g.beam([x+a*s,y,z+.035],[x,y+d*u,z+.035],.002,.003,0xedbb73)
          }
          g.ball(x,y,z+.036,.003,.003,.003,0x223e36)
       }
       const v=y+k*(h+r)*.5
       for(let i=-20;i<=20;i++)knot(x+i*w/41,v,.0134,.01)
       for(let i=-5;i<=5;i++)knot(x+k*(w+r)*.5,y+i*h/11,.01,.0151)
    }
    return
 }
 for(const k of [-1,1]){
    for(let i=-6;i<=6;i++){
       const u=x+i*w/13,v=y+k*(h+r)*.5
       if(i%4===0){
          for(let j=0;j<10;j++){
             const q=j*PI/5
             g.ball(u+.013*cos(q),v+.013*sin(q),z+.036,.013,.005,.006,0xe6d7ad,Tex.White)
          }
          g.ball(u,v,z+.037,.009,.01,.008,0xe7ae47)
       }else{
          for(const s of [-1,1]){
             g.ball(u+s*.022,v+.005*s,z+.037,.028,.012,.004,s>0?0x578579:0xb05632)
             g.ball(u+s*.041,v-.009*s,z+.037,.007,.007,.007,0xd4ae7f)
          }
       }
    }
    for(let i=-2;i<=2;i++){
       const u=x+k*(w+r)*.5,v=y+h*i*.182
       g.ball(u,v,z+.037,.013,.028,.006,i%2?0xb4754c:0x639578)
       g.ball(u+.009*k,v-.018,z+.037,.009,.009,.005,0xcc9d6a)
    }
 }
}
