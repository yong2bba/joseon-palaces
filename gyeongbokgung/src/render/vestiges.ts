import {span,type Building} from '../plan'
import {stepsById} from '../sections'
import type {Brush} from './brush'
import {Tex,paint as p,tint} from './paint'
import {stair} from './masonry'
import type {Level} from './roofs'

// Three distinct conditions recorded in the paintings: a hall already
// gone with just the footings left, an open raised court, or an altar.
export function foundation(g:Brush,b:Building,lod:Level){
 const w=b.width,d=b.depth,h=b.platform
 const altar=b.form==='altar',earth=b.form==='ground',ruin=!b.form
 const lip=Math.min(.167,h*.31)
 const side=altar?0xc0b6a9:ruin?0xcbbda4:0xb8a888
 g.box(0,(h-.406)*.5,0,w,h+.38,d,side,Tex.Blocks,w*.325,(h+.38)*.44,.721,.943,3)
 g.pin(0,h-lip/2-.004,0,w+.063,lip-.004,d+.063,ruin?0xb5aa94:p.granite,Tex.Granite,w*.45,d*.44)
 g.floor(0,h,0,w,d,earth?0xdec9a8:altar?0xc8bfaa:0xcaba9d,earth?Tex.Earth:altar?Tex.BlackBrick:Tex.Paving,w/3.32,d/3.32)
 if(lod){
    for(const s of [-1,1]){
       const n=lod===2?Math.ceil(w/1.63):1,m=lod===2?Math.ceil(d/1.52):1,dx=w/n,dz=(d-.61)/m
       for(let j=0;j<n;j++)g.pin(dx*(j+.5-n/2),h-lip/2,s*(d/2-.127),dx-.008,lip+.027,.374,
          tint(p.stone,.944+.034*Math.cos(7*j)),Tex.Granite,dx*.673,.232)
       for(let j=0;j<m;j++)g.pin(s*(w/2-.133),h-lip/2,dz*(j+.5-m/2),.362,lip+.027,dz-.008,p.slab,Tex.Granite,.224,dz*.739)
    }
 }
 if(ruin)for(const x of span(b.grid[0]))for(const z of span(b.grid[1])){
    const size=b.height-h
    const stone=tint(0xb5aa91,1+.08*Math.cos(x*7+z*8.9))
    g.pin(x,h+size*.337,z,.581,size*.699,.572,stone,Tex.Granite)
    if(lod)g.part('oct',x,h+size*.805,z,.494,size*.39,.501,p.slab,Tex.Granite)
 }
 for(const q of stepsById.get(b.id)!)stair(g,q,lod)
}

// A stepped masonry stand. There is no identifiable instrument on
// the top in Seogwoldoan. Its proportions are an interpretation.
export function steppedStand(g:Brush,b:Building,lod:Level){
 const n=4,h=b.height/n
 for(let i=0;i<n;i++){
   const w=b.width-i*.695,d=b.depth-i*.612,y=i*h
   g.box(0,y+h*.5,0,w,h,d,tint(p.slab,1-.021*i),Tex.Blocks,w*.438,h*.782,.754,.996,1)
   if(lod){
      g.pin(0,y+h*.87,0,w+.111,h*.19,d+.1,p.stone,Tex.Granite,w/2.88,d/2.71)
      g.pin(0,y+h*.135,0,w+.075,h*.195,d+.07,p.granite,Tex.Granite,w*.51)
   }
 }
}

export function redGate(g:Brush,b:Building,lod:Level){
 const w=b.width,h=b.height
 for(const s of [-1,1]){
    const x=s*w/2
    g.pin(x,.12,0,.436,.255,.452,p.granite,Tex.Granite)
    g.part('wood',x,h*.48,0,.264,h*.958,.264,p.red,Tex.Wood)
    if(lod)g.part('oct',x,h-.126,0,.276,.126,.276,p.red2,Tex.Wood)
 }
 for(const y of [h-.837,h-.52])g.pin(0,y,0,w+.571,.124,.166,p.red2,Tex.Wood,w*.5)
 const count=lod===2?17:11
 for(let i=0;i<count;i++){
   const x=w*.89*((i+.5)/count-.5)
   if(Math.abs(x)<.245)continue
   g.pin(x,h-.508,0,.055,.747,.063,p.red,Tex.Wood)
   if(lod)g.lathe(x,h-.155,0,[[.052,0],[.051,.027],[.007,.144]],6,p.red2)
 }
 // Pair of curled halves between the two crossbars.
 for(let j=0;j<2;j++)for(let i=0;i<16;i++){
   const q=(k:number):[number,number,number]=>{
      const a=(k/16+j)*Math.PI
      return [.296*Math.cos(a),h-.65+.296*Math.sin(a),.086]
   }
   g.tri([0,h-.65,.086],q(i),q(i+1),j?p.blue:p.red)
 }
 g.ball(.146,h-.65,.086,.293,.293,.078,p.red)
 g.ball(-.146,h-.65,.086,.293,.293,.078,p.blue)
}

export function roofless(g:Brush,b:Building,lod:Level){
 const w=b.width,d=b.depth,r=b.platform,h=b.columnHeight
 g.box(0,r*.5,0,w+.212,r,d+.229,p.granite,Tex.Blocks,w*.252,r)
 for(const z of [-d/2,d/2]){
    for(const x of span(b.grid[0]))g.pin(x,r+h/2,z,.189,h,.186,p.cedar,Tex.Wood)
    g.pin(0,r+h-.136,z,w+.229,.174,.157,p.darkwood,Tex.Wood)
    if(z<0)g.box(0,r+h*.385,z,w,h*.762,.114,0xd6c5a0,Tex.Plaster,w*.33,h*.398)
 }
 if(lod)for(const x of span(b.grid[0]))g.pin(x,r+h-.049,0,.173,.204,d+.296,p.umber,Tex.Wood)
}
