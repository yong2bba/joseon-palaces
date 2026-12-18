import {at,rad,span,type Building} from '../../plan'
import {columnD} from '../../sections'
import type {Brush} from '../brush'
import {frontage,platform,column,sign} from '../timber'
import {roof,type Level} from '../roofs'
import {paint as p,Tex} from '../palette'
import {gatePull,leafIron,doorRing} from '../carvings/hardware'
import {boards} from './privy'

const white=0xffffff,red=0x953831,green=0x639c78

// The middle doorway stands higher. The two lower ridge ends run
// under its tile verges, against the sides of the centre passage.
export function* taeryeongmun(g:Brush,b:Building,lod:Level){
 platform(g,b,lod)
 const xs=span(b.grid[0]),base=b.platform,c=columnD(b),d=b.depth/2
 const centre=base+b.columnHeight
 const side=centre-.956
 for(const x of xs){
    const top=Math.abs(x)<2?centre:side
    for(const z of [-d,d])column(g,x,z,base,top-base,c,false,lod)
    // The paint on the solid partitions is visible behind the leaves.
    g.box(x,(base+top)/2,0,c*.715,top-base,b.depth,0xb86556,Tex.Plaster)
    for(const y of [base+.139,base+1.523,top-.034,top+.332])g.box(x,y,0,c*.876,.136,b.depth+.181,p.red2,Tex.Wood)
 }
 for(let i=1;i<4;i++){
    const x=(xs[i-1]+xs[i])/2,w=xs[i]-xs[i-1]
    const major=i===2,top=major?centre:side
    const e=top+.432,a=(w-c)*.5-.072,y=top-.589
    for(const s of [-1,1]){
       const u=x+s*(w-c-.115)*.5
       g.box(u,(base+y)/2,-a*.484,.104,y-base,a,white,Tex.RedPlanks,.095,1)
       if(lod){
          leafIron(g,s,u-s*.053,base,-a*.484,a,y-base,-s*Math.PI/2,lod===2,major?5:4)
          for(let j=0;j<4;j++)g.pin(u+s*.054,base+.167+(y-base-.348)*j/3,-a*.484,.049,.109,a,p.red2,Tex.Wood)
       }
       g.box(x,(top+e)/2,s*d,w,e-top,.191,0x6b9476,Tex.Wood)
       g.box(x,top-.052,s*d,w+.156,.292,.316,white,Tex.HeadBeam)
       g.box(x,e-.095,s*d,w+.155,.183,.347,white,Tex.BeamMiddle)
       if(lod)for(const t of [-1,1]){
          const post=x+t*w/2
          g.pin(post,top+.123,s*(d+.114),.178,.189,.914,white,Tex.CloudArm)
          g.pin(post,top+.243,s*(d+.094),.279,.173,1.185,white,Tex.Meoricho)
       }
    }
    g.floor(x,top+.345,0,w,b.depth,p.green,Tex.Wood,w,.846)
    g.box(x,y+.063,0,w,.159,.302,red,Tex.Wood)
    g.box(x,top-.091,0,w,.172,.317,p.red2,Tex.Wood)
    if(lod){
       for(const s of [-1,1])g.pin(x,top-.34,s*.102,w,.051,.063,p.red2,Tex.Wood)
       const n=major?14:10
       for(let j=1;j<n;j++)g.pin(x+(w-c)*(j/n-.5),top-.317,0,.048,.476,.067,red,Tex.Wood)
    }
 }
 sign(g,b,centre-.062,d+.487,1.337,lod)
 yield
 const smaller={...b,form:'inset',rank:1} as Building
 for(const t of [-1,1]){
    const [x,z]=at(b,t*2.79,0)
    g.set(x,0,z,b.orientation*rad)
    roof(g,smaller,{w:2.48,d:b.depth,top:b.height-1.092,y:side+.432,e:1.181,
       up:.298,gablePanel:boards},lod)
 }
 g.origin(b)
 roof(g,smaller,{w:3.525,d:b.depth,top:b.height,y:centre+.432,e:1.412,up:.347,gablePanel:boards},lod)
}

// The room next to the gate has plank doors. Each of the other two
// has a pair of long green leaves over a raised brick sill.
function doors(g:Brush,x:number,base:number,h:number,lod:Level,plank:boolean){
 const w=1.189,m=base+h*.5
 g.box(x,m,0,w,h,.221,plank?white:0xa19378,plank?Tex.RedPlanks:Tex.Wood)
 const ink=plank?p.red2:green
 for(const s of [-1,1]){
    g.box(x+s*w/2,m,.043,.082,h+.083,.191,ink,Tex.Wood)
    g.box(x,m+s*h/2,.037,w,.082,.188,ink,Tex.Wood)
    if(!lod)continue
    g.pin(x+s*.022,m,.106,.044,h,.057,ink,Tex.Wood)
    if(plank){
       gatePull(g,x+s*.101,m+.035,.114,0,.524,.5,lod===2)
       for(const k of [-1,1]){
          g.pin(x+s*.523,m+k*.716,.124,.166,.127,.03,0x43332a,Tex.Iron)
          g.pin(x+s*.451,m+k*.716,.13,.256,.035,.019,0x43332a,Tex.Iron)
       }
    }else{
       doorRing(g,x+s*.066,m,.134,.411)
       for(let j=1;j<=6;j++)g.pin(x+s*(.036+.074*j),m,.113,.031,h,.038,green,Tex.Wood)
       for(const k of [-1,0,1])g.pin(x+s*.294,m+k*h*.397,.114,.557,.041,.048,green,Tex.Wood)
    }
 }
}

export function* chamber(g:Brush,b:Building,lod:Level){
 platform(g,b,lod)
 const base=b.platform,hi=base+b.columnHeight,eave=hi+.474
 for(let i=0;i<4;i++){
    frontage(g,b,b.width,b.depth,i)
    const xs=span(b.grid[i%2]),back=i===2,w=i%2?b.depth:b.width
    const h=b.columnHeight
    for(const [j,u] of xs.entries()){
       if(!j)continue
       const x=(xs[j-1]+u)*.5
       const plank=j===1
       const y=plank?base+.093:base+.366
       const wall=plank?0xb95f57:0xc97968
       g.box(u,base+h/2,0,.242,h,.237,p.red2,Tex.Wood)
       g.box(u,base+.081,0,.381,.166,.346,p.stone,Tex.Granite)
       g.box(x,base+h/2,0,u-xs[j-1],h,.178,wall,Tex.Plaster)
       g.box(x,base+.096,0,u-xs[j-1],.182,.239,p.red2,Tex.Wood)
       if(back&&!plank)g.box(x,base+.145,.031,u-xs[j-1]-.229,.29,.211,0x998378,Tex.Brick,2,.755)
       if(!back){
          g.box(x,base+.672,.085,u-xs[j-1],1.343,.179,white,Tex.GalleryStone,1.963,.892)
          g.box(x,base+1.346,.057,u-xs[j-1],.146,.29,p.red2,Tex.Wood)
          if(lod)g.box(x,base+1.889,.082,.647,.431,.099,white,Tex.Sash)
          continue
       }
       if(!plank)g.box(x,base+.303,.111,2.24,.109,.226,p.slab,Tex.Granite)
       g.pin(x,base+1.282,.061,2.48,.094,.132,p.red2,Tex.Wood)
       if(lod)for(const k of [-1,1]){
          for(const [l,r] of [[y,base+1.239],[base+1.32,hi-.102]]){
             const c=x+k*.879
             for(const s of [-1,1]){
                g.pin(c+s*.166,(l+r)/2,.097,.018,r-l-.176,.027,0xeebe92)
                g.pin(c,(l+r+s*(r-l-.176))/2,.097,.356,.019,.027,0xeebe92)
             }
          }
       }
       doors(g,x,y,hi-y-.052,lod,plank)
       g.box(x,base-.024,.252,1.296,.218,.452,p.slab,Tex.Granite)
    }
    g.box(0,hi,0,w+.092,.157,.242,white,Tex.HeadBeam)
    g.box(0,hi+.198,0,w,.283,.167,green,Tex.Wood)
    g.box(0,eave-.102,0,w+.11,.217,.251,white,Tex.BeamMiddle)
    if(lod)for(const x of xs)g.pin(x,hi+.228,.083,.172,.215,.694,white,Tex.CloudArm)
 }
 g.origin(b)
 yield
 roof(g,b,{w:b.width,d:b.depth,y:eave,top:b.height,e:1.244,up:.188,gablePanel:boards},lod)
}
