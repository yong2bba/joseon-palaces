import {tau,type V3} from '../plan'
import type {Brush} from './brush'
import {Tex} from './paint'

// First roll tile and its embossed, projecting sumaksae. X is along the
// eave, y upwards, z outward. Scale x and y by the spacing of the rolls.
export function antefix(g:Brush){
 const n=10,r=.319,tip=.139,base=-.09
 const centre=g.vertex([0,base,tip],[0,0,1],0xffffff,Tex.Wadang,.5,.5)
 for(let i=0;i<=n;i++){
   const a=tau*i/n,c=Math.cos(a),s=Math.sin(a)
   const u=c*.497+.5,v=s*.497+.5
   const index=g.vertex([c*r,base+s*r,tip],[0,0,1],0xffffff,Tex.Wadang,u,v)
   if(i)g.face(centre,index-1,index)
 }
 for(let i=0;i<=n/2;i++){
   const a=tau*i/n,c=Math.cos(a),s=Math.sin(a)
   const normal:V3=[c,s,0]
   const k=g.vertex([r*c,base+s*r,tip],normal,0x65696c,Tex.White,0,0)
   g.vertex([r*.783*c,base-.042+s*r*.597,-1],normal,0x515962,Tex.White,0,0)
   if(i)g.face(k-2,k-1,k+1,k)
 }
 // The triangular end of the concave tile below each pair of rolls
 // meets its neighbour under the edge of the next round tile.
 const p:V3=[.5,-.41,.081],q:V3=[.5,-.629,.06]
 g.quad([0,-.16,.074],p,q,[0,-.39,.064],0x787772,Tex.Granite,.165,.16)
 g.quad([1,-.16,.074],[1,-.39,.064],q,p,0x807e77,Tex.Granite,.165,.16)
 g.quad([0,-.16,.074],[0,0,-.2],[1,0,-.2],[1,-.16,.074],0x5e5d55)
}

export type RoofOrnament='pilgrim'|'crouching'|'prancing'|'dragon'
const light=0xffffff,gray=0xdadcd8
// Hand-blended rings along a profile in the y,z plane, with tapering
// section. These little, dark silhouettes are seen mostly against the sky.
function bend(g:Brush,x:number,section:number[][],n:number,c=light){
  let first=g.count
  for(let j=0;j<section.length;j++){
    const [z,y,r,w=r]=section[j]
    const a=section[Math.max(0,j-1)],b=section[Math.min(section.length-1,j+1)]
    const angle=Math.atan2(b[1]-a[1],b[0]-a[0])
    for(let i=0;i<n;i++){
       const u=i*tau/n,k=Math.sin(u)
       const nx=Math.cos(u),ny=Math.cos(angle)*k,nz=-Math.sin(angle)*k
       g.vertex([x+w*nx,y+r*ny,z+r*nz],[nx,ny,nz],c,Tex.White,0,0)
       if(j){
         const h=first+i,m=first+(i+1)%n
         g.face(h-n,m-n,m,h)
       }
    }
    first+=n
  }
}
export function ornament(g:Brush,which:RoofOrnament){
 if(which==='dragon'){
    // Head rising out of the ridge, upper and lower jaws open.
    bend(g,0,[[-.26,-.23,.215],[-.235,.193,.353],[-.33,.423,.389],[-.145,.582,.294],
      [.192,.719,.226],[.519,.91,.139],[.65,1.07,.027]],8)
    bend(g,0,[[0,.412,.159],[.265,.411,.1],[.477,.5,.117],[.573,.628,.022]],6,gray)
    for(const t of [-1,1]){
       bend(g,.158*t,[[-.181,.699,.071],[-.283,.887,.062],[-.582,1.054,.026],[-.61,1.163,.006]],5,gray)
       g.lathe(.265*t,.714,-.06,[[.01,-.11],[.113,-.023],[.095,.07],[.016,.103]],6,light)
    }
    for(const z of [-.412,-.16])bend(g,0,[[z,.684,.037],[z-.04,1.02,.021],[z-.028,1.471,.009]],4)
    return
 }
 if(which==='pilgrim'){
   g.lathe(0,0,-.061,[[.176,-.125],[.295,.07],[.294,.191],[.198,.313],[.23,.51],[.129,.652]],7,light,Tex.White,1.15)
   g.lathe(0,0,.082,[[.127,.584],[.158,.644],[.204,.834],[.143,.903]],7,gray,Tex.White,1.21)
   g.lathe(0,0,.051,[[.139,.821],[.274,.86],[.154,.959],[.083,1.036],[.003,1.067]],7,light,Tex.White,1.3)
   for(const s of [-1,1]){
     bend(g,.156*s,[[-.053,.474,.099],[.104,.397,.094],[.283,.415,.057],[.387,.54,.029]],5)
     bend(g,.128*s,[[.042,.228,.143],[.203,.266,.109],[.33,.01,.054],[.427,.035,.023]],5,gray)
   }
   return
 }
 const low=which==='crouching'
 if(low){
   bend(g,0,[[-.203,-.103,.139],[-.266,.192,.232],[-.202,.389,.218],
      [.031,.64,.171],[.218,.686,.188],[.32,.656,.137],[.431,.554,.058],[.426,.501,.004]],6)
 }else{
   bend(g,0,[[-.488,.295,.046],[-.277,.56,.204],[.108,.532,.169],
      [.232,.68,.113],[.251,.809,.149],[.409,.794,.145],[.574,.692,.06],[.604,.657,.006]],6)
 }
 for(const t of [-1,1]){
   const x=t*.121
   bend(g,x,low?[[.028,.592,.084],[.135,.43,.065],[.158,.109,.066],[.258,.022,.023]]:
     [[.131,.551,.071],[.206,.39,.066],[.32,.25,.06],[.339,-.071,.042]],5,gray)
   bend(g,x,low?[[-.186,.21,.109],[-.022,.29,.104],[-.083,.061,.069],[-.002,-.053,.037]]:
     [[-.223,.563,.106],[-.213,.363,.109],[-.373,.271,.077],[-.35,-.096,.049]],5,gray)
   if(!low)bend(g,x,[[.23,.81,.061],[.147,1.039,.007]],4)
 }
}

// Wheel-thrown body, two raised cordons, narrow neck and an inverted
// bowl covering the mouth. Diameter and height are set per vessel.
export function onggi(g:Brush,detailed:boolean){
 const n=detailed?18:10
 const body=detailed?[
   [.31,0],[.322,.025],[.331,.082],[.383,.174],[.457,.344],[.487,.47],[.49,.535],
   [.501,.546],[.49,.556],[.484,.602],[.448,.666],[.452,.68],[.438,.683],
   [.371,.737],[.307,.764],[.304,.797],[.332,.81],[.33,.826],[0,.827]
 ]:[[.309,0],[.363,.147],[.489,.432],[.491,.562],[.431,.68],[.308,.759],[.324,.821],[0,.824]]
 g.lathe(0,0,0,body,n,0xfff9f1,Tex.Glaze)
 if(detailed){
   g.lathe(0,0,0,[[.345,.775],[.38,.779],[.38,.801],[.363,.813],[.347,.898],
     [.298,.957],[.215,.981],[.204,.996],[.169,.998],[.159,.978],[0,.971]],n,0xe3ded9,Tex.Glaze)
 }else g.lathe(0,0,0,[[.375,.779],[.363,.83],[.28,.964],[0,.984]],n,0xebe7e5,Tex.Glaze)
}
