import type {Building,V3} from '../../plan'
import type {Brush} from '../brush'
import {paint,Tex,tint} from '../palette'
import {carving} from './chisel'
import {banquetWing} from './wings'
import {boss,doorRing} from './hardware'
const {PI,sqrt}=Math

// Width and height are specified at the hinge. Two open leaves fold
// toward the enclosing yard. The rectangular door is studded, the
// higher arched ones have five rows of black straps and short dogs.
const leaves=[false,true].map(arched=>carving(arched?'일각문 아치 판문':'일각문 네모 판문',(g,fine)=>{
   const n=fine?16:4
   const top=(x:number)=>arched?.774+.226*sqrt(1-(1-x)**2):1
   for(let i=0;i<n;i++){
      const l=i/n+(i%4===0?.002:0),r=(i+1)/n
      const c=tint(0x9f402f,.94+.117*((i*3>>2)%3)*.5)
      for(const s of [-1,1]){
         const z=s*.022
         g.quad([l,0,z],[r,0,z],[r,top(r),z],[l,top(l),z],c,Tex.Wood,r-l,1.98,.847,1,l)
      }
      g.quad([l,top(l),.022],[r,top(r),.022],[r,top(r),-.022],[l,top(l),-.022],paint.rust,Tex.Wood)
   }
   g.box(.987,.499,0,.026,.998,.045,paint.red2)
   for(const k of arched?[.064,.285,.522,.746,.952]:[.102,.5,.91]){
      const end=k>.78&&arched?.602:0
      g.box(.5+end*.5,k,-.037,1-end,.044,.041,paint.red2,Tex.Wood)
      if(arched){
         g.box(.5+end*.5,k,.025,1-end,.023,.011,0x39342e,Tex.Iron)
         for(const u of [.053+end,.953])g.box(u,k,.028,.079,.079,.011,0x453b30,Tex.Iron)
      }
      if(fine)for(let j=0;j<5;j++){
         const x=.079+j*.21
         if(x>=end)boss(g,x,k,.03,.017,.016,7)
      }
   }
},7))

export function openedPair(g:Brush,w:number,y:number,h:number,round:boolean,fine:boolean){
   const q=leaves[Number(round)],r=w*.5
   for(const s of [-1,1]){
      const x=s*(r-.034)
      g.part(fine?q.near:q.far,x,y+.013,0,r-.014,h-.028,s,0xffffff,Tex.White,1,1,-PI/2)
      doorRing(g,x-.033*s,y+.501*h,r-.129,.356,-s*PI/2,fine)
   }
}

export function wicket(g:Brush,b:Building,lod:number){
   const w=b.width,d=b.depth,r=b.platform,h=b.columnHeight,post=b.survey!.postWidth!,clear=w-post-.216
   const lake=b.area==='경회루',square=lake&&b.id==='자시문'
   const crown=r+h,arched=!lake&&b.id!=='원지문'
   const [a,l]=b.survey!.roofSize!,plinth=paint.stone,red=paint.red
   const frame=(u:number,y:number,z:number,w:number,h:number,d:number,c:number,tex=Tex.Wood)=>{
      g.pin(u,y,z,w,h,d,c,tex,Math.max(.176,w),Math.max(.172,h))
   }
   g.pin(0,r/2,0,w+.27,r,d-.153,plinth,Tex.Granite,w*.62,.213)
   if(r>.26)g.pin(0,.107,0,w+.293,.214,d+.284,plinth,Tex.Granite,w*.52,.182)
   for(const s of [-1,1]){
      const x=w*s/2,edge=s*(clear+.108)/2
      if(square)for(const t of [-1,1]){
         frame(x,crown*.5,t*(d-post)*.5,post,crown,post,red)
         frame(x,.133,t*(d-post)*.5,.347,.266,.347,plinth,Tex.Granite)
      }
      else frame(x,crown*.5,0,post,crown,post,red)
      frame(x,.135,0,.297,.27,d,plinth,Tex.Granite)
      frame(edge,r+h*.5,0,.108,h,.154,paint.red2)
      if(lake){
         frame(x,crown+.054,0,post+.015,.175,d+.228,paint.deep)
         frame(x,crown+.235,0,post,.193,d+.29,0xffffff,Tex.Beam)
         frame(x,crown+.366,0,post,.119,d+.341,paint.green)
         for(const t of [-1,1]){
            if(square)frame(x,(crown+.274)*.5,t*.518,.203,crown-.275,d*.5-.086,paint.red2)
            else if(lod)frame(x,(crown+.271)*.5,t*.349,.114,crown-.274,.493,red)
            if(lod)g.part(lod===2?banquetWing.near:banquetWing.far,x,crown+.233,t*(d*.5-.187),.586,.632,.655,0xfff2ce,Tex.White,1,1,t===1?0:PI)
            if(lod)frame(x,crown-.153,t*(d/2-.153),.359,.117,.461,red)
         }
      }else if(lod)for(const t of [-1,1]){
         frame(x,(crown+.27)*.5,t*(d*.5-.225),.093,crown-.271,.132,paint.red2)
         frame(x,(crown+r)*.5,t*.22,.072,h,.336,0xd5c9b1,Tex.Plaster)
         frame(x,crown+.034,t*(d*.5-.14),.211,.113,.456,paint.green)
      }
   }
   if(lod)openedPair(g,clear,r,h,arched,lod===2)
   if(arched){
      const n=lod===2?18:6
      const edge=(j:number,z:number):V3=>{
         const t=j*2/n-1
         return [clear*.5*t,crown-h*.226*(1-sqrt(1-t*t)),z]
      }
      for(let i=0;i<n;i++){
         for(const side of [-1,1]){
            const z=.081*side,x=edge(i,z),y=edge(i+1,z)
            g.quad(x,y,[y[0],crown+.054,z],[x[0],crown+.054,z],0xc28054,Tex.Wood,.073,.45)
         }
         g.quad(edge(i,-.081),edge(i+1,-.081),edge(i+1,.081),edge(i,.081),paint.red2,Tex.Wood)
         g.beam(edge(i,.091),edge(i+1,.091),.037,.04,0x8d4432)
      }
   }
   frame(0,crown+.059,0,w+.284,.117,.318,red)
   frame(0,crown+.187,0,w+.173,.172,d*.78,paint.verdigris)
   if(lake){
      frame(0,crown+.43,0,w+.207,.32,d-.069,0x859465)
      frame(0,crown+.725,0,w+.277,.3,d+.025,0xffffff,Tex.Eave)
      for(const t of [-1,1]){
         frame(0,crown-.031,t*(d/2-.087),w+.221,.198,.241,red)
         frame(0,crown+.184,t*(d/2-.085),w+.349,.15,.26,0x909757)
         frame(0,crown+.399,t*(d/2-.065),w+.273,.062,.137,0xb9a970)
      }
   }
   const y=b.height-.754
   for(const s of [-1,1]){
      frame(0,y-.216,s*.386,w+.298,.114,.22,paint.green)
      frame(0,y-.097,s*.536,w+.428,.135,.19,paint.red2)
      if(lod){
         const n=Math.round(a/.248)
         for(let j=1;j<n;j++){
            const u=a*(j/n-.5)
            g.beam([u,y+.089,0],[u,y-.174,s*(l/2-.039)],.096,.096,0xb6905f,'wood')
            frame(u,y-.174,s*(l/2-.04),.092,.083,.065,0xc2b18f,Tex.Rafter)
         }
      }
   }
}
