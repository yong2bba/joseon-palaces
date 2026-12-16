import {at,rad,tau,type Building,type V3} from '../plan'
import {stepsById,terraceBase} from '../sections'
import {Brush} from './brush'
import {Tex,paint as p} from './paint'
import {stair,wh} from './masonry'
import {column,sign} from './timber'
import {radialRoof,type Level} from './roofs'

// Survey 061/090. Six full-height posts, with the lighter gallery carried out
// from them on short beams. Radii are measured to the corners of the hexagons.
export function hyangwon(g:Brush,b:Building,lod:Level){
 const s=b.survey!,corner=s.shaftRadius!,angle=b.orientation*rad
 const seat=b.platform,lower=s.lowerFloor!,upper=s.upperBase!,top=s.upperCrown!
 const edge=b.width/2,porch=3.89,stone=s.plinthRadius!,ring=s.finialBase!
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
 hex(porch,lower-.162,lower,p.red2,Tex.Wood,true)
 hex(edge,upper-.198,upper,p.red,Tex.Wood,true)
 hex(corner,top,s.purlin!,wh,Tex.Eave)
 if(lod)for(const q of stepsById.get(b.id)!)stair(g,q,lod)
 for(let i=0;i<6;i++){
   g.origin(b)
   const [x,,z]=xyz(i,corner,seat)
   column(g,x,z,seat,top-seat+.144,.247,false,lod,false,true)
   if(lod){
     const [u,,v]=xyz(i,porch-.126,seat)
     g.part('oct',u,(lower+seat)*.5,v,.159,lower-seat,.159,p.stone,Tex.Granite)
     g.beam([x,upper-.765,z],[u,upper-.196,v],.178,.167,p.red2)
     g.beam([x*.882,upper-.212,z*.882],[u*1.125,upper-.212,v*1.125],.207,.229,p.rust)
     g.beam([u*1.107,upper-.195,v*1.107],[u*1.107,upper-.42,v*1.107],.055,.065,p.green)
     g.ball(u*1.107,upper-.423,v*1.107,.081,.134,.081,p.gold)
     // C01–C05 are fixed to the upper posts. The west corner was left bare.
     const index=s.verses!.findIndex(q=>q[0]===i)
     if(index!==-1){
       const [,,width,h]=s.verses![index]
       const turn=Math.PI/2-dh*i
       const [a,c]=at(b,x,z)
       const y=top-h-.228
       g.set(a,0,c,turn+angle)
       g.pin(0,y+h*.5,.131,width,h,.032,0xd3b797,Tex.Wood)
       const w=width*.5
       g.quad([-w,y,.149],[w,y,.149],[w,y+h,.149],[-w,y+h,.149],wh,Tex.Verse,.194,1,1,.714,index*.2+.003)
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
      const panel=bay*.591
      g.quad([-w/2,y,-.062],[w/2,y,-.062],[w/2,h,-.062],[-w/2,h,-.062],p.red2,Tex.Wood,w)
      g.box(0,h-.044,0,w+.172,.224,.297,wh,Tex.Beam,1.644)
      for(let j=0;j<4;j++){
         const l=-w*.5+gap+bay*j,r=l+bay,entry=door&&j>0&&j<3
         const field=(z:number,y0:number,y1:number,t:Tex,c:number)=>{
            g.quad([l,y0,z],[r,y0,z],[r,y1,z],[l,y1,z],c,t,1,1,1,.854)
         }
         const main=lo+panel*1.81
         field(-.024,main,head,Tex.LakeLattice,0xd8fff6)
         field(-.02,main-panel,main,Tex.LakePanel,0x98efd3)
         field(-.029,lo,main-panel,entry?Tex.LakePanel:Tex.Wood,entry?0x96eccf:p.rust)
         if(lod){
            g.pin(l,lo+(head-lo)*.5,.009,.047,head-lo,.056,0x306e5e,Tex.Wood)
            g.pin(l+bay*.5,main-panel,.009,bay,.039,.056,0x316355)
            if(lod===2&&entry)g.ball((j===1?-1:1)*.07,main+.219,.05,.041,.068,.026,0x372f25)
         }
      }
      if(lod)g.pin(0,y+.041,0,w,.103,.101,p.red2,Tex.Wood)
   }
   if(i===3)landing(g,corner,edge,lower,upper,s.stairGoing!,lod)
   const rail=(r:number,y:number,high:boolean)=>{
     // Boards on the outer curve overhang the row of short balusters.
     const s=high?3.711:r,v=(s-corner)*apothem
     const h=high?.681:.277,top=v+(high?.198:.047)
     const seg=(a:number,b:number,n:number)=>{
        const m=(a+b)*.5,length=b-a
        if(!lod){g.box(m,y+h*.39,v,length,h*.78,.082,p.red);return}
        g.pin(m,y+h,top,length+(high?.262:.076),.071,.066,p.rust,Tex.Wood)
        g.pin(m,y+.027,v,length,.083,.085,p.red2,Tex.Wood)
        const start=high?.109:.067
        for(let i=0;i<(high?2:1);i++){
          const lo=y+start+i*.192
          g.box(m,lo+.07,v,length,high?.145:.129,.045,0xecd8b4,Tex.LakeRail,n,1)
        }
        for(let j=0;j<=n;j++){
           const u=a+length*j/n
           g.pin(u,y+h*.384,v,.049,h*.815,.079,p.red2,Tex.Wood)
           if(high){
              g.beam([u,y+.367,v],[u,y+.586,top],.045,.074,p.rust)
              g.pin(u,y+.584,top,.046,.214,.069,p.red)
              if(lod===2){
                 g.pin(u,y+.618,top,.115,.041,.096,p.green)
                 g.pin(u,y+.298,v,.074,.082,.083,0xb94c32)
                 g.pin(u,y+.441,v+.038,.066,.134,.106,0x95b99d,Tex.CloudArm)
              }
           }else g.beam([u,y+.176,v],[u,y+h,top],.042,.052,p.red2)
        }
     }
     if(!high&&portal){
        seg(-r/2,-.634,4);seg(.634,r/2,4)
     }else seg(-s/2,s/2,10)
   }
   rail(edge,upper,true)
   rail(porch,lower,false)
   if(lod){
      g.part('step',-w*.5,top+.294,.146,.732,.678,.888,wh)
      const spans=s.ganpo![0][0]+1
      for(let j=1;j<spans;j++){
        g.part('dapo1',w*(j/spans-.5),top+.159,0,.586,.493,.311,wh)
      }
      g.box(0,top+.407,0,w+.402,.315,.447,wh,Tex.Eave,2)
      g.box(0,top+.174,.114,w+.303,.235,.24,0xdae8be,Tex.Plaster,1,1)
      g.pin(0,top+.289,.28,w+.353,.065,.198,p.red2)
      if(i===1){
        sign(g,b,top+.262,.587,.815,lod)
        // The plaque rests between a mirrored pair of painted brackets.
        for(const s of [-1,1]){
           g.pin(.461*s,top+.241,.438,.097,.189,.438,wh,Tex.CloudArm)
           g.pin(.461*s,top+.241,.661,.089,.214,.033,wh,Tex.CloudFace)
           g.beam([.461*s,top+.157,.592],[.493*s,top+.437,.759],.084,.076,p.red2)
           g.pin(.495*s,top+.381,.754,.093,.155,.058,wh,Tex.CloudArm)
           g.pin(.415*s,top+.102,.591,.189,.057,.133,wh,Tex.Cheomcha)
        }
        g.pin(0,top+.092,.56,.808,.037,.116,p.red)
      }
   }
 }
 g.origin(b)
 radialRoof(g,b,s.eave!,ring-.254,s.roofRadius!,6,lod)
 // The beaded collar and three curved courses of the ceramic finial are
 // stepped differently from the straight tiled ridges on the rectangular halls.
 const n=lod===2?24:lod?12:6
 g.lathe(0,ring,0,[[.458,-.46],[.596,-.382],[.633,-.097],[.582,0],[.432,.024]],n,p.cap,Tex.TileEnd)
 g.lathe(0,ring,0,[[.496,-.027],[.515,.014],[.452,.261],[.344,.454],[.241,.537],[.247,.625],
   [.323,.756],[.318,.867],[.285,.973],[.212,1.046],[.192,1.134],[.244,1.185],[.167,1.294],
   [.122,1.428],[.169,1.556],[.205,1.635],[.001,b.height-ring]],12,0x606463,Tex.Granite)
 if(lod){
    for(const [r,y] of [[.62,-.079],[.281,.579],[.239,1.109],[.188,1.657]]){
      g.lathe(0,ring+y,0,[[r*.905,-.049],[r,0],[r*.905,.043]],n,0x353f42)
    }
    if(lod===2)for(let i=0;i<16;i++){
       const a=i*tau/16
       g.ball(.585*Math.cos(a),ring-.194,.585*Math.sin(a),.131,.163,.132,0x747979)
    }
 }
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
 for(let j=0;j<=3;j++){
    const x=first+j*.226
    g.pin(x,base+.536+j*.401,side+.009,.046,.56,.043,p.red2)
 }
}
