import {ceremonial,type Ramp} from '../sections'
import type {Brush} from './brush'
import {paint as p,Tex,tint} from './palette'
import type {Level} from './roofs'
import {carvedRise,dapdo} from './carvings/dapdo'

// The same setting out is used by the walker. Both eastern throne
// halls and the imperial court take their own cut stones for the sides.
export function treads(g:Brush,s:Ramp,lod:Level){
 const {w,top,bottom,n}=s,{inner,border,panel,style,decorated}=s.stone!
 const {edge,start,end,half,h,rises,posts}=ceremonial(s)
 const near=lod===2,myeong=style==='myeongjeong'
 const lane=inner?inner[0]-.5*inner[1]:w*.5-border
 g.set(s.x,0,s.z,s.angle)
 for(let j=0;j<n;j++){
    const gap=j<=rises?half:0,depth=edge(j+1)-edge(j)
    const y=top-j*h,z=edge(j+1)
    const width=w-(j+1<n?2*border:0)
    const dx=gap?width*.5-gap:width
    const band=decorated?.includes(j)
    // Two flanking panels fill the space between slab and cheeks.
    for(const x of gap?[-(dx*.5+gap),dx*.5+gap]:[0]){
       g.box(x,(y+bottom)*.5-.007,z-depth*.5,dx,y-bottom+.014,depth+.002,tint(p.stone,.987-.014*(j%3)),Tex.Granite,dx*.439,.382)
       if(near&&!myeong)g.pin(x,y-.018,z+.003,dx,.029,.023,p.stone,Tex.Granite,dx*.439,.054)
       if(band&&gap)carvedRise(g,myeong?(j-1)%3:j%4,Math.sign(x)*(lane+gap)*.5,y,z,lane-gap,h,near,myeong)
    }
    if(myeong&&near)for(const k of [-1,1]){
       const l=band?inner![0]-.013:gap,r=width*.5
       g.pin(k*(r+l)/2,y-h*.5,z+.004,r-l-.017,h-.012,.022,
          tint(p.stone,.971+.027*Math.sin(j*3.79+k)),Tex.Granite,(r-l)*.41,.223)
       g.pin(k*(r+l)/2,y-.019,z+.007,r-l-.017,.034,.027,p.stone,Tex.Granite,(r-l)*.41,.041)
       g.pin(k*(r+l)/2,y-h+.006,z+.003,r-l-.022,.009,.004,p.shadeStone)
    }
    if(band&&!gap){
       const panels=myeong||j===n-1?3:2
       for(let i=0;i<panels;i++)carvedRise(g,myeong||j===n-1?3:2,
          (2*i+1-panels)*lane/panels,y,z,2*lane/panels-.008,h,near,myeong)
    }
 }
 if(panel){
    const lower=top-rises*h
    g.box(0,(bottom+lower)*.5-.009,end*.5,2*half,lower-bottom-.015,end,p.stone,Tex.Granite)
    dapdo(g,panel[0],half,start,top,end,lower,near)
    if(decorated?.includes(rises))carvedRise(g,myeong?0:3,0,lower,end,2*half,h,near,myeong)
 }
 return {w,top,bottom,n,inner,border,panel,style,edge,h,posts,near,myeong,lane}
}
