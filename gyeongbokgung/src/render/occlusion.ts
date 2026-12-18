import * as THREE from 'three'
import {finish} from './pixels'
import {stores} from '../jars'
import {rankStones} from '../sections'
import {buk} from '../edition'
import {buildings,grounds,extent,type V2} from '../plan'
import type {Planting,Tree} from '../garden'
const {max,min,floor,round}=Math

// Keep the original spatial resolution of the ground bake across the
// different enclosures. The shader uses this very same world-to-UV map.
const s=2.4
const w=buk?1600:Math.ceil((extent.w+65)*s)
const h=buk?2400:Math.ceil((extent.d+65)*s)
const x0=buk?800:Math.round(w/2-extent.x*s)
const z0=buk?2184:Math.round(h/2-extent.z*s)
const u=buk?320:Math.round(320-extent.x*.5)
const v=buk?560:Math.round(384-extent.z*.5)
export const aoUV=buk?'vec2(.5+vWorld.x*.0015,.91+vWorld.z*.001)':
  `(vWorld.xz*2.4+vec2(${x0}.,${z0}.))/vec2(${w}.,${h}.)`
export const outerUV=buk?'vec2(.5+p.x/1280.,(p.y+1120.)/1536.)':
  `(p*.5+vec2(${u}.,${v}.))/vec2(640.,768.)`

function map(bytes:Uint8Array,w:number,h:number,channels:number){
   const tex=new THREE.DataTexture(bytes,w,h,channels===1?THREE.RedFormat:THREE.RGFormat)
   tex.minFilter=tex.magFilter=THREE.LinearFilter
   tex.needsUpdate=true
   return tex
}
// A radial falloff is stamped directly into a byte plane. No per-tree
// decals, frame-time ray casts, or browser-dependent canvas filters.
function stamps(data:Uint8Array,w:number,h:number,scale:number,x0:number,z0:number,channels:number){
   return (x:number,z:number,r:number,opacity:number,moss=false)=>{
      const u=x*scale+x0,v=z*scale+z0,a=max(1.25,r*scale),d=a*a
      const l=max(0,floor(u-a)),right=min(w-1,u+a)
      const t=max(0,floor(v-a)),bottom=min(h-1,v+a)
      for(let j=t;j<=bottom;j++)for(let i=l;i<=right;i++){
         const f=1-((i-u)**2+(j-v)**2)/d
         if(f<=0)continue
         const k=(j*w+i)*channels+(moss?1:0)
         data[k]=round(data[k]+((moss?255:0)-data[k])*opacity*f*f)
      }
   }
}
// Sum the raster mask once. Three box sizes yield the wall contact line,
// soft edge and the much broader dimming around the foot of each building.
function* proximity(bytes:Uint8Array,w:number,h:number){
   const canvas=document.createElement('canvas')
   canvas.width=w;canvas.height=h
   const g=canvas.getContext('2d',{willReadFrequently:true,alpha:false})!
   g.fillStyle='#000';g.fillRect(0,0,w,h)
   g.setTransform(s,0,0,s,x0,z0)
   const poly=(p:V2[])=>{
     g.beginPath()
     for(const [x,y] of p)g.lineTo(x,y)
     g.closePath();g.fill()
   }
   // Pack ground cover in G, with the original building mask in R.
   // Soft bands extend beyond each stand. Stamp paths back through
   // the cover so that the worn central strip follows the actual walk.
   if(!buk){
      g.lineJoin=g.lineCap='round'
      for(const q of grounds){
         if(q.kind!=='trees'||!q.count||q.count<10)continue
         const forest=q.style==='pine'||q.style==='forest'||q.style==='grove'||q.style==='thicket'
         g.fillStyle=forest?'rgba(0,158,0,.82)':'rgba(0,119,0,.66)'
         poly(q.points)
         for(const [width,tone] of [[16,.07],[12,.11],[9,.14],[6,.18],[4,.22],[2,.27],[1,.36]]){
            g.strokeStyle='rgba(0,113,0,'+tone+')'
            g.lineWidth=width*(forest&&q.count>23?1:.286)
            g.stroke()
         }
      }
      for(const q of grounds)if(q.kind==='path'){
         g.beginPath()
         for(const v of q.points)g.lineTo(...v)
         for(const [extra,a] of [[1.48,.38],[.53,.7],[0,1]]){
            g.strokeStyle='rgba(0,0,0,'+a+')'
            g.lineWidth=(q.width??1)+extra
            g.stroke()
         }
      }
   }
   g.fillStyle=buk?'#fafafa':'#fa0000'
   for(const b of buildings)if(b.structure!=='gate'&&b.structure!=='bridge'&&!b.open)poly(b.footprint)
   g.fillStyle=buk?'#414141':'#410000'
   for(const q of grounds)if(['terrace','woldae','bo-gye'].includes(q.kind))poly(q.points)
   const image=g.getImageData(0,0,w,h).data
   canvas.width=canvas.height=1
   yield .12
   const step=w+1,sum=new Uint32Array(step*(h+1))
   for(let y=0;y<h;y++){
      if(y%160===0)yield .12+.18*y/h
      let row=0
      for(let x=0;x<w;x++){
         row+=image[(y*w+x)*4]
         if(!buk)bytes[2*(y*w+x)+1]=image[4*(y*w+x)+1]
         sum[(y+1)*step+x+1]=sum[y*step+x+1]+row
      }
   }
   const avg=(x:number,y:number,r:number)=>{
      const l=max(0,x-r),a=min(w,x+r+1),t=max(0,y-r)*step,b=min(h,y+r+1)*step
      return (sum[b+a]-sum[t+a]-sum[b+l]+sum[t+l])/((r*2+1)**2)
   }
   for(let j=0;j<h;j++){
      if(j%96===0)yield .3+.62*j/h
      for(let i=0;i<w;i++){
         bytes[2*(j*w+i)]=255-round(.227*avg(i,j,1)+.208*avg(i,j,5)+.193*avg(i,j,15))
      }
   }
}
export const bakeGroundAO=(plants:Planting)=>finish(groundShading(plants))
export function* groundShading({trees,shrubs}:Planting){
   const data=new Uint8Array(w*h*2)
   yield* proximity(data,w,h)
   yield .93
   const spot=stamps(data,w,h,s,x0,z0,2)
   for(const t of trees){
      spot(t.x,t.z,t.spread*.76,.19)
      spot(t.x,t.z,t.diameter*3.2,.582)
      spot(t.x,t.z,t.spread*(t.x>45&&t.z< -716?1.362:1.046),.886,true)
   }
   for(const area of stores)for(const row of area.rows)for(const pot of row.units)spot(pot.x,pot.z,pot.w*1.047,.619)
   for(const q of rankStones)spot(q.x,q.z,.893,.644)
   for(const q of shrubs){
      spot(q.x,q.z,q.w*.71,.497)
      spot(q.x,q.z,q.w*1.68,.92,true)
   }
   return map(data,w,h,2)
}
export function outerShade(groves:Tree[][]){
   const w=640,h=768,data=new Uint8Array(w*h).fill(255)
   const spot=stamps(data,w,h,.5,u,v,1)
   for(const block of groves)for(const t of block){
      spot(t.x,t.z,t.spread*.713,.57)
      spot(t.x+t.height*.41,t.z-t.height*.454,t.spread*.88,.49)
   }
   return map(data,w,h,1)
}
