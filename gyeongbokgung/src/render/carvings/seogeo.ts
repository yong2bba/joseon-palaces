import {Tex} from '../palette'
import {carving} from './chisel'
import {leaf} from './domestic'
import {chase} from './bronze'

// All three sash types use the same pegged stile and butt hinge.
// Through the low square spaces one sees the shaded inner lattice.
export const lattice=leaf('석어당 정자살',Tex.WarmScreen,0x764121,8,0,0,.271)
export const longLeaf=leaf('석어당 띠살',Tex.LiftingDoor,0x784729,11,5,0,.146)
export const blind=carving('석어당 미늘창',(g,fine)=>{
 const c=0x73432b
 g.box(0,.5,-.021,1,1,.044,0x3a2218,Tex.Wood)
 for(const k of [-1,1]){
    g.box(k*.459,.5,.031,.082,1,.094,c,Tex.Wood)
    g.box(0,.5+k*.472,.025,.861,.056,.082,c,Tex.Wood)
 }
 const n=fine?13:6
 for(let j=0;j<n;j++){
    const y=.054+.879*j/n,h=.85/n
    g.quad([-.424,y,.072],[.424,y,.072],[.424,y+h,.016],[-.424,y+h,.016],c,Tex.Wood,1,.074,.924,.528)
    if(fine)g.box(0,y,.062,.854,.008,.02,0x845032,Tex.Wood)
 }
},6)

// Narrow arm immediately below the purlin. Its underside returns to
// a pierced beak. The two pale lines follow the cut end of the scroll.
export const arm=carving('석어당 보아지',(g,fine)=>{
 const wood=0x80462a
 const edge=[[0,.07],[.028,.009],[.117,.057],[.126,.118],[.178,.143],[.182,.18],
    [.239,.189],[.245,.218],[.302,.244],[.326,.223],[.345,.29],[.339,.317],
    [.221,.344],[.104,.382],[-.095,.381],[-.109,.074]]
 for(let j=0;j<edge.length;j++){
    const [z,y]=edge[j],[v,h]=edge[(j+1)%edge.length]
    g.quad([-.074,y,z],[.074,y,z],[.074,h,v],[-.074,h,v],wood,Tex.Wood,.196,.104)
    for(const d of [-1,1]){
       const x=.074*d
       g.tri([x,.306,.111],[x,y,z],[x,h,v],wood,Tex.Wood,.32,.237)
       if(fine&&j<10)chase(g,t=>[x,y+(h-y)*t+.014,z+(v-z)*t-.009],.006,1,0xa66d49,5,0,Tex.Wood)
    }
 }
 g.box(0,.404,.262,.186,.129,.171,0x713f2a,Tex.Post)
 g.box(0,.49,.269,.24,.063,.243,wood,Tex.Wood)
},8)

