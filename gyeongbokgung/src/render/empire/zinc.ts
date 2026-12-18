import type {Brush} from '../brush'
import {mix,type V3} from '../../plan'
import {Tex,tint} from '../palette'
import type {Level} from '../roofs'
import {red,zinc,slate,light,glass} from './joinery'

const {max,round}=Math
// Zinc sheet roofing, with folded seams pitched down both faces. A
// suspended gutter runs all the way around the foot of the slope.
export function hip(g:Brush,w:number,d:number,base:number,y:number,lod:Level,
    colour=zinc,ridge=max(0,w-d*.897),x=0,z=0,step=.471,wood=false,neck=0){
 const W=w*.5,D=d*.5,r=ridge*.5
 const tx=wood?Tex.Wood:Tex.Iron,edge=tint(colour,.72)
 const a:V3=[x-r,y,z],b:V3=[x+r,y,z]
 g.pin(x,base-.058,z,w,.167,d,edge,tx,w,d)
 for(const k of [-1,1]){
    const f:V3=[x-k*W,base,z+k*D],h:V3=[x+k*W,base,z+k*D]
    const l:V3=[x-k*r,y,z+k*neck],q:V3=[x+k*r,y,z+k*neck]
    if(r)g.quad(f,h,q,l,colour,tx,w,d*.5)
    else g.tri(f,h,q,colour,tx,w,d*.5)
    if(neck)g.quad(h,[x+k*W,base,z-k*D],[x+k*r,y,z-k*neck],q,tint(colour,.958),tx,d*.5,1)
    else if(r<W)g.tri(h,[x+k*W,base,z-k*D],q,tint(colour,.958),tx,d*.5,1)
    if(!lod)continue
    g.beam(h,q,.123,.118,edge,'cube',tx)
    g.beam(f,l,.123,.118,edge,'cube',tx)
    if(r&&k===1&&!neck)g.beam(a,b,.145,.139,edge,'cube',tx)
    if(lod===2){
       const seam=(a:V3,b:V3)=>g.beam(a,b,wood?.039:.033,wood?.051:.067,edge,'cube',tx)
       const n=max(2,round(w/step)),m=max(2,round(d/step))
       for(let j=1;j<n;j++){
          const u=w*j/n-W
          const t=Math.abs(u)<=r?1:(W-Math.abs(u))/(W-r)
          seam([x+u,base,z+k*D],[x+u,mix(base,y,t),z+k*mix(D,neck,t)])
       }
       for(let j=1;r<W&&j<m;j++){
          const v=d*j/m-D,t=Math.min(1,(D-Math.abs(v))/(D-neck))
          seam([x+k*W,base,z+v],[x+k*mix(W,r,t),mix(base,y,t),z+v])
       }
    }
    g.beam([x-W,base-.061,z+k*D],[x+W,base-.061,z+k*D],.085,.128,edge,'wood',tx)
    g.beam([x+k*W,base-.061,z-D],[x+k*W,base-.061,z+D],.085,.128,edge,'wood',tx)
 }
}
export function flue(g:Brush,x:number,z:number,base:number,top:number,w:number,lod:Level,c=red){
 const h=top-base
 g.box(x,base+h/2,z,w,h,w,c,Tex.BrickRed,w*.826,h*1.591)
 g.pin(x,top-.142,z,w*1.278,.282,w*1.278,c,Tex.BrickRed)
 if(lod){
    g.pin(x,top-.329,z,w*1.385,.102,w*1.385,tint(c,.95),Tex.Granite)
    g.pin(x,top-.773,z,w*1.201,.103,w*1.201,tint(c,.87),Tex.Granite)
    g.pin(x,top+.022,z,w*1.318,.051,w*1.318,tint(c,.764),Tex.Granite)
    g.pin(x,top+.047,z,w,.016,w,0x252524)
 }
}
export function dormer(g:Brush,x:number,z:number,y:number,w:number,h:number,d:number,lod:Level,c=slate){
 const t=y+h
 g.pin(x,y+h*.5,z-d*.5,w,h,d,c,Tex.Iron)
 g.pin(x,t,z-d*.5,w+.18,.114,d+.36,tint(c,.813),Tex.Iron)
 g.pin(x,y,z+.034,w+.147,.103,.253,c,Tex.Iron)
 glass(g,x,y+.084,z+.014,w*.716,h-.143)
 for(const u of [-1,1]){
    g.pin(x+u*w*.384,y+h*.51,z+.042,.098,h,.117,light,Tex.Wood)
    if(lod&&u===1)g.pin(x,t-.146,z+.046,w*.824,.071,.086,light,Tex.Wood)
 }
 if(lod){
    g.pin(x,y+h*.5,z+.032,w*.766,.056,.067,light)
    g.pin(x,y+h*.5,z+.028,.055,h,.079,light)
 }
}
