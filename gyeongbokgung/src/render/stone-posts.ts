import type {V3} from '../plan'
import type {Brush} from './brush'
import {Tex} from './paint'

// The Gwanghwamun stone posts use a chamfered square section, with
// a flared shoulder and a narrower neck below the lotus-bud cap.
// Make one unit-height post. The study dimensions are set on each instance.
export function stonePost(g:Brush){
 const sections=[
   [.001,.5,.42,.041],[.065,.5,.42,.041],[.105,.461,.377,.045],
   [.144,.398,.323,.057],[.178,.358,.295,.063],[.442,.358,.295,.063],
   [.477,.341,.28,.065],[.558,.339,.276,.074],[.575,.33,.266,.079],
   [.601,.36,.285,.073],[.622,.371,.308,.056],[.637,.337,.282,.053],
   [.742,.233,.224,.042],[.778,.243,.238,.044],[.802,.296,.269,.069],
   [.829,.298,.273,.069],[.844,.224,.219,.064]]
 let low:V3[]=[]
 for(const [y,u,v,k] of sections){
    const points:V3[]=[
      [-u+k,y,v],[u-k,y,v],[u,y,v-k],[u,y,-v+k],
      [u-k,y,-v],[-u+k,y,-v],[-u,y,-v+k],[-u,y,v-k]]
    if(low.length)for(let j=0;j<8;j++){
       const i=(j+1)&7
       g.quad(low[j],low[i],points[i],points[j],0xffffff,Tex.Granite,(j%2?.15:.45),1,.934,1)
    }
    low=points
 }
 for(let i=0;i<8;i++)g.tri([0,.844,0],low[i],low[(i+1)&7],0xffffff,Tex.Granite)
 g.lathe(0,0,0,[[.147,.839],[.192,.857],[.199,.884],[.176,.917],
      [.117,.946],[.045,.969],[0,1]],10,0xffffff,Tex.Granite)
}
export function woldaeSupport(g:Brush){
 // The base spreads along the rail. Above a short stem the stone
 // opens into a shallow saddle for the single octagonal horizontal.
 g.lathe(0,0,0,[[.45,.002],[.489,.096],[.412,.17],[.247,.277],
   [.208,.391],[.203,.505],[.251,.611],[.353,.669],[.387,.805],
   [.336,.923],[.284,.994],[0,.996]],8,0xffffff,Tex.Granite,.825)
}
