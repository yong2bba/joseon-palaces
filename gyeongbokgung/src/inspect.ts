// Loaded only by the local verification suite with ?test. The same controls,
// collision solver, camera and renderer are used during a fixed-time replay.
import * as THREE from 'three'
import {templateGeometries} from './render/brush'
import {sample,bench} from './benchmark'
import type {PalaceWalk} from './main'
import {path} from './routes'
import {get} from './input'
import {stride} from './actor/limbs'
import {start,type Visit} from './walk'
import {visits} from './stops'
import {known,at,rad,type V2,type V3} from './plan'

export function install(world:PalaceWalk){
  const {walk:w,estate,ui,palace,actor,camera}=world
  function state(){
    return {
      pos:w.position(),yaw:w.yaw,heading:w.heading,tilt:w.tilt,range:w.range,height:w.ground,distance:w.distance,motion:w.motion,
      clock:w.time,zoom:w.zoom,cut:w.cut,eye:camera.position.toArray(),cameraSafe:estate.eye(w.pivot(),camera.position.toArray()),
      label:ui.label.id,name:ui.label.name,paused:ui.paused,keys:ui.controls.read(),
      ...world.last,...palace.stats(),memory:world.renderer.info.memory,
      synchronous:{palace:palace.synchronous,groves:world.groves.synchronous}
    }
  }
  function visit(v:Visit|string=start,draw=true){
    const target=typeof v==='string'?visits.find(k=>k.id===v)!:v
    if(!target)throw new Error('방문 지점 없음 '+v)
    w.visit(target)
    if(draw)world.render(true)
    else {w.camera(camera,true);ui.draw(true)}
    return state()
  }
  function advance(t:number,draw=true){
    world.step(t)
    if(draw)world.render()
    else {w.camera(camera);ui.draw(true)}
    return state()
  }
  async function jump(id:string){
    const v=visits.find(k=>k.id===id)
    if(!v)throw Error('방문 지점 없음 '+id)
    const ok=await world.prepare(v.x,v.z,new AbortController().signal,()=>{})
    if(!ok)throw Error('이동 취소 '+id)
    return visit(v)
  }
  async function settle(){
    let count=1
    while(!world.prefetch()){
      await new Promise(requestAnimationFrame)
      count++
    }
    return count
  }
  function view(p:V3,aim:V3,fov=54,show=false,overview=0){
    const asp=camera.aspect
    const d=overview*.5
    const lens=d?new THREE.OrthographicCamera(-d,d,d/asp,-d/asp,1,5500):new THREE.PerspectiveCamera(fov,asp,.042,3770)
    lens.position.set(...p)
    lens.lookAt(...aim);lens.updateMatrixWorld()
    actor.group.visible=show
    world.draw(lens,true,!!d)
    return state()
  }
  function hall(id:string,offset=0,dist=42,h=2.42,look=8,fov=52){
    const b=known(id),[x,z]=at(b,offset,dist)
    const [dx,dz]=b.center
    w.x=x;w.z=z;w.y=-6
    return view([x,h,z],[dx,look,dz],fov)
  }
  function figure(angle=0,dist=3,tilt=1.13,y=.96,fov=40,phase=0,motion=0,orientation=0){
    w.visit({x:0,z:-224,yaw:orientation})
    w.time=0;w.gait=w.distance=phase*stride;w.motion=motion
    const a=angle*rad-orientation
    return view([w.x+Math.sin(a)*dist,tilt,w.z+Math.cos(a)*dist],[w.x,y,w.z],fov,true)
  }
  function device(){
    const gl=world.renderer.getContext(),debug=gl.getExtension('WEBGL_debug_renderer_info')
    return {gpu:debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),
      width:gl.drawingBufferWidth,height:gl.drawingBufferHeight,samples:gl.getParameter(gl.SAMPLES),
      webgl:gl.getParameter(gl.VERSION),browser:navigator.userAgent}
  }
  function profile(){
    const frustum=new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    const stats=new Map<string,{bytes:number,calls:number,triangles:number}>()
    const seen=new Set<ArrayBufferLike>()
    const info=(key:string)=>{
       if(!stats.has(key))stats.set(key,{bytes:0,calls:0,triangles:0})
       return stats.get(key)!
    }
    world.scene.traverse(o=>{
      if(!(o instanceof THREE.Mesh))return
      let p:THREE.Object3D|null=o,visible=true
      while(p&&p!==world.scene){visible=visible&&p.visible;if(p.parent===world.scene)break;p=p.parent}
      const key=p===actor.group?'인물':p===palace.group?o.parent!.name:p?.name||'기타'
      const k=info(key)
      const g=o.geometry
      for(const a of [g.index,...Object.values(g.attributes),o instanceof THREE.InstancedMesh?o.instanceMatrix:null])if(a?.array&&!seen.has(a.array.buffer)){
         seen.add(a.array.buffer)
         k.bytes+=a.array.byteLength
      }
      if(visible&&(!o.frustumCulled||frustum.intersectsObject(o))){
         const n=(g.index?g.index.count:g.attributes.position.count)*(o.count||1)/3
         k.calls++;k.triangles+=n
         info('부재 '+o.name.split(' · ').at(-1)).triangles+=n
      }
    })
    return [...stats.entries()].sort((a,b)=>b[1].triangles-a[1].triangles)
  }
  // Count JS typed-array backing stores only once, even where an
  // instanced template is shared by several parcels. No VRAM estimate.
  function resources(){
    const sizes:Record<string,number>={}
    const attribute:Record<string,number>={},images:Record<string,number>={}
    const seen=new Set<ArrayBufferLike>()
    function add(category:string,name:string,a?:ArrayBufferView){
       if(!a||seen.has(a.buffer))return
       seen.add(a.buffer)
       const n=a.buffer.byteLength
       sizes[category]=(sizes[category]||0)+n
       const parts=category==='images'?images:attribute
       parts[name]=(parts[name]||0)+n
    }
    const mat=new Set<THREE.Material>()
    const count=(root:THREE.Object3D,name:string)=>root.traverse(obj=>{
       if(!(obj instanceof THREE.Mesh))return
       const geo=obj.geometry as THREE.BufferGeometry
       add(name,'index',geo.index?.array)
       for(const [key,a] of Object.entries(geo.attributes))add(name,key,a.array)
       if(obj instanceof THREE.InstancedMesh)add(name,'instances',obj.instanceMatrix.array)
       for(const m of Array.isArray(obj.material)?obj.material:[obj.material])mat.add(m)
    })
    count(world.actor.group,'actor')
    count(world.groves.group,'groves')
    for(const group of world.groves.standby())count(group,'grovesStandby')
    count(world.sky.group,'sky')
    count(world.water.mesh,'water')
    count(world.site,'site')
    for(const c of palace.cells){
       if(c.active)count(c.active.group,'level'+c.active.level)
    }
    for(const c of palace.cells)for(const v of c.versions.values()){
       if(v!==c.active)count(v.group,v.level?'standby':'distant')
    }
    // Workers populate the shared cache before distant cells are visited.
    // Include buffers even when no resident instance currently references them.
    for(const geo of templateGeometries()){
       add('templates','index',geo.index?.array)
       for(const [name,a] of Object.entries(geo.attributes))add('templates',name,a.array)
    }
    for(const m of mat)if(m instanceof THREE.ShaderMaterial){
       for(const [name,u] of Object.entries(m.uniforms)){
          const val=u.value
          if(val instanceof THREE.Texture)add('images',name,val.image?.data)
       }
    }
    const bytes=Object.values(sizes).reduce((a,b)=>a+b,0)
    return {bytes,sizes,attribute,images,retained:palace.stats().cached,...world.renderer.info.memory}
  }
  const test={
    state,advance,visit,jump,settle,view,hall,figure,device,profile,start,visits,resources,
    sample:(name:string,seconds:number,frames:number,move:boolean,pan=false)=>sample(world,name,seconds,frames,move,pan),
    get ids(){return palace.ids()},
    aim:(yaw:number,tilt?:number,zoom?:number)=>w.aim(yaw,tilt,zoom),
    path:(target:V2)=>path(estate,[w.x,w.z],target),
    blocked:(x:number,z:number,height?:number)=>estate.blockedBy(x,z,undefined,height),
    ground:(x:number,z:number,height?:number)=>estate.walkY(x,z,undefined,height),
    hud:(on=true)=>get('hud').classList.toggle('off',!on),
    jpeg:()=>world.renderer.domElement.toDataURL('image/jpeg',.942),
    png:()=>world.renderer.domElement.toDataURL('image/png')
  }
  Object.assign(window,{palaceTest:test})
  if(new URLSearchParams(location.search).get('test')==='bench')void bench(world,visit,device)
}
