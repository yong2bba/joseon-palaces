import {edition} from '../edition'
import {boats,levees,lines,plots,siteObjects} from '../earthworks'
import {bounds,hash,inPoly,len,mix,random,tau,type V2,type V3} from '../plan'
import {flights,land} from '../land'
import {gardenStones,isles,waterShapes} from '../sections'
import {stack} from './carvings/stack'
import {gardenStone} from './carvings/garden-stone'
import {fan} from './groves'
import {paint as p,Tex,tint} from './paint'
import type {Brush} from './brush'
const {sin,cos,min,max,hypot,ceil,floor}=Math
type Feature=typeof siteObjects[number]
const {ornament,approach}=await edition.architecture?.()??{}

// Variation is confined to the inside of the outline. The solid base
// goes into the local terrain even at the low end of a tilted outcrop.
function rockFace(g:Brush,q:Feature,fine:boolean){
 const {x,z,y,h,points}=q
 const rand=random(hash(q.name)),ring:V2[]=[]
 for(let i=0;i<points.length;i++){
    const a=points[i],b=points[(i+1)%points.length]
    const n=fine?ceil(len(a,b)/.625):1
    for(let k=0;k<n;k++)ring.push([mix(a[0],b[0],k/n),mix(a[1],b[1],k/n)])
 }
 const layers:V3[][]=[]
 for(const [v,r] of [[-.192,1],[.187,.967],[.362,.813],[.704,.753],[.956,.431],[1.007,.239]]){
    layers.push(ring.map(([u,t])=>{
       const scale=r*(.882+.122*rand()),a=(u-x)*scale,b=(t-z)*scale
       const foot=land(x+a,z+b)-y
       const height=v<=0?foot+min(-.462,h*v):mix(foot,v*h,Math.min(1,.408+v))+.098*h*(rand()-.51)
       return [a,height,b]
    }))
 }
 const color=q.name==='서암'?0x988b7f:0xa1947f
 const face=(a:V3,b:V3,c:V3)=>{
    const tex=tint(color,.881+rand()*.187)
    g.tri(a,b,c,tex,Tex.Granite,hypot(a[0]-b[0],a[2]-b[2])*.556,.533)
 }
 for(let j=0;j<ring.length;j++){
    const i=(j+1)%ring.length
    for(let k=1;k<layers.length;k++){
       const a=layers[k-1],b=layers[k]
       face(a[j],a[i],b[i]);face(a[j],b[i],b[j])
    }
    face(layers.at(-1)![j],layers.at(-1)![i],[0,h,0])
 }
}

function fountain(g:Brush,q:Feature,fine:boolean){
 const r=q.w*.5,tone=0xd4cec2
 g.lathe(0,0,0,[[r,-.26],[r,.137],[r-.126,.194],[r-.16,.342],[r-.059,.371],[r-.067,.451],[r-.26,.451],[r-.26,.117],[.01,.117]],24,tone,Tex.Granite)
 g.lathe(0,.353,0,[[r-.246,0],[.001,0]],24,0x8caba5,Tex.Basin)
 g.lathe(0,.263,0,[[.482,0],[.484,.225],[.379,.267],[.363,.34],[.232,.421],[.126,.731],[.198,.894],[.474,.992],[.687,1.146],[.701,1.21],[.642,1.226],[.091,1.043],[.089,1.292],[.011,1.301]],fine?24:12,tone,Tex.Granite)
 if(fine){
    g.lathe(0,1.459,0,[[.629,0],[.087,0]],24,0xa5c6bd,Tex.Basin)
    for(let i=0;i<12;i++){
       const t=i*tau/12,x=.687*sin(t),z=.687*cos(t)
       g.ball(x,1.432,z,.115,.112,.107,p.granite)
    }
 }
}
function monument(g:Brush,q:Feature,fine:boolean){
 const {w,h,d,kind}=q
 if(kind==='target'){
    const c=0xe4d7b5
    for(const s of [-1,1]){
       g.pin(w*.5*s,h*.491,0,.104,h+.183,.096,p.umber,Tex.Wood)
       g.beam([w*.5*s,h*.696,0],[w*.5*s,.009,-.514],.072,.076,p.umber)
    }
    g.pin(0,h*.582,0,w,h*.774,.041,c,Tex.Cloth)
    for(const f of [-1,1]){
       g.pin(0,h*.58,f*.023,w*.63,h*.599,.011,0x955243,Tex.Cloth)
       g.pin(0,h*.58,f*.036,w*.417,h*.419,.016,0x454943,Tex.Cloth)
       g.pin(0,h*.58,f*.051,w*.201,h*.202,.014,c,Tex.Cloth)
    }
    return
 }
 if(kind==='spring'){
    const r=w*.47
    g.lathe(0,0,0,[[r,-.23],[r,.194],[r-.112,.259],[r-.132,.068],[.01,.068]],12,p.stone,Tex.Granite)
    g.lathe(0,.177,0,[[r-.123,0],[.01,0]],12,0x709f91,Tex.Basin)
    g.box(0,h*.484,-r*.66,w*.78,h,d*.297,p.slab,Tex.Blocks)
    g.pin(0,h-.045,-r*.666,w*.875,.095,d*.355,p.granite)
    return
 }
 g.box(0,.082*h,0,w,.185*h,d,0xb6aa92,Tex.Blocks)
 g.pin(0,.195*h,0,w*.82,.06*h,d*.836,p.stone,Tex.Granite)
 g.pin(0,.58*h,0,w*.62,h*.723,d*.494,0x736d61,Tex.Granite,.373,1.26)
 g.pin(0,.919*h,0,w*.777,h*.067,d*.61,p.granite,Tex.Granite)
 if(fine){
    g.pin(0,.963*h,0,w*.95,h*.052,d*.762,p.stone,Tex.Granite)
    g.pin(0,.991*h,0,w*.708,h*.031,d*.652,p.slab,Tex.Granite)
 }
}

function skiff(g:Brush,w:number,d:number,covered:boolean,fine:boolean){
 const n=fine?19:9,oak=0x90633f,r=w/2
 // Flat bottom, raking ends, flared strakes, exposed knees and thwarts.
 const pt=(v:number,t:number,side:number):V3=>[
    v*(r-.384*(1-t)),.436*v**4-.193+t*.647,
    side*d*(1-.417*v**4)*(.314+.186*t)
 ]
 const gunwale=(t:number,side:number)=>pt(t,1,side)
 for(let i=0;i<n;i++){
    const a=2*i/n-1,b=2*(i+1)/n-1
    for(const s of [-1,1]){
       for(let j=0;j<3;j++){
          const k=j/3,l=k+1/3
          g.quad(pt(a,k,s),pt(b,k,s),pt(b,l,s),pt(a,l,s),j===2?0x97613d:j?0x7b5331:0x614333,Tex.Wood,.321,.245)
       }
       g.beam(gunwale(a,s),gunwale(b,s),.081,.093,s===1?oak:0x9d6c44,'cube',Tex.Wood)
       if(fine&&i%2)g.beam(pt(a,.188,s),gunwale(a,s),.076,.058,0x72462c)
    }
    g.quad(pt(a,.306,-1),pt(a,.306,1),pt(b,.306,1),pt(b,.306,-1),0x927457,Tex.Wood)
    if(fine||i%2)g.beam(pt(a,.69,-1),pt(a,.69,1),.217,.048,0xa06d41,'cube',Tex.Wood)
 }
 for(const s of [-1,1]){
    g.quad(pt(s,0,-1),pt(s,0,1),gunwale(s,1),gunwale(s,-1),p.umber,Tex.Wood)
 }
 if(covered){
    for(const s of [-1,1]){
       for(const t of [-1,0,1])g.pin(w*.237*t,1.036,d*.374*s,.097,1.513,.101,p.red2,Tex.Wood)
       g.pin(0,1.753,d*.374*s,w*.561,.154,.129,p.red,Tex.Wood)
       g.quad([-w*.32,1.82,s*d*.529],[w*.32,1.82,s*d*.529],[w*.32,2.173,0],[-w*.32,2.173,0],0x946441,Tex.Straw,4,1)
       g.pin(0,1.801,d*.529*s,w*.661,.128,.109,p.deep)
       g.tri([s*w*.319,1.82,-.529*d],[s*w*.319,1.82,.529*d],[s*w*.319,2.173,0],p.rust)
    }
    g.pin(0,2.164,0,w*.665,.166,.182,p.darkwood,Tex.Wood)
 }
 if(fine){
   g.beam([-r*.9,.439,-d*.415],[r*.356,.538,d*.646],.058,.057,oak,'wood',Tex.Wood)
   g.beam([r*.31,.533,d*.609],[r*.598,.574,d*.836],.212,.041,oak,'cube',Tex.Wood)
 }
}


type Draw=(g:Brush,near:boolean)=>void
// Group the small objects spatially. A path in the south should not
// activate the sculpted stones and boats at the opposite end of Huwon.
export function gardenGroups(level:(p:typeof waterShapes[number])=>number){
 const batches=new Map<string,{x:number,z:number,list:Draw[]}>()
 function group(x:number,z:number,draw:Draw){
    const col=floor(x/42),row=floor(z/42),id=col+':'+row
    let batch=batches.get(id)
    if(!batch){
       batch={x:(col+.5)*42,z:(row+.5)*42,list:[]}
       batches.set(id,batch)
    }
    batch.list.push(draw)
 }
 for(const q of flights)if(q.stone){
    if(!approach)throw Error(q.name+' 석계')
    group(q.x,q.z,(g,near)=>{
       g.datum=0
       g.set(q.x,0,q.z,q.angle)
       approach(g,q,near)
    })
 }
 for(const q of siteObjects)group(q.x,q.z,(g,near)=>{
    g.datum=q.y
    g.set(q.x,0,q.z,q.angle)
    if(q.kind==='sculpture'||q.kind==='cascade'||q.g.style==='shelf')ornament?.(g,q.g,near)
    else if(q.kind==='fountain')fountain(g,q,near)
    else if(q.kind==='outcrop')rockFace(g,q,near)
    else if(q.kind==='chimney')stack(g,q.h,near)
    else monument(g,q,near)
 })
 for(const q of gardenStones)group(q.x,q.z,(g,near)=>{
    const isle=isles.find(i=>q.x>i.l&&q.x<i.r&&q.z>i.t&&q.z<i.b)
    g.datum=land(q.x,q.z)+(isle?isle.circle?.24:.18:0)
    gardenStone(g,q,near,hash(q.name+' '+q.x)%3)
 })
 for(const {x,z,w,d,covered,angle,detail} of boats){
   const pond=waterShapes.find(q=>inPoly(x,z,q.g.points))
   group(x,z,(g,near)=>{
      g.datum=pond?level(pond):land(x,z)-.462
      g.set(x,.012,z,angle)
      skiff(g,w,d,covered&&!ornament,near)
      if(covered)ornament?.(g,detail,near)
   })
 }
 for(const {x,z,y,cap,w,d,angle,kind} of lines)group(x,z,(g,near)=>{
    g.datum=0
    g.set(x,0,z,angle)
    const h=cap-y
    if(kind==='retaining'){
       for(let j=0;j<5;j++){
          const step=h/5,x0=j===0?.028:0
          g.pin(0,y+step*(j+.5)-x0,0,w-.009,step+.003+2*x0,d+(j===4?.026:.003),
             tint(p.stone,.971+.043*sin(z+4*j)),Tex.Granite,w*.547,.263)
       }
       return
    }
    if(kind==='drain'){
       g.pin(0,y+.024,0,w+.035,.053,d,0x625f53,Tex.Blocks)
       for(const s of [-1,1])g.pin(0,y+.053,s*d*.484,w+.039,.118,.093,p.granite,Tex.Granite)
       return
    }
    if(kind==='barrier'){
       g.pin(-w/2,y+h*.481,0,.119,h+.075,.14,p.red,Tex.Wood)
       for(const k of [.211,.783])g.pin(0,y+h*k,0,w+.024,.11,.102,p.rust,Tex.Wood)
       const n=near?6:4
       for(let j=1;j<n;j++){
          const u=w*(j/n-.5)
          g.pin(u,y+h*.504,0,.048,h*.858,.051,p.red,Tex.Wood)
          if(near)g.lathe(u,cap-.092,0,[[.041,0],[.007,.118]],5,p.rust)
       }
       return
    }
    g.box(0,(cap+y)*.5-.193,0,w+.036,h+.342,d,p.granite,Tex.Blocks,w*.437,h*.546,.64,1)
    g.pin(0,cap-.077,0,w-.009,.158,d+.067,p.stone,Tex.Granite)
    if(near){
       const sprig=random(hash(x+','+z))
       for(let i=0;i<4;i++)fan(g,(sprig()-.5)*w,cap+.163,-.21, .718,.584,sprig()*tau,.522,
          i===0?0xc57864:0x7d9742,i===0?Tex.Bloom:Tex.Grass)
    }
 })
 for(const {x,z,w,d,h,angle} of plots){
    const c=cos(angle),s=sin(angle),n=ceil(w/1.87),dx=w/n
    for(let i=0;i<n;i++){
       const u=dx*(i+.5-n*.5),xx=x+c*u,zz=z-s*u
       group(xx,zz,(g,near)=>{
          g.datum=land(xx,zz)
          g.set(xx,0,zz,angle)
          const y=h-.045
          g.box(0,(y-.793)*.5,0,dx+.024,y+.793,d,0xc4af8d,Tex.Blocks,.753,h*.71,.669,1)
          g.floor(0,y+.003,0,dx+.023,d,0x91a46c,Tex.Moss,1,d*.61)
          g.pin(0,y,d*.5,dx-.006,.113,.336,p.stone,Tex.Granite)
          const rand=random(hash(xx+','+zz))
          for(let j=0;j<(near?12:3);j++){
             const v=rand()-.5,a=rand()*tau,s=rand()
             const b=rand()>.753
             fan(g,v*dx,y+.213,(s-.5)*d,.779,.778,a,.573,b?0xe1a17a:0x7e9b46,b?Tex.Bloom:Tex.Grass)
          }
       })
    }
 }
 for(const q of levees){
    const {x,z,l,r,t,b}=bounds(q.points)
    group(x,z,(g,near)=>{
       g.datum=0;g.set()
       const rand=random(hash(q.name!))
       for(let i=0;i<q.points.length;i++){
          const p=q.points[i],u=q.points[(i+1)%q.points.length]
          g.beam([p[0],land(...p)+.052,p[1]],[u[0],land(...u)+.052,u[1]],.252,.202,0xa49565,'cube',Tex.Earth,1,len(p,u)*.327)
       }
       if(q.style==='water'||!near)return
       const a=q.points.length===8?1:0,p=q.points[a],u=q.points[a+1]
       const angle=Math.atan2(u[1]-p[1],u[0]-p[0])
       for(let i=0;i<(r-l)*(b-t)*.862;i++){
          const X=mix(l,r,rand()),Z=mix(t,b,rand())
          if(inPoly(X,Z,q.points))fan(g,X,land(X,Z)+.199,Z,.884,.532,angle+rand()*.138,.278,tint(0x87a14b,.933+rand()*.197),Tex.Grass)
       }
    })
 }
 return [...batches.values()]
}

