import type {V3} from '../../plan'
import type {Surface} from '../surface'
import {Tex} from '../palette'
import {carving} from './chisel'
import {bead,board,ear,type Section} from './beam-cut'

const chalk=0xffffff,deep=0x164439,mint=0x66b59e

// Bearing and small block. Four raked cheeks beneath the square lip.
export function stool(g:Surface,x:number,y:number,z:number,w:number,h:number,d:number,fine:boolean){
   const plane=(s:number,dy:number):V3[]=>[[-1,1],[1,1],[1,-1],[-1,-1]].map(
      ([a,b])=>[x+a*s*w,y+h*dy,z+b*s*d])
   const low=plane(.334,0),high=plane(.5,fine?.733:1)
   for(let i=0;i<4;i++){
      const j=(i+1)%4
      g.quad(low[i],low[j],high[j],high[i],chalk,Tex.BlockFace,1,1,.76,1)
   }
   if(fine)g.box(x,y+.863*h,z,w*1.016,.274*h,d*1.012,chalk,Tex.Cheomcha,1,1,.87,.98,1)
   g.quad(low[3],low[2],low[1],low[0],deep)
}

// A cheomcha has two scooped lower ends. The exposed stripes follow the
// same cut to the outside even as the moulding turns up under the block.
export function cheomcha(g:Surface,y:number,z:number,w:number,h:number,d:number,fine:boolean,light=1){
   const pts=fine?[[.324,0],[.409,.042],[.461,.208],[.491,.52],[.5,.816]]:[[.352,0],[.5,.634]]
   const half=pts.map(([x,k]):Section=>[x*w,y+k*h,y+h])
   board(g,[...half.map(([x,a,b]):Section=>[-x,a,b]).reverse(),...half],z,d,true,Tex.CrossEnd,Tex.ArmEdge,chalk,light)
}

// The three rising horns carry a small painted end, the fourth curves
// down and the header above it returns in an S. Plates 073, 083, 085.
function horn(g:Surface,fine:boolean,kind:number,back:number,y:number,z:number,w:number,h:number,l:number){
   const stations=[
      [[0,0,1],[.146,.046,.996],[.274,.031,.958],[.353,.168,.898],[.405,.054,.916],
       [.506,.01,.561],[.639,0,.386],[.727,.061,.345],[.846,.228,.417],[.941,.406,.763],[1,.503,1.122]],
      [[0,0,1],[.185,.04,1],[.322,0,1],[.416,.147,1],[.491,.119,.974],[.599,.416,.981],
       [.702,.654,1],[.795,.708,.982],[.883,.635,.904],[.959,.498,.695],[1,.333,.473]],
      [[0,0,1],[.207,.011,1],[.316,.077,1],[.433,.263,1],[.517,.217,.978],[.64,.056,.778],
       [.734,.069,.655],[.815,.201,.621],[.907,.492,.772],[.961,.508,.75],[1,.633,.707]]
   ][kind]
   const list=fine?stations:[0,4,7,10].map(i=>stations[i])
   const s:Section[]=[[back,y+.013*h,y+h]]
   for(const [a,b,c] of list)s.push([z+(a-1)*l,y+b*h,y+c*h])
   board(g,s,0,w,false,Tex.ArmSide,Tex.ArmEdge,chalk,1,deep,!kind?Tex.HornEnd:Tex.ArmEdge)
   if(!fine)return
   for(const k of [-1,1]){
      ear(g,w*.502,y+h*.553,z-l*.74,h*.411,l*.128,k,mint,.013)
      bead(g,t=>[k*w*.502,y+h*(.448+.285*Math.cos(t*3.92+.463)),z+l*(-.941+t*.219)],
         [k,0,0],.012,7,mint,.624)
      const a=kind===1?5:4
      bead(g,t=>{
         const q=t*(10-a),i=Math.min(9,a+Math.floor(q)),u=q+a-i
         const [x,b,c]=stations[i],[j,f,v]=stations[i+1]
         return [k*w*.501,y+h*((b*.54+c*.46)*(1-u)+(f*.54+v*.46)*u),z+l*(x-1+u*(j-x))]
      },[k,0,0],.024,10,mint,.817,.441)
   }
   // Thin painted lip at the inner break in the bottom profile.
   if(!kind)g.box(0,y+h*.075,z-.595*l,w+.018,h*.09,.036,0xcc532c)
}

function unit(g:Surface,steps:number,fine:boolean){
   const t=.739/(steps+1),seat=.108,d=.422/steps
   const lengths=steps===3?[1.131,1.382,1.731,1.521,1.611]:
      steps===2?[1.349,1.777,1.529,1.664]:[1.875,1.654,1.749]
   const w=steps===3?.116:steps===2?.119:.174
   stool(g,0,-.012,.013,.44,seat+.024,d*2.265,fine)
   for(let i=0;i<=steps;i++){
      const y=seat+t*i,z=lengths[i],hook=i===steps
      const shoulder=hook?1:.787
      const l=Math.min(z-.034,steps===3?.851:steps===2?1.001:1.338)*shoulder
      horn(g,fine,+hook,-.156,y,z,w,t*.983,l)
      for(let j=0;j<=Math.min(i,steps-1);j++){
         const end=i===j,at=(j+1)/steps
         const width=end?.628:.925
         if(!fine&&!end&&j<steps-1)continue
         cheomcha(g,y+.165*t,at,width,.655*t,d,fine,end?.999:.773)
         if(end||i===steps&&j===steps-1){
            for(const s of [-1,1])stool(g,s*(end?.222:.348),y+.806*t,at,.167,.377*t,d*1.375,fine)
         }
      }
   }
   horn(g,fine,2,.081,.836,lengths[steps+1],w*1.231,.174,steps===3?.736:steps===2?.972:1.215)
}
export const orders=[1,2,3].map(n=>carving('dapo'+n,(g,fine)=>unit(g,n,fine),10))

// Independent lotus panel between two stools. A real scalloped edge and
// two raised volutes frame the sprig on the face of the timber.
function flower(g:Surface,fine:boolean,green=false){
   const outline=fine?[[0,1],[.068,.961],[.1,.891],[.115,.791],[.093,.721],[.165,.579],
      [.219,.531],[.314,.481],[.374,.424],[.405,.319],[.414,.197],[.451,.091],[.5,.034]]:
      [[0,1],[.31,.49],[.5,.034]]
   const s=outline.map(([x,h]):Section=>[x,-.013,h])
   board(g,[...s.slice(1).reverse().map(([x,a,b]):Section=>[-x,a,b]),...s],0,.183,true,green?Tex.GreenBud:Tex.Spandrel,Tex.CrossEnd,chalk,.995,green?deep:0x913320)
   if(fine)for(const k of [-1,1]){
      bead(g,t=>[k*(.366-.355*t+.031*Math.sin(6.2*t)),.042+.642*t,.0915],[0,0,1],.025,13,mint)
      bead(g,t=>{
         const a=t*5.98+.982,r=.09-.06*t
         return [k*(.211+Math.cos(a)*r),.156+Math.sin(a)*r,.0915]
      },[0,0,1],.018,12,0x80c5a1)
   }
}
export const spandrel=carving('연화 화반',flower,9)
export const libraryBud=carving('집옥재 화반',(g,fine)=>flower(g,fine,true),9)
