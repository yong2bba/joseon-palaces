import type {Building,V3} from '../plan'
import type {Brush} from './brush'
import type {Level} from './roofs'
import {paint as p,Tex} from './paint'
const white=0xffffff

// Both Heungnyemun and Geunjeongmun have ten lights across the upper
// front, grouped 3–4–3. Gwanghwamun has a second register at the base.
export function gateTower(g:Brush,b:Building,xs:number[],side:number,y:number,top:number,c:number,lod:Level){
  const w=xs.at(-1)!-xs[0],h=top-y
  const outer=b.id==='광화문',heung=b.id==='흥례문'
  const col=heung?0xb4543e:outer?0x9b4330:0x95402b
  const behind=-.183
  g.quad([-w/2,y-.081,behind],[w/2,y-.081,behind],[w/2,top,behind],[-w/2,top,behind],col,Tex.Wood,w*.46)
  const lo=y+(outer?h*.199:.096),hi=top-(outer?.278:.168),z=-.103
  for(let j=1;j<xs.length;j++){
    const l=xs[j-1]+c*.415,r=xs[j]-c*.415
    const n=side%2?2:outer||j===2?4:3
    for(let k=0;k<n;k++){
      const step=(r-l)/n,m=l+(k+.5)*step
      const dx=step-(outer?.178:.136)
      const x=m-dx/2,u=m+dx/2
      const tone=outer?0xc4e8cc:heung?0xebf2d5:0xe4f2ee
      g.quad([x,lo,z],[u,lo,z],[u,hi,z],[x,hi,z],tone,Tex.GateLattice,outer?1.29:1,1,.924,.783)
      if(!lod)continue
      for(const t of [-1,1]){
         g.pin(m+t*dx*.514,(lo+hi)/2,z+.03,.081,hi-lo+.058,.194,col,Tex.Wood)
         if(lod===2)g.pin(m+t*(dx*.496-.019),(lo+hi)/2,z+.05,.036,hi-lo+.044,.132,p.deep)
      }
      if(outer&&lod===2)g.pin(m,lo-.123,z+.067,dx*.94,.126,.099,p.green)
    }
    if(lod)for(const a of [lo,hi])g.pin((l+r)/2,a,z+.04,r-l,.121,.216,col,Tex.Wood)
  }
  if(lod){
     g.pin(0,top-.128,0,w,.092,c*.65,p.red2)
     g.pin(0,y+.019,0,w,.153,c*.687,p.red2)
  }
}

// The outer leaves stand open along the depth of the three passages.
// The secondary openings are lower, with two rows of small vents.
export function passageLintels(g:Brush,b:Building,xs:number[],y:number,top:number,c:number,lod:Level){
 const d=b.depth*.5
 for(let i=1;i<xs.length;i++){
    const x=(xs[i]+xs[i-1])*.5,dx=xs[i]-xs[i-1]-c*.68,main=i===2
    const h=top-(main?.617:1.081)
    g.box(x,h+.176,0,dx,.362,.502,main?white:p.rust,main?Tex.HeadBeam:Tex.Wood)
    if(!main)g.box(x,(h+top)*.5+.183,0,dx,top-h-.351,.217,white,Tex.Vents,5,1,.894,.705)
    for(const k of [-1,1]){
       const z=k*(d-.112)
       g.pin(x,top-.126,z,dx,.202,.236,p.red2)
       if(!main){
          g.box(x,top-.51,k*.301,dx,.119,.187,p.rust,Tex.Wood)
          if(lod===2)g.pin(x,top-.8,k*.304,dx,.075,.172,p.red2)
       }
    }
    if(lod===2){
       const a=c*.694
       for(const t of [-1,1]){
          const u=x+t*dx*.5
          g.pin(u,(top+y)/2,0,.179,top-y,.563,p.red2,Tex.Wood)
          g.pin(u-t*.214,top-.231,0,a,.183,.682,p.red)
          g.beam([u-t*.066,top-.753,.23],[u-t*.43,top-.162,.23],.123,.182,p.green)
       }
    }
 }
 // Hanging rings for the door leaves on the south face of the posts.
 if(lod===2)for(const x of xs){
   const z=d+c*.509
   g.ball(x,y+1.685,z,.096,.098,.109,0x564431)
   let p0:V3=[x,y+1.673,z+.058]
   for(let i=1;i<=9;i++){
      const a=i*Math.PI*2/9
      const point:V3=[x+.087*Math.sin(a),y+1.583+.09*Math.cos(a),z+.058]
      g.beam(p0,point,.021,.024,0x4a3c34)
      p0=point
   }
 }
}
