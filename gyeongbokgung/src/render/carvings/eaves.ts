import type {Building,V3} from '../../plan'
import type {Brush} from '../brush'
import {Tex} from '../palette'
import {carving} from './chisel'
import {chase} from './bronze'

const {cos,sin,PI,sqrt,abs,max}=Math
const fired=0x64686b,lip=0x848789,back=0x444548
// X follows the eave, Z points out over the yard. The flared lower
// edge reaches further over the apron than the back of the roll.
const roll=carving('수막새 드림새',(g,fine)=>{
   const n=fine?18:8
   const normal:V3=[0,.552,.834]
   const center=g.vertex([0,-.043,.196],normal,lip,Tex.RollEnd,.25,.266)
   for(let i=0;i<=n;i++){
      const a=i*2*PI/n-PI*.5,c=cos(a),s=sin(a)
      const x=.243*c*(1-.123*max(0,-s)**3)
      const y=s*.197-.036*max(0,-s)**11
      const reach=.196-y*.657
      const p:V3=[x,y-.043,reach]
      const k=g.vertex(p,normal,lip,Tex.RollEnd,.25+x*.941,.266+y*.986)
      if(i)g.face(center,k-1,k)
   }
   if(!fine)return
   for(let i=0;i<=n;i++){
      const a=i*2*PI/n-PI*.5,c=cos(a),s=sin(a)
      const x=.243*c*(1-.123*max(0,-s)**3),y=s*.197-.036*max(0,-s)**11
      const reach=.196-y*.657
      const k=g.vertex([x,y-.043,reach],[c,s*.849,-s*.529],lip,Tex.White,0,0)
      g.vertex([x,y-.077,reach-.066],[c,s*.849,-s*.529],back,Tex.White,0,0)
      if(i)g.face(k-2,k-1,k+1,k)
   }
   // Half-cylinder and slight overlap of the next course.
   for(let i=0;i<=8;i++){
      const a=i*PI/8,c=cos(a),s=sin(a)
      const k=g.vertex([.214*c,.204*s-.061,.168-.159*s],[c,s,0],fired,Tex.White,0,0)
      g.vertex([.204*c,.166*s-.051,-.72],[c,s,0],0x555759,Tex.White,0,0)
      if(i)g.face(k-2,k-1,k+1,k)
   }
},8)

const pan=carving('암막새 드림새',(g,fine)=>{
   const nodes=fine?[-1,-.94,-.75,-.584,-.334,0,.334,.584,.75,.94,1]:[-1,-.584,0,.584,1]
   // Moulded rim. The bottom passes through the four changes of
   // direction measured in Sajeongjeon 107.
   const bottom=(u:number)=>u>.937?.416-((u-.937)*.15/.063):
         u>.584?.793-(u-.584)*.377/.353:.972-u*.179/.584
   for(let i=0;i<nodes.length;i++){
      const u=nodes[i],x=.499+u*.477
      const point=(v:number,d=0):V3=>[x,-.017-.494*v-d*.42,.016+.317*v-d]
      const t=.286-.254*u*u,b=bottom(abs(u))
      const a=g.vertex(point(t),[0,.54,.841],lip,Tex.PanEnd,.5+u*.483,.5-.5*t)
      g.vertex(point(b),[0,.54,.841],lip,Tex.PanEnd,.5+u*.483,.5-.5*b)
      if(i)g.face(a-2,a-1,a+1,a)
   }
   // The cupped sheet turns down to meet its pendant. This also
   // conceals the red fascia over the low point of each channel.
   const landing=(u:number,t:number,shade=0):V3=>{
      const v=.286-.254*u*u
      return [.499+.477*u,(-.017-.494*v)*(1-t)+.019*t+shade,.016+.317*v-t*(.117+.317*v)]
   }
   for(let i=1;i<nodes.length;i++){
      const a=nodes[i-1],b=nodes[i]
      g.quad(landing(a,0),landing(b,0),landing(b,1),landing(a,1),0x58585b)
      if(fine)for(const r of [.161,.398]){
         g.quad(landing(a,r),landing(b,r),landing(b,r,.018),landing(a,r,.018),0x3b3d40)
         g.quad(landing(a,r,.018),landing(b,r,.018),landing(b,r+.243),landing(a,r+.243),lip)
      }
   }
   if(!fine)return
   for(let i=1;i<nodes.length;i++){
      const edge=(u:number,f:boolean,d:number):V3=>{
         const v=f?.286-.254*u*u:bottom(abs(u))
         return [.499+.477*u,-.017-.494*v-.493*d,.016+.317*v-d]
      }
      const u=nodes[i-1],v=nodes[i]
      g.quad(edge(v,false,0),edge(u,false,0),edge(u,false,.074),edge(v,false,.074),back)
      if(i===1||i===nodes.length-1){
         const x=i===1?u:v
         g.quad(edge(x,true,0),edge(x,false,0),edge(x,false,.074),edge(x,true,.113),back)
      }
   }
},8)

// One set of shared meshes. Face variants only move the origin in the
// relief atlas. Do not mirror the bird's head at the opposite eave.
export function eaveTiles(g:Brush,base:V3,x:V3,pitch:number,z:V3,kind:number,last=false,glazed=false){
   const y:V3=[0,pitch,0]
   const colour=glazed?0x85e8f0:kind===2?0xece0c4:0xffffff
   g.stamp(roll.near,base,x,y,z,colour,Tex.White,kind%2*.5,kind<2?.5:0)
   if(!last)g.stamp(pan.near,base,x,y,z,colour,Tex.White,0,kind===2?0:.5)
}
export function tilePattern(b:Building){
   if(b.id==='향원정'||b.id==='부용정'||b.form==='canopyGate')return 2
   if(b.id==='숭정문'||b.area==='자경전'&&b.structure==='gate')return 3
   if(b.id==='광화문'||b.id==='만춘전'||b.id==='천추전')return 1
   return 0
}

const end=carving('향원정 망와',(g,fine)=>{
   const n=fine?20:8
   // Round upper half of the tile, and the oblique clay end below it.
   g.lathe(0,.075,-.033,[[.092,-.056],[.107,-.041],[.143,.019],[.121,.069],[.073,.095],[.001,.106]],n,0xe1d6ae,Tex.Granite)
   for(let j=0;j<3;j++){
      g.box(0,.069+.043*j,-.239,.294-.019*j,.037,.459-.017*j,j===2?lip:back,Tex.Granite,.166,.196)
   }
   for(let j=1;j<=n;j++){
      const v=(a:number,k:number):V3=>[.146*cos(a),.136+.108*sin(a),.062-k*.431]
      const a=(j-1)*PI/n,b=j*PI/n
      g.quad(v(a,0),v(a,1),v(b,1),v(b,0),fired)
   }
   const center=g.vertex([0,.124,.095],[0,0,1],lip,Tex.White,0,0)
   for(let i=0;i<=n;i++){
      const a=i*PI/n,x=.165*cos(a),y=.143*sin(a)
      const k=g.vertex([x,y+.124,.092+.274*y],[0,-.263,.964],fired,Tex.White,0,0)
      g.vertex([x,y+.124,.06+.274*y],[cos(a),sin(a),0],back,Tex.White,0,0)
      if(i){g.face(center,k-2,k);g.face(k-2,k-1,k+1,k)}
   }
   if(fine)chase(g,t=>[.157*cos(t*PI),.129+.13*sin(t*PI),.1+.035*sin(t*PI)],.008,n,lip,5,0,Tex.White)
   if(fine)for(const k of [-1,1]){
      chase(g,t=>[k*.128*t,.184-.075*t*t,.116-.021*t*t],.009,10,lip,5,.24,Tex.White)
      chase(g,t=>[k*.064*t,.187+.054*t*t,.115+.016*t*t],.012,9,lip,5,.41,Tex.White)
      chase(g,t=>[k*.045*sin(t*PI),.186+.075*t,.118+.018*t],.009,10,lip,5,.047,Tex.White)
      for(const u of [0,1])chase(g,t=>[k*(.046+.011*u+.068*t),.183+.026*u+.021*t-.027*t*t,.117+.008*u],.011,6,lip,5,.61,Tex.White)
   }
   for(let j=0;j<=n;j++){
      const a=j*2*PI/n,c=cos(a),s=sin(a)
      const p=g.vertex([c*.086,.009+.061*s,.107-.021*s],[0,.331,.943],lip,Tex.White,0,0)
      g.vertex([c*.086,-.003+.061*s,-.111-.021*s],[c,s,0],fired,Tex.White,0,0)
      if(j){
         g.face(p-2,p-1,p+1,p)
         if(j>1&&j<n)g.face(p-j*2,p-2,p)
      }
   }
   if(fine){
      for(const k of [-1,1]){
         chase(g,t=>[k*.143*t,.152+.018*sin(t*PI),.117+.008*sin(t*PI)],.01,8,lip,5,.863,Tex.White)
         if(k>0)chase(g,t=>[.066*cos(t*PI*2),.009+.049*sin(t*PI*2),.11-.017*sin(t*PI*2)],.006,16,0x8d8672,4,0,Tex.White)
      }
      for(let j=-2;j<=2;j++){
         const q=sqrt(1-j*j/9)
         for(const side of [-1,1])chase(g,t=>{
            const u=(t-.5)*q,v=j/6
            const y=(u*side+v)*.067
            return [(u-v*side)*.091,y+.009,.111-.344*y]
         },.0037,2,0xb3a583,5,0,Tex.White)
      }
      chase(g,t=>[0,.149+.091*t,.11+.023*t],.008,5,lip,5,.29,Tex.White)
   }
},10)
export function mangwa(g:Brush,x:number,y:number,z:number,angle:number,fine:boolean){
   g.part(fine?end.near:end.far,x,y,z,1,1,1,0xffffff,Tex.White,1,1,angle)
}

// Plain service roofs use an uncarved, closed roll over the curved pan.
// Keep the two in one mould, as they have the same pitch.
const closed=carving('담장 수키와 마구리',(g,fine)=>{
   const n=fine?12:6
   const center=g.vertex([0,-.047,.111],[0,.276,.961],0x988e7c,Tex.Granite,.1,.1)
   for(let i=0;i<=n;i++){
      const c=cos(i*2*PI/n),s=sin(i*2*PI/n)
      const k=g.vertex([.213*c,-.04+.197*s,.105-.051*s],[0,.256,.966],0x706858,Tex.Granite,.1+.1*c,.1+.1*s)
      g.vertex([.232*c,-.04+.217*s,.119-.064*s],[c*.63,s*.62,.769],lip,Tex.White,0,0)
      g.vertex([.213*c,-.029+.211*s,-.923],[c,s,0],0x51555b,Tex.White,0,0)
      if(i){
         g.face(center,k-3,k)
         if(fine)g.face(k-3,k-2,k+1,k)
         if(i<=n/2)g.face(k-2,k-1,k+2,k+1)
      }
   }
   const base=(i:number):V3=>{
      const u=i*2/(fine?6:2)-1
      return [.5*u,-.176+.127*(1-abs(u))**2,.019]
   }
   for(let j=1;j<=(fine?6:2);j++){
      const a=base(j-1),b=base(j)
      g.quad(a,b,[b[0],.016,-.276],[a[0],.016,-.276],0x55545a)
      if(fine)g.quad([a[0],a[1]-.061,a[2]],[b[0],b[1]-.061,b[2]],b,a,0x737577)
   }
},6)
export function wallTiles(g:Brush,w:number,y:number,hf:number,h:number,side:number,carved:boolean,n:number){
   const pitch=w/n
   const dx:V3=[side*pitch,0,0],dz:V3=[0,-pitch*h/hf,side*pitch]
   for(let i=0;i<n;i++){
      const p:V3=[(pitch*(i+.5)-w/2)*side,y,side*hf]
      if(carved)eaveTiles(g,p,dx,pitch,dz,2,i===n-1)
      else g.stamp(closed.near,p,dx,[0,pitch,0],dz,0xffffff,Tex.White,1,1)
   }
}
