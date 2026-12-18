import {buk} from '../edition'
import {sashes,hung,hanger,sillBand,transoms} from './carvings/domestic'
import {windowPull} from './carvings/fittings'
import {chamberField} from './carvings/tablet-cut'
import {span,type Building,type V3} from '../plan'
import {chamberFloor,porchDepth,facade,stepsById} from '../sections'
import type {Brush} from './brush'
import {paint as p,Tex,tint} from './paint'
import {stair,wh} from './masonry'
import {gallery} from './carvings/porch'
import {doorRing} from './carvings/hardware'
import type {Level} from './roofs'

// The royal bedrooms have square posts, light paper screens and an open
// three-bay daechong. The stone piers of the king's end rooms are exposed.
export function chamber(b:Building){
   return b.id==='강녕전'||b.id==='교태전'||buk&&b.id==='수정전'||b.form==='annex'||!!b.survey?.daechong
}
function pier(g:Brush,x:number,z:number,y:number,top:number,w:number,bottom:number){
   const a=(s:number,t:number,lo:boolean):V3=>{
     const k=(lo?bottom:w)*.5
     return [x+s*k,lo?y:top,z+t*k]
   }
   const ds=[[-1,1],[1,1],[1,-1],[-1,-1]]
   for(let i=0;i<4;i++){
     const [s,t]=ds[i],[j,k]=ds[(i+1)%4]
     g.quad(a(s,t,true),a(j,k,true),a(j,k,false),a(s,t,false),
          0xd3c7ae,Tex.Granite,.7,(top-y)*.83,.783,1)
   }
   g.floor(x,top,z,w,w,p.slab,Tex.Granite)
}
export function chamberBase(g:Brush,b:Building,lod:Level){
  const {r,bw,bd}=facade(b)
  const king=b.id==='강녕전',queen=b.id==='교태전',annex=b.form==='annex',queenMother=b.id==='자경전'
  const {width,low}=chamberFloor(b)
  const stone=king||queen||queenMother?4:b.survey?.daechong?3:5
  if(b.form==='innerLoft'||b.form==='twinLink'){
    const y=b.survey!.lowerFloor!
    g.box(0,r/2,0,bw,r,bd,0xd2c7ae,Tex.Granite,bw*.482,1)
    g.floor(0,r+.003,0,bw,bd,p.stone,Tex.Paving,bw/3.26,bd/3.26)
    for(const x of span(b.grid[0]))for(const z of span(b.grid[1])){
       pier(g,x,z,r,y+.027,.403,.535)
       if(lod)g.pin(x,y-.083,z,.51,.139,.542,0x6f3527,Tex.Wood)
    }
    g.box(0,y-.062,0,b.width+.261,.247,b.depth+.124,p.rust,Tex.Wood)
    if(lod){
       for(const z of span(b.grid[1]))g.pin(0,y-.221,z,b.width+.369,.128,.208,p.red2,Tex.Wood)
       for(let k=0;k<9;k++)g.pin((k/8-.5)*b.width,y-.196,0,.118,.092,b.depth,p.umber,Tex.Wood)
    }
    return
  }
  if(king||queenMother||b.form==='twinHall'){
    g.box(0,low*.5,0,bw,low,bd,p.slab,Tex.Blocks,bw*.376,.2)
    g.floor(0,low+.003,0,bw-.076,bd-.071,wh,Tex.BlackBrick,bw/2.74,bd/2.66)
    for(const sign of [-1,1]){
       const x=sign*b.width*.5
       for(const z of span(b.grid[1]))pier(g,x,z,low,r+.324,king?.601:.416,king?.872:.524)
       const length=b.grid[0][0]
       g.box(x-sign*length*.5,r+.176,0,length+.349,.244,b.depth+.237,p.rust,Tex.Wood,.92)
       if(lod){
         for(const z of span(b.grid[1]))g.pin(x-sign*length*.5,r+.059,z,length+.324,.246,.206,p.red2,Tex.Wood)
         g.pin(x,r+.096,0,.282,.21,b.depth+.26,p.darkwood,Tex.Wood)
       }
    }
  }
  if(annex){
    // Masonry stops short of the outer beam. A little daylight can be seen
    // below the front edge of the connecting rooms.
    g.box(0,r*.5,-.564,width,r,bd-1.21,p.shadeStone,Tex.Blocks,width/4,.76,.8,.72)
    for(const x of span(b.grid[0]))pier(g,x,b.depth*.5,0,r,.435,.65)
    g.box(0,r-.061,b.depth*.5-.43,width,.249,1.634,p.red2,Tex.Wood,width*.48)
  }else{
    g.box(0,(r+low)*.5,0,width,r-low,bd,p.stone,Tex.Blocks,width/5.674,stone/5,.843,1,3)
    if(lod){
      g.box(0,r-.091,0,width+.098,.171,bd+.093,p.stone,Tex.Granite,width*.427,1,1,1,3)
      g.box(0,low+.068,0,width+.091,.135,bd+.083,p.slab,Tex.Granite,width*.398,1,.861,.929,3)
    }
    g.floor(0,r,0,width+.053,bd+.059,king?0xe4daca:p.stone,Tex.Paving,width/3.78,bd/2.975)
    if(lod&&king)for(const s of [-1,1]){
       const x=s*(width-.148)*.5
       g.pin(x,r-.207,0,.342,.439,bd+.107,0xe4d8c2,Tex.Granite)
    }
  }
  if(lod)for(const s of stepsById.get(b.id)!)stair(g,s,lod)
  g.origin(b)
}
export function chamberPost(g:Brush,b:Building,x:number,base:number,h:number,d:number,lod:Level,edge:boolean){
  if(!lod)return
  const y=base+(b.form==='innerLoft'||b.form==='twinLink'?.016:.318)
  if(!edge)pier(g,x,0,base,y,d*1.283,d*1.581)
  g.pin(x,(base+h+y)*.5,0,d,base+h-y+.025,d,0x99412e,Tex.Wood,1.13,1.46)
  if(lod===2){
     g.pin(x,base+h-.084,0,d+.034,.122,d+.033,p.red2,Tex.Wood)
     g.pin(x,y+.029,0,d+.009,.072,d+.009,tint(p.rust,.824))
  }
}
const darkWall=0x462a21,cedar=0x7d3925
// The lit floor, lintel, back screens and inward-folding leaves are a shallow
// view from the court. The door plane remains the limit of the outdoor walk.
function openHall(g:Brush,b:Building,l:number,r:number,y:number,top:number,lod:Level){
   const w=r-l,mid=(l+r)*.5,h=top-y,king=b.id==='강녕전'
   const depth=Math.min(b.depth-.37,king?6.45:4.432)
   const rear=-depth
   const painted=!!b.survey?.daechong&&b.area!=='자경전'
   if(painted){
     g.quad([l,y,rear],[r,y,rear],[r,top,rear],[l,top,rear],0xafa39a,Tex.Plaster,2,1,.471,.614)
     if(lod)for(let j=1;j<4;j++){
        const x=l+w*j*.25
        g.pin(x,(top+y)*.5,rear+.013,.013,h,.012,0x574539)
        if(lod===2&&j%2)for(const s of [-1,1])windowPull(g,x+s*.048,y+h*.455,rear+.02,.411,true)
     }
   }else g.quad([l,y,rear],[r,y,rear],[r,top,rear],[l,top,rear],0x827162,Tex.CourtScreen,4,1,.38,.643)
   g.box(mid,y-.174,rear/2,w,.348,depth+.03,0x996243,Tex.Wood,w*.623,1,.974,.754)
   g.box(mid,top+.119,rear/2,w,.263,depth,0x56301d,Tex.Wood,w*.61,1,.663,.774)
   if(!lod)return
   g.pin(mid,y+.021,.026,w,.079,.203,0x976144,Tex.Wood)
   g.pin(mid,y+.036,rear*.73,w,.09,.101,0x583623,Tex.Wood)
   for(const u of [l,r]){
     g.pin(u,y+h*.482,rear+.115,.237,h+.133,.224,darkWall,Tex.Wood)
     g.pin(u,top-.04,rear*.48,.234,.373,depth+.18,cedar,Tex.Wood)
   }
   for(let j=0;j<3;j++){
      g.pin(mid,top-.173,-.113-j*depth/3,w+.016,.224,.247,0x683326,Tex.Wood)
   }
   if(lod<2)return
   for(const s of [-1,1]){
      const x=mid+s*w*.305,leaf=w*.34,t=top-.189
      g.pin(x,t+.018,-.6,leaf,.079,2.08,painted?0x519671:0xb98b65,Tex.Wood)
      hung(g,x,t-.051,-.6,leaf-.032,2.039,false,painted)
      g.pin(x,t-.043,.393,leaf+.039,.032,.087,painted?0x619659:0xe1ca99,Tex.Wood)
   }
   for(let i=0;i<6;i++){
      const u=l+(i+.5)*w/6
      g.floor(u,y+.007,-depth/2,w/6-.019,depth-.002,0x995c37,Tex.Wood,.198,3.438)
   }
}
// Low, arched furnace doors in the front of the queen's foundation.
function furnace(g:Brush,x:number,r:number,z:number,lod:Level){
   const w=1.43,h=r+.444
   const a=w*.5-.142
   g.box(x,h*.5,z-.162,w,h,.484,0x9b5739,Tex.BrickRed,.87,1.143)
   const y=h-a-.185
   function v(point:number,radius:number,gap:number):V3{
     const t=Math.PI*point/14
     return [x+Math.cos(t)*radius,y+Math.sin(t)*radius,z+gap]
   }
   for(let i=0;i<14;i++){
      g.tri([x,y,z+.105],v(i,a,.105),v(i+1,a,.105),0x639e7d,Tex.Wood)
      g.quad(v(i,a,.122),v(i,a+.114,.122),v(i+1,a+.114,.122),v(i+1,a,.122),tint(0xaf6544,.961+.05*(i%3)),Tex.Granite)
   }
   g.box(x,y*.5,z+.082,a*2,y,.047,0x639e7d,Tex.Wood)
   if(!lod)return
   for(let j=0;j<=10;j++){
      const u=(j/5-1)*a,h=y+Math.sqrt(Math.max(a*a-u*u,0))
      g.pin(x+u,h*.5,z+.11,j===5?.022:.008,h,.013,p.deep)
      if(j>0&&j<10)for(const H of [.117,y+.248])g.ball(x+u,H,z+.131,.033,.033,.034,p.ink)
   }
   for(const s of [-1,1]){
      g.pin(x+s*.069,y-.127,z+.139,.086,.108,.028,p.ink)
      doorRing(g,x+s*.069,y-.117,z+.156,.446,0,lod===2)
   }
}
// Side elevations are inferred where only the main elevation survives.
// The first open bay is counted from the left as seen from the court.
function courtRooms(g:Brush,b:Building,xs:number[],side:number,base:number,crown:number,lod:Level){
   const [start,count]=b.survey!.daechong!
   const n=xs.length-1,h=crown-base
   const shrine=b.id==='태원전',study=b.id==='비현각',residence=b.id==='영사재',assembly=b.id==='계조당'
   const front=side===0,end=side===1||side===3
   const jg=b.id==='자경전'||b.form==='twinHall',loft=b.form==='innerLoft'||b.form==='twinLink',family=b.area==='자경전'
   const twin=b.area==='함화당·집경당',sideHall=b.form==='sideHall'
   const head=base+h*(twin?.929:loft?.927:residence?.921:study?.83:.787),cap=crown-.131
   const toe=base+(loft?.039:shrine?.404:residence?.298:.326)
   const block=(l:number,r:number,z:number,y:number,top:number,c:number,t=Tex.Wood,u=1,v=1,ao=.883)=>{
     if(top>y&&r>l)g.quad([l,y,z],[r,y,z],[r,top,z],[l,top,z],c,t,u,v,1,ao)
   }
   if(count&&front&&b.form!=='twinHall'){
      const depth=Math.min(b.depth-.37,4.432)
      for(const x of [xs[start],xs[start+count]]){
         g.box(x,(toe+crown)*.5,-depth*.5,.119,crown-toe,depth+.117,0xb1947d,Tex.CourtScreen,5,1,.593,.477)
         if(lod)g.pin(x,head,-depth*.5,.164,.183,depth+.102,cedar,Tex.Wood)
      }
   }
   for(let i=0;i<n;i++){
      const l=xs[i],r=xs[i+1],mid=(l+r)/2,w=r-l
      const central=front&&i>=start&&i<start+count
      const open=central&&b.form!=='twinHall'&&(!shrine||i===start+1)
      const outer=i===0||i===n-1
      const reveal=(study&&!open)||(shrine&&end&&!outer)||residence
      const sill=toe+(twin?central?.078:outer||loft?.319:.146:open?.032:central?.117:residence?.16:assembly?.273:loft?.323:.384)
      const pair=reveal||w<2.243||outer&&assembly
      const under=loft||jg&&(end||outer)
      const rearPanel=family&&!loft&&end&&b.id==='협경당'
      const trim=reveal?w*.253:.186
      const leaves=twin&&front?4:pair?2:4
      const z=twin&&central?-.24:-.056
      if(!under)block(l,r,z,base,toe,shrine&&!open?0xaba193:p.stone,shrine&&!open?Tex.BlackBrick:Tex.Granite,w*.471)
      block(l,r,z-.031,head,crown,p.red2)
      if(!open){
         block(l,r,z-.031,toe,head,study?0x97443b:p.red,w<2?Tex.Wood:Tex.White)
         const lattice=sideHall?end?Tex.SideScreen:Tex.CourtScreen:twin?central||outer||loft?Tex.LongLattice:Tex.ShortLattice:Tex.GreenLeaf
         if(lod===2&&!rearPanel)sashes(g,l+trim,r-trim,sill,head-.079,z,leaves,residence?Tex.SideScreen:lattice)
         else block(l+trim,r-trim,z,sill,head-.079,rearPanel?0xb55b43:residence?0xe7eddc:wh,rearPanel?Tex.Wood:residence?Tex.SideScreen:lattice,leaves)
         if(twin&&central){
            g.floor(mid,sill-.031,z*.5,w,-z+.093,p.umber,Tex.Maru)
            // Recess the hall doors one sill behind the outer posts.
            for(const t of [l+.049,r-.049])g.box(t,(toe+head)*.5,z*.49,.079,head-toe,-z,p.red2)
         }
         if(!central&&!residence&&(!twin||outer||loft)&&sill-toe>.15){
            if(lod===2)sillBand(g,l+.164,r-.164,toe+.088,sill-toe-.149,z,w>2.346?9:6)
            else block(l+.164,r-.164,z,toe+.088,sill-.061,wh,Tex.Sill,w>2.346?2.25:1.5)
         }
         if(reveal)for(const s of [-1,1]){
           const x=mid+s*(w*.5-trim*.5),d=trim*.5-.122
           block(x-d,x+d,z,sill,head-.068,residence?0xd5d5cb:0x713222)
           block(x-d+.036,x+d-.036,z+.009,sill+.036,head-.104,residence?0xfffbed:0xdf9689,Tex.Plaster)
         }
         if(lod){
           g.pin(mid,sill-.044,z+.042,w,.091,.13,p.red2,Tex.Wood)
           for(const x of [l+trim,r-trim])g.pin(x,(sill+head)*.5,z+.018,.053,head-sill,.107,residence?p.red2:0x568d62,Tex.Wood)

         }
      }else openHall(g,b,l,r,sill,head,lod)
      const decorated=(!reveal||central)&&!residence
      if(decorated&&lod===2&&!loft&&!twin&&cap>head+.107)transoms(g,l+.15,r-.15,head+.059,cap-.035,z,2)
      else if(!residence&&!loft&&!twin)block(l+.15,r-.15,z,head+.059,cap-.035,decorated?wh:0xd89288,decorated?Tex.Diamond:Tex.Plaster,decorated?Math.round(w/.571):1)
      if(lod){
         g.pin(mid,toe+.043,z+.049,w,.095,.177,p.red2,Tex.Wood)
         g.pin(mid,head,z+.042,w,.139,.183,p.red2,Tex.Wood)
         if(!residence&&!loft)g.pin(mid,cap,z+.031,w,.098,.14,p.red2,Tex.Wood)
         if(shrine&&!open)g.pin(mid,base+.181,z+.012,w-.379,.25,.079,0xaca598,Tex.Vents,3,1)
      }
   }
   if(lod&&front&&(b.id==='함화당'||b.id==='함화당 서익')){
      const pieces=b.id==='함화당'?[[2,2],[4,3],[6,4]]:[[0,0],[1,1]]
      for(const [i,j] of pieces){
         const x=xs[i],y=crown-.139,d=(b.survey?.postWidth??.286)*.5+.049,k=.083
         g.pin(x,y-.541,d-.025,.188,1.114,.041,p.umber)
         g.part(lod===2?chamberField.near:chamberField.far,x,y-.54,d,2*k,1.08,1,wh,Tex.HamhwaScroll,j/5+.005,.005)
      }
   }
}
// A closed four-leaf jeongjasal door at each shrine bay. The seven
// rooms of Seonwonjeon sit between the narrow, plastered end bays.
// Alternate openings in the rear follow the Changdeokgung precedent.
function ritualRooms(g:Brush,b:Building,xs:number[],side:number,base:number,crown:number,lod:Level){
  const count=xs.length-1,front=side===0,end=side%2===1,portrait=b.id==='선원전'
  const threshold=base+.357,head=base+(crown-base)*.808,top=crown-.212
  const wall=(x:number,r:number,y:number,h:number,z:number,color:number,tex=Tex.Wood,n=1,v=1)=>{
    if(r>x&&h>y)g.quad([x,y,z],[r,y,z],[r,h,z],[x,h,z],color,tex,n,v,1,.878)
  }
  for(let i=0;i<count;i++){
    const l=xs[i],r=xs[i+1],mid=(l+r)/2,width=r-l
    const between=i>0&&i<count-1
    const gate=portrait?(front||end?between:between&&!(i%2)):(front||i===1)
    const offset=gate?.221:.143
    const L=l+offset,R=r-offset
    wall(l,r,base,threshold,-.079,0xb7ae9c,Tex.BlackBrick,width*.43)
    wall(l,r,threshold,crown,-.113,p.red2)
    if(gate){
      if(lod===2){
         sashes(g,L,R,threshold+.098,head-.054,-.072,4,Tex.ShrineLeaf)
         transoms(g,l+.184,r-.184,head+.082,top,-.066,2)
      }else {
         wall(L,R,threshold+.098,head-.054,-.072,wh,Tex.ShrineLeaf,4)
         wall(l+.184,r-.184,head+.082,top,-.066,0x869c82,Tex.Diamond,Math.round(width/.438))
      }
    }else{
      wall(L,R,threshold+.082,top,-.062,0xe3d5b9,Tex.Plaster,width*.42)
      // Protective wooden rails below the limewashed wall.
      wall(L,R,threshold+.068,threshold+.573,-.049,0x8a392c,Tex.Wood,3)
    }
    if(!lod)continue
    g.pin(mid,threshold+.035,.005,width,.135,.215,p.red2,Tex.Wood)
    g.pin(mid,top+.04,.011,width,.136,.217,p.red2,Tex.Wood)
    if(!gate){
       g.pin(mid,threshold+.592,.005,width,.116,.172,p.red2,Tex.Wood)
       if(lod===2)for(const s of [-1,1])g.pin(mid+s*width*.166,(top+threshold+.618)*.5,-.032,.084,top-threshold-.618,.168,0x9d4332,Tex.Wood)
    }else{
       g.pin(mid,head+.011,.007,width,.14,.198,p.red2,Tex.Wood)

    }
    if(portrait)g.pin(mid,base+.167,-.058,width-.422,.224,.077,0x9f9480,Tex.Vents,4)
  }
}
// In plate 035115 the three middle bays are open under rolled screens.
// The outer row of posts stands on long tapering stones in the clear.
function kingPorch(g:Brush,b:Building,xs:number[],base:number,top:number,lod:Level){
   const y=base+.336,h=top-.956,d=b.grid[0][0]
   for(let i=1;i<xs.length;i++){
      const a=xs[i-1],c=xs[i],x=(a+c)/2,w=c-a,open=i===1||i===xs.length-1
      g.box(x,y-.06,-d/2,w,.128,d+.216,p.umber,Tex.Maru,w*.723,d*.447)
      g.box(x,(y+top)*.5,-d,w,top-y,.115,0x936850,Tex.Wood)
      if(lod===2)sashes(g,a+.097,c-.097,y+.278,h+.314,-d+.083,open?2:4,Tex.SideScreen)
      else g.quad([a,y+.278,-d+.061],[c,y+.278,-d+.061],[c,h+.314,-d+.061],[a,h+.314,-d+.061],
         0xcbbe9e,Tex.SideScreen,open?2:4,1,.713,.492)
      g.box(x,top-.168,0,w,.329,.145,0x8b3c2a,Tex.Wood)
      g.box(x,(top+h)*.5-.152,.016,w-.361,top-h-.301,.035,0xe3cd9e,Tex.Plaster,w*.486,.517)
      if(lod){
         g.pin(x,h-.018,.017,w-.377,.07,.079,0x875d43,Tex.Wood)
         g.pin(c-.004,(y+top)*.5,-d+.04,.199,top-y,.23,p.rust,Tex.Wood)
         g.pin(a,top-.114,-d/2,.211,.204,d,p.rust,Tex.Wood)
         g.pin(x,y-.078,.038,w,.139,.194,p.rust,Tex.Wood)
         g.pin(x,.645,-d+.138,.39,.435,.088,0x302919)
         g.pin(x,.885,-d+.179,.862,.161,.242,p.slab,Tex.Granite)
      }
      if(open)continue
      g.box(x,y+.164,0,w,.318,.113,p.red2,Tex.Wood)
      if(lod===2)sillBand(g,a+.161,c-.161,y+.057,.201,.071,7)
      else g.quad([a+.161,y+.057,.069],[c-.161,y+.057,.069],[c-.161,y+.258,.069],[a+.161,y+.258,.069],
         0xffeebe,Tex.Sill,1.75,1)
      if(lod)g.pin(x,y+.316,0,w,.069,.152,p.rust,Tex.Wood)
   }
}
function porch(g:Brush,w:number,y:number,d:number,step:boolean,lod:Level){
   if(!lod)return
   const half=w*.5+.016,z=d-.043
   g.pin(0,y-.091,d*.465,w+.103,.179,d*1.155,0x903827,Tex.Wood,w*.472,1)
   g.floor(0,y+.002,d*.5,w,d+.075,0xbc7f57,Tex.Maru,w*.331,.63)
   if(!step)gallery(g,-half,half,y,z,lod===2)
   else for(const sign of [-1,1])gallery(g,sign<0?-half:.585,sign<0?-.585:half,y,z,lod===2)
}
export function chamberFace(g:Brush,b:Building,xs:number[],side:number,base:number,crown:number,lod:Level){
   if(b.form==='ritual')return ritualRooms(g,b,xs,side,base,crown,lod)
   if(b.survey?.daechong)return courtRooms(g,b,xs,side,base,crown,lod)
   const h=crown-base,width=xs.at(-1)!-xs[0],front=side===0,lateral=side%2===1
   const queen=b.id==='교태전',king=b.id==='강녕전',office=buk&&b.id==='수정전'
   if(king&&lateral)return kingPorch(g,b,xs,base,crown,lod)
   const wing=b.form==='annex'
   const block=(l:number,r:number,z:number,y:number,top:number,color:number,tex=Tex.White,u=1,v=1,ao=.918)=>{
      g.quad([l,y,z],[r,y,z],[r,top,z],[l,top,z],color,tex,u,v,1,ao)
   }
   const foot=base+.341,threshold=base+h*(wing?.26:.183),head=base+h*.788
   const rear=queen&&side===2
   const depth=porchDepth(b,side)
   if(wing&&depth)porch(g,width,base+.061,depth,front,lod)
   if(rear){
      porch(g,width,foot+.01,depth,true,lod)
      if(lod){
         for(const x of xs)g.pin(x,base+.098,.867,.18,.204,.183,p.slab,Tex.Granite)
         g.pin(0,base+.072,1.161,1.318,.144,.302,p.stone,Tex.Granite)
      }
   }
   const n=xs.length-1
   const cap=base+h*.952
   const Z=-.066
   const open=front&&(queen||king)
   if(open){
     const half=xs[(n+3)/2]
     const d=king?6.48:4.48
     for(const s of [-1,1]){
       g.box(s*half,(crown+base)/2,-d*.5,.117,h,d+.123,0x805540,Tex.SideScreen,6,1,.592,.446)
       if(lod)g.pin(s*(half-.07),base+h*.69,-d*.5,.108,.322,d+.05,0x692d20,Tex.Wood)
     }
   }
   for(let i=0;i<n;i++){
     const l=xs[i],r=xs[i+1],a=r-l,m=(l+r)*.5
     const centre=open&&Math.abs(i-(n-1)*.5)<1.5
     const toe=king&&(i===0||i===n-1)
     const slatted=wing||lateral||office||side===2&&(!queen||i>=3&&i<6)
     const bright=office&&front&&i>=3&&i<6
     const num=a<2.678?2:a>4.36?6:4
     const dark=office&&(i===0||i===n-1)
     const sill=wing?base+.157:bright||rear?foot+.061:threshold
     const light=slatted?(dark?0x59997d:0xe6e8dc):0xfff6e1
     block(l,r,Z,head,crown,p.red2,Tex.Wood,a*.375)
     if(!toe&&!wing)block(l,r,Z,base,foot,centre?0xb1a188:0xc8bca9,Tex.Granite,a*.395)
     if(!centre){
       // The sliding rooms of the side wings have plaster below and beside
       // their two central pairs of windows.
       const trim=wing?a*.178:.171
       block(l,r,Z-.028,toe||wing?base+.099:foot,head,wing?0xdc8263:p.red,Tex.Wood,a*.381)
       if(sill>foot+.12){
          if(lod===2)sillBand(g,l+.14,r-.14,foot+.035,sill-foot-.064,Z,8)
          else block(l+.14,r-.14,Z,foot+.035,sill-.029,wh,Tex.Sill,2)
       }
       const low=sill+(bright?.461:0),style=slatted?Tex.SideScreen:Tex.CourtScreen
       if(lod===2)sashes(g,l+trim,r-trim,low,head-.049,Z,wing?2:num,style,dark?0x8ac9aa:wh)
       else block(l+trim,r-trim,Z,low,head-.049,light,style,wing?2:num)
       if(bright)block(l+trim,r-trim,Z+.014,sill,low,0x367965,Tex.Wood,num)
       if(lod){
         for(const m of [l+trim,r-trim])g.pin(m,(sill+head)/2,Z+.035,.077,head-sill,.115,wing?p.red2:0x9d6a41)
         g.pin(m,sill-.04,Z+.047,a,.095,.134,p.red2,Tex.Wood)
         if(!wing)g.pin(m,foot,Z+.052,a,.081,.121,p.red2,Tex.Wood)

       }
     }else{
       openHall(g,b,l,r,foot+.061,head,lod)
       if(lod)for(const s of [-1,1])g.pin(m+s*(a*.5-.38),base+.14,-.04,.361,.282,.293,0x826c58,Tex.Brick,.5,.465)
     }
     if(!wing){
       if(lod===2)transoms(g,l+.172,r-.172,head+.075,cap-.024,Z+.008,2,true,centre?0xbea376:wh)
       else block(l+.172,r-.172,Z+.008,head+.075,cap-.024,centre?0x82735a:wh,Tex.Transom,2)
     }
     if(lod){
       g.pin(m,head,Z+.064,a,.122,.177,p.red2,Tex.Wood)
       g.pin(m,cap,Z+.047,a,.086,.151,p.red2,Tex.Wood)
       if(wing)g.pin(m,cap-.182,Z+.01,a-.41,.268,.111,0xce654e,Tex.Wood)
     }
   }
   if(front&&queen&&lod)for(const s of [-1,1])furnace(g,s*(width*.5-1.535),base,1.953,lod)
}

// Cheonchujeon 034, 047, 049, 072–077. Read each elevation from
// outside. The second rank of doors fronts the central wooden hall.
export function seasonalFace(g:Brush,b:Building,xs:number[],side:number,y:number,top:number,lod:Level){
   const spring=b.id==='만춘전',back=side===2,end=side%2===1
   const n=xs.length-1,finish=spring?0xa3f18e:0xfefbf1
   const jamb=0x803a29
   for(let i=0;i<n;i++){
      const l=xs[i],r=xs[i+1],x=(l+r)/2,w=r-l
      const edge=i===0||i===n-1
      const ln=side===3?n-1-i:i
      const core=!end&&(i===2||i===3),hall=core&&!back
      const blank=end&&ln===3,short=back&&!core||end&&ln>0
      const leaves=short||edge?2:4
      const z=hall?-b.grid[1][0]:-.073
      const sill=y+(hall?.223:.615)
      const high=y+(short?1.91:spring?2.513:2.185)
      const trim=short&&!edge?.671:.179
      const paint=(a:number,b:number,lo:number,hi:number,t:number,tone:number,tex=Tex.Wood,u=1)=>{
         g.quad([a,lo,t],[b,lo,t],[b,hi,t],[a,hi,t],tone,tex,u,1,.933,.868)
      }
      paint(l,r,y,top,z-.047,jamb)
      if(hall){
         g.box(x,y+.087,z/2,w,.174,.136-z,p.rust,Tex.Wood)
         g.floor(x,y+.175,z/2,w,-z,0x714d35,Tex.Maru,.733,.617)
         g.box(x,top-.062,z/2,w,.174,.038-z,p.red2,Tex.Wood)
         const a=i===2?l:r
         g.box(a,(y+top)*.5,z*.5,.119,top-y,-z,0x71513c,Tex.Wood)
         if(lod){
            g.pin(x,y+.157,z+.022,w,.14,.136,p.umber,Tex.Wood)
            for(const k of [l,r])g.pin(k,(top+y)*.5,z+.029,.206,top-y,.228,jamb,Tex.Wood)
            g.pin(x,top-.164,0,w,.307,.223,0x803323,Tex.Wood)
            g.pin(x,top-.205,-.966,w,.195,.163,p.umber,Tex.Wood)
            if(lod===2)for(const s of [-1,1])hanger(g,x+s*.715,top-.494,.372,.525)
         }
      }else{
         const count=edge?4:6
         if(lod===2)sillBand(g,l+.18,r-.18,y+.202,.258,z,count,spring?0x91ba71:wh)
         else paint(l+.18,r-.18,y+.212,y+.445,z,spring?0x91ba71:wh,Tex.Sill,count/4)
         if(lod)for(const t of [.126,.539])g.pin(x,y+t,z+.023,w,.161,.147,jamb,Tex.Wood)
      }
      if(short){
         // Contrasting double border to the U-shaped plaster return.
         const gap=blank?w*.5-.17:trim
         for(const s of [-1,1]){
            const a=x+s*(w*.5-gap*.5+.073)
            if(gap>.33)paint(a-(gap-.195)/2,a+(gap-.195)/2,sill,high,z,0xd1826d,Tex.Plaster)
         }
         paint(l+.174,r-.174,blank?sill:high+.057,top-.113,z,0xd1826d,Tex.Plaster)
         if(lod){
            const ends=blank?[l+.17,r-.17]:[l+.17,l+trim-.054,r-trim+.054,r-.17]
            for(const a of ends)g.pin(a,(sill+(a===ends[0]||a===ends.at(-1)?top-.084:high+.068))*.5,
               z+.003,.023,(a===ends[0]||a===ends.at(-1)?top-.084:high+.068)-sill,.039,0x58231a,Tex.Wood)
            g.pin(x,top-.104,z+.01,w-.316,.025,.027,darkWall)
            if(!blank)g.pin(x,high+.052,z+.016,w-trim*2+.137,.029,.039,darkWall)
         }
      }else if(!spring){
         if(lod===2)transoms(g,l+.188,r-.188,high+.176,top-.094,z,2,true,hall?0x989a89:0xd1e8d6)
         else paint(l+.188,r-.188,high+.176,top-.094,z,0xd1e8d6,Tex.Transom,2)
      }
      if(blank)continue
      const tint=hall?spring?0x68ce70:0xc9cdcb:finish
      if(lod===2)sashes(g,l+trim,r-trim,sill,high,z,leaves,Tex.SideScreen,tint,
         hall?'inner':leaves===2?'double':'four')
      else paint(l+trim,r-trim,sill,high,z,tint,Tex.SideScreen,leaves)
      if(lod){
         g.pin(x,high+.071,z+.023,w-2*trim+.087,.145,.127,jamb,Tex.Wood)
         for(const a of [l+trim,r-trim])g.pin(a,(sill+high)/2,z+.011,.051,high-sill,.089,jamb,Tex.Wood)
      }
   }
}
