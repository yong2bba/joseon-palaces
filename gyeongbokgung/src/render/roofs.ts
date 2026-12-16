import {eaveTiles,mangwa,tilePattern} from './carvings/eaves'
import {towerPot} from './carvings/finial-pot'
import {clamp,known,local,mix,tau,rad,type Building,type V2,type V3} from '../plan'
import {chwidu} from './carvings/chwidu'
import {tosu} from './carvings/tosu'
import {yongdu} from './carvings/yongdu'
import {japsang,ridgeFigures} from './carvings/japsang'
import {Brush,cross,sub,unit} from './brush'
import {paint as p,Tex,tint} from './paint'

export type Level=0|1|2
export interface Roof {
  w:number;d:number;y:number;top:number;e:number
  // Plan sweep (안허리곡), upturn (앙곡), gable transition and relative ridge length
  sweep?:number;up?:number;gable?:number;inset?:number;spring?:number
  skirt?:[number,number];style?:Building['roof'];ridge?:boolean;natural?:boolean
}
export function overhang(b:Building){
  if(b.survey?.overhang)return b.survey.overhang
  if(b.survey?.roofJoints||b.structure==='corridor'||b.form==='inset')return Math.min(1.69,b.depth*.18+.72)
  if(b.tier==='C')return clamp(b.depth*.21+.53,.66,1.47)
  return clamp(b.depth*.162+(b.rank===3?1.12:.79),.85,b.tier==='A'?4.45:2.93)
}
const abs=Math.abs, max=Math.max, min=Math.min
const riseAt=(t:number,s=.39)=>t*(s+(1-s)*t)
function mix3(a:V3,b:V3,t:number):V3{return [mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)]}
// The eaves of a large state hall have a wider pitch than a service
// court. Estimates and the source drawing sections are in measurements.md.
export function tilePitch(b:Building){
   if(b.name==='향원정')return .25
   if(b.name==='근정전')return .355
   if(b.name==='경회루')return .366
   if(b.name==='집옥재'||b.name==='강녕전')return .35
   if(b.survey?.roofJoints||b.survey?.roofTurns||b.structure==='corridor'||b.form==='inset')return .275
   if(b.form==='arch'||b.form==='stacked'||b.rank>=3&&b.width>=17)return .344
   if(b.tier!=='C'||b.rank>=2)return .301
   return .27
}
type Curve=(s:number,t:number)=>V3
function strip(g:Brush,f:Curve,m:number,n:number,maxT:number,across:number|V2,along:number,mat:number,pitch:number,relief:boolean,breakAt=0,lower=0,phase=0){
 const i0=g.count
 let previous:number[]=[],first=i0
 for(let j=0;j<=n;j++){
   // The side and front strips share all hip vertices, including the gable turn.
   const t=breakAt?j<=lower?j/lower*breakAt:mix(breakAt,maxT,(j-lower)/(n-lower)):j/n*maxT
   const row:number[]=[],begin=g.count
   let before:V3=[0,0,0],prior:V3=[0,0,0],end=0
   for(let i=0;i<=m;i++){
     const s=i/m*2-1
     const a=f(s,t)
     const u=sub(f(min(1,s+.005),t),f(max(-1,s-.005),t))
     const v=sub(f(s,min(maxT,t+.005)),f(s,max(0,t-.005)))
     const normal=unit(cross(u,v))
     const lateral=typeof across==='number'?(across===0?a[0]:a[2]):a[0]*across[0]+a[2]*across[1]
     const tileU=(lateral+phase)/(pitch*4)
     const axis:V3=normal[1]===0?[0,1,0]:normal
     if(relief){
       // Put the roll and its two spring lines on the already tessellated
       // sheet. Keep the hip vertices, the upturn and the valley cuts exact.
       const add=(p:V3,N:V3,k:number,gain:number)=>{
         const edge=Math.abs(k-Math.round(k-.5)-.5)
         const relief=clamp(1-edge/.234)*pitch*(j===0?.125:.213)*gain
         const i=g.vertex(p,N,mat,Tex.Roof,k*.25,along*t,1-.045*t)
         g.tileRise(i,relief)
         row.push(k)
       }
       if(i>0){
          for(let unit=Math.floor(end);unit<=4*tileU;unit++){
            for(const p of [.266,.5,.734]){
               const k=unit+p
               if(k<=end+.0005||k>=4*tileU-.0005)continue
               const f=(k-end)/(4*tileU-end)
               const weight=min(1,i===1?(k-end)*2:1,i===m?(4*tileU-k)*2:1)
               add(mix3(before,a,f),mix3(prior,axis,f),k,weight)
            }
          }
       }
       add(a,axis,tileU*4,i&&i<m?1:0)
       before=a;prior=axis;end=tileU*4
       continue
     }
     g.vertex(a,axis,mat,Tex.Roof,tileU,along*t,1-.045*t)
     if(j>0&&i>0){
       const k=i0+(j-1)*(m+1)+i-1
       g.face(k,k+1,k+m+2,k+m+1)
     }
   }
   if(relief&&j>0){
      // Each ring terminates on a different rafter. Tie matching runs
      // together, then triangulate the tapering ends under the hip crests.
      let left=0,right=0
      while(left<previous.length-1||right<row.length-1){
         if(right===row.length-1||left<previous.length-1&&previous[left+1]<=row[right+1]){
            g.face(first+left,first+left+1,begin+right);left++
         }else{
            g.face(first+left,begin+right+1,begin+right);right++
         }
      }
   }
   first=begin;previous=row
 }
}
function offset(a:V3,y:number):V3{return [a[0],a[1]+y,a[2]]}
function crest(g:Brush,a:V3,b:V3,size:number,level:Level,col:number,lime=false){
 if(level>0&&lime){
   const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],length=Math.hypot(x,z)||1
   g.stamp('cube',[(a[0]+b[0])/2,(a[1]+b[1])/2+size*.644,(a[2]+b[2])/2],
      [z*size*1.04/length,0,-x*size*1.04/length],[0,size*1.682,0],[x,y,z],col,Tex.Granite,size,length*.4)
   g.beam(offset(a,size*1.413),offset(b,size*1.413),size*.797,size*.543,0x898681,'wood',Tex.Granite)
 }else if(level>0){
   g.beam(offset(a,size*.41),offset(b,size*.41),size*1.13,size*1.42,col,'cube',Tex.Granite)
   g.beam(offset(a,size*1.18),offset(b,size*1.18),size*.98,size*.98,tint(col,1.08),'wood')
 }else{
   const dx=b[0]-a[0],dz=b[2]-a[2],k=size*.66/(Math.hypot(dx,dz)||1)
   const l:V3=[-dz*k,size*.85,dx*k],r:V3=[dz*k,size*.85,-dx*k]
   g.quad([a[0]+l[0],a[1]+l[1],a[2]+l[2]],[b[0]+l[0],b[1]+l[1],b[2]+l[2]],[b[0]+r[0],b[1]+r[1],b[2]+r[2]],[a[0]+r[0],a[1]+r[1],a[2]+r[2]],col)
 }
}
// A single lime fillet with a flat top and slightly rounded shoulders.
// Work in true horizontal arc length, so the seven feet of an upswept
// first roof never sit on the step between two ridge segments.
function procession(g:Brush,b:Building,f:Curve,s:number,sign:number,cut:number,count:number,size:number,lod:Level){
 const n=lod===2?19:7
 const path=[f(s,0)],dist=[0]
 const h=clamp(size*1.972,.347,.551),r=clamp(size*.655,.124,.187)
 const p=0xe5dcc5
 const cross=(a:V3,dx:number,dz:number)=>{
    const at=(u:number,v:number):V3=>[a[0]+dz*u,a[1]+v,a[2]-dx*u]
    const edge=r-.021
    return [at(r,-.064),at(r,h-.024),at(edge,h),at(-edge,h),at(-r,h-.024),at(-r,-.064)]
 }
 for(let j=1;j<=n;j++){
    const a=path[j-1],b=f(s,cut*j/n)
    path.push(b)
    dist.push(dist[j-1]+Math.hypot(a[0]-b[0],a[2]-b[2]))
 }
 const tangent=(j:number)=>{
    const a=path[max(0,j-1)],b=path[min(n,j+1)]
    const d=Math.hypot(a[0]-b[0],a[2]-b[2])||1
    return [(a[0]-b[0])/d,(a[2]-b[2])/d]
 }
 let prior:V3[]=[]
 for(let j=0;j<=n;j++){
    const [dx,dz]=tangent(j),row=cross(path[j],dx,dz)
    if(j){
       for(let i=0;i<5;i++)g.quad(prior[i],row[i],row[i+1],prior[i+1],p,Tex.Granite,
          (dist[j]-dist[j-1])*.491,(i%2?.021:.357),i===0?.815:.976,i===4?.834:1,dist[j-1]*.491)
    }
    if(!j||j===n){
       for(let q=1;q<5;q++)g.tri(row[0],row[q],row[q+1],p,Tex.Granite)
    }
    prior=row
 }
 if(lod!==2)return
 const length=dist[n],step=min(count===11?.656:.604,length/(count+1.67))
 const scale=min(1.035,step/.407,size/.202)
 const line=ridgeFigures(b,s,sign)
 for(let i=0;i<=count;i++){
   const dragon=i===count
   const pos=(.464+i+(dragon?.237:0))*step
   let j=1
   while(j<n&&dist[j]<pos)j++
   const a=path[j-1],u=path[j],l=dist[j]-dist[j-1]||1,t=(pos-dist[j-1])/l
   const angle=Math.atan2(a[0]-u[0],a[2]-u[2])
   const origin:V3=[mix(a[0],u[0],t),mix(a[1],u[1],t)+h,mix(a[2],u[2],t)]
   if(dragon){
      // The underside sits partly in the lime and follows the rising seat.
      origin[1]-=.017
      yongdu(g,b,origin,angle,step*1.761,'hip',true,(u[1]-a[1])/l)
   }else{
      const model=b.id==='근정전'||b.id==='경회루'?min(scale,1):scale
      japsang(g,line[i],origin,model,angle,(u[1]-a[1])/l,i)
   }
 }
}
function fascia(g:Brush,f:Curve,side:boolean,sign:number,segments:number,width:number,thickness:number,depth:number,level:Level,natural:boolean,hero:boolean,pitch:number,hall:Building,sweep=0,gable=false,phase=0){
 const t=thickness,under=natural?p.cedar:p.green,center=f(0,0)[1]
 const inner=(s:number):V3=>{
  const a=f(s,0)
  const dx=side?sign:gable?0:Math.sign(s)*Math.pow(Math.abs(s),3),dz=side?Math.sign(s)*Math.pow(Math.abs(s),3):sign
  const extent=depth+sweep*s**4
  return [a[0]-dx*extent,center-t*1.13+depth*.079+(a[1]-center)*.135,a[2]-dz*extent]
 }
 const rolls=level===2&&(hero||hall.rank>=2&&hall.tier!=='C'||hall.id==='만세문')
 const pattern=tilePattern(hall)
 if(rolls){
   // Match the pitch and phase of the channels in the curved roof sheet.
   // Interpolate along the *tessellated* edge so the roll never floats
   // above a bend in the eave, even at a sharply upturned corner.
   const axis=side?2:0,direction=side?-sign:sign
   let step=0,a=f(-1,0),b=f(-1+2/segments,0)
   const first=a[axis]+pitch*.166,outer=f(1,0)[axis]-pitch*.166
   for(let q=(Math.ceil((first+phase)/pitch-.5)+.5)*pitch-phase;q<outer;q+=pitch){
     while(q>b[axis]&&step<segments-1){
       step++;a=b;b=f((step+1)*2/segments-1,0)
     }
     const k=(q-a[axis])/(b[axis]-a[axis])
     const pos=mix3(a,b,k)
     const tangent=sub(b,a).map(d=>d*direction*pitch/(b[axis]-a[axis])) as V3
     const inwards=f((step+k)*2/segments-1,.05)
     const dy=inwards[1]-f((step+k)*2/segments-1,0)[1]
     const tilt=clamp(dy*.344/Math.max(.118,Math.abs(inwards[side?0:2]-pos[side?0:2])),-.06,.27)
     eaveTiles(g,pos,tangent,pitch,side?[sign*pitch,-tilt*pitch/.343,0]:[0,-tilt*pitch/.343,sign*pitch],
       pattern,direction>0?q+pitch>=outer:q-pitch<first-.0001)
   }
 }
 for(let i=0;i<segments;i++){
   const u=i*2/segments-1,v=(i+1)*2/segments-1
   const a=f(u,0),b=f(v,0),e=offset(a,-t),h=offset(b,-t)
   const span=width/segments
   const brow=rolls?-.168*pitch:0
   if(rolls)g.quad(offset(a,brow),offset(b,brow),b,a,0x313437)
   g.quad(e,h,offset(b,brow),offset(a,brow),rolls?(natural?p.cedar:p.red2):level?0xe9e5d6:p.cap,rolls?Tex.Wood:level>0?hero?Tex.TileEnd:Tex.Wadang:Tex.White,(b[side?2:0]-a[side?2:0])/(pitch*2),1,1,1,(a[side?2:0]+phase)/(pitch*2))
   if(level===0)continue
   const d=inner(u),c=inner(v)
   g.quad(e,h,c,d,natural?0xc19168:hero?0xd4b487:0x86a488,Tex.Wood,span/1.3,depth/1.3,1,.673)
   const e2=offset(e,-t*.54),h2=offset(h,-t*.54)
   g.quad(e2,h2,h,e,natural?p.cedar:0xe1e3c7,natural?Tex.Wood:Tex.Eave,span/1.6,1)
   if(level===2){
     g.beam(e2,h2,t*.36,t*.29,natural?p.cedar:p.rust)
     if(hero)g.beam(offset(a,-t*.818),offset(b,-t*.818),.049,.056,0xeee0bf)
   }
 }
 if(level===2){
   const n=Math.max(3,Math.round(width/(hero&&!natural?.304:hero?.337:.4)))
   const d=min(.258,t*(hero?1.091:.764))
   for(let k=0;k<n;k++){
     const frac=(k+.5)*2/n-1
     const e=f(frac,0),a=offset(e,-t*1.72),b=offset(inner(frac),-d*.1)
     if(hero&&!natural){
       g.beam(a,b,d,d,0xffffff,'doubleRafter')
       continue
     }
     g.beam(a,b,d*.81,d*.81,under,'rafter',Tex.Wood)
     const v=unit(sub(a,b))
     const c:V3=[a[0]+v[0]*.024,a[1]+v[1]*.024,a[2]+v[2]*.024]
     if(hero){
       g.beam(c,[a[0]-.036*v[0],a[1]-.036*v[1],a[2]-.036*v[2]],d*.88,d*.88,natural?0xe3c395:0xf1deac,'wood')
       g.beam([c[0]+v[0]*.017,c[1]+v[1]*.017,c[2]+v[2]*.017],a,d*.55,d*.55,natural?p.cedar:(k%2?p.red:p.deep),'wood')
       const eave2=mix3(a,b,.14)
       g.beam(offset(eave2,-d*.53),offset(b,-d*.66),d*.93,d*.93,natural?p.darkwood:p.deep,'rafter',Tex.Wood)
     }
   }
 }
}
// Lower hip slopes meet at a continuous, lifted corner curve. On a paljak roof the
// hips stop at the triangular gable; a ujingak slope runs all the way to the ridge.
export function roof(g:Brush,b:Building,spec:Roof,lod:Level){
 const style=spec.style||b.roof
 if(style==='none')return
 const {w,d,e,y,top,skirt,natural}=spec,hero=b.tier==='A',major=hero||b.rank>=2
 const paired=hero&&!(b.area==='건청궁'&&b.bracket==='plain'&&b.structure!=='gate')||!!b.survey?.daechong&&b.id!=='영사재'
 const matbae=style==='matbae',paljak=style==='paljak'&&!skirt
 const joints=matbae?b.survey?.roofJoints:undefined
 // A rectangular kitchen court uses one ridge per side. At a
 // right-angle return the ridge ends on the other centre line. Both
 // runs share the very same hip (outside) and valley (court side).
 const turns=b.survey?.roofTurns?.map((id,j)=>{
    if(!id)return null
    // The corner bay may belong to either wing. Locate the crossing
    // ridge in local coordinates even when the gallery runs backwards.
    const q=known(id)
    return {offset:(j?1:-1)*local(b,...q.center)[0]-w*.5,half:q.depth*.5}
 })
 const bend=(side:number,sign:number,t:number)=>{
    const turn=turns?.[side===-1?0:1]
    return turn?turn.offset-sign*(turn.half+e)*(1-t):0
 }
 const joint=(s:number)=>turns?.[s<0?0:1]||joints?.[s<0?0:1]||b.id==='일화문'&&s<0||b.id==='월화문'&&s>0
 const pitch=tilePitch(b)
 const phase=joints||turns?(Math.cos(b.orientation*rad)*b.center[0]-Math.sin(b.orientation*rad)*b.center[1])%(pitch*4):0
 const a=w*.5+(joints||turns?0:b.form==='library'?.776:matbae?Math.min(.8*e,b.structure==='corridor'||b.form==='inset'?.24:e):e),h=d*.5+e
 const cut=skirt?1:matbae?0:paljak?spec.gable??.464:1
 const inset=style==='samo'?a:skirt?Math.max(.24,a-skirt[0]*.5):matbae?0:Math.min(a*.75,h*(spec.inset??(paljak?.46:.89)))
 const height=top-y
 const scale=clamp((w+d)*.036,.37,1.3)
 const sweep=spec.sweep??b.survey?.sweep??(matbae?0:clamp(e*(hero?.165:.105),0,.521))
 const up=spec.up??b.survey?.up??clamp(Math.min(a,h)*(matbae?.042:skirt?.185:.115),matbae?.067:.15,Math.min(height*.55,1.85))
 const thick=clamp(.087+.041*e,.115,.291)
 const tile=hero?0x606976:b.structure==='wall'?p.tile:natural?0x676963:0x565e69
 const count=b.survey?.figurines??((hero||b.rank===3)&&!natural&&b.form!=='library'?(b.form==='stacked'||b.form==='arch'?7:5):0)
 const dragonEnds=b.id==='만춘전'||b.id==='천추전'||b.id==='비현각'
 const shore=b.area==='경회루'&&b.form==='wicket'
 const hipColor=shore?0x585757:b.form==='library'||dragonEnds?0x696f6c:count||major&&!natural?0xdddbc9:0x84847b
 const ridgeSize=joints||turns?(major?.18:.138):clamp(.088+.116*scale,.095,.255)*(hero?1.31:1)
 const ws=skirt?Math.max(.1,skirt[1]*.5):0
 const aAt=(t:number)=>a-inset*(skirt?Math.min(t,1):cut?Math.min(1,t/cut):0)
 const zAt=(t:number)=>mix(h,ws,t)
 // On 009/010 the hip climbs about 1.2 m from a lifted corner to
 // the gable foot. Most of the eave upturn dies out before the gable.
 const camberAt=(t:number)=>b.id==='경회루'?max(0,1-t/cut)**2+.392*t**3:1-(style==='samo'?1:.79)*t
 const hAt=(u:number,t:number)=>y+height*riseAt(t,spec.spring)+up*(.13*u*u+.87*u**4)*camberAt(t)
 const panel=(side:boolean,sign:number):Curve=>(u,t)=>{
   if(turns){
     const l=-a-bend(-1,sign,t),r=a+bend(1,sign,t)
     const lift=turns[u<0?0:1]&&sign===-1?.174*u**4*(1-t):0
     return [mix(l,r,(u+1)*.5),hAt(u,t)+lift,sign*zAt(t)]
   }
   const q=sweep*u**4*(cut?max(0,1-t/cut)**2:0)
   const x=(aAt(t)+q)*(side?sign:u),z=(zAt(t)+q)*(side?u:sign)
   return [x,hAt(u,t),z]
 }
 const m=turns?max(3,Math.ceil(w/2)):joints?2:lod===0?(major?6:4):lod===1?(major?12:6):(hero?28:paired?22:12)
 // Keep matching profiles even if adjacent parcels have different LOD.
 const n=joints||turns?5:lod===0?2:lod===1?4:hero?12:8
 const lower=max(1,Math.round(n*cut))
 const relief=lod===2&&hero&&!joints&&!turns
 for(const sign of [-1,1]){
   const f=panel(false,sign)
   strip(g,f,m,n,1,0,Math.hypot(h-ws,height)/(4.13*pitch),tile,pitch,relief,paljak?cut:0,lower,phase)
   fascia(g,f,false,sign,m,a*2,thick,e+.42,lod,!!natural,paired,pitch,b,sweep,matbae,phase)
   if(!matbae){
     const q=panel(true,sign)
     strip(g,q,m,lower,cut,1,Math.hypot(h,height)/(4.13*pitch),tile,pitch,relief)
     fascia(g,q,true,sign,m,h*2,thick,e+.42,lod,!!natural,paired,pitch,b,sweep)
   }
   for(const s of [-1,1]){
     if(turns?.[s===-1?0:1]&&sign===-1&&b.orientation%180===0){
       for(let i=0;i<n;i++)crest(g,f(s,i/n),f(s,(i+1)/n),ridgeSize*1.019,lod,hipColor)
       if(lod>0)g.beam(offset(f(s,0),-.089),offset(f(s,.37),-.506),.172,.193,p.deep)
     }
     if(!matbae){
       if(lod&&count)procession(g,b,f,s,sign,cut,count,ridgeSize,lod)
       else{
         const steps=lod===0?2:lod===1?4:9
         for(let i=0;i<steps;i++){
           const x=f(s,i*cut/steps),y1=f(s,(i+1)*cut/steps)
           crest(g,x,y1,ridgeSize*(i===0?1.23:1),lod,hipColor)
         }
       }
       if(lod>0){
         const a=f(s,0)
         if(count||dragonEnds)tosu(g,b,a,s,sign,thick,scale,lod===2)
         else{
            const end:V3=[a[0]+s*.094*scale,a[1]+.091*scale,a[2]+sign*.094*scale]
            g.beam(offset(a,-.053),end,ridgeSize*1.16,ridgeSize*1.06,major?0x83817a:p.cap,'wood')
         }
         const head=count||dragonEnds
         const start=offset(a,-thick*(head?1.43:1.11))
         g.beam(start,[a[0]-s*(e+.2+sweep),y-thick*1.76,a[2]-sign*(e+.2+sweep)],
            head?.196:thick*1.36,head?.242:thick*1.54,natural?p.darkwood:p.deep)
       }
     }
     if((matbae||paljak)&&!skirt&&!joint(s)){
        if(lod&&paljak&&(count||dragonEnds)){
           const [x,y,z]=f(s,cut)
           const thick=count?clamp(1.97*ridgeSize,.347,.551):ridgeSize*1.39
           const base=y+thick+(count?.129:0)
           const pz=z-sign*.221
           if(count)g.pin(x,y+thick*.5,pz,.287,thick+.26,.521,hipColor,Tex.Granite)
           yongdu(g,b,[x,base-.021,pz],sign>0?0:Math.PI,.579,'slope',lod===2)
        }
        const steps=lod===0?1:lod===1?3:6
        if(lod>0)for(let i=0;i<steps;i++){
          const q=f(s,mix(cut,1,i/steps)),r=f(s,mix(cut,1,(i+1)/steps))
          crest(g,q,r,ridgeSize*.95,lod,count?hipColor:major?0x807e75:p.tile,!!count)
          g.beam(offset(q,-thick*.8),offset(r,-thick*.8),thick*.97,thick*1.14,natural?p.cedar:p.red2)
        }
     }
   }
   if((matbae||paljak)&&b.form!=='library'&&!joint(sign)){
     const x=sign*(aAt(1)-Math.min(.17*e,.37)),base=hAt(0,cut)-thick*.46,v=Math.max(.12,zAt(cut))
     const peak=hAt(1,1)-.1
     const c=natural?0xa1754e:paljak?0xc97552:0xe3ceaf
     const fret=b.id==='태원전'
     if(fret)g.tri([x,base,v],[x,base,-v],[x,peak,0],0xfff9f7,Tex.Maze,v*1.392,(peak-base)*.696)
     else g.tri([x,base,v],[x,base,-v],[x,peak,0],c,Tex.Wood,v/2,(peak-base)/2)
     if(lod>0){
       g.pin(x,base-.08,0,.22,.32,v*2.08,natural?p.darkwood:p.red2)
       g.pin(x+sign*.04,(peak+base)/2,0,.15,peak-base,.17,natural?p.darkwood:p.red2)
       if(!fret&&lod===2)for(let j=1;j<Math.floor(v/.4);j++){
         const u=j*.38,ht=(peak-base)*(1-u/v)
         for(const dir of [-1,1])g.pin(x+sign*.048,base+ht*.5,dir*u,.055,ht,.035,natural?p.umber:p.red2)
       }
     }
   }
 }
 if(!skirt&&spec.ridge!==false){
   const w2=aAt(1),s=lod===0?2:lod===1?6:14
   const point=(i:number):V3=>{
     const u=i/s*2-1
     if(turns)return [mix(-w2-bend(-1,1,1),w2+bend(1,1,1),i/s),top,0]
     return [u*(w2+(joints?0:.07)),hAt(u,1)+up*.118*Math.pow(u,8),0]
   }
   // The end of the lime ridge fits inside the mortise. Extending
   // a uniform strip to the gable would bury the relief on both faces.
   const full=b.id==='근정전'||b.id==='경회루'
   const stop=count&&lod?s*.5*(full?.762:.393)/w2:0
   const tip=(i:number)=>point(clamp(i,joint(-1)?0:stop,joint(1)?s:s-stop))
   for(let i=0;i<s;i++){
      const a=tip(i),c=tip(i+1)
      if(b.form==='library'&&lod){
         // Four courses of overlapping grey tile with a narrow roll.
         for(let j=0;j<4;j++){
            const y=.039+j*.071
            const half=.169+.005*(j%2)
            g.stamp('cube',[(a[0]+c[0])*.5,(a[1]+c[1])*.5+y,0],
               [c[0]-a[0],c[1]-a[1],0],[0,.067,0],[0,0,half*2],j%2?0x525456:0x666768,Tex.Granite)
         }
         g.beam(offset(a,.293),offset(c,.293),.186,.151,0x636468,'wood')
      }else if(Math.abs(c[0]-a[0])>.003)crest(g,a,c,ridgeSize*(count?full?1.209:1.019:1.31),lod,hipColor,!!count)
   }
   if(lod>0&&b.form!=='library')for(const side of [-1,1]){
     if(joint(side))continue
     const q=point(side===1?s:0)
     const x=q[0],z=q[2],ht=.39*scale
     if(shore){
        yongdu(g,b,[x-side*.077,q[1]+ridgeSize*1.911,z],side*Math.PI/2,.317,'top',lod===2)
        continue
     }
     if(dragonEnds){
        yongdu(g,b,[x-side*.154,q[1]+ridgeSize*2.016,z],side*Math.PI/2,.486,'top',lod===2)
        continue
     }
     if(count)chwidu(g,b,q,side,ridgeSize,lod===2)
     else g.beam([x-side*.25*scale,q[1]+.109,z],[x+side*.182*scale,q[1]+ht,z],
        ridgeSize*1.267,ridgeSize*1.314,major?p.cap:0x777771)
   }
 }
 if(lod>0)g.floor(0,y-thick*.315,0,matbae?2*a:w+.242,d+.242,natural?0x70432c:0x2b453d,Tex.Wood,w*.35,d*.38)
}
// Polygonal pavilions have one curved face and one raised hip per facet.
export function radialRoof(g:Brush,b:Building,y:number,apex:number,r:number,n:number,lod:Level){
 const spring=b.survey?.corner?b.survey.corner-y:r*.107
 const rafters=b.survey?.buyeon
 const start=n===8?Math.PI/8:0,steps=lod===0?2:lod===2&&b.tier==='A'?12:6
 // The diagonal hips share an endpoint. Pull the middle of each eave
 // inwards along the facet normal so the tile widths remain uniform.
 const camber=(s:number)=>rafters?s*s*(.629+.371*s*s):s**4
 for(let k=0;k<n;k++){
   const p0=k*tau/n+start,p1=p0+tau/n
   const f:Curve=(s,t)=>{
     const u=(s+1)*.5
     const h=y+(apex-y)*riseAt(t)+spring*camber(s)*(1-t)
     const bow=(rafters?.sweep??0)*(1-s*s)*(1-t)**2
     return [r*mix(Math.cos(p0),Math.cos(p1),u)*(1-t)-cx*bow,h,r*mix(Math.sin(p0),Math.sin(p1),u)*(1-t)-sz*bow]
   }
   const angle=(p0+p1)*.5,cx=Math.cos(angle),sz=Math.sin(angle)
   const width=2*r*Math.sin(Math.PI/n),count=Math.max(3,Math.round(width/tilePitch(b)))
   const pitch=width/count,offsetU=width*.5
   strip(g,f,steps,steps,1,[-sz,cx],Math.hypot(r,apex-y)/(pitch*4.13),0x59646c,pitch,lod===2&&b.tier==='A',0,0,offsetU)
   const withEnds=lod===2&&b.id!=='육우정'
   if(withEnds){
      for(let i=0;i<count;i++){
         const q=(i+.5)/count*steps,j=Math.floor(q)
         const a=f(j*2/steps-1,0),d=f((j+1)*2/steps-1,0),base=mix3(a,d,q-j)
         const tilt=clamp((f(q*2/steps-1,.063)[1]-base[1])*.284/(r*.063),-.05,.21)
         eaveTiles(g,base,[sz*pitch,(a[1]-d[1])*steps/count,-cx*pitch],pitch,[cx*pitch,-tilt*pitch/.285,sz*pitch],tilePattern(b),i===0)
      }
   }
   for(let j=0;j<steps;j++){
     const a=f(j*2/steps-1,0),c=f((j+1)*2/steps-1,0)
     const brow=withEnds?-.167*pitch:0
     if(withEnds)g.quad(offset(a,brow),offset(c,brow),c,a,0x313437)
     g.quad(offset(a,-.17),offset(c,-.17),offset(c,brow),offset(a,brow),withEnds?0x56332a:0xd7d6cf,withEnds?Tex.Wood:Tex.TileEnd,count/(2*steps),1,1,1,j*count/(2*steps))
     if(lod&&rafters){
       const pa=j*2/steps-1,pb=(j+1)*2/steps-1
       const start=(p:number,q:V3)=>offset(q,-.252+(rafters.up-spring)*camber(p))
       const l=start(pa,a),h=start(pb,c)
       g.quad(l,h,offset(c,-.163),offset(a,-.163),0xfff1d5,Tex.Eave,3/steps,1,1,1,3*j/steps)
       g.tri([0,y-.411,0],offset(l,.034),offset(h,.034),0xffe4b5,Tex.Wood,1,2.1)
       g.beam(l,h,.033,.041,p.rust)
     }else if(lod>0){
       g.beam(offset(a,-.25),offset(c,-.25),.21,.19,p.green)
       const q=f((j+.5)*2/steps-1,0)
       g.beam(offset(q,-.337),[q[0]*.57,y-.681,q[2]*.57],.125,.125,b.survey?.shaftRadius?p.green:p.red2,'wood')
     }
     crest(g,f(1,j/steps),f(1,(j+1)/steps),.139,lod,0x99998d)
   }
   if(lod&&rafters){
      // Hyangwonjeong, details 043–047. The line of fly rafters is
      // shallower than the curve of the roof above the corner timbers.
      const out=(s:number)=>{
         const a=f(s,0),u=rafters.span/width
         return [a[0]+(1-u)*s*width*.5*sz,y-.272+camber(s)*rafters.up,a[2]-(1-u)*s*width*.5*cx] as V3
      }
      for(let j=1;j<=rafters.count;j++){
         const s=j*2/(rafters.count+1)-1
         const a=out(s),d=.119
         const end:V3=[cx*2.492-sz*s*1.431,y-.413,sz*2.492+cx*s*1.431]
         if(lod===2)g.beam(a,end,d,d,0xffffff,'doubleRafter')
         else g.beam(a,end,d,d,0x358064,'wood')
      }
      const q=f(1,0),dx=Math.cos(p1),dz=Math.sin(p1)
      mangwa(g,q[0]+dx*.058,q[1]-.033,q[2]+dz*.058,Math.PI/2-p1,lod===2)
      const end:V3=[dx*2.791,y-.469,dz*2.791]
      g.beam(offset(q,-.38),end,.221,.255,0xd0fff1,'cube',Tex.Meoricho)
      g.beam(offset(q,-.267),[dx*3.424,y-.172,dz*3.424],.185,.286,0x367c5a)
      const a=offset(q,-.369)
      g.pin(a[0]+dx*.054,a[1],a[2]+dz*.054,.234,.316,.077,0xffffff,Tex.ArmTip,1,1,Math.PI/2-p1)
   }else if(lod&&b.tier==='A'){
     for(let j=0;j<steps;j++){
       const a=f(j*2/steps-1,0),c=f((j+1)*2/steps-1,0)
       g.tri([0,y-1.038,0],offset(a,-.226),offset(c,-.226),p.green,Tex.Beam,2,2)
       const p1=f(j*2/steps-1,0),start=offset(p1,-.34)
       g.beam(start,[p1[0]*.933,p1[1]-.377,p1[2]*.933],.131,.135,0xe2e3c1,'wood')
     }
   }else g.tri([0,y-.77,0],offset(f(-1,0),-.17),offset(f(1,0),-.17),p.green,Tex.Beam,2,2)
 }
 if(lod>0&&!b.survey?.finialBase){
  g.part(lod===2?towerPot.near:towerPot.far,0,apex-.154,0,.817,.918,.817,0xffffff)
 }
}
