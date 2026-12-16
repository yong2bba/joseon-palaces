import {tau,type V3} from '../plan'
import {unit} from './surface'
import type {Brush} from './brush'
import {Tex} from './paint'

const white=0xffffff
// The y axis points towards the building, z faces down. The short square
// buyeon rests on the round end of a longer seokkarae on a separate axis.
export function doubleRafter(g:Brush){
 const a=.373
 const s:V3[]=[[-a,-.5,-a],[a,-.5,-a],[a,-.5,a],[-a,-.5,a]]
 const back=s.map(([x,,z]):V3=>[x,-.036,z-.104])
 g.quad(s[0],s[1],s[2],s[3],white,Tex.SquareEnd)
 for(let j=0;j<4;j++){
   const k=(j+1)%4
   g.quad(s[k],s[j],back[j],back[k],white,Tex.Rafter,.5,.416,1,.921,0,.237)
 }
 const n=12,r=.489,z=.812,front=-.304
 const centre=g.vertex([0,front,z],[0,-1,0],white,Tex.Lotus,.5,.5)
 for(let i=0;i<=n;i++){
   const a=tau*i/n,c=Math.cos(a),s=Math.sin(a)
   const point:V3=[r*c,front,z+r*s]
   const index=g.vertex(point,[0,-1,0],white,Tex.Lotus,.5+.498*c,.5+.498*s)
   const normal=unit([c,.333*s/(.5-front),s])
   g.vertex(point,normal,white,Tex.Rafter,i*2/n,0,1)
   g.vertex([point[0],.5,point[2]-.333],normal,white,Tex.Rafter,i*2/n,1,.764)
   if(i){
     g.face(centre,index-3,index)
     g.face(index-2,index-1,index+2,index+1)
   }
 }
}
