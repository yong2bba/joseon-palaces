import {buk} from '../edition'
import * as THREE from 'three'
import {clamp,random,smoothstep,tau} from '../plan'
import {streams,waterShapes} from '../sections'
import {skyFn,sun,type Daylight} from './light'
import {Brush} from './brush'
import {Tex} from './paint'
import {lakeLevel,banquetPond} from '../sections'
import {waterBody,waterLevel,river,banquetShore,geumcheon,shore,streamLevel,surface,waterHeight} from './site'
import {hyangwonIsland} from './lotus'

// Tile a band-limited superposition of directional waves. Store horizontal
// slopes, not heights, for two differently travelling wave trains.
function waves(){
  const n=256,out=new Uint8Array(n*n*2),randomWave=random(2011)
  const x=new Float32Array(n*n),z=new Float32Array(n*n)
  // The phase depends on a signed integer. Cache exact cosine values
  // (including the original argument, without modulo or quantisation).
  const phase=new Float64Array(2*n*61)
  for(let j=0;j<51;j++){
    const a=(randomWave()-.5)*2.94+.38,k=5+randomWave()**2*57
    const dx=Math.round(Math.sin(a)*k),dz=Math.round(Math.cos(a)*k),phi=randomWave()*tau
    const w=(.4+randomWave())*(.105-k*.00086)
    const lo=(Math.min(dx,0)+Math.min(dz,0))*(n-1)
    const hi=(Math.max(dx,0)+Math.max(dz,0))*(n-1)
    for(let t=lo;t<=hi;t++)phase[t-lo]=w*Math.cos(tau/n*t+phi)
    for(let i=0;i<n*n;i++){
      const r=phase[dx*(i%n)+dz*(i>>8)-lo]
      x[i]+=r*dx/k;z[i]+=r*dz/k
    }
  }
  for(let i=0;i<n*n;i++){
    out[2*i]=255*clamp(.5+x[i]*.66)
    out[2*i+1]=255*clamp(.5+z[i]*.66)
  }
  const t=new THREE.DataTexture(out,n,n,THREE.RGFormat)
  t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter
  t.generateMipmaps=true;t.needsUpdate=true;t.wrapS=t.wrapT=THREE.RepeatWrapping
  return t
}
const vertex=/* glsl */`
  uniform mat4 mirror;
  varying vec3 vWorld;
  varying vec4 project;
  void main(){
    vWorld=position;
    project=mirror*vec4(position,1.);
    gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
  }`
const fragment=/* glsl */`
  precision highp sampler2DShadow;
  uniform vec3 lightDir;
  uniform vec4 lotusPond;
  uniform vec3 islet;
  uniform mat4 sunVP;
  uniform float phase,reflecting;
  uniform sampler2D ripples,reflected;
  uniform sampler2DShadow shade;
  varying vec3 vWorld;
  varying vec4 project;
  ${skyFn}
  void main(){
    vec2 w=vWorld.xz;
    float d=length(cameraPosition-vWorld);
    vec3 eye=normalize(cameraPosition-vWorld);
    vec2 a=texture(ripples,w*.114+vec2(.0061,.0102)*phase).rg-.5;
    vec2 b=texture(ripples,w.yx*vec2(.068,.092)+vec2(.0044,-.0021)*phase).gr-.5;
    vec2 c=texture(ripples,w*.0173+.0009*phase).rg-.5;
    vec2 slope=a*.63+b*.73+c*.34;
    vec3 normal=normalize(vec3(slope.x*.137,1.,slope.y*.126));
    vec3 ray=reflect(-eye,normal);
    vec3 spark=normalize(lightDir+eye);
    float spec=pow(max(0.,dot(spark,normal)),636.)*1.1;
    float f=pow(1.-clamp(dot(eye,normal),0.,1.),3.7);
    vec3 diffuse=mix(vec3(.097,.258,.222),vec3(.181,.353,.296),clamp(.54+c.y+c.x*.27+eye.y*.3,.01,1.));
    vec2 margin=lotusPond.zw-abs(w-lotusPond.xy);
    float inset=min(margin.x,margin.y);
    float rim=min(length(w-islet.xy)-islet.z,inset);
    // The shallows at Hyangwonji carry warm, diffuse green light. Use
    // the same ripples in its reflection as on the larger banquet pond.
    float lotus=step(-.15,inset);
    float bloom=clamp(.35+c.x*.387+c.y*.62+.514*eye.y,0.,1.);
    vec3 green=mix(vec3(.139,.257,.162),vec3(.423,.51,.202),bloom);
    green*=.81+.19*smoothstep(.28,1.7,rim);
    diffuse=mix(diffuse,green,lotus);
    vec3 q=(sunVP*vec4(vWorld,1.)).xyz*.5+.5;
    float shadow=mix(texture(shade,q),1.,smoothstep(.37,.497,max(abs(q.x-.5),abs(q.y-.5))));
    vec3 sky=skyBase(ray);
    vec3 col=mix(diffuse,sky,.157+.193*f);
    if(reflecting>.005&&project.w>0.){
       vec2 uv=project.xy/project.w*.5+.5;
       uv+=slope*vec2(.014,.050)*(.42+smoothstep(0.,31.,d)*.75);
       float blend=smoothstep(.0,.041,min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y)));
       vec3 refl=texture(reflected,uv).rgb;
       float edge=.114*lotus*(1.-smoothstep(.135,1.62,rim));
       col=mix(col,mix(diffuse,refl*vec3(.828,.97,.957),.22+f*.485+edge),blend*reflecting);
    }
    col*=.714+.286*shadow;
    col+=spec*shadow*vec3(1.,.951,.762);
    gl_FragColor=vec4(col,1.);
  }`
export class Water {
 readonly mesh:THREE.Mesh
 private rt=new THREE.WebGLRenderTarget(720,416,{stencilBuffer:false})
 private camera=new THREE.PerspectiveCamera()
 private matrix=new THREE.Matrix4()
 private phase={value:0}
 private reflecting={value:0}
 private previous=-100
 private pos=new THREE.Vector3(0,Infinity,0)
 private rot=new THREE.Quaternion()
 private fov=0
 constructor(light:Daylight){
   const g=new Brush()
   for(const p of shore)surface(g,p,!buk?waterBody(p):p===geumcheon?streamLevel:p===banquetShore?lakeLevel:waterHeight,0xffffff,Tex.White,1)
   const {sunVP,shade}=light.material.uniforms
   const pool=waterShapes.find(q=>q.g.name==='향원지'),isle=hyangwonIsland
   this.mesh=new THREE.Mesh(g.geometry(),new THREE.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,
     uniforms:{lightDir:{value:sun},sunVP,shade,
        lotusPond:{value:pool?new THREE.Vector4(pool.x,pool.z,pool.w*.5,pool.d*.5):new THREE.Vector4(10000,10000,1,1)},
        islet:{value:isle?new THREE.Vector3(isle.x,isle.z,isle.w*.5):new THREE.Vector3()},
        phase:this.phase,reflecting:this.reflecting,
        mirror:{value:this.matrix},ripples:{value:light.pixels.bake(waves)},reflected:{value:this.rt.texture}},side:THREE.DoubleSide}))
   this.mesh.name='연못과 금천';this.mesh.renderOrder=2
 }
 release(){this.rt.dispose()}
 update(r:THREE.WebGLRenderer,scene:THREE.Scene,cam:THREE.Camera,time:number,force=false){
   this.phase.value=time
   this.reflecting.value=0
   if(!(cam instanceof THREE.PerspectiveCamera))return
   const p=cam.position
   let d=1000,y=waterHeight
   for(const q of waterShapes){
      const test=Math.hypot(Math.max(Math.abs(p.x-q.x)-q.w/2,0),Math.max(Math.abs(p.z-q.z)-q.d/2,0),(p.y-(buk?0:waterLevel(q)))*.8)
      if(test<d){d=test;y=waterLevel(q)}
   }
   if(d>36)for(const q of streams)if(!buk||q.g.name==='금천'){
      const a=Math.sin(q.angle),b=Math.cos(q.angle),x=p.x-q.x,z=p.z-q.z
      const t=clamp(x*a+z*b,-q.length*.5,q.length*.5)
      const test=12+Math.hypot(x-a*t,z-b*t)*1.64
      if(test<d){d=test;y=buk?streamLevel(q.z+b*t):river(q.z+b*t,q.x+a*t)}
   }
   if(d>=36)return
   this.reflecting.value=smoothstep(36,14,d)
   const aspect=cam.aspect,mirror=this.camera
   const delta=this.pos.distanceTo(p),rot=this.rot.angleTo(cam.quaternion)
   const same=mirror.aspect===aspect&&this.fov===cam.fov
   if(!force&&same&&delta<1.26&&rot<.19&&((delta<.008&&rot<.0014)||time-this.previous<.072))return
   this.previous=time;this.pos.copy(p);this.rot.copy(cam.quaternion);this.fov=cam.fov
   mirror.fov=cam.fov+8
   if(mirror.aspect!==aspect){
     const w=Math.round(Math.min(828,Math.sqrt(347000*aspect)))
     this.rt.setSize(w,Math.round(w/aspect))
   }
   mirror.aspect=aspect
   mirror.near=cam.near;mirror.far=cam.far
   mirror.position.set(p.x,2*y-p.y,p.z)
   const dir=cam.getWorldDirection(new THREE.Vector3())
   dir.y*=-1
   mirror.up.set(0,1,0).applyQuaternion(cam.quaternion);mirror.up.y*=-1
   mirror.lookAt(dir.add(mirror.position))
   mirror.updateMatrixWorld();mirror.updateProjectionMatrix()
   // The mirror plane is the near clip plane of the auxiliary view.
   const plane=new THREE.Plane(new THREE.Vector3(0,1,0),-y+.008).applyMatrix4(mirror.matrixWorldInverse)
   const n=plane.normal,clip=new THREE.Vector4(n.x,n.y,n.z,plane.constant)
   const q=new THREE.Vector4(Math.sign(n.x),Math.sign(n.y),1,1).applyMatrix4(mirror.projectionMatrixInverse)
   clip.multiplyScalar(2/clip.dot(q))
   const m=mirror.projectionMatrix.elements
   m[2]=clip.x;m[6]=clip.y;m[10]=clip.z+1;m[14]=clip.w
   this.matrix.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
   const old=r.getRenderTarget()
   this.mesh.visible=false;r.setRenderTarget(this.rt)
   r.render(scene,mirror);r.setRenderTarget(old)
   this.mesh.visible=true
 }
}
