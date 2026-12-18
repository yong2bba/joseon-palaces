import {entrance} from './edition'
import * as THREE from 'three'
import {clamp,mix,smoothstep,turn,rad,type V3} from './plan'
import type {Estate} from './navigation'

export type Keys={forward:number,right:number,turn:number,fast:boolean}
const {sin,cos,exp,atan2,abs,min,max}=Math
export type Visit={x:number;z:number;yaw:number;tilt?:number;zoom?:number;facing?:number}
export const start:Visit=entrance.start
const follow=(a:number,b:number,rate:number,dt:number)=>a+turn(b-a)*(1-exp(-rate*dt))

export class Walk{
  x=0;z=0;ground=0;y=0
  heading=0;time=0;distance=0;motion=0
  gait=0;strideScale=1
  yaw=0;tilt=0;zoom=4.87;zoomTarget=4.87
  range=5;cut=false
  private zoomSpeed=13
  private lastAmount=0
  private bearing=0
  private holding=0
  private auto=0
  private ahead=0
  private recenter=false
  private moving=false
  private lastAxis=0
  private arm=6
  private age=0
  constructor(readonly estate:Estate){
    this.visit(start)
  }
  visit(v:Visit){
    const h=this.estate.walkY(v.x,v.z)
    if(!Number.isFinite(h))throw Error('통행 불가 '+v.x+', '+v.z+' · '+this.estate.blockedBy(v.x,v.z))
    this.x=v.x;this.z=v.z;this.y=this.ground=h
    this.aim(v.yaw,v.tilt??.003,v.zoom??4.87)
    this.heading=v.facing??v.yaw
    this.auto=this.holding=this.motion=this.gait=0
    this.strideScale=1
    this.moving=false
    this.recenter=false;this.arm=100
  }
  aim(yaw:number,tilt=this.tilt,zoom=this.zoomTarget){
    this.bearing=this.yaw=yaw
    this.tilt=clamp(tilt,-1.535,1.08)
    this.zoom=this.zoomTarget=clamp(zoom,2.12,8.4)
    this.auto=this.holding=0
    this.recenter=false
  }
  orbit(dx:number,dy:number){
    this.yaw+=dx
    this.bearing+=dx
    this.tilt=clamp(this.tilt+dy,-1.535,1.08)
    this.auto=0;this.holding=0;this.recenter=false
  }
  frame(){
    this.recenter=true
    this.zoomTarget=start.zoom!
  }
  magnify(factor:number){this.zoomTarget=clamp(this.zoomTarget*factor,2.12,8.4)}
  update(delta:number,keys:Keys){
    if(delta<0)return
    const input=!!(keys.forward||keys.right),axis=keys.forward*3+keys.right
    // Direction is latched on key-down, so a long held side arrow can turn the
    // trailing camera without steering the walker in a circle.
    if(!input){
      this.bearing=this.yaw
      this.holding=0
    }else if(!this.moving||this.lastAxis!==axis){
      if(!this.moving||this.holding>.76)this.bearing=this.yaw
      this.holding=0
      this.recenter=false
    }
    this.lastAxis=axis;this.moving=input
    if(keys.turn)this.orbit(delta*keys.turn*1.85,0)
    let moved=0
    if(input){
      const dir=this.bearing+atan2(keys.right,keys.forward)
      // Short steps on stairs. Sampling both ways also keeps the trailing
      // foot clear of the last riser as the walker steps onto a landing.
      const sx=sin(dir),sz=-cos(dir)
      const grade=(s:number)=>{
        const h=abs(this.estate.floorAt(this.x+sx*s,this.z+sz*s,undefined,this.ground)-this.ground)
        return h>.524?0:h
      }
      const near=max(grade(.45),grade(-.45),grade(.68),grade(-.68))
      const far=max(grade(.97),grade(-.97))
      const rise=max(near,far*.56)
      const scale=1-.588*smoothstep(.092,.248,rise)
      this.strideScale=mix(scale,this.strideScale,exp(-delta*15))
      const speed=(keys.fast?3.02:1.73)*mix(.103,1,this.strideScale)
      const amount=speed*delta
      const [x,h,z]=this.estate.move(this.x,this.z,this.ground,amount*sin(dir),-amount*cos(dir))
      moved=Math.hypot(this.x-x,this.z-z)
      this.distance+=moved
      this.gait+=moved/this.strideScale
      this.heading=follow(this.heading,dir,14,delta)
      this.x=x;this.z=z;this.ground=h
      if(!keys.turn)this.holding+=delta
      if(this.holding>.688&&moved>.0001&&abs(turn(dir-this.yaw))>.002)this.yaw=follow(this.yaw,dir,3.46,delta)
    }
    if(this.recenter){
      this.yaw=follow(this.yaw,this.heading,8,delta)
      this.tilt=mix(.006,this.tilt,exp(-10*delta))
      if(abs(turn(this.heading-this.yaw))<.002&&abs(this.tilt)<.008)this.recenter=false
    }
    const walking=moved>delta*.121
    this.motion=mix(walking?1:0,this.motion,exp(-(walking?16.1:9.1)*delta))
    if(this.motion<.0002)this.motion=0
    this.y=mix(this.ground,this.y,exp(-delta*28))
    this.time+=delta
    this.age+=delta
    this.zoom=mix(this.zoomTarget,this.zoom,exp(-delta*this.zoomSpeed))
  }
  footing(){
    const {x,y,z,heading,estate}=this,sn=sin(heading),cs=cos(heading)
    return (u:number,v:number)=>estate.floorAt(x-cs*u+sn*v,z-sn*u-cs*v,undefined,this.ground)-y
  }
  position():V3{return [this.x,this.y,this.z]}
  pivot():V3{return [this.x,this.y+1.412,this.z]}
  camera(camera:THREE.PerspectiveCamera,snap=false){
    const F=rad*camera.fov/2,T=Math.tan(F)
    const d=this.zoom
    const base=.907+d*T*.372
    const [x,y,z]=this.position()
    // When looking high overhead, draw the boom back to eye level so that
    // a ceiling can be inspected while standing directly under it.
    const up=smoothstep(.438,.935,-this.tilt)
    const hor=d*cos(this.tilt)*(1-up)
    const to:V3=[x-hor*sin(this.yaw),y+mix(max(.279,base+sin(this.tilt)*d),1.544,up),z+hor*cos(this.yaw)]
    const from=this.pivot()
    const allowed=this.estate.eye(from,to)
    const maxD=allowed*d
    this.arm=snap||this.arm>maxD?maxD:mix(maxD,this.arm,exp(-this.age*6.1))
    this.age=0
    const f=clamp(this.arm/d)
    let u=mix(x,to[0],f),v=mix(from[1],to[1],f),w=mix(z,to[2],f)
    // Test the actual frame, including a shortened boom on a rising stair.
    const safe=this.estate.eye(from,[u,v,w])
    u=mix(x,u,safe);v=mix(from[1],v,safe);w=mix(z,w,safe)
    camera.position.set(u,v,w)
    const len=hor*f*safe
    const lift=f<.995&&this.arm>1.12?Math.atan2(v-y-1.144,len)-.216:0
    camera.rotation.set(-mix(this.tilt,lift,clamp((.794-f)*1.7)), -this.yaw,0,'YXZ')
    this.range=this.arm*safe*(1-up)
    this.cut=this.range<(this.cut?1.53:1.338)
    if(this.cut)camera.rotation.x=-this.tilt
    camera.updateMatrixWorld()
    return !this.cut
  }
}
