import * as THREE from 'three'
import {clamp,mix,random,smoothstep,tau,type V3} from '../plan'
import type {Footfall} from './limbs'
import {Tex,tint} from '../render/paint'
import {Tailor,silk as s,type Section,section,adjust} from './tailor'

const {abs,cos,sin,sqrt,pow,PI}=Math
const body:Section[]=[
 [1.058,.129,.104,-.006],[1.077,.146,.113,-.004],
 [1.091,.169,.123,0],[1.11,.172,.124,0],[1.121,.18,.13,0],
 [1.143,.184,.135,0],[1.216,.198,.144,.001],[1.294,.21,.142,0],
 [1.342,.212,.128,-.002],[1.374,.201,.119,-.006],[1.395,.187,.102,-.01],
 [1.41,.168,.088,-.009],[1.424,.112,.076,-.009],[1.439,.073,.068,-.006],
 [1.448,.054,.052,-.002]]
function chest(g:Tailor){
 g.form([[1.361,.057,.056],[1.431,.058,.06],[1.468,.053,.055,.002],[1.503,.057,.046,.001]],s.skin,28)
 // Folds rise from the cord and soften across the shoulder blades.
 const chestPoint=(a:number,y:number):V3=>{
    const [w,d,z]=section(body,y)
    const below=smoothstep(1.405,1.109,y),back=smoothstep(.1,-.6,cos(a))
    const u=a+.19*sin(2*a)*below
    const r=(.0021+.0049*below+.0046*back)*(.77*sin(13*u+.013*y)+.32*sin(23*u+1.6*y))
    const k=smoothstep(1.121,1.158,y)
    return [(w+k*r)*sin(a),y,z+(d+k*r)*cos(a)]
 }
 g.cloth((t,u)=>chestPoint(u*tau,mix(1.058,1.448,t)),s.jade,72,26,Tex.Cloth,3,1.43,(u,t)=>{
    const pit=smoothstep(.44,.941,abs(sin(u*tau)))*smoothstep(.94,.13,t)
    return 1-.18*pit-.088*smoothstep(.35,.094,t)
 })
 const spine:V3[]=[]
 for(let i=0;i<=20;i++){
    const [x,y,z]=chestPoint(PI,mix(1.112,1.434,i/20))
    spine.push([x,y,z-.0013])
 }
 g.tube(spine,.00139,s.edge,5)
 // A standing collar under the crossed lapels. Carry the dongjeong
 // around the nape. Lower the front to meet the opening of the jeogori.
 const collar=(a:number,t:number):V3=>{
    const f=smoothstep(.262,.96,cos(a))
    const e=.0045*sin(a*3+.57)
    return [(.093-.025*t+e)*sin(a),1.403+.071*t-(.129+.017*t)*f,
       -.009+(.081-.024*t-.015*f)*cos(a)+f*(.023-.013*t)]
 }
 g.cloth((t,u)=>collar(u*tau,t),s.ivory,48,6,Tex.Cloth,2,.35)
 g.cloth((t,u)=>{
    const [x,y,z]=collar(u*tau,t*.736)
    return [x*1.044,y,z*1.046]
 },s.light,48,6,Tex.Cloth,2,.354)
 g.tube(Array.from({length:49},(_,i)=>collar(tau*i/48,1)),.00208,s.white,5)
 const surface=(x:number,y:number)=>{
    const [w]=section(body,y)
    return chestPoint(Math.asin(clamp(x/w,-1,1)),y)[2]
 }
 // The right lapel disappears underneath the left one.
 for(const side of [-1,1]){
    const near=side>0
    const line:V3[]=[],middle:V3[]=[],outer:V3[]=[],edge:V3[]=[]
    const n=near?36:15
    for(let j=0;j<=n;j++){
      const t=j/36
      const x=side*mix(.073,-.106,t)
      const y=mix(1.471,1.107,pow(t,.855))
      const point=(u:number,v:number):V3=>{
        const h=y+v,a=x+side*u
        const z=mix(.009,surface(a,h),smoothstep(0,.147,t))
        return [a,h,z+.0041+(near?.0078:0)]
      }
      line.push(point(-.023,.005))
      middle.push(point(-.003,.002))
      outer.push(point(.027,-.009))
      edge.push(point(.03,-.01))
    }
    g.ribbon(line,middle,s.white)
    g.ribbon(middle,outer,s.light)
    g.ribbon(outer,edge,s.edge)
    g.tube(edge,.00171,s.shade,5)
 }
 // A flat goreum loop and two hanging ties on the wearer's right.
 g.form([[1.2,.011,.009,.159,-.054],[1.21,.016,.014,.157,-.055],
    [1.226,.014,.012,.157,-.059],[1.229,.012,.009,.155,-.059]],s.light,16,Tex.Cloth,.064)
 const tails:V3[][]=[
   [[-.054,1.222,.158],[-.086,1.232,.157],[-.117,1.235,.144],[-.147,1.234,.128],[-.15,1.23,.115],[-.098,1.22,.141],[-.058,1.223,.148]],
   [[-.054,1.218,.154],[-.046,1.191,.157],[-.047,1.15,.144],[-.051,1.101,.132]],
   [[-.066,1.214,.153],[-.081,1.171,.143],[-.091,1.13,.127],[-.093,1.105,.12]],
 ]
 for(const [i,line] of tails.entries()){
    g.ribbon(line,line.map(([x,y,z])=>i===0?[x-.001,y-.029,z+.004]:[x+.021,y,z+.004]),i===2?s.edge:s.light)
 }
}
function belt(g:Tailor){
 // Two fine braided cords, taking a slight dip towards the knot.
 for(const dir of [-1,1]){
   const line:V3[]=[],twist:V3[]=[]
   for(let i=0;i<=115;i++){
      const a=tau*i/115,b=a*27
      const h=1.111-.015*cos(a+.397)+dir*.0049
      line.push([.18*sin(a),h,.134*cos(a)])
      twist.push([(.18+.0043*cos(b))*sin(a),h+.00413*sin(b),(.134+.0043*cos(b))*cos(a)])
   }
   g.tube(line,.0056,s.cord,6)
   g.tube(twist,.00155,0xaf6354,4)
 }
 const u=-.064,v=.124
 g.oval(u,1.098,v,.034,.024,.028,s.cord2)
 for(const side of [-1,1]){
   const line:V3[]=[]
   for(let j=0;j<=14;j++){
      const a=tau*j/14
      line.push([u+side*(.012+.015*cos(a)),1.093+.011*sin(a),v+.012+.003*sin(a)])
   }
   g.tube(line,.0036,s.cord,6)
 }
}
export function makeCoat(mat:THREE.Material){
 const g=new Tailor()
 chest(g);belt(g)
 return g.item(mat,'저고리와 도포 · 깃 · 세조대')
}
const flap=(t:number)=>smoothstep(.0,.857,t)
function dressPoint(t:number,a:number,layer:number):V3{
 const lining=layer===0,train=layer===2
 const p=flap(t),c=cos(a),u=sin(a)
 const w=.168+t*.101+t*t*.048+.022*sin(t*PI)+.009*sin(tau*t)*(1-t)
 const d=.121+.113*t+.018*t*t+.009*sin(t*PI)
 const folds=(.006+.015*p)*(.58*sin(13*a+1.1*t)+.42*sin(21*a-2.1*t)+.136*cos(31*a))
 const narrow=lining?-.014:train?.018:0
 const z=-(.022*t+.057*t*t)+(d+folds+narrow)*c
 const x=(w+folds+narrow)*u
 const y=1.104-t*(lining?.863:train?.828:.851)+t**3*(.009*sin(a*5+.2)+.004*cos(a*12))
 return [x,y,z]
}
function drape(g:Tailor){
 let outside=0,length=0
 for(const layer of [0,1,2]){
   const train=layer===2,lining=layer===0
   const angle=(t:number,f:number)=>{
     if(train)return PI+(f-.5)*(.8+.08*t)
     if(lining)return f*tau
     const gap=t**1.7*.187
     return mix(-PI+gap,PI-gap,f)
   }
   const point=(t:number,f:number)=>dressPoint(t,angle(t,f),layer)
   const count=train?26:98
   const tex=train?s.light:lining?s.ivory:s.jade
   if(layer===1){outside=g.count;length=(count+1)*25}
   g.cloth((t,a)=>point(1-t,a),tex,count,24,Tex.Cloth,2,3,(a,t)=>1-.028*Math.cos(angle(1-t,a)*13)-.093*t**9)
   if(!lining){
     const hem:V3[]=[]
     for(let i=0;i<=count;i++)hem.push(point(1,i/count))
     g.tube(hem,.0024,train?s.edge:s.shade,5)
     for(const u of [0,1]){
        const edge:V3[]=[]
        for(let j=0;j<=24;j++)edge.push(point(j/24,u))
        g.tube(edge,.00289,train?s.edge:s.shade,5)
     }
   }
 }
 // The diagonal overlapping front closure continues below the cords.
 const seam:V3[]=[],bind:V3[]=[]
 for(let i=0;i<=24;i++){
    const t=i/24
    const [x,y,z]=dressPoint(t,-.48-.164*t,1)
    seam.push([x,y,z+.005])
    const b=dressPoint(t,-.538-.165*t,1)
    bind.push([b[0],y,b[2]+.004])
 }
 g.ribbon(seam,bind,s.light)
 g.tube(bind,.0021,s.shade,5)
 return {outside,length}
}
function tassels(g:Tailor){
 const rng=random(26)
 for(let j=0;j<2;j++){
   const u=-.075+j*.031,y=.651-j*.045,z=.213+j*.002
   const line:V3[]=[]
   for(let i=0;i<=20;i++){
     const t=i/20
     line.push([mix(-.064,u,t)-.005*sin(4*t),mix(1.095,y,t),mix(.143,z,sin(t*PI*.5))])
   }
   g.tube(line,.0039,s.cord,6)
   g.oval(u,y+.027,z,.017,.026,.019,s.bronze,8)
   g.form([[y-.121,.016,.012,z+.004,u],[y-.038,.014,.013,z,u],[y,.007,.007,z,u],[y+.02,.01,.01,z,u],[y+.021,.006,.005,z,u]],s.cord,16,Tex.Cloth,.174)
   for(let k=0;k<16;k++){
      const a=tau*k/16
      g.tube([[u+.012*sin(a),y-.061,z+.012*cos(a)],[u+.016*sin(a),y-.119-rng()*.014,z+.015*cos(a)]],[.00217,.0026],tint(s.cord,.7+rng()*.58),4)
   }
 }
}
export function train(mat:THREE.Material){
 const g=new Tailor()
 const shell=drape(g)
 const c0=g.count*3
 tassels(g)
 const mesh=g.item(mat,'도포 자락 · 뒤트임과 전삼 · 술')
 const update=adjust(mesh),p=mesh.geometry.getAttribute('position').array as Float32Array
 // A vertical section through the two moving trouser legs. Sweep a padded
 // disc from hip to knee to ankle, then interpolate it for all three layers.
 const start=.16,dy=.021,rows=49
 const edges=()=>({front:new Float32Array(rows),rear:new Float32Array(rows)})
 const L=edges(),R=edges()
 function sweep({front,rear}:ReturnType<typeof edges>,y0:number,z0:number,y1:number,z1:number,r0:number,r1:number){
    for(let i=0;i<=22;i++){
       const u=i/22,v=mix(y0,y1,u)-mesh.position.y-start,z=mix(z0,z1,u)
       const r=mix(r0,r1,u)
       const stop=Math.min(rows-1,Math.floor((v+r)/dy))
       for(let j=Math.max(0,Math.ceil((v-r)/dy));j<=stop;j++){
          const h=v-j*dy,span=sqrt(Math.max(0,r*r-h*h))
          front[j]=Math.max(front[j],z+span)
          rear[j]=Math.min(rear[j],z-span)
       }
    }
 }
 function leg(e:ReturnType<typeof edges>,k:Footfall){
    const {front,rear}=e
    front.fill(0);rear.fill(0)
    sweep(e,k.hip,k.hz,k.rise,k.kz,.103,.107)
    sweep(e,k.rise,k.kz,k.ankle,k.forward,.107,.085)
    // A tensioned panel cannot follow an abrupt right-angle bend on a
    // stair. Limit the downward and upward slopes of the fabric.
    for(let i=1;i<rows;i++){
       front[i]=Math.max(front[i],front[i-1]-.066)
       rear[i]=Math.min(rear[i],rear[i-1]+.048)
    }
    for(let i=rows-2;i>=0;i--){
       front[i]=Math.max(front[i],front[i+1]-.03)
       rear[i]=Math.min(rear[i],rear[i+1]+.03)
    }
 }
 const animate=(phase:number,weight:number,time:number,left:Footfall,right:Footfall)=>{
    const sway=sin(phase+.46)*weight,tug=weight*cos(phase*2-.13)
    const wind=.011*sin(time*.907)+.004*sin(2.67*time)
    const wave=abs(left.forward-right.forward)
    leg(L,left);leg(R,right)
    update((i,x,y,z)=>{
       const t=clamp((1.108-y)*1.194),v=t*t
       const cord=i>=c0,vertical=1-smoothstep(.88,1.107,y)
       const lift=v*(.017*tug+.024*wave)
       const fy=clamp((y+lift-start)/dy,0,rows-1.01)
       const j=Math.floor(fy),a=fy-j
       const off=.022*t+.057*v,q=clamp((z+off)/(.128+.096*t+.028*v),-1,1)
       // The two panels are sewn together. Blend the forward throw across
       // the centre and let the unweighted half hang more vertically.
       const fl=mix(L.front[j],L.front[j+1],a),fr=mix(R.front[j],R.front[j+1],a)
       const bl=mix(L.rear[j],L.rear[j+1],a),br=mix(R.rear[j],R.rear[j+1],a)
       const lr=.623*smoothstep(-.11,.245,x),rl=.623*smoothstep(.11,-.245,x)
       const f=Math.max(0,Math.max(mix(fl,fr,lr),mix(fr,fl,rl))+off-.088-.053*t)
       const b=Math.min(0,Math.min(mix(bl,br,lr),mix(br,bl,rl))+off+.079+.062*t)
       const warp=smoothstep(1.087,.929,y)
       let dz=warp*(f*smoothstep(-.45,.67,q)+b*smoothstep(.45,-.67,q))
       // A broad rear fold clears the outside of the supporting thigh.
       // Fade it into the waist seam above and unsupported cloth below.
       dz-=.033*smoothstep(.99,.81,y)*smoothstep(.493,.749,y)*smoothstep(-.19,-.698,q)*wave
       dz+=v*(.007*tug-.016*weight)+.017*warp*(x<0?left.kz-right.kz:right.kz-left.kz)
       if(cord)dz+=.005*weight
       let dx=v*(wind+sway*.026)
       // On a steep descent the bending knee also pushes laterally at
       // its outside seam. Stretch the lining, robe and trim together.
       const reach=smoothstep(.201,.417,x<0?fl:fr)*warp
       const release=reach*smoothstep(.109,.202,abs(x))*smoothstep(-.25,.28,q)
       dx+=Math.sign(x)*.012*release
       dz+=.005*release
       if(z<-.055){
          dx+=wind*v*.97
          dz-=v*.02*sin(phase-.358+x*3)*weight
       }
       if(cord){
          dx+=vertical*(sway*.037+wind)
          dz+=vertical*(.009*sway+.009*weight)
       }
       p[i]=x+dx;p[i+1]=y+lift;p[i+2]=z+dz
    })
    mesh.geometry.computeVertexNormals()
 }
 return {mesh,shell,animate}
}
