import * as THREE from 'three'
import {clamp,mix,random,tau} from '../plan'

// Project small overlapping volumes onto an angular strip near the horizon.
// Store optical thickness and light scattered from the sun separately.
// The high layer and the mountains have their own world-space noise.
export function cloudBanks(sun:THREE.Vector3){
 const width=3072,height=384,scale=width/360
 const structure=random(1901)
 const {sin,cos,abs,min,max,sqrt,floor}=Math
 const range=(a:number,b:number)=>mix(a,b,structure())
 const depth=new Float32Array(width*height),irradiance=new Float32Array(width*height)
 const sphere=(bearing:number,altitude:number,r:number,aspect:number,amount:number)=>{
    const a=bearing*tau/360
    const lightX=sun.x*cos(a)+sun.z*sin(a)
    const lightZ=sun.z*cos(a)-sun.x*sin(a)
    const xc=(bearing+180)*scale,yc=altitude*scale
    const radius=r*scale,rx=radius*aspect
    const baseY=max(0,floor(yc-radius)),topY=min(height,yc+radius)
    const fade=amount*(.68+.32*clamp(r/3))
    for(let j=baseY;j<topY;j++){
       const y=(j-yc)/radius,d=1-y*y
       if(d<=0)continue
       const extent=rx*sqrt(d)
       for(let i=floor(xc-extent);i<xc+extent;i++){
          const x=(i-xc)/rx,d2=d-x*x
          if(d2<=0)continue
          const k=j*width+(i+width)%width,z=sqrt(d2)
          // Facing the sun, light comes through the thin rims. Facing
          // away from it, the side and the high shoulders are lighter.
          const key=x*lightX+y*sun.y+z*lightZ
          const lum=clamp(.33+.241*key+.187*y+.18*(1-z)+.084*max(0,-lightZ))
          const gain=fade*z*(.267+.733*z)
          irradiance[k]+=gain*lum
          depth[k]+=gain
       }
    }
 }
 // Azimuth from north, nominal cloud base, half width, height.
 const banks=[
    [-156,3,25,7],[-125,10,16,11],[-88,6,33,19],[-56,5,13,6],
    [-30,9,19,13],[3,5,12,4],[37,8,24,10],[54,5,13,16],
    [88,5,17,6],[142,6,34,15],[159,5,14,8],
 ]
 for(const [x,y,w,h] of banks){
    const rim=range(.77,1.16)
    const n=Math.ceil(2.7*w)
    for(let j=0;j<n;j++){
       const t=range(-1,1),u=x+t*w
       const z=Math.pow(1-abs(t),.482)*h
       const v=z*range(.14,.8)*(.856+.237*cos(t*6.47))
       const r=range(.65,1.41)*(.842+z*.247)
       const base=y+v+sin(t*3.145)*.97
       sphere(u,base,r,range(1.02,1.623),.43*rim)
       for(let k=0;k<6;k++){
          const a=range(0,tau),d=r*range(.63,.965)
          sphere(u+cos(a)*d*1.18,base+sin(a)*d,r*range(.17,.652),range(.762,1.269),range(.144,.37))
       }
    }
 }
 const array=new Uint8Array(width*height*2)
 for(let i=0;i<depth.length;i++){
    const mass=depth[i],t=floor(i/width)/scale
    array[i*2]=255*clamp(1-Math.exp(-mass*.827))
    if(mass>0)array[i*2+1]=255*clamp(irradiance[i]/mass*.917+.017*t-.012*min(mass,9))
 }
 const t=new THREE.DataTexture(array,width,height,THREE.RGFormat)
 t.wrapS=THREE.RepeatWrapping;t.wrapT=THREE.ClampToEdgeWrapping
 t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter
 t.magFilter=THREE.LinearFilter;t.needsUpdate=true
 return t
}
