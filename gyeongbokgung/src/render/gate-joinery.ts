import {highLight,ventBand} from './carvings/gate-panel'
import {doorRing} from './carvings/hardware'
import type {Building} from '../plan'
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
    const n=side%2?2:outer?j===2?5:4:j===2?4:3
    for(let k=0;k<n;k++){
      const step=(r-l)/n,m=l+(k+.5)*step
      const dx=step-(outer?.178:.136)
      const tone=outer?0xc4e8cc:heung?0xebf2d5:0xe4f2ee
      highLight(g,m,lo,z,dx,hi-lo,tone,lod,outer)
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
    const pass=b.survey?.passages
    if(pass&&(i<=pass[0]||i>pass[0]+pass[1]))continue
    const x=(xs[i]+xs[i-1])*.5,dx=xs[i]-xs[i-1]-c*.68,main=i===xs.length/2
    const h=top-(main?.617:1.081)
    g.box(x,h+.176,0,dx,.362,.502,main?white:p.rust,main?Tex.HeadBeam:Tex.Wood)
    if(!main)ventBand(g,x,(h+top)*.5+.18,dx,top-h-.354,lod)
    for(const k of [-1,1]){
       const z=k*(d-.112)
       g.pin(x,top-.126,z,dx,.202,.236,p.red2)
       if(!main&&lod)g.pin(x,top-.36,k*.064,dx,.041,.049,p.red2,Tex.Wood)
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
   doorRing(g,x,y+1.685,z-.022,.927)
 }
}
