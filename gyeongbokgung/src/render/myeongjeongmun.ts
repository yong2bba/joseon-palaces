// Measured east and west faces of the gatehouse. The 12 x 2 ranges
// meet the gate only via hanging panels. Their eaves are independent.
import {span,type Building,type V3} from '../plan'
import {court} from './courts'
import {paint as p,Tex,tint} from './palette'
import {frame,type Frame} from './timber'
import {roof,underGable,type Level} from './roofs'
import {openDoors} from './honghwa'
import {clouds,vents,tiles,guard} from './carvings/myeongjeong'
import {doorRing} from './carvings/hardware'
import type {Brush,Carving} from './brush'
import {stair} from './masonry'
import type {Ramp} from '../sections'

const white=0xffffff,{PI,cos,sin}=Math
function treads(g:Brush,s:Ramp,lod:Level){
 if(s.n<7)return stair(g,s,lod)
 const {x,z,w,angle,n,bottom,top,length}=s
 const mid=n===7,rise=(top-bottom)/n,step=length/n
 g.set(x,0,z,angle)
 for(let j=0;j<n;j++){
    const high=top-j*rise
    const k=lod===2?mid?j%2?3:4:2:1
    const at=(i:number)=>w*((i+(i&&i!==k?.179*sin(j*4.12+i*1.417):0))/k-.5)
    for(let i=0;i<k;i++){
       const a=at(i),c=at(i+1)
       g.pin((a+c)/2,(high+bottom)/2-.004,(j+.5)*step,c-a-.008,high-bottom+.008,step+.002,
         tint(p.stone,.973+.042*sin(i*3.592+j*5.891)),Tex.Granite,.585*(c-a),.314)
    }
 }
}
// Middle cheeks are plain blocks. The wedges on both ends follow
// the painting, with deeply curved tops and a low projecting foot.
function stairSides(g:Brush,lod:Level){
 for(const [x,w,d,h] of [[-3.024,.299,2.368,.511],[3.133,.268,2.36,.538]]){
    const side=(z:number,y:number,s:number):V3=>[x+s*w/2,y,z+5.128]
    const arc=(u:number)=>1.691-(1.69-h)*(1-Math.sqrt(1-.91*u*u))/.7
    const n=lod===2?16:6
    for(let i=0;i<n;i++){
       const l=i/n,r=(i+1)/n,a=arc(l),b=arc(r)
       g.quad(side(d*l,a,-1),side(d*l,a,1),side(d*r,b,1),side(d*r,b,-1),p.stone,Tex.Granite,.32,.118)
       for(const k of [-1,1])g.quad(side(d*l,.361,k),side(d*l,a,k),side(d*r,b,k),side(d*r,.361,k),p.slab,Tex.Granite,.137,.553)
    }
    g.pin(x,h*.5,5.128+d-.036,w,h,.078,p.slab,Tex.Granite)
 }
 for(const [x,d] of [[-6.163,2.732],[5.974,2.532]]){
    g.part(lod===2?clouds.near:clouds.far,x,.002,5.128+d/2,.31,1.683,d,white)
 }
}
function panelling(g:Brush,x:number,w:number,y:number,h:number,lod:Level,braces=false){
 const a=y+.165,b=y+h*.344,c=y+h-.221
 g.box(x,y+h/2,0,w,h,.099,0xb34e39,Tex.Wood,w*.794,1.236)
 if(!lod)return
 const n=Math.round(w/.336)
 for(let j=1;j<n;j++)g.pin(x+w*(j/n-.5),y+h/2,.045,.014,h,.016,p.red2)
 for(const v of [a,b,c])g.pin(x,v,0,w,.184,.217,p.red2,Tex.Wood)
 if(braces)for(const k of [-1,1]){
    g.beam([x-k*w*.466,b,-.066],[x+k*w*.466,c,-.066],.138,.078,0x91392b,'cube',Tex.Wood)
 }
 if(lod===2)for(const v of [b,c])for(const k of [-1,1])g.pin(x,v+k*.063,.114,w,.017,.021,0xd58760)
}
export function wingLink(g:Brush,b:Building,lod:Level){
 const w=b.width,y=1.599
 g.box(0,y/2,0,w+.014,y,1.583,p.slab,Tex.Blocks,1.14,1.08)
 panelling(g,0,w+.074,y,b.height-y,lod)
 if(lod)g.pin(0,b.height-.123,0,w+.231,.267,.321,0x91372b,Tex.Wood)
}
const gallery:NonNullable<Frame['face']>=(g,b,f,xs,side,lod)=>{
 const s=b.survey!.storeEnd!,y=f.base,h=f.crown-y
 for(let i=1;i<xs.length;i++){
    if(side===0&&(s>0?i<=xs.length-s-1:i>-s))continue
    panelling(g,(xs[i]+xs[i-1])/2,xs[i]-xs[i-1],y,h,lod,side===2)
 }
}
export function* wing(g:Brush,b:Building,lod:Level){
 const s=b.survey!,x=span(b.grid[0]),z=span(b.grid[1]),eave=s.eave!,base=b.platform
 court(g,b,lod)
 const j=s.storeEnd!,u=x[j>0?x.length-1-j:-j]
 frame(g,b,{x,z,base,crown:base+b.columnHeight,eave,mode:'gallery',face:gallery},lod)
 g.box(u,base+b.columnHeight/2,0,.148,b.columnHeight,b.depth,p.red2,Tex.Wood,.176,1.085)
 yield
 roof(g,b,{w:b.width,d:b.depth,y:eave,top:b.height,e:s.overhang!,up:.212},lod)
}

const side:NonNullable<Frame['face']>=(g,b,f,xs,face,lod)=>{
 if(face%2)for(let j=1;j<xs.length;j++){
    panelling(g,(xs[j]+xs[j-1])/2,xs[j]-xs[j-1],f.base,f.crown-f.base,lod,true)
 }
}
// Table 4-4. Rows here run back to front, unlike the plate numbers.
const stones=[
 [[928,1280,559],[877,823,354],[928,1003,373],[909,994,391]],
 [[840,897,450],[1583,1110,233],[1542,851,250],[1264,914,417]],
 [[1060,1126,383],[1187,967,323],[1330,1145,249],[875,849,372]]
]
// A broad, partly buried slab cut roughly square below the
// circular seat. The sides incline inwards above floor level.
const foot:Carving={name:'명정문 주초 하부',make(g){
 const edge=(j:number,y:number,r:number):V3=>{
    const a=PI*(j+.5)/4
    return [Math.sign(cos(a))*r*(Math.abs(cos(a))>.5?.5:.357),y,Math.sign(sin(a))*r*(Math.abs(sin(a))>.5?.5:.357)]
 }
 for(let i=0;i<8;i++){
    const a=edge(i,0,.996),b=edge(i+1,0,.996),c=edge(i+1,.216,.931),d=edge(i,.216,.931)
    const e=edge(i,.719,.662),f=edge(i+1,.719,.662)
    g.quad(a,d,c,b,0xeee8df,Tex.Granite,.298,.122)
    g.quad(d,e,f,c,0xe6e1d9,Tex.Granite,.304,.195)
    g.tri(e,f,[0,.72,0],white,Tex.Granite)
 }
}}
function posts(g:Brush,b:Building,xs:number[],zs:number[],lod:Level){
 const r=b.platform
 for(const [j,z] of zs.entries())for(const [i,x] of xs.entries()){
    const [w,d,h]=stones[j][i].map(v=>v*.001)
    const middle=j===1&&(i===1||i===2),a=middle?7.129:4.603
    const c=middle?.574:j===0?.548:i===0?.565:.552
    const t=r+h-.021,hi=r+a
    if(lod&&!middle)g.part(foot,x,r-.008,z,w,h,d,p.stone)
    else g.pin(x,r+h*.349,z,w,h*.728,d,p.slab,Tex.Granite)
    if(middle)g.pin(x,r+h*.799,z,w*.987,h*.394,d*.978,p.stone,Tex.Granite)
    else g.lathe(x,r,z,[[c*.8,h*.489],[c*.726,h*.843],[c*.665,h*.941],[c*.598,h],[c*.457,h]],lod===2?18:8,p.stone,Tex.Granite)
    g.part(lod===2?'pillar':'roll',x,(t+hi)/2,z,c,hi-t,c,p.red,Tex.Post)
    if(!lod)continue
    g.part('wood',x,hi-.256,z,c*1.008,.492,c*1.008,white,Tex.Meoricho)
    if(j===2)doorRing(g,x,r+1.529,z+c*.497,.773,0,lod===2)
 }
}

// Plate 244. The centre head has a pair of openwork curls. No opaque
// disc behind the two lobes; the roof framing is visible between them.
const spike:Carving={name:'명정문 홍살',make(g){
 g.lathe(0,0,0,[[.021,0],[.021,.239],[.039,.29],[.031,.383],[.024,.472],[.003,.656]],8,0xad4029,Tex.Wood,.78)
}}
const swirl:Carving={name:'명정문 홍살 태극',make(g){
 const red=0xa53520
 for(const s of [-1,1]){
    g.box(s*.169,.269,0,.038,.542,.051,red,Tex.Wood)
    for(let i=0;i<10;i++){
       const point=(t:number,b:number):V3=>[s*(.178*cos(t*PI/2)+.029*sin(PI*t*3)+b*.045),.527+t*.492,0]
       g.quad(point(i*.1,0),point((i+1)*.1,0),point((i+1)*.1,1),point(i*.1,1),red)
    }
    for(let j=0;j<24;j++){
       const a=j*PI/24,b=(j+1)*PI/24
       const pt=(v:number,r:number):V3=>[s*r*cos(v),.377+s*r*sin(v),0]
       g.quad(pt(a,.121),pt(a,.173),pt(b,.173),pt(b,.121),red)
       const knot=(v:number,r:number):V3=>[s*r*cos(v),.377+s*(.065+r*sin(v)),.001]
       g.quad(knot(PI+a,.044),knot(PI+a,.081),knot(PI+b,.081),knot(PI+b,.044),red)
    }
    g.quad([0,.047,0],[s*.151,.169,0],[s*.151,.224,0],[0,.119,0],red)
    g.quad([0,.653,0],[s*.054,.814,0],[0,1.109,0],[-s*.054,.814,0],red)
 }
}}
function screen(g:Brush,b:Building,xs:number[],lod:Level){
 openDoors(g,b,xs,lod,true)
 for(const [i,[w,h]] of b.survey!.leaves!.entries()){
    const x=(xs[i]+xs[i+1])/2,central=i===1,low=b.platform+h+(central?.432:.4)
    const cap=low+.394,dx=(w+.051)/3
    for(let j=-1;j<=1;j++){
       const u=x+j*dx
       g.part(lod===2?vents.near:vents.far,u,low+.197,.016,dx,1,1,white)
       if(j)g.pin(u-j*dx/2,low+.193,.016,.114,.395,.169,p.red,Tex.Wood)
    }
    g.pin(x,cap+.061,0,w+.17,.131,.236,p.red2,Tex.Wood)
    const t=cap+.123,bar=t+.674
    g.pin(x,bar,0,w+.344,.151,.189,p.red,Tex.Wood)
    const count=central?24:i?22:23
    for(let j=0;j<count;j++){
       const sign=j<count/2?-1:1
       const u=x+(j+.5-count/2)*(w-(central?.341:0))/count+(central?sign*.19:0)
       const z=bar+.381+(central?.091:0)+.075*cos((u-x)*1.673)
       g.pin(u,(t+z)/2,0,.043,z-t,.05,p.red,Tex.Wood)
       g.part(spike,u,z,0,1,1,1,white)
    }
    if(central)g.part(swirl,x,bar+.047,.014,1,1.199,1,white)
    else g.pin(x,bar+.255,.026,.053,.411,.067,p.red2)
 }
}
// End coffers and a high exposed central truss. Plate 458 puts the
// ridge purlin 8.041 m above the datum. The spikes stop below it.
function truss(g:Brush,b:Building,xs:number[],lod:Level){
 const w=2*underGable(b),d=b.depth,r=b.platform
 for(const x of xs){
    const end=Math.abs(x)>4
    for(const k of [-1,1]){
       g.pin(x,r+6.112,k*1.571,.334,.39,3.063,p.red2,Tex.Wood)
       g.box(x,r+6.109,k*1.474,.356,.278,2.73,white,Tex.HeadBeam,.092,1)
       if(end)continue
       g.pin(x,r+6.569,k*1.268,.281,.423,.279,p.green,Tex.Wood)
       g.pin(x,r+7.128,k*.813,.194,.325,.308,p.deep,Tex.Wood)
       for(const s of [-1,1])g.beam([x+s*.081,r+7.105,0],[x+s*.081,r+6.821,k*.812],.111,.134,0x468d75,'cube',Tex.Wood)
    }
    // On the two hipped ends the short tie bears directly on the
    // cross-beams. Only the inner frames continue up to the purlins.
    g.pin(x,r+(end?6.487:6.764),0,.356,.37,2.993,p.green,Tex.Wood)
    if(!end)g.pin(x,r+7.274,0,.273,.751,.335,p.red,Tex.Wood)
    if(end){
       g.floor(x*.84,r+5.964,0,2.348,d-.033,white,Tex.Coffer,3,8)
       g.pin(x*.681,r+5.934,0,.182,.162,d-.028,p.red2,Tex.Wood)
    }
 }
 const rows=[[0,8.041,.32],[1.223,6.895,.31],[2.084,6.46,.32],[d/2,6.085,.271]]
 for(let j=0;j<rows.length;j++)for(const k of [-1,1]){
    const [u,y,c]=rows[j],z=u*k
    if(j||k===1){
       g.beam([-w/2,r+y,z],[w/2,r+y,z],c,c,0x96483c,'roll',Tex.Wood)
       g.pin(0,r+y-.207,z,w,c*.501,c*.472,p.green,Tex.Wood)
    }
    if(!j)continue
    const [v,t]=rows[j-1],a=k*v
    g.quad([-w/2,r+t+.237,a],[w/2,r+t+.237,a],[w/2,r+y+.237,z],[-w/2,r+y+.237,z],p.rust,Tex.Wood,4.615,.613)
    for(const s of [-1,1])g.quad([s*w/2,r+t+.236,a],[s*w/2,r+y+.236,z],[s*w/2,r+5.74,z],[s*w/2,r+5.74,a],p.red2,Tex.Wood)
    if(lod===2)for(let i=-18;i<=18;i++){
       const x=i*w/37
       g.beam([x,r+t+.158,a],[x,r+y+.158,z],.161,.161,0x60957f,'rafter',Tex.Wood)
    }
 }
}
export function* myeongjeongmun(g:Brush,b:Building,lod:Level){
 const x=span(b.grid[0]),z=span(b.grid[1]),s=b.survey!,base=b.platform
 court(g,b,lod,treads)
 stairSides(g,lod)
 posts(g,b,x,z,lod)
 yield
 frame(g,b,{x,z,base,crown:base+b.columnHeight,eave:s.eave!,mode:'passage',customPosts:true,face:side,sign:true},lod)
 if(lod){
    screen(g,b,x,lod)
    truss(g,b,x,lod)
 }
 yield
 roof(g,b,{w:b.width,d:b.depth,e:s.overhang!,y:s.eave!,top:b.height,gable:s.gable,inset:s.inset,ceramics:tiles,guard},lod)
}
