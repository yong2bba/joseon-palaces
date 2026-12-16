import * as THREE from 'three'
import {clamp,tau} from '../plan'
import {makeHead} from './head'
import {makeCoat,train} from './dress'
import {makeLeg,sleeves,stride,type Footing} from './limbs'

export class Yangban {
  group=new THREE.Group()
  private body=new THREE.Group()
  private hat:THREE.Group
  private left:ReturnType<typeof makeLeg>
  private right:ReturnType<typeof makeLeg>
  private arms:ReturnType<typeof sleeves>[]
  private coat:ReturnType<typeof train>
  constructor(mat:THREE.ShaderMaterial){
    this.group.name='선비'
    this.body.name='상체'
    this.hat=makeHead(mat)
    this.left=makeLeg(mat,-1)
    this.right=makeLeg(mat,1)
    this.arms=[sleeves(mat,-1),sleeves(mat,1)]
    this.coat=train(mat)
    this.body.add(makeCoat(mat),this.hat,...this.arms.map(k=>k.mesh))
    this.group.add(this.body,this.coat.mesh,...this.left.meshes,...this.right.meshes)
    this.group.traverse(mesh=>mesh.layers.enable(2))
    this.pose(0,0,0)
  }
  pose(time:number,distance:number,motion:number,surface?:Footing,scale=1,dip=0){
    const theta=distance*tau/stride,weight=clamp(motion)
    const t=theta/tau,c=Math.cos(theta),s=Math.sin(theta)
    const idle=Math.sin(time*1.98)*.0036*(1-weight)
    const sway=.0246*weight*s
    const left=this.left.step(t,weight,surface,scale),right=this.right.step(t,weight,surface,scale)
    const settle=Math.max(-.079,Math.min(0,left.ankle-.085,right.ankle-.085)*.563)
    // A nearly straight supporting leg at rest. During double support
    // the hips descend enough to reach the heel without stretching a leg.
    const bob=-.0235*weight*Math.cos(2*theta)-.035*weight+settle-dip
    const l=this.left.pose(left,bob,sway),r=this.right.pose(right,bob,sway)
    this.body.position.set(sway,bob+idle,0)
    this.body.rotation.set(.037*weight+.0032*Math.sin(time)+1.58*dip,.057*c*weight,.0104*s*weight)
    // Rotation about the waist instead of the soles.
    this.body.position.z=-this.body.rotation.x*1.046
    this.body.position.x+=this.body.rotation.z*1.05
    this.coat.mesh.position.set(sway*.79,bob+idle*.701,0)
    this.coat.mesh.rotation.y=-.039*c*weight
    this.coat.animate(theta,weight,time,l,r)
    this.body.updateMatrix();this.coat.mesh.updateMatrix()
    this.arms[0].animate(c,weight,time,s,this.body,this.coat)
    this.arms[1].animate(-c,weight,time,-s,this.body,this.coat)
    this.hat.rotation.y=-.038*c*weight+.075*Math.sin(time*.73)*(1-weight)
    this.hat.rotation.x=-.026*weight+.013*Math.sin(time*1.78)+1.15*dip
    this.hat.rotation.z=-this.body.rotation.z*.75
  }
  contacts(points:THREE.Vector3[]){
    // The figure shadow pass has updated each shoe's world transform.
    const left=this.left.meshes[2].matrixWorld,right=this.right.meshes[2].matrixWorld
    points[0].set(0,-.087,-.043).applyMatrix4(left)
    points[1].set(-.009,-.086,.141).applyMatrix4(left)
    points[2].set(0,-.087,-.043).applyMatrix4(right)
    points[3].set(.009,-.086,.141).applyMatrix4(right)
  }
  move(x:number,y:number,z:number,direction:number){
    this.group.position.set(x,y,z);this.group.rotation.y=Math.PI-direction
  }
}
