import {at,type Building,type V3} from '../plan'
import {gradeAt} from '../land'
import {bridge} from '../sections'
import type {Brush} from './brush'
import {paint as p,tint,Tex} from './paint'
import type {Level} from './roofs'

// A plank walk on twin stringers. The tall spans east of the garden
// cross a ravine. Carry each pile down to the local bed, not just to
// the datum of the abutments. The painter provides no pile dimensions.
export function timberBridge(g:Brush,b:Building,lod:Level){
  const {width:w,length:d,surface}=bridge(b)
  const tall=b.form==='trestle',bays=b.bays[1],half=d*.5,edge=w*.5-.118
  const bars=tall?[-edge,-edge*.337,edge*.337,edge]:[-edge,edge]
  const go=d/bays,wood=0x745039,oak=0x956340
  const point=(x:number,z:number,h=0):V3=>[x,surface(z)+h,z]
  for(let j=0;j<bays;j++){
     const u=j*go-half,v=u+go
     const count=lod===2?Math.ceil(go/.332):lod?3:1
     const pitch=go/count
     for(let k=0;k<count;k++){
        const a=u+k*pitch,t=a+pitch,y=surface(a),h=surface(t)
        const hue=tint(0xb58b60,.955+.043*Math.cos(j*7.48+k*3.668))
        g.stamp('cube',[0,(y+h)*.5-.05,(a+t)*.5],[w,0,0],[0,.1,0],[0,h-y,pitch-(lod===2?.006:0)],hue,Tex.Wood,w*.457,.279)
        if(lod===2)for(const s of [-1,1])g.pin(s*edge,(h+y)*.5+.002,(a+t)*.5,.036,.005,.031,p.darkwood)
     }
     for(const x of bars)g.beam(point(x,u,-.186),point(x,v,-.186),.191,.201,wood,'cube',Tex.Wood)
     if(j){
       const h=surface(u)-.381
       g.pin(0,h,u,w+.037,.212,.283,oak,Tex.Wood,1.33)
       for(const s of [-1,1]){
          const x=s*(edge-.083)
          const base=Math.min(gradeAt(at(b,x,u))-g.datum-(tall?.12:.841),h-.327)
          g.beam([x,h,u],[x*1.09,base,u],.225,.225,wood,'wood',Tex.Wood,1,1.81)
          if(tall){
            g.part('oct',x*1.09,base+.094,u,.514,.533,.485,p.granite,Tex.Granite)
            g.beam([x,h-.065,u],[-x,base+.145,u+s*.122],.15,.151,oak,'cube',Tex.Wood)
            if(j>1&&lod)g.beam([x,h-.196,u],[x*1.05,h-.715*(h-base),u-go],.144,.151,oak,'cube',Tex.Wood)
          }
       }
     }
     if(!tall)continue
     for(const s of [-1,1]){
        const x=s*edge
        for(let i=0;i<=2;i++){
          if(!i&&j)continue
          const z=u+go*i/2
          g.pin(x,surface(z)+.417,z,.132,1.091,.131,wood,Tex.Wood)
          if(lod)g.pin(x,surface(z)+.971,z,.151,.045,.147,0x583a2d)
        }
        for(const h of [.365,.836])g.beam(point(x,u,h),point(x,v,h),.095,.112,oak,'cube',Tex.Wood)
     }
  }
}
