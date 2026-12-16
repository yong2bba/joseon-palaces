import {clamp,type Building,type V3} from '../plan'
import {reaches} from './dapo'
import type {Brush} from './brush'
import {Tex,plaque} from './paint'
import type {Level} from './roofs'

const {min}=Math
export function isPlain(b:Building){
 return b.area==='흥복전'||b.form==='geon'||b.area==='건청궁'&&b.tier!=='C'||b.rank===0||b.area==='내사복'||b.form==='office'&&b.rank===1
}
export function tabletHeight(b:Building,w:number){
 return b.id==='복회당'?.183:b.id==='협길당'?.621:b.id==='선원전'?1.319:w*(b.name==='집옥재'?2.12:b.signboard?.291:.369)
}
// Use the same location and dimensions for sight tests and for the carved face.
export function tabletLayout(b:Building,xs:number[],crown:number,eave:number,c:number){
 const rich=b.tier==='A'||b.bracket==='dapo',plain=isPlain(b),dx=xs.at(-1)!-xs[0]
 const proposed=b.survey?.tablet?.frame[0]??(b.form==='sideHall'?(b.bays[0]===7?1.995:1.447):b.form==='twinHall'?.902:b.id==='복회당'?.682:b.id==='협길당'?2.071:b.id==='난지당'?.821:b.id==='내소주방'?1.187:b.id==='선원전'?3.014:b.id==='협경당'||b.id==='복안당'?1.288:b.id==='자경전'?2.439:b.form==='innerLoft'?1.243:b.id==='만세문'?.884:b.id==='비현각'?1.862:b.id==='자선당'?2.016:b.id==='영사재'?1.783:b.id==='계조당'?2.017:b.form==='inset'?clamp(dx*.56,.88,1.73):b.id==='근정문'?2.723:b.id==='흥례문'?2.846:b.id==='강녕전'?2.591:b.id==='교태전'?2.573:b.name==='건청궁'?1.527:plain?clamp(dx*.245,1.14,2.23):b.name==='근정전'?4.493:b.name==='사정전'?2.687:b.name==='광화문'?4.65:b.name==='경회루'?3.92:rich?min(dx*.27,3.3):clamp(dx*.289,1.14,2.54))
 const plate=b.survey?.tablet
 // Allow for the height of the gat on the threshold. In a low
 // doorway fit the estimated panel between the lintel and the fascia.
 const adapt=!plate&&b.form!=='library'&&b.stories===1
 const nameWidth=adapt?min(proposed,Math.max(.77,(eave-b.platform-2.303)/(b.signboard?.291:.369))):proposed
 const high=plate?eave-(b.form==='inset'?.309:b.id==='자경전'?.482:.555)-plate.frame[1]*.5:
        eave-(b.tier==='A'?.83:b.form==='inset'?.414:.619)-nameWidth*.177
 const dapo=b.bracket==='dapo'
 const standard=b.name==='건청궁'?3.103:b.id==='협길당'?crown+.295:min(crown+(dapo?(eave-crown)*.486:rich?.151:.057),high)
 const y=adapt?Math.max(standard,b.platform+2.0695+tabletHeight(b,nameWidth)*.5):standard
 const outset=plain?c+.112:dapo?b.tier==='A'?reaches(b)*1.498+.209:min(2.173,c*3.49+.113):rich?c*1.979+.138:c+.212
 const open=b.survey?.daechong??b.survey?.openBays
 const horizontal=b.id==='만세문'?-dx*.25:b.id==='협길당'?(xs[2]+xs[3])*.5:open&&open[1]?((xs[open[0]]+xs[open[0]+open[1]])*.5):0
 return {nameWidth,plate,dapo,y,outset,horizontal}
}

// Widths in the heritage inventory distinguish face, frame and the two
// horizontal cloud tips. The vertical scrolls start below the frame.
export function royalTablet(g:Brush,b:Building,x:number,y:number,z:number,lod:Level){
   const t=plaque(b.hanja),q=b.survey?.tablet
   if(!t||!q||!lod)return
   const [w,h]=q.frame,[iw,ih]=q.field,[ow,oh]=q.outline
   const d=Math.min(.118,h*.124)
   const ivory=q.color==='ink'
   const frame=ivory?0xdad7b0:0xffffff
   const point=(u:number,v:number,k:number):V3=>[x+u,y+v,z+k]
   g.pin(x,y,z-d*.3,w,h,d,ivory?0xa5694d:0x652f21,Tex.Wood)
   const rect=(a:number,k:number,f:number):V3[]=>[
      point(-a*.5,-k*.5,f),point(a*.5,-k*.5,f),point(a*.5,k*.5,f),point(-a*.5,k*.5,f)]
   const outer=rect(w,h,d*.224),inner=rect(iw,ih,d*.479)
   for(let j=0;j<4;j++){
      const k=(j+1)%4,height=j%2?(w-iw)*.5:(h-ih)*.5
      const n=Math.max(1,Math.round((j%2?ih:iw)/(height*2.2)))
      g.quad(outer[j],outer[k],inner[k],inner[j],frame,
          ivory&&b.form==='inset'?Tex.TabletGreen:Tex.TabletRed,n,1,.74,1)
   }
   g.quad(inner[0],inner[1],inner[2],inner[3],0xffffff,t.tex,t.u,t.v,1,1,t.u0,t.v0)
   if(ow===w)return
   if(lod===1){
      for(const s of [-1,1]){
         g.pin(x+s*(ow+w)*.25,y+h*.43,z,(ow-w)*.5,h*.124,d,0x8e4534,Tex.CloudFace)
         g.pin(x+s*w*.465,y-oh*.5,z,h*.122,oh-h,d,0x9b5c36,Tex.CloudFace)
      }
      return
   }
   // A tapered carving in profile. Paint three concentric bands on its
   // face and close the exposed edges with the colour of the end grain.
   const shape=[[0,0,.42],[.176,-.069,.375],[.38,.067,.475],[.514,.099,.48],
                [.64,.021,.357],[.73,-.216,.322],[.88,-.273,.42],[1,-.114,.21]]
   for(const s of [-1,1])for(const down of [false,true]){
      const length=down?oh-h:(ow-w)*.5
      const width=Math.min(h*.172,.391*length)
      const pos=(j:number,edge:number,f:number)=>{
         const [v,c,extent]=shape[j],a=(c+edge*extent)*width
         return down?point(s*((w-width)*.5+a),-h*.5-v*length,f):
           point(s*(w*.5+v*length),h*.5-.538*width+a,f)
      }
      const face=d*.193
      for(let j=1;j<shape.length;j++){
         const i=j-1
         for(const k of [-1,1])g.quad(pos(i,k,-d*.584),pos(j,k,-d*.584),pos(j,k,face),pos(i,k,face),0x83412c,Tex.Wood)
         for(const [a,b,col] of [[-1,-.78,0x164a46],[-.78,-.5,0xd3bd79],[-.5,.5,down?0x579882:0x386794],[.5,.77,0xf6c479],[.77,1,0xb43022]]){
            g.quad(pos(i,a,face),pos(j,a,face),pos(j,b,face),pos(i,b,face),col)
         }
      }
      const k=shape.length-1
      g.quad(pos(k,-1,-d*.584),pos(k,1,-d*.584),pos(k,1,face),pos(k,-1,face),0x933b27)
   }
}
