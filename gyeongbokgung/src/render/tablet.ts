import {buk} from '../edition'
import {clamp,type Building,type V3} from '../plan'
import {tabletField,tabletTails} from './carvings/tablet-cut'
import {reaches} from './dapo'
import type {Brush} from './brush'
import {Tex,plaque} from './paint'
import type {Level} from './roofs'

const {min}=Math
export function isPlain(b:Building){
 return b.area==='흥복전'||b.form==='geon'||b.area==='건청궁'&&b.tier!=='C'||b.rank===0||b.area==='내사복'||b.form==='office'&&b.rank===1
}
export function tabletHeight(b:Building,w:number){
 return b.id==='복회당'?.183:b.id==='협길당'?.621:buk&&b.id==='선원전'?1.319:w*(b.name==='집옥재'?2.12:b.signboard?.291:.369)
}
// Use the same location and dimensions for sight tests and for the carved face.
export function tabletLayout(b:Building,xs:number[],crown:number,eave:number,c:number){
 const rich=b.tier==='A'||b.bracket==='dapo',plain=isPlain(b),dx=xs.at(-1)!-xs[0]
 const proposed=b.survey?.tablet?.frame[0]??(b.form==='sideHall'?(b.bays[0]===7?1.995:1.447):b.form==='twinHall'?.902:b.id==='복회당'?.682:b.id==='협길당'?2.071:b.id==='난지당'?.821:b.id==='내소주방'?1.187:buk&&b.id==='선원전'?3.014:b.id==='협경당'||b.id==='복안당'?1.288:buk&&b.id==='자경전'?2.439:b.form==='innerLoft'?1.243:buk&&b.id==='만세문'?.884:b.id==='비현각'?1.862:b.id==='자선당'?2.016:b.id==='영사재'?1.783:b.id==='계조당'?2.017:b.form==='inset'?clamp(dx*.56,.88,1.73):b.id==='근정문'?2.723:b.id==='흥례문'?2.846:b.id==='강녕전'?2.591:b.id==='교태전'?2.573:b.name==='건청궁'?1.527:plain?clamp(dx*.245,1.14,2.23):b.name==='근정전'?4.493:b.name==='사정전'?2.687:b.name==='광화문'?4.65:b.name==='경회루'?3.92:rich?min(dx*.27,3.3):clamp(dx*.289,1.14,2.54))
 const plate=b.survey?.tablet
 // Allow for the height of the gat on the threshold. In a low
 // doorway fit the estimated panel between the lintel and the fascia.
 const adapt=!plate&&b.form!=='library'&&b.stories===1
 const nameWidth=adapt?min(proposed,Math.max(.77,(eave-b.platform-2.303)/(b.signboard?.291:.369))):proposed
 const high=plate?eave-(b.id==='중화전'?.16:b.id==='숭문당'?.204:b.form==='inset'?.309:buk&&b.id==='자경전'?.482:.555)-plate.frame[1]*.5:
        eave-(b.tier==='A'?.83:b.form==='inset'?.414:.619)-nameWidth*.177
 const dapo=b.bracket==='dapo'
 const standard=b.name==='건청궁'?3.103:b.id==='협길당'?crown+.295:min(crown+(dapo?(eave-crown)*.486:rich?.151:.057),high)
 const y=adapt?Math.max(standard,b.platform+2.0695+tabletHeight(b,nameWidth)*.5):standard
 const outset=plain?c+.112:dapo?b.tier==='A'?reaches(b)*1.498+.209:min(2.173,c*3.49+.113):b.bracket==='ikgong'&&plate?c*(b.form==='banquet'?2.45:2.129)+.117:rich?c*1.979+.138:c+.212
 const open=b.survey?.daechong??b.survey?.openBays
 const horizontal=buk&&b.id==='만세문'?-dx*.25:b.id==='협길당'?(xs[2]+xs[3])*.5:open&&open[1]?((xs[open[0]]+xs[open[0]+open[1]])*.5):0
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
   const seogeodang=b.id==='석어당'&&ivory
   const frame=seogeodang?0x552722:b.id==='부용정'?0x542a20:buk&&(b.id==='취규문'||b.id==='함광문')?0xf5ebd5:b.id==='청연루'||b.id==='협경당'?0xe4d4c3:0xffffff
   const wicket=buk&&(b.id==='취규문'||b.id==='함광문')
   const green=b.id==='숭문당'||b.id==='흥화문'||b.id==='숭정문'||b.id==='숭정전'||b.id==='자정문'||b.id==='자정전'||b.id==='태령전'
   const textile=seogeodang?Tex.Wood:b.id==='석어당'?Tex.TabletGreen:b.id==='부용정'?Tex.Wood:wicket?Tex.White:b.id==='장안당'?Tex.TabletThunder:b.id==='곤녕합'?Tex.TabletBud:b.form==='inset'||b.form==='loft'?Tex.TabletGreen:green?Tex.TabletGreen:b.id==='향원정'?Tex.TabletGilt:
      b.id==='근정전'||b.id==='광화문'||b.id==='중화전'||b.id==='중화문'?Tex.TabletJewel:Tex.TabletRed
   const point=(u:number,v:number,k:number):V3=>[x+u,y+v,z+k]
   g.pin(x,y,z-d*.3,w,h,d,ivory?0xa5694d:0x652f21,Tex.Wood)
   const rect=(a:number,k:number,f:number):V3[]=>[
      point(-a*.5,-k*.5,f),point(a*.5,-k*.5,f),point(a*.5,k*.5,f),point(-a*.5,k*.5,f)]
   const outer=rect(w,h,d*.224),inner=rect(iw,ih,d*.479)
   for(let j=0;j<4;j++){
      const k=(j+1)%4,height=j%2?(w-iw)*.5:(h-ih)*.5
      const n=wicket?1:Math.max(1,Math.round((j%2?ih:iw)/(height*(b.id==='곤녕합'?2.83:b.id==='흥화문'?2.226:1.741))))
      g.quad(outer[j],outer[k],inner[k],inner[j],frame,
          textile,n,1,.822,1)
   }
   // The outside corner bevel, narrow inner lip and four mitres are
   // separate from the letter field. The outline dimensions include tails.
   const z0=z+d*.479
   g.part(lod===2?tabletField.near:tabletField.far,x,y,z0,iw,ih,1,0xffffff,t.tex,t.u0,t.v0)
   if(lod===2&&h>.4){
      const lip=Math.min(.022,d*.136)
      const colour=green?0x628066:b.form==='inset'?0xab7a47:0x842f28
      for(const s of [-1,1]){
         g.pin(x,y+s*(ih+lip)/2,z0,iw+lip,lip,lip*1.41,colour)
         g.pin(x+s*(iw+lip)/2,y,z0,lip,ih,lip*1.44,colour)
         g.pin(x,y+s*(h-lip)*.5,z+d*.218,w,lip,lip,0xd48b42)
      }
   }
   if(ow>w)tabletTails(g,b.id,x,y,z,w,h,ow,oh,d,lod)
}
