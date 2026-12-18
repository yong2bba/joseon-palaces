import type {Ramp} from '../../sections'
import type {V3} from '../../plan'
import type {Brush} from '../brush'
import type {Level} from '../roofs'
import {paint as p,Tex,tint} from '../palette'
import {stair} from '../masonry'
import {treads} from '../treads'
import {carvedRise} from '../carvings/dapdo'
import {inside,outside,innerBeast,outerBeast} from '../carvings/west-stone'
const {sin,cos,PI,abs}=Math
const sand=0xd7cdbd

// The side steps have a plain half round at their foot, with three
// narrow bands following the full height of the sloping crest.
function scroll(g:Brush,x:number,y:number,h:number,z:number,w:number,l:number,near:boolean){
 const n=near?18:9
 const at=(x0:number,t:number,a=0):V3=>[x+x0,y+h*(.224+.805*cos(PI*.5*t))+a,z+l*.867*sin(PI*.5*t)]
 g.pin(x,y+.076*h,z+l*.493,w,.169*h,l*.977,sand,Tex.Granite)
 g.stamp('roll',[x,y+.246*h,z+l*.864],[0,h*.346,0],[w+.006,0,0],[0,0,-l*.26],p.stone,Tex.Granite)
 g.pin(x,y+h*.12,z+l*.874,w+.002,h*.241,.229*l,p.stone,Tex.Granite)
 if(near)for(const k of [-1,1]){
    const turn=(t:number):V3=>{
       const a=1.838+t*PI*3.16,r=.147-.124*t
       return [x+k*(.5*w+.003),y+h*(.25+r*cos(a)),z+l*(.86+.634*r*sin(a))]
    }
    for(let j=0;j<27;j++){
       g.beam(turn(j/27),turn((j+1)/27),.017,.017,0xb1a490,'roll',Tex.Granite)
    }
 }
 const q=(p:V3):V3=>[p[0],y+.111*h,p[2]]
 for(let i=0;i<n;i++){
    const A=i/n,B=(i+1)/n
    const a=at(-w*.5,A),b=at(-w*.5,B),c=at(w*.5,A),d=at(w*.5,B)
    g.quad(a,c,d,b,p.stone,Tex.Granite,.272,.124)
    for(const [u,v] of [[a,b],[c,d]])g.quad(q(u),q(v),v,u,sand,Tex.Granite,.074,.81)
    if(!near)continue
    for(let j=-1;j<=1;j++)g.beam(at(j*.038,A),at(j*.038,B),.022,.023,p.stone,'roll',Tex.Granite)
 }
}

export function royalFlight(g:Brush,s:Ramp,lod:Level){
 if(!s.stone||!lod)return stair(g,s,lod)
 const {posts,top,bottom,h,edge,near,panel,lane,n}=treads(g,s,lod)
 if(s.stone.style==='jajeong'){
    for(const {x,w,l,from} of posts){
       const long=abs(x)>3,model=long?outerBeast:innerBeast,dy=long?1.5:1
       g.part(near?model.near:model.far,x,top-dy-.003,from+l/2,w,dy+.004,l,sand)
       if(!long)continue
       for(let j=6;j<8;j++){
          const z=edge(j+1),d=z-edge(j)
          g.box(x,(top-j*h+bottom)*.5,z-.5*d,w,top-j*h-bottom,d,p.stone,Tex.Granite)
       }
    }
    carvedRise(g,0,0,top-h*3,edge(4),.77,h,near)
    if(!near)return
    for(let j=1;j<n;j++){
       const z=edge(j+1),y=top-j*h,height=Math.min(h,y-bottom)
       for(const k of [-1,1]){
          const a=j<=3?.388:0,w=s.w/2-a-.31
          let start=a
          for(let i=1;i<=3;i++){
             const end=i===3?a+w:a+w*(i+.206*sin(j*7.532+i*1.753+k))/3
             const x=k*(start+end)*.5,width=end-start-.009
             const col=tint(p.stone,.944+.042*cos(j*11.51+i*3.24))
             g.pin(x,y-height/2,z+.007,width,height-.008,.019,col,Tex.Granite,width*.516,.177)
             const d=z-edge(j)
             g.pin(x,y-.021,z-d*.5,width,.05,d-.011,col,Tex.Granite,width*.517,d*.468)
             start=end
          }
       }
    }
    return
 }
 for(const {x,w,l,from} of posts){
    if(!panel){
       scroll(g,x,bottom,h*(n-1+.94),from,w,l,near)
       continue
    }
    const long=abs(x)>2,model=long?outside:inside,dy=(long?5:4)*h
    g.part(near?model.near:model.far,x,top-dy-.004,from+l/2,w,dy+.036,l,sand)
 }
 if(!panel)return
 // sh-6. Four pairs of short strips, one under the bird panel
 // and three adjoining longer ones just above the landing.
 const half=panel[1]/2,upper=panel[0]==='upper'
 const detail=(j:number,i:number,m:number,w:number,useLeaves=upper)=>{
    carvedRise(g,i,m,top-j*h,edge(j+1),w,h,near,!useLeaves)
 }
 for(const k of [-1,1]){
    for(let j=0;j<4;j++)detail(j,upper?1+j%3:0,k*(lane+half)/2,lane-half-.01)
    detail(4,1,k*.782,.699)
 }
 detail(3,2,0,2*half-.013)
 detail(4,3,0,.861)
 if(!near)return
 for(let j=0;j<n;j++){
    const y=top-j*h,z=edge(j+1)
    for(const k of [-1,1]){
       const w=s.w/2-(j===n-1?.015:s.stone.border)-1.39
       g.pin(k*(1.39+w/2),y-h*.5,z+.008,w-.013,h-.014,.019,tint(sand,1+.027*cos(j+k)),Tex.Granite,w*.52,.19)
    }
 }
}
