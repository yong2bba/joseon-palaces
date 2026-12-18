import {wallRuns} from '../land'
import {buk} from '../edition'
import {timberBridge} from './crossings'
import {wallTiles} from './carvings/eaves'
import {leafIron} from './carvings/hardware'
import {at,clamp,mix,rad,tau,type Building,type V3} from '../plan'
import {timberEnd} from './carvings/pavilion-rail'
import {queenWall} from './carvings/jagyeong-wall'
import {gardenWall} from './carvings/pattern-wall'
import {archKey,keyWidth} from './carvings/arch'
import {dapdo,carvedRise} from './carvings/dapdo'
import {porchEdges} from './carvings/porch'
import {stairBeast} from './carvings/stair-beast'
import {crossing} from './carvings/channel'
import {postern} from './carvings/postern'
import {sillWidth,approach,gateCheek,gateSteps,arches,bridge,doorPlane,shutGate,vaultBoard,vaultInset,type Ramp} from '../sections'
import {drive} from './woldae'
import {vaults,yeongjegyo} from './yeongje'
import {gateCrown} from './fortress'
import {lakeBridge} from './lakeside'
import {terraceStair} from './terrace'
import {Brush} from './brush'
import {Tex,paint as p,tint} from './paint'
import {type Level} from './roofs'

export const wh=0xffffff
const abs=Math.abs,sin=Math.sin,cos=Math.cos
export function stair(g:Brush,s:Ramp,lod:Level){
 const {x,z,w,length:l,bottom:y0,top:y1,angle,n,kind}=s
 g.set(x,0,z,angle)
 const h=y1-y0
 if(kind==='drive')return drive(g,s,lod)
 if(!lod){
   g.quad([-w/2,y0,l],[w/2,y0,l],[w/2,y1,0],[-w/2,y1,0],p.stone,Tex.Paving,w*.27,l*.17)
   return
 }
 if(kind==='carved'||kind==='terrace'||kind==='council')return terraceStair(g,s,lod)
 if(kind==='jagyeong'){
   // Butt joints alternate on the long risers. The current figure
   // appears to have come from the west corner tower.
   for(let j=0;j<n;j++){
      const m=j%2?4:3,k=w/m,a=y1-j*h/n
      for(let i=0;i<m;i++){
         g.pin(k*(i+.5-m/2),a*.5,(j+.5)*l/n,k-.005,a,l/n-.002,
             tint(p.stone,.967+.025*Math.sin(j*1.913+i*12.162)),Tex.Granite,k*.391,a*.817)
      }
   }
   return
 }
 const border=kind==='sill'?sillWidth(s):0
 const gate=kind==='tablet'||kind==='gateWing'?gateSteps(s):null
 for(let j=0;j<n;j++){
   const a=gate?.edge(j)??l*j/n,b=gate?.edge(j+1)??l*(j+1)/n
   const d=b-a,y=y0+h*(1-j/n)
   const gap=gate&&kind==='tablet'&&j<4?2*gate.half:0,dx=gap?(w-gap)/2:j===n-1?w:w-2*border
   for(const u of gap?[-(dx+gap)/2,(dx+gap)/2]:[0]){
      g.pin(u,(y+y0)*.5,(a+b)*.5,dx,y-y0,d+(gate?.002:.01),p.stone,Tex.Granite,dx*.42,.63)
      if(gap){
         const sideWidth=gateCheek-.19-gap*.5
         carvedRise(g,j,Math.sign(u)*(gap+sideWidth)/2,y,b,sideWidth,gate!.h,lod===2)
      }
      if(lod===2&&!gate)g.pin(u,y-.017,b,dx,.043,.06,p.slab)
   }
 }
 if(kind==='sill')return porchEdges(g,s,border,lod===2)
 if(gate){
   if(kind==='gateWing')return
   const {foot,half:u,start,end,crest}=gate
   const lower=crest-3*gate.h
   g.box(0,(y1+y0)*.5,start*.5,2*u,h,start,p.stone,Tex.Granite)
   g.box(0,(lower+y0-.018)*.5,(end+start)*.5,2*u,lower-y0-.018,end-start,p.stone,Tex.Granite)
   carvedRise(g,3,0,lower,end,2*u,lower-foot,lod===2)
   dapdo(g,'gate',u,start,crest,end,lower,lod===2)
   for(const dir of [-1,1]){
     const x=gateCheek*dir
     g.pin(x,foot+.053,end-.063,.382,.115,.318,p.stone,Tex.Granite)
     stairBeast(g,n===6?'haetae':'recumbent',x,foot+.102,end-1.029,lod===2)
   }
   return
 }
 if(kind==='landing')for(const side of [-1,1]){
    const u=side*(w*.5-.098)
    g.beam([u,y0+.121,l],[u,y1+.122,0],.22,.295,p.stone,'cube',Tex.Granite)
 }
}
export function cap(g:Brush,w:number,d:number,y:number,lod:Level,col=p.tile,carved=false){
 const h=clamp(d*.214,.145,.53)
 const a=w*.5+.075,hf=d*.5+.192
 const n=Math.max(2,Math.round(2*a/(carved?.243:.272)))
 for(const s of [-1,1]){
   g.quad([-a,y,s*hf],[a,y,s*hf],[a,y+h,0],[-a,y+h,0],col,Tex.Roof,n*.25,d*.51)
   if(lod)g.quad([-a,y-.118,s*hf],[a,y-.118,s*hf],[a,y,s*hf],[-a,y,s*hf],
      lod===2?0x303235:0xaeaead,lod===2?Tex.White:Tex.Wadang,n*.5)
   if(lod===2)wallTiles(g,2*a,y,hf,h,s,carved,n)
   g.tri([a*s,y,-hf],[a*s,y,hf],[a*s,y+h,0],p.clay,Tex.Plaster)
 }
 if(lod===2){
    for(let i=0;i<(carved?3:2);i++){
       g.pin(0,y+h-.015+.037*i,0,w+.178,.037,.319-i*.032,i%2?0x464747:0x565553,Tex.Granite,w*.61,.121)
    }
    g.beam([-a-.029,y+h+(carved?.104:.067),0],[a+.029,y+h+(carved?.104:.067),0],.183,.137,0x53555a,'wood',Tex.Granite,.171,w*.49)
 }else if(lod)g.pin(0,y+h,0,w+.18,.114,.21,0x54575a,Tex.Roof,w*.56,1)
}
function hedge(g:Brush,w:number,h:number,d:number,lod:Level){
 const vine=0x426444,shade=0x314937,bamboo=0x96845a
 const n=Math.max(1,Math.round(w/.489))
 g.box(0,h*.486,0,w,h*.86,d*.69,shade,Tex.Moss,w*.593,h*.625,.528,.92)
 if(!lod)return
 for(let i=0;i<=n;i++){
    const x=(i/n-.5)*w
    for(const s of [-1,1]){
       g.part('oct',x,h*.465,s*d*.51,.046,h*1.047,.046,bamboo,Tex.Wood)
       const v=(i*321+s*41.134)
       if(i)for(let j=0;j<(lod===2?4:2);j++){
          const y=h*(.918-j*(lod===2?.222:.474))
          g.ball(x-.23+.072*Math.cos(v+j*4),y+.055*Math.sin(v*1.568+j),s*d*.258,
             .646,.518,.279,tint(vine,1.04+Math.cos(v*2+j*5)*.178+(y/h-.5)*.116),Tex.Moss)
       }
    }
 }
 for(const s of [-1,1])for(const y of [.108,.382,.619,.94]){
    const z=d*.567*s
    g.beam([-w*.5-.009,y*h,z],[w*.5+.009,y*h,z],.042,.046,bamboo,'wood',Tex.Wood)
 }
}
function steppedWall(g:Brush,b:Building,lod:Level){
 const d=b.depth,h=b.height,a=b.orientation*rad
 const fortress=b.form==='fortress',brick=b.form==='brick',red=b.form==='red',outer=b.form==='palace'
 const crown=h-clamp(d*.214,.145,.53)-.069
 const base=fortress?crown-1.04:outer?crown*.55:Math.min(crown*.413,.866)
 const masonry=brick?0xad7361:red?0xce987d:fortress?0xbdb3a4:outer?0xc4beb1:0xd6c3a5
 const tx=brick||red?Tex.BrickRed:fortress||outer?Tex.Course:Tex.Brick
 const datum=g.datum
 for(const {center,width:w,base:y,foot} of wallRuns(b)){
   g.datum=y
   g.set(center[0],0,center[1],a)
   if(b.form==='hedge'){hedge(g,w,h,d,lod);continue}
   const c=fortress||outer?0xbeb3a1:p.stone
   if(!lod){
      g.box(0,(crown+foot)*.5,0,w+.019,crown-foot,d,masonry,tx,w/2.679,crown*.541,.719,.979,3)
      g.box(0,crown+.046,0,w+.154,h-crown+.046,d+.324,p.tile,Tex.Roof,w/.931,.65,1,1,1)
      continue
   }
   g.box(0,(base+foot)*.5,0,w+.014,base-foot,d,c,Tex.Blocks,w/2.91,(base-foot)*.461,.713,1,1)
   g.pin(0,base-.056,0,w+.039,.128,d+.04,fortress?p.slab:p.granite,Tex.Granite,w*.304,.142)
   g.box(0,(crown+base)*.5,0,w+.023,crown-base,d-.05,masonry,tx,w/(outer?1.97:1.486),(crown-base)*.93,.864,1,3)
   if(red||brick)for(const f of [.091,.874]){
      g.pin(0,base+(crown-base)*f,0,w+.009,.068,d-.035,brick?0xe2d7c5:0xb45838,Tex.Granite,w*.288,.225)
   }
   if(lod===2&&!fortress){
      const m=Math.max(1,Math.round(w/(brick?2.842:3.38)))
      for(let i=0;i<m;i++){
         const x=(i/m-.5)*w
         g.pin(x,(base+crown)*.5,0,brick?.219:.124,crown-base,d+.021,
            brick?0xa66550:red?0xcd8365:outer?0xcac0ae:0xb9a788,brick?tx:Tex.Granite,.132,(crown-base)*.921)
      }
   }
   g.pin(0,crown-.072,0,w+.08,.159,d+.196,fortress?0xc0baac:0xc7b295)
   cap(g,w,d,crown,lod)
 }
 g.datum=datum
 g.origin(b)
}
export function wall(g:Brush,b:Building,lod:Level){
 if(!buk)return steppedWall(g,b,lod)
 const w=b.width,d=b.depth,h=b.height
 if(g.datum>.01)g.box(0,-.93,0,w+.012,1.88,d-.006,p.stone,Tex.Blocks,w/2.97,.738,.72,1,3)
 if(b.form==='revetment'){
   g.box(0,h*.5,0,w+.045,h,d,p.slab,Tex.Blocks,w/2.61,h/1.45,.86,1,1)
   return
 }
 if(b.form==='spring'){
   g.box(0,h*.5,0,w+.12,h,d,0xcab99f,Tex.Blocks,w/1.328,h/1.46,.74,1,1)
   if(lod)for(let j=0;j<9;j++){
      const n=Math.ceil(w/.351),u=w/n,k=j%2?.427:0
      for(let i=0;i<n+(k?1:0);i++){
         const a=Math.max(0,i-k),t=Math.min(n,i+1-k),r=Math.sin(i*93.15+j*7.17)
         g.pin(u*(a+t-n)/2,h/9*(j+.501),0,(t-a)*u-.009,h/9-.009,d+.091+r*.055,
            tint(0xc6b79d,1+r*.094),Tex.Granite,.371,.311)
      }
   }
   return
 }
 const castle=b.form==='fortress'||b.form==='sluice',flower=b.form?.startsWith('flower')
 const t=castle?h-.55:h-.21
 const ground=castle?t-1.09:t*.32
 if(flower&&lod){
    queenWall(g,b,lod,t)
    cap(g,w,d,t,lod,p.tile,true)
    return
 }
 if(lod&&b.form?.startsWith('amisan')){
    gardenWall(g,b,lod,t)
    if(b.form==='amisanE'&&!b.orientation){
       g.set(b.center[0]-w*.21,0,b.center[1])
       cap(g,w*.58,d,t+.395,lod,p.tile,true)
       g.set(b.center[0]+w*.29,0,b.center[1])
       cap(g,w*.42,d,t,lod,p.tile,true)
       g.origin(b)
    }else cap(g,w,d,t,lod,p.tile,true)
    return
 }
 if(!lod){
    g.box(0,t*.5,0,w+.081,t,d,castle?0xdbcbb7:flower?0xd8916a:0xc7b495,castle?Tex.Blocks:Tex.Brick,w/3.3,t*.41,.83,1,3)
    g.box(0,t+.035,0,w+.16,.322,d+.3,p.tile,Tex.Roof,w/.93,.65,1,1,1)
    return
 }
 if(b.form==='lakeWall'){
    // Four courses of red brick over pale square-cut blocks and a
    // stepped granite foot. Stop the band at each of the three openings.
    const rise=t-.499
    g.box(0,.147,0,w+.014,.294,d+.069,0xb3a896,Tex.Blocks,w/2.97,.201,.73,.961)
    g.box(0,(rise+.294)/2,0,w+.009,rise-.294,d,0xafa99a,Tex.Blocks,w/1.261,1.382,.819,1,3)
    g.box(0,rise+.216,0,w+.014,.432,d-.055,0xe99066,Tex.Brick,w/1.14,.47,.898,.936,3)
    for(const [y,h] of [[rise,.066],[t-.038,.121]])g.pin(0,y,0,w+.026,h,d+.085,0xe2c7a9,Tex.Granite,w*.397,.106)
    cap(g,w,d,t,lod)
    return
 }
 if(b.form==='sluice'){
    g.box(0,t*.5+.76,0,w+.052,t-1.52,d,p.stone,Tex.Blocks,w/3.64,.83,.75,1)
    for(let i=0;i<Math.floor(w/.28);i++)g.pin(-w*.5+i*.28+.14,.76,0,.078,1.52,.078,0x504d46)
 }else{
    g.box(0,ground*.5,0,w+.035,ground,d,p.stone,Tex.Blocks,w/(castle?3.77:2.48),ground/(castle?2.82:1.93),.8,1,1)
    const c=castle?0xbab0a0:0xd6c3a5
    g.box(0,(t+ground)*.5,0,w+.025,t-ground,d-.061,c,castle?Tex.Course:Tex.Brick,w/(castle?1.87:1.4),(t-ground)*.91,.93,1,3)
    g.pin(0,ground-.01,0,w,.126,d+.032,castle?p.slab:p.shadeStone,Tex.Granite,w*.33,1)
 }
 g.pin(0,t-.071,0,w+.08,.166,d+.238,castle?0xc0baac:0xc7b295)
 if(!castle&&lod===2){
   const n=Math.ceil(w/3.3)
   for(let j=0;j<=n;j++)g.pin((j/n-.5)*w,(t+ground)*.5,0,.115,t-ground,d+.013,0xb5997b,Tex.Granite)
 }
 cap(g,w,d,t,lod)
}
function halfArch(g:Brush,center:number,width:number,height:number,y:number,d:number,lod:Level,minor=false,brick=false,panel?:Tex,closed?:number){
 const r=width/2,h=height-r,n=lod===2?23:lod===1?13:7
 const grand=!minor&&(panel===Tex.SacredTurtle||panel===Tex.Phoenix||panel===Tex.DragonHorse)
 const border=minor?.199:grand?.625:.509
 const middle=Math.floor(n/2),angle=grand?keyWidth(center):Math.PI/(2*n)
 const start=Math.PI/2-angle
 const arc=(i:number)=>i<=middle?i*start/middle:Math.PI-(n-i)*start/middle
 const col=brick?0xc89f7d:0xe6d8c2,tex=brick?Tex.BrickRed:Tex.Blocks
 const ux=brick?1.843:3.7,vy=brick?1.261:2.65
 const point=(q:number,v:number,k=0):V3=>[center-(r+k)*cos(q),h+(r+k)*sin(q),v]
 const painted=panel!==undefined&&lod>0
 const t=d/2-vaultInset(d),ceiling=vaultBoard(height)
 if(painted){
   const l=center-r,k=center+r
   const end=closed===undefined?t:closed-.081
   g.quad([l,ceiling,-t],[k,ceiling,-t],[k,ceiling,end],[l,ceiling,end],wh,panel,.996,.996,1,1,.002,.002)
   for(const s of [-1,1]){
     g.pin(center,ceiling-.058,t*s,width,.151,.166,p.red2,Tex.Wood)
     g.pin(center+s*(r-.029),ceiling-.064,0,.144,.19,2*t,p.umber,Tex.Wood)
     g.pin(center+s*(r-.029),ceiling-.151,0,.129,.081,2*t,p.green)
   }
 }
 for(let i=0;i<n;i++){
   const a=arc(i),b=arc(i+1)
   const f=point(a,d/2),u=point(b,d/2),c=point(a,-d/2),e=point(b,-d/2)
   if(!painted)g.quad(f,u,e,c,i%3?0xc9b696:0xd4c3a7,Tex.Granite,.38,d*.27,.74,.74)
   else for(const s of [-1,1]){
     const l=point(a,t*s),k=point(b,t*s)
     const v=s*d/2
     g.quad(point(a,v),point(b,v),k,l,i%3?0xccb99f:0xe3d3b9,Tex.Granite,.38,.46,.88,.84)
     const j=g.count
     for(const q of [l,k,[k[0],ceiling,t*s],[l[0],ceiling,t*s]] as V3[])g.vertex(q,[0,0,-s],col,tex,q[0]/ux,q[1]/vy,.813)
     g.face(j,j+1,j+2,j+3)
   }
   for(const s of [-1,1]){
     const v=s*d/2,q=point(a,v),p2=point(b,v)
     const start=g.count
     for(const pt of [q,p2,[p2[0],y,v],[q[0],y,v]] as V3[]){
       g.vertex(pt,[0,0,s],col,tex,pt[0]/ux,pt[1]/vy)
     }
     g.face(start,start+1,start+2,start+3)
     if(!lod)continue
     const k=border,z=v+s*(minor?.057:.042)
     const A=point(a+.001,z),B=point(b-.001,z),C=point(b-.001,z,k),D=point(a+.001,z,k)
     if(i===middle&&grand&&s===1)archKey(g,center,height,z,lod===2)
     else g.quad(A,B,C,D,i%2?0xe3d6be:0xd9cdb8,Tex.Granite)
     g.quad(D,C,point(b,v,k),point(a,v,k),p.slab,Tex.Granite)
     g.quad(q,p2,B,A,p.slab,Tex.Granite)
   }
 }
 if(lod)for(const s of [-1,1]){
   for(const side of [-1,1]){
     const v=s*(d*.5+(minor?.031:.022)),u=center+side*(r+border*.5)
     g.box(u,h*.5,v,border,h,minor?.062:.041,p.stone,Tex.Blocks,.19,1.1,.76,1,1)
   }
   if(minor||closed!==undefined)continue
   // The inner face of each open leaf has iron straps and ranks of studs.
   const x=center+s*(r-.105)
   const offset=t-r*.5-.082,foot=grand?approach(offset+r*.5):0,tall=ceiling-.06-foot
   g.box(x,foot+tall*.5,offset,.167,tall,r,wh,Tex.RedPlanks,.167/r,1,.778,.952)
   leafIron(g,s,x-s*.084,foot,offset,r,tall,-s*Math.PI/2,lod===2)
 }
 if(closed!==undefined){
    const hh=minor?height:ceiling
    g.box(center,hh*.5,closed,width+.021,hh,.172,wh,minor?Tex.Door:Tex.RedPlanks,2,1,.864,.784,3)
    if(lod){
       g.pin(center,hh*.5,closed,.069,hh,.241,p.darkwood)
       for(const s of [-1,1]){
         if(!minor){
            leafIron(g,s,center+s*r*.5,0,closed+.086,r,hh,0,lod===2)
            for(let j=0;j<5;j++)g.pin(center+s*r*.5,hh*(.102+.204*j),closed-.127,r-.014,.172,.109,p.red2,Tex.Wood)
         }
         g.pin(center+s*r*.485,.41*hh,closed,r*.877,.118,.29,0x533725)
         g.ball(center+s*.184,hh*.386,closed-.177,.191,.191,.127,0x63523b)
       }
    }
 }
}
// 궁궐지에서 토담 속 월문과 북쪽 궁벽의 석조 월문을 구분한다.
export function moonGate(g:Brush,b:Building,lod:Level){
 const w=b.width,d=b.depth,fort=b.form==='postern',y=b.height-clamp(d*.214,.145,.53)-.07
 const [[,span,h]]=arches(b)
 if(fort){
    postern(g,b,h-span*.5,doorPlane(b),lod)
    return cap(g,w,d,b.height-.55,lod)
 }
 const pier=(w-span)*.5,col=0xc89f7d,tex=Tex.BrickRed
 for(const s of [-1,1]){
    const u=s*(w-pier)/2
    g.box(u,y*.5,0,pier,y,d,col,tex,pier/1.843,y/1.261,.87,1,3)
    if(lod)g.pin(u,.214,0,pier+.068,.427,d+.178,p.stone,Tex.Blocks,.27,.27)
 }
 halfArch(g,0,span,h,y,d,lod,true,true)
 g.pin(0,y-.057,0,w+.077,.144,d+.161,p.granite,Tex.Granite,w/2.41)
 cap(g,w,d,y,lod)
}
export function stoneGate(g:Brush,b:Building,lod:Level){
 const w=b.width,d=b.depth,a=w*.5,h=b.platform
 const gaps=arches(b)
 let u=-a
 function pier(x:number){
   const l=x-u
   g.box(u+l/2,h/2,0,l,h,d,0xe6d8c2,Tex.Blocks,l/3.7,h/2.65,.73,1,1)
   u=x
 }
 for(const [x,width,ht] of gaps){
   pier(x-width/2)
   const panel=b.name==='건춘문'?Tex.TwinDragon:b.name==='영추문'?Tex.Qilin:b.name==='신무문'?Tex.TwinTurtle:x<0?Tex.SacredTurtle:x>0?Tex.DragonHorse:Tex.Phoenix
   halfArch(g,x,width,ht,h,d,lod,false,false,panel,shutGate(b)?doorPlane(b):undefined)
   u=x+width/2
 }
 pier(a)
 g.box(0,h-.119,0,w+.19,.24,d+.23,p.stone,Tex.Granite,w/3,1)
 gateCrown(g,b,lod)
}
export function bridgeDeck(g:Brush,b:Building,lod:Level){
 if(b.area==='경회루')return lakeBridge(g,b,lod)
 const {width:w,length:d,surface,angle,wood,runs,slabs,rails}=bridge(b)
 if(b.name==='영제교')return yeongjegyo(g,b,lod)
 g.set(b.center[0],0,b.center[1],angle)
 if(wood)return buk?chwihyanggyo(g,b,lod):timberBridge(g,b,lod)
 if(!buk&&(b.name==='금천교'&&b.form!=='slab'||b.name==='옥천교')){
    // Two barrel vaults, sized to this channel. Exposed arch rings,
    // springing levels and the ends buried under the bank are estimates.
    const radius=b.name==='옥천교'?.917:b.form==='stoneArch'?1.835:1.36
    const centre=radius+.314,top=b.height-.23
    vaults(g,w,top,lod,centre,top-radius-.267,radius,d/2-.516)
 }
 crossing(g,lod,w,d,surface,runs,slabs,rails)
}

// Chwihyanggyo. The three pairs of piles are distinct from the much
// shorter X-braced railing panels. The four spans come from the plan.
function chwihyanggyo(g:Brush,b:Building,lod:Level){
 const {width:w,length:d,surface}=bridge(b)
 const n=b.survey!.panels!,pitch=d/n,half=d*.5
 const lime=0xf5f0df,cream=0xe7d9bc,cap=0xf7f4e4
 const point=(x:number,v:number,h=0):V3=>[x,surface(v)+h,v]
 const rail=w*.5-.061
 let pier=-half
 for(const length of b.grid[1].slice(0,-1)){
    pier+=length
    const y=surface(pier)
    g.pin(0,y-.414,pier,w+.093,.188,.203,cream,Tex.Wood,1.23,1)
    for(const side of [-1,1]){
       const top:V3=[side*(rail-.114),y-.411,pier]
       const bottom:V3=[side*b.survey!.pierSpan!*.5,-2.67,pier]
       g.beam(top,bottom,.192,.192,lime,'wood',Tex.Wood,1,2)
       if(lod===2){
          const a=(-.383-top[1])/(bottom[1]-top[1])
          g.beam([mix(top[0],bottom[0],a),-.383,pier],bottom,.203,.203,0x8f957c,'wood',Tex.Wood)
          g.pin(side*(rail-.076),y-.349,pier,.243,.312,.224,lime,Tex.Wood)
       }
    }
 }
 const beams=lod===2?[-rail+.067,-.631,0,.631,rail-.067]:[-rail+.067,rail-.067]
 for(let j=0;j<n;j++){
    const v=j*pitch-half,t=v+pitch
    for(const x of beams){
       g.beam(point(x,v,-.195),point(x,t,-.195),.13,.268,cream,'cube',Tex.Wood)
    }
    const count=lod===2?4:1
    for(let k=0;k<count;k++){
       const a=v+pitch*k/count,z=a+pitch/count
       const shade=.939+.055*Math.sin(j*2.93+k*1.74)
       const f=-w*.5,r=w*.5
       g.quad(point(f,z),point(r,z),point(r,a),point(f,a),tint(0xdab78b,shade),Tex.Wood,1.21,.55,1,.88,j*.19,k*.251)
       if(lod===2){
          g.pin(0,surface(a)+.0006,a,w,.002,.009,p.darkwood)
       }
       for(const x of [f,r]){
         g.quad(point(x,a,-.083),point(x,z,-.083),point(x,z),point(x,a),tint(0x906d54,shade),Tex.Wood,.159,.554,.72,1)
       }
    }
    for(const s of [-1,1]){
       const x=s*rail
       g.beam(point(x,v,.804),point(x,t,.804),.097,.075,cap,'cube',Tex.Wood)
       g.beam(point(x,v,.04),point(x,t,.04),.089,.071,cream,'cube',Tex.Wood)
       if(!lod)continue
       if(j)g.pin(x,surface(v)+.402,v,.091,.816,.079,lime,Tex.Wood)
       const a=v+.026,k=t-.026
       g.beam(point(x+.011,a,.076),point(x+.011,k,.768),.043,.046,lime,'cube',Tex.Wood)
       g.beam(point(x-.011,a,.768),point(x-.011,k,.076),.043,.046,cream,'cube',Tex.Wood)
       if(lod===2){
          g.pin(x,surface(v)+.753,v,.102,.051,.107,cream,Tex.Wood)
          g.beam(point(x,v,.778),point(x,t,.778),.112,.018,cream,'cube',Tex.Wood)
          g.beam(point(x,v,.851),point(x,t,.851),.081,.026,cap,'cube',Tex.Wood)
       }
    }
 }
 for(const s of [-1,1]){
    // Stone abutments lie partly under the timber deck. Both ends have
    // square newels, with flat shoulders and a stepped top.
    const z=s*half
    g.box(0,-.248,z,w+.657,.819,.649,p.stone,Tex.Blocks,1.49,1.39)
    g.box(0,.191,z,w+.711,.096,.722,p.granite,Tex.Granite)
    g.box(0,.12,z,w,.231,.042,p.cedar,Tex.Wood,2,1)
    for(const k of [-1,1]){
       const x=k*rail
       timberEnd(g,x,z,lod)
    }
 }
 // Inner stone path between the island abutment and the north stair.
 const end=half+8.03
 for(let i=0;i<17;i++){
   const v=mix(half,end,i/17),size=(end-half)/17
   for(let s=0;s<3;s++){
      g.box((s-1)*.61,.211,v+size*.5,.604,.093,size-.006,tint(0xc5b397,.949+.034*Math.sin(s+6.61*i)),Tex.Granite)
   }
 }
 g.box(0,.063,-half-.461,w+.373,.126,.533,p.stone,Tex.Granite)
}
