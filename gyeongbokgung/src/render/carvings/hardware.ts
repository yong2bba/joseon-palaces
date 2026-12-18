import type {Brush} from '../brush'
import {type Surface,unit} from '../surface'
import {Tex} from '../palette'
import {carving} from './chisel'

const {cos,sin,PI,sqrt}=Math
const iron=0x373532,edge=0x46403a,bright=0x534c40

// Round forged head, upset against a collar. The face isn't a full
// sphere. Place the nail in local +Z, perpendicular to the door plank.
export function boss(g:Surface,x:number,y:number,z:number,r:number,h:number,n:number){
   const rings=n>6?[[1,0],[.983,.243],[.812,.632],[.527,.887],[.191,1]]:[[1,0],[.849,.657],[.273,.923]]
   for(const [j,[u,v]] of rings.entries()){
      for(let i=0;i<n;i++){
         const a=2*PI*i/n,c=cos(a),s=sin(a)
         const k=g.vertex([x+r*u*c,y+r*u*s,z+h*v],unit([u*c,u*s,v]),j?edge:iron,Tex.Iron,0,0,j?.96:.724)
         if(j){const q=i===0?k+n-1:k-1;g.face(q-n,k-n,k,q)}
      }
   }
   const end=g.vertex([x,y,z+h],[0,0,1],bright,Tex.Iron,0,0)
   for(let i=0;i<n;i++)g.face(end-n+i,i===n-1?end-n:end-n+i+1,end)
}
// A horizontal row repeated on each of the rails of a gate leaf.
export function studRow(where:string,n:number,r=.059,h=.053){
 return carving(where+' 문정 '+n,(g,fine)=>{
    for(let i=0;i<n;i++)boss(g,((i+.5)/n-.5)*2,0,-.003,r,h,fine?10:5)
 },7)
}
const studs=carving('궁문 문정 열',(g,fine)=>{
   for(let i=0;i<12;i++)boss(g,(i-5.5)*.182,0,-.002,.056,.05,fine?9:5)
},6)

// A drop ring, a little flattened by its own weight, pivots out of a
// smaller loop set crosswise through the head of the vertical iron.
function loop(g:Surface,fine:boolean,cross:boolean){
   const n=fine?22:11,m=fine?8:5
   const r=cross?.032:.083
   for(let j=0;j<=n;j++){
      const a=2*PI*j/n
      const u=sin(a),v=cos(a)
      for(let k=0;k<=m;k++){
         const b=2*PI*k/m,c=cos(b),d=sin(b)
         const t=(cross?.0145:.0125)*(1+.118*(1-v)),w=r+t*c
         const x=w*u,y=w*v,z=d*t
         const i=cross?
          g.vertex([-z,y,.045+x],[-d,c*v,c*u],edge,Tex.Iron,0,0):
          g.vertex([x,y-r-.003,.067+(.085-y)*.149+z],unit([c*u,c*v+.149*d,d]),iron,Tex.Iron,0,0,.911+.111*c)
         if(k&&j)g.face(i-m-2,i-m-1,i,i-1)
      }
   }
}
const pull=carving('단조 문고리',(g,fine)=>{
   boss(g,0,0,0,.049,.036,fine?15:7)
   loop(g,fine,true)
   loop(g,fine,false)
},6)

const plate=carving('궁문 장석',(g,fine)=>{
   for(const side of [-1,1]){
      const y=side*.271
      g.box(0,y,.009,.229,.453,.018,iron)
      for(const d of [-1,1]){
         g.box(d*.102,y,.019,.01,.428,.007,edge)
         if(fine)for(let i=-2;i<=2;i++)boss(g,d*.083,y+.098*i,.018,.012,.009,7)
         g.box(0,y+d*.214,.019,.207,.011,.008,edge)
      }
      if(fine){
         for(const d of [-1,1]){
            for(const x of [-.035,.035])boss(g,x,y+d*.172,.018,.014,.009,7)
         }
      }
   }
},6)
const heel=carving('궁문 귀장식',(g,fine)=>{
   // Lobed corner of the kick plate against the outer edge.
   const n=fine?12:4
   for(let i=0;i<=n;i++){
      const a=i/n*PI*.5
      const x=.118+.169*sin(a),y=.151+.169*cos(a)
      const id=g.vertex([x,y,.016],[0,0,1],iron,Tex.White,0,0)
      g.vertex([x,0,.016],[0,0,1],iron,Tex.Iron,0,0)
      if(i)g.face(id-2,id-1,id+1,id)
   }
   g.box(.06,.16,.007,.12,.32,.016,iron)
   for(const x of [.032,.147,.248])for(const y of [.04,.172]){
      boss(g,x,y,.018,.014,.009,fine?7:4)
   }
},6)

// The hook on a pillar is smaller than the pull on a gate. The same
// forging also serves scaled doors in the residential quarters.
export function doorRing(g:Brush,x:number,y:number,z:number,k=1,angle=0,fine=true){
   g.part(fine?pull.near:pull.far,x,y,z,k,k,k,0xffffff,Tex.White,1,1,angle)
}
export function gatePull(g:Brush,x:number,y:number,z:number,angle:number,k:number,m:number,fine:boolean){
   g.part(fine?plate.near:plate.far,x,y,z,k,m,k,0xffffff,Tex.White,1,1,angle)
   doorRing(g,x+.017*k*sin(angle),y-.164*m,z+.017*k*cos(angle),k,angle,fine)
}
export function leafIron(g:Brush,side:number,x:number,y:number,z:number,w:number,h:number,angle:number,fine:boolean,rows=5){
   const c=cos(angle),s=sin(angle),u=-side*(w/2-.137),p=x+c*u,q=z-s*u
   for(let i=0;i<rows;i++){
      g.part(fine?studs.near:studs.far,x+.007*s,y+h*(.102+.816*i/(rows-1)),z+.007*c,w/2.184,1,1,0xffffff,Tex.White,1,1,angle)
   }
   const a=y+h*.306,m=sqrt(h/3.85)
   gatePull(g,p,a,q,angle,1,m,fine)
   g.part(fine?heel.near:heel.far,x-side*c*w*.499,y+.013,z+side*s*w*.499,side,1,1,0xffffff,Tex.White,1,1,angle)
}
