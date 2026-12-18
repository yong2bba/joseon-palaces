import {carving} from './chisel'
import type {Surface} from '../surface'
import type {V3} from '../../plan'
import {Tex} from '../palette'
import {chase} from './bronze'
import {ivory,buff,sand,warm} from './neo-stone'
import {fluting} from './stone-bands'

const {PI,sin,cos,pow}=Math

// Paired leaves carved away from a central rib. Open the blade, then roll
// both sides towards the wall. The bent axis also carries the light vein.
function leaf(g:Surface,x:number,y:number,dx:number,dy:number,w:number,curve:number,fine:boolean){
 const d=Math.hypot(dx,dy),c=dy/d,s=-dx/d,n=fine?8:4,m=fine?6:2
 const trace=(t:number,v:number):V3=>{
    const l=sin(PI*t),a=curve*l+v*w*pow(l,.681)*(.91+.33*t)
    return [x+dx*t+c*a,y+dy*t+s*a,.031+.116*(1-v*v)*l+.019*t]
 }
 for(let j=0;j<n;j++)for(let i=0;i<m;i++){
    const a=i*2/m-1,b=(i+1)*2/m-1,t=j/n,u=(j+1)/n
    g.quad(trace(t,a),trace(t,b),trace(u,b),trace(u,a),i<m/2?sand:warm,Tex.Granite,
      .105,.159,.739+.263*sin(t*PI),.739+.263*sin(u*PI))
 }
 if(fine)chase(g,t=>trace(t,0),.024,n,ivory,4,.676,Tex.Granite)
}

function plum(g:Surface,fine:boolean){
 // Five distinct rounded lobes. The thin inner lip is raised over the
 // darker vertical edge of the flower. The centre stands proud of both.
 const n=fine?105:45
 const outline=(angle:number)=>.704-.212*pow(.5-.5*cos(5*angle),4.09)
 const ring=(a:number,k:number,z:number):V3=>[sin(a)*outline(a)*k,cos(a)*outline(a)*k,z]
 for(let j=0;j<n;j++){
    const a=2*PI*j/n,b=2*PI*(j+1)/n
    g.quad(ring(a,1,0),ring(b,1,0),ring(b,1,.143),ring(a,1,.143),0x947d66,Tex.Granite,.092,.14,.678,.934)
    g.quad(ring(a,1,.143),ring(b,1,.143),ring(b,.925,.19),ring(a,.925,.19),ivory,Tex.Granite,.064,.086)
    g.tri([0,0,.202],ring(b,.925,.19),ring(a,.925,.19),buff,Tex.Granite,.371,.083)
 }
 const circle=(r:number,z:number,w:number,col=warm)=>chase(g,t=>
    [r*cos(t*2*PI),r*sin(t*2*PI),z],w,fine?31:13,col,6,0,Tex.Granite)
 circle(.132,.21,.048)
 circle(.082,.226,.052,ivory)
 if(!fine)return
 for(let j=0;j<15;j++){
    const a=j*PI*2/15,l=j%3?.316:.401
    const x=l*sin(a),y=l*cos(a)
    chase(g,t=>[x*(.394+.606*t),y*(.394+.606*t),.203],.024,2,ivory,5,.13,Tex.Granite)
    chase(g,t=>[x+.021*sin(t*PI*2),y+.021*cos(t*PI*2),.215],.031,9,warm,4,0,Tex.Granite)
 }
 circle(.033,.227,.036)
}

export const pedimentPlum=carving('석조전 박공 오얏꽃과 잎가지',(g,fine)=>{
 g.set(0,.934,.031)
 plum(g,fine)
 for(const s of [-1,1]){
    g.set(0,0,.018)
    const stem=(t:number)=>{
       const a=PI*(-.373+.775*t)
       return [s*1.039*cos(a),1.045+.916*sin(a)]
    }
    fluting(g,t=>{const [x,y]=stem(t);return [x,y]},.073,24,.472,1.66,Tex.Granite,5,sand)
    for(let i=0;i<8;i++){
       const [x,y]=stem(.061+i*.113)
       const a=PI*(-.836+.723*i/7)
       for(const k of [0,1]){
          const v=a+.677*k-.133
          leaf(g,x,y,-s*.366*sin(v),.298*cos(v),.074,s*(k?.043:-.041),fine)
       }
    }
    const vine=(t:number)=>[s*(.774+3.519*t),.228+sin(2*t*PI)*.115+.253*sin(t*PI)]
    fluting(g,t=>{const [x,y]=vine(t);return [x,y]},.062,30,.648,1.653,Tex.Granite,5,sand)
    for(let i=0;i<12;i++){
       const [x,y]=vine(.092+i*.072)
       const reach=.525-.018*i
       leaf(g,x,y,s*reach,reach*(i%2?.774:.337),reach*.212,s*.112,fine)
       leaf(g,x,y,s*reach*.836,-Math.min(.236,y*.554),reach*.189,-s*.063,fine)
    }
    fluting(g,t=>[s*(1.676+t*.511-.382*sin(t*PI*2)),.416+.663*t],.043,19,.336,1.461,Tex.Granite,5,ivory)
    for(let i=0;i<5;i++){
       const y=.877+.144*(i%2),x=(1.878+i*.133)*s
       leaf(g,x,y,s*.179,.219,.105,s*.066,fine)
    }
 }
},35)

