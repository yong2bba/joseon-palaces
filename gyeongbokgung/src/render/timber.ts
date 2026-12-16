import {at,clamp,hash,known,rad,span,type Building,type V3} from '../plan'
import {columnD,facade,roofSpan,isStoneGate,stepsById,towerStair} from '../sections'
import {Brush} from './brush'
import {paint as p,Tex,plaque,tint} from './paint'
import {beast,stair,stoneGate,wh} from './masonry'
import {squarePost,banquetGallery} from './banquet'
import {isPlain,tabletLayout,tabletHeight,royalTablet} from './tablet'
import {interlocked} from './dapo'
import {audienceFace} from './audience'
import {gateTower,passageLintels} from './gate-joinery'
import {chamber,chamberBase,chamberFace,chamberPost} from './chambers'
import {rearBase,rearFace,raisedRoom,woodenBrackets} from './heungbok'
import {kitchenFront} from './kitchen'
import {officeFace,stalls,storeFace} from './stores'
import {outerWall,raisedBay,foldingDoors,homeSupports,homeTablet,westPassage} from './residence'
import {overhang,roof,type Level} from './roofs'
type Mode='passage'|'hall'|'upper'|'gallery'|'shed'|'open'|'banquet'|'loft'
type Frame={x:number[],z:number[],base:number,crown:number,eave:number,mode:Mode,sign?:boolean,refined?:boolean}
const abs=Math.abs,min=Math.min,max=Math.max
export function frontage(g:Brush,b:Building,w:number,d:number,side:number){
 const v=side%2,dir=side>=2?-1:1
 const [x,z]=at(b,v?dir*w/2:0,v?0:dir*d/2)
 g.set(x,0,z,b.orientation*rad+side*Math.PI/2)
}
export function sign(g:Brush,b:Building,y:number,z:number,w:number,lod:Level,x=0){
 if(b.survey?.tablet)return royalTablet(g,b,x,y,z,lod)
 const t=plaque(b.signboard??b.hanja)
 if(!lod||!t)return
 const h=tabletHeight(b,w)
 g.pin(x,y,z-.022,w+(b.form==='library'?.039:.106),h+.081,.122,b.form==='library'?p.umber:p.darkwood,Tex.Wood)
 g.quad([x-w/2,y-h/2,z+.063],[x+w/2,y-h/2,z+.063],[x+w/2,y+h/2,z+.063],[x-w/2,y+h/2,z+.063],wh,t.tex,t.u,t.v,1,1,t.u0,t.v0)
 if(lod===2)for(const s of [-1,1]){
    if(b.form==='library'){
       g.pin(x+w*.399*s,y+.263,z*.481,.083,.106,z*.915,p.deep)
       g.pin(x,y+h*.501*s,z+.029,w+.054,.033,.077,0xa67d47)
       continue
    }
    g.pin(x+w*.45*s,y,z-.079,.071,h+.219,.143,p.red2)
    g.pin(x,y+h*.5*s,z+.049,w+(b.id==='복회당'?.106:.124),b.id==='복회당'?.021:.047,.044,p.gold)
 }
}
export function balustrade(g:Brush,w:number,y:number,z:number,lod:Level,wood=false,low=false){
 const col=wood?p.darkwood:p.red2,cap=wood?p.cedar:0xc9563e,h=low?.52:.839
 const n=Math.max(1,Math.round(w/.292))
 if(!lod){g.box(0,y+h*.384,z,w,h*.768,.11,col);return}
 g.pin(0,y+.145,z,w,.256,.102,col)
 g.quad([-w/2,y+.06,z+.063],[w/2,y+.06,z+.063],[w/2,y+.268,z+.063],[-w/2,y+.268,z+.063],wood?0x926342:wh,wood?Tex.Wood:Tex.Eave,n*.38)
 g.pin(0,y+h,z,w,.103,.12,cap)
 g.pin(0,y+h*.765,z,w,.06,.097,col)
 const count=lod===1?Math.ceil(w/.893):n
 for(let j=0;j<=count;j++){
    const x=(j/count-.5)*w,post=j%6===0||j===count,s=post?.114:.059
    g.pin(x,y+h*.53,z,s,h*1.02,s,col)
    if(post&&lod===2){
      g.ball(x,y+h+.119,z,.139,.162,.139,cap)
      g.pin(x,y+h+.049,z,.157,.063,.157,col)
    }else if(lod===2&&!wood)g.pin(x,y+h*.49,z,.091,.116,.092,0x6b9b84)
 }
}
export function platform(g:Brush,b:Building,lod:Level){
 const {r,t,bw,bd}=facade(b)
 const h=r-t
 const gate=b.structure==='gate'
 if(b.form==='cloister'){
   const full=b.bays[1]===2
   g.box(0,r*.5,0,bw,r,bd,p.stone,Tex.Blocks,bw/3.95,.22)
   g.floor(0,r+.002,0,bw,bd,full?0xe4e2cb:0xc8c6ba,full?Tex.Paving:Tex.BlackBrick,bw/3.75,bd/3.68)
   if(lod){
     const side=b.orientation===0?-1:1
     g.box(0,r-.063,side*(bd/2-.08),bw,.132,.349,p.granite,Tex.Granite,bw*.714)
     for(const x of span(b.grid[0]))for(const z of [-b.depth/2,b.depth/2]){
        g.pin(x,r+.06,z,.632,.129,.632,0xd9ccb7,Tex.Granite)
     }
   }
   return
 }
 if(b.form==='covered'){
   g.box(0,r/2,0,bw,r,bd,p.granite,Tex.Granite,bw*.3)
   g.floor(0,r+.002,0,bw,bd,0xf3f3eb,Tex.BlackBrick,bw/2.58,bd/2.58)
   return
 }
 if(b.form==='waterside'){
   // Raised sill and stone piers over the stream at either end of Yeongjegyo.
   for(const u of span(b.grid[0]))for(const v of span(b.grid[1])){
      g.pin(u,-.886,v,.508,2.69,.502,p.granite,Tex.Granite)
      if(lod)g.pin(u,.386,v,.67,.135,.635,p.stone,Tex.Granite)
   }
   g.box(0,r-.127,0,bw,.254,bd,p.red2,Tex.Wood,bw/2.2)
   return
 }
 if(!gate&&h<.005)return
 g.box(0,t+h*.5,0,bw,h,bd,p.stone,Tex.Blocks,bw/3.12,h/1.96,.8,1,3)
 g.floor(0,r,0,bw,bd,p.stone,Tex.Paving,bw/3.07,bd/3.35)
 if(h>.24&&lod>0){
   g.pin(0,r-min(.093,h*.24),0,bw+.122,min(.185,h*.48),bd+.125,0xe1d6bf,Tex.Granite,bw*.42,1)
   if(h>.62)g.pin(0,t+.095,0,bw+.085,.183,bd+.088,p.granite,Tex.Granite,bw*.33,1)
 }
 if(lod>0)for(const s of stepsById.get(b.id)!)stair(g,s,lod)
 g.origin(b)
}
export function column(g:Brush,x:number,z:number,r:number,h:number,d:number,plain:boolean,lod:Level,square=false,rich=false,upstairs=false){
 const stone=upstairs?0:clamp(d*.49,.095,.288),c=plain?p.cedar:p.red
 g.part(square?'cube':lod===2?'pillar':'roll',x,r+h/2+stone*.24,z,d,h-stone*.41,d,c,Tex.Post)
 if(!upstairs&&(lod===2||rich)){
    g.part(square?'cube':'oct',x,r+stone*.42,z,d*1.423,stone*.896,d*1.423,p.slab,Tex.Granite)
    g.part(square?'cube':'oct',x,r+stone*.892,z,d*1.196,stone*.33,d*1.196,p.stone,Tex.Granite)
 }
 if(lod===2&&!plain&&rich){
    g.part('roll',x,r+h-.36*d,z,1.018*d,d*1.06,1.018*d,wh,Tex.Eave,1)
    g.part('roll',x,r+stone+.052,z,1.03*d,.101,1.03*d,p.red2,Tex.Wood)
 }
}
export function supports(g:Brush,b:Building,xs:number[],w:number,hi:number,eave:number,c:number,lod:Level,plain:boolean,omitEnds:boolean){
 if(b.form==='geon'||b.form==='wing')return homeSupports(g,b,xs,w,hi,eave,lod,omitEnds)
 if(plain&&b.bracket==='ikgong'&&raisedRoom(b))return woodenBrackets(g,b,xs,w,hi,eave,c,lod,omitEnds)
 const stud=!!b.survey?.daechong,rich=b.bracket==='dapo',naked=plain||b.bracket==='plain',H=eave-hi
 if(rich&&!naked&&b.tier==='A')return interlocked(g,b,xs,w,hi,eave,c,lod,omitEnds)
 const scale=clamp(c/.48,.48,1.347),t=.289*scale,a=plain?p.darkwood:p.red2
 g.box(0,hi-t*.129,0,w+c,t*1.38,c*1.061,plain?p.cedar:wh,plain?Tex.Wood:Tex.Beam,w/(rich?2.6:1.99),1)
 g.box(0,(hi+eave)*.5,-c*.241,w+c,H,c*.83,naked&&!stud?a:wh,naked&&!stud?Tex.Wood:Tex.Eave,w*.721,rich?3:1.1,.89,.63,3)
 if(!lod)return
 const z=naked?.16:rich?clamp(c*1.75,.296,1.2):c*.978
 if(!naked){
    g.pin(0,hi-.226*scale,.064,w+c*.974,t*.303,c*1.182,p.red)
    if(lod===2||b.tier==='A'){
       g.box(0,eave-.492*scale,z*.74,w+1.16*z,t,z*.88,wh,Tex.Eave,w*.57,1)
       if(rich)g.box(0,hi+.475*H,z*.439,w+.97*z,.34*scale,z*.67,wh,Tex.Beam,w*.466,1)
    }
 }
 if(b.tier==='A'&&!naked||stud){
    for(let i=1;i<xs.length;i++){
       const l=xs[i-1]+c*.493,r=xs[i]-c*.493
       const face=c*.556,base=hi-t*.768
       g.quad([l,base,face],[r,base,face],[r,base+t*1.23,face],[l,base+t*1.23,face],wh,Tex.HeadBeam)
       if(rich){
         const y=base+t*1.263
         g.box((l+r)/2,y+.411*t,face-.041,r-l,.834*t,.138,wh,Tex.HeadBeam)
       }
    }
 }
 const postAt=(x:number,atColumn:boolean)=>{
   const dh=min(H*.884,rich?2.166:.984)
   if(dh<.15)return
   if(naked){
     if(lod===2&&stud){
        // The mu-ikgong frame at Bihyeongak has a painted post head,
        // beam end and bolster without a projecting wing.
        g.box(x,hi+dh*.198,c*.477,c*1.387,dh*.527,c*1.676,wh,Tex.CloudArm)
        g.box(x,hi+dh*.559,c*.73,c*1.04,dh*.374,c*2.03,wh,Tex.SquareEnd)
        g.pin(x,hi+dh*.424,c*.473,c*1.714,dh*.141,c*1.59,p.green,Tex.Wood)
     }else if(lod===2)g.pin(x,hi+H*.22,z*.534,c*1.422,H*.51,c*2.07,a)
     return
   }
   const w=scale*(rich?1.216:1.014)
   if(lod===1&&b.tier!=='A'){
     g.pin(x,hi+dh*.49,z*.502,w*.534,dh*.98,z*1.971,p.verdigris)
     return
   }
   g.part(rich?'bracket':'step',x,hi+dh*.536,z*.629,w,dh,z*2.21,atColumn?wh:0xfaf4ea)
   if(lod===2&&atColumn&&b.tier==='A'){
     g.box(x,hi-.147*dh,z*.299,w*.201,.275*dh,z*1.19,wh,Tex.ScrollEnd)
     g.beam([x,hi-.212*dh,z*.456],[x,hi+.065*dh,z*1.061],w*.136,.113,p.green)
   }
 }
 for(let i=0;i<xs.length;i++){
   if(!omitEnds||i&&i<xs.length-1)postAt(xs[i],true)
   if(rich&&i>0){
     const n=b.form==='stacked'&&b.structure==='gate'&&!omitEnds?4:clamp(Math.round((xs[i]-xs[i-1])/1.593),2,5)
     for(let j=1;j<n;j++)postAt(xs[i-1]+(xs[i]-xs[i-1])*j/n,false)
   }
 }
}
function openings(g:Brush,b:Building,xs:number[],y0:number,hi:number,c:number,lod:Level){
 const h=hi-y0
 const major=b.form==='stacked'
 if(major)passageLintels(g,b,xs,y0,hi,c,lod)
 const wt=major?.177:.116
 const wood=isPlain(b)
 for(let i=1;i<xs.length;i++)for(const s of [1,-1]){
   const x=xs[i-(s>0?0:1)]-s*c*.536
   const w=min((xs[i]-xs[i-1]-c)*.47,b.depth*.5-.092)
   const z=-w*.476
   if(w>0){
     g.box(x,y0+h*.473,z,wt,h*.946,w,wood?p.cedar:wh,wood?Tex.Wood:Tex.Door,wt/w,1,.79,.916)
     if(lod===2){
       for(let j=0;j<4;j++)g.pin(x-s*.487*wt,y0+(.074+.264*j)*h,z,.078,.089,w,0x5b3630)
       g.ball(x-s*.1,y0+h*.45,z-.21,.09,.15,.113,p.gold)
     }
   }
 }
 for(const x of xs)g.pin(x,y0+h*.5,0,c*.72,h,b.depth+.18,wood?p.darkwood:p.rust,Tex.Wood)
}
// Viewed from the courtyard, the three outer bays carry raised sills
// and four short lattice leaves. The two bays of the hall are set back.
function hyeopgilFront(g:Brush,xs:number[],base:number,crown:number,lod:Level){
 const jade=0x3b776b
 for(let i=0;i<5;i++){
    const l=xs[i],r=xs[i+1],m=(l+r)/2,w=r-l,hall=i===1||i===2,z=hall?-.653:-.083
    const face=(x:number,w:number,low:number,top:number,tone:number,tex:Tex,u:number,depth:number)=>{
       g.quad([x-w/2,low,depth],[x+w/2,low,depth],[x+w/2,top,depth],[x-w/2,top,depth],tone,tex,u,1,1,.833)
    }
    face(m,w,base,crown,p.red2,Tex.Wood,2,z-.059)
    if(!hall){
       const bottom=base+.551,head=crown-.627
       face(m,w-.421,bottom,head,wh,Tex.ShrineLeaf,4,z)
       face(m,w-.422,head+.14,crown-.169,0x719591,Tex.Diamond,5,z)
       face(m,w-.433,base+.14,bottom-.152,0xb1decf,Tex.Sill,1.5,z)
       if(!lod)continue
       for(const t of [bottom-.047,head+.066])g.pin(m,t,z+.012,w,.106,.143,p.red2,Tex.Wood)
       for(let j=1;j<4;j++)g.pin(l+.21+(w-.42)*j*.25,(head+bottom)*.5,z+.02,.059,head-bottom,.071,j===2?p.deep:jade)
       continue
    }
    g.box(m,base+.053,z*.419,w,.119,-z+.31,p.red2,Tex.Wood)
    g.box(m,crown-.128,z*.445,w,.257,-z+.171,p.darkwood,Tex.Wood)
    for(const x of [l,r]){
      if(x!==xs[2])g.box(x,(crown+base)*.5,z*.5,.153,crown-base,-z,p.umber,Tex.Wood)
    }
    const width=(w-.193)*.25,y=base+.221,hi=crown-.297
    for(let j=0;j<4;j++){
       const x=m+width*(j-1.5)
       face(x,width,base+.111,hi+.018,0x33655c,Tex.Wood,1,z)
       face(x,width-.103,y+.423,hi-.066,0x93b7ad,Tex.GreenLeaf,1,z+.021)
       if(!lod)continue
       g.pin(x,y+.222,z+.013,width-.136,.286,.044,jade)
       g.pin(x,y+.212,z+.041,width-.211,.211,.023,0x4e877c,Tex.Wood)
       if(lod===2)for(const k of [-1,1]){
         g.ball(x+k*(width*.5-.039),y+1.067,z+.044,.047,.109,.031,0x302721)
       }
    }
    if(lod){
       g.pin(m,crown-.231,.015,w-.243,.037,.044,0x84967c)
       g.pin(m,crown-.11,.017,w,.169,.158,p.deep,Tex.Wood)
    }
 }
}
function infill(g:Brush,b:Building,f:Frame,xs:number[],side:number,lod:Level,plain:boolean,diam:number){
 const {mode,base,crown}=f,back=side===2,head=side===0,lateral=side%2!==0
 const h=crown-base,w=xs[xs.length-1]-xs[0],hero=b.tier==='A',gallery=mode==='gallery'
 const court=b.form==='cloister'
 if(mode==='passage'&&!lateral||mode==='open')return
 if(gallery&&court&&side===(b.orientation===0?2:0))return
 if(raisedRoom(b)||b.form==='rearRange')return rearFace(g,b,xs,side,base,crown,lod)
 if(b.form==='kitchen'||b.form==='cookRange')return kitchenFront(g,b,xs,side,base,crown,lod)
 if(b.form==='office')return officeFace(g,b,xs,side,base,crown,lod,plain)
 if(b.form==='stable'&&head)return stalls(g,b,xs,base,crown,lod)
 if(b.form==='stable'||b.form==='carriage'||b.form==='keeper'||b.form==='store')return storeFace(g,b,xs,side,base,crown,lod)
 if(mode==='banquet')return banquetGallery(g,xs,base,crown,lod)
 if(chamber(b))return chamberFace(g,b,xs,side,base,crown,lod)
 if(!lateral&&gallery&&(b.area==='자경전'&&b.existence==='restored'||b.form==='twinRange')){
    // A high masonry skirt faces out. Paper doors face the vessels
    // and the great hall on the courtyard side of Mansemun.
    const court=b.orientation===0?back:head
    const sill=base+(court?.372:h*.523),high=crown-.311,plinth=base+h*.334
    const panel=(l:number,r:number,lo:number,hi:number,z:number,c:number,t:Tex,u=1)=>{
      g.quad([l,lo,z],[r,lo,z],[r,hi,z],[l,hi,z],c,t,u,1,.94,.899)
    }
    if(!court){
       panel(-w/2,w/2,base,plinth,.171,p.stone,Tex.Blocks,w/3.109)
       panel(-w/2,w/2,plinth,sill,.171,0xb5a993,Tex.Brick,w/1.865)
       if(lod)g.pin(0,sill-.008,.158,w,.12,.109,p.stone,Tex.Granite,w*.409)
    }
    for(let j=0;j<xs.length-1;j++){
       const l=xs[j],r=xs[j+1],d=r-l,t=court?.155:d*.289
       panel(l,r,court?base:sill,crown,-.092,p.red2,Tex.Wood)
       panel(l+t,r-t,sill+.086,high,-.051,court?wh:0xbcb5a7,court?Tex.GreenLeaf:Tex.Lattice,court?4:1)
       if(court)panel(l+.149,r-.149,base+.114,sill-.073,-.048,0xc9f4bb,Tex.Sill,3)
       else for(const k of [-1,1]){
          const a=k===1?r-t:l
          panel(a+.167,a+t-.156,sill+.126,high-.04,-.043,0xab503a,Tex.Wood)
       }
       if(lod){
         g.pin((l+r)*.5,sill+.038,-.027,d,.104,.126,p.red2,Tex.Wood)
         g.pin((l+r)*.5,high+.048,-.02,d,.118,.132,p.red2,Tex.Wood)
       }
    }
    return
 }
 if(b.id==='협길당'&&head)return hyeopgilFront(g,xs,base,crown,lod)
 if(b.id==='곤녕합 서복도'&&head)return westPassage(g,b,xs,base,crown,lod)
 if(b.form==='housewall'&&head)return outerWall(g,xs,base,h,lod)
 if((b.tier==='A'&&b.area==='건청궁'&&b.structure!=='gate'&&head)||(b.form==='wing'&&lateral))return foldingDoors(g,b,xs,side,base,crown,lod)
 if(b.id==='근정전'||b.id==='사정전')return audienceFace(g,b,xs,side,base,crown,diam,mode==='upper',lod)
 if(mode==='upper'&&b.structure==='gate')return gateTower(g,b,xs,side,base,crown,diam,lod)
 const inner=mode==='loft'||mode==='upper'
 const outside=gallery&&(court||b.area==='흥례문'||b.rank>=2)
 const recessed=b.form==='geon'
 const Z=inner?-.103:mode==='passage'?-.123:recessed?-clamp(b.depth*.089,.37,1.17):-.088
 const signboard=mode==='upper'&&b.structure==='tower'
 const lo=base+(signboard?.02:h*(gallery?.146:.104))
 const high=crown-h*(inner?.082:hero?.14:.085)
 const col=plain?p.darkwood:p.red2
 const body=plain?0xe6cfaf:0xd9caa8
 const cnt=xs.length-1
 if(!lod&&b.tier==='C'){
    g.quad([-w/2,base,Z],[w/2,base,Z],[w/2,crown,Z],[-w/2,crown,Z],outside?wh:plain?0xe2ccac:0xe3cdb1,outside?Tex.Gallery:Tex.Plaster,cnt,1,.92,.624)
    return
 }
 const panel=(l:number,r:number,z:number,bottom:number,top:number,color:number,tex:Tex,u=1,v=1,ao=.8)=>{
   if(top>bottom)g.quad([l,bottom,z],[r,bottom,z],[r,top,z],[l,top,z],color,tex,u,v,1,ao)
 }
 panel(-w/2,w/2,Z,base,lo,col,Tex.Wood,w*.49)
 panel(-w/2,w/2,Z,high,crown,plain?p.cedar:wh,plain?Tex.Wood:Tex.Lattice,cnt,1)
 const bank=hash(b.id)
 for(let i=0;i<cnt;i++){
   const l=xs[i],r=xs[i+1],width=r-l,mid=(r+l)/2
   const service=mode==='shed'||gallery&&!outside
   const storage=(bank+i*5+side)%7,door=service&&!lateral&&storage<=2
   const doorTex=plain?Tex.Paper:Tex.Screen
   const wi=plain?Math.max(1,Math.round(width*.636)):Math.max(1,Math.round(width*.267))
   const details=lod===2&&(hero||b.tier==='B'&&!gallery)
   if(mode==='passage'){
     panel(l,r,Z,lo,high,plain?p.cedar:0xb74934,Tex.Wood,width)
   }else if(signboard){
     panel(l,r,Z,lo,high,wh,Tex.Gallery,Math.max(1,Math.round(width/2.91)))
   }else if(outside){
     panel(l,r,Z,lo,high,wh,Tex.Gallery,1)
   }else if(service||b.name==='장안당'&&lateral){
     panel(l,r,Z,lo,high,!door?body:plain?0xa6724c:wh,!door?Tex.Plaster:plain?Tex.Wood:Tex.Door,door&&plain?width*.71:1)
     if(!door&&lod&&storage>=4){
       const a=clamp(width*.287,.126,1.25),v=lo+h*.34
       panel(mid-a,mid+a,Z+.041,v,high-.117,wh,plain?Tex.Paper:Tex.Lattice)
       g.pin(mid,v,Z+.063,a*2+.091,.061,.105,col)
     }
   }else {
     panel(l,r,Z,lo,high,wh,doorTex,wi,1,.852)
     if(details){
        const n=(plain?2:4)*wi
        for(let j=1;j<n;j++){
          const x=l+j*width/n
          g.pin(x,(high+lo)/2,Z+.017,.044,high-lo,.061,plain?p.cedar:p.green)
          if(j%2!==0)g.ball(x,lo+(high-lo)*.424,Z+.072,.082,.113,.044,0x60452c)
        }
        if(plain){
          g.pin(mid,lo+.123,Z+.026,width,.072,.114,p.cedar)
        }
     }
   }
   if(recessed&&lod){
     g.pin(l,(base+crown)*.5,Z,.116,h,.17,col,Tex.Wood)
     if(i===cnt-1)g.pin(r,(base+crown)*.5,Z,.116,h,.17,col,Tex.Wood)
   }
 }
 if(recessed)for(const s of [-1,1]){
   const x=s*w*.5
   g.box(x,(base+crown)/2,Z*.48,.119,h,-Z+.187,col,Tex.Wood,1,1)
 }
 if(lod>0){
    g.pin(0,high,Z+.054,w,.144,.162,col)
    g.pin(0,lo,Z+.051,w,.12,.182,col)
    if(lod===2&&hero&&!gallery){
       g.pin(0,lo-.123,Z+.041,w,.087,.154,plain?p.cedar:p.rust)
       if(!inner)g.box(0,high+.148,Z+.108,w,.146,.119,plain?p.darkwood:wh,plain?Tex.Wood:Tex.Eave,cnt*1.27)
    }
 }
}
export function frame(g:Brush,b:Building,f:Frame,lod:Level){
 const {x,z,base,crown,eave,mode}=f
 const plain=isPlain(b),hero=b.tier==='A',h=crown-base,c=columnD(b,h)*(b.structure==='gate'&&mode==='upper'&&b.form==='stacked'?.852:1)
 const w=x.at(-1)!-x[0],d=z.at(-1)!-z[0]
 const rich=hero||b.bracket==='dapo'
 const gallery=mode==='gallery',pass=mode==='passage'
 const bare=gallery&&!rich&&b.form!=='cloister'||mode==='shed'||plain||b.form==='office'
 if(pass&&lod)openings(g,b,x,base,crown,c,lod)
 if(!lod&&b.form==='cloister'){
    const side=b.orientation===0?-1:1
    for(const u of x)g.pin(u,base+h*.5,side*d*.5,c,h,c,p.red)
 }
 if(lod&&b.form==='cloister'&&b.bays[1]===2){
    for(const u of x)column(g,u,0,base,h,c,false,lod)
 }
 if(lod&&(pass||b.open&&b.form!=='covered'))for(const u of x){
   for(const v of z.slice(1,-1))column(g,u,v,base,h,c,plain,lod,b.id==='만세문')
   g.pin(u,crown-.021,0,c*.756,c*.826,d+.144,plain?p.darkwood:p.red2)
 }
 if(lod&&b.form==='covered'){
    // Cross beams and paired purlins line the passage to the shrine.
    g.floor(0,crown+.135,0,w+.149,d+.174,0x85ae86,Tex.Wood,w*.422,d*.402)
    for(const sx of x){
       g.pin(sx,crown-.01,0,c*.979,c*.992,d+.248,p.red2,Tex.Wood)
       if(lod===2)g.box(sx,crown-.07,0,c+.028,c*.436,d-.349,wh,Tex.Eave,1,1)
    }
    for(const s of [-1,1]){
       g.pin(0,crown+.046,s*d*.229,w+.093,.186,.147,p.red,Tex.Wood)
       g.pin(0,crown+.029,s*d*.242,w+.112,.148,.071,p.green,Tex.Wood)
    }
    if(lod===2)for(let i=1;i<x.length;i++){
       const a=x[i-1],span=x[i]-a
       for(let j=1;j<12;j++)g.pin(a+span*j/12,crown+.112,0,.116,.126,d+.097,0x51876c,Tex.Wood)
    }
 }else if(lod&&b.form==='cloister'){
    const full=b.bays[1]===2,top=eave-.116,pitch=top-crown-.17
    // Visible underside from both lanes, with purlins and rafters
    // climbing from the painted transverse ties up to the ridge.
    for(const s of [-1,1]){
       const a=s*d*.5
       g.quad([-w/2,top-pitch,a],[w/2,top-pitch,a],[w/2,top,0],[-w/2,top,0],0x73a18b,Tex.Wood,w*.63,d*.24)
       g.pin(0,crown-.056,s*d*.47,w+.033,.175,.198,0xa1442a,Tex.Wood,w*.49)
       g.pin(0,crown+.142,s*d*.325,w+.023,.193,.294,0x477b61,Tex.Wood,w*.423)
    }
    g.pin(0,crown+.014,0,w+.164,.238,.331,p.red,Tex.Wood,w*.435)
    g.pin(0,crown+.199,0,w+.083,.148,.292,0x28614d)
    for(let i=0;i<x.length;i++){
       const k=x[i]
       g.pin(k,crown-.056,0,.311,.235,d+.098,0x5f927a,Tex.Wood,1,1)
       if(!full)continue
       g.pin(k,crown-.093,0,.556,.28,.615,p.red2,Tex.Wood)
       if(lod===2){
          for(const s of [-1,1]){
             const z=s*d*.244
             g.box(k,crown-.034,z,.342,.231,d*.377,wh,Tex.HeadBeam)
             g.box(k,crown-.225,s*.27,.367,.141,.92,wh,Tex.CloudArm)
          }
       }
    }
    if(lod===2)for(let i=1;i<x.length;i++){
       const a=x[i-1],span=x[i]-a,n=Math.round(span/.296)
       for(let j=0;j<n;j++){
          const u=a+span*(j+.5)/n
          for(const s of [-1,1])g.beam([u,top-.041,0],[u,top-pitch-.041,s*d*.5],.127,.121,0x43886a)
       }
    }
 }else if(mode==='banquet')g.floor(0,crown+.074,0,w+.136,d+.14,wh,Tex.CofferHigh,52,43)
 else if(lod&&h>.12)g.floor(0,crown+.074,0,w+.136,d+.14,plain?p.cedar:p.deep,Tex.Wood,w*.35,d*.38)
 for(let i=0;i<4;i++){
   const lateral=!!(i%2),reverse=i===1||i===2
   let xs=lateral?z:x
   if(reverse)xs=xs.slice().reverse().map(x=>-x)
   const dx=lateral?d:w
   frontage(g,b,w,d,i)
   infill(g,b,f,xs,i,lod,plain,c)
   if(lod&&(b.form!=='housewall'||i!==0))for(let j=0;j<xs.length;j++){
      if(lateral&&(j===0||j===xs.length-1))continue
      if(raisedRoom(b))g.pin(xs[j],base+h*.5,0,c,h+.014,c,0xa9693b,Tex.Wood,1.16,1.82)
      else if(chamber(b)||b.form==='covered'||b.id==='만세문')chamberPost(g,b,xs[j],base,h,c,lod,b.form==='innerLoft'||b.form==='twinLink'||(b.id==='강녕전'||b.id==='자경전'||b.form==='twinHall')&&(lateral||j===0||j===xs.length-1))
      else if(mode==='banquet')squarePost(g,xs[j],0,base,h,.438,true)
      else column(g,xs[j],0,base,h,c,plain,lod,bare,rich,mode==='upper'||mode==='loft')
   }
   if(lateral&&(b.survey?.roofJoints?.[i===1?1:0]||b.form==='inset'))continue
   if(lod||rich) supports(g,b,xs,dx,crown,eave,c,lod,plain,lateral)
   else g.quad([-dx/2,crown,0],[dx/2,crown,0],[dx/2,eave+.162,0],[-dx/2,eave+.162,0],plain?p.darkwood:p.deep)
   if(b.form==='geon'||b.form==='wing'){
      homeTablet(g,b,xs,i,crown,lod)
      continue
   }
   if(!lateral&&f.sign&&lod&&(i===0||b.structure==='gate'&&b.form!=='arch'&&!b.survey?.tablet)){
      const {nameWidth,plate,dapo,y,outset,horizontal}=tabletLayout(b,xs,crown,eave,c)
      if(lod===2&&dapo)for(const s of [-1,1]){
        g.pin(nameWidth*s*.39,y+.029,outset/2,.113,.198,outset,p.red2)
        if(!plate)g.pin(nameWidth*s*.523,y+nameWidth*.156,outset-.018,.281,.124,.119,wh,Tex.ScrollEnd)
      }
      sign(g,b,y,outset,nameWidth,lod,horizontal)
   }
 }
 g.origin(b)
}
function* raisedFrame(g:Brush,b:Building,x:number[],z:number[],lod:Level){
 const tall=b.name==='근정전',gwang=b.name==='광화문',gate=b.form==='stacked'&&b.structure==='gate'
 const base=b.platform,top=b.height
 const h=b.columnHeight,crown=base+h
 const w=x.at(-1)!*2,d=z.at(-1)!*2,e=overhang(b)
 const s=b.survey
 const lower=s?.eave??(gwang?10.98:crown+1.853)
 const upper=s?.upperBase??(gwang?13.262:lower+(top-lower)*.246)
 const ec=s?.upperCrown??(gwang?15.215:upper+(top-upper)*.285)
 const eave=s?.upperEave??(gwang?16.968:ec+1.763)
 const [W,D]=s?.upper??[w*(gwang?.843:.811),d*(gwang?.683:.698)]
 frame(g,b,{x,z,base,crown,eave:lower,mode:gwang?'upper':tall?'hall':'passage'},lod)
 yield
 roof(g,b,{w,d,y:lower,top:upper+.19,e,skirt:[W-.193,D-.18],...(tall?{up:.93,sweep:1.18}:gwang?{up:1.11,sweep:.494}:gate?{up:1.029,sweep:.449,spring:.479}:{})},lod)
 yield
 // The upper gallery of Geunjeongjeon moves in by one outer post diameter plus the
 // projecting sill. The inner four axes stay in line with the tall ground-storey posts.
 const align=(a:number[],length:number,above:number)=>tall||gate?[-above/2,...a.slice(1,-1),above/2]:a.map(u=>u*above/length)
 const upx=align(x,w,W),upz=align(z,d,D)
 frame(g,b,{x:upx,z:upz,base:upper-.047,crown:ec,eave,mode:'upper',sign:true},lod)
 yield
 roof(g,b,{w:W,d:D,y:eave,top,e:tall?4.25:gwang?2.87:2.58,...(tall?{up:1.43,sweep:.98,gable:.411,inset:.466,spring:.511}:gate?{up:.973,sweep:.412,spring:.49,inset:1.139}:{})},lod)
}
export function* timber(g:Brush,b:Building,lod:Level){
 const x=span(b.grid[0]),z=b.form==='covered'?[-b.depth/2,b.depth/2]:span(b.grid[1])
 const w=b.form==='arch'?x.at(-1)!*2:b.width,d=b.form==='arch'?z.at(-1)!*2:b.depth,e=overhang(b),natural=isPlain(b)
 const stone=isStoneGate(b)
 if(b.form==='corner')return watchTower(g,b,x,z,lod)
 if(stone)stoneGate(g,b,lod)
 else if(b.form==='wing')raisedBay(g,b,x,z,lod)
 else if(raisedRoom(b))rearBase(g,b,lod)
 else if(chamber(b))chamberBase(g,b,lod)
 else platform(g,b,lod)
 if(lod)yield
 if(b.stories===2&&b.form!=='banquet')return yield* raisedFrame(g,b,x,z,lod)
 const {hi,eave,r}=facade(b)
 if(b.form==='twinLink'){
    const base=b.survey!.lowerFloor!
    frame(g,b,{x,z,base,crown:base+b.columnHeight,eave,mode:'hall'},lod)
    roof(g,b,{w,d,y:eave,top:b.height,e},lod)
    return
 }
 if(b.form==='rearWing'||b.form==='twinWing'){
    // North projection. Extend into the main slope at the valley.
    frame(g,b,{x,z,base:r,crown:hi,eave,mode:'hall'},lod)
    const into=b.form==='twinWing'?2.177:2.417
    g.set(b.center[0],0,b.center[1]+into*.5,Math.PI*.5)
    roof(g,b,{w:d+into,d:w,y:eave,top:b.height,e,gable:.392,inset:.442,natural},lod)
    g.origin(b)
    return
 }
 if(b.form==='innerLoft'){
    const base=b.survey!.lowerFloor!
    frame(g,b,{x,z,base,crown:base+b.columnHeight,eave,mode:'hall',sign:b.id==='청연루'},lod)
    // The narrow south gable looks into the court. Continue the ridge
    // northwards until the two roof slopes meet over the end room.
    const into=2.887
    g.set(b.center[0],0,b.center[1]-into*.5,Math.PI*.5)
    roof(g,b,{w:d+into,d:w,y:eave,top:b.height,e,gable:.378,inset:.564,sweep:.444},lod)
    g.origin(b)
    return
 }
 const mode:Mode=stone?'open':b.structure==='gate'?'passage':b.open?'open':b.structure==='corridor'?'gallery':b.structure==='service'?'shed':b.form==='loft'?'loft':'hall'
 const loft=mode==='loft'&&b.height>5.59
 const base=loft?Math.min(2.43,b.height*.33):r
 const h=loft?b.height-2.836:hi
 const e0=loft?h+.828:eave
 if(loft){
    for(const u of x)for(const v of z)column(g,u,v,r,base-r,.371,natural,lod,true)
    g.box(0,base-.129,0,w+.405,.261,d+.418,natural?p.darkwood:p.red2,Tex.Wood,w*.409)
    if(lod)for(let i=0;i<4;i++){
      frontage(g,b,w,d,i);balustrade(g,i%2?d:w,base,.169,lod,natural,true)
    }
    g.origin(b)
 }
 frame(g,b,{x,z,base,crown:h,eave:e0,mode,sign:stone||b.form==='office'||!(mode==='gallery'||mode==='shed'||mode==='open')},lod)
 if(lod)yield
 if(b.survey?.sharedRoof)return
 if(b.survey?.roofAcross){
    const {d,center:[cx,cz]}=roofSpan(b)
    g.set(cx,0,cz,b.orientation*rad)
    roof(g,b,{w,d,y:e0,top:b.height,e,ridge:b.ridge,natural},lod)
    g.origin(b)
    return
 }
 // Okhoru is a separate named floor at the end of the same roof.
 const ext=b.survey?.roofExtension?known(b.survey.roofExtension).width:0
 if(ext)g.set(b.center[0]+ext*.5,0,b.center[1],b.orientation*rad)
 roof(g,b,{w:w+ext,d,y:e0,top:b.height,e,ridge:b.ridge,natural,...(stone?{sweep:.432,up:.781}:{})},lod)
 if(ext)g.origin(b)
}

// The extant east tower has a single closed bay within the outer square
// of posts. The difference between this grid and the stone base is intentional.
function watchTower(g:Brush,b:Building,x:number[],z:number[],lod:Level){
 const s=b.survey!,w=b.width,d=b.depth,r=b.platform,y=r+b.columnHeight
 const [u,v]=s.upper!,e=s.eave!,top=b.height
 const {side,d:landing,ramp,z0}=towerStair(b)
 const h=r-.226
 g.box(0,h*.5,0,w,h,d,0xe6dbca,Tex.Blocks,w/5.934,s.stoneCourses!/5,.739,1,3)
 g.box(0,r-.113,0,w+.17,.232,d+.17,p.stone,Tex.Granite,w/2.73,1)
 g.floor(0,r+.011,0,w-.753,d-.753,0xd4bea0,Tex.Earth,3,3)
 for(let i=0;i<4;i++){
   frontage(g,b,w,d,i)
   const width=i%2?d:w,entrance=side===1?i===1:i===3
   const opening=-side*z0
   const sections=entrance?[[-width/2,opening-.617],[opening+.617,width/2]]:[[-width/2,width/2]]
   for(const [l,f] of sections){
     const dx=f-l,m=(l+f)*.5,n=Math.max(1,Math.round(dx/1.201))
     g.box(m,r+.435,-.192,dx,.874,.449,lod?0xa29682:0x776f65,lod?Tex.Perforated:Tex.Course,n,1,.815,1,3)
     g.pin(m,r+.872,-.192,dx+.082,.123,.487,0x918a79,Tex.Granite,n,1)
     g.pin(m,r+.953,-.192,dx+.099,.058,.536,0x626066)
   }
   if(lod){
      if(entrance){
         for(const k of [-1,1])g.pin(opening+k*.607,r+.702,-.191,.18,1.412,.366,p.granite)
         g.box(opening,r+.643,-.208,1.132,1.29,.17,0x8c422f,Tex.Wood)
         g.pin(opening,r+1.368,-.213,1.55,.113,.59,p.tile)
      }
      // Two stone spouts project under each length of brick parapet.
      for(const k of [-1,1]){
         const pos=k*width*.248
         g.pin(pos,r-.361,.142,.411,.328,.52,p.slab,Tex.Granite)
         g.ball(pos,r-.352,.366,.485,.42,.358,p.stone,Tex.Granite)
         if(lod===2){
           for(const j of [-1,1])g.ball(pos+j*.109,r-.299,.503,.076,.053,.073,p.shadeStone)
           g.ball(pos,r-.391,.52,.153,.102,.074,0x655c4c)
         }
      }
   }
 }
 // On the manuscript the steps run inwards along the south wall.
 stair(g,ramp,lod)
 g.set(ramp.x,0,ramp.z,ramp.angle)
 g.box(0,r*.5,-landing*.5,ramp.w,r,landing+.014,p.stone,Tex.Blocks,.59,s.stoneCourses!/5,.78,1,1)
 for(const k of [-1,1]){
   const x=(ramp.w*.5-.086)*k,d=ramp.length
   g.pin(x,r+.277,-landing*.5,.194,.555,landing,p.slab,Tex.Granite)
   g.beam([x,r+.267,0],[x,.345,d],.219,.462,p.slab,'cube',Tex.Granite)
   g.beam([x,r+.55,0],[x,.621,d],.25,.124,p.stone,'cube',Tex.Granite)
   if(lod){
     g.pin(x,.405,d,.324,.818,.318,p.stone,Tex.Granite)
     beast(g,x,.811,d,.289,p.slab,false)
   }
 }
 g.origin(b)
 frame(g,b,{x,z,base:r,crown:y,eave:e,mode:'open'},lod)
 const m=x[2]-x[1],room=z[2]-z[1]
 g.box(0,(r+y)*.5,0,m,y-r,room,0xdee5ca,Tex.Lattice,1,1,.69,.9,3)
 for(let i=0;i<4;i++){
    frontage(g,b,m,room,i)
    g.pin(0,r+.196,0,m,.387,.18,p.red2,Tex.Wood)
    g.pin(0,y-.185,0,m,.365,.197,p.rust,Tex.Wood)
    if(lod){
       column(g,-m*.5,0,r,b.columnHeight,.318,false,lod)
       for(const j of [-1,0,1])g.pin(m*.273*j,(r+y)*.5,.048,.079,b.columnHeight,.116,p.red)
       frontage(g,b,u,v,i)
       for(let k=1;k<x.length;k++){
          const l=x[k-1],a=x[k],dx=a-l
          g.pin((l+a)*.5,r+.425,0,dx,.136,.134,p.red2,Tex.Wood)
          // Short carved spandrels at either end of each open bay
          for(const t of [-1,1]){
             const px=t===1?l:a,step=Math.min(.277,dx*.155)*t
             g.beam([px,y-.719,0],[px+step,y-.553,0],.072,.113,p.deep)
             g.beam([px+step,y-.553,0],[px+step*1.68,y-.128,0],.082,.151,p.green)
             g.ball(px+step*1.294,y-.401,0,.176,.212,.093,p.verdigris)
          }
       }
    }
 }
 g.origin(b)
 roof(g,b,{w:u,d:v,y:e,top:top-1.043,e:overhang(b),up:.676,sweep:.293,spring:.354,ridge:false},lod)
 g.lathe(0,top-1.04,0,[[.43,0],[.462,.126],[.397,.217],[.236,.253],[.179,.432],[.315,.506],[.285,.644],[.117,.797],[.017,1.041]],lod?16:6,p.cap,Tex.Granite)
}
