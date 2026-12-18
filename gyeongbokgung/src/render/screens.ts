import type {Building,V3} from '../plan'
import type {Brush} from './brush'
import {Tex,paint as p,tint} from './palette'
import {sign} from './timber'
import {roof,type Level} from './roofs'

export function screen(g:Brush,b:Building,lod:Level){
 const {height:h,width:w,depth:d}=b
 const vermilion=b.id.includes('경춘전판장')
 if(vermilion){
    const n=Math.round(w/2.48)
    g.pin(0,.094,0,w,.214,.296,p.slab,Tex.Granite)
    for(let i=0;i<=n;i++)g.pin((i/n-.5)*w,.091,0,.387,.232,.459,p.slab,Tex.Granite)
 }
 g.pin(0,h*.487,0,w,h*.956,d*.49,vermilion?0xb54e38:0x729663,Tex.Wood,w*.843,1.036)
 const count=vermilion?Math.max(1,Math.round(w/2.48))*4:Math.ceil(w/.497)
 for(let i=0;i<=count;i++){
    const end=i===0||i===count,pillar=end||i%4===0
    if(!lod&&!pillar)continue
    g.pin(w*(i/count-.5),h*.493,0,pillar?.097:.034,h*.968,pillar?d:d*.593,pillar?p.red:0x7e4030,Tex.Wood)
 }
 for(const y of [.061,.389,.711,.944])g.pin(0,h*y,0,w+.052,.096,d,p.red,Tex.Wood,w*.569)
 g.pin(0,h,0,w+.099,.101,d+.183,0xa78656,Tex.Wood,w*.423)
}

// The painted folds are shut in the scroll. Hang them open, like
// the adjacent gate, and keep the scallops and the white tied cords.
export function drapes(g:Brush,x:number,base:number,z:number,w:number,h:number,lod:Level){
 const count=lod===2?48:lod?20:12
 const fold=(i:number,r:number):V3=>{
    const u=i/count,a=Math.sin(u*Math.PI*4)
    return [x+w*(u-.5),base+h-(.197+.088*a*a)*r,z+.045*r+.034*Math.cos(u*Math.PI*8)]
 }
 for(let i=1;i<=count;i++){
    const a=fold(i-1,1),b=fold(i,1)
    g.quad(a,b,fold(i,0),fold(i-1,0),0x224475,Tex.Cloth,.644,1,.762,1)
    if(lod)g.beam(a,b,.022,.024,0x182d52)
 }
 for(const s of [-1,1]){
    const point=(u:number,v:number):V3=>{
       const t=1-Math.abs(v-.49)*1.941
       const r=.096+(.298+.228*v**3-.161*t)*u
       const fold=Math.cos(Math.PI*8.55*u+.58*t)
       return [x+s*(w/2-r),base+.059+(h-.189)*v,z+.014+.073*fold*(1-.822*t)]
    }
    const m=lod===2?21:lod?13:5,n=lod===2?10:4
    for(let i=0;i<m;i++)for(let j=0;j<n;j++){
       const a=i/m,b=(i+1)/m,c=j/n,d=(j+1)/n
       g.quad(point(a,c),point(b,c),point(b,d),point(a,d),tint(0x204e7e,.85+.185*Math.cos(a*25.21)),Tex.Cloth,.312,.49)
    }
    const u=x+s*(w/2-.178),y=base+h*.472
    g.pin(u,y,z,.221,.069,.078,0xe1cf9e,Tex.Cloth)
    if(lod){
       for(const k of [-1,1]){
          for(let j=0;j<4;j++){
             const a=u-s*(.033+j*.049),b=base+h*.492-.133*Math.sin(j*.86)
             g.beam([a+s*.041,b+.032,z+.061*k],[a-s*.022,b-.016,z+.073*k],.015,.015,0xe1c787)
             g.ball(a,b,z+.071*k,.053,.048,.053,0xfff4d8)
          }
          g.beam([u-.132*s,y-.049,z+k*.056],[u-.132*s,y-.193,z+k*.068],.027,.028,0xc49a59)
          g.part('roll',u-.132*s,y-.226,z+k*.07,.048,.093,.048,0xc12522)
       }
    }
 }
}

export function portiere(g:Brush,b:Building,lod:Level){
 const {width:w,depth:d,platform:r}=b
 const h=b.columnHeight,tiles=b.roof!=='none'
 g.pin(0,r-.062,0,w+.297,.123,d+.241,p.stone,Tex.Granite)
 for(const s of [-1,1]){
    g.pin(s*w/2,h/2+r,0,.151,h,.187,0xb33e2a,Tex.Wood)
    if(tiles)g.pin(s*w/2,r+.104,0,.36,.213,.332,p.slab,Tex.Granite)
 }
 drapes(g,0,r,0,w,h,lod)
 g.pin(0,r+h,0,w+.236,.161,.215,p.red2,Tex.Wood)
 g.pin(0,r+h+.141,0,w+.266,.152,.449,0xaa8b63,Tex.Wood)
 if(b.hanja)sign(g,b,r+h+.144,.229,tiles?1.24:.961,lod)
 if(tiles){
    g.pin(0,r+h+.307,0,w+.297,.303,.464,p.red,Tex.Beam)
    roof(g,b,{w,d,e:.668,y:r+h+.438,top:b.height},lod)
 }
}

