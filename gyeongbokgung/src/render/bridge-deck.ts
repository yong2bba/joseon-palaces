import type {Building} from '../plan'
import {bridge,raisedSpan} from '../sections'
import type {Brush} from './brush'
import {Tex,paint as p,tint} from './palette'
import type {Level} from './roofs'

const {cos}=Math,stone=0xd5ccbd

// Cross-cut flags run the full width of each of three lanes. Orient
// each short length to the chord of the same curve used by the walker.
export function slabs(g:Brush,b:Building,lod:Level){
 const {surface,width:w,length:d,lift}=bridge(b),a=d/2,u=raisedSpan(b)/2
 const ok=!!b.survey?.deck,wide=!!b.survey?.deck?.rail,rail=b.survey?.deck?.rail??(ok?.388:.724),joist=ok?.348:.716
 const segment=(x:number,w:number,z:number,t:number,dy:number,h:number,c:number)=>{
    const v=surface(z),y=surface(t)
    g.stamp('cube',[x,(v+y-h)/2+dy,(z+t)/2],[w,0,0],[0,h,0],[0,y-v,t-z],c,Tex.Granite,w*.435,(t-z)*.423)
 }
 const n=lod===2?wide?23:ok?20:19:lod?11:6
 for(let i=0;i<n;i++){
    const l=i*d/n-a,r=(i+1)*d/n-a
    segment(0,ok?w-.171:w,l,r,-.019,ok?.526:.287,p.granite)
    if(!lod)continue
    for(const s of [-1,1]){
       const span=w*.5-u-(ok?rail:1.45)
       if(!ok)segment(s*(w*.5-.366),rail,l,r,.021,.336,p.slab)
       const edge=ok?u:u+.726
       if(wide){
          // The five bays and four projecting headers are visible from
          // either bank. A continuous coping supports the stone rail.
          segment(s*(w*.5-rail/2),rail+.012,l,r,.015,.335,0xd1c7b8)
       }
       segment(s*(ok?u-joist/2:u+.362),joist-.003,l,r,ok?lift+.01:.028,.301,0xdccfb6)
       if(wide){
          const cut=span*(.422+.216*cos(i*2.593+s*4.114))
          segment(s*(edge+cut*.5),cut-.018,l+.009,r-.009,.002,.242,tint(stone,.96+.032*cos(i*2.723+s)))
          segment(s*(edge+(cut+span)*.5),span-cut-.018,l+.009,r-.009,.002,.242,tint(stone,.99+.031*cos(i*4.732)))
       }else segment(s*(edge+span*.5),span-.014,l+.005,r-.005,.002,.242,tint(stone,.965+.036*cos(i*4.12+s)))
    }
    const clear=u*2-(ok?2*joist:0)-.014
    if(ok){
       const j=.018,split=wide||i===5||i===8||i===15
       const f=tint(0xd8cdb7,.963+.059*cos(i*5.1))
       segment(0,clear,l,r,lift-.023,.211,0x786e5f)
       if(split)for(const s of [-1,1])segment(s*clear*.25,clear/2-.024,l+j,r-j,lift,.286,f)
       else segment(0,clear,l+j,r-j,lift,.291,f)
    }else segment(0,clear,l+.006,r-.006,lift,.297,tint(0xded0ba,.965+.032*cos(i*6.786)))
 }
}
