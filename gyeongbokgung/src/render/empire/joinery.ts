import type {Brush} from '../brush'
import {at,rad,type Building,type V3,type Rect} from '../../plan'
import {Tex,paint as p,tint} from '../palette'
import type {Level} from '../roofs'
import {stair} from '../masonry'
import {stepsById} from '../../sections'

export const limestone=0xf2ead8,light=0xfff6e5,ashlar=0xddd1bc
export const zinc=0x758287,slate=0x576674,red=0xe39c7e,iron=0x2c383c
export const sash=0xe5ddb9,oak=0x6d462f
const {min,max,round,cos,sin,PI,hypot}=Math
export function plane(g:Brush,b:Building,x=0,z=0,yaw=0){
  g.set(...pair(at(b,x,z)),b.orientation*rad+yaw)
}
const pair=([x,z]:number[]):V3=>[x,0,z]
export function edge(g:Brush,b:Building,[l,t,r,d]:Rect){
 const w=hypot(r-l,d-t)
 plane(g,b,(l+r)*.5,(d+t)*.5,Math.atan2(t-d,r-l))
 return w
}
export function block(g:Brush,[l,t,r,d]:Rect,base:number,top:number,c:number,tex:Tex,pad=0){
 const w=r-l+pad*2,h=top-base
 const brick=tex===Tex.Brick||tex===Tex.BrickRed
 g.box((l+r)*.5,(base+top)*.5,(t+d)*.5,w,h,d-t+pad*2,c,tex,w/(brick?1.227:2.318),h/(brick?.683:1.456),.938,.993,1)
}
export function cornice(g:Brush,rect:Rect,y:number,w:number,h:number,c:number,lod:Level){
 block(g,rect,y-h*.56,y+h*.24,c,Tex.Granite,w*.86)
 block(g,rect,y+h*.24,y+h*.56,light,Tex.Granite,w)
 if(lod===2){
    block(g,rect,y-h*.196,y-h*.04,tint(c,.845),Tex.Granite,w*.95)
    block(g,rect,y-h*.741,y-h*.56,c,Tex.Granite,w*.634)
 }
}
export function podium(g:Brush,b:Building,lod:Level,tone=ashlar){
 const s=b.survey!.portico!,h=b.platform
 for(const q of s.slabs){
   block(g,q,-.463,h-.126,tone,Tex.Blocks)
   block(g,q,h-.128,h-.012,limestone,Tex.Granite,.034)
   const [l,t,r,d]=q
   g.floor((l+r)*.5,h,(t+d)*.5,r-l,d-t,0xe5d8bf,Tex.Paving,(r-l)*.418,(d-t)*.418)
 }
 for(const q of stepsById.get(b.id)!)stair(g,q,lod)
 g.origin(b)
}

// The glass samples one light of the existing glazed sash. The long
// timber divisions and the putty lines are set in front of the glass.
export function glass(g:Brush,x:number,y:number,z:number,w:number,h:number,tone=0xf3eddd){
 const a=x-w/2,b=x+w/2
 g.quad([a,y,z],[b,y,z],[b,y+h,z],[a,y+h,z],tone,Tex.Pane,.747,.281,1,.906,.131,.265)
}
export function casement(g:Brush,x:number,z:number,foot:number,w:number,h:number,lod:Level,
    frame=sash,door=false,nx=2,ny=3,stone=limestone){
 const head=foot+h,side=min(.114,w*.082),sill=door?h*.205:0
 const low=foot+sill,body=h-sill
 g.pin(x,foot+h*.5,z+.014,w+.104,h+.124,.045,0x282927)
 glass(g,x,low,z+.042,w,body)
 if(!lod)return
 if(door){
    g.pin(x,foot+sill*.5,z+.068,w,sill,.112,frame,Tex.Wood)
    for(const u of [-1,1]){
       g.pin(x+u*w*.256,foot+sill*.492,z+.125,w*.367,sill*.664,.071,tint(frame,.78),Tex.Wood)
       g.pin(x+u*w*.256,foot+sill*.492,z+.169,w*.283,sill*.519,.043,frame,Tex.Wood)
       if(lod===2)g.ball(x+u*.074,foot+1.018,z+.186,.043,.044,.047,p.gold,Tex.Bronze)
    }
 }
 g.pin(x,foot-.047,z+.106,w+.365,.131,.289,stone,Tex.Granite)
 g.pin(x,head+.081,z+.091,w+.276,.145,.221,stone,Tex.Granite)
 if(lod===2)g.pin(x,head+.172,z+.127,w+.38,.068,.279,light,Tex.Granite)
 for(let i=0;i<=nx;i++){
    const full=i===0||i===nx||2*i===nx
    if(!full&&lod<2)continue
    const u=x+w*(i/nx-.5)
    g.pin(u,foot+h*.5,z+.082,full?side:.033,h,.089,frame,Tex.Wood)
    if(lod===2&&(i===0||i===nx))g.pin(u+(i===0?-1:1)*.097,foot+h*.5,z+.064,.117,h,.181,stone,Tex.Granite)
 }
 for(let i=0;i<=ny;i++){
    const full=i===0||i===ny||i===ny-1
    if(!full&&lod<2)continue
    g.pin(x,low+body*i/ny,z+.085,w,full?side*.794:.034,.068,frame,Tex.Wood)
 }
}

// A row of regular windows, with optional full-height French doors.
export function windows(g:Brush,w:number,n:number,y:number,h:number,lod:Level,
    frame=sash,door=-1,stone=limestone){
 const step=w/n
 for(let i=0;i<n;i++){
    const u=step*(i+.5-n/2),entry=door===i,foot=entry?.038:min(.848,h*.225)
    casement(g,u,.012,y+foot,min(step*(entry?.74:.576),entry?2.416:1.727),
         h-foot-min(.73,h*.185),lod,frame,entry,entry?4:2,entry?4:3,stone)
 }
}
export function railing(g:Brush,w:number,y:number,z:number,lod:Level,colour=iron,h=.986){
 g.pin(0,y+h,z,w,.081,.136,colour,Tex.Iron)
 g.pin(0,y+.119,z,w,.072,.091,colour,Tex.Iron)
 const n=max(1,round(w/.168))
 if(!lod)return
 for(let j=0;j<=n;j++){
    const d=j===0||j===n||!(j%8)?.067:.029
    if(lod===1&&j%2)continue
    g.pin(w*(j/n-.5),y+h*.5,z,d,h,d,colour,Tex.Iron)
 }
 if(lod===2)g.pin(0,y+h-.184,z,w,.034,.043,colour,Tex.Iron)
}

// An open brick arch is a ring of voussoirs with a soffit. The strip
// above the extrados bridges to the next floor. The parapet below is
// independent. Measure the rise from the springing, not from the slab.
export function arch(g:Brush,x:number,z:number,w:number,y:number,top:number,rise:number,
  thickness:number,lod:Level,wall:number,tex:Tex,band=limestone){
 const n=lod===2?18:lod?10:6
 const a=w*.5,d=thickness*.5,border=min(.189,w*.111,(top-y-rise)*.823)
 const point=(i:number,f:number,depth:number):V3=>{
   const t=i*PI/n
   return [x+(a+f)*cos(t),y+(rise+f)*sin(t),z+depth]
 }
 for(let i=1;i<=n;i++){
    const c=tint(band,1-.062*sin(i*13.23)**2)
    const l=point(i,0,d),r=point(i-1,0,d)
    const back=point(i,0,-d),prev=point(i-1,0,-d)
    g.quad(l,r,prev,back,band,Tex.Granite,.382,.311,.847,.746)
    for(const s of [1,-1]){
       const L=s===1?l:back,R=s===1?r:prev
       const texel=(v:V3)=>g.vertex(v,[0,0,s],wall,tex,v[0]/1.228,v[1]/.679,.961)
       const k=texel(L)
       texel(R);texel([R[0],top,R[2]]);texel([L[0],top,L[2]])
       if(s===1)g.face(k,k+1,k+2,k+3)
       else g.face(k+3,k+2,k+1,k)
    }
    if(lod){
       const c1=point(i,0,d+.053),c2=point(i-1,0,d+.053)
       const r1=point(i,border,d+.053),r2=point(i-1,border,d+.053)
       g.quad(c1,c2,r2,r1,c,Tex.Granite,.421,.321)
       g.quad(l,r,c2,c1,band,Tex.Granite)
       g.quad(r1,r2,point(i-1,border,d),point(i,border,d),band,Tex.Granite)
       if(lod===2)g.beam(c1,r1,.011,.011,tint(c,.622))
    }
 }
}
