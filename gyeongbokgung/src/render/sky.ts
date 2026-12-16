import * as THREE from 'three'
import {clamp,mix,random,smoothstep} from '../plan'
import {skyFn,sun} from './light'
import {terrain} from './terrain'
import {cloudBanks} from './clouds'
import type {Pixels} from './pixels'
function cloudField(){
 const n=512
 const sheet=new Float32Array(n*n)
 const rng=random(42)
 for(let j=0;j<8;j++){
   const k=4<<j
   const src=new Float32Array(k*k)
   for(let i=0;i<src.length;i++)src[i]=rng()-.5
   for(let y=0;y<n;y++){
      const t=y*k/n,lo=(t|0)*k,hi=(lo+k)%(k*k),v=smoothstep(0,1,t%1)
      for(let x=0;x<n;x++){
        const s=x*k/n,l=(s|0),h=(l+1)%k,u=smoothstep(0,1,s%1)
        const a=mix(src[lo+l],src[lo+h],u),b=mix(src[hi+l],src[hi+h],u)
        sheet[x+n*y]+=mix(a,b,v)*(.78*Math.pow(.606,j))
      }
   }
 }
 const pixels=new Uint8Array(sheet.length)
 for(let i=0;i<pixels.length;i++)pixels[i]=clamp(.52+sheet[i])*255
 const tex=new THREE.DataTexture(pixels,n,n,THREE.RedFormat)
 tex.wrapS=tex.wrapT=THREE.RepeatWrapping
 tex.minFilter=THREE.LinearMipmapLinearFilter;tex.magFilter=THREE.LinearFilter
 tex.generateMipmaps=true;tex.needsUpdate=true
 return tex
}
const horizonVert=/* glsl */`
 varying vec3 ray;
 void main(){
    ray=vec3(position.x/projectionMatrix[0][0],position.y/projectionMatrix[1][1],-1.)*mat3(viewMatrix);
    gl_Position=vec4(position.xy,1.,1.);
 }`
const horizonFrag=/* glsl */`
 varying vec3 ray;
 uniform sampler2D wisps,banks;
 uniform vec3 lightDir;
 uniform float clock;
 ${skyFn}
 vec4 wrapped(sampler2D field,vec2 uv){
    // Integer multiples of longitude repeat. Preserve the small gradients
    // across the date line for the mip selection in both noise directions.
    vec2 dx=dFdx(uv),dy=dFdy(uv);
    return textureGrad(field,uv,dx-round(dx),dy-round(dy));
 }
 void main(){
   vec3 rd=normalize(ray);
   vec3 color=skyBase(rd);
   float mu=max(0.,dot(rd,lightDir));
   float veil=smoothstep(.01,.188,rd.y);
   vec2 d=rd.xz/(.086+max(0.,rd.y));
   vec2 p=d*vec2(.086,.109)+vec2(.033-.000185*clock,.23)+cameraPosition.xz*.000073;
   vec2 k=p*1.626+vec2(.103,.37);
   float n=texture(wisps,p).r*.71+texture(wisps,k).r*.27;
   n+=.11*(texture(wisps,p*6.2).r-.5);
   float occl=texture(wisps,p+lightDir.xz*.024).r;
   vec3 alt=mix(vec3(1.,.996,.966),vec3(.746,.808,.872),smoothstep(.4,1.,n)*occl);
   color=mix(color,alt,smoothstep(.541,.758,n)*veil*.719);
   if(rd.y>0.&&rd.y<.75){
      // Avoid moving an entire bank across the zenith in a long session.
      vec3 offset=rd*6150.+cameraPosition-vec3(197.,0.,-48.)*sin(clock*.0049);
      vec3 cloudRay=normalize(offset);
      float longitude=atan(cloudRay.x,-cloudRay.z)*.15915494;
      vec2 uv=vec2(longitude+.5,cloudRay.y*1.27324);
      vec2 q=vec2(longitude*7.,uv.y*.921);
      vec2 warp=vec2(wrapped(wisps,q).r,wrapped(wisps,q.yx+.342).r)-.5;
      vec2 whorls=vec2(wrapped(wisps,q*3.+.661).r,wrapped(wisps,q.yx*2.+.278).r)-.5;
      uv+=(warp+.44*whorls)*vec2(.016,.113);
      vec2 scatter=wrapped(banks,uv).rg;
      float detail=wrapped(wisps,21.*q+warp*.15+whorls*.113).r-.5;
      float mass=scatter.x+.159*detail+.189*whorls.x;
      float alpha=veil*smoothstep(.086,.855,mass)*.808;
      float lum=clamp(scatter.y+.115*detail+.15*whorls.y,0.,1.);
      vec3 bank=mix(vec3(.671,.762,.85),vec3(1.064,1.036,.999),lum);
      bank+=vec3(.137,.126,.097)*pow(mu,6.)*(1.-scatter.x);
      color=mix(color,bank,alpha);
   }
   float wispy=texture(wisps,d*vec2(.042,.277)+.144+clock*.0000076).r;
   color+=smoothstep(.586,.821,wispy)*.038*veil;
   color+=vec3(1.,.86,.61)*(.36*pow(mu,54.)+1.56*smoothstep(.99985,.99993,mu));
   gl_FragColor=vec4(color,1.);
 }`
export class Sky {
 readonly group=new THREE.Group()
 readonly clock={value:0};
 *prepare(pixels:Pixels){
    const noiseTex=pixels.bake(cloudField),shape=new THREE.BufferGeometry()
    shape.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3))
    yield .21
    const unif={lightDir:{value:sun},wisps:{value:noiseTex},banks:{value:pixels.bake(()=>cloudBanks(sun))},clock:this.clock}
    const dome=new THREE.Mesh(shape,new THREE.ShaderMaterial({uniforms:unif,vertexShader:horizonVert,fragmentShader:horizonFrag,depthWrite:false}))
    dome.renderOrder=8;dome.frustumCulled=false
    dome.name='햇빛과 구름'
    this.group.name='북악산 · 인왕산과 원경';this.group.add(dome)
    yield .4
    yield* terrain(this.group,noiseTex,sun,pixels)
 }
}
