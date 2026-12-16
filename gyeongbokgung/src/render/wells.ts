import {hash,random,tau,type V3} from '../plan'
import type {Well} from '../sections'
import type {Brush} from './brush'
import {Tex,tint} from './paint'
import {kitchenWell} from './kitchen'

const {sin,cos,PI}=Math
const stone=0xc8bcaa,flint=0x918672,wet=0x766952
const at=(a:number,r:number,h:number):V3=>[sin(a)*r,h,cos(a)*r]
// A mason's four overlapping lintels. The second course is turned by 90°.
function square(g:Brush,r:number,R:number,b:number,h:number,side:number,col:number,n=1){
  const t=R-r,y=(h+b)*.5
  for(const s of [-1,1]){
    for(let i=0;i<n;i++){
      const d=side?2*r:2*R,a=side?2*R:2*r
      const k=(i+.5)/n-.5
      const c=tint(col,1+(i%2?.034:-.028))
      g.box(k*d,y,s*(r+t*.5),d/n-.005,h-b,t,c,Tex.Granite,d/n,h-b,.69,1,1)
      g.box(s*(r+t*.5),y,k*a,t,h-b,a/n-.005,c,Tex.Granite,t,h-b,.69,1,1)
    }
  }
}
// Ring of separate paving voussoirs. Leave the narrow drainage groove
// visible on top but close the bottom so the terrain doesn't shine through.
function course(g:Brush,seed:()=>number,r:number,R:number,lo:number,hi:number,n:number,offset:number,col:number,dressed=false){
  for(let j=0;j<n;j++){
    const a=(j+.007)*tau/n+offset,b=(j+.993)*tau/n+offset
    const top=dressed?hi:hi-seed()*.006
    const paint=tint(col,.927+seed()*.134)
    const profile=[[R,lo],[R,top-.014],[R-.012,top],[r+.012,top],[r,top-.01],[r,lo]]
    for(let i=1;i<profile.length;i++){
       const [u,h]=profile[i-1],[v,y]=profile[i]
       const cut=i===2||i===4
       g.quad(at(a,u,h),at(b,u,h),at(b,v,y),at(a,v,y),cut?tint(paint,1.09):paint,Tex.Granite,.65,.51,i===1?.69:1,i===5?.52:1)
    }
    g.quad(at(a,r,lo),at(a,R,lo),at(a,R,top-.01),at(a,r,top-.01),flint)
    g.quad(at(b,R,lo),at(b,r,lo),at(b,r,top-.01),at(b,R,top-.01),flint)
  }
}
function drain(g:Brush,z:number,width:number){
  for(const s of [-1,1])g.pin(s*(width*.5-.049),.064,z,.119,.129,.861,stone,Tex.Granite,.23,1)
  g.pin(0,.063,z+.416,width,.126,.127,stone,Tex.Granite)
  g.floor(0,.024,z,width-.113,.754,0x73634d,Tex.Paving)
}
// Wooden draw bucket, two hoops and the end of a coiled straw rope.
function bucket(g:Brush,h:number){
  const x=.851,z=.248
  g.lathe(x,h,z,[[.145,0],[.173,.321],[.157,.326],[.124,.038],[0,.038]],14,0xba8862,Tex.Wood)
  for(let k=0;k<14;k++){
    const a=k*tau/14
    g.beam([x+sin(a)*.146,h,z+cos(a)*.146],[x+sin(a)*.174,h+.32,z+cos(a)*.174],.006,.006,0x654625)
  }
  for(const y of [.047,.267]){
    const r=.156+.091*y
    g.lathe(x,h,z,[[r-.012,y-.006],[r,y],[r+.002,y+.024],[r-.016,y+.032]],14,0x594832)
  }
  for(const s of [-1,1])g.pin(x+s*.153,h+.331,z,.037,.197,.055,0x986742,Tex.Wood)
  g.pin(x,h+.403,z,.365,.04,.043,0xc98852,Tex.Wood)
  for(let k=0;k<4;k++)g.lathe(.692,h,-.206,[[.171,.005+k*.013],[.189,.02+k*.013],[.17,.037+k*.013],[.144,.029+k*.013]],15,0xcba86c,Tex.Straw)
  g.beam([x,h+.418,z],[x+.095,h+.311,z-.176],.024,.024,0xcba86c,'rafter',Tex.Straw)
  g.beam([x+.095,h+.311,z-.176],[.874,h+.05,-.212],.024,.024,0xcba86c,'rafter',Tex.Straw)
}
export function well(g:Brush,q:Well,detail:boolean){
   const {x,z,r,rim:R,y}=q
   const {style,h}=q,d=q.width*.5,seed=random(hash(q.name))
   g.set(x,0,z)
   if(!detail){
     if(q.square){
       g.box(0,h*.48,0,d*1.905,h,d*1.905,stone,Tex.Blocks,1.6,.27)
       g.box(0,y*.5,0,R*2,y,R*2,stone,Tex.Granite)
       g.floor(0,y+.002,0,r*2,r*2,0x2b302a)
     }else{
       g.lathe(0,0,0,[[d,0],[d,h],[R,h],[R,y],[r,y],[r,.036]],style==='octagon'?8:12,stone,Tex.Granite)
     }
     return
   }
   if(style==='kitchen'){kitchenWell(g,r,y,q.width);return}
   const full=style==='square'||style==='round',king=style==='octagon'
   if(q.square){
     g.floor(0,.009,0,2*d,2*d,wet,Tex.Earth)
     if(full){
       square(g,d-.173,d,0,h-.06,1,stone,4)
       square(g,d-.315,d-.173,0,.053,0,flint,4)
       square(g,d-.7,d-.315,0,h-.038,1,stone,5)
       square(g,R-.06,d-.7,.04,h,0,0xd8c9b9,3)
       drain(g,d+.375,.712)
     }else square(g,R-.076,d,0,h,0,stone,3)
     square(g,r+.027,R-.053,.006,(y+h)*.5,1,0xafa291)
     square(g,r,R,(y+h)*.5-.001,y-.024,0,stone)
     square(g,r+.007,R-.011,y-.024,y,0,0xd8d1c0)
     g.floor(0,.046,0,r*2+.09,r*2+.09,0x173633,Tex.Glaze)
   }else{
     const n=king?8:24,offset=king?PI/8:0
     g.lathe(0,0,0,[[d*.93,.002],[d*.93,.029],[0,.029]],n,wet,Tex.Granite)
     if(king){
        course(g,seed,d-.291,d,0,h,8,offset,0xd2cbb9,true)
        course(g,seed,.785,d-.224,0,h-.018,16,offset,0xd4cec1,true)
        course(g,seed,R-.068,R+.133,h-.02,.35,8,offset,stone,true)
        for(let i=0;i<8;i++){
           const a=offset+tau*i/8,[u,,v]=at(a,d-.176,h)
           g.pin(u,h-.01,v,.297,.068,.337,0xd4cebd,Tex.Granite,.53,.58,a)
           g.lathe(u,h+.026,v,[[.064,0],[.053,.002],[0,.002]],12,0x52473e,Tex.Earth)
        }
     }else if(full){
        course(g,seed,d-.252,d,.003,h,10,.228,stone)
        course(g,seed,d-.493,d-.249,.014,.051,16,.112,wet)
        course(g,seed,R-.066,d-.504,.011,h+.021,16,.293,stone)
        drain(g,d+.318,.642)
     }else course(g,seed,R-.117,d,.009,h,10,.093,stone)
     const divisions=full?24:king?16:12
     const mid=king?.663:h+(y-h)*.43
     g.lathe(0,0,0,[[R-.077,.015],[R-.077,y-.038],[r+.027,y-.038],[r+.027,.021]],divisions,0x665b49,Tex.Granite)
     course(g,seed,r,R-.025,.014,mid,divisions,.117,tint(stone,.856))
     course(g,seed,r,R,mid-.005,y-.071,divisions,.213,stone)
     course(g,seed,r-.011,R+.019,y-.079,y,divisions,.213,0xd7ceba,true)
     g.lathe(0,0,0,[[r+.019,.072],[0,.072]],divisions,0x163a35,Tex.Glaze)
   }
   if(q.bucket)bucket(g,h)
}
