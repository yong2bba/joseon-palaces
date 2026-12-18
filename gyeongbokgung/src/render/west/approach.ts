import type {Ground,Terrace} from '../../plan'
import type {Ramp} from '../../sections'
import type {Brush} from '../brush'
import {paint as p,Tex,tint} from '../palette'
import {treads} from '../treads'
import {gateGuardian} from '../carvings/west-stone'
import {carvedRise} from '../carvings/dapdo'

const {sin,round,max}=Math
const slab=0xd9cfbc
// These are independent granite retaining courses. The outer pair
// turns back towards the high foundations of the vanished offices.
function landing(g:Brush,q:Terrace,near:boolean,ground:number){
 const [a,t,b,f,low,y,n]=q,w=b-a,d=f-t,x=(a+b)*.5,z=(f+t)*.5,h=y-low
 const side=w*.5,step=h/n
 // The buried block also closes each exposed end where the ground
 // recedes down the bank. Leave the top joints open over a dark bed.
 g.box(x,(y+ground)*.5-.25,z,w-.057,y-ground+.431,d-.053,p.shadeStone,Tex.Blocks,w*.31,(y-ground)*.471)
 g.floor(x,y+.004,z,w-.083,d-.088,0xc7bba5,Tex.Paving,w*.472,d*.826)
 for(let i=0;i<n;i++){
    const height=low+(i+.5)*step,cap=i===n-1
    const m=near?max(2,round(w/(cap?2.168:1.858))):1
    const joint=(a:number,b:number,j:number,k:number)=>
       j===0?a:j===k?b:a+(b-a)*(j+(i%2?.204:-.229)+.097*sin(5.49*i+j*2.941+z*.56))/k
    const thick=cap?.492:.21
    for(let j=0;j<m;j++){
       const l=joint(a,b,j,m),r=joint(a,b,j+1,m)
       const col=tint(cap?p.granite:slab,.98+.037*sin(4.61*i+1.321*j+x))
       g.pin((l+r)/2,height,f-thick*.5,r-l-.009,step-.008,thick,col,Tex.Granite,(r-l)*.472,step*.648)
    }
    for(const k of [-1,1]){
       const m=near?max(2,round(d/1.7)):1
       for(let j=0;j<m;j++){
          const l=joint(t,f-thick,j,m),r=joint(t,f-thick,j+1,m)
          g.pin(x+k*(side-thick*.5),height,(l+r)/2,thick,step-.009,r-l-.009,
            tint(cap?p.granite:slab,1+.029*sin(k+7.351*i+4.571*j)),Tex.Granite,(r-l)*.473,step*.685)
       }
    }
 }
}

export function approach(g:Brush,s:Ramp&Pick<Ground,'terraces'>,fine:boolean){
 for(const q of s.terraces!)landing(g,q,fine,s.bottom)
 const {panel,edge,posts,top,h,n,w}=treads(g,s,fine?2:1)
 if(panel)carvedRise(g,0,0,top-panel[3]*h,edge(panel[3]+1)+.008,panel[1]-.009,h-.008,fine)
 // Neither pair of animals extends along the whole flight. Their
 // paws rest one step below the foot of the upper relief.
 for(const q of posts){
    const seat=top-4*h
    g.part(fine?gateGuardian.near:gateGuardian.far,q.x,seat-.009,q.from+q.l*.5,
       q.w*1.134,4*h+.049,q.l,slab)
 }
 if(!fine)return
 // Joint lines are staggered independently along each riser and going.
 for(let i=1;i<n;i++){
    const y=top-i*h,z=edge(i+1),depth=z-edge(i),m=5+i%2
    const gap=panel&&i<=panel[3]?panel[1]*.5:0
    for(const k of gap?[1,-1]:[0]){
       const count=k?3:m,l=k===1?gap:-w/2,r=k===-1?-gap:w/2
       const at=(j:number)=>j===0?l:j===count?r:l+(r-l)*(j+.233*sin(3.165*i+j*5.137+k))/count
       for(let j=0;j<count;j++){
          const a=at(j),b=at(j+1),w=b-a,x=(a+b)/2
          const col=tint(slab,.983+.049*sin(i*2.916+j*3.263+k))
          g.pin(x,y-.025,z-depth/2,w-.012,.06,depth-.011,col,Tex.Granite,w*.48,.157)
          g.pin(x,y-h/2,z+.005,w-.011,h-.014,.027,col,Tex.Granite,w*.48,.172)
       }
    }
 }
}
