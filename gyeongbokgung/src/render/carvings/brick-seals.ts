import type {Surface} from '../surface'
import {tileFan} from './flue'
import {carving} from './chisel'
import {Tex,tint} from '../palette'

// The long edge of each bonded course alternates between the two faces.
// Raised red headers run round the cornice underneath the bracket ends.
export const hippedPans=[4,5].map(n=>tileFan(n,'경운궁 굴뚝 처마 '+n,true))
const brick=0xad9986,red=0xe88a50,mortar=0xf8e9ce,cream=0xe5c8a7
export const headers=carving('경운궁 내전 굴뚝 전돌',(g,fine)=>{
 const bands=23
 g.box(0,1,0,.982,2,.982,fine?mortar:0xe7cdb7,fine?Tex.Granite:Tex.Brick,.828,2.641,.871,.98,3)
 g.box(0,2.04,0,1.02,.084,1.02,red,Tex.Granite,.877,.088,.86,.956)
 g.box(0,.021,0,1.02,.042,1.02,red,Tex.Granite,.877,.067,.859,.952)
 g.box(0,2.286,0,1,.409,1,0xcbaf96,Tex.Brick,.83,.526,.804,.952)
 for(let i=0;i<4;i++){
    g.set(0,0,0,i*Math.PI*.5)
    if(fine)for(let j=0;j<bands;j++){
       const shift=(i+j)%2*.5,h=1.96/bands
       for(let r=0;r<4+shift;r++){
          const l=(Math.max(0,r-shift)-2)/4,u=(Math.min(4,r+1-shift)-2)/4
          const tone=Math.sin(6.75*r+4.36*j+i*4.32)
          g.box((l+u)*.5,.043+(j+.5)*h,.494+.0013*tone,u-l-.014,h-.022,.016,
                tint(brick,1+.214*tone),Tex.Granite,.231,.058,.912,.994,3)
       }
    }
    // Corbels and the red and grey course of short stretchers.
    for(let j=0;j<5;j++){
       const x=(j-2)*.214
       g.box(x,2.698,.538,.097,.064,.106,j%2?0xaf6440:0xbb6d46,Tex.Granite,.116,.103,.743,.968)
       g.box(x,2.906,.528,.096,.202,.19,0xba9f80,Tex.Granite,.164,.179,.697,.918)
       if(fine){
          g.box(x,2.964,.59,.107,.096,.148,0xcdad8e,Tex.Granite,.148,.089,.75,.975)
          g.box(x,2.894,.59,.077,.063,.093,0xb39b80,Tex.Granite,.094,.068)
       }
    }
 }
 g.set()
 for(const [b,w,h,c] of [[2.132,1.011,.043,red],[2.462,1.027,.061,brick],[2.52,1.069,.067,0x735e52],
     [2.586,1.092,.076,cream],[2.66,1.06,.074,mortar],[2.734,1.111,.066,cream],
     [2.792,1.152,.05,brick],[2.842,.994,.159,0x64483a],[2.994,1.221,.094,0xc2a784],
     [3.081,1.061,.047,brick],[3.125,.78,.095,0x705f51],[3.21,.481,.072,brick]]){
    g.box(0,b+h*.5,0,w,h,w,c,Tex.Granite,.931,.102,.744,.954)
 }
},14)

// Brick seals in a rounded frame. Coordinates below are course counts,
// not paths sampled from the photographs. The fourth character is tentative.
type Strokes=number[][]
const lettering:Strokes[]=[
   // 福
   [[2,2,10,2],[6,2,6,6,4,6],[2,3,2,4,4,4,4,6],[4,6,2,6,2,16],
    [8,4,10,4,10,3],[8,4,8,6,10,6,10,16],[3.5,8,8.5,8],[3.5,10,8.5,10,8.5,16,3.5,16,3.5,10],
    [3.5,12.1,8.5,12.1],[3.5,14,8.5,14],[6,12,6,16]],
   // The split bow and the long right hand bars on the larger stack.
   [[1.7,8.85,1.7,2,4.3,2,4.3,10,1.7,10,1.7,16],[1.7,10,1.7,16,3.2,16,3.2,10],[4.3,11.7,4.3,16],
    [3,3.6,3,8],[4.3,10,5.7,10],[5.7,2,5.7,12.55],[5.7,14,5.7,16],[5.7,2,10.2,2,10.2,4.27],
    [5.7,4.5,10.2,4.5],[7.2,2,7.2,4.5],[8.53,2,8.53,3.35,10.2,3.35],
    [7.2,11.8,7.2,6.1,10.3,6.1,10.3,8,8.48,8,8.48,9.7,10.3,9.7,10.3,11.8,7.2,11.8],
    [5.7,13.05,8,13.05],[9.32,13.05,10.3,13.05],[5.7,14.45,7.89,14.45,9.35,12.16],
    [8.98,14.45,10.3,14.45],[5.7,16,10,16]],
   // 康
   [[1.7,16,1.7,4.53,4.35,4.53,4.35,6],[2,2,4,2],[1.7,6,4.35,6,4.35,16,3,16,3,6],
    [5.72,16,5.72,12,7.26,12],[5.72,2,10.3,2,10.3,4.54,8.97,4.54,8.97,6,10.3,6,10.3,7.79,7.1,7.79],
    [5.4,4,7,4,7,2],[5.54,6,7,6,7,10,5.63,10],[8.26,2,8.26,16],[5.62,8,7.01,8],[8.36,9.65,10.3,9.65,10.3,11],
    [7,13.4,7,16,5.7,16],[8.36,11.4,10.3,11.4],[8.36,13.38,10.3,13.38,10.3,14.84,8.36,14.84],
    [8.26,16,10.28,16]]
]
function seal(g:Surface,fine:boolean,lines:Strokes){
 const frame=(w:number,h:number,r:number,z:number,c:number)=>{
    g.box(0,0,z,w-2*r,h,.019,c,Tex.Granite,w,h)
    for(const sign of [-1,1])g.box((w-r)*sign/2,0,z,r,h-2*r,.019,c,Tex.Granite,r,h)
    for(const i of [-1,1])for(const j of [-1,1]){
       const x=i*(w/2-r),y=j*(h/2-r)
       const n=fine?8:2
       for(let k=0;k<n;k++){
          const a=Math.PI*k/(2*n),b=Math.PI*(k+1)/(2*n),v=z+.0095
          g.tri([x,y,v],[x+i*r*Math.cos(a),y+j*r*Math.sin(a),v],
             [x+i*r*Math.cos(b),y+j*r*Math.sin(b),v],c,Tex.Granite,r,r)
       }
    }
 }
 frame(1.062,1.046,.169,.006,mortar)
 frame(1,1,.141,.018,red)
 frame(.855,.889,.106,.028,mortar)
 for(const [i,line] of lines.entries()){
    const c=tint(0x948473,1+.105*Math.cos(1.436*i))
    for(let j=2;j<line.length;j+=2){
       const x=line[j-2],y=line[j-1],u=line[j],v=line[j+1]
       const a=(x-6)*.071,b=(9-y)*.049,d=(u-6)*.071,e=(9-v)*.049
       if(x!==u&&y!==v){
          g.quad([a-.026,b,.056],[a+.026,b,.056],[d+.026,e,.056],[d-.026,e,.056],c,Tex.Granite,.077,.201)
          continue
       }
       const m=fine?Math.max(1,Math.ceil((Math.abs(a-d)+Math.abs(b-e))/.247)):1
       for(let k=0;k<m;k++){
          const t=(k+.5)/m
          g.box(a+(d-a)*t,b+(e-b)*t,x===u?.044:.045,x===u?.05:Math.abs(a-d)/m-.003,
                y===v?.039:Math.abs(b-e)/m-.004,.019,c,Tex.Granite,.293,.16,.873,1)
       }
    }
 }
}
export const flueLetters=lettering.map((lines,i)=>carving('경운궁 굴뚝 길상문 '+(i+2),
   (g,fine)=>seal(g,fine,lines),12))

