import {at,rad,span,type Building} from '../plan'
import {stepsById} from '../sections'
import type {Brush} from './brush'
import {Tex,paint as p,tint} from './palette'
import {frame,type Frame} from './timber'
import {overhang,roof,type Level} from './roofs'
import {stair} from './masonry'
import {greenSill,woodenFlight} from './huijeongdang'
import {board,gyeja} from './carvings/banquet-rail'
import {footLong} from './carvings/inscribed-rock'
import {easternGuard} from './carvings/east-crest'
import {sashes,transoms} from './carvings/domestic'
import {redSquares} from './carvings/donggwol-lattice'
import {bud} from './carvings/wings'
import {libraryBud} from './carvings/brackets'

const {PI,round,abs,hypot}=Math
const red=0xaa3c2e,wh=0xffffff

// The pre-fire paintings put low, red, pierced boards outside the
// principal posts. Break the rail at two flights, three at Hwangyeongjeon.
function gallery(g:Brush,b:Building,lod:Level){
 const y=b.platform,s=b.survey!.portico!
 for(const [u,v,r,t] of s.rails){
    const [x,z]=at(b,u,v),w=hypot(r-u,t-v),n=Math.max(1,round(w/.558))
    const d=w/n
    g.set(x,0,z,b.orientation*rad+Math.atan2(v-t,r-u))
    g.pin(w*.5,y-.083,0,w+.119,.203,.153,p.red2,Tex.Wood,w/2,.23)
    g.pin(w*.5,y+.043,0,w+.078,.087,.089,red,Tex.Wood,w/2,.185)
    g.pin(w*.5,y+.346,0,w+.063,.076,.118,p.red,Tex.Wood,w/2,.136)
    g.beam([-.028,y+.561,.113],[w+.028,y+.561,.113],.093,.091,red,'wood',Tex.Wood,w/2,.16)
    if(!lod){
       g.pin(w*.5,y+.182,0,w,.263,.049,0x86ad7b,Tex.Sill,w,.75)
       continue
    }
    for(let i=0;i<=n;i++){
       const a=i*d
       if(i)g.part(lod===2?board.near:board.far,a-d*.5,y+.191,0,d/.59,.918,1,0xeaffc9)
       g.pin(a,y+.166,0,.054,.347,.085,p.red2,Tex.Wood)
       g.part(lod===2?gyeja.near:gyeja.far,a,y+.031,.006,.933,.737,.356,wh)
       g.pin(a,y+.488,.116,.104,.061,.142,0x5d9065,Tex.Wood)
    }
 }
 g.origin(b)
}

// The gallery stands above the ashlar. A separate foot at every outer
// column means there is daylight below both ends of the projecting deck.
function ground(g:Brush,b:Building,xs:number[],zs:number[],lod:Level){
 const y=b.platform,q=b.survey!.portico!,gc=b.id==='경춘전'
 const [l,t,r,v]=q.slabs[0],u=b.width/2,d=b.depth/2
 for(const [a,c,e,f,h] of q.plinths!){
    const x=(a+e)/2,z=(c+f)/2
    g.pin(x,(h-.037)*.5,z,e-a,h+.037,f-c,0xaba393,Tex.Granite,(e-a)/2.71,(f-c)/2.36)
    g.floor(x,h+.003,z,e-a,f-c,0xe3d6bd,Tex.Paving,(e-a)/3.4,(f-c)/3.13)
 }
 const behind=d-(gc?.929:1.368),a=u-(gc?.617:.977)
 g.box(0,(y-.326)*.5,(behind-d)/2,2*a,y-.155,d+behind,0xd3c3ab,Tex.Blocks,a*.615,1.735)
 if(lod){
    for(const h of [.13,y-.232]){
       g.pin(0,h,(behind-d)/2,a*2+.13,.201,d+behind+.196,p.slab,Tex.Granite,a*.327,1)
    }
    for(const side of [-1,1]){
       const x=side*(u-1.117)
       g.pin(x,.566,behind+.009,.65,.538,.052,0x483126,Tex.Wood)
       for(let i=-4;i<=4;i++){
          g.pin(x+i*.069,.567,behind+.053,.027,.519,.042,p.rust,Tex.Wood)
          if(i%2===0)g.pin(x,.567+i*.052,behind+.08,.626,.022,.033,p.red2,Tex.Wood)
       }
    }
 }
 const pile=(x:number,z:number,wood=false)=>{
    const h=y-.137
    if(wood){
       g.pin(x,h/2,z,.161,h,.161,red,Tex.Post)
       g.pin(x,.196,z,.279,.165,.292,p.stone,Tex.Granite)
    }else{
       const scale=(h-.107)/2.031
       g.part(lod===2?footLong.near:footLong.far,x,h-scale*.35,z,.879,scale,.879,0xc0b59f)
       g.pin(x,h-.074,z,.376,.147,.364,p.slab,Tex.Granite)
    }
 }
 for(const x of xs){
    for(const z of [-d,d])pile(x,z)
    g.pin(x,y-.172,(t+v)/2,.149,.193,v-t,p.red2,Tex.Wood)
 }
 for(const z of zs){
    if(abs(z)<d-.01){
       pile(-u,z)
       pile(u,z)
    }
    g.pin((l+r)/2,y-.157,z,r-l,.18,.182,p.red2,Tex.Wood)
 }
 if(gc)for(const z of [-d,-1.59,1.59,d])pile(l+.315,z,true)
 const x=(l+r)/2,z=(t+v)/2
 g.pin(x,y-.094,z,r-l,.171,v-t,0x873e2a,Tex.Wood,(r-l)/2,(v-t)/2)
 g.floor(x,y,z,r-l,v-t,0xf1bc7c,Tex.Maru,(r-l)/1.814,(v-t)/1.696)
 if(lod)for(const a of xs)g.pin(a,y-.018,d-.13,.103,.044,2.797,0x944321,Tex.Wood)
 for(const a of xs)for(const c of zs){
    if(abs(a)<u-.01&&abs(c)<d-.01&&c!==zs[3])continue
    const w=b.survey!.postWidth!
    g.pin(a,y+b.columnHeight*.5,c,w,b.columnHeight,w,p.red,Tex.Post)
    if(lod){
       g.pin(a,y+.053,c,w+.025,.107,w+.024,p.red2,Tex.Wood)
       g.pin(a,y+b.columnHeight-.259,c,w+.029,.326,w+.034,wh,Tex.CloudArm)
    }
 }
}

// The two large square-gridded red enclosures have smaller ochre doors
// set into them. Those doors stop at the lintel, leaving a continuous
// row of red lattice above. Compare 2277 with the surviving green leaves.
function woven(g:Brush,l:number,r:number,y:number,h:number,lod:Level){
 if(!lod){
    g.pin((l+r)*.5,y+h*.5,0,r-l,h,.066,0xffceb3,Tex.Lattice,(r-l)/.6,h/.773)
    return
 }
 const n=Math.max(1,round((r-l)/.68)),d=(r-l)/n
 for(let i=0;i<n;i++){
    const x=l+(i+.5)*d
    redSquares(g,x,y,.019,d,h,lod===2)
    if(i)g.pin(x-d/2,y+h/2,.029,.041,h,.059,p.red2,Tex.Wood)
 }
}
function casements(g:Brush,x:number,w:number,y:number,head:number,lod:Level,kind:'ochre'|'red'|'small'|'pierced'|'folded'|'shutters'){
 const l=x-w/2,r=x+w/2,h=head-y
 g.pin(x,y+h/2,-.097,w+.117,h,.139,p.darkwood,Tex.Wood)
 const rim=kind==='folded'?.146:.426
 const lower=y+rim,top=head-.541,count=w>2.167?4:2
 const warm=kind!=='shutters'
 if(kind==='small'||kind==='pierced'||kind==='red'){
    g.pin(x,y+.056,0,w,.118,.227,red,Tex.Wood)
    if(kind!=='red'){
       const pierced=kind==='pierced'
       const width=Math.min(w*.667,1.446),upper=head-(pierced?.333:.812)
       const bottom=y+(pierced?.364:.12)
       if(pierced)greenSill(g,x,y,width,.362,lod)
       for(const s of [-1,1]){
          const a=x+s*width/2,b=x+s*w/2
          woven(g,Math.min(a,b),Math.max(a,b),y+.118,h-.206,lod)
          g.pin(a,y+h/2,.028,.078,h,.129,red,Tex.Wood)
       }
       woven(g,x-width/2,x+width/2,upper,head-upper-.081,lod)
       g.pin(x,upper,.017,width,.086,.143,red,Tex.Wood)
       if(pierced)g.pin(x,bottom-.029,.052,width,.059,.161,p.red,Tex.Wood)
       if(lod)sashes(g,x-width/2,x+width/2,bottom,upper-.041,.034,2,Tex.LiftingDoor,0xfff3c9,'warm')
       else g.pin(x,(bottom+upper)/2,0,width,upper-bottom,.059,0xf2ca83,Tex.LiftingDoor,2,1)
    }else{
       woven(g,l,r,y+.112,top-y-.112,lod)
       g.pin(x,top,.019,w,.087,.116,p.red,Tex.Wood)
       if(lod)transoms(g,l,r,top+.041,head-.109,.023,2,true)
    }
 }else{
    if(kind!=='folded')greenSill(g,x,y,w,rim-.04,lod)
    g.pin(x,lower-.051,.023,w,.102,.193,p.red,Tex.Wood)
    g.pin(x,top,.019,w,.098,.155,red,Tex.Wood)
    if(lod){
       transoms(g,l,r,top+.05,head-.112,.011,2,true)
       sashes(g,l,r,lower,top-.046,.034,count,warm?Tex.LiftingDoor:Tex.GreenLeaf,
              warm?0xfff1d3:0xe3f8d8,warm?'warm':undefined)
    }else{
       g.pin(x,(lower+top)/2,.016,w,top-lower,.064,warm?0xffefc9:0xc2dabe,Tex.Lattice,count,2)
       g.pin(x,head-.308,.016,w,.331,.073,wh,Tex.Transom,w,1)
    }
 }
 g.pin(x,head-.047,.012,w+.078,.139,.176,wh,Tex.HeadBeam,w*.41)
}

function elevation(g:Brush,b:Building,f:Frame,xs:number[],side:number,lod:Level,c:number){
 const gc=b.id==='경춘전',y=f.base,high=f.crown-.174,mid=b.grid[0][3]
 const tile=(i:number,x:number,d:number)=>{
    if(!lod)return
    const n=d>2.55?2:1
    for(let j=0;j<n;j++){
       const u=x+d*((j+.5)/n-.5)
       const petal=gc?bud:libraryBud
       g.part(lod===2?petal.near:petal.far,u,f.crown+.094,c*.43,Math.min(1.094,d/n*.618),gc?.254:.29,1,gc?0xfffaea:0xe8ffe1)
       g.pin(u,f.crown+.377,.127,.196,.091,.157,p.green,Tex.Wood)
       if(lod===2)g.pin(u,f.crown+.431,.12,.259,.039,.171,0xedd3a1,Tex.Wood)
    }
    g.pin((xs[i]+xs[i+1])/2,f.crown-.213,.09,d,.05,.053,p.red2,Tex.Wood)
 }
 for(let i=0;i<xs.length-1;i++){
    const x=(xs[i]+xs[i+1])*.5,d=xs[i+1]-xs[i],w=d-c*.753
    tile(i,x,d)
    if(gc&&side===3)continue
    if(side===0&&i>=2&&i<=4)continue
    const kind=side===2?'shutters':side===0&&(i===1||i===5)&&!gc?'small':gc?'ochre':'red'
    casements(g,x,w,y,high,lod,kind)
 }
 if(!side){
    const recess=b.grid[1][0]
    // The three recessed bays have a separate ceiling over the porch
    // and the return at each end of the porch has its own screen.
    g.pin(0,high+.033,-recess*.5,3*mid,.145,recess,0x619273,Tex.Wood)
    if(lod){
       g.floor(0,high-.048,-recess*.5,3*mid,recess,0xfff3de,Tex.Coffer,12,3)
       for(const a of [-1.5,-.5,.5,1.5])g.pin(a*mid,high-.087,-recess/2,.134,.136,recess,wh,Tex.Eave)
    }
    const set=(x:number,z:number,a:number)=>{
       const [u,v]=at(b,x,z)
       g.set(u,0,v,b.orientation*rad+a)
    }
    const top=b.grid[1][1]
    set(0,top,0)
    for(const i of [-1,0,1])casements(g,mid*i,mid-c*.767,y,high,lod,!gc||i?'ochre':'folded')
    for(const i of [-1,1]){
       set(i*mid*1.5,top+recess*.5,-i*PI/2)
       casements(g,0,recess-c*.744,y,high,lod,'ochre')
    }
    set(0,b.depth/2,0)
 }else if(gc&&side===3){
    // Four transoms above three new panels. They are in two planes.
    const offset=.839
    for(let i=1;i<xs.length;i++){
       const l=xs[i-1]+c/2,r=xs[i]-c/2
       if(lod)transoms(g,l,r,high-.534,high-.132,.013,2,true)
       g.pin((l+r)/2,high-.081,.194,r-l+.12,.155,.791,wh,Tex.HeadBeam)
    }
    const [x,z]=at(b,-b.width/2-offset,0)
    g.set(x,0,z,b.orientation*rad-PI/2)
    const d=b.depth/3
    g.pin(0,high-.602,-offset*.5,b.depth,.138,offset+.138,0x81402b,Tex.Wood)
    g.pin(0,high-.644,-offset*.5,b.depth,.054,offset+.109,p.deep,Tex.Wood)
    for(let j=-1;j<=1;j++){
       const u=j*d
       casements(g,u,d-.057,y,high-.651,lod,'pierced')
       g.pin(u-d/2,(y+high-.591)*.5,.023,.079,high-y-.591,.128,p.red2,Tex.Wood)
    }
    g.pin(d*1.5,(y+high-.591)*.5,.023,.079,high-y-.591,.128,p.red2,Tex.Wood)
    for(const k of [-1,1]){
       const [a,v]=at(b,-b.width/2-offset*.5,k*b.depth/2)
       g.set(a,0,v,b.orientation*rad+(k===1?0:PI))
       woven(g,-offset/2,offset/2,y,high-y-.602,lod)
       g.pin(0,high-.312,0,offset,.628,.085,red,Tex.Wood)
    }
    const [u,v]=at(b,-b.width/2,0)
    g.set(u,0,v,b.orientation*rad-PI/2)
 }
}

export function* queenHall(g:Brush,b:Building,lod:Level){
 const x=span(b.grid[0]),z=span(b.grid[1]),s=b.survey!
 const base=b.platform,eave=s.eave!,gc=b.id==='경춘전'
 for(const [i,flight] of stepsById.get(b.id)!.entries()){
    if(gc||i===2)woodenFlight(g,flight,lod)
    else stair(g,flight,lod)
 }
 g.origin(b)
 ground(g,b,x,z,lod)
 gallery(g,b,lod)
 yield
 frame(g,b,{x,z,base,crown:base+b.columnHeight,eave,mode:'hall',sign:true,face:elevation,customPosts:true},lod)
 yield
 roof(g,b,{w:b.width,d:b.depth,y:eave,top:s.ridgeSection![0]-.605,e:overhang(b),inset:s.inset,gable:s.gable,spring:.542,guard:easternGuard},lod)
}
