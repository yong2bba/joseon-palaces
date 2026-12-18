import type {Brush} from './brush'
import {facade,railingSpans,stepsById} from '../sections'
import {rad,tau,type Building,type V3} from '../plan'
import {lowVent,bottle} from './carvings/lotus'
import {bud,cloudWing} from './carvings/wings'
import {court} from './courts'
import {stair} from './masonry'
import {paint as p,Tex} from './palette'
import {roof,type Level} from './roofs'
import {sign} from './timber'

const {sin,cos,round}=Math
const white=0xffffff,maroon=0x813c2f
const turn=(g:Brush,b:Building,j:number,n=4)=>g.set(b.center[0],0,b.center[1],b.orientation*rad+j*tau/n)

// The scroll has a continuous lower panel with pierced splats under
// each rail. The opening in the deck and that in the walk mesh agree.
function parapet(g:Brush,x:number,z:number,w:number,y:number,lod:Level,top=true){
 const n=top?round(w/.439):4,d=w/n
 for(let i=0;i<n;i++){
    const a=x+(i+.5-n/2)*d
    if(lod)g.part(lod===2?lowVent.near:lowVent.far,a,y+.173,z,d/.71,.825,.813,white)
    else g.pin(a,y+.174,z,d,.219,.048,p.green,Tex.Wood)
    if(i)g.pin(a-d/2,y+.174,z,.053,.231,.076,maroon,Tex.Wood)
 }
 for(const k of [-1,1])g.pin(x+k*w*.5,y+(top?.261:.163),z,.065,top?.529:.326,.078,maroon,Tex.Wood)
 for(const h of [.038,.313])g.pin(x,y+h,z,w+.038,.069,.088,maroon,Tex.Wood,w,.098)
 if(!top)return
 g.beam([x-w/2-.041,y+.494,z],[x+w/2+.041,y+.494,z],.065,.065,maroon,'wood',Tex.Wood)
 if(lod)for(let i=0;i<=n;i+=2){
    const a=x+(i-n/2)*d
    g.pin(a,y+.396,z,.053,.166,.055,maroon,Tex.Wood)
    g.pin(a,y+.431,z,.099,.037,.067,p.red,Tex.Wood)
    g.part('wood',a,y+.446,z,.067,.014,.067,0xb89957)
 }
}

function boarding(g:Brush,b:Building,lod:Level){
 const {bw,bd}=facade(b),y=b.platform
 g.box(0,y-.081,0,bw,.162,bd,maroon,Tex.Wood,1.171,.131)
 g.floor(0,y+.002,0,bw,bd,0xe6cab3,Tex.Maru,1.737,1.826)
 if(lod){
    for(let j=-2;j<=2;j++)g.pin(j*b.width/6,y-.126,0,.113,.204,bd+.018,p.darkwood,Tex.Wood,.112,1.36)
    for(const q of stepsById.get(b.id)!)stair(g,q,lod)
 }
 for(let j=0;j<4;j++){
    turn(g,b,j)
    for(const {u,span:w,z} of railingSpans(b,j))parapet(g,u,z,w,y,lod)
    g.pin(0,y-.102,bd*.5-.043,bw+.011,.191,.111,maroon,Tex.Wood,1.44,.122)
 }
 g.origin(b)
}

// Cheonguijeong. Square deck, eight-sided beam ring and round straw
// roof. The four diagonal bearers extend to the outside of the ring.
export function cheongui(g:Brush,b:Building,lod:Level){
 const y=b.platform,r=b.width/2,h=y+b.columnHeight
 boarding(g,b,lod)
 for(const x of [-r,r])for(const z of [-r,r]){
    g.pin(x,.291,z,.318,.26,.318,p.granite,Tex.Granite)
    g.part('pillar',x,(.411+h)*.5,z,.191,h-.411,.191,maroon,Tex.Post)
    if(lod){
       g.part('wood',x,h-.121,z,.193,.215,.193,white,Tex.Meoricho)
       g.part('oct',x,h+.018,z,.293,.169,.293,p.green,Tex.Wood)
       g.part('oct',x,h+.088,z,.328,.051,.328,p.verdigris,Tex.Wood)
    }
 }
 for(let j=0;j<8;j++){
    turn(g,b,j,8)
    if(!(j%2)){
       g.pin(0,h-.036,r,b.width+.291,.146,.138,white,Tex.HeadBeam,1,.966)
       if(lod)for(const k of [-1,1]){
          const x=k*r
          g.part(lod===2?cloudWing.near:cloudWing.far,x,h+.066,r,.456,.318,.566,white)
          g.pin(x,h+.165,r+.236,.102,.067,.431,p.green,Tex.Wood)
          g.pin(x,h+.182,r+.451,.102,.066,.014,white,Tex.SquareEnd)
       }
       if(j===4){
          sign(g,b,h-.047,r+.082,.843,lod)
          if(lod)for(const k of [-1,1])g.beam([k*.387,h+.046,r+.064],[k*.626,h-.087,r+.064],.043,.087,p.green,'cube',Tex.Meoricho)
       }
    }else g.pin(0,h+.111,1.741,.126,.114,.378,white,Tex.Beam)
    g.pin(0,h+.172,1.806,1.655,.113,.147,white,Tex.HeadBeam,.995,.997)
    if(!lod)continue
    g.beam([-.811,h+.242,1.806],[.811,h+.242,1.806],.108,.108,p.green,'wood',Tex.Wood)
    for(const k of [-1,1]){
       g.pin(k*.731,h+.135,1.814,.117,.184,.213,p.green,Tex.Beam)
       g.pin(k*.746,h+.135,1.926,.088,.113,.017,white,Tex.SquareEnd)
    }
 }
 g.origin(b)
 g.lathe(0,h+.398,0,[[.047,0],[.104,.067],[.216,.074],[.339,.111],[.257,.149]],lod?24:8,p.deep,Tex.Beam)
 if(lod){
    g.lathe(0,h+.419,0,[[.053,.001],[.071,.012],[.061,.028]],16,p.gold)
    g.part('wood',0,h+.393,0,.167,.026,.166,white,Tex.Lotus)
 }
}


// Facing south in both scrolls. The blind is divided into four leaves.
// Behind the balustrade it meets the stile and the projecting lintel.
function screen(g:Brush,b:Building,h:number,lod:Level){
 const y=b.platform,r=b.width/2,w=2*r-.169,z=r-.042
 for(let j=0;j<4;j++){
    turn(g,b,j)
    if(!j){
       parapet(g,0,r+.039,w,y,lod,false)
       for(let i=0;i<4;i++){
          const x=w*(i-1.5)*.25,ht=h-y-.438
          g.pin(x,y+.334+ht/2,z+.036,w*.25-.012,ht,.039,0xffe1a1,Tex.Reed,.57,1)
          if(lod)for(const k of [-1,1]){
             g.pin(x+w*.118*k,y+.333+ht/2,z+.068,.023,ht,.033,0x604325,Tex.Wood)
             g.pin(x+w*.061*k,y+.334+ht/2,z+.057,.007,ht,.006,0x987451)
          }
       }
       if(lod)for(const f of [.33,.743,.993])g.pin(0,y+f*(h-y-.11),z+.063,w,.025,.038,0x90673d,Tex.Wood)
       sign(g,b,h-.031,r+.126,.751,lod)
    }else{
       g.box(0,(h+y)/2,z,w,h-y,.133,0xf1d6bd,Tex.Plaster,1,1)
       const u=y+1.264
       g.pin(0,u,z+.074,1.014,.912,.045,0x514128,Tex.Wood)
       g.pin(0,u,z+.091,.924,.811,.023,p.paper,Tex.Hanji)
       if(lod){
          for(let i=-4;i<=4;i++)g.pin(i*.117,u,z+.113,.026,.853,.047,p.green,Tex.Wood)
          for(let i=-3;i<=3;i++)g.pin(0,u+i*.132,z+.114,.944,.024,.046,p.green,Tex.Wood)
          for(const k of [-1,1]){
             g.pin(k*.504,u,z+.132,.064,.988,.064,p.red2,Tex.Wood)
             g.pin(0,u+k*.451,z+.126,1.064,.067,.076,p.red2,Tex.Wood)
          }
       }
       g.pin(0,y+.089,z+.05,w,.177,.135,p.red,Tex.Wood)
    }
 }
 g.origin(b)
}
// 2012 Buyongjeong report pp.201–204. The taller kiosk has no capital
// above the post. Soyojeong has an eight-sided judu and no fly rafters.
function brackets(g:Brush,b:Building,h:number,lod:Level,closed:boolean){
 const r=b.width/2
 for(let j=0;j<4;j++){
    turn(g,b,j)
    const d=closed?.21:.17
    g.pin(0,h-.057,r,2*r+.313,.165,.13,white,Tex.HeadBeam,1.233,.989)
    g.pin(0,h+.124,r,2*r+.378,closed?.12:.115,closed?.07:.072,p.verdigris,Tex.Beam,1.454,1)
    g.beam([-r-.221,h+.208,r],[r+.221,h+.208,r],d,d,p.green,'wood',Tex.Wood)
    if(!lod)continue
    for(const k of [-1,1]){
       const x=r*k
       g.pin(x,h-.013,r+.152,.147,.123,.015,white,Tex.SquareEnd)
       if(closed){
          g.pin(x-.151*k,h+.003,r,.101,.071,.141,p.verdigris,Tex.Wood)
          g.pin(x,h+.019,r,.167,.116,.177,p.green,Tex.Wood)
       }else{
          g.part('oct',x,h+.037,r,.283,.137,.283,p.green,Tex.Wood)
          g.part('oct',x,h+.087,r,.302,.048,.302,p.verdigris,Tex.Wood)
          g.part(lod===2?cloudWing.near:cloudWing.far,x,h-.017,r,.517,.357,.514,white)
       }
       g.part(lod===2?bud.near:bud.far,k*.694,h+.037,r,.338,.124,.497,white)
    }
 }
 g.origin(b)
}

function tiled(g:Brush,b:Building,h:number,lod:Level,closed:boolean){
 const s=b.survey!,top=b.height-(closed?.714:.682),e=s.overhang!,y=s.eave!,w=b.width
 const r=w/2+e
 roof(g,b,{w,d:w,e,y,top,ridge:false,customRafters:true},lod)
 g.lathe(0,top,0,[[.274,-.044],[.294,.053],[.277,.118],[.174,.177]],lod?24:10,p.tile)
 if(lod)for(let j=0;j<12;j++){
    const a=j*tau/12,x=sin(a),z=cos(a)
    g.beam([x*.104,top+.115,z*.104],[x*.317,top+.082,z*.317],.087,.091,0x777e7b,'wood')
 }
 g.part(lod===2?bottle.near:bottle.far,0,top+.159,0,.873,closed?1.058:1,.873,0xe9ebe0)
 if(!lod)return
 for(let j=0;j<4;j++){
    turn(g,b,j)
    const edge=(u:number,run:number,delta:number):V3=>{
       const v=r-run+s.sweep!*u**4
       return [u*v,y+delta+s.up!*(.13*u*u+.87*u**4),v]
    }
    const n=closed?19:11
    for(let i=0;i<n;i++){
       const u=(i-n/2+.5)*2/(n+1),a=edge(u,closed?.4:.039,closed?-.316:-.241)
       const q:V3=[u*w*.489,h+(closed?.254:.318),w*.463]
       const diameter=closed?.095:.119
       g.beam(a,q,diameter,diameter,white,'wood',Tex.Rafter,.69,.964)
       if(lod===2)g.beam(a,[a[0]+.011*u,a[1],a[2]+.011],diameter,diameter,white,'wood',Tex.Lotus)
    }
    if(closed)for(let i=-10;i<=10;i++){
       const u=i/11,a=edge(u,.011,-.232),c=edge(u,.614,-.181)
       g.beam(a,c,.06,.09,white,'cube',Tex.Rafter,.71,.97)
       if(lod===2)g.pin(a[0]+.004*u,a[1],a[2]+.004,.061,.09,.011,white,Tex.SquareEnd,1,1,Math.atan(u))
    }
    const t=edge(1,.107,closed?-.302:-.226)
    g.beam(t,[w*.5,h+.283,w*.5],.143,.164,white,'cube',Tex.Meoricho)
    g.pin(t[0],t[1],t[2],.142,.152,.036,white,Tex.SquareEnd,1,1,tau/8)
 }
 g.origin(b)
}

export function taegeuk(g:Brush,b:Building,lod:Level){
 const h=1.073+b.columnHeight,r=1.24
 court(g,b,lod)
 g.pin(0,b.platform-.103,0,3.228,.206,3.228,p.red2,Tex.Wood)
 g.floor(0,b.platform+.002,0,3.228,3.228,0xeaccb4,Tex.Maru,1.941,1.942)
 for(const x of [-r,r])for(const z of [-r,r]){
    g.part('oct',x,.963,z,.33,.22,.33,p.granite,Tex.Granite)
    g.part('pillar',x,1.073+b.columnHeight/2,z,.21,b.columnHeight,.21,p.red,Tex.Post)
 }
 screen(g,b,h,lod)
 brackets(g,b,h,lod,true)
 tiled(g,b,h,lod,true)
 g.pin(0,h+.339,0,2.499,.21,2.499,p.green,Tex.Beam)
 if(lod)g.floor(0,h+.231,0,2.501,2.501,white,Tex.Coffer,5,5)
}

export function soyojeong(g:Brush,b:Building,lod:Level){
 const h=.554+b.columnHeight,r=b.width/2
 g.box(0,.112,0,3.034,.55,3.034,p.stone,Tex.Blocks,1.714,.64)
 g.pin(0,.321,0,3.058,.146,3.058,p.granite,Tex.Granite,1.548,1.593)
 boarding(g,b,lod)
 for(const x of [-r,r])for(const z of [-r,r]){
    g.part('wood',x,.474,z,.24,.16,.24,p.granite,Tex.Granite)
    g.part('pillar',x,.554+b.columnHeight/2,z,.18,b.columnHeight,.18,p.red,Tex.Post)
    if(lod)g.part('wood',x,h-.132,z,.176,.268,.176,white,Tex.Meoricho)
 }
 brackets(g,b,h,lod,false)
 tiled(g,b,h,lod,false)
 if(!lod)return
 // The underside follows the four planes up to a single flower.
 const a=.549,k=h+.907
 for(let j=0;j<4;j++){
    turn(g,b,j)
    g.quad([-r,h+.387,r],[r,h+.387,r],[a,k,a],[-a,k,a],0x866045,Tex.Wood,2.746,1.817)
    for(let i=-5;i<=5;i++){
       const u=i/5.5
       g.beam([u*r,h+.327,r],[u*a,k-.034,a],.079,.079,0x764a33,'wood',Tex.Wood)
    }
    g.beam([r,h+.311,r],[a,k-.051,a],.131,.153,white,'cube',Tex.Beam)
    g.pin(0,k-.121,a,1.408,.114,.124,white,Tex.HeadBeam)
    g.beam([-.661,k-.01,a],[.661,k-.01,a],.146,.148,p.green,'wood',Tex.Wood)
    g.part(lod===2?bud.near:bud.far,a,k-.148,a,.382,.198,.48,white)
 }
 g.origin(b)
 const y=k-.062
 g.floor(0,y,0,1.117,1.117,0x303c36,Tex.Wood)
 for(const [d,c] of [[.964,0xb9633c],[.913,0xf4ddb4],[.862,0x3e7560],[.804,0x68332a]]){
    const t=.019-.014*d
    g.floor(0,y-t,0,d,d,c,Tex.Wood)
 }
 // Single eight-lobed rosette (2012, photo on p.202). Recessed
 // centres, double outline and dots on the dark red field.
 for(let j=0;j<8;j++){
    const a=(j+.5)*tau/8,x=sin(a),z=cos(a)
    const layer=(w:number,d:number,b:number,l:number,c:number)=>{
       for(let i=0;i<16;i++){
          const t=(i:number):V3=>{
             const k=i*tau/16,r=b+d*cos(k),u=sin(k)*w*(1+.214*cos(k))
             return [r*x+u*z,y-l,r*z-u*x]
          }
          g.tri([x*b,y-l,z*b],t(i),t(i+1),c)
       }
    }
    layer(.106,.178,.194,.013,0xe3ad6b)
    layer(.091,.155,.196,.018,0xffede0)
    layer(.058,.114,.213,.022,0x548778)
    layer(.034,.06,.236,.026,0x253331)
    g.part('wood',.319*sin(j*tau/8),y-.022,.319*cos(j*tau/8),.036,.015,.036,0xfacea2)
 }
 g.part('wood',0,y-.034,0,.263,.026,.263,p.paper)
 g.part('wood',0,y-.049,0,.193,.017,.193,p.green)
 g.part('wood',0,y-.059,0,.125,.014,.125,p.rust)
 g.part('wood',0,y-.068,0,.063,.011,.063,p.gold)
}

