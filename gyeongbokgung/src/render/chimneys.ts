import {buk} from '../edition'
import {stack} from './carvings/stack'
import {gardenFace} from './carvings/amisan'
import {clayArm,flue,panTiles} from './carvings/flue'
import {rad,tau,type Building} from '../plan'
import {terraceBase} from '../sections'
import type {Brush} from './brush'
import {Tex,paint as p} from './paint'
import type {Level} from './roofs'
import {longevity} from './carvings/longevity'

export function chimney(g:Brush,b:Building,lod:Level){
 if(!buk)return stack(g,b.height,lod===2)
 if(b.form==='flower')return longevity(g,b,lod)
 const r=b.width*.5,base=terraceBase(b)
 const seq=Number(b.id.split('-')[1]||1)-1
 const plinth=[.311,.356,.201,.252][seq]
 const wall=[1.725,1.539,1.579,1.657][seq]
 const lintel=wall+plinth
 const eave=lintel+[.375,.37,.38,.373][seq],crest=b.height-.186
 const roof=r+.233,depth=r*Math.sqrt(.75)
 const fine=lod===2
 for(let j=0;j<6;j++){
    const a=b.orientation*rad-j*tau/6
    g.set(b.center[0],base,b.center[1],a)
    const band=(lo:number,hi:number,w:number,end:number,c:number,tx:Tex=Tex.Granite,u=1,v=1)=>{
      const x=w*.5,y=end*.5,m=w*Math.sqrt(.75),n=end*Math.sqrt(.75)
      g.quad([-x,lo,m],[x,lo,m],[y,hi,n],[-y,hi,n],c,tx,u,v,.911,1)
    }
    band(-.012,plinth-.025,r+.062,r+.062,p.slab)
    band(plinth-.025,plinth,r+.062,r,p.stone)
    band(plinth,lintel,r,r-.011,0xffede1,Tex.BrickRed,r/.834,[32,30,30,31][seq]/8)
    if(lod)gardenFace(g,seq,j,plinth,wall,depth,fine)
    band(lintel,lintel+.063,r+.023,r+.023,0xc57959)
    band(lintel+.063,lintel+.112,r-.018,r-.018,0xa75a42)
    band(lintel+.112,lintel+.172,r+.044,r+.044,0xb86648)
    band(lintel+.172,eave-.036,r+.023,r+.023,0x9e4d39)
    band(eave-.036,eave-.036,r+.023,roof-.112,0x844c38)
    band(eave-.036,eave,roof-.112,roof-.082,0xb87558)
    band(eave,eave,roof-.082,roof,0x6a5447)
    band(eave,eave+.095,roof,roof,0xd9c4ae)
    if(lod){
       const z=depth+.029
       for(let i=-2;i<=2;i++){
          const x=r*.19*i
          clayArm(g,x,lintel+.173,z-.017,.946,fine)
          g.pin(x,lintel+.076,z,.069,.054,.055,0x955036)
       }
       for(const y of [lintel+.025,lintel+.152]){
          g.beam([-r*.484,y,z],[r*.484,y,z],.04,.04,0xa25d43,'wood',Tex.Granite)
       }
       panTiles(g,roof,eave,seq===2&&j===4?4:5,fine)
       const X=roof*.5,Z=roof*Math.sqrt(.75)
       g.beam([X,eave+.162,Z],[.253,crest-.083,.438],.121,.123,p.cap,'wood',Tex.Granite)
       g.beam([X*.866,eave-.051,Z*.865],[X,eave+.069,Z],.069,.076,0x85402e,'cube')
    }
    band(eave+.071,eave+.331,roof,.497,lod?0x3c3d41:p.tile,lod?Tex.White:Tex.Roof,1.11,.643)
    band(eave+.302,crest-.065,.528,.512,0x4f5153)
    band(crest-.065,crest-.008,.546,.541,0x393a3c)
    band(crest-.008,crest,.541,.475,0x5d5b5c)
    if(lod)g.beam([-.267,crest-.043,.451],[.267,crest-.043,.451],.071,.077,0x474349,'wood')
 }
 g.origin(b,base)
 g.floor(0,crest-.022,0,.751,.751,p.tile)
 for(const j of [-1,1])for(const k of [-1,1]){
    flue(g,.183*j,b.height-.355,.183*k,1,fine)
 }
}
