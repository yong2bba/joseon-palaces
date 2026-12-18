import {buk} from '../edition'
import {banquetWing,bud,cloudWing,lotusWing,scrollBoard} from './carvings/wings'
import {towerPot} from './carvings/finial-pot'
import {gatePull,leafIron} from './carvings/hardware'
import {at,clamp,hash,known,rad,span,type Building,type V3} from '../plan'
import {gallery as galleryRail} from './carvings/porch'
import {deck} from './decks'
import {raisedDeck,loftShaft,courtLoft,loftEntries,loftFloor,columnD,facade,roofSpan,isStoneGate,stepsById,towerStair} from '../sections'
import {Brush} from './brush'
import {paint as p,Tex,plaque,tint} from './paint'
import {watchFace,watchSteps} from './carvings/tower-wall'
import {stair,stoneGate,wh} from './masonry'
import {squarePost,banquetGallery} from './banquet'
import {isPlain,tabletLayout,tabletHeight,royalTablet} from './tablet'
import {interlocked} from './dapo'
import {uprightField,fieldFor} from './carvings/tablet-cut'
import {orders} from './carvings/brackets'
import {audienceFace} from './audience'
import {gateTower,passageLintels} from './gate-joinery'
import {sashes,sillBand,transoms} from './carvings/domestic'
import {chamber,chamberBase,chamberFace,seasonalFace,chamberPost} from './chambers'
import {rearBase,rearFace,raisedRoom,woodenBrackets} from './heungbok'
import {kitchenFront} from './kitchen'
import {officeFace,stalls,storeFace} from './stores'
import {outerWall,raisedBay,foldingDoors,homeSupports,homeTablet,westPassage} from './residence'
import {overhang,roof,type Level} from './roofs'
type Mode='passage'|'hall'|'upper'|'gallery'|'shed'|'open'|'banquet'|'loft'
export type Frame={x:number[],z:number[],base:number,crown:number,eave:number,mode:Mode,sign?:boolean,refined?:boolean,square?:boolean,customPosts?:boolean,support?:typeof supports,
 face?:(g:Brush,b:Building,f:Frame,xs:number[],side:number,lod:Level,c:number)=>void}
const abs=Math.abs,min=Math.min,max=Math.max
export function frontage(g:Brush,b:Building,w:number,d:number,side:number){
 const v=side%2,dir=side>=2?-1:1
 const [x,z]=at(b,v?dir*w/2:0,v?0:dir*d/2)
 g.set(x,0,z,b.orientation*rad+side*Math.PI/2)
}
function plainTrim(b:Building){return isPlain(b)?0x774229:0xad5b32}
export function sign(g:Brush,b:Building,y:number,z:number,w:number,lod:Level,x=0){
 if(b.survey?.tablet)return royalTablet(g,b,x,y,z,lod)
 const t=plaque(b.signboard??b.hanja)
 if(!lod||!t)return
 const h=tabletHeight(b,w)
 g.pin(x,y,z-.022,w+(b.form==='library'?.039:.106),h+.081,.122,b.form==='library'?p.umber:p.darkwood,Tex.Wood)
 const field=b.form==='library'?uprightField:fieldFor(t.v)
 g.part(lod===2?field.near:field.far,x,y,z+.063,w,h,1,wh,t.tex,t.u0,t.v0)
 if(lod===2)for(const s of [-1,1]){
    if(b.form==='library'){
       g.pin(x+w*.399*s,y+.263,z*.481,.083,.106,z*.915,p.deep)
       g.pin(x,y+h*.501*s,z+.029,w+.054,.033,.077,0xa67d47)
       continue
    }
    g.pin(x+w*.45*s,y,z-.079,.071,h+.219,.143,p.red2)
    g.pin(x,y+h*.5*s,z+.049,w+.089,Math.min(.025,h*.048),.041,plainTrim(b),Tex.Wood)
 }
}
export function balustrade(g:Brush,w:number,y:number,z:number,lod:Level){
 if(lod)galleryRail(g,-w*.5,w*.5,y,z,lod===2)
}
export function platform(g:Brush,b:Building,lod:Level){
 if(b.survey?.court)return
 if(raisedDeck(b))return deck(g,b,lod)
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
export function column(g:Brush,x:number,z:number,r:number,h:number,d:number,plain:boolean,lod:Level,square=false,rich=false,upstairs=false,socket?:number){
 const stone=upstairs?0:socket??clamp(d*.49,.095,.288),c=plain?p.cedar:p.red
 g.part(square?'cube':lod===2?'pillar':'roll',x,r+h/2+stone*.24,z,d,h-stone*.41,d,c,Tex.Post)
 if(!upstairs&&(lod===2||rich)){
    if(socket)g.pin(x,r+stone*.104,z,2.012*d,stone*.22,2.012*d,p.slab,Tex.Granite)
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
       g.box(0,eave-.378*scale,z*.549,w+1.16*z,t*.826,z*.699,wh,Tex.Eave,w*.57,1)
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
   const shape=rich?orders[1]:b.form==='banquet'?banquetWing:b.id.startsWith('협길당')?cloudWing:lotusWing
   const model=lod===2?shape.near:shape.far
   if(rich)g.part(model,x,hi+.032*dh,0,w*.823,dh,z,atColumn?wh:0xfaf4ea)
   else g.part(model,x,hi+dh*.429,z*.747,w,dh,z*2.223,wh)
 }
 // The sleeping quarters carry low flower boards. Gyeonghoeru has
 // paired wide shoulders running in a long band across each bay.
 if((b.tier==='A'||lod===2)&&!rich&&!naked&&
     (b.form==='banquet'||b.survey?.daechong||buk&&['강녕전','교태전','수정전','자경전','경성전','연생전','계조당','태원전'].includes(b.id))){
    const long=b.form==='banquet',detail=long?scrollBoard:bud
    const h=min(H*(long?.412:.295),long?.499:.374)
    const dx=long?1.467:1.112
    for(let i=1;i<xs.length;i++){
       const length=xs[i]-xs[i-1],n=clamp(Math.round(length/dx),1,4)
       for(let j=1;j<=n;j++){
          const offset=length*j/(n+1)
          g.part(lod===2?detail.near:detail.far,xs[i-1]+offset,hi+t*.492,c*.397,
             length/(n+1)*(long?.806:.722),h,.934,wh)
       }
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
 const major=b.form==='stacked'||b.form==='portal'
 if(major&&!b.survey?.leaves)passageLintels(g,b,xs,y0,hi,c,lod)
 const wt=major?.177:.116
 const wood=isPlain(b)
 for(let i=1;i<xs.length;i++)for(const s of [1,-1]){
   const pass=b.survey?.passages
   if(pass&&(i<=pass[0]||i>pass[0]+pass[1]))continue
   const x=xs[i-(s>0?0:1)]-s*c*.536
   const leaf=b.survey?.leaves?.[i-1]
   const w=leaf?leaf[0]/2:min((xs[i]-xs[i-1]-c)*.47,b.depth*.5-.092)
   const z=-w*.476
   if(w>0&&major){
     const height=leaf?.[1]??h-(i===xs.length/2?.612:1.073),rows=leaf?.[2]??5
     g.box(x,y0+height*.5,z,wt,height,w,wh,Tex.RedPlanks,wt/w,1,.819,.957)
     leafIron(g,s,x-s*wt*.5,y0,z,w,height,-s*Math.PI/2,lod===2,rows)
     if(lod===2)for(let j=0;j<rows;j++){
        const t=y0+height*(.102+.816*j/(rows-1))
        g.pin(x+s*wt*.58,t,z,.051,.166,w,p.red2,Tex.Wood)
     }
   }else if(w>0){
     g.box(x,y0+h*.473,z,wt,h*.946,w,wood?p.cedar:wh,wood?Tex.Wood:Tex.Door,wt/w,1,.79,.916)
     if(lod===2){
       for(let j=0;j<4;j++)g.pin(x-s*.487*wt,y0+(.074+.264*j)*h,z,.078,.089,w,0x5b3630)
       gatePull(g,x-s*.062,y0+h*.45+.084,z-.21,-s*Math.PI*.5,.688,.535,true)
     }
   }
 }
 if(b.form!=='portal')for(const x of xs)g.pin(x,y0+h*.5,0,c*.72,h,b.depth+.18,wood?p.darkwood:p.rust,Tex.Wood)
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
       if(lod===2){
          sashes(g,l+.211,r-.211,bottom,head,z,4,Tex.ShrineLeaf,0xbddccf)
          transoms(g,l+.211,r-.211,head+.14,crown-.169,z,2)
          sillBand(g,l+.217,r-.217,base+.14,bottom-.292-base,z,6)
       }else{
          face(m,w-.421,bottom,head,wh,Tex.ShrineLeaf,4,z)
          face(m,w-.422,head+.14,crown-.169,0x719591,Tex.Diamond,5,z)
          face(m,w-.433,base+.14,bottom-.152,0xb1decf,Tex.Sill,1.5,z)
       }
       if(!lod)continue
       for(const t of [bottom-.047,head+.066])g.pin(m,t,z+.012,w,.106,.143,p.red2,Tex.Wood)
       if(lod===1)for(let j=1;j<4;j++)g.pin(l+.21+(w-.42)*j*.25,(head+bottom)*.5,z+.02,.059,head-bottom,.071,j===2?p.deep:jade)
       continue
    }
    g.box(m,base+.053,z*.419,w,.119,-z+.31,p.red2,Tex.Wood)
    g.box(m,crown-.128,z*.445,w,.257,-z+.171,p.darkwood,Tex.Wood)
    for(const x of [l,r]){
      if(x!==xs[2])g.box(x,(crown+base)*.5,z*.5,.153,crown-base,-z,p.umber,Tex.Wood)
    }
    const width=(w-.193)*.25,y=base+.221,hi=crown-.297
    if(lod===2)sashes(g,l+.097,r-.097,y+.423,hi-.066,z+.021,4,Tex.GreenLeaf,0xbadcd3)
    for(let j=0;j<4;j++){
       const x=m+width*(j-1.5)
       face(x,width,base+.111,hi+.018,0x33655c,Tex.Wood,1,z)
       if(lod!==2)face(x,width-.103,y+.423,hi-.066,0x93b7ad,Tex.GreenLeaf,1,z+.021)
       if(!lod)continue
       g.pin(x,y+.222,z+.013,width-.136,.286,.044,jade)
       g.pin(x,y+.212,z+.041,width-.211,.211,.023,0x4e877c,Tex.Wood)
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
 if((b.form==='vermilion'||court&&b.survey?.abut)&&head){
    const plinth=h*.321
    g.box(0,base+plinth/2,.012,w,plinth,.191,0x8e928a,Tex.Brick,w*1.19,plinth*1.278)
    g.box(0,base+(plinth+h)*.5,-.03,w,h-plinth,.123,0xbd523a,Tex.Plaster,w*.641,h*.354)
    if(lod){
       g.pin(0,base+plinth,.008,w,.153,.277,p.red2,Tex.Wood,w*.535)
       g.pin(0,crown-.092,.044,w,.19,.285,p.red2,Tex.Wood,w*.535)
       if(lod===2)g.pin(0,base+.173,.111,w,.342,.099,p.slab,Tex.Granite,w*.45,.213)
    }
    return
 }
 if(b.form==='firewall'&&lateral){
    g.box(0,base+h*.5,.074,w+.302,h,.384,0xc4b9ac,Tex.Brick,w/1.109,h/.883,.867,.949)
    g.pin(0,base+.25,.097,w+.322,.499,.419,p.granite,Tex.Blocks,w/2.82,.328)
    if(lod){
       g.pin(0,crown-.086,.106,w+.287,.149,.433,p.stone,Tex.Granite)
       for(const s of [-1,1])g.pin(s*(w*.5+.058),base+h*.5,.216,.193,h,.114,0xada59a,Tex.Brick,.151,h/.895)
    }
    return
 }
 if(gallery&&court&&side===(b.orientation===0?2:0))return
 if(raisedRoom(b)||b.form==='rearRange')return rearFace(g,b,xs,side,base,crown,lod)
 if(b.form==='kitchen'||b.form==='cookRange')return kitchenFront(g,b,xs,side,base,crown,lod)
 if(b.form==='office')return officeFace(g,b,xs,side,base,crown,lod,plain)
 if(b.form==='stable'&&head)return stalls(g,b,xs,base,crown,lod)
 if(b.form==='stable'||b.form==='carriage'||b.form==='keeper'||b.form==='store')return storeFace(g,b,xs,side,base,crown,lod)
 if(courtLoft(b))return loftWindows(g,b,xs,side,base,crown,lod)
 if(mode==='banquet')return banquetGallery(g,xs,base,crown,lod)
 if(b.id==='천추전'||b.id==='만춘전')return seasonalFace(g,b,xs,side,base,crown,lod)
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
 const landing=court&&side===2?loftEntries.find(a=>a.arcade===b.id):undefined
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
     if(landing&&Math.abs(at(b,-mid,0)[1]-landing.z)<.14)continue
     panel(l,r,Z,lo,high,wh,Tex.Gallery,1)
   }else if(service||b.name==='장안당'&&lateral){
     panel(l,r,Z,lo,high,!door?body:plain?0xa6724c:wh,!door?Tex.Plaster:plain?Tex.Wood:Tex.Door,door&&plain?width*.71:1)
     if(!door&&lod&&storage>=4){
       const a=clamp(width*.287,.126,1.25),v=lo+h*.34
       panel(mid-a,mid+a,Z+.041,v,high-.117,wh,plain?Tex.Paper:Tex.Lattice)
       g.pin(mid,v,Z+.063,a*2+.091,.061,.105,col)
     }
   }else {
     if(details){
        const n=(plain?2:4)*wi
        panel(l,r,Z-.024,lo,high,col,Tex.Wood)
        sashes(g,l+.086,r-.086,lo,high,Z,n,plain?Tex.WarmScreen:Tex.GreenLeaf)
        if(plain)g.pin(mid,lo+.123,Z+.026,width,.072,.114,p.cedar)
     }else panel(l,r,Z,lo,high,wh,doorTex,wi,1,.852)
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
 const portal=b.form==='portal'
 const plain=isPlain(b),hero=b.tier==='A',h=crown-base,c=mode==='upper'&&b.survey?.upperPost?b.survey.upperPost:columnD(b,h)*(b.structure==='gate'&&mode==='upper'&&(b.form==='stacked'||portal)?.852:1)
 const w=x.at(-1)!-x[0],d=z.at(-1)!-z[0]
 const rich=hero||b.bracket==='dapo'
 const gallery=mode==='gallery',pass=mode==='passage'
 const bare=gallery&&!rich&&b.form!=='cloister'||mode==='shed'||plain||b.form==='office'
 if(pass&&b.survey?.passages&&!f.face){
   const [first,n]=b.survey.passages
   for(let j=0;j<x.length-1;j++)if(j<first||j>=first+n){
     const w=x[j+1]-x[j],m=(x[j]+x[j+1])/2
     for(const side of [-1,1]){
        const z=side*(d/2-.117)
        g.box(m,base+h*.5,z,w,h,.254,0x9b3624,Tex.RedPlanks,w/2,1)
        g.pin(m,base+.23,z,w,.46,.339,0xd4c1a7,Tex.Blocks)
        if(lod)for(let k=1;k<5;k++)g.pin(m,base+k*h/5,z,w,.133,.385,p.red2,Tex.Wood)
     }
   }
 }
 if(pass&&lod&&!f.customPosts)openings(g,b,x,base,crown,c,lod)
 if(!lod&&b.form==='cloister'){
    const side=b.orientation===0?-1:1
    for(const u of x)g.pin(u,base+h*.5,side*d*.5,c,h,c,p.red)
 }
 if(lod&&b.form==='cloister'&&b.bays[1]===2){
    for(const u of x)column(g,u,0,base,h,c,false,lod)
 }
 if(lod&&!f.customPosts&&(pass||b.open&&b.form!=='covered'))for(const u of x){
   if(!portal||u!==x[0]&&u!==x.at(-1))for(const v of z.slice(1,-1))column(g,u,v,base,h,c,plain,lod,buk&&b.id==='만세문',false,false,b.survey?.postBase)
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
 else if(lod&&h>.12&&!b.survey?.openTruss)g.floor(0,crown+.074,0,w+.136,d+.14,plain?p.cedar:p.deep,Tex.Wood,w*.35,d*.38)
 for(let i=0;i<4;i++){
   const lateral=!!(i%2),reverse=i===1||i===2
   let xs=lateral?z:x
   if(reverse)xs=xs.slice().reverse().map(x=>-x)
   const dx=lateral?d:w
   frontage(g,b,w,d,i)
   if(lateral&&b.survey?.abut===(i===1?1:-1))continue
   if(f.face)f.face(g,b,f,xs,i,lod,c)
   else infill(g,b,f,xs,i,lod,plain,c)
   if(lod&&!f.customPosts&&(b.form!=='housewall'||i!==0))for(let j=0;j<xs.length;j++){
      if(lateral&&(j===0||j===xs.length-1||portal&&pass&&b.stories===2))continue
      if(courtLoft(b)&&i===(b.id==='융문루'?2:1)&&j===1)continue
      if(raisedRoom(b))g.pin(xs[j],base+h*.5,0,c,h+.014,c,0xa9693b,Tex.Wood,1.16,1.82)
      else if(chamber(b)||b.form==='covered'||buk&&b.id==='만세문')chamberPost(g,b,xs[j],base,h,c,lod,b.form==='innerLoft'||b.form==='twinLink'||(b.id==='강녕전'||b.id==='자경전'||b.form==='twinHall')&&(lateral||j===0||j===xs.length-1))
      else if(mode==='banquet')squarePost(g,xs[j],0,base,h,.438)
      else column(g,xs[j],0,base,h,c,plain,lod,bare||f.square,rich,mode==='upper'||mode==='loft'||raisedDeck(b),b.survey?.postBase)
   }
   if(lateral&&(b.survey?.roofJoints?.[i===1?1:0]||b.form==='inset'))continue
   if(lod||rich)(f.support??supports)(g,b,xs,dx,crown,eave,c,lod,plain,lateral)
   else g.quad([-dx/2,crown,0],[dx/2,crown,0],[dx/2,eave+.162,0],[-dx/2,eave+.162,0],plain?p.darkwood:p.deep)
   if(b.form==='geon'||b.form==='wing'){
      homeTablet(g,b,xs,i,crown,lod)
      continue
   }
   if(!lateral&&f.sign&&lod&&(i===0||b.structure==='gate'&&b.form!=='arch'&&!b.survey?.tablet)){
      const {nameWidth,plate,dapo,y,outset,horizontal}=tabletLayout(b,xs,crown,eave,c)
      if(lod===2&&(dapo||plate))for(const s of [-1,1]){
        g.pin(horizontal+nameWidth*s*.39,y+.029,outset/2,.113,plate?Math.min(.198,plate.frame[1]*.35):.198,outset,p.red2)
        if(!plate)g.pin(nameWidth*s*.523,y+nameWidth*.156,outset-.018,.281,.124,.119,wh,Tex.ScrollEnd)
      }
      sign(g,b,y,outset,nameWidth,lod,horizontal)
      for(const [x,hanja] of b.survey?.boards??[]){
         if(lod===2)for(const s of [-1,1])g.pin(x+nameWidth*s*.39,y+.029,outset/2,.113,.183,outset,p.red2)
         sign(g,{...b,hanja},y,outset,nameWidth,lod,x)
      }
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
 const free=top-crown,lower=s?.eave??(buk?gwang?10.98:crown+1.853:crown+min(free*.169,b.rank>=3?1.576:1.069))
 const upper=s?.upperBase??(gwang?13.262:lower+(top-lower)*(buk?.246:.214))
 const ec=s?.upperCrown??(gwang?15.215:upper+(top-upper)*(buk?.285:.361))
 const eave=s?.upperEave??(buk?gwang?16.968:ec+1.763:ec+min(1.813,(top-ec)*.348))
 const [W,D]=s?.upper??[w*(gwang?.843:.811),d*(gwang?.683:.698)]
 frame(g,b,{x,z,base,crown,eave:lower,mode:gwang?'upper':tall||b.structure!=='gate'?'hall':'passage'},lod)
 yield
 roof(g,b,{w,d,y:lower,top:upper+.19,e,natural:isPlain(b),skirt:[W-.193,D-.18],...(tall?{up:.93,sweep:1.18}:gwang?{up:1.11,sweep:.494}:gate?{up:1.029,sweep:.449,spring:.479}:{})},lod)
 yield
 // The upper gallery of Geunjeongjeon moves in by one outer post diameter plus the
 // projecting sill. The inner four axes stay in line with the tall ground-storey posts.
 const align=(a:number[],length:number,above:number)=>tall||gate?[-above/2,...a.slice(1,-1),above/2]:a.map(u=>u*above/length)
 const upx=align(x,w,W),upz=align(z,d,D)
 frame(g,b,{x:upx,z:upz,base:upper-.047,crown:ec,eave,mode:'upper',sign:true},lod)
 yield
 roof(g,b,{w:W,d:D,y:eave,top,e:buk?tall?4.25:gwang?2.87:2.58:s?.upperOverhang??e*.883,natural:isPlain(b),...(tall?{up:1.43,sweep:.98,gable:.411,inset:.466,spring:.511}:gate?{up:.973,sweep:.412,spring:.49,inset:1.139}:{})},lod)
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
 const {hi,eave,r,lift}=facade(b)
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
 const loft=buk&&mode==='loft'&&b.height>5.59
 const base=loft?loftFloor(b):r
 const h=loft?b.height-2.836:hi
 const e0=loft?h+.828:eave
 if(loft){
    const paired=courtLoft(b)
    if(paired)loftSupports(g,b,x,z,r,base,lod)
    else for(const u of x)for(const v of z)column(g,u,v,r,base-r,.371,natural,lod,true)
    g.box(0,base-.129,0,w+(paired?.04:.405),.261,d+(paired?.04:.418),natural?p.darkwood:p.red2,Tex.Wood,w*.409)
    if(lod&&!paired)for(let i=0;i<4;i++){
      frontage(g,b,w,d,i);balustrade(g,i%2?d:w,base,.169,lod)
    }
    g.origin(b)
 }
 frame(g,b,{x,z,base,crown:h,eave:e0,mode,sign:!courtLoft(b)&&(stone||b.form==='office'||!buk&&b.structure==='pavilion'||!(mode==='gallery'||mode==='shed'||mode==='open'))},lod)
 if(lod)yield
 if(b.survey?.sharedRoof)return
 if(b.survey?.roofAcross){
    const {d,center:[cx,cz]}=roofSpan(b)
    g.set(cx,0,cz,b.orientation*rad)
    roof(g,b,{w,d,y:e0,top:b.height,e,ridge:b.ridge,natural},lod)
    g.origin(b)
    return
 }
 // A lean-to meeting a taller plank wall has no exposed verge there.
 if(b.survey?.abut){
    const [u,v]=at(b,-.128*b.survey.abut)
    g.set(u,0,v,b.orientation*rad)
    roof(g,b,{w:w-.256,d,y:e0,top:b.height+lift,e,natural},lod)
    g.origin(b)
    return
 }
 // Okhoru is a separate named floor at the end of the same roof.
 const ext=b.survey?.roofExtension?known(b.survey.roofExtension).width:0
 if(ext)g.set(b.center[0]+ext*.5,0,b.center[1],b.orientation*rad)
 roof(g,b,{w:w+ext,d,y:e0,top:b.height+lift,e,ridge:b.ridge,natural,...(stone?{sweep:.432,up:.781}:{})},lod)
 if(ext)g.origin(b)
}

// The extant east tower has a single closed bay within the outer square
// of posts. The difference between this grid and the stone base is intentional.
function watchTower(g:Brush,b:Building,x:number[],z:number[],lod:Level){
 const s=b.survey!,w=b.width,d=b.depth,r=b.platform,y=r+b.columnHeight
 const [u,v]=s.upper!,e=s.eave!,top=b.height
 const {side,d:landing,ramp,z0}=towerStair(b)
 const h=r-1.477
 g.box(0,h*.5,0,w,h,d,0xe6dbca,Tex.Blocks,w/5.934,s.stoneCourses!/5,.739,1,3)
 g.box(0,(h+r-.226)*.5,0,w,r-.226-h,d,0xe6dbca,Tex.Blocks,w/5.932,.4,.925,1,3)
 g.box(0,r-.113,0,w+.17,.232,d+.17,p.stone,Tex.Granite,w/2.73,1)
 g.floor(0,r+.011,0,w-.753,d-.753,0xd4bea0,Tex.Earth,3,3)
 for(let i=0;i<4;i++){
   frontage(g,b,w,d,i)
   const width=i%2?d:w,entrance=side===1?i===1:i===3
   const opening=-side*z0
   if(lod)watchFace(g,width,r,entrance?opening:null,i,lod===2)
   else g.box(0,r+.461,-.192,width,.933,.413,0x9c8a7b,Tex.Course,width,1)
 }
 // On the manuscript the steps run inwards along the south wall.
 stair(g,ramp,lod)
 g.set(ramp.x,0,ramp.z,ramp.angle)
 g.box(0,r*.5,-landing*.5,ramp.w,r,landing+.014,p.stone,Tex.Blocks,.59,s.stoneCourses!/5,.78,1,1)
 if(lod)watchSteps(g,r,ramp.w,landing,ramp.length,side,lod===2)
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
 g.part(lod===2?towerPot.near:towerPot.far,0,top-1.043,0,1,1,1,0xffffff)
}

// The two storeys on the outside of the court wall are borne on
// square granite shafts. Both tablets face the covered walk (1958).
function loftSupports(g:Brush,b:Building,xs:number[],zs:number[],r:number,base:number,lod:Level){
   const high=base-.252
   for(const x of xs)for(const z of zs){
      if(!loftShaft(b,x,z))continue
      g.pin(x,(r+high)*.5,z,.508,high-r,.507,0xe1d2b9,Tex.Granite,1,1.398)
      if(lod){
         g.pin(x,r+.084,z,.562,.169,.562,p.slab,Tex.Granite)
         g.pin(x,high-.054,z,.519,.112,.518,p.stone,Tex.Granite)
      }
   }
   if(!lod)return
   const q=loftEntries.find(t=>t.id===b.id)!
   g.set(q.x,0,q.z,q.angle)
   const w=q.width-.265,t=q.base
   g.box(0,(base+t)*.5,.057,w,base-t,.174,0xeed7b7,Tex.Plaster,w*.396,1)
   g.pin(0,base-.063,.098,w,.104,.142,p.red2,Tex.Wood)
   for(const d of [-1,1]){
      g.pin(d*(w*.5-.026),(base+t)/2,.135,.116,base-t,.143,p.red2,Tex.Wood)
      g.pin(d*.596,3.159,.191,.092,.727,.094,p.rust,Tex.Wood)
   }
   g.pin(0,3.404,.157,w+.188,.235,.317,wh,Tex.HeadBeam)
   royalTablet(g,b,0,3.032,.26,lod)
   if(b.id==='융문루'){
      const a=t+.014
      for(const d of [-1,1]){
         g.beam([d*.423,a,1.034],[d*.423,base+.044,.177],.094,.138,p.darkwood,'cube',Tex.Wood)
      }
      for(let j=1;j<=9;j++){
         const u=j/9
         g.pin(0,a+(base-a)*u,1.034-.857*u,.843,.057,.187,p.cedar,Tex.Wood)
      }
   }
   g.origin(b)
}
function loftWindows(g:Brush,b:Building,xs:number[],side:number,y:number,top:number,lod:Level){
   const joined=side===(b.id==='융문루'?2:1)
   const low=y+.351,high=top-.186
   for(let i=1;i<xs.length;i++){
      const l=xs[i-1],r=xs[i],x=(l+r)/2,w=r-l
      if(joined){
         // A view of the shuttered rear elevation from the inner door.
         g.pin(x,top-.103,0,w,.21,.147,p.rust,Tex.Wood)
         continue
      }
      g.pin(x,y+.147,-.071,w,.294,.094,p.red2,Tex.Wood)
      g.pin(x,top-.084,-.071,w,.221,.107,p.red2,Tex.Wood)
      g.pin(x,(high+low)/2,-.129,w,high-low+.133,.049,p.red2,Tex.Wood)
      if(lod===2){
         sillBand(g,l+.176,r-.176,y+.058,.18,-.018,6,0x84c388)
         sashes(g,l+.169,r-.169,low,high,-.057,4,Tex.GreenLeaf,0xe3ffd9)
      }else{
         g.quad([l,low,-.047],[r,low,-.047],[r,high,-.047],[l,high,-.047],wh,Tex.GreenLeaf,4)
         g.quad([l,y+.051,0],[r,y+.051,0],[r,y+.256,0],[l,y+.256,0],0xb6d587,Tex.Sill,1.5)
      }
      if(lod)g.pin(x,low-.051,0,w,.107,.175,p.red2,Tex.Wood)
   }
}
