import {mix} from '../plan'
import {gateRailing,type Ramp,type rails} from '../sections'
import type {Brush} from './brush'
import {Tex,paint as p} from './paint'
import {stairBeast} from './carvings/stair-beast'

const rock=0xdbd1be
export function gateRail(g:Brush,r:typeof rails[number],lod:1|2){
 const {foot,postHeight:h,posts,socket}=gateRailing
 const n=posts-1,d=r.w/n
 g.set(r.x,r.y,r.z,-Math.PI/2)
 const dx=socket[0]*1.067,dy=socket[1]*1.064
 const top=h*.581
 // One octagonal bar in each bay passes through the sockets of two
 // successive stones. There is a shorter support midway along the bar.
 g.pin(0,.058,0,r.w+foot,.125,foot,rock,Tex.Granite,r.w/1.974)
 for(let i=0;i<=n;i++){
   const x=(i/n-.5)*r.w
   if(lod===2)g.part('stonePost',x,0,0,foot,h,foot,rock)
   else{
      g.pin(x,.474*h,0,.408,.879*h,.394,rock,Tex.Granite)
      g.ball(x,h*.923,0,.274,h*.155,.279,rock)
   }
   if(i===n)continue
   g.beam([x,top,0],[x+d,top,0],dx,dy,rock,lod===2?'oct':'cube',Tex.Granite)
   if(lod===2){
      g.part('woldaeSupport',x+d*.5,.087,0,.623,top-.131,.635,rock)
      g.pin(x+d*.5,.083,.003,d-.04,.117,foot+.015,p.slab,Tex.Granite)
   }else g.pin(x+d*.5,top*.5,0,.284,top,.283,p.stone,Tex.Granite)
 }
}
export function drive(g:Brush,s:Ramp,lod:0|1|2){
 const l=s.length,b=s.bottom,y=s.top,u=s.w/2
 g.set(s.x,0,s.z)
 g.quad([-u,b+.009,l],[u,b+.009,l],[u,y,0],[-u,y,0],0xddc7a6,Tex.Earth,1.75,1.505)
 for(const sign of [-1,1]){
    const x=sign*(u-.233),side=sign*u
    g.tri([side,b+.009,l],[side,y,0],[side,b,0],p.slab,Tex.Blocks,1.77,.46)
    g.pin(x,b+.034,l*.5,.754,.083,l+.512,p.stone,Tex.Granite,1,3.7)
    // A drop at the top of the cheek and the narrower projecting cap.
    const height=(z:number)=>mix(y+.297,b+.517,z/l),end=l-.667
    const animal=gateRailing.animal
    g.beam([x,b+.223,end],[x,y+.055,0],.537,.432,0xbcac95,'cube',Tex.Granite)
    g.beam([x,height(0),0],[x,height(end),end],.574,.137,p.stone,'cube',Tex.Granite)
    g.pin(x,b+.284,l-.657*animal,.542,.417,.7*animal,0xc2b098,Tex.Granite,1,2)
    g.pin(x,y+.147,.207,.61,.477,.694,p.slab,Tex.Granite)
    g.beam([x-.308,y+.063,.453],[x+.308,y+.063,.453],.36,.36,p.slab,'wood',Tex.Granite)
    if(lod===2){
       for(let j=0;j<4;j++)g.beam([x-.262,y+.216-j*.021,.434+j*.041],[x+.262,y+.216-j*.021,.434+j*.041],.049,.052,p.stone,'wood',Tex.Granite)
       g.beam([x-.287,y+.388,.026],[x+.287,y+.388,.026],.224,.168,rock,'wood',Tex.Granite)
    }
    g.pin(x,b+.071,l-.469,.646,.073,1.097,p.stone,Tex.Granite)
    stairBeast(g,'ramp',x,b+.098,l-.392,lod===2)
 }
}
