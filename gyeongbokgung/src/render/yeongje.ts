import {type Building,type V3} from '../plan'
import {bridge,cheonrok,cheonrokSeat,raisedSpan} from '../sections'
import type {Brush} from './brush'
import {paint as p,Tex,tint} from './paint'
import {bankFigures} from './carvings/cheonrok'
import {lotusRail,dragonPost} from './carvings/bridge-rail'
import type {Level} from './roofs'
const {PI,cos,sin}=Math

// Two barrel vaults. The arch stones stand slightly proud of the spandrels.
// Below the springing, the pier and abutments continue into the water.
export function vaults(g:Brush,w:number,top:number,lod:Level,
                       c=1.645,y=-1.665,r=1.353,bearing=3.636,course=false,
                       ring?:{stones:number;overrun:number;thickness:number;bottom?:number}){
 const end=w/2-.09
 const low=ring?.bottom??-2.04,mid=ring?.bottom??-2.03
 const pieces=ring?lod===2?4:2:1
 const n=ring?pieces*ring.stones:lod===2?17:9
 // For over-semicircular arches the springing lies below the centre.
 const advance=ring?.overrun??0
 const angle=(j:number)=>(PI+2*advance)*j/n-advance
 const h0=y-r*sin(advance)
 // Shallow segmental vaults stop before the equator. Continue the
 // abutments to the chord end, not the edge of the construction circle.
 const half=advance<0?r*cos(advance):r
 for(const s of [-1,1]){
   // Zero offset means a single opening at the centre. Retain both
   // outer abutments in that case and cut the arch just once.
   if(c||s>0)for(let j=0;j<n;j++){
     const a=angle(j),b=angle(j+1),slab=Math.floor(j/pieces)
     const u=s*c-r*cos(a),v=s*c-r*cos(b),h=y+r*sin(a),k=y+r*sin(b)
     const f=tint(0xcac0ab,.975+(advance<0?.064:.039)*cos(slab*9.735))
     g.quad([-end,h,u],[end,h,u],[end,k,v],[-end,k,v],f,Tex.Blocks,w/2.47,.296,.715,.718,0,j*.296)
     for(const t of [-1,1]){
       const x=end*t
       if(course){
          // The wedge stones turn with the opening. The joints in the
          // ashlar behind them continue level right across both arches.
          const face=(z:number,H:number)=>g.vertex([x,H,z],[t,0,0],p.slab,
              Tex.Blocks,z/3.312,(H-top)/1.819,1-(top-H)*.146)
          const i=face(u,h)
          face(v,k);face(v,top);face(u,top)
          if(t<0)g.face(i,i+1,i+2,i+3)
          else g.face(i+3,i+2,i+1,i)
       }else g.quad([x,h,u],[x,k,v],[x,top,v],[x,top,u],p.slab,Tex.Blocks,(v-u)/3.312,(top-h)/1.819,.691,1,u/3.312)
       const arc=(x:number,angle:number,radius:number):V3=>[x,y+radius*sin(angle),s*c-radius*cos(angle)]
       const edge=x+t*(.062+.012*cos(slab*1.7)),R=r+(ring?.thickness??(course?.341:j===(n-1)/2?.331:.279))
       const joint=advance<0?.0075:.003
       const a0=a+(j%pieces?0:joint),b0=b-((j+1)%pieces?0:joint)
       const p1=arc(edge,a0,r),p2=arc(edge,b0,r),p3=arc(edge,b0,R),p4=arc(edge,a0,R)
       g.quad(p1,p2,p3,p4,f,Tex.Granite,.33,.282)
       if(advance<0&&!(j%pieces)&&j){
          // Recess of the open mortar joint between adjacent voussoirs.
          const x0=x+t*.042
          g.quad(arc(x0,a-joint,r),arc(x0,a+joint,r),arc(x0,a+joint,R),arc(x0,a-joint,R),0x5c5449,Tex.Granite)
       }
       g.quad(p1,arc(x,a,r),arc(x,b,r),p2,p.granite,Tex.Granite)
       g.quad(p3,arc(x,b,R),arc(x,a,R),p4,p.slab,Tex.Granite)
       if(!(j%pieces))g.quad(p1,p4,arc(x,a,R),arc(x,a,r),p.slab,Tex.Granite)
       if(!((j+1)%pieces))g.quad(p2,p3,arc(x,b,R),arc(x,b,r),p.granite,Tex.Granite)
     }
   }
   if(course&&(c||s>0))for(const t of [-1,1]){
      g.pin(0,h0-.134,s*c+t*(half+.151),w-.044,.268,.303,p.slab,Tex.Granite)
   }
   const length=bearing-(c+half)
   g.box(0,(top+low)/2,s*(c+half+length*.5),2*end,top-low,length,0xb8ad98,Tex.Blocks,w/3.312,(top+2.04)/1.8,.674,.979)
 }
 if(!c)return
 g.box(0,(top+mid)/2,0,2*end,top-mid,(c-half)*2,0xbab09c,Tex.Blocks,w/3.22,1.07,.678,.996)
 g.pin(0,h0-.11,0,w,.246,.812,p.granite,Tex.Granite,w*.58)
}

export function yeongjegyo(g:Brush,b:Building,lod:Level){
 const {width:w,length:d,surface}=bridge(b),[x,z]=b.center
 const y=b.height,h=d*.5,mid=raisedSpan(b)/2,r=w/2-.338
 g.origin(b)
 if(lod)vaults(g,w,y-.24,lod)
 else g.pin(0,-.88,0,w,1.757,6.944,p.granite,Tex.Blocks)
 const stops=[-h,1.836-h,0,h-1.836,h]
 for(let i=1;i<stops.length;i++){
    const a=stops[i-1],c=stops[i],u=surface(a),v=surface(c)
    const paving=(width:number,y:number,col:number,scale:number)=>
      g.quad([-width,v+y,c],[width,v+y,c],[width,u+y,a],[-width,u+y,a],
        col,Tex.Avenue,2*width/scale,(c-a)/scale,1,1,(x-width)/scale,-(z+c)/scale)
    paving(w/2,0,0xddd7c9,3.74)
    paving(mid,.052,0xe6decb,3.08)
    for(const s of [-1,1]){
       const X=s*w/2
       g.quad([X,u-.244,a],[X,v-.244,c],[X,v,c],[X,u,a],p.stone,Tex.Blocks,(c-a)/3.693,.231,.832,1)
       g.beam([s*mid,u+.031,a],[s*mid,v+.031,c],.176,.075,p.slab,'cube',Tex.Granite,1,(c-a)*.88)
       if(lod)g.beam([s*r,u-.027,a],[s*r,v-.027,c],.527,.105,p.stone,'cube',Tex.Granite)
    }
 }
 for(const s of [-1,1]){
    const X=x+s*r
    if(!lod){
       g.pin(s*r,y+.437,0,.167,.827,d,p.stone,Tex.Granite)
       continue
    }
    g.set(X,y,z,-PI/2)
    g.pin(0,.041,0,d,.101,.512,p.stone,Tex.Granite,d*.722)
    g.set(X,y+.091,z,-PI/2)
    lotusRail(g,d-.415,13,lod===2)
    for(const t of [-1,1]){
       g.set(X,y+.091,z+t*(h-.2075),t>0?0:PI)
       g.pin(0,-.139,0,.516,.227,.482,p.slab,Tex.Granite)
       dragonPost(g,s,t,lod===2)
    }
 }
}

// The long edge follows the stream. The two faces of each bank have
// opposite handedness, so every head remains nearer the bridge pier.
export function stoneGuardians(g:Brush,lod:1|2){
 for(const {x,z,yaw,turn,nw,se} of cheonrok){
    const {width,depth,offset,top}=cheonrokSeat
    g.set(x,top,z,yaw)
    g.pin(0,-.142,offset,width,.284,depth,0xbdb3a2,Tex.Granite,1.427,.62)
    const block=bankFigures[nw?'북서':se?'남동':yaw?'남서':'북동']
    g.part(lod===2?block.near:block.far,0,0,.095,turn,.986,.865,nw?0xc7c0b4:0xd1c7b9)
 }
}
