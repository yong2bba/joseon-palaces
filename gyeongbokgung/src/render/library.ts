import {studyField} from './carvings/tablet-cut'
import {cloudWing} from './carvings/wings'
import {narrowPot} from './carvings/finial-pot'
import {at,known,rad,span,tau,type Building,type V3} from '../plan'
import {libraryCourt,libraryCurbs,libraryStair,librarySlab} from '../sections'
import {Brush} from './brush'
import {paint as p,Tex} from './paint'
import {stairBeast} from './carvings/stair-beast'
import {ridgeDragon} from './carvings/ridge-dragon'
import {libraryBand} from './carvings/library-stones'
import {dapdo} from './carvings/dapdo'
import {backWindows,jadeSash,libraryBoards,libraryLintel,octagonStay,octagonRail,octagonLights} from './carvings/library-wood'
import {easternBird,westernBird} from './carvings/wood-bird'
import {stair,wh} from './masonry'
import {column,frontage,sign,supports} from './timber'
import {radialRoof,roof,type Level} from './roofs'

const {sin,cos}=Math
const pine=0x23796a,lacquer=0x843832
function terrace(g:Brush,lod:Level){
 const s=libraryStair,{x,z,y,w,d}=libraryCourt
 g.set(x,0,z)
 // Course joints measured as fractions of the visible 2.066 m face
 // (KHS 5798). Keep the bed behind the deepest part of each cut.
 const course=(a:number,b:number,t:number,col:number)=>{
    g.box(0,(a+b)/2,0,w+2*t,b-a,d+2*t,col,Tex.Granite,w/1.83,(b-a)/1.83,.91,1,1)
 }
 course(0,.273,.076,0xc3b399)
 course(.273,.671,0,p.stone)
 course(.671,.83,.077,p.slab)
 course(.83,1.0,0,p.slab)
 course(1.0,1.064,.025,p.granite)
 course(1.064,1.625,0,p.stone)
 course(1.625,1.68,.025,p.granite)
 course(1.68,1.88,0,p.slab)
 course(1.88,y-.005,.082,0xe2d6bc)
 g.floor(0,y,0,w+.164,d+.164,0xd5c5a6,Tex.Paving,w/3.16,d/3.53)
 if(!lod)stair(g,s,0)
 else{
    terraceFlowers(g,lod===2)
    flight(g,lod===2)
 }
}
function terraceFlowers(g:Brush,fine:boolean){
 const {x,w}=libraryCourt,{z,w:steps}=libraryStair
 const grid=fine?libraryBand.near:libraryBand.far
 // NRICH 955, 20 cm upright and 17 cm inverted. Continue round
 // the two exposed corners as far as the timber links (plate 015099).
 function run(length:number,d:number){
    for(const [base,h,a,b,offset,pitch] of [[1.68,.2,.013,.072,2/3,.188],[.83,.17,.072,.013,1/3,.158]]){
       const n=Math.round(length/(3*pitch)),span=length/n,l=Math.hypot(h,b-a)
       for(let i=0;i<n;i++){
          g.stamp(grid,[d*(i+.5)*span,base,a],[span,0,0],[0,h,b-a],[0,(a-b)/l,h/l],
             p.stone,Tex.White,0,offset)
       }
    }
    for(const k of [1.032,1.652])
       g.beam([-d*.023,k,.023],[d*length,k,.023],.057,.054,p.stone,'pillar',Tex.Granite,1,length/1.6)
    // Stagger the vertical joints of the long stones from course to course.
    for(const [base,h,front,first,pitch] of [[0,.273,.076,.479,1.83],[.273,.398,0,.986,2.434],
      [.671,.159,.077,.327,1.956],[1.064,.561,0,.849,2.021],[1.88,.181,.082,.168,1.894]]){
       for(let v=first;v<length;v+=pitch){
          g.pin(d*v,base+h/2,front,.009,h,.004,0x615540)
       }
    }
 }
 for(const side of [-1,1]){
    const link=known(side===1?'집옥재동복도':'팔우정동복도')
    g.set(x+side*w/2,0,z)
    run((w-steps)/2+.014,-side)
    for(const k of [1.032,1.652])g.ball(side*.023,k,.023,.057,.054,.057,p.stone,Tex.Granite)
    for(const [base,h,a,b] of [[1.68,.2,.013,.072],[.83,.17,.072,.013]]){
       g.quad([0,base,a],[side*a,base,0],[side*b,base+h,0],[0,base+h,b],p.stone,Tex.Granite,.058,.13)
    }
    g.set(x+side*w/2,0,z,side*Math.PI/2)
    run(z-link.center[1]-link.depth/2+.09,side)
 }
}
function flight(g:Brush,fine:boolean){
 const s=libraryStair,{x,z,top:y,w,length:l,n}=s
 const {h,start,end,width,thickness,crest}=librarySlab
 const ds=l/n,stone=Tex.Granite
 g.set(x,0,z)
 g.box(0,h,4*ds,w,2*h,8*ds,p.granite,stone,5.7,.521,.821)
 // Three parallel flights and two continuous bottom courses.
 for(let j=0;j<n;j++){
    const a=j*ds,b=a+ds,k=y-j*h
    const block=(lo:number,hi:number)=>{
       const span=hi-lo,tone=j%3===0?0xd0c6b5:p.stone
       // A small dressed arris catches the light. Retain the darker joint
       // where the tread meets the riser above it.
       const edge=.005,r=k-h
       g.quad([lo,r,b],[hi,r,b],[hi,k-edge,b],[lo,k-edge,b],tone,stone,span*.81,h*.81,.736,.994)
       g.quad([lo,k-edge,b],[hi,k-edge,b],[hi,k,b-edge],[lo,k,b-edge],tone,stone,span*.81,.006)
       g.quad([lo,k,b-edge],[hi,k,b-edge],[hi,k,a],[lo,k,a],tone,stone,span*.81,ds*.81,1,.88)
       for(const c of [lo,hi]){
          g.quad([c,0,a],[c,0,b],[c,k-edge,b],[c,k-edge,a],tone,stone,ds*.81,k*.81,.791,.952)
          g.quad([c,k-edge,a],[c,k-edge,b],[c,k,b-edge],[c,k,a],tone,stone,ds*.81,.004)
       }
       if(j)g.quad([lo,k+.008,a],[hi,k+.008,a],[hi,k,a+.01],[lo,k,a+.01],0x82755e,stone,span*.81,.009)
    }
    if(j>=n-2)block(-w/2,w/2)
    else{
       const u=j<6?1.75:1.766
       for(const d of [-1,1]){
          if(d<0)block(-4.313,-u)
          else block(u,4.313)
          if(j>=2&&j<4){
             if(d<0)block(-1.405,-width/2-.006)
             else block(width/2+.006,1.405)
          }
       }
       if(j<2||j>=4)block(-1.405,1.405)
    }
 }
 // NRICH 1081, a 557 × 720 mm panel over two rises. Its stepped
 // border is integral to the stone, separate from the vertical scrolls.
 const low=crest-2*h,u=width/2
 g.box(0,(low-.02)/2,(end-.014)*.5,width,low-.02,end-.014,p.slab,stone)
 dapdo(g,'jibokjae',u,start,crest,end,low,fine)
 g.part(fine?libraryBand.near:libraryBand.far,0,low-thickness,end,width,thickness,1,p.stone,Tex.White,0,0)
 for(const d of [-1,1]){
    // The dark seating joints separate the single carved stone from
    // both adjoining steps. Stop at the foot of its vertical face.
    for(const j of [2,3]){
       const a=ds*j,k=y-j*h
       g.box(d*(u+.003),k-.5*h-.002,a+ds*.5-.001,.006,h+.001,ds,0x61584c,stone,.006,h)
    }
    g.quad([d*u,low-thickness,end],[d*u,low-thickness,end-.015],
       [d*u,low,end-.015],[d*u,low,end],p.stone,stone,.024,.33)
 }
 g.floor(0,crest,(2*ds+start)/2,width,start-2*ds+.003,p.stone,stone)
 for(const pos of libraryCurbs){
    const d=Math.sign(pos)
    if(Math.abs(pos)>2){
       const v=ds*7,lo=4*h
       g.box(pos,3*h-.003,ds*3.5,.566,h*2+.014,v-.004,p.slab,stone,.653,.543,.843)
       g.box(pos,3*h-.003,ds*6,.575,h*2,ds*1.989,p.stone,stone,.67,.52,.889)
       const l=.273,r=v-2.243+1.399
       for(const k of [-1,1]){
          const u=pos+k*l
          g.tri([u,lo,0],[u,lo,r],[u,lo+.627,0],p.stone,stone)
       }
       g.quad([pos-l,lo,r],[pos+l,lo,r],[pos+l,lo+.627,.002],[pos-l,lo+.627,.002],p.stone,stone)
       stairBeast(g,'spotted',pos,lo,v-2.243/2,fine,[.548,1.458,2.243],0,0xd8cbb4)
       g.box(pos,h*2+.072,2.477,.656,.144,.645,p.stone,stone)
       stairBeast(g,'library',pos,h*2+.142,2.494,fine,[d*.703,.579,.593],0,0xc9bda8)
    }else{
       const t=6.835*ds
       // Each inner cheek has a straight bevelled spine. A separate
       // carved head ends the spine on the second broad tread.
       const rise=(v:number)=>y+.014-.667*v
       for(const k of [-1,1]){
          const a=pos+k*.173
          g.quad([a,.365,0],[a,.365,t],[a,rise(t),t],[a,rise(0),0],p.stone,stone,1.84,.873,.829)
          g.beam([pos+.145*k,rise(0),0],[pos+.145*k,rise(t),t],.053,.063,p.stone,'cube',stone)
          g.beam([pos+.099*k,rise(0),0],[pos+.099*k,rise(t),t],.023,.042,p.granite,'cube',stone)
       }
       g.beam([pos,rise(0)-.07,0],[pos,rise(t)-.07,t],.334,.139,p.slab,'cube',stone)
       g.box(pos,.533,t+.169,.352,.245,.443,p.granite,stone)
       stairBeast(g,'head',pos,2*h,2.416,fine,[.515,.574,.727],0,0xd0c3ae)
    }
 }
}
function glass(g:Brush,w:number,y:number,h:number,lod:Level,count:number,z=0,pane=false){
 g.quad([-w/2,y,z],[w/2,y,z],[w/2,y+h,z],[-w/2,y+h,z],pane?wh:0xeaf2ed,pane?Tex.Pane:Tex.JadeWindow,count,1,.949,.893)
 if(lod){
    for(let j=0;j<=count;j++)g.pin((j/count-.5)*w,y+h*.5,z+.034,pane?.053:.065,h+.046,.082,pane?0x41776c:0x1e615c)
    for(const k of pane?[0,1]:[0,.5,1])g.pin(0,y+k*h,z+.037,w,pane?.061:.043,.099,pane?0x467b6f:0x1a584e)
 }
}
function brickGables(g:Brush,b:Building,lod:Level){
 const w=b.width,d=b.depth,r=b.platform,e=b.survey!.eave!,end=b.height
 const a=d*.5+b.survey!.overhang!,rise=.427
 for(const side of [1,3]){
   frontage(g,b,w,d,side)
   const base=1.411,t=3.842
   g.box(0,(t+base)*.5,.19,d+.541,t-base,.584,p.stone,Tex.Granite,d/2,1,.79,1,3)
   g.box(0,t+.161,.192,d+.534,.33,.604,0x816b53,Tex.Brick,d/1.55,.41)
   g.box(0,(e+t+.338)*.5,.184,d+.529,e-t-.322,.57,0xffe6b5,Tex.BrickRed,d/1.388,(e-t-.322)*1.373,.946,.879,3)
   const n=lod===2?14:6
   const profile=(f:number)=>{
      const q=1-Math.abs(f)
      return e+(end-e)*q*(rise+(1-rise)*q)+.135*(1-.79*q)-.042
   }
   const baseY=e-.022,z=.459
   for(let i=-n;i<n;i++){
      const x=a*i/n,y=a*(i+1)/n,h=profile(i/n),u=profile((i+1)/n)
      const lower=[x,baseY,z] as V3
      const k=g.count
      const point=(v:V3)=>g.vertex(v,[0,0,1],0xffe3b7,Tex.BrickRed,v[0]/1.388,(v[1]-e)*1.32,.94)
      point(lower);point([y,baseY,z]);point([y,u,z]);point([x,h,z])
      g.face(k,k+1,k+2,k+3)
      g.quad([x,h,z-.72],[x,h,z+.086],[y,u,z+.086],[y,u,z-.72],p.umber)
      if(lod)g.beam([x,h-.068,z+.016],[y,u-.068,z+.016],.127,.159,0x834d36)
   }
   for(const k of [-1,1]){
     g.pin(k*(d*.5+.102),r-.128,.193,.626,.269,.656,p.slab,Tex.Granite)
     g.ball(k*.724,e+.696,.47,.431,.476,.042,0xbc6b44)
     g.ball(k*.724,e+.696,.488,.323,.361,.043,0x422921)
     if(lod)for(let j=0;j<5;j++)g.pin(k*(d*.5+.389+j*.165),e-.523+j*.094,.16,.303,.101,.598,0xc99067)
   }
 }
 g.origin(b)
}

function front(g:Brush,b:Building,lod:Level){
 const xs=span(b.grid[0]),r=b.platform,crown=r+b.columnHeight,e=b.survey!.eave!,d=b.depth,w=b.width
 const plinth=r+.071
 frontage(g,b,w,d,0)
 const depth=-b.grid[1][0]
 for(let j=0;j<5;j++){
   const room=j===0||j===4,z=room?-.121:depth
   const a=xs[j],c=xs[j+1],m=(a+c)*.5,h=c-a
   const y=r+2.061,lo=r+2.204,top=crown-.317
   g.quad([a,lo,z],[c,lo,z],[c,top,z],[a,top,z],wh,Tex.GoldLattice,2,1,1,.951)
   if(lod){
     g.pin(m,(lo+top)*.5,z+.026,.092,top-lo,.085,0x265d50)
     g.pin(m,lo,z+.047,h,.057,.112,0x24584e)
     libraryLintel(g,lod,m,h-.362,top+.109,z+.053)
     g.pin(m,top+.119,z-.025,h,.233,.082,p.umber,Tex.Wood)
   }
   if(room){
     const [x0,z0]=at(b,m,d/2)
     g.set(x0,0,z0)
     g.box(0,r+1.035,-.279,h,2.081,.253,lacquer,Tex.Wood)
     jadeSash(g,lod,0,-.107,r+.318,1.64,h-.462,4,.278)
     if(lod)libraryBoards(g,lod,h-.461,r+.193)
     frontage(g,b,w,d,0)
   }else{
     g.box(m,r+.049,depth*.5,h,.118,-depth+.42,0xba8c5c,Tex.Wood,h*2,1)
     g.box(m,r+1.12,depth-.056,h,2.12,.083,0x59362a,Tex.Wood)
     jadeSash(g,lod,m,depth+.055,r+.101,y-r-.154,h-.183,4,.484,true)
     g.pin(m,y+.051,depth+.028,h,.152,.177,p.umber)
     if(lod)g.pin(m,crown+.044,depth*.5,h,.166,-depth,0x854530,Tex.Wood)
     if(j===1||j===3){
        // Plate 035454 looks west along the open front porch. A pair
        // of crossed lattices sits below the carved boarding at each end.
        const west=j===1,x=west?a:c,dir=west?1:-1
        const [u,v]=at(b,x,d/2+depth*.5)
        g.set(u,0,v,b.orientation*rad+dir*Math.PI*.5)
        const span=-depth
        g.pin(0,r+1.588,-.041,span,3.176,.106,p.umber,Tex.Wood)
        jadeSash(g,lod,0,.073,r+.111,1.524,span-.178,2,.176)
        g.pin(0,r+1.734,.036,span,.171,.15,lacquer,Tex.Wood)
        for(let i=0;i<7;i++)g.pin((i-3)*span/7,r+2.487,.011,span/7-.004,1.326,.09,0x7bafa0,Tex.Wood,.362,1.281)
        const bird=west?westernBird:easternBird
        g.part(lod===2?bird.near:bird.far,.012,r+2.406,.089,dir*1.063,1.039,.462,0xffffff)
        frontage(g,b,w,d,0)
     }
   }
   g.pin(m,r+2.112,z+.09,h,.213,.259,lacquer,Tex.Wood)
   if(lod)g.pin(m,crown-.028,.043,h,.082,.239,pine)
 }
 for(const [j,x] of xs.entries()){
   column(g,x,0,r,crown-r,.389,false,lod,false,false)
   if(lod){
     g.part('oct',x,plinth+.119,0,.521,.223,.52,p.slab,Tex.Granite)
     g.ball(x,plinth+.243,0,.527,.364,.529,p.stone)
     // Each of the six front posts carries a line of the paired inscriptions.
     const top=crown-.221,bottom=top-1.791,u=.108,face=j===0||j===xs.length-1?.481:.268
     g.pin(x,(top+bottom)*.5,face-.043,.244,top-bottom+.027,.074,p.umber)
     g.part(lod===2?studyField.near:studyField.far,x,(top+bottom)*.5,face,2*u,top-bottom,1,
         wh,j<3?Tex.ScrollLeft:Tex.ScrollRight,(j%3)/3+.003,0)
   }
 }
 supports(g,b,xs,w,crown,e,.398,lod,false,false)
 sign(g,b,e-1.388,.882,.677,lod)
 g.origin(b)
 g.floor(0,e-.473,0,w,d,p.deep,Tex.Wood,5,3)
}
function rear(g:Brush,b:Building,lod:Level){
 const r=b.platform,w=b.width,h=b.survey!.eave!
 frontage(g,b,w,b.depth,2)
 backWindows(g,lod,w,r,h)
 g.pin(0,h-.061,.16,w+.785,.249,.542,p.deep)
 if(lod)for(let i=0;i<6;i++){
   const x=(i/5-.5)*w
   g.pin(x,h-.565,.217,.165,.879,.487,p.red2,Tex.Wood)
   g.part(lod===2?cloudWing.near:cloudWing.far,x,h-.567,.485,.757,.866,.962,wh)
 }
 g.origin(b)
}
export function library(g:Brush,b:Building,lod:Level){
 terrace(g,lod)
 const w=b.width,d=b.depth,court=libraryCourt.y,plinth=b.platform
 g.origin(b)
 g.box(0,(court+plinth)*.5,0,w+1.126,plinth-court,d+.883,p.stone,Tex.Blocks,w/2.89,.214,.921,1,1)
 brickGables(g,b,lod)
 rear(g,b,lod)
 front(g,b,lod)
 roof(g,b,{w,d,y:b.survey!.eave!,top:b.height,e:b.survey!.overhang!,up:.135,spring:.427},lod)
 if(lod)for(const s of [-1,1]){
   const x=s*(w/2+.568),y=b.height+.373
   g.pin(x+s*.036,y-.217,0,.536,.289,.312,p.cap,Tex.Granite)
   g.lathe(x+s*.184,y-.221,0,[[.139,-.109],[.209,-.032],[.191,.187],[.136,.231],[.039,.242]],14,0xebe4ce,Tex.Granite,.985)
   g.part(lod===2?ridgeDragon.near:ridgeDragon.far,x,y,0,.32,.841,.737,wh,Tex.Bronze,1,1,-s*Math.PI/2)
 }
}

// The bridge to Palujeong has two storeys. The shorter east link steps down
// to Hyeopgildang. The red timber screens below the windows enclose the base.
export function libraryLink(g:Brush,b:Building,lod:Level){
 const west=b.stories===2,r=b.platform,w=b.width,d=b.depth
 const bounds=west?[r,4.969,7.218]:[r,4.51]
 const eave=bounds[b.stories]+.173
 g.origin(b)
 g.box(0,r/2,0,w+.069,r,d-.174,p.red2,Tex.Wood,4,2,.688,.788,3)
 for(const side of [0,2]){
   frontage(g,b,w,d,side)
   for(const y of [.148,r-.152])g.pin(0,y,0,w,.142,.179,lacquer,Tex.Wood)
   for(let j=-1;j<=1;j++)g.pin(w*j/2,r*.5,-.037,.166,r,.185,lacquer,Tex.Wood)
   for(let j=0;j<b.stories;j++){
      const y=bounds[j],t=bounds[j+1],bot=y+.496,top=t-.537
      g.pin(0,y+.249,-.076,w,.517,.144,lacquer,Tex.Wood)
      g.pin(0,t-.283,-.073,w,.593,.148,lacquer,Tex.Wood)
      glass(g,w-.049,bot,top-bot,lod,8,0,true)
      g.pin(0,t-.137,.063,w+.126,.272,.346,wh,Tex.Beam,2)
      if(lod){
        g.pin(0,y+.291,.051,w,.137,.121,wh,Tex.Eave,1.977)
        g.pin(0,t-.399,.059,w,.071,.134,pine)
        for(const k of [-1,0,1])g.pin(w*k/2,(t+y)*.5,.071,.175,t-y,.198,lacquer,Tex.Wood)
      }
   }
 }
 g.origin(b)
 g.box(0,(r+eave)*.5,0,w+.049,eave-r,d-.326,p.umber,Tex.Wood,4,1)
 g.box(0,eave-.076,0,w+.341,.223,d+.628,wh,Tex.Eave,3)
 roof(g,b,{w,d,y:eave,top:b.height,e:.812,style:'matbae',sweep:0,up:.127},lod)
}

export function octagonalLibrary(g:Brush,b:Building,lod:Level){
 const s=b.survey!,r=b.platform,R=b.width/2,da=tau/8
 const k=Math.cos(da/2)*R,m=2*Math.sin(da/2)*R
 const floor=s.lowerFloor!,upper=s.upperBase!,top=s.upperCrown!,eave=s.eave!
 const ring=(radius:number,y:number,t:number,col:number,tex:Tex=Tex.White)=>{
    g.part('oct',0,y-t*.5,0,2*radius,t,2*radius,col,tex,9,1)
 }
 g.origin(b)
 ring(R-.011,r-.117,r-.117,p.stone,Tex.Blocks)
 ring(R+.082,r,.122,p.slab,Tex.Granite)
 ring(R*.924,floor,.245,p.red2,Tex.Wood)
 ring(R*.89,upper-.138,.158,p.red2,Tex.Wood)
 ring(R,upper,.166,p.rust,Tex.Wood)
 ring(R*.864,top+.355,.247,p.deep)
 if(lod){
    for(let i=0;i<8;i++){
       const a=da*(i+.5)
       g.beam([0,top+.006,0],[R*.844*sin(a),top+.006,R*.844*cos(a)],.099,.116,p.deep,'cube',Tex.Wood)
    }
    g.part('oct',0,top+.035,0,2*R*.837,.071,2*R*.837,wh,Tex.Coffer,9,9)
 }
 const f=.84,w=m*f
 for(let i=0;i<8;i++){
    const dir=da*i
    function elevation(h:number){
      const [x,z]=at(b,sin(dir)*h,cos(dir)*h)
      g.set(x,0,z,dir+b.orientation*rad)
    }
    elevation(k*f)
    const j=-w/2
    g.pin(j,(floor+r-.213)*.5,0,.466,floor-r-.176,.466,p.stone,Tex.Granite,1,1.533,-da/2)
    if(lod){
      g.pin(j,r+.103,0,.601,.207,.601,p.slab,Tex.Granite,1,1,-da/2)
      g.pin(j,floor-.225,0,.658,.183,.664,lacquer,Tex.Wood,1,1,-da/2)
      octagonStay(g,lod,j+.208,floor-.218,1)
      octagonStay(g,lod,-j-.208,floor-.218,-1)
      g.pin(0,floor-.21,0,w-.41,.124,.125,0x528670,Tex.Wood)
      if(lod===2)for(let a=-4;a<=4;a++)g.pin(.133*a,floor-.274,0,.048,.097,.083,0x65887f)
    }
    // Eight unobstructed openings under the upper roof, as in the
    // glass plates. On the lower floor the sill is just above the rail.
    g.pin(j,(floor+top)*.5,0,.304,top-floor,.307,p.red2,Tex.Wood,1,1,-da/2)
    g.pin(0,floor+.131,-.023,w,.267,.143,lacquer,Tex.Wood)
    octagonLights(g,w-.316,upper-floor-.635,floor+.267,lod)
    g.pin(0,upper-.214,-.041,w,.334,.214,lacquer,Tex.Wood)
    g.pin(0,upper-.291,.042,w,.119,.181,pine,Tex.Wood)
    g.pin(0,top-.061,0,w+.139,.211,.317,wh,Tex.Beam,1.386)
    g.pin(0,top-.361,0,w,.108,.183,lacquer,Tex.Wood)
    if(lod){
       for(let k=1;k<5;k++)g.pin((k/5-.5)*w,top-.231,0,.033,.214,.073,pine,Tex.Wood)
       g.pin(0,upper-.176,.094,w+.084,.192,.163,wh,Tex.Beam,1.461)
    }
    if(lod){
      g.part(lod===2?cloudWing.near:cloudWing.far,j,top+.254,.183,.712,.653,1.125,wh,Tex.White,1,1,-da/2)
      g.beam([j,upper-.578,0],[-m*.5,upper-.115,k*(1-f)],.139,.155,lacquer)
      g.pin(0,top+.249,.124,w+.36,.271,.561,wh,Tex.Eave,1.36)
    }
    elevation(k)
    octagonRail(g,lod,m,upper,false)
    elevation(k*.926)
    octagonRail(g,lod,m*.926,floor,true)
 }
 g.origin(b)
 radialRoof(g,b,eave,s.finialBase!,s.roofRadius!,8,lod)
 g.part(lod===2?narrowPot.near:narrowPot.far,0,s.finialBase!,0,1,1,1,wh)
}
