import type {Brush,Carving} from '../brush'
import type {Surface} from '../surface'
import {Tex,paint} from '../palette'
import type {Panel as PhoenixPanel} from './phoenix'

type Panel=PhoenixPanel|'injeong'|'jibokjae'|'jungGate'|'jungHigh'|'jungLow'|'jajeong'

// A single unit grid stamped on an inclined bed or a vertical riser.
// Relief pages are in the same order as the tools in relief.ts. The
// drawing and physical bed are independent, as on the actual flights.
export function reliefGrid(g:Surface,layer:Tex,m:number,n:number,part=0,rows=1){
   for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
      const u=j/m,v=i/n
      const p=g.vertex([u-.5,v,0],[0,0,1],0xffffff,layer,u,(rows-1-part+v)/rows)
      if(j&&i)g.face(p-m-2,p-m-1,p,p-1)
   }
}
function grid(name:string,layer:Tex,m:number,n:number,part=0,rows=1):Carving{
   return {name,make:g=>reliefGrid(g,layer,m,n,part,rows)}
}
const slabs={
   injeong:Tex.Dapdo,gate:Tex.Dapdo,upper:Tex.DapdoUpper,lower:Tex.DapdoLower,jibokjae:Tex.DapdoDragon,jajeong:Tex.DapdoDragon,
   jungGate:Tex.Dapdo,jungHigh:Tex.DapdoUpper,jungLow:Tex.DapdoLower
}
function panel(label:string,layer:Tex,part?:number){
   const band=part!==undefined
   const far=grid(label+' 원경',layer,band?12:20,band?3:22,part,band?4:1)
   const near=grid(label,layer,band?70:112,band?14:120,part,band?4:1)
   near.coarse=far
   near.range=band?9:14
   return {near,far}
}
const pairs=new Map<Panel,ReturnType<typeof panel>>()
const palmettes=Array.from({length:4},(_,i)=>panel('명정전 화문 '+(i+1),Tex.MyeongRiser,i))
const steps=Array.from({length:4},(_,i)=>panel('넝쿨문 '+(i+1),Tex.ScrollStone,i))

// The plate rises in the -z direction. Lift is normal to that plane.
export function dapdo(g:Brush,layout:Panel,half:number,head:number,upper:number,foot:number,lower:number,detail:boolean){
   let pair=pairs.get(layout)
   if(!pair){
      const title=layout==='jajeong'?'자정문 쌍봉 답도':layout==='jibokjae'?'집옥재 쌍룡 답도':
         layout==='jungGate'?'중화문 쌍룡 답도':layout==='jungHigh'?'중화전 상월대 쌍룡 답도':
         layout==='jungLow'?'중화전 하월대 쌍룡 답도':'봉황 답도 '+layout
      pair=panel(title,slabs[layout])
      pairs.set(layout,pair)
   }
   const w=half*2,d=foot-head,h=upper-lower,l=Math.hypot(d,h)
   g.stamp(detail?pair.near:pair.far,[0,lower,foot],[w,0,0],[0,h,-d],[0,d/l,h/l],0xd9cfbc)
   // Cut edge on each side of the panel. The ornament reaches the
   // vertical face, it never bleeds over the adjoining walking lanes.
   for(const a of [-half,half]){
     g.tri([a,lower-.017,foot],[a,upper,head],[a,lower-.017,head],paint.stone,Tex.Granite)
   }
   g.quad([-half,upper-.082,head],[half,upper-.082,head],[half,upper,head],[-half,upper,head],paint.stone,Tex.Granite)
}

export function carvedRise(g:Brush,j:number,x:number,top:number,z:number,width:number,h:number,detail:boolean,myeong=false){
   const block=(myeong?palmettes:steps)[j]
   g.part(detail?block.near:block.far,x,top-h+.002,z+.012,width,h-.004,1,0xd3c8b6)
}
