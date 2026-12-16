import type {V3} from '../../plan'
import {clamp,mix} from '../../measure'
import type {Surface} from '../surface'
import {type Carving} from '../brush'
import {Stone,stampStone} from '../sculpt'

// The two resolutions use the same profile and pose. Select by world
// distance only. Never keep a copy of an intermediate field per animal.
export const templates:Carving[]=[]
export function carving(name:string,shape:(g:Surface,fine:boolean)=>void,range=16){
   const make=(fine:boolean):Carving=>({name:name+(fine?'':' 원경'),make:g=>shape(g,fine)})
   const far=make(false),near={...make(true),coarse:far,range}
   templates.push(near,far)
   return {near,far}
}

export type Stroke=[number,number,number,number]
export type Trace=(t:number)=>V3|undefined
export function sweep(s:Stone,blend:number,...points:Stroke[]){
  for(let i=1;i<points.length;i++){
     const [x,y,z,r]=points[i-1],[u,v,w,t]=points[i]
     s.stroke([x,y,z],[u,v,w],r,t,blend)
  }
}

// Interpolate the station heights down the spine. Monotone cubic slopes
// stop the round haunch and the tip of a snout from overshooting.
export function profile(points:number[][]){
   const m=points.map(([z,...q],i)=>q.map((v,k)=>{
      if(!i||i===points.length-1)return 0
      const a=points[i-1],b=points[i+1]
      const l=(v-a[k+1])/(z-a[0]),r=(b[k+1]-v)/(b[0]-z)
      return l*r<=0?0:2*l*r/(l+r)
   }))
   return (z:number)=>{
      let i=0
      while(i<points.length-2&&points[i+1][0]<z)i++
      const a=points[i],b=points[i+1],d=b[0]-a[0],t=clamp((z-a[0])/d)
      return m[i].map((k,j)=>mix(a[j+1],b[j+1],t*t*(3-2*t))+d*t*(1-t)*(k*(1-t)-m[i+1][j]*t))
   }
}

// A strip follows the actual chiseled surface. The fillet turns into
// the stone on both sides. Tint the root where the drill leaves a groove.
export function ridge(g:Surface,s:Stone,trace:Trace,r:number,count=12,depth=.68,taper=.25,tint=0xffffff){
   const line=s.relief(count,trace,r,depth,taper)
   for(let i=0;i<line.colors.length;i++){
      const edge=Math.abs(i%5-2)
      line.colors[i]=edge===2?.49:edge===1?.846:1
   }
   stampStone(g,line,1,tint)
}
export function curl(t:number,start=0,turn=1.34){
   const a=start+turn*6.283185307*t,r=1-.93*t
   return [r*Math.cos(a),r*Math.sin(a)]
}

// Place a chisel in the frame of a turned skull, foot or flank. A positive
// lean dips the snout. The head can turn independently of the shoulders.
export function frame(s:Stone,origin:V3=[0,0,0],yaw=0,lean=0,scale=1){
   const c=Math.cos(yaw),a=Math.sin(yaw),b=Math.cos(lean),d=Math.sin(lean)
   const dir=(x:number,y:number,z:number):V3=>[x*c+(y*d+z*b)*a,y*b-z*d,(y*d+z*b)*c-x*a]
   const pt=(x:number,y:number,z:number):V3=>{
      const v=dir(x,y,z)
      return [origin[0]+v[0]*scale,origin[1]+v[1]*scale,origin[2]+v[2]*scale]
   }
   const inverse=([x,y,z]:V3):V3=>{
      x-=origin[0];y-=origin[1];z-=origin[2]
      const q=x*a+z*c
      return [(x*c-z*a)/scale,(y*b+q*d)/scale,(q*b-y*d)/scale]
   }
   function oval(x:number,y:number,z:number,w:number,h:number,l:number,blend:number,turn=0,dip=0){
      s.volume(pt(x,y,z),[w*scale,h*scale,l*scale],blend*scale,yaw+turn,lean+dip)
   }
   function pen(blend:number,...knots:Stroke[]){
      sweep(s,blend*scale,...knots.map(([x,y,z,r]):Stroke=>[...pt(x,y,z),r*scale]))
   }
   const front=(x:number,y:number,from=.59,reach=.56)=>s.surface(pt(x,y,from),dir(0,0,1),reach*scale)
   const side=(sign:number,y:number,z:number,from=.696,reach=.555)=>s.surface(pt(sign*from,y,z),dir(sign,0,0),reach*scale)
   const top=(x:number,z:number,from=1.54,reach=1.31)=>s.surface(pt(x,from,z),dir(0,1,0),reach*scale)
   return {pt,inverse,oval,pen,front,side,top}
}
export type Local=ReturnType<typeof frame>
export type Veins=(g:Surface)=>void

// Relief, including fine incisions, is made before normalising the model.
// Real widths, depths and heights belong to each documented site.
export function finishBlock(g:Surface,s:Stone,fine:boolean,veins?:Veins,ink?:(p:V3,n:V3)=>number){
   s.plane(0)
   stampStone(g,s.mesh(ink),1,0xffffff)
   if(fine)veins?.(g)
   g.unitBlock()
}
