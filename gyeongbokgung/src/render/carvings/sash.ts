import type {V3} from '../../plan'
import type {Brush} from '../brush'
import {Tex} from '../palette'
import type {Surface} from '../surface'
import {carving} from './chisel'
import {latticeBar} from './library-wood'

// Geunjeongjeon 105–122. Work in metres. The three directions meet on
// an equilateral grid. The blind sash sits in a deeper rebate than
// the carved bars. The same leaf serves both sides of a bay.
type Piece=ReturnType<typeof carving>
const grid:Record<number,Piece>={}
export function paper(g:Surface,w:number,h:number,z:number,texture:Tex,colour:number,u=1,v=1){
   g.quad([-w/2,0,z],[w/2,0,z],[w/2,h,z],[-w/2,h,z],colour,texture,u,v,.832,.951)
}
const pitch=.179,unit=pitch*Math.sqrt(.75)
export function flower(g:Surface,cols:number,rows:number,red=false,petals=false){
   const green=red?0xc25943:0x89a976,outer=red?0x7d2f25:0x456041,mid=red?0xa04433:0x587141
   // Each length has narrow necks at the intersections, then two
   // shoulders and small hollows. Run the ridge through the whole bar.
   const w=unit*cols,h=pitch*rows
   paper(g,w+.001,h,-.025,Tex.FlowerShadow,0xffffff,cols*.5,rows)
   // At Myeongjeongjeon the opening is nearly circular. Deep alternating
   // cuts at the shoulder leave six rounded petals around each hub.
   const contour=petals?[.019,.012,.018,.027,.022,.031,.027,.022,.018,.017,.018,.022,.027,.031,.022,.027,.018,.012,.019]:[.011,.0052,.008,.014,.013,.021,.016,.021,.017,.023,.017,.021,.016,.021,.013,.014,.008,.0052,.011]
   function stem(x:number,y:number,u:number,v:number,z:number){
      const N=contour.length-1
      const dx=u*pitch,dy=v*pitch
      const a=Math.max(0,dy?(dy>0?-y:(h-y))/dy:0)
      const b=Math.min(1,dy?(dy>0?(h-y)/dy:-y/dy):1)
      if(b-a<.001)return
      let first=true
      for(let k=Math.round(a*N);k<=Math.round(b*N);k++){
         const t=k/N,X=x+dx*t,Y=y+dy*t,r=contour[k]
         for(const s of [-1,1]){
            const A=X+s*v*r,B=Y-s*u*r
            g.vertex([A,B,-.026],[s*v,-s*u,0],outer,Tex.Wood,t,.02,.592)
            g.vertex([A,B,z],[s*v*.494,-s*u*.494,.869],green,Tex.Wood,t,.5+s*.28,.928)
         }
         const i=g.count-4
         if(!first){
            g.face(i-4,i-3,i+1,i)
            g.face(i-3,i-1,i+3,i+1)
            g.face(i-1,i-2,i+2,i+3)
         }
         first=false
      }
      for(const s of [-1,1]){
         const point=(t:number,r:number,d:number):V3=>[x+dx*t+v*s*r,y+dy*t-u*s*r,z+d]
         const lo=.0011,hi=petals?.0068:.0045
         g.quad(point(a,lo,.0013),point(a,hi,.0004),point(b,hi,.0004),point(b,lo,.0013),s>0?(red?0xea8a65:0xb0c490):mid,Tex.Wood)
      }
   }
   for(let i=0;i<=cols;i++){
      const x=unit*(i-cols/2)
      for(let j=-1;j<=rows+.5;j++){
         const y=pitch*(j+(i%2)*.5)
         if(i!==0&&i!==cols)stem(x,y,0,1,.011)
         if(i===cols)continue
         stem(x,y,Math.sqrt(.75),-.5,.0131)
         stem(x,y,Math.sqrt(.75),.5,.0153)
         if(!i||y<.009||y>h-.009)continue
         const disk=petals?.021:.0124
         const center=g.vertex([x,y,petals?.027:.021],[0,0,1],red?0xe9a663:0x979d6e,Tex.Wood,0,0)
         for(let k=0;k<7;k++){
            const a=Math.PI*k/3,u=Math.cos(a),v=Math.sin(a)
            const m=g.vertex([x+u*disk,y+v*disk,.016],[.67*u,.67*v,.742],red?0x993827:0x647b52,Tex.Wood,u,v)
            if(k)g.face(center,m-1,m)
         }
      }
   }
}
for(const [n,m] of [[6,11.5],[7,11.5],[8,11.5]]){
   grid[n]=carving('근정전 소슬꽃살 '+n,(g,fine)=>{
      if(fine)flower(g,n,m)
      else paper(g,n*unit,m*pitch,.009,Tex.ThroneLattice,0xffffff,n/2,m)
   },5.5)
}
export function templeFlower(g:Brush,x:number,lo:number,z:number,w:number,h:number,n:number,fine:boolean){
   const leaf=grid[n]
   g.part(fine?leaf.near:leaf.far,x,lo,z,w/(unit*n),h/(pitch*11.5),1,0xffffff)
}

// Squared diagonal lights above the doors, separated by muntins.
// Clip each complete bar to the aperture, rather than intersecting
// horizontal and vertical edges with the outer cornice.
export function weave(g:Surface,w:number,h:number,step:number,r:number,paint:number,depth:number,extra=false){
   for(const s of [-1,1]){
      for(let k=step*.5;k<w+h;k+=step){
         const a=Math.max(0,k-h),b=Math.min(w,k)
         if(b-a<.004)continue
         latticeBar(g,s*(a-w/2),k-a,s*(b-w/2),k-b,.018+s*.001,r,depth,paint)
      }
   }
   if(extra)for(let i=-3;i<=3;i++)g.box(i*w/8,h*.5,0,r,h,.048,paint,Tex.Wood,.17,1.13)
}
const topLamp=carving('근정전 상층 빗살',(g,fine)=>{
   if(!fine)return paper(g,1.25,1.427,0,Tex.UpperLight,0xffffff)
   paper(g,1.25,1.427,-.025,Tex.White,0x15201c)
   weave(g,1.25,1.427,.227,.025,0x548065,.042,true)
},9)
const fanlight=(throne:boolean)=>carving(throne?'근정전 교창':'사정전 교창',(g,fine)=>{
   if(!fine)return paper(g,1.172,.437,0,Tex.ThroneLight,throne?0xdfebcb:0xf4dcba)
   paper(g,1.172,.437,-.022,Tex.White,throne?0x434038:0x534942)
   weave(g,1.172,.437,.118,.017,throne?0x849168:0xa9885c,.038)
},8)
const throneLight=fanlight(true),councilLight=fanlight(false)
export function fixedLight(g:Brush,x:number,y:number,z:number,w:number,h:number,throne:boolean,upper:boolean,fine:boolean){
   const leaf=upper?topLamp:throne?throneLight:councilLight
   g.part(fine?leaf.near:leaf.far,x,y,z,w/(upper?1.25:1.172),h/(upper?1.427:.437),1,0xffffff)
}

// Sajeongjeon 139–148. Horizontal bundles at the foot, middle and head.
// Keep a bevel on the edges so that a white opening reads at an angle.
export function banded(style:string,n:number,w:number,red=false){
   return carving(style,(g,fine)=>{
      const h=1.815
      if(!fine)return paper(g,w,h,.007,Tex.CouncilLattice,0xffffff,n/8)
      paper(g,w,h,-.020,Tex.Hanji,0xfbf4e7)
      const wood=red?0xa84232:0xa38755
      for(let j=0;j<n;j++){
         const x=w*((j+.5)/n-.5)
         g.box(x,h/2,0,.019,h,.035,wood,Tex.Wood,.053,1.63,3)
         g.box(x-.003,h/2,.018,.006,h,.004,red?0xd77b59:0xdbc894,Tex.Wood,.03,1.19,3)
      }
      for(const y of [.144,.9075,1.671])for(let k=-2.5;k<=2.5;k++){
         g.box(0,y+k*.0489,.009,w,.019,.036,wood,Tex.Wood,w,.054,4)
      }
   },8)
}
const narrow=banded('사정전 작은 띠살',6,.47)
const broad=banded('사정전 어간 띠살',16,1.045)
export function councilSash(g:Brush,x:number,y:number,z:number,w:number,h:number,fine:boolean){
   const q=w>.75?broad:narrow
   g.part(fine?q.near:q.far,x,y,z,w/(q===broad?1.045:.47),h/1.815,1,0xffffff)
}
