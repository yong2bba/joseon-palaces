import {flights,land,landEdge,sloping,touchesSlope} from '../land'
import {gardenGroups} from './gardens'
import {grade} from './grade'
import {buk,edition} from '../edition'
import {extent,holes,buildings} from '../plan'
import * as THREE from 'three'
import {finish} from './pixels'
import polygon, {type Polygon} from 'polygon-clipping'
import {random,bounds,findGround,grounds,known,len,mix,ring,smoothstep,type V2,type V3} from '../plan'
import {courseLevel,gateYards,approach,banquetIsland,banquetPond,inlets,lakeLevel,northBeds,pondStones,windStand,gardenStones,gardenSteps,guardians,isles,platforms,rails,waterShapes,wells} from '../sections'
import {unit,Brush,carvingDistance,repeatGroup} from './brush'
import {carveGuardian} from './guardians'
import {fan,distantGroves} from './groves'
import {casts,type Daylight} from './light'
import {paint as p,Tex,tint} from './paint'
import {terraceRail,terraceFigures} from './terrace'
import {lotusGarden,hyangwonIsland} from './lotus'
import {lakeside} from './lakeside'
import {lakeWater} from './carvings/lake-water'
import {stores} from '../jars'
import {jarTerraces} from './jangdok'
import {well} from './wells'
import {rank} from './carvings/ranks'
import {processions} from '../sections'
import {courtTablets,courtVessels} from './court'
import {stoneGuardians} from './yeongje'
import {stair} from './masonry'
import {spring} from './carvings/spring'
import {windStone} from './carvings/wind'
import {gardenStone} from './carvings/garden-stone'
import {gateRail} from './woldae'

export const waterHeight=-.462
const {abs,min,max,sin,cos,PI}=Math
export function corners(x:number,z:number,w:number,d:number,r=0,steps=7):V2[]{
 if(!r)return [[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]
 const pts:V2[]=[]
 for(let j=0;j<4;j++)for(let i=0;i<=steps;i++){
   const a=(j+i/steps)*PI*.5
   const u=x+(j===0||j===3?1:-1)*(w*.5-r)+cos(a)*r
   const v=z+(j<2?1:-1)*(d*.5-r)+sin(a)*r
   pts.push([u,v])
 }
 return pts
}
function channel(p:V2[],w:number):V2[]{
 const sides:V2[][]=[[],[]]
 for(let i=0;i<p.length;i++){
   const a=p[max(0,i-1)],b=p[i],c=p[min(p.length-1,i+1)]
   const n=(x:V2,y:V2)=>[(y[1]-x[1])/(len(x,y)||1),(x[0]-y[0])/(len(x,y)||1)]
   const l=n(a,b),r=n(b,c),m=w*.5/(1+l[0]*r[0]+l[1]*r[1])
   for(let k=0;k<2;k++){
     const d=m*(k?1:-1)
     sides[k].push([b[0]+d*(l[0]+r[0]),b[1]+d*(l[1]+r[1])])
   }
 }
 return sides[0].concat(sides[1].reverse())
}
function close(v:V2[]):V2[]{return [...v,v[0]]}
function clean(coords:V2[]){
 return coords.filter(([x,z],i)=>i===0||Math.abs(coords[i-1][0]-x)>.0001||Math.abs(coords[i-1][1]-z)>.0001)
}
export const shore=(()=>{
 const lakes=waterShapes.map(q=>[close(q.r?corners(q.x,q.z,q.w,q.d,q.r):q.g.points)])
 const rivers=grounds.filter(g=>g.kind==='stream'||g.kind==='spring'&&g.points.length>1).map(q=>[close(channel(q.points,q.width!))])
 const bodies=lakes.concat(rivers)
 return bodies.length?polygon.union(bodies[0],...bodies.slice(1)):[]
})()
// Only the connected stream reaches Yeongjegyo. Preserve the levels of the
// two big ponds, their islands, smaller reservoirs and the separate spring.
const outflow=findGround('stream').find(q=>q.name==='금천')?.points.at(-1)
export const geumcheon=buk&&outflow?shore.find(q=>q[0].some(([x,z])=>Math.hypot(x-outflow[0],z-outflow[1])<4)):undefined
export const banquetShore=banquetPond?shore.find(q=>q[0].some(([x,z])=>Math.hypot(x-banquetPond.g.points[0][0],z-banquetPond.t)<.001)):undefined
export const streamLevel=(z:number)=>mix(waterHeight,-1.818,smoothstep(-338,-198,z))
// A closed pond shares one level all around the shore. Exterior
// channels follow the banks. Deepen the channel in front of a vaulted
// bridge instead of filling the barrel almost to the crown.
const vaulted=buildings.filter(b=>!buk&&b.structure==='bridge'&&
   (b.form==='gardenArch'||b.name==='옥천교'||b.name==='금천교'&&b.form!=='slab'))
export function river(z:number,x:number){
 const profile=courseLevel(x,z)
 if(profile!==undefined)return profile
 let depth=-waterHeight
 for(const b of vaulted){
    const d=Math.hypot(x-b.center[0],z-b.center[1])
    const value=b.form==='ansang'?1.998:b.name==='옥천교'?1.22:b.form==='stoneArch'?(b.survey?.deck?.waterDepth??2.115):b.form==='gardenArch'?1.352:1.629
    depth=Math.max(depth,value*smoothstep(b.width*.5+39,b.width*.5+6,d))
 }
 return land(x,z)-depth
}
const pools=new Map<Polygon,number>()
const levels=new Map<typeof waterShapes[number],number>()
if(!buk)for(const p of shore){
 const {x,z,w,d}=bounds(p[0])
 const pool=waterShapes.find(q=>Math.abs(x-q.x)+Math.abs(z-q.z)+Math.abs(w-q.w)+Math.abs(d-q.d)<.1)
 if(!pool)continue
 let low=land(x,z)
 for(let i=1;i<p[0].length;i++){
    const a=p[0][i-1],b=p[0][i],n=Math.ceil(len(a,b))
    for(let j=0;j<n;j++)low=min(low,land(mix(a[0],b[0],j/n),mix(a[1],b[1],j/n)))
 }
 const level=pool.g.level??(low+waterHeight)
 pools.set(p,level)
 levels.set(pool,level)
}
export function waterLevel(q:typeof waterShapes[number]){
 return q===banquetPond?lakeLevel:levels.get(q)??land(q.x,q.z)+waterHeight
}
export function waterBody(p:Polygon){
 const h=pools.get(p)
 return h===undefined?river:()=>h
}
function triangles(outer:V2[],holes:V2[][]){
 const vector=([x,z]:V2)=>new THREE.Vector2(x,z)
 return THREE.ShapeUtils.triangulateShape(outer.map(vector),holes.map(h=>h.map(vector)))
}
export function surface(g:Brush,p:Polygon,height:number|((z:number,x:number)=>number),col:number,tex:Tex,size:number){
 const [rim,...holes]=p.map(q=>clean(q.slice(0,-1)))
 if(rim.length<3)return
 const vertices=rim.concat(...holes)
 if(!buk&&height===river)return grade(g,vertices,triangles(rim,holes),height,col,tex,size)
 if(sloping&&typeof height==='number'&&[Tex.Earth,Tex.Meadow,Tex.Avenue,Tex.Paving,Tex.White,Tex.Flags,Tex.Basin].includes(tex)){
    const {l,r,t,b}=bounds(rim)
    if(touchesSlope(l,t,r,b))return grade(g,vertices,triangles(rim,holes),height,col,tex,size)
 }
 const start=g.count
 for(const [x,z] of vertices)g.vertex([x,typeof height==='number'?height:height(z,x),z],[0,1,0],col,tex,x/size,-z/size)
 for(const [a,b,c] of triangles(rim,holes))g.face(start+a,start+c,start+b)
}
// Short granite kerbs mark the three walking strips. Leave the joints
// visible along this continuous raised sill without adding to walk height.
function kerb(g:Brush,rim:V2[],top:number){
 const {x,z,w,d,t,b}=bounds(rim)
 const n=max(1,Math.round(d/1.124))
 g.box(x,top*.5,z,w,top,d,0xb6a68f,Tex.Granite,1,d*.61)
 let a=t
 for(let j=1;j<=n;j++){
    const c=j===n?b:mix(t,b,j/n)+.116*sin(7.51*j+x+z)
    const tinting=.951+.063*cos(x*17.1+z*21.5+j*2.386)
    g.floor(x,top+.005,(a+c)*.5,w,c-a-.013,tint(0xd9c9af,tinting),Tex.Granite,.19,.717)
    a=c
 }
}
function innerCourt(g:Brush,a:typeof gateYards[number]){
 const {x,half,mid,span,shoulder,z,north,length,height,paving}=a
 // Keep the paving joints in world coordinates across the grade change.
 function strip(l:number,r:number,y:number,col:number,tex:Tex,size:number){
    g.quad([l,y+height,z],[r,y+height,z],[r,y,north],[l,y,north],col,tex,(r-l)/size,length/size,1,1,l/size,-z/size)
 }
 strip(x-mid,x+mid,.104,0xe6decb,Tex.Avenue,3.08)
 function curb(u:number,width:number,top:number){
    const l=u-width/2,r=u+width/2
    strip(l,r,top,0xb6a68f,Tex.Granite,1.46)
    g.quad([l,0,z],[l,0,north],[l,top,north],[l,top+height,z],0xc3b298,Tex.Granite,length*.713,.37)
    g.quad([r,0,north],[r,0,z],[r,top+height,z],[r,top,north],0xc3b298,Tex.Granite,length*.713,.37)
    const n=Math.round(length/1.124)
    for(let j=0;j<n;j++){
       const b=z-j*length/n,t=b-length/n+.013
       const hi=top+.005+height*(b-north)/length,lo=top+.005+height*(t-north)/length
       g.quad([l,hi,b],[r,hi,b],[r,lo,t],[l,lo,t],tint(0xd9c9af,.951+.063*cos(17.1*u+2.386*j)),Tex.Granite,.19,.717)
    }
 }
 for(const side of [-1,1]){
    const m=x+side*mid,f=x+side*half,e=x+side*span
    strip(Math.min(m,f),Math.max(m,f),.052,0xddd7c9,Tex.Avenue,3.74)
    curb(m,.175,.116)
    curb(f-side*.05,.164,.061)
    // Two planes meet on the diagonal where the cross-fall takes over.
    const edge=x+side*shoulder
    strip(Math.min(f,edge),Math.max(f,edge),paving+.003,paving?0xd7cfbc:0xf0e5cf,paving?Tex.Flags:Tex.Earth,paving?6.08:4.183)
    const A:V3=[edge,paving+height,z],B:V3=[e,paving,z],C:V3=[e,paving,north],D:V3=[edge,paving,north]
    const tri=(p:V3,q:V3,r:V3,n:V3)=>{
       const i=g.count
       for(const [x,y,z] of side>0?[p,q,r]:[p,r,q]){
          const pt:V3=[x,y+.003,z]
          if(paving)g.vertex(pt,n,0xd7cfbc,Tex.Flags,x/6.08,-z/6.78)
          else g.vertex(pt,n,0xf0e5cf,Tex.Earth,x/4.183,-z/4.183)
       }
       g.face(i,i+1,i+2)
    }
    tri(A,B,C,unit([side*height/(span-shoulder),1,0]))
    tri(A,C,D,unit([0,1,-height/length]))
 }
}
// Partition the sloping ground into independently culled meshes. Their
// edges match the cells of the height field even at a palace boundary.
function* hillside(){
 const wall:Polygon=[close(ring),...holes.map(close)]
 const yard=polygon.union(wall,...(edition.exterior??[]).map(p=>[close(p)]))
 const size=128
 const ox=Math.floor(Math.min(landEdge.l,extent.l-52)/size)*size
 const oz=Math.floor(Math.min(landEdge.t,extent.t-52)/size)*size
 const east=Math.ceil(Math.max(landEdge.r,extent.r+52)/size)*size
 const south=Math.ceil(Math.max(landEdge.b,extent.b+52)/size)*size
 const water=shore.map(p=>({p,...bounds(p[0])}))
 for(let z=oz;z<south;z+=size)for(let x=ox;x<east;x+=size){
    const rect=[close(corners(x+size/2,z+size/2,size,size))]
    const bodies=water.filter(q=>x<q.r&&z<q.b&&x+size>q.l&&z+size>q.t)
    const patches=bodies.length?polygon.difference(rect,bodies.map(q=>q.p)):[rect]
    const inner=new Brush(),outer=new Brush()
    for(const p of polygon.intersection(patches,yard))surface(inner,p,0,0xf0e5cf,Tex.Earth,4.183)
    for(const p of polygon.difference(patches,yard))surface(outer,p,0,0xe6dcc1,Tex.Meadow,4.183)
    yield {inner,outer}
 }
 const g=new Brush()
 for(const z of [oz-810,south+810])g.floor((ox+east)*.5,-.032,z,east-ox+3240,1620,0xf0e5cf,Tex.Meadow,(east-ox+3240)/4.183,387)
 for(const x of [ox-810,east+810])g.floor(x,-.034,(oz+south)*.5,1620,south-oz,0xf0e5cf,Tex.Meadow,387,(south-oz)/4.183)
 yield {inner:null,outer:g}
}

// The winding roads cross the water only where there is a bridge.
// Clip before subdividing. A skew stone court is a polygon, not the
// axis-aligned rectangle around it.
function* paving(g:Brush){
 const paved=new Set(['court','paving','stoneCourt','plaza','yard'])
 const water=shore.map(p=>({p,...bounds(p[0])}))
 let i=0
 for(const a of grounds){
    const road=a.kind==='path'
    if(a.kind==='lawn'){
       surface(g,[close(a.points)],.017,0xd0cda4,Tex.Meadow,3.963)
       continue
    }
    if(a.kind==='paddy'){
       surface(g,[close(a.points)],.023,0x899b6d,Tex.Basin,4.2)
       continue
    }
    if(!road&&!paved.has(a.kind))continue
    if(++i%6===0)yield
    const points=road?channel(a.points,a.width!):a.points
    const outline=[close(points)]
    const {l,t,r,b}=bounds(points)
    const bodies=water.filter(q=>l<q.r&&t<q.b&&r>q.l&&b>q.t)
    const patches=bodies.length?polygon.difference(outline,bodies.map(q=>q.p)):[outline]
    const court=a.kind==='court',earth=a.kind==='plaza'||a.kind==='yard'
    const stone=road&&a.style==='stone'
    const h=road?(stone?.031:.011):earth?.008:court?.015:.022
    for(const q of patches){
       surface(g,q,h,stone?0xeaddc5:road||earth?0xe5cea8:0xd7cfbc,
          stone?Tex.Avenue:road||earth?Tex.Earth:court?Tex.Flags:Tex.Paving,court?6.08:3.742)
    }
 }
}
function* ground(g:Brush,exterior:boolean){
 const enclosure=close(ring)
 const gate=close([[-24,-2],[24,-2],[19.4,86.5],[-19.4,86.5]])
 const court=polygon.union([enclosure],...buk?[[gate]]:(edition.exterior??[]).map(p=>[close(p)]))
 const cols=buk?9:Math.ceil((extent.w+160)/81),rows=buk?13:Math.ceil((extent.d+160)/80)
 const ox=buk?0:Math.round(extent.x),oz=buk?-366:Math.round(extent.z)
 // Separate cells prevent depth interpolation over kilometre-long triangles.
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   if(!i)yield
   const rect=[close(corners(ox+(i-(cols-1)*.5)*81,oz+(j-(rows-1)*.5)*80,81,80))]
   const patch=polygon.difference(rect,shore)
   if(!exterior){
      for(const q of polygon.intersection(patch,court))surface(g,q,0,0xf0e5cf,Tex.Earth,4.183)
   }else{
      for(const q of polygon.difference(patch,court))surface(g,q,0,0xf0e5cf,Tex.Meadow,4.183)
   }
 }
 if(exterior){
 const w=81*cols/2,t=oz-rows*40,b=oz+rows*40
 g.floor(ox,-.032,t-810,w*10,1620,0xf0e5cf,Tex.Meadow,871,387)
 g.floor(ox,-.032,b+840,w*10,1680,0xf0e5cf,Tex.Meadow,871,402)
 for(const s of [-1,1])g.floor(ox+s*(w+730),-.034,(b+t)*.5,1460,b-t,0xf0e5cf,Tex.Meadow,349,249)
 return
 }
 for(const a of grounds){
    const {x,z,w,d}=bounds(a.points)
    if(a.kind==='path'){
       for(const patch of polygon.difference([close(channel(a.points,a.width!))],shore))
          surface(g,patch,.012,0xe9d4b2,a.style==='stone'?Tex.Paving:Tex.Earth,3.61)
    }
    if(a.kind==='court'||a.kind==='paving')g.floor(x,.015,z,w,d,0xd7cfbc,a.kind==='court'?Tex.Flags:Tex.Paving,w/(a.kind==='court'?6.08:3.96),d/(a.kind==='court'?6.78:4.42))
    if(a.kind==='avenue'){
       const k=w>d,mid=w*(a.midRatio??.32)
       const yard=gateYards.find(s=>s.road===a)
       if(yard)innerCourt(g,yard)
       const t=z-d*.5
       const outline=yard?corners(x,(t+yard.north)*.5,w,yard.north-t):a.points
       const q=polygon.difference([close(outline)],shore)
       for(const f of q)surface(g,f,.052,0xddd7c9,Tex.Avenue,3.74)
       if(k)continue
       for(const side of [-1,1])for(const f of q){
          // A slightly higher eodo in the middle of the three stone tracks.
          const inner=polygon.intersection(f,[close(corners(x,z,mid,d))])
          if(side===1)for(const t of inner)surface(g,t,.104,0xe6decb,Tex.Avenue,3.08)
          const edge=polygon.intersection(f,[close(corners(x+side*mid*.5,z,.175,d))])
          for(const t of edge)kerb(g,t[0],.116)
          const outline=polygon.intersection(f,[close(corners(x+side*(w*.5-.05),z,.164,d))])
          for(const t of outline)kerb(g,t[0],.061)
       }
    }
 }
}
function retaining(g:Brush,rim:V2[],top:number,bottom:number,col:number,dressed=false,lake=false){
 for(let j=0;j<rim.length;j++){
    const a=rim[j],b=rim[(j+1)%rim.length],w=len(a,b)
    if(w<.01)continue
    const [x,z]=a,[u,v]=b
    if(lake){
       // Two exposed courses of granite with a damp band at the water.
       g.quad([x,bottom,z],[u,bottom,v],[u,top,v],[x,top,z],0xbfb8ab,Tex.Blocks,w/3.091,(top-bottom)/2.632,.423,.981,0,1-(top-bottom)/2.632)
       g.pin((x+u)/2,top-.236,(z+v)/2,w+.01,.473,.102,0xc9bfb0,Tex.Blocks,w/2.841,.2,Math.atan2(z-v,u-x))
       continue
    }
    g.quad([x,bottom,z],[u,bottom,v],[u,top,v],[x,top,z],col,Tex.Blocks,w/2.64,(top-bottom)/1.546,.57,1)
    const cx=(x+u)*.5,cz=(z+v)*.5,y=top-.079
    g.pin(cx,y,cz,w+.044,.163,dressed?.527:.344,dressed?0xd9d0be:0xbfb29a,Tex.Blocks,w/3.31,.312,Math.atan2(z-v,u-x))
 }
}
function banks(g:Brush){
 const cascades=buk?[]:findGround('cascade').map(q=>q.points[0])
 const rng=random(304)
 for(const q of shore)for(const p of q){
    if(!sloping)retaining(g,p,.091,q===geumcheon?-2.025:(q===banquetShore?lakeLevel:waterHeight)-.177,0xc6b499,false,q===banquetShore)
    else for(let i=1;i<p.length;i++){
       const a=p[i-1],b=p[i],d=len(a,b),n=Math.ceil(d/2)
       const point=(j:number):V2=>[mix(a[0],b[0],j/n),mix(a[1],b[1],j/n)]
       for(let j=0;j<n;j++){
          const [x,z]=point(j),[u,v]=point(j+1),h=land(x,z),k=land(u,v)
          const level=pools.get(q),lo=(level??river(z,x))-.283,hi=(level??river(v,u))-.283
          if(level===undefined&&cascades.some(([X,Z])=>Math.hypot((x+u)/2-X,(z+v)/2-Z)<7.842)){
             // A mountain stream cuts through granite shoulders. Keep
             // the continuous closure behind the individual wet stones.
             g.quad([x,lo,z],[u,hi,v],[u,k+.034,v],[x,h+.034,z],0x706857,Tex.Granite,d/n,.93,.482,1)
             const count=Math.ceil(d/n/.712)
             for(let i=0;i<count;i++){
                const a=(i+.5)/count,r=(u-x)/count,t=(v-z)/count
                const px=mix(x,u,a),pz=mix(z,v,a),y=mix(h,k,a),low=mix(lo,hi,a)
                const span=Math.ceil((y-low)/.433)
                for(let f=0;f<span;f++){
                   const c=(y-low)/span,w=1.347+rng()*.379
                   const color=rng()<.242?0x818356:tint(0xbdae98,.78+rng()*.203)
                   g.stamp('blob',[px,y-(f+.525)*c,pz],[r*w,(k-h)/count*.768,t*w],
                       [0,c*1.569,0],[-t*count*n*.415/d,0,r*count*n*.415/d],color,Tex.Granite)
                }
             }
             continue
          }
          g.quad([x,lo,z],[u,hi,v],[u,k+.08,v],[x,h+.08,z],0xc6b499,Tex.Blocks,d/n/2.64,(h-lo)*.652,.54,1)
          g.beam([x,h+.03,z],[u,k+.03,v],.34,.18,0xbfb29a,'cube',Tex.Granite)
       }
    }
 }
 for(const q of isles){
    const island=q.rim?close(q.rim):close(q.circle?corners(q.x,q.z,q.w,q.d,Math.min(q.w,q.d)*.494,12):corners(q.x,q.z,q.w,q.d))
    const y=land(q.x,q.z)+(q.circle?.24:.18)
    if(!buk&&q.stone)surface(g,[island],y,p.granite,Tex.Paving,2.376)
    else surface(g,[island],y,q.stone?0xb0bf77:0x96ac60,Tex.Moss,3.66)
    if(!buk||q!==hyangwonIsland)retaining(g,island,y+.03,land(q.x,q.z)+(q.circle?waterHeight:lakeLevel)-.18,0xe1d2b4,true)
    if(buk&&q.circle&&q.w>11.74){
      g.floor(q.x,y+.018,q.z,11.74,11.15,0xccc1a4,Tex.Paving,3,3)
    }
 }
}
type Court='아미산'|'광화문'|'근정전'|'영제교'|'기타'
function platformsAndWays(g:Brush,where:Court,lod:1|2){
  for(const s of platforms){
   const here=s.kind==='woldae'?'광화문':s.kind==='terrace'?'근정전':s.kind==='garden'?'아미산':'기타'
   if(here!==where||s.kind==='libraryCourt')continue
   const {l,r,x,z,y,w,d,t,b,base}=s
   g.set()
   if(s.kind==='garden'){
     const rand=random(1781)
     for(const {x,w,end,start,h} of gardenSteps(t,b,l,r)){
       const z=(start+end)*.5
       g.box(x,h/2,z,w,h,end-start,0x887a6d,Tex.Blocks,w/3.722,h/1.27,.77,1,3)
       g.floor(x,h,z,w,end-start,0x8a945a,Tex.Moss,w/2.46,(end-start)/3.12)
       const rows=h===.824?3:h===1.791?6:h===2.745?9:11,dy=h/rows
       for(let j=0;j<rows;j++){
          let a=x-w/2
          while(a<x+w/2-.004){
             let block=1.235+rand()*1.061
             if(a===x-w/2)block*=j%2?.437:.912
             if(x+w/2-a-block<.74)block=x+w/2-a
             const d=j===rows-1?.24:.178+rand()*.048
             if(lod===2||j>=rows-3)g.box(a+block*.5,dy*(j+.5),end-.064,block-.006,dy-.006,d,
                tint(0xd4c6af,.933+.101*rand()),Tex.Granite,block*.551,.247,.849,.989,1)
             a+=block
          }
       }
       if(lod===2)for(let j=0;j<w*(end-start)*3.17;j++){
          const u=x+(rand()-.5)*(w-.62),v=start+.142+rand()*(end-start-.358)
          if(s.ramps.some(a=>abs(u-a.x)<a.w*.586))continue
          const spot=gardenStones.find(q=>abs(q.z-v)<q.d*.5+.272&&abs(q.x-u)<q.w*.5+.248)
          const thicket=sin(u*2+v)+cos(v*3)+rand()>.75
          const high=Math.min(.44,(spot?.16:thicket?.376:.135)*(.635+rand()*.806))
          for(let i=0;i<(thicket?4:2);i++)fan(g,u,high*.386+h,v,.352+rand()*.51,high,i*1.574+u,.113+rand()*.306,
             tint(thicket?0x9da84d:0xb2a65a,.731+rand()*.371),Tex.Grass)
       }
       for(const a of s.ramps)if(a.z===end&&abs(x-a.x)<w*.5){
          g.floor(a.x,h+.007,z,a.w*.82,end-start,0xcaad84,Tex.Earth,.54,1.2)
       }
     }
     for(const a of s.ramps)stair(g,a,lod)
     if(windStand)windStone(g,windStand.x,windStand.z,lod===2)
     for(const q of gardenStones)gardenStone(g,q,lod===2)
     continue
   }
   g.box(x,(y+base)*.5,z,w,y-base,d,0xd8ccb3,Tex.Blocks,w/3.194,(y-base)/1.79,.782,1,3)
   const edge=s.kind==='terrace'?0:.212
   g.pin(x,y-.087,z,w+edge,.167,d+edge,0xefe4cf,Tex.Granite,w/3,1)
   g.floor(x,y,z,w,d,s.kind==='woldae'?0xf6dfbf:0xd9d1bf,s.kind==='woldae'?Tex.Earth:s.kind==='terrace'?Tex.Flags:Tex.Paving,w/3.67,d/4.14)
   if(s.kind==='woldae'){
     g.floor(x,y+.038,z,5.26,d,0xede2d0,Tex.Avenue,1.54,d/3.46)
     for(const a of [-1,1]){
        g.pin(x+a*2.713,y+.088,z,.177,.176,d,p.stone,Tex.Blocks,.073,.35)
        g.pin(x+a*(w*.5-.32),y-.063,z,.641,.166,d,0xcabeab,Tex.Granite)
        g.box(x+a*(w*.5-.082),y*.5,z,.217,y,d,0xded3c3,Tex.Blocks,.041,.4,.796,1,3)
     }
   }
   if(s.kind==='terrace')for(const a of [-1,1]){
     if(a<0)g.pin(x,y-.151,z+a*d/2,w+.294,.094,.267,p.slab,Tex.Granite,w/3)
     else{
       const len=(w+.294-s.ramps[0].w)/2
       for(const dir of [-1,1])g.pin(x+dir*(s.ramps[0].w+len)*.5,y-.151,z+d/2,len,.094,.267,p.slab,Tex.Granite,len/3)
     }
     g.pin(x+a*w/2,y-.151,z,.267,.094,d+.32,p.slab,Tex.Granite)
     g.pin(x,base+.107,z+a*d/2,w+.59,.216,.558,0xb7ad99,Tex.Granite,w/3)
     g.pin(x+a*w/2,base+.107,z,.558,.216,d+.59,0xb7ad99,Tex.Granite)
   }
   for(const r of s.ramps)if(r.kind!=='drive')stair(g,r,lod)
  }
  g.set()
  for(const r of rails){
    if(where==='광화문'&&r.z>0)gateRail(g,r,lod)
    if(where==='근정전'&&r.z<0)terraceRail(g,r,lod)
  }
  if(where!=='기타')return
  const d0=known('광화문').depth/2
  const q=known('광화문').width/2
  g.quad([-q,approach(d0),d0],[q,approach(d0),d0],[q,approach(-d0),-d0],[-q,approach(-d0),-d0],p.stone,Tex.Paving,6,2.5)
 }
function* guardiansAndMinisters(g:Brush,where:Court,lod:1|2){
  if(where==='근정전'){
     courtTablets(g,lod)
     courtVessels(g,lod)
  }
  if(where==='영제교')stoneGuardians(g,lod)
}
class Site extends THREE.Group{
  zones:{x?:number;z:number;detail:THREE.Group;far:THREE.Group;range?:number}[]=[]
  update(x:number,z:number,overview:boolean){
    for(const area of this.zones){
      const d=Math.hypot(x-(area.x??0),z-area.z)
      area.detail.visible=!overview&&d<(area.range??118)
      area.far.visible=!area.detail.visible&&(overview||d<345)
      if(area.detail.visible)carvingDistance(area.detail,x,z)
    }
  }
}
export const makeSite=(light:Daylight)=>finish(siteSections(light))
export function* siteSections(light:Daylight){
 const root=new Site()
 root.name='월대와 뜰'
 function place(g:Brush,name:string,shadow:boolean){
   const chunk=g.finish(light.material,name)
   if(shadow)casts(chunk)
   root.add(chunk)
   return chunk
 }
 function add(f:(g:Brush)=>void,name:string,shadow=true){
   const g=new Brush()
   f(g)
   return place(g,name,shadow)
 }
 // The brush survives each yield, so batches, vertex order and shadow
 // receivers are exactly the same as in the synchronous scene.
 function* staged(f:(g:Brush)=>Generator<void,void>,fraction:number,name:string,shadow=true){
    const g=new Brush()
    for(const _ of f(g))yield fraction
    return place(g,name,shadow)
 }
 let outside
 if(buk){
   yield* staged(g=>ground(g,false),.04,'박석·어도·흙마당',false)
   yield .08
   outside=yield* staged(g=>ground(g,true),.1,'성 바깥',false)
 }else{
   outside=new THREE.Group()
   outside.name='성 바깥'
   root.add(outside)
   for(const {inner,outer} of hillside()){
      if(inner?.triangles)place(inner,'구릉과 뜰',false)
      if(outer.triangles)outside.add(outer.finish(light.material,'바깥 경사면'))
      yield .06
   }
   yield* staged(paving,.1,'어도·포장과 길',false)
 }
 for(const t of distantGroves(outside,light))yield .12+.04*t
 yield .16
 add(banks,'호안·섬')
 yield .22
 if(buk){
 root.zones.push({x:hyangwonIsland.x,z:hyangwonIsland.z,range:66,
   detail:add(g=>lotusGarden(g,waterHeight,true),'향원지 연꽃과 호안'),
   far:add(g=>lotusGarden(g,waterHeight,false),'향원지 연꽃과 호안 원경',false)})
 yield .28
 root.zones.push({x:banquetIsland.x,z:banquetIsland.z,range:63,
   detail:add(g=>lakeside(g,2),'경회루 섬 난간과 돌계단'),
   far:add(g=>lakeside(g,1),'경회루 섬 난간 원경')})
 root.zones.push({x:-101,z:-463,range:71,
   detail:add(g=>lakeWater(g,northBeds,pondStones,inlets,true),'경회지 용두와 석물'),
   far:add(g=>lakeWater(g,northBeds,pondStones,inlets,false),'경회지 용두와 석물 원경')})
 // Share one carving between the east and west pedestals. Culling
 // the two independently matters when looking along the central avenue.
 yield .33
 const west=yield* staged(g=>carveGuardian(g,true),.36,'해태상과 석좌')
 const farWest=yield* staged(g=>carveGuardian(g,false),.41,'해태상과 석좌 원경')
 yield .43
 for(const [x,z,angle] of guardians){
    const place=(west:THREE.Group)=>{
       const statue=x<0?west:repeatGroup(west)
       if(x>0)root.add(statue)
       statue.position.set(x,0,z)
       statue.rotation.y=angle
       statue.scale.x=-Math.sign(x)
       return statue
    }
    root.zones.push({x,z,range:29,detail:place(west),far:place(farWest)})
 }
 for(const a of platforms)for(const r of a.ramps)if(r.kind==='drive'){
    root.zones.push({x:r.x,z:r.z+r.length,range:34,
       detail:add(g=>stair(g,r,2),'광화문 어도와 서수'),
       far:add(g=>stair(g,r,1),'광화문 어도와 서수 원경')})
 }
 yield .51
 add(g=>platformsAndWays(g,'기타',2),'기단과 월대')
 root.zones.push({x:-14,z:-472,range:49,
   detail:add(g=>platformsAndWays(g,'아미산',2),'아미산'),
   far:add(g=>platformsAndWays(g,'아미산',1),'아미산 원경')})
 yield .62
 for(const court of stores)root.zones.push({x:court.x,z:court.z,range:32,
   detail:add(g=>jarTerraces(g,court,true),court.name),
   far:add(g=>jarTerraces(g,court,false),court.name+' 원경')})
 yield .7
 for(const [area,z] of [['광화문',29],['근정전',-264],['영제교',-150]] as const){
   const fraction=area==='광화문'?.71:area==='근정전'?.76:.81
   yield fraction
   const build=(k:1|2)=>staged(function*(g){
     platformsAndWays(g,area,k)
     yield* guardiansAndMinisters(g,area,k)
   },fraction,area+' 돌계단·석수·난간')
   const detail=yield* build(2)
   const far=yield* build(1)
   root.zones.push({z,detail,far,range:area==='근정전'?86:area==='영제교'?37:118})
 }
 // Small stone carvings occupy only a few pixels beyond the next
 // terrace. Cull and choose the detail separately for each facade.
 yield .85
 for(const [face,[x,z,range]] of [[0,-259,45],[0,-310,37],[-25,-282,34],[25,-282,34]].entries()){
    yield .85+face*.025
    const build=(k:1|2)=>add(g=>terraceFigures(g,k,face),'월대 석물 '+['남','북','서','동'][face])
    root.zones.push({x,z,range,detail:build(2),far:build(1)})
 }
 }else{
    for(const {x,z,list} of gardenGroups(waterLevel)){
       const build=(near:boolean)=>add(g=>{for(const shape of list)shape(g,near)},'궁원 석물과 화계')
       root.zones.push({x,z,range:49,detail:build(true),far:build(false)})
       yield .29
    }
    for(const q of flights){
       if(q.stone)continue
       add(g=>{
          stair(g,q,2)
          if(q.bare)return
          const {x,z,w,length:l,bottom,top,angle}=q
          g.set(x,0,z,angle)
          for(const op of [-.515,.515]){
             const u=w*op
             g.beam([u,top+.063,0],[u,bottom+.062,l],.186,.234,p.stone,'cube',Tex.Granite,.124,l*.372)
          }
       },q.name)
    }
    yield .51
    for(const {x,z,stones,angle,name} of processions){
       const build=(near:boolean)=>add(g=>{
          for(const q of stones)rank(g.set(q.x,land(q.x,q.z)+.015,q.z,angle),q,near)
       },name)
       root.zones.push({x,z,range:52,detail:build(true),far:build(false)})
    }
    for(const s of stores){
       const build=(near:boolean)=>add(g=>{g.datum=s.base;jarTerraces(g,s,near)},s.name)
       root.zones.push({x:s.x,z:s.z,range:32,detail:build(true),far:build(false)})
       yield .7
    }
 }
 yield .96
 for(const q of wells){
    const {x,z,name}=q
    const build=(detail:boolean)=>add(g=>{g.datum=q.level??land(x,z);well(g,q,detail)},name,detail)
    root.zones.push({x,z,range:28,detail:build(true),far:build(false)})
 }
 if(buk)for(const q of grounds.filter(g=>g.kind==='spring')){
   const [x,z]=q.points[0]
   const build=(fine:boolean)=>add(g=>spring(g,x,z,fine),q.name!,fine)
   root.zones.push({x,z,range:28,detail:build(true),far:build(false)})
 }
 return root
}
