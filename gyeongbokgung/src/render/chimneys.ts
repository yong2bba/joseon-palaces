import {rad,tau,type Building} from '../plan'
import {terraceBase} from '../sections'
import type {Brush} from './brush'
import {cap,wh} from './masonry'
import {Tex,paint as p} from './paint'
import type {Level} from './roofs'

function tablet(g:Brush,x:number,y:number,z:number,w:number,h:number,t:Tex,frame:boolean,flip=false){
  if(frame)g.pin(x,y+h*.5,z+.003,w+.045,h+.04,.028,0xa36e4c,Tex.Granite)
  const l=x-w*.5,r=x+w*.5,d=z+(frame?.02:.016)
  g.quad([l,y,d],[r,y,d],[r,y+h,d],[l,y+h,d],wh,t,flip?-1:1)
}
function vent(g:Brush,x:number,y:number,z:number,w:number,h:number,lod:Level){
  const roof=y+h-.038
  g.pin(x,y+(h-.045)*.5,z,w*.82,h-.035,w*.75,0x555148,Tex.Granite)
  g.pin(x,roof,z,w,.072,w*.87,0x393e3f)
  if(lod===2){
     for(const side of [-1,1]){
       g.pin(x,roof-.13,z+w*.38*side,w*.54,.103,.027,p.ink)
       g.pin(x+side*w*.415,roof-.13,z,.023,.103,w*.47,p.ink)
     }
     for(let i=-1;i<2;i++)g.pin(x+i*w*.397,roof+.032,z,.035,.017,w*.89,0x47484a)
  }
}

// Ten flues on the roof of a projecting section of the Jagyeongjeon wall.
function longevity(g:Brush,b:Building,lod:Level){
   const w=b.width,d=b.depth,f=d/2,e=b.height-.677
   g.box(0,.071,0,w,.142,d,p.slab,Tex.Granite)
   g.box(0,(e+.142)*.5,0,w,e-.142,d,0xfff1e0,Tex.BrickRed,1.98,3.26,.892,.975,3)
   g.pin(0,e-.055,0,w+.113,.15,d+.127,0xca855f)
   for(let j=0;j<3;j++)tablet(g,(j-1)*1.024,.709,f,1.025,.881,Tex.Longevity1+j,false)
   if(lod){
     for(const s of [-1,1]){
        g.pin(0,1.151+s*.465,f+.021,3.163,.051,.056,0xb28164)
        g.pin(s*1.557,1.15,f+.021,.046,.912,.054,0xb28164)
        tablet(g,.86*s,.214,f,.465,.367,Tex.BeastRelief,true,s<0)
        tablet(g,1.132*s,1.737,f,.384,.31,Tex.BirdRelief,true,s>0)
     }
     tablet(g,0,1.708,f,.49,.373,Tex.Mask,true)
     for(let i=0;i<18;i++){
       const x=(i-8.5)*w/18
       g.pin(x,2.269,0,.078,.147,d+.24,0x99634c,Tex.Granite)
       if(lod===2){
          g.pin(x,2.222,0,.126,.039,d+.253,0xba8765,Tex.Granite)
          g.beam([x,2.422,f+.193],[x,2.443,f-.097],.097,.097,0xd4a079,'oct',Tex.Granite)
       }
     }
     g.pin(0,2.161,0,w+.075,.081,d+.116,0xd39972,Tex.Granite)
     g.pin(0,e-.177,0,w,.119,d+.19,0xac755b)
   }
   cap(g,w+.08,d+.037,e+.08,lod)
   for(let j=0;j<10;j++)vent(g,((j+.5)/10-.5)*w,b.height-.412,0,.284,.412,lod)
}

export function chimney(g:Brush,b:Building,lod:Level){
 if(b.form==='flower')return longevity(g,b,lod)
 const h=b.height,r=b.width*.5,depth=r*Math.sqrt(.75),base=terraceBase(b)
 const seq=Number(b.id.split('-')[1]||1)-1
 // A level granite foot, 30/31 courses of red brick and a brick imitation
 // of the timber cornice, on six flat faces around the centre of the shaft.
 for(let j=0;j<6;j++){
    const a=Math.PI/2-(j+.5)*tau/6
    g.set(b.center[0],base,b.center[1],b.orientation*rad+a)
    const band=(lo:number,hi:number,bottom:number,top:number,c:number,tx:Tex,u=1,v=1)=>{
      const x=r*.5*bottom,y=r*.5*top,m=depth*bottom,n=depth*top
      g.quad([-x,lo,m],[x,lo,m],[y,hi,n],[-y,hi,n],c,tx,u,v,.945,1)
    }
    band(0,.269,1.056,1.056,p.stone,Tex.Granite)
    band(.269,.322,1.056,1,p.slab,Tex.Granite)
    band(.322,3.268,1,1,0xf0ceaa,Tex.BrickRed,.637,(30+seq%2)/8)
    if(lod){
       const t=[Tex.Pine,Tex.Plum,Tex.Crane,Tex.Bamboo,Tex.Key,Tex.Plum][(j+seq*5)%6]
       tablet(g,0,.462,depth,r*.332,.302,Tex.Mask,false)
       tablet(g,0,.922,depth,r*.643,1.298,t,true)
       tablet(g,0,2.391,depth,r*.388,.321,Tex.Mask,false)
       tablet(g,0,2.874,depth,r*.682,.213,Tex.Vine,false)
    }
    band(3.268,3.354,1,1.054,0xefccac,Tex.BrickRed,.63,.125)
    band(3.354,3.636,1.054,1.054,0xdac1aa,Tex.BrickRed,.647,.34)
    band(3.636,3.742,1.054,1.238,0xa86749,Tex.Granite)
    band(3.742,3.91,1.238,1.238,0xe7d1ad,Tex.Plaster)
    band(3.91,4.042,1.324,1.324,p.white,Tex.TileEnd,1.5)
    band(3.91,3.91,1.238,1.324,0xa7967b,Tex.Plaster)
    if(lod===2)for(let i=-2;i<=2;i++){
       g.pin(r*.216*i,3.566,depth*1.126,.097,.242,.211,0x9d5739,Tex.Granite)
       g.pin(r*.216*i,3.331,depth*1.016,.102,.066,.118,0xedd2b1)
    }
    band(4.042,4.128,1.324,.953,0x5e5f5e,Tex.Roof,1.51,.465)
    band(4.128,4.456,.953,.001,0x505457,Tex.Roof,1.51,.954)
    if(lod){
       const x=r*.662,z=depth*1.324
       g.beam([x,4.05,z],[x*.729,4.166,z*.729],.145,.121,p.cap,'wood')
       g.beam([x*.729,4.166,z*.729],[0,4.456,0],.151,.123,p.cap,'wood')
       if(lod===2)for(let i=-2;i<=2;i++){
         const u=i*x*.335
         g.beam([u,4.043,z+.052],[u*.729,4.149,z*.726],.108,.102,p.tile,'wood')
       }
    }
 }
 g.origin(b,base)
 for(const j of [-1,1])for(const k of [-1,1])vent(g,.247*j,h-.43,.246*k,.457,.43,lod)
}
