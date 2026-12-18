import type {V3} from '../../plan'
import type {Brush} from '../brush'
import type {Surface} from '../surface'
import {Tex,tint} from '../palette'
import {carving} from './chisel'
import {board,ear,type Section} from './beam-cut'

// All horizontal measured fields occupy one half-page. Re-use a common
// bevel grid. A vertical sign uses the same grid with transposed density.
export function letterGrid(g:Surface,u:number,v:number,m:number,n:number){
   for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){
      const x=i/m,y=j/n
      const k=g.vertex([x-.5,y-.5,0],[0,0,1],0xffffff,Tex.White,x*u,y*v)
      if(i&&j)g.face(k-m-2,k-m-1,k,k-1)
   }
}
export const tabletField=carving('현판 알판',(g,f)=>letterGrid(g,.984,.489,f?152:1,f?64:1),13)
export const smallField=carving('부속 현판 글씨',(g,f)=>letterGrid(g,.984,.239,f?66:1,f?24:1),7)
export const normalField=carving('일반 현판 글씨',(g,f)=>letterGrid(g,.984,.489,f?93:1,f?44:1),8)
const compactFields=new Map<number,typeof smallField>()
// The smaller signs in a dense palace can share a page in groups of
// five or six. Crop the geometry to the actual letter field height.
export function fieldFor(v:number){
   if(v===.489)return normalField
   if(v===.239)return smallField
   let field=compactFields.get(v)
   if(!field){
      field=carving('부속 현판 글씨',(g,f)=>letterGrid(g,.984,v,f?66:1,f?24:1),7)
      compactFields.set(v,field)
   }
   return field
}
export const uprightField=carving('세로 현판 알판',(g,f)=>letterGrid(g,.489,.984,f?58:1,f?144:1),10)
const scroll=(name:string,u:number,v=1)=>carving(name,(g,f)=>letterGrid(g,u,v,f?32:1,f?112:1),8)
export const verseField=scroll('향원정 주련 글씨',.194)
export const studyField=scroll('집옥재 주련 글씨',.326)
export const chamberField=scroll('함화당 주련 글씨',.189,.99)
export const mainField=scroll('곤녕합 주련 글씨',.191)
export const loftField=scroll('옥호루 주련 글씨',1/3-.009)

// Return a pair of tapered ridges into the field of a hanging cloud.
// Unlike a flat zigzag, both the rounded edge and the open eye continue
// on the back of the frame. Coordinates run out from the joint.
type Knot=[number,number,number]
function wave(g:Surface,fine:boolean,points:Knot[],col:number,light:number,front:number){
   const a:Knot[]=[]
   for(let j=1;j<points.length;j++){
      const count=fine?5:2,b=points[j-1],c=points[j],prev=points[Math.max(0,j-2)],next=points[Math.min(points.length-1,j+1)]
      for(let i=0;i<count;i++){
         const t=i/count
         a.push(b.map((v,k)=>v+(c[k]-v)*t+
            .498*t*(1-t)*((2*v-prev[k]-c[k])*(1-t)+(2*c[k]-v-next[k])*t)) as Knot)
      }
   }
   a.push(points.at(-1)!)
   const pt=(i:number,u:number,z:number):V3=>{
      const [x,y,r]=a[i],p=a[Math.max(0,i-1)],q=a[Math.min(a.length-1,i+1)]
      const dx=q[0]-p[0],dy=q[1]-p[1],h=Math.hypot(dx,dy)
      return [x-u*r*dy/h,y+u*r*dx/h,z]
   }
   for(let i=1;i<a.length;i++){
      const j=i-1,z=front
      const cuts=fine?[-1,-.852,-.432,.593,.879,1]:[-1,0,1]
      const colors=fine?[light,tint(col,1.113),col,tint(col,.775),light]:[col,tint(col,.897)]
      for(let k=1;k<cuts.length;k++){
         const v=cuts[k-1],w=cuts[k],h=z-.076*v*v,m=z-.076*w*w
         g.quad(pt(j,v,h),pt(i,v,h),pt(i,w,m),pt(j,w,m),colors[k-1])
      }
      for(const s of [-1,1]){
         const h=z-.076
         g.quad(pt(i,s,h),pt(j,s,h),pt(j,s,-.5),pt(i,s,-.5),0x883f34,Tex.Wood)
      }
      g.quad(pt(i,-1,-.5),pt(j,-1,-.5),pt(j,1,-.5),pt(i,1,-.5),0x773520,Tex.Wood)
   }
   for(const j of [0,a.length-1]){
      g.quad(pt(j,-1,-.5),pt(j,1,-.5),pt(j,1,front-.076),pt(j,-1,front-.076),col)
   }
}

const leaf=(name:string,down:boolean,extra=false)=>carving(name,(g,fine)=>{
   const green=0x44af96,gold=0xf2b34f,blue=0x5460b6,red=0xd44631,white=0xffedb8
   wave(g,fine,[
      [-.018,.064,.076],[.136,.062,.075],[.326,.029,.071],[.485,-.109,.067],[.618,-.092,.064],
      [.708,.039,.066],[.82,.089,.075],[.912,.053,.08],[.939,-.041,.055],[.887,-.12,.047],[.822,-.092,.032],[.832,-.042,.011]
   ],down?green:blue,white,.271)
   wave(g,fine,[
      [-.016,-.069,.072],[.128,-.118,.081],[.244,-.095,.073],[.342,.076,.072],
      [.447,.125,.079],[.533,.096,.068],[.578,.016,.056],[.538,-.041,.032],[.476,-.02,.013]
   ],down?extra?red:gold:red,white,.368)
   if(!down&&extra)wave(g,fine,[
      [.553,.047,.045],[.633,.121,.046],[.708,.151,.047],[.854,.137,.056],
      [.933,.131,.056],[.967,.059,.041],[.934,.021,.031],[.891,.061,.012]
   ],gold,white,.451)
},11)
const blueHead=leaf('현판 청홍 운두',false)
const yellowHead=leaf('광화문 삼색 운두',false,true)
const pendant=leaf('현판 녹황 운각',true)
const paired=leaf('현판 녹홍 운각',true,true)
export function tabletTails(g:Brush,id:string,x:number,y:number,z:number,w:number,h:number,
                            ow:number,oh:number,depth:number,lod:number){
   for(const s of [-1,1])for(const down of [false,true]){
      const length=down?oh-h:(ow-w)*.5
      if(length<.002)continue
      const wide=Math.min(h*.203,length*.556)
      const shape=down?['근정문','경회루'].includes(id)?paired:pendant:id==='광화문'?yellowHead:blueHead
      const mat=lod===2?shape.near:shape.far
      const foot=down?s*(w-wide)*.5:s*w*.5
      g.stamp(mat,[x+foot,y+(down?-h*.5:h*.5-.456*wide),z-.11*depth],
         down?[0,-length,0]:[s*length,0,0],
         down?[-s*wide*2.142,0,0]:[0,wide*2.172,0],
         [0,0,depth],0xffffff)
   }
}

// The white Hyangwonjeong tablet sits inside two independent, upturned
// cloud cheeks. Keep their red and ivory end-grain stripes continuous
// around the return and follow the same outline on the backs.
export const plaqueSupport=carving('향원정 현판 운공',(g,fine)=>{
   const deep=0x164435,jade=0x49c794,milk=0xfbe7be,red=0xb8392b
   const side:Section[]=[
      [.135,-.014,.261],[.297,-.019,.335],[.457,-.013,.393],[.493,-.036,.434],[.521,-.029,.454],
      [.553,.009,.449],[.587,.008,.405],[.615,.023,.374],[.646,.073,.351],[.661,.109,.322],
      [.693,.156,.351],[.72,.176,.342],[.743,.211,.304],[.744,.231,.286]]
   const strips=fine?[.057,.036,.018]:[.05,.02]
   for(const [j,w] of strips.entries()){
      for(const k of [-1,1]){
        const n=j?strips[j-1]:.094
        const tone=j===0?red:j===1?milk:0xf2d399
        board(g,side,k*(w+n)*.25,(n-w)*.5,false,Tex.White,Tex.White,tone,1,tone)
      }
   }
   const last=strips.at(-1)!
   board(g,side,0,last,false,Tex.White,Tex.White,milk,1,milk)
   // Return the green pattern over the boards, just inside the striped edge.
   for(const s of [-1,1])board(g,side.map(([z,y,a])=>[z,y+.015,a-.01]),
      s*.047,.003,false,Tex.White,Tex.White,deep,1,deep)
   board(g,[
      [-.246,.056,.121],[-.227,.034,.124],[-.198,.031,.132],[-.175,.054,.117],
      [-.137,.061,.11],[-.111,.056,.104],[-.057,.036,.082],[-.009,.032,.076],[.024,.041,.078]
   ],.563,.091,true,Tex.White,Tex.ArmEdge,red,1,deep)
   g.box(-.231,.089,.568,.062,.092,.106,deep)
   if(fine){
     g.box(-.227,.089,.623,.054,.072,.008,jade)
     g.box(-.227,.089,.629,.031,.047,.006,deep)
     for(const s of [-1,1]){
       for(const [y,z,ry,rz,turn] of [
          [.239,.682,.092,.065,1.255],[.352,.511,.096,.08,1.16],
          [.188,.547,.108,.091,-1.22],[.081,.49,.078,.075,1.24],[.095,.317,.085,.083,1.17]
       ]){
           ear(g,.049,y,z,ry,rz,s,jade,.016,turn)
           ear(g,.057,y,z,ry,rz,s,0x0d302c,.006,turn)
       }
     }
   }
},10)
