import {verseField,plaqueSupport} from './carvings/tablet-cut'
import {fragrantWing,midWing,balconyBrace} from './carvings/wings'
import {greenPot} from './carvings/finial-pot'
import {at,rad,tau,type Building,type V3} from '../plan'
import {stepsById,terraceBase} from '../sections'
import {Brush} from './brush'
import {Tex,paint as p} from './paint'
import {stair,wh} from './masonry'
import {pavilionLeaf} from './carvings/pavilion-screen'
import {pavilionRail,stairSprig} from './carvings/pavilion-rail'
import {column,sign} from './timber'
import {radialRoof,type Level} from './roofs'

// Survey 061/090. Six full-height posts, with the lighter gallery carried out
// from them on short beams. Radii are measured to the corners of the hexagons.
export function hyangwon(g:Brush,b:Building,lod:Level){
 const s=b.survey!,corner=s.shaftRadius!,angle=b.orientation*rad
 const seat=b.platform,lower=s.lowerFloor!,upper=s.upperBase!,top=s.upperCrown!
 const edge=3.711,porch=3.89,stone=s.plinthRadius!,ring=s.finialBase!
 const dh=tau/6,apothem=Math.cos(dh/2)
 const xyz=(i:number,r:number,y:number):V3=>[Math.cos(dh*i)*r,y,Math.sin(dh*i)*r]
 const hex=(r:number,y0:number,y1:number,col:number,tex:Tex,under=false)=>{
   for(let i=0;i<6;i++){
     const a=xyz(i,r,y0),c=xyz(i+1,r,y0),t=xyz(i,r,y1),u=xyz(i+1,r,y1)
     g.quad(c,a,t,u,col,tex,r*.515,1,.86,1)
     if(i===3&&r===edge)continue // leave the landing open above the northwest stair
     g.tri([0,y1,0],u,t,col,tex===Tex.Blocks?Tex.Paving:Tex.Wood,2,1.9)
     if(under)g.tri([0,y0,0],a,c,p.red2,Tex.Wood,2,1.9)
   }
 }
 hex(stone-.077,terraceBase(b),seat-.127,p.stone,Tex.Blocks)
 hex(stone,seat-.127,seat,p.slab,Tex.Granite)
 hex(corner,seat,lower-.071,0xc89f75,Tex.BrickRed)
 hex(porch,lower-.218,lower,p.red2,Tex.Wood,true)
 hex(edge,upper-.198,upper,p.red,Tex.Wood,true)
 hex(corner,top,s.purlin!,wh,Tex.Eave)
 if(lod)for(const q of stepsById.get(b.id)!)stair(g,q,lod)
 for(let i=0;i<6;i++){
   g.origin(b)
   const [x,,z]=xyz(i,corner,seat)
   column(g,x,z,seat,top-seat+.144,.247,false,lod,false,true)
   if(lod){
     const [u,,v]=xyz(i,porch-.126,seat)
     g.part('oct',u,(lower+seat-.173)*.5,v,.187,lower-seat-.173,.187,p.stone,Tex.Granite)
     g.part(lod===2?balconyBrace.near:balconyBrace.far,x,upper-.221,z,1,1,1,wh,Tex.White,1,1,Math.PI/2-dh*i)
     g.beam([x*.882,upper-.212,z*.882],[u*.976,upper-.212,v*.976],.207,.229,p.rust)
     // C01–C05 are fixed to the upper posts. The west corner was left bare.
     const index=s.verses!.findIndex(q=>q[0]===i)
     if(index!==-1){
       const [,,width,h]=s.verses![index]
       const turn=Math.PI/2-dh*i
       const [a,c]=at(b,x,z)
       const y=top-h-.228
       g.set(a,0,c,turn+angle)
       g.pin(0,y+h*.5,.131,width,h,.032,0xd3b797,Tex.Wood)
       g.part(lod===2?verseField.near:verseField.far,0,y+h*.5,.149,width,h,1,wh,Tex.Verse,index*.2+.003,0)
       for(const d of [-1,1])for(const s of [-1,1]){
          g.part('oct',width*.377*d,y+h*(s<0?.04:.96),.15,.007,.007,.009,0x9e693b)
       }
     }
   }
   const dir=Math.PI/2-dh*(i+.5)
   const [a,c]=at(b,corner*apothem*Math.sin(dir),corner*apothem*Math.cos(dir))
   g.set(a,0,c,dir+angle)
   const portal=i===1||i===4,w=corner
   // Window codes WW1 and WW4, full-length doors WD2/WD3. The
   // opening leaves descend one field below the neighbouring shutters.
   for(const [y,h] of [[lower,upper-.24],[upper,top]]){
      const door=y===lower?portal:i===1
      const gap=.154,bay=(w-2*gap)*.25,lo=y+.047,head=h-.128
      g.quad([-w/2,y,-.062],[w/2,y,-.062],[w/2,h,-.062],[-w/2,h,-.062],p.red2,Tex.Wood,w)
      g.box(0,h-.044,0,w+.172,.224,.297,wh,Tex.Beam,1.644)
      for(let j=0;j<4;j++){
         pavilionLeaf(g,j,-w*.5+gap+bay*j,bay,lo,head,door&&j>0&&j<3,lod)
      }
      if(lod)g.pin(0,y+.041,0,w,.103,.101,p.red2,Tex.Wood)
   }
   if(i===3)landing(g,corner,edge,lower,upper,s.stairGoing!,lod)
   pavilionRail(g,upper,edge,(edge-corner)*apothem,portal,true,lod)
   pavilionRail(g,lower,porch,(porch-corner)*apothem,portal,false,lod)
   if(lod&&!portal){
      // The corner stools and the five intermediate supports are
      // octagonal. One additional support lies next to the stair.
      for(const x of i===3?[-.67,.646]:[0]){
         g.part('oct',x,(lower+seat-.173)*.5,(porch-corner)*apothem-.078,.19,lower-seat-.173,.19,p.stone,Tex.Granite)
      }
   }
   if(lod){
      g.part(lod===2?fragrantWing.near:fragrantWing.far,-w*.5,top+.215,.153,.744,.743,1.223,wh,Tex.White,1,1,-dh/2)
      const spans=s.ganpo![0][0]+1
      for(let j=1;j<spans;j++){
        g.part(lod===2?midWing.near:midWing.far,w*(j/spans-.5),top+.365,.073,1,1,1,wh)
      }
      g.box(0,top+.407,0,w+.402,.315,.447,wh,Tex.Eave,2)
      g.box(0,top+.161,.114,w+.303,.202,.205,wh,Tex.Meoricho,4,1)
      g.pin(0,top+.278,.226,w+.353,.061,.103,p.red2)
      if(i===1){
        sign(g,b,top+.262,.587,.815,lod)
        // The plaque rests between a mirrored pair of painted brackets.
        for(const s of [-1,1]){
           g.part(lod===2?plaqueSupport.near:plaqueSupport.far,.458*s,top,0,s,1,1,wh)
        }
        g.pin(0,top+.089,.562,.848,.056,.111,p.red)
        g.pin(0,top+.091,.619,.821,.031,.014,0xf2dca6)
      }
   }
 }
 g.origin(b)
 radialRoof(g,b,s.eave!,ring-.254,s.roofRadius!,6,lod)
 g.part(lod===2?greenPot.near:greenPot.far,0,b.height-2.437,0,1,1,1,wh)
}

// The 2012 stair detail (040) fits beneath a cut-out in the second floor
// (013). It is seen from outside, within the solid pavilion footprint.
function landing(g:Brush,r:number,edge:number,base:number,upper:number,going:number[],lod:Level){
 const a=Math.sqrt(3)*.5,v0=.129,v1=v0+.715,z=(edge-r)*a
 const left=-.076,right=1.29
 const line=(v:number)=>r*.5+v/(2*a)
 for(const y of [upper,upper-.198]){
   const patch=(v:number,u:number,l:number,p:number,k:number,q:number)=>{
      g.quad([l,y,v],[p,y,v],[q,y,u],[k,y,u],p===right?0x653520:0x793225,Tex.Wood,1.5,.857)
   }
   g.tri([0,y,-r*a],[-line(v0),y,v0],[line(v0),y,v0],0x6b3d26,Tex.Wood)
   patch(v0,v1,-line(v0),left,-line(v1),left)
   patch(v0,v1,right,line(v0),right,line(v1))
   patch(v1,z,-line(v1),line(v1),-line(z),line(z))
 }
 if(!lod)return
 const mid=(v0+v1)*.5,run=going.reduce((a,b)=>a+b,0)
 const first=right-run,step=(upper-base)/7
 for(const u of [v0,v1]){
   g.pin((left+right)*.5,upper-.089,u,right-left,.182,.033,p.darkwood)
   g.beam([first-.116,base+.104,u],[right,upper-.084,u],.051,.287,p.rust,'cube',Tex.Wood,1,2)
   g.beam([first-.017,base+.758,u],[right-.248,upper-.085,u],.051,.062,p.red,'cube',Tex.Wood)
 }
 for(const u of [left,right])g.pin(u,upper-.093,mid,.044,.186,v1-v0,p.darkwood)
 let x=first
 for(const [j,d] of going.entries()){
    const lo=base+step*j,hi=lo+step
    g.pin(x,lo+step*.489,mid,.037,step,.716,p.darkwood,Tex.Wood)
    g.pin(x+d*.5,hi-.02,mid,d+.033,.04,.716,p.rust,Tex.Wood)
    x+=d
 }
 g.pin(right,upper-.152,mid,.042,.302,.714,p.cedar,Tex.Wood)
 const side=v1+.038
 g.quad([first-.122,base+.071,side],[first+.189,base+.071,side],
   [right+.141,upper-.046,side],[right-.221,upper-.046,side],0x963a2e,Tex.Wood,1,1.78,.877,.644)
 stairSprig(g,first-.017,base,side+.009,lod)
}
