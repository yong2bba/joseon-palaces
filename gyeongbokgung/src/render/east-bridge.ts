import {slabs} from './bridge-deck'
import {at,rad,type Building} from '../plan'
import {bridge} from '../sections'
import {beamHead,bridgeHaetae,endLion,goblin,jewelPost,okcheonHaetae,openwork,terrapin} from './carvings/geumcheon'
import {downstream,upstream,jewel,shaft,panel,pedestal} from './carvings/okcheon'
import {squareTurn} from './carvings/stone-bands'
import type {Brush} from './brush'
import {paint as p,Tex,tint} from './palette'
import {railCup} from './carvings/moon-pond'
import {vaults} from './yeongje'
import type {Level} from './roofs'

const {PI,cos}=Math
const stone=0xd5ccbd,animal=0xcdbfae


function parapet(g:Brush,b:Building,lod:Level,side:number){
 const {length:d,width:w,surface}=bridge(b)
 const a=b.orientation*rad+side*PI/2
 const end=d/2-.208,n=b.survey!.panels!,step=2*end/n
 const point=at(b,side*(w*.5-.21),0)
 g.set(point[0],0,point[1],a)
 for(let i=0;i<=n;i++){
    const x=i*step-end,y=surface(x)+.012
    if(i<n){
       const l=x+.17,r=x+step-.17,t=surface(l),h=surface(r)
       if(!lod)g.stamp('cube',[(l+r)/2,(t+h)/2+.337,0],[step-.267,h-t,0],[0,.667,0],[0,0,.224],p.stone)
       else g.stamp(lod===2?openwork.near:openwork.far,[(l+r)/2,(t+h)/2,0],[r-l,h-t,0],[0,.684,0],[0,0,2],stone)
    }
    if(!i||i===n){
       const pos=at(b,side*(w*.5-.21),-x*side)
       g.set(pos[0],y,pos[1],a)
       squareTurn(g,[[.204,-.048,.054],[.204,.682,.055],[.185,.749,.054],
          [.192,.771,.068],[.204,.786,.075],[.216,.861,.078],[.18,.926,.076]],.05)
       if(lod)g.part(lod===2?endLion.near:endLion.far,0,.908,0,.266,.272,.365,animal,Tex.White,1,1,i?PI/2:-PI/2)
       g.set(point[0],0,point[1],a)
    }else{
       g.part(lod===2?jewelPost.near:jewelPost.far,x,y,0,1,1.01,1,stone)
       if(lod)g.part(lod===2?beamHead.near:beamHead.far,x,y-.401,.302,.359,.419,.675,animal)
    }
 }
}
function pier(g:Brush,b:Building,lod:Level,side:number){
 const [x,z]=at(b,side*b.width/2,0)
 g.set(x,0,z,b.orientation*rad+side*PI/2)
 // The south mask sits a little higher up the spandrel stone.
 const south=side===-1
 const lo=south?-.927:-1.066,hi=lo+.685
 const L=.237,R=.6075
 g.quad([-L,lo,-.068],[L,lo,-.068],[R,hi,-.068],[-R,hi,-.068],p.slab,Tex.Granite)
 const q=south?.819:.846
 g.pin(0,-1.968,.449,q,.684,south?1.347:1.328,p.granite,Tex.Blocks)
 g.pin(0,-1.631,.428,q+.032,.143,1.425,p.slab,Tex.Granite)
 if(!lod)return
 g.part(lod===2?goblin.near:goblin.far,0,lo,-.015,south?.735:.707,south?.531:.461,.162,stone)
 if(south)g.part(lod===2?bridgeHaetae.near:bridgeHaetae.far,.011,-1.564,.596,.683,.799,1.079,stone)
 else g.part(lod===2?terrapin.near:terrapin.far,-.008,-1.564,.662,.758,.496,1.105,stone)
}
export function* geumcheon(g:Brush,b:Building,lod:Level){
 const top=b.height-.282
 vaults(g,b.width,top,lod,1.572,-1.396,1.25,3.67,true)
 slabs(g,b,lod)
 yield
 for(const side of [-1,1]){
    parapet(g,b,lod,side)
    pier(g,b,lod,side)
 }
 g.origin(b)
}

// Dong-A, panel 2281. Three low posts on either flank. The open spaces
// and two sunk rectangles between them follow the surviving stone rail.
export function gardenArch(g:Brush,b:Building,lod:Level){
 const {width:w,depth:d,height:y}=b
 vaults(g,w,y-.102,lod,0,-1.142,.878,d/2-.058,true)
 const count=lod?12:5
 for(let i=0;i<count;i++){
    const z=((i+.5)/count-.5)*d
    g.pin(0,y-.079,z,w,.158,d/count-.006,tint(0xd1c6b5,.974+.044*cos(i*7.75)),Tex.Granite,1.64,.338)
 }
 const l=d/2-.176,k=l/2,r=.151,a=b.orientation*rad
 for(const s of [-1,1]){
    const [x,z]=at(b,s*(w/2-.178),0)
    g.set(x,y,z,a+s*PI/2)
    for(const t of [-1,1]){
       const u=k*t
       g.pin(u,.136,0,l-.251,.268,.21,p.granite,Tex.Granite)
       g.pin(u,.484,0,l-.251,.101,.221,stone,Tex.Granite)
       if(!lod)continue
       g.pin(u,.038,0,l-.198,.072,.234,p.slab,Tex.Granite)
       g.pin(u,.264,0,l-.247,.064,.233,p.slab,Tex.Granite)
       g.pin(u,.532,0,l-.248,.065,.234,p.slab,Tex.Granite)
       for(const h of [-1,1]){
          const m=u+h*(k*.5-r*.5)
          g.lathe(m,.563,0,[[.069,0],[.063,.037],[.032,.052],[.018,.071]],8,p.stone,Tex.Granite)
          for(const f of [-1,1]){
             // Offset the frame slightly on both faces to leave two
             // uninterrupted panels rather than windows through the sill.
             for(const i of [-1,1]){
                const span=(k-r-.146)*.5,v=.163
                g.pin(m,v+i*.067,.109*f,2*span+.021,.021,.015,p.stone,Tex.Granite)
                g.pin(m+i*span,v,.109*f,.022,.135,.015,p.stone,Tex.Granite)
             }
          }
       }
       for(let i=-1;i<=1;i++){
          if(!i){
             g.part(lod===2?railCup.near:railCup.far,u,.284,0,1,1,1,0xe3d9c9)
             continue
          }
          const m=u+i*(k-r-.103),h=.118
          g.pin(m,.369,0,2*h,.182,.187,p.slab,Tex.Granite)
          for(const dir of [-1,1]){
             const x=m+dir*h
             g.stamp('cube',[x,.373,0],[.087,0,0],[dir*.079,.165,0],[0,0,.186],p.slab,Tex.Granite)
          }
       }
    }
    for(const i of [-l,0,l]){
       const h=i?.593:.637
       g.pin(i,h*.5,0,.26,h,.262,p.granite,Tex.Granite,.271,.468)
       if(lod)for(const v of [-1,1])for(const t of [-1,1])
          g.pin(i+.11*t,h*.493,.115*v,.056,h,.054,p.slab,Tex.Granite,1,1,PI*.25)
       g.lathe(i,h-.059,0,[[.159,0],[.169,.032],[.151,.065],[.129,.078],
          [.131,.101],[.109,.137],[.079,.178],[.038,.199],[.007,.205]],lod===2?16:8,stone,Tex.Granite)
    }
 }
 g.origin(b)
}

// Okcheongyo tables 2 and 11. Stations run from the throne hall (W)
// towards Honghwamun (E), dimensions in mm. Each row gives the column
// footprint, shaft, capital, capital footprint and animal height.
const left=[
 [311,310,697,338,360,360,257],[318,302,687,327,343,342],[291,299,679,332,338,340],
 [314,300,692,333,350,340],[296,297,677,330,347,340],[320,306,715,354,383,370,247]
]
const right=[
 [318,324,723,299,360,360,234],[304,321,693,339,362,340],[316,311,695,319,367,340],
 [315,302,685,311,350,340],[320,318,680,288,350,340],[316,310,714,319,370,360,238]
]
function okcheonRail(g:Brush,b:Building,lod:Level,side:number){
 const south=side<0,n=b.survey!.panels!
 const lengths=south?[1899,1909,1916,1881,1887]:[1872,1881,1894,1911,1905]
 let z=-lengths.reduce((a,t)=>a+t,0)/2000
 const x=side*2.968
 const row=south?left:right
 const floor=(v:number)=>.485-(v<0?.163:.231)*(v/4.95)**2
 // Five long curb stones on one bank, four on the other.
 const ends=south?[-4.94,-3.462,-1.392,.791,3.184,4.941]:[-4.94,-2.781,.052,2.706,4.94]
 for(let i=1;i<ends.length;i++){
    const a=ends[i-1],b=ends[i],low=floor(a),high=floor(b)
    g.stamp('cube',[x,(low+high)/2-.21,(b+a)/2],[.407,0,0],[0,.417,0],[0,high-low,b-a-.009],p.slab,Tex.Granite,.318,.294)
 }
 const choice=lod===2?'near':'far'
 for(let i=0;i<=n;i++){
    const [w,d,h,cap,a,c,beast]=row[i].map(u=>u*.001)
    const y=floor(z)-.008
    g.part(shaft[choice],x,y,z,d,h,w,stone)
    g.part((beast?pedestal:jewel)[choice],x,y+h-.004,z,c,cap,a,stone)
    if(beast)g.part(okcheonHaetae[choice],x,y+h+cap-.008,z,.224,beast,.319,animal,Tex.White,1,1,i===0?PI:-side*PI/2)
    if(i<n){
       const t=z+lengths[i]*.001
       const l=z+w/2-.034,r=t-row[i+1][0]*.0005+.034
       if(!lod)g.stamp('cube',[x,(y+floor(t))*.5+.328,(r+l)/2],[.17,0,0],[0,.663,0],[0,floor(t)-floor(z),r-l],p.stone)
       else g.stamp(panel[choice],[x,(floor(t)+floor(z))/2-.014,(l+r)*.5],[0,floor(t)-floor(z),r-l],
         [0,.606,0],[-1.321,0,0],stone)
       z=t
    }
 }
}
export function* okcheon(g:Brush,b:Building,lod:Level){
 // The stream axis is slightly east of the midpoint of the deck. Each
 // arch has three voussoirs on either side of a single keystone.
 const axis=.377
 const [x,z]=at(b,0,axis)
 g.set(x,0,z,b.orientation*rad)
 vaults(g,b.width,.099,lod,1.302,-1.292,.941,3.239,true,{stones:7,overrun:.297,thickness:.356})
 for(const side of [-1,1]){
    const south=side<0
    const w=south?1.035:1.06,h=south?.722:.7
    const v=side*b.width/2
    g.pin(v+side*(south?.537:.426),-1.914,0,south?1.102:.973,south?.643:.756,.877,p.granite,Tex.Granite)
    g.pin(v-side*.13,-1.777,0,.291,.418,.804,p.slab,Tex.Granite)
    g.pin(v-side*.019,-1.381,0,.067,.39,.697,p.granite,Tex.Granite)
    g.pin(v-side*.057,-.294,0,.116,.223,1.103,p.slab,Tex.Granite)
    if(lod){
       const face=south?downstream:upstream
       g.part(lod===2?face.near:face.far,v-.026*side,-1.134,0,w,h,.139,stone,Tex.White,1,1,side*PI/2)
    }
 }
 yield
 g.origin(b)
 slabs(g,b,lod)
 for(const s of [-1,1])okcheonRail(g,b,lod,s)
}

