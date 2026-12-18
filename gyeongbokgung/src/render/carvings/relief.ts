import * as THREE from 'three'
import {edition} from '../../edition'
import {clamp} from '../../measure'
import {Tex} from '../palette'
import {finish} from '../pixels'
import {keystones,stoneDoor} from './arch-art'
import {amisanArt} from './garden-art'
import {gardenStoneArt} from './garden-stone-art'
import {wallArt} from './wall-art'
import {jagyeongArt} from './jagyeong-art'
import {longevityArt} from './longevity-art'
import {moonArt} from './moon-art'
import {panArt,rollArt} from './tile-art'
import {rankArt} from './rank-art'
import {pairedPhoenix,tendrils} from './phoenix'
import {twinDragons} from './twin-dragons'
import {libraryBands} from './library-art'

// Draw the motifs once, without any external art. R,G are signed slopes
// expressed in local panel axes. B records recess occlusion and A keeps
// physical height, sampled by the same mesh in daylight and in shadows.
const N=512
const pages=[
   (g:CanvasRenderingContext2D)=>pairedPhoenix(g,'gate'),
   (g:CanvasRenderingContext2D)=>pairedPhoenix(g,'upper'),
   (g:CanvasRenderingContext2D)=>pairedPhoenix(g,'lower'),
   twinDragons,tendrils,keystones,stoneDoor,rankArt,libraryBands,...amisanArt,gardenStoneArt,...wallArt,...longevityArt,...jagyeongArt,moonArt,rollArt,panArt
]
export const reliefDepth=.024
export const dragonDepth=.017,libraryDepth=.014
export function* reliefLayers(){
   const canvas=document.createElement('canvas')
   canvas.width=canvas.height=N
   const g=canvas.getContext('2d',{willReadFrequently:true})!
   const rgba=new Uint8Array(N*N*4*pages.length)
   // Pad the three flat arrays by the largest offset of each filter.
   // A zero at either end keeps the same || centre fallback as an
   // out-of-bounds read, without deoptimizing the inner loops. The
   // neighbours across row boundaries are deliberately unchanged.
   const src=new Uint8ClampedArray(N*N*4+16)
   const pad=10*N,tmp=new Float32Array(N*(N+4)),height=new Float32Array(N*N+2*pad)
   for(const [k,draw] of pages.entries()){
      g.save()
      const engrave=edition.art?.[Tex.Dapdo+k]??draw
      engrave(g)
      g.restore()
      src.set(g.getImageData(0,0,N,N).data,8)
      yield k/pages.length
      // A shallow round tool leaves soft bevels, including around the
      // barbules of the tail, which are only a few samples apart.
      for(let i=0;i<N*N;i++){
         const p=i*4+8
         tmp[i+2*N]=(6*src[p]+4*(src[p-4]||src[p])+4*(src[p+4]||src[p])+
            (src[p-8]||src[p])+(src[p+8]||src[p]))/4080
      }
      for(let j=0;j<N*N;j++){
         const i=j+2*N
         height[j+pad]=(6*tmp[i]+4*(tmp[i-N]||tmp[i])+4*(tmp[i+N]||tmp[i])+
            (tmp[i-2*N]||tmp[i])+(tmp[i+2*N]||tmp[i]))/16
      }
      yield (k+.37)/pages.length
      const offset=k*N*N*4
      const layer=Tex.Dapdo+k,painted=layer>=Tex.Life1&&layer<=Tex.Life3
      const band=layer===Tex.ScrollStone,dragon=layer===Tex.DapdoDragon
      const gain=layer===Tex.LibraryBand?libraryDepth*N/(2*.54):reliefDepth*N*(
         layer>=Tex.RollEnd?.385:band?.23:layer===Tex.StoneDoor?.217:layer===Tex.Rank?.172:
         layer===Tex.GardenStone?.208:layer>=Tex.GardenTile?.314:.431)
      // Central differences span two samples on the measured bed.
      const bed=edition.reliefMetres?.[layer]
      const gainX=bed?reliefDepth*N/(2*bed[0]):dragon?dragonDepth*N/(2*.557):gain
      const gainY=bed?reliefDepth*N/(2*bed[1]):dragon?dragonDepth*N/(2*.72):gain
      for(let y=0;y<N;y++){
         if(y%96===0)yield (k+.4+y/N*.6)/pages.length
         for(let x=0;x<N;x++){
            const j=x+y*N,i=j+pad,q=offset+4*j
            const z=height[i],u=((height[i-1]||z)-(height[i+1]||z))*gainX
            const v=((height[i+N]||z)-(height[i-N]||z))*gainY
            const f=1/Math.sqrt(1+u*u+v*v)
            let pit=0
            for(let d=2;d<=10;d+=4){
               const a=(height[i-d]||z)+(height[i+d]||z)+(height[i-N*d]||z)+(height[i+N*d]||z)
               pit+=Math.max(0,a*.25-z)
            }
            rgba[q]=Math.round(128+127*f*u)
            rgba[q+1]=Math.round(128+127*f*v)
            rgba[q+2]=painted?src[4*j+9]:255*clamp(.789+.261*z-(band?.381:.496)*pit,.45,1)
            rgba[q+3]=Math.round(255*z)
         }
      }
   }
   const tex=new THREE.DataArrayTexture(rgba,N,N,pages.length)
   tex.magFilter=THREE.LinearFilter
   tex.minFilter=THREE.LinearMipmapLinearFilter
   tex.generateMipmaps=true
   tex.anisotropy=4
   tex.needsUpdate=true
   return tex
}
export const reliefs=()=>finish(reliefLayers())
