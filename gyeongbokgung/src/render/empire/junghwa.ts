import {span,type Building} from '../../plan'
import {facade,type Ramp} from '../../sections'
import {platform,frame,type Frame} from '../timber'
import type {Brush} from '../brush'
import {gateBeast,tallBeast,shortBeast} from '../carvings/imperial-beast'
import {court} from '../courts'
import {stair} from '../masonry'
import {paint as p,Tex,tint} from '../palette'
import {roof,overhang,type Level} from '../roofs'
import {treads} from '../treads'
import {goldDoor,goldWindow,goldLight} from '../carvings/changho'
import {vessels} from '../carvings/imperial-bronze'
import {tileGuard} from '../carvings/junghwa-guard'
import {doorRing} from '../carvings/hardware'
import {imperialFrame,imperialColumn} from './daehanmun'
import {lowerCheek,roundCheek} from './stone-rails'

const {sin}=Math

// The gate has one pair and no outer scroll stones. The two palace
// flights have a pair of scaled beasts inside much longer cheeks.
export function imperialStair(g:Brush,s:Ramp,lod:Level){
 if(!s.stone||!lod)return stair(g,s,lod)
 const {posts,panel,near,bottom,h,inner,n,edge,top}=treads(g,s,lod)
 const gate=panel?.[0]==='jungGate',upper=panel?.[0]==='jungHigh'
 const sculpture=gate?gateBeast:upper?shortBeast:tallBeast
 for(const {x,w,l,from} of posts){
    if(s.stone.style==='roll'){
       const bed=top-.816
       g.pin(x,(bed+bottom)*.5,from+l/2,w-.005,bed-bottom+.015,l-.009,p.slab,Tex.Granite)
       roundCheek(g,{x,w,from,l},bed,near,false)
       continue
    }
    if(inner&&Math.abs(x)>inner[0]+w){
       if(upper)roundCheek(g,{x,w,from,l},bottom,near,true)
       else lowerCheek(g,{x,w,from,l},bottom,near)
       continue
    }
    const base=bottom+(gate?1:2)*h-.005
    g.part(near?sculpture.near:sculpture.far,x,base,from+l/2,
       w,gate?1.021:upper?.807:1.109,l,0xdbd1bd)
 }
 if(!near)return
 // Butt joints in the long stone treads. Alternate the head joints.
 for(let j=1;j<n;j++){
    const y=top-j*h,z=edge(j+1),d=z-edge(j)
    const half=panel?panel[1]*.5:0
    const line=s.w*.5-s.stone.border
    const m=gate?3:2
    for(const k of [-1,1])for(let i=0;i<m;i++){
       const a=(i:number)=>half+(line-half)*(i+(i===0||i===m?0:sin(4.536*i+2.208*j)*.194))/m
       const u=a(i),v=a(i+1),x=(u+v)*k/2
       const col=tint(p.stone,.972+.026*sin(2.34*i-3.163*j+k))
       g.pin(x,y-.039,z-d/2,v-u-.009,.09,d-.006,col,Tex.Granite,(v-u)*.516,d*.527)
       g.pin(x,y-h/2,z+.001,v-u-.012,h-.015,.024,col,Tex.Granite,(v-u)*.516,.138)
    }
 }
}

function soffit(g:Brush,b:Building,lod:Level){
 const xs=span(b.grid[0]),y=b.platform+b.columnHeight+.28
 for(const j of [0,2]){
    const u=xs[j]+.228,w=xs[j+1]-xs[j]-.456,v=1.282
    g.quad([u,y,v],[u+w,y,v],[u+w,y,-v],[u,y,-v],0xffffff,Tex.Coffer,4,3)
    for(const k of [-1,1]){
       g.pin(u+w*.5,y-.017,k*v,w+.047,.165,.133,0xffffff,Tex.BeamMiddle,2,1)
       g.pin(u+(k+1)*.5*w,y+.008,0,.147,.182,v*2+.121,0xffffff,Tex.HeadBeam,1,2)
    }
    if(lod<2)continue
    for(let n=1;n<8;n++)g.pin(u+w*n/8,y-.031,0,.051,.07,v*2,0x547264)
    for(let n=1;n<6;n++)g.pin(u+w/2,y-.035,v*(n/3-1),w,.06,.048,0x994739)
 }
}

// The older east view abm-8 shows boards. Only the western view
// jh-6-2 shows a projecting hood with three small dark openings.
function panel(g:Brush,b:Building,lod:Level,x:number,y:number,top:number,v:number){
 const s=Math.sign(x),field=0xd6b18d
 g.tri([x,y,v],[x,y,-v],[x,top,0],field,Tex.Wood,v/2,1.661)
 if(!lod)return
 g.pin(x,y-.08,0,.18,.26,2*v,0x985c48,Tex.Wood)
 const boards=lod===2?13:9
 for(let i=1-boards;i<boards;i++){
    const h=(top-y)*(1-Math.abs(i)/boards)
    g.pin(x+s*.023,y+h/2,v*i/boards,.05,h,.024,0x997864,Tex.Wood)
 }
 if(s>0)return
 const [z,a,w,h]=b.survey!.vent!,t=x-.101
 g.pin(t,a+h*.5,z,.196,h,w,0xe1c29c,Tex.Wood)
 g.pin(t-.058,a,z,.365,.058,w+.142,0x795244,Tex.Wood)
 g.pin(t-.057,a+h,z,.361,.085,w+.191,0xa47b5d,Tex.Wood)
 for(const k of [-1,1])g.pin(t-.004,a+h/2,z+k*w*.5,.233,h,.046,0xbe9271,Tex.Wood)
 for(const k of [-1,0,1])g.pin(t-.105,a+.098,z+k*w*.235,.026,.153,w*.085,0x362b24)
}

export function* junghwamun(g:Brush,b:Building,lod:Level){
 const s=b.survey!
 court(g,b,lod,imperialStair)
 // The red door leaves turn inwards over a field of small square flags.
 g.floor(0,b.platform+.007,0,14.26,8.148,0x969182,Tex.Paving,11.5,4.5)
 yield
 imperialFrame(g,b,lod)
 if(lod)soffit(g,b,lod)
 yield
 roof(g,b,{w:b.width,d:b.depth,e:s.overhang!,y:s.eave!,top:s.ridgeSection![0]-.455,
    inset:s.inset,gablePanel:panel},lod)
}

// Court elevation of the galleries. A wide clipped-corner light is
// shown above every brick panel on plate 66 of the restoration plan.
const screens:NonNullable<Frame['face']>=(g,b,f,xs,j,lod)=>{
 const inner=b.orientation===0?2:0
 if(j===inner)return
 const start=f.base,h=f.crown-start
 const w=xs.at(-1)!-xs[0]
 if(j%2){
   if(b.survey?.openEnds?.[j===1?1:0])return
   g.pin(0,start+h*.5,0,w,h,.119,0xb55441,Tex.Wood,w*.462,h*.513)
   if(lod){
      g.pin(0,start+.398,0,w,.796,.168,0x528572,Tex.Wood,w*.452,.41)
      for(const y of [.071,.732,h-.117])g.pin(0,start+y,0,w,.152,.209,p.red2,Tex.Wood)
   }
   return
 }
 const t=start+h*.514,H=f.crown-t,a=.358*H,brow=t+H*.461
 g.pin(0,(t+start)*.5,0,w,t-start,.237,0x968e80,Tex.Brick,w/1.427,(t-start)/.714)
 g.pin(0,t+H*.5,0,w,H,.151,0xce9174,Tex.Plaster,w/1.716,H/1.216)
 g.pin(0,t,0,w,.142,.297,p.red2,Tex.Wood,w*.422)
 if(lod)g.pin(0,start+.083,0,w,.166,.334,p.slab,Tex.Granite,w*.487)
 for(let i=1;i<xs.length;i++){
    const l=xs[i-1],r=xs[i],u=.5*(l+r),x=(r-l)*.279
    const cut=.191
    const edges=[[x,a-cut],[x-cut,a],[cut-x,a],[-x,a-cut],[-x,cut-a],[cut-x,-a],[x-cut,-a],[x,cut-a]]
    for(const k of [-1,1]){
       const z=k*.078
       for(let m=0;m<edges.length;m++){
          const [x1,y1]=edges[m],[x2,y2]=edges[(m+1)%edges.length]
          g.tri([u,brow,z],[u+x1,brow+y1,z],[u+x2,brow+y2,z],0x281f1a)
          if(lod)g.beam([u+x1,brow+y1,z],[u+x2,brow+y2,z],.062,.084,0x853c31)
       }
       if(lod===2){
          for(let m=-9;m<=9;m++){
             const h=a-Math.max(0,Math.abs(m/10)*x+cut-x)
             g.pin(u+x*m/10,brow,k*.097,.027,2*h,.034,0x6c3931,Tex.Wood)
          }
          g.pin(u,brow,k*.106,2*x,.033,.026,0x723a2e)
       }
    }
 }
}

export function* junghwaRange(g:Brush,b:Building,lod:Level){
 const {r:base,hi:crown,eave,lift}=facade(b)
 platform(g,b,lod)
 if(b.orientation===0)g.box(0,-.22,0,b.width+.45,.465,b.depth+.572,p.stone,Tex.Blocks,b.width/3.95,.384)
 frame(g,b,{x:span(b.grid[0]),z:span(b.grid[1]),base,crown,eave,mode:'gallery',face:screens},lod)
 yield
 roof(g,b,{w:b.width,d:b.depth,y:eave,top:b.height+lift,e:overhang(b)},lod)
}


// Nineteen-fifteen ledger no. 18. Four folding leaves on the axis,
// three on the smaller bays. The lower infill of the windows is a
// sequence of short balusters in front of a dark green panel.
const yellowSashes:NonNullable<Frame['face']>=(g,b,f,xs,side,lod)=>{
 const r=f.base,h=f.crown-r,n=xs.length-1
 const red=0x954034,deep=0x78291f,white=0xffffff
 for(let j=0;j<n;j++){
    const l=xs[j],a=xs[j+1],x=(l+a)/2,w=a-l
    const axis=side%2===0&&j===2
    const door=axis||!side&&!!j&&j<4||side===1&&j===2||side===3&&j===1
    const leaves=axis?4:3,width=w-(axis?.921:.965)
    const q=door?goldDoor:goldWindow
    const low=r+(door?.43:1.23)
    g.pin(x,r+h/2,-.241,w,h,.173,red,Tex.Wood,w*.428,h*.227)
    if(!lod){
       g.box(x,r+2.323,-.031,width,3.99,.106,0xe4a251,Tex.ThroneLattice,leaves*2,9)
       g.box(x,r+.897,.026,width,.649,.052,door?0x4c7660:0x90382e,Tex.Wood)
       continue
    }
    for(let i=0;i<leaves;i++){
       const u=x+width*((i+.5)/leaves-.5),z=-.014-(i%2)*.011
       g.part(lod===2?q.near:q.far,u,low,z,(width/leaves-.008)/1.11,1,1,white)
       g.part(lod===2?goldLight.near:goldLight.far,u,r+3.777,-.064,width/leaves/1.11,1,1,white)
    }
    for(const k of [-1,1]){
       const u=x+k*(width/2+.093)
       g.pin(u,r+1.958,0,.186,3.153,.187,red,Tex.Wood)
       if(lod===2)g.pin(u-k*.091,r+2.04,.084,.035,3.22,.051,deep,Tex.Wood)
    }
    for(const [u,k] of [[.241,.373],[3.611,.3],[4.581,.219]]){
       g.pin(x,r+u,0,w-.293,k,.246,red,Tex.Wood)
       if(lod===2)g.pin(x,r+u+k*.5,.104,w-.288,.031,.054,deep,Tex.Wood)
    }
    if(door){
       const u=axis?x:x+Math.sign(x||.01)*width/6
       g.pin(u,r+1.804,.041,.19,.216,.039,0x33302c,Tex.Iron)
       doorRing(g,u,r+1.769,.059,.563,0,lod===2)
       g.pin(x,r+.075,.237,width,.16,.347,p.slab,Tex.Granite,width*.428,.172)
    }else{
       g.pin(x,r+.656,-.038,width,.349,.106,0x649974,Tex.Wood)
       g.pin(x,r+1.034,0,width,.381,.203,red,Tex.Wood)
       for(let i=0;i<8;i++)g.pin(x+width*((i+.5)/8-.5),r+.65,.052,.073,.462,.091,deep,Tex.Wood)
    }
 }
}

// Lower ends of the eighteen outer columns on plate 38, north first.
const feet=[[590,574,564,578,588],[546,548,528,550,607]]
const rows=[[590,557,526,537,546,546],[588,590,591,603,546,607]]
export function* junghwajeon(g:Brush,b:Building,lod:Level){
 const s=b.survey!,base=b.platform
 court(g,b,lod,imperialStair)
 vessels(g,b,lod)
 yield
 const x=span(b.grid[0]),z=span(b.grid[1])
 frame(g,b,{x,z,base,crown:base+b.columnHeight,eave:s.eave!,mode:'hall',
    sign:true,face:yellowSashes,customPosts:true},lod)
 g.origin(b)
 for(let i=0;i<2;i++){
    for(const [j,u] of x.entries())imperialColumn(g,b,u,z[i*4],lod,rows[i][j]*.001)
    for(let j=1;j<4;j++)imperialColumn(g,b,x[i*5],z[j],lod,feet[i][j]*.001)
 }
 yield
 roof(g,b,{w:b.width,d:b.depth,e:s.overhang!,y:s.eave!,top:s.ridgeSection![0]-.544,
    inset:s.inset,gable:.318,spring:.439,guard:tileGuard},lod)
}
