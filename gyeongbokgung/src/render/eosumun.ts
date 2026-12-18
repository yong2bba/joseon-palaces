import {rad,at,type Building,type V3} from '../plan'
import type {Brush} from './brush'
import {Tex,paint as p} from './palette'
import {roof,type Level} from './roofs'
import {orders} from './carvings/brackets'
import {brace,pearl} from './carvings/eosu'
import {royalTablet} from './tablet'
import {pinHinge,windowPull} from './carvings/fittings'

const {PI,sin,cos}=Math
const red=0x9d3329,jade=0x4e8466,turquoise=0x497363,ivory=0xffffff
const post=1.2325

// Turn a leaf into the thickness of the open passage. The four leaves
// of the central gate are folded in pairs. The two little doors follow
// the rounded trellis of the screen in Donggwoldo, without a tile cap.
function swung(g:Brush,x:number,narrow:boolean,lod:Level){
   const w=narrow?.486:.513,y=narrow?.113:.081,h=narrow?1.806:2.09
   const tone=narrow?red:jade
   g.pin(x,y+.5*h,0,w-.031,h-.066,.047,narrow?0x43866b:turquoise,Tex.Wood,.19,h*.53)
   const panel=(side:number,z:number)=>{
      const at=(u:number,r:number,d:number,b:number,c:number)=>
        g.pin(x+u,y+r,z,d,b,.045,c,Tex.Wood,d,b)
      for(const k of [-1,1])at(k*(w-.042)/2,h*.5,.051,h,tone)
      for(const r of [0,.186,.82,1])at(0,.033+(h-.066)*r,w,.066,tone)
      if(narrow){
         at(0,.95,w,.067,red)
         return
      }
      if(!lod)return
      for(let j=-2;j<=2;j++)at(.071*j,h*.5,.019,.641*h,0x356750)
      for(const k of [-1,1]){
         at(0,h*(.5+k*.158),w,.027,0x356750)
         at(0,h*(.5+k*.406),w-.126,.178,0x658e6d)
      }
      if(lod===2){
         for(const k of [-1,1])pinHinge(g,x-.221,y+h*(.5+.275*k),z+side*.016,.51,false)
         windowPull(g,x+.11,y+1.001,z+side*.021,.529,true)
      }
   }
   panel(1,.041);panel(-1,-.041)
}

export function archTrellis(g:Brush,b:Building,lod:Level){
   const w=b.width*.5,y=b.platform,h=1.831
   g.pin(0,y-.115,0,1.442,.23,1.926,p.slab,Tex.Granite)
   for(const k of [-1,1]){
      g.pin(w*k,y+.063,0,.206,.153,1.203,p.stone,Tex.Granite)
      g.pin(w*k,y+.145,0,.16,.076,1.21,red,Tex.Wood)
      g.pin(w*k,y+.5*h,0,.147,h,.173,red,Tex.Wood)
      const [u,v]=at(b,k*.471,-.26)
      g.set(u,0,v,b.orientation*rad+k*PI/2)
      swung(g,0,true,lod)
      g.origin(b)
   }
   const top=(a:number,z:number,r:number):V3=>[r*sin(a),y+h+.519*cos(a)*r/w,z]
   const n=lod===2?16:8
   for(let j=1;j<=n;j++){
      const a=PI*(j-1)/n-PI/2,c=a+PI/n
      for(const k of [-1,1]){
         g.beam(top(a,k*.204,w),top(c,k*.204,w),.138,.141,0x364533,'wood')
         if(lod)g.beam(top(a,k*.242,w-.072),top(c,k*.242,w-.072),.052,.051,red,'wood')
      }
      g.beam(top(a,0,w),top(c,0,w),.413,.163,0x495c34,'cube',Tex.Moss)
      if(lod)g.beam(top(a,-.246,w+.021),top(a,.246,w+.021),.032,.039,0xb29669,'wood')
   }
}

function canopy(g:Brush,b:Building,lod:Level){
   const w=3.565,d=1.1,seat=3.213,step=.36
   g.pin(0,3.936,0,4.308,.184,1.876,p.deep,Tex.Coffer,9,4)
   for(let face=0;face<4;face++){
      const side=face%2,half=(side?d:w)/2,offset=(side?w:d)/2
      g.set(b.center[0],0,b.center[1],b.orientation*rad+face*PI/2)
      g.pin(0,3.116,offset,half*2+.154,.223,.159,ivory,Tex.HeadBeam,half*1.032,.989)
      g.pin(0,3.856,offset+.36,half*2+.791,.147,.135,ivory,Tex.BeamMiddle,(half+step)*1.171,1)
      g.pin(0,3.59,offset-.039,half*2+.045,.758,.061,0xd6d1a6,Tex.BluePanel,half*2.266,2)
      g.pin(0,3.886,offset+.136,half*2+.612,.045,.436,p.green,Tex.Coffer,9,1)
      if(!lod)continue
      g.pin(0,2.931,offset+.032,half*2+.179,.196,.098,jade,Tex.Maze,half*2.4,.776)
      for(const k of [-1,1]){
         g.pin(0,2.925+k*.09,offset+.097,half*2+.184,.039,.046,red,Tex.Wood)
         const v=k*half
         g.beam([v,2.785,offset-.131],[v-k*.338,2.779,offset+.128],.068,.092,0xd09b55,'wood')
         g.beam([v-k*.332,2.773,offset+.128],[v-k*.556,2.825,offset+.122],.061,.044,0x4a805f,'wood')
      }
      const count=side?3:9,pitch=half*2/count
      for(let j=0;j<count;j++){
         const x=(j+.5-count*.5)*pitch
         g.pin(x-pitch/2,2.928,offset+.088,.036,.187,.049,red,Tex.Wood)
         if(lod===2){
            const angle=(k:number):V3=>[x+.101*sin(k*PI/2),2.928+.058*cos(k*PI/2),offset+.103]
            for(let i=0;i<4;i++)g.beam(angle(i),angle(i+1),.012,.014,j%2?0xe9bd7a:0x99782f)
            g.ball(x,2.928,offset+.101,.076,.059,.034,j%2?red:0x587697)
         }
      }
      // Eighteen small clusters. Project the four corners diagonally
      // from their shared stool without duplicating the side pieces.
      const module=lod===2?orders[2].near:orders[2].far
      const support=(x:number,a:number)=>{
         g.part(module,x,seat,offset,.492,.676,a?step*Math.SQRT2:step,ivory,Tex.White,1,1,a)
         if(a)g.beam([x,3.573,offset],[x+Math.sign(a)*.362,3.79,offset+.362],.094,.121,p.green)
      }
      if(side)support(0,0)
      else{
         for(let j=0;j<6;j++)support((j-2.5)*.493,0)
         for(const k of [-1,1])support(k*half,k*PI*.25)
      }
   }
   g.origin(b)
}

// One row of square posts carries a double eave. Four pierced boards
// stiffen the frame under the long projecting ends of the beams.
export function* eosumun(g:Brush,b:Building,lod:Level){
   g.pin(0,-.055,0,2.847,.146,1.9,p.slab,Tex.Granite)
   if(lod)for(let i=-4;i<=4;i++)for(let j=-4;j<4;j++)
      g.pin(i*.223,.017,(j+.5)*.223,.22,.019,.22,j%2?0x86817d:0x8b8680,Tex.Granite,.2,.2)
   for(const k of [-1,1]){
      const u=k*post
      g.pin(u,.149,0,.303,.263,1.879,p.stone,Tex.Granite,.202,.861)
      g.pin(u,.334,0,.265,.149,1.879,red,Tex.Wood)
      g.pin(u,1.731,0,.21,2.885,.21,red,Tex.Post)
      g.pin(u-k*.141,1.127,0,.074,2.181,.128,red,Tex.Wood)
      g.pin(u,3.077,0,.213,.232,1.341,ivory,Tex.HeadBeam)
      for(const s of [-1,1]){
         g.pin(u,1.678,s*.675,.074,2.506,.112,red,Tex.Wood)
         if(!lod)continue
         for(let j=0;j<10;j++)g.part(lod===2?brace.near:brace.far,u, .546+.245*j,s*.369,1.065,.927,1,ivory,Tex.White,1,1,PI/2)
         g.pin(u,.441,s*.836,.168,.151,.133,red,Tex.Wood)
      }
      const [x,z]=at(b,k*1.002,-.536)
      g.set(x,0,z,b.orientation*rad+k*PI/2)
      swung(g,-.255,false,lod)
      swung(g,.255,false,lod)
      g.origin(b)
   }
   g.pin(0,.058,0,2.176,.086,.17,red,Tex.Wood)
   g.pin(0,2.301,0,2.265,.195,.105,red,Tex.Wood)
   g.pin(0,2.766,0,2.265,.056,.122,red,Tex.Wood)
   g.pin(0,2.903,0,2.265,.037,.107,red,Tex.Wood)
   if(lod){
      g.part(lod===2?pearl.near:pearl.far,0,2.401,0,1,1,1,ivory)
      for(let j=-4;j<=4;j++){
         g.pin(j*.263,2.836,0,.218,.114,.049,0x609976,Tex.Maze)
         g.pin(j*.263+.124,2.836,0,.037,.143,.069,red,Tex.Wood)
      }
      for(let k=-20;k<=20;k++)g.pin(k*.054,3.028,0,.018,.222,.032,red)
   }
   yield
   canopy(g,b,lod)
   royalTablet(g,b,0,3.435,1.286,lod)
   roof(g,b,{w:3.565,d:1.1,e:1.02,y:4.039,top:4.743,inset:.882,spring:.568},lod)
}
