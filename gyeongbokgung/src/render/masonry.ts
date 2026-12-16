import {at,clamp,mix,rad,tau,type Building,type V3} from '../plan'
import {arches,bridge,doorPlane,shutGate,vaultBoard,vaultInset,type Ramp} from '../sections'
import {drive} from './woldae'
import {yeongjegyo} from './yeongje'
import {gateCrown} from './fortress'
import {lakeBridge} from './lakeside'
import {terraceStair} from './terrace'
import {Brush} from './brush'
import {Tex,paint as p,tint} from './paint'
import {type Level} from './roofs'

export const wh=0xffffff
const abs=Math.abs,sin=Math.sin,cos=Math.cos
// Square stone pier, rounded plinth, large flat cap, and a seated beast facing +z.
export function beast(g:Brush,x:number,y:number,z:number,k:number,col:number,full=true,dir=1){
 function ball(u:number,v:number,w:number,l:number,h:number,d:number,c=col){
   g.ball(x+u*k,y+v*k,z+w*k*dir,l*k,h*k,d*k,c,Tex.Granite)
 }
 ball(0,.54,-.05,.75,.89,1.19)
 ball(0,.75,.27,.75,.84,.66)
 ball(0,1.02,.36,.82,.65,.59)
 ball(0,.95,.62,.49,.34,.32,tint(col,.95))
 for(const s of [-1,1]){
   ball(s*.22,.29,.266,.28,.54,.29)
   ball(s*.24,.27,-.33,.32,.49,.391)
   ball(s*.22,.12,.4,.299,.23,.352,tint(col,.93))
   if(full){
    ball(s*.34,1.25,.26,.18,.31,.22)
    ball(s*.196,1.103,.611,.174,.144,.128,tint(col,.74))
    ball(s*.2,1.112,.668,.08,.08,.05,tint(col,.39))
    ball(s*.086,1.017,.758,.06,.04,.04,tint(col,.41))
    for(let j=0;j<4;j++)ball(s*.37,.79+j*.105,.193,.132,.183,.24,tint(col,.91))
   }
 }
 if(full){
   ball(0,1.34,.32,.174,.39,.174)
   ball(.09,.62,-.63,.19,.37,.18)
   ball(-.1,.748,-.63,.25,.23,.18)
   ball(0,.866,.727,.33,.032,.09,tint(col,.48))
   ball(0,.81,.68,.35,.106,.143)
 }
}
export function stoneRail(g:Brush,x:number,y:number,z:number,w:number,lod:Level,side=false){
 if(w<.35)return
 const n=Math.max(1,Math.round(w/1.8)),d=w/n,post=p.stone
 if(!lod){
   if(side)g.box(x,y+.53,z,.12,.22,w,post)
   else g.box(x,y+.53,z,w,.22,.12,post)
   return
 }
 const point=(u:number,v:number):V3=>side?[x,y+v,z+u]:[x+u,y+v,z]
 g.beam(point(-w*.5,.082),point(w*.5,.082),.21,.16,p.granite)
 for(let i=0;i<=n;i++){
    const u=i*d-w*.5
    const [a,_,b]=point(u,0)
    g.part(lod===2?'oct':'cube',a,y+.45,b,.24,.83,.24,post,Tex.Granite)
    g.pin(a,y+.173,b,.31,.23,.31,p.stone,Tex.Granite)
    if(lod===2){
      g.part('oct',a,y+.802,b,.291,.078,.291,post,Tex.Granite)
      g.ball(a,y+.91,b,.24,.215,.24,post,Tex.Granite)
    }
    if(i===n)break
    g.beam(point(u,.652),point(u+d,.652),.169,.169,post,lod===2?'wood':'cube',Tex.Granite)
    g.beam(point(u,.33),point(u+d,.33),.156,.103,post)
    if(lod===2){
      g.pin(...point(u+d*.5,.486),.125,.257,.125,p.stone,Tex.Granite)
      g.ball(...point(u+d*.5,.392),.237,.141,.237,p.stone)
      g.ball(...point(u+d*.5,.581),.198,.1,.198,p.stone)
    }
 }
}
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
 for(let j=0;j<n;j++){
   const d=l/n,y=y0+h*(1-j/n)
   const gap=kind==='tablet'?1.064:0,dx=gap?(w-gap)/2:w
   for(const u of gap?[-(dx+gap)/2,(dx+gap)/2]:[0]){
      g.pin(u,(y+y0)*.5,d*(j+.5),dx,y-y0,d+.01,p.stone,Tex.Granite,dx*.42,.63)
      if(lod===2)g.pin(u,y-.017,d*(j+1),dx,.043,.06,p.slab)
   }
 }
 if(kind==='jagyeong'){
   const u=w*.5+.084,v=l-.142
   g.pin(u,.435,v,.439,.87,.51,p.stone,Tex.Granite)
   g.pin(u,.863,v,.601,.137,.661,p.slab,Tex.Granite)
   g.pin(u,.944,v,.522,.05,.596,p.stone,Tex.Granite)
   beast(g,u,.96,v,.395,p.stone,lod===2)
   if(lod===2)for(let j=0;j<n;j++)for(const s of [-1,1]){
       g.pin(s*(w*.5-.088),y1-j*h/n-.118,l*(j+.5)/n,.167,.23,l/n+.04,p.slab,Tex.Granite)
   }
 }
 if(kind==='tablet'){
   const foot=y0+h/n+.023,head=y1+.044
   g.quad([-.545,foot,l],[.545,foot,l],[.545,head,0],[-.545,head,0],0xece4d3,Tex.Carving)
   g.pin(0,(foot+y0)*.5,l,1.091,foot-y0,.058,p.stone,Tex.Granite)
   for(const s of [-1,1]){
     const u=(w*.5-.199)*s
     g.beam([s*.537,foot-.069,l],[s*.537,head-.069,0],.06,.168,p.slab,'cube',Tex.Granite)
     g.beam([u,y0+.143,l],[u,y1+.102,0],.407,.398,p.stone,'cube',Tex.Granite)
     g.pin(u,y0+.195,l-.085,.434,.421,.409,p.slab,Tex.Granite)
     // A pair of small carved animals facing out from the cheek stones.
     g.beam([u,foot+.112,l*.789],[u,head+.02,.102],.339,.241,p.stone,'wood',Tex.Granite)
     beast(g,u,foot+.108,l*.837,.352,p.stone,lod===2)
   }
   return
 }
 if(kind==='plain'||kind==='jagyeong')return
 function curb(u:number){
   g.beam([u,y0+.121,l],[u,y1+.122,0],.22,.295,p.stone,'cube',Tex.Granite)
   if(lod===2&&kind!=='landing'&&kind!=='sill'){
     g.pin(u,y0+.289,l,.325,.576,.42,p.stone,Tex.Granite)
     g.ball(u,y0+.523,l+.05,.31,.222,.32,p.stone,Tex.Granite)
     if(h>.75){
       g.beam([u,y0+.446,l],[u,y1+.665,0],.137,.137,p.stone,'wood')
       g.pin(u,y1+.301,0,.203,.69,.203,p.stone)
       beast(g,u,y1+.638,0,.443,p.stone,false)
     }
   }
 }
 for(const side of [-1,1])curb(side*(w*.5-.098))
}
export function cap(g:Brush,w:number,d:number,y:number,lod:Level,col=p.tile){
 const h=clamp(d*.214,.145,.53)
 const a=w*.5+.075,hf=d*.5+.192
 for(const s of [-1,1]){
   g.quad([-a,y,s*hf],[a,y,s*hf],[a,y+h,0],[-a,y+h,0],col,Tex.Roof,w/.785,d*.51)
   if(lod)g.quad([-a,y-.118,s*hf],[a,y-.118,s*hf],[a,y,s*hf],[-a,y,s*hf],0xaaa99e,Tex.TileEnd,w/.785)
   g.tri([a*s,y,-hf],[a*s,y,hf],[a*s,y+h,0],p.clay,Tex.Plaster)
 }
 if(lod)g.pin(0,y+h,0,w+.18,.114,.21,0x54575a,Tex.Roof,w*.56,1)
}
export function wall(g:Brush,b:Building,lod:Level){
 const w=b.width,d=b.depth,h=b.height
 if(b.form==='revetment'){
   g.box(0,h*.5,0,w+.045,h,d,p.slab,Tex.Blocks,w/2.61,h/1.45,.86,1,1)
   return
 }
 if(b.form==='spring'){
   g.box(0,h*.5,0,w+.12,h,d,0xcab99f,Tex.Blocks,w/1.328,h/1.46,.74,1,1)
   if(lod)for(let j=0;j<5;j++)for(let i=0;i<Math.ceil(w/.38);i++){
      const n=Math.ceil(w/.38),u=w/n,k=Math.sin(i*93.15+j*7.17)
      g.pin(u*(i+.5-.5*n)+.04*k,.36*j+.166,0,u*.969,.346,d+.058+k*.05,tint(0xc6b79d,1+k*.076),Tex.Granite)
   }
   return
 }
 const castle=b.form==='fortress'||b.form==='sluice',flower=b.form==='flower'
 const t=castle?h-.55:h-.21
 const ground=castle?t-1.09:t*.32
 if(!lod){
    g.box(0,t*.5,0,w+.081,t,d,castle?0xdbcbb7:flower?0xd8916a:0xc7b495,castle?Tex.Blocks:Tex.Brick,w/3.3,t*.41,.83,1,3)
    g.box(0,t+.035,0,w+.16,.322,d+.3,p.tile,Tex.Roof,w/.93,.65,1,1,1)
    return
 }
 if(b.form==='sluice'){
    g.box(0,t*.5+.76,0,w+.052,t-1.52,d,p.stone,Tex.Blocks,w/3.64,.83,.75,1)
    for(let i=0;i<Math.floor(w/.28);i++)g.pin(-w*.5+i*.28+.14,.76,0,.078,1.52,.078,0x504d46)
 }else{
    g.box(0,ground*.5,0,w+.035,ground,d,p.stone,Tex.Blocks,w/(castle?3.77:2.48),ground/(castle?2.82:1.93),.8,1,1)
    const c=castle?0xbab0a0:flower?0xfff3e4:0xd6c3a5
    g.box(0,(t+ground)*.5,0,w+.025,t-ground,d-.061,c,flower?Tex.FlowerWall:castle?Tex.Course:Tex.Brick,w/(castle?1.87:1.4),flower?1:(t-ground)*.91,.93,1,3)
    g.pin(0,ground-.01,0,w,.126,d+.032,castle?p.slab:p.shadeStone,Tex.Granite,w*.33,1)
 }
 g.pin(0,t-.071,0,w+.08,.166,d+.238,castle?0xc0baac:0xc7b295)
 if(!castle&&lod===2){
   const n=Math.ceil(w/3.3)
   for(let j=0;j<=n;j++)g.pin((j/n-.5)*w,(t+ground)*.5,0,.115,t-ground,d+.013,0xb5997b,Tex.Granite)
   if(flower)for(const side of [-1,1]){
     const slots=Math.max(1,Math.round(w/1.151))
     const main=b.id==='자경전꽃담-4'&&side>0
     const fields=[Tex.Plum,Tex.Bamboo,Tex.Pine,Tex.Crane]
     for(let i=0;i<slots;i++){
        const x=((i+.5)/slots-.5)*w,a=side*(d*.5+.017),u=w/slots*.491,v=ground+.276,y=t-.31
        const motif=main||i%2?i%4===0?Tex.TurtleShell:i%2?Tex.Key:Tex.FlowerWall:fields[(i/2+(side<0?2:1))%4]
        if(motif===Tex.FlowerWall)continue
        const c=motif===Tex.Key?0xe2b586:0xfff3dd
        g.quad([x-u,v,a],[x+u,v,a],[x+u,y,a],[x-u,y,a],c,motif)
        for(const s of [-1,1])g.pin(x+s*u,(v+y)*.5,a,.025,y-v,.047,0xc19471,Tex.Granite)
     }
   }
 }
 cap(g,w,d,t,lod)
}
function halfArch(g:Brush,center:number,width:number,height:number,y:number,d:number,lod:Level,minor=false,brick=false,panel?:Tex,closed?:number){
 const r=width/2,h=height-r,n=lod===2?23:lod===1?13:7
 const border=minor?.199:.423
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
   const a=i*Math.PI/n,b=(i+1)*Math.PI/n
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
       g.vertex(pt,[0,0,1],col,tex,pt[0]/ux,pt[1]/vy)
     }
     g.face(start,start+1,start+2,start+3)
     if(!lod)continue
     const k=border*(i===Math.floor(n/2)?1.26:1.014),z=v+s*(minor?.057:.127)
     const A=point(a+.001,z),B=point(b-.001,z),C=point(b-.001,z,k),D=point(a+.001,z,k)
     g.quad(A,B,C,D,i%2?0xe8dcc4:0xd4c5ad,Tex.Granite)
     g.quad(D,C,point(b,v,k),point(a,v,k),p.slab,Tex.Granite)
     g.quad(q,p2,B,A,p.slab,Tex.Granite)
   }
 }
 if(lod)for(const s of [-1,1]){
   for(const side of [-1,1]){
     const v=s*(d*.5+(minor?.031:.073)),u=center+side*(r+border*.5)
     g.box(u,h*.5,v,border,h,minor?.062:.132,p.stone,Tex.Blocks,.19,1.1,.76,1,1)
   }
   if(minor||closed!==undefined)continue
   // The inner face of each open leaf has iron straps and ranks of studs.
   const x=center+s*(r-.105)
   const tall=ceiling-.06,offset=t-r*.5-.082
   g.box(x,tall*.5,offset,.167,tall,r,wh,Tex.Door,.167/r,1,.75,.952)
   for(let j=0;j<=4;j++){
      const y=(.068+j*.22)*tall
      g.pin(x-s*.089,y,offset,.061,.094,r+.03,0x4a3a2f)
      if(lod===2)for(let k=0;k<9;k++)g.ball(x-s*.127,y+.007,offset+r*(k-4)/9,.066,.081,.081,0x87765a)
   }
   g.pin(x-s*.082,tall*.5,offset-r*.48,.079,tall,.062,0x6a3b2c)
 }
 if(closed!==undefined){
    const hh=minor?height:ceiling
    g.box(center,hh*.5,closed,width+.021,hh,.172,wh,Tex.Door,2,1,.864,.784,3)
    if(lod){
       g.pin(center,hh*.5,closed,.069,hh,.241,p.darkwood)
       for(const s of [-1,1]){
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
 const pier=(w-span)*.5,col=fort?0xe6d8c2:0xc89f7d,tex=fort?Tex.Blocks:Tex.BrickRed
 for(const s of [-1,1]){
    const u=s*(w-pier)/2
    g.box(u,y*.5,0,pier,y,d,col,tex,pier/(fort?3.7:1.843),y/(fort?2.65:1.261),.87,1,3)
    if(lod)g.pin(u,.214,0,pier+.068,.427,d+.178,p.stone,Tex.Blocks,.27,.27)
 }
 halfArch(g,0,span,h,y,d,lod,true,!fort,undefined,fort?doorPlane(b):undefined)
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
 const {width:w,length:d,surface,angle,wood}=bridge(b)
 if(b.name==='영제교')return yeongjegyo(g,b,lod)
 g.set(b.center[0],0,b.center[1],angle)
 if(wood)return chwihyanggyo(g,b,lod)
 const n=lod===2?14:6,l=d/n
 for(let i=0;i<n;i++){
   const v=i*l-d*.5,t=v+l,y=surface(v),j=surface(t)
   const a:V3=[-w/2,j,t],c:V3=[w/2,j,t],e:V3=[w/2,y,v],f:V3=[-w/2,y,v]
   g.quad(a,c,e,f,p.stone,Tex.Paving,w*.38,l*.3,1,1,0,t*.3)
   for(const s of [-1,1]){
     const x=s*w*.5
     g.quad([x,y-.203,v],[x,j-.203,t],[x,j,t],[x,y,v],p.slab,Tex.Granite)
   }
 }
 if(lod)for(const s of [-1,1]){
   const u=s*(w/2-.108)
   stoneRail(g,u,b.height,0,d-.28,lod,true)
 }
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
          g.pin(x,surface(v)+.753,v,.111,.052,.126,cream,Tex.Wood)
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
       g.pin(x,.707,z,.152,1,.159,lime,Tex.Wood)
       if(lod){
          g.pin(x,.29,z,.178,.168,.188,cream,Tex.Wood)
          g.pin(x,1.177,z,.18,.066,.187,cream,Tex.Wood)
          g.pin(x,1.218,z,.132,.041,.133,lime,Tex.Wood)
       }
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
