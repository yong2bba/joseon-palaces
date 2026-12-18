import {Tex} from '../palette'
import {beast,openings} from './watergate'
import {squareTurn,lotusRow} from './stone-bands'
import {carving,frame,finishBlock} from './chisel'
import {Stone} from '../sculpt'

const {abs,sin,cos,PI,max}=Math,stone=0xf6f4ed

export const westLion=beast(false,false,true)

// The finial is cut off just below the equator. The sixteen little
// bosses are rounder than the deeply lobed lotus petals on the base.
export const orb=carving('서궐 금천교 둥근 보주',(g,fine)=>{
 squareTurn(g,[[.191,0,.028],[.193,.029,.036],[.183,.062,.054],[.148,.127,.073],[.11,.16,.062]])
 if(fine){
    lotusRow(g,.029,.098,.173,4)
    for(let i=0;i<16;i++){
       const a=i*PI/8
       g.lathe(.134*sin(a),.172,.134*cos(a),[[.012,-.029],[.028,-.017],[.031,.003],[.023,.022],[0,.033]],8,stone,Tex.Granite)
    }
 }
 const n=fine?10:5
 g.lathe(0,0,0,Array.from({length:n+1},(_,i)=>{
    const v=i/n*1.832-.261
    return [max(.0005,.146*cos(v)),.235+.134*sin(v)]
 }),fine?21:9,0xffffff,Tex.Granite)
 g.unitBlock()
},10)

// Paired lobed openings. A shallow recessed frame on each face, a
// central globe with strings of beads and two half globes by the posts.
export const fret=carving('서궐 금천교 안상과 연화동자',(g,fine)=>{
 openings(g,fine,true)
 g.box(0,.072,0,1,.143,.12,stone,Tex.Granite)
 g.box(0,.909,0,1,.083,.123,stone,Tex.Granite)
 g.box(0,.95,0,1.008,.099,.141,0xffffff,Tex.Granite)
 for(const k of [-1,1]){
    g.set(0,0,0,k<0?PI:0)
    for(const x of [-.497,0,.497]){
       g.lathe(x,0,.039,[[.094,.015],[.111,.09],[.082,.163],[.058,.206],
          [.072,.279],[.087,.36],[.09,.492],[.084,.569],[.074,.637],[.051,.703],
          [.089,.824],[.113,.88],[.113,.922]],fine?16:7,stone,Tex.Granite,.622)
       if(!fine)continue
       for(const t of [-1,1]){
          for(let j=-3;j<=3;j++){
             const z=.092-.015*(j/3)**2
             g.lathe(x+j*.021,t<0?.244:.693,z-.012,[[.003,-.032],[.011,-.014],[.011,.011],[.007,.027],[.002,.031]],7,0xffffff,Tex.Granite,1.351)
          }
          for(let j=-2;j<=2;j++){
             const z=.099-.009*(j/2)**2,T=j*.032
             const line=[[.014,-.076],[.018,-.056],[.016,.032],[.012,.067],[.003,.081]]
             const ends=t>0?line.slice().reverse().map(([r,y])=>[r,-y]):line
             g.lathe(x+T,t<0?.123:.801,z-.021,ends,8,0xffffff,Tex.Granite,1.231)
          }
       }
    }
    if(fine)for(const x of [-.25,.25]){
       for(const s of [-1,1]){
          const u=x+s*.144
          g.box(u,.483,.054,.005,.571,.01,0xdad6ca,Tex.Granite)
          g.box(x,.483+s*.287,.054,.289,.018,.009,0xdcd5cd,Tex.Granite)
       }
    }
 }
},10)

// Four projecting brown stones on each elevation. The corners are
// heavily weathered. There is no legible animal face on the photographs.
export const crossbeam=carving('서궐 금천교 마모된 멍엣돌',(g,fine)=>{
 const s=new Stone([-.563,-.148,-.676],[1.126,1.319,1.472],fine?.023:.053)
 const a=frame(s)
 s.tool([-.43,.005,-.524],[.43,.931,.461],.023,(x,y,z)=>{
    const noise=sin(13*x-11*y)*cos(21*z-3*x)*.021+sin(x*29+z*22)*cos(17*y)*.011
    return max(abs(x)-.341,abs(y-.45)-.335,abs(z+.051)-.39)-.091+noise
 })
 a.oval(-.013,.481,.353,.451,.433,.317,.121)
 a.oval(.125,.541,.511,.283,.226,.159,.071)
 a.oval(-.136,.424,.495,.235,.221,.185,.058)
 a.oval(.204,.517,.694,.139,.056,.063,-.011)
 a.oval(-.282,.465,.578,.091,.143,.06,-.014)
 finishBlock(g,s,fine,undefined,([x,y,z])=>.92+.078*sin(57*x-31*z)*sin(88*y-52*x))
},9)
