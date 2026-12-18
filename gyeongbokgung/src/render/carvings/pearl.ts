import type {V3} from '../../plan'
import {Tex} from '../palette'
import {beads,squareTurn} from './stone-bands'
import {carving} from './chisel'

const {sin,cos,PI}=Math

// Deoksugung: two mirror-image stone feet. The collar is a single
// string of beads. The worn blocks have no projecting leaf carving.
// The broad face looks in across the deck (AKS 6739, 6740).
export const waist=carving('금천교 염주 동자석',(g,fine)=>{
 const row=fine?[
   [0,.252,.107],[.025,.277,.129],[.083,.277,.129],[.122,.263,.128],
   [.17,.204,.128],[.211,.144,.117],[.247,.119,.107],[.268,.116,.11],
   [.284,.126,.116],[.301,.116,.11],[.318,.114,.109],[.345,.132,.113],
   [.384,.162,.126],[.413,.206,.13],[.426,.232,.135],[.484,.262,.137],
   [.527,.274,.135],[.568,.249,.116]
 ]:[[0,.267,.13],[.104,.267,.13],[.271,.117,.108],[.33,.125,.115],
    [.442,.246,.13],[.569,.263,.119]]
 const edge=(j:number)=>{
    const [y,w,d]=row[j],r=fine?.031:.024
    return [[w-r,y,d],[w,y,d-r],[w,y,r-d],[w-r,y,-d],[r-w,y,-d],[-w,y,r-d],[-w,y,d-r],[r-w,y,d]] as V3[]
 }
 for(let j=1;j<row.length;j++){
    const a=edge(j-1),b=edge(j)
    for(let i=0;i<8;i++)g.quad(a[i],a[(i+1)%8],b[(i+1)%8],b[i],0xffffff,Tex.Granite,.473,.107,j===1?.781:.942)
 }
 const top=edge(row.length-1)
 for(let i=1;i<7;i++)g.tri(top[0],top[i],top[i+1],0xffffff,Tex.Granite)
 if(fine)beads(g,.284,.112,7,.0181)
 g.unitBlock()
},9.5)

// Tapered square stem between a flared base and two sloping caps.
// The tip is a faceted bud, with the second bead string at its foot.
export const jewelKnob=carving('금천교 보주 법수',(g,fine)=>{
   squareTurn(g,[[.225,0,.029],[.224,.085,.024],[.193,.224],[.177,.244],[.168,.25],
      [.167,.793],[.213,.799,.03],[.22,.821,.03],[.119,.961,.021],
      [.118,.994,.019],[.125,1.017,.021],[.211,1.128,.031],[.21,1.146,.029],
      [.143,1.176,.044]],.018)
   if(fine)beads(g,.243,.169,9,.02)
   const n=fine?20:8
   g.lathe(0,1.167,0,[[.131,0],[.144,.019],[.15,.078],[.144,.114],
      [.124,.155],[.093,.195],[.033,.253],[.003,.271]],n,0xffffff,Tex.Granite)
   if(fine){
      for(let i=0;i<28;i++){
         const a=PI/14*i
         g.lathe(.141*cos(a),1.218,.141*sin(a),[[.007,-.019],[.021,-.009],[.022,.009],[.009,.019]],6,0xf6f3ef,Tex.Granite)
      }
      beads(g,.992,.119,7,.017)
   }
   g.unitBlock()
},13)
