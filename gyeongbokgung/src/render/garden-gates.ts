import type {Building} from '../plan'
import type {Brush} from './brush'
import {Tex,paint} from './palette'
import {roof,type Level} from './roofs'
import {smallField} from './carvings/tablet-cut'
import {plaque} from './paint'
import {brickPortal} from './carvings/brick-arch'
import {openedPair,wicket} from './carvings/wicket'

export function gardenGate(g:Brush,b:Building,lod:Level){
   const [a,l]=b.survey!.roofSize!,moon=b.id==='연휘문'
   if(moon){
      g.pin(0,.16,0,1.929,.32,1.106,paint.stone,Tex.Granite)
      g.pin(0,.078,0,1.951,.156,1.618,paint.stone,Tex.Granite)
      g.origin(b,.32)
      brickPortal(g,'연휘문',0,lod)
      if(lod)openedPair(g,1.08,0,2.13,true,lod===2)
      g.origin(b)
      g.pin(0,3.134,0,1.941,.29,1.258,0xb57052,Tex.BrickRed)
      if(lod)for(const k of [-1,1]){
         for(let i=-4;i<=4;i++)g.pin(i*.213,3.188,.682*k,.089,.134,.34,0xbf7656,Tex.Granite)
         for(let i=-2;i<=2;i++)g.pin(.986*k,3.188,.206*i,.241,.134,.089,0xbf7656,Tex.Granite)
      }
   }else{
      wicket(g,b,lod)
      if(b.area==='경회루'&&lod){
         const t=plaque(b.hanja)!,w=b.id==='자시문'?1.142:1.039,h=w*.374
         const y=b.platform+b.columnHeight+.213,z=b.depth*.5+.076
         g.pin(0,y,z,w,h,.064,0xe6d9bf,Tex.Wood)
         g.part(lod===2?smallField.near:smallField.far,0,y,z+.034,w-.004,h-.004,1,0xffffff,t.tex,t.u0,t.v0)
         for(const s of [-1,1]){
            const x=s*.361*w
            g.pin(x,y-h/2,z+.024,.016,.051,.062,0x393032,Tex.Iron)
            g.pin(x,y+h/2+.017,z-.04,.016,.066,.023,0x393032,Tex.Iron)
         }
      }
   }
   const e=.34,lake=b.area==='경회루'
   roof(g,b,{natural:moon,style:moon?'ujingak':'paljak',w:a-e*2,d:l-e*2,e,y:b.height-(moon?.868:.754),
      top:b.height+(lake?.084:-.276),gable:.47,inset:moon?.475:.441,up:lake?.174:.071,sweep:lake?.076:.019,spring:.31},lod)
}
