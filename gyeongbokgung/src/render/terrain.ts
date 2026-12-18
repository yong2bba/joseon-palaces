import * as THREE from 'three'
import type {Pixels} from './pixels'
import {clamp,mix,random,smoothstep} from '../plan'
import {edition,buk} from '../edition'
import {extent} from '../plan'

const {abs,sqrt,floor,max,min,exp}=Math
function hash(u:number,v:number){
   let t=(Math.imul(u,72407)^Math.imul(v,132743))|0
   t=Math.imul(t^t>>>16,63147)
   t=Math.imul(t^t>>>16,7334147)
   return ((t^t>>>17)>>>0)/2147483648-1
}
function noise(x:number,z:number){
 const a=floor(x),b=floor(z),u=smoothstep(0,1,x-a),v=smoothstep(0,1,z-b)
 return mix(mix(hash(a,b),hash(a+1,b),u),mix(hash(a,b+1),hash(a+1,b+1),u),v)
}
// Seven real summit positions projected onto the palace grid. The land within
// the walls is levelled and taken here to be approximately 36 m above the sea.
type Knot=[number,number,number]
const peaks=JSON.parse(edition.peaks).peaks
function peak(name:string):Knot{
   const {x,z,elevation}=peaks[name]
   return [x,z,elevation-(edition.datum??36)]
}
const bugak=peak('북악산'),inwang=peak('인왕산'),cheong=peak('청운대'),mal=peak('말바위')
const gujin=peak('구진봉'),gold=peak('금화산'),nak=peak('낙산')
const fixed=[bugak,inwang,cheong,mal,gujin,gold,nak]
// Only the backdrop is shaped here. Interpolate along broad descending
// ridges. Smaller spurs, valleys, outcrops and wooded slopes are inferred.
const ranges:{x:number;z:number;h:number;u:number;v:number;dh:number;k:number;r:number}[]=[]
// Project the hand-shaped intermediate ridges, too. The two anchors
// are the same Bukaksan and Inwangsan nodes in the original survey.
// Measured summit coordinates always take precedence over fitted knots.
const du=inwang[0]-bugak[0],dv=inwang[1]-bugak[1]
const norm=Math.hypot(1353,964)*Math.hypot(du,dv)
const cosine=(-1353*du+964*dv)/norm,sine=(-1353*dv-964*du)/norm
function projectKnot(q:Knot):Knot{
   if(fixed.includes(q))return q
   const x=q[0]+370,z=q[1]+1881
   return [bugak[0]+cosine*x-sine*z,bugak[1]+sine*x+cosine*z,q[2]+36-(edition.datum??36)]
}
function ridge(halfWidth:number,...line:Knot[]){
   if(!buk)line=line.map(projectKnot)
   for(let i=1;i<line.length;i++){
      const [x,z,h]=line[i-1],[a,b,c]=line[i]
      const u=a-x,v=b-z
      ranges.push({x,z,h,u,v,dh:c-h,k:1/(u*u+v*v),r:1/(halfWidth*halfWidth)})
   }
}
ridge(250,[-1620,-1283,192],[-1080,-1503,97],[-774,-1668,134],bugak,cheong,[56,-1993,185],mal,[1177,-1800,146],[1512,-1825,94])
ridge(203,bugak,[-347,-1685,220],[-664,-1410,77],[-643,-1004,19])
ridge(170,[-210,-1943,253],[73,-1696,149],[146,-1232,38])
ridge(177,[68,-1784,121],[627,-1500,73],[854,-1290,19])
ridge(290,cheong,[94,-2491,243],gujin,[1140,-3154,209],[1690,-2720,182])
ridge(265,inwang,[-1825,-1370,224],[-1930,-1707,131],[-2070,-2160,244],[-2180,-2791,333])
ridge(297,inwang,[-1654,-602,244],[-1610,-187,150],[-1397,40,88],[-1220,467,39])
ridge(219,[-1855,-1324,224],[-1366,-1280,121],[-971,-1107,63])
ridge(212,[-1756,-756,274],[-1513,-750,212],[-1154,-529,100],[-982,-262,72])
ridge(174,[-1820,-902,267],[-1264,-1071,134],[-911,-997,68],[-701,-670,17])
ridge(358,[-2772,-1095,209],[-2418,-393,229],gold,[-2293,1374,96])
ridge(359,[-2160,-2818,336],[-1494,-2824,226],[-906,-2887,235],[-650,-3496,323])
ridge(376,[912,-3123,177],[1941,-2999,266],[2484,-2559,123],[2881,-2137,142])
ridge(372,[2643,-1749,74],[2539,-1024,59],nak,[3064,70,70])
ridge(424,[361,2996,137],[1037,2744,206],[1425,2796,163],[2109,3102,98])
// Some mountain patches extend underneath the mapped estate. The
// inner, flat portion must clear the lowest point of every waterway.
export const underlay=buk?-1.7:-4.5
function altitude(x:number,z:number){
   const d=buk?max(-z-884,-x-344,x-303,z-218):max(extent.t-z,extent.l-x,x-extent.r,z-extent.b)-40
   if(d<=0)return underlay
   let nearest=1e10,top=0
   for(const k of fixed){
      const dist=(x-k[0])**2+(z-k[1])**2
      if(dist<nearest){nearest=dist;top=k[2]}
   }
   const detail=smoothstep(0,193,sqrt(nearest))
   const a=x+detail*(noise(x*.0028,z*.004)*124+noise(x/79,z/62)*29)
   const b=z+detail*(noise(x*.0039,z*.0036)*97+noise(x/118,z/135)*32)
   let high=22+noise(x/397,z/335)*18+noise(x/201,z/244)*9
   for(const t of ranges){
      const dx=a-t.x,dz=b-t.z
      const f=clamp((dx*t.u+dz*t.v)*t.k),v=((dx-f*t.u)**2+(dz-f*t.v)**2)*t.r
      if(v<6.5)high=max(high,(t.h+f*t.dh)*exp(-v*.693))
   }
   const g=1-abs(noise(x/132,z/107))
   const rough=detail*((g-.56)*37+noise(x/81,z/67)*13+noise(x/37,z/48)*6.1)+noise(x/16,z/15)*3.4
   const h=high+rough*(.42+.58*smoothstep(17,108,high))
   return underlay+smoothstep(0,323,d)*max(0,mix(top-underlay,buk?h:h-1.7-underlay,smoothstep(0,86,sqrt(nearest))))
}
// A repeating canopy height map. Different crown diameters and overlap give
// the distant woods a sunlit and shaded edge instead of flat colour noise.
function crownField(){
   const n=512,rand=random(1914)
   const height=new Float32Array(n*n),tone=new Float32Array(n*n)
   const index=(x:number,y:number)=>(y&511)*n+(x&511)
   for(let i=0;i<12200;i++){
      const x=rand()*n,y=rand()*n,r=1.67+rand()*3.96
      const tree=.427+rand()*.41,brightness=rand()
      for(let j=floor(y-r);j<=y+r;j++)for(let k=floor(x-r);k<=x+r;k++){
         const dist=1-((j-y)**2+(k-x)**2)/(r*r)
         if(dist<=0)continue
         const h=tree*sqrt(dist)+rand()*.12,p=index(k,j)
         if(h>height[p]){height[p]=h;tone[p]=brightness}
      }
   }
   const packed=new Uint8Array(n*n*4)
   for(let z=0;z<n;z++)for(let x=0;x<n;x++){
      const j=z*n+x
      const nx=height[index(x-1,z)]-height[index(x+1,z)],nz=height[index(x,z-1)]-height[index(x,z+1)]
      const bright=clamp(.31+.342*height[j]+(nz-nx)*.384+.28*(tone[j]-.5))
      packed[j*4]=bright*255
      packed[j*4+1]=tone[j]*255
      packed[j*4+2]=height[j]*255
      packed[j*4+3]=255
   }
   const tex=new THREE.DataTexture(packed,n,n)
   tex.magFilter=THREE.LinearFilter;tex.minFilter=THREE.LinearMipmapLinearFilter
   tex.wrapS=tex.wrapT=THREE.RepeatWrapping
   tex.generateMipmaps=true;tex.needsUpdate=true
   return tex
}
const vertexShader=/* glsl */`
 varying vec3 vEye,vWorld,vNormal;
 void main(){
    vEye=position-cameraPosition;
    vWorld=position;
    vNormal=normal;
    gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
    gl_Position.z=min(gl_Position.z,gl_Position.w*.9999997);
 }`
const fragmentShader=/* glsl */`
 uniform sampler2D wisps,crowns;
 uniform vec3 lightDir;
 varying vec3 vEye,vWorld,vNormal;
 void main(){
   vec3 n=normalize(vNormal);
   float d=length(vEye);
   // South- and east-facing slopes predominate as seen from the palace.
   // Blend three projections to keep a crown round even on steep rock.
   vec3 weight=pow(abs(n),vec3(3.));
   weight/=max(.001,dot(weight,vec3(1.)));
   vec3 pos=vWorld*.00267;
   vec3 crown=texture(crowns,pos.xz).rgb*weight.y
       +texture(crowns,pos.xy).rgb*weight.z
       +texture(crowns,pos.zy).rgb*weight.x;
   vec2 uv=vWorld.xz-vWorld.y*vec2(.61,.72);
   float forest=texture(wisps,uv*.0041).r;
   float branch=texture(wisps,uv*.0151+.227).r;
   float stone=texture(wisps,vec2(uv.x+uv.y*.47,uv.y-.82*uv.x)*vec2(.019,.026)).r;
   float light=clamp(dot(lightDir,n),0.,1.);
   float outcrop=1.-n.y+.312*(forest-.44)+.606*(stone-.48)+.272*(crown.g-.52);
   float graniteWest=1.-smoothstep(-1520.,-1050.,vWorld.x);
   float rock=smoothstep(.421,.664,outcrop+.14*graniteWest)*smoothstep(53.,157.,vWorld.y);
   vec3 shade=vec3(.092,.184,.206),sun=vec3(.312,.385,.195);
   float green=smoothstep(.236,.877,forest+.28*(branch-.47)+.38*(crown.g-.5));
   vec3 color=mix(shade,sun,green);
   color*=.592+.386*light+1.11*(crown.r-.467)+.187*(branch-.426);
   vec3 granite=mix(vec3(.317,.333,.37),vec3(.751,.699,.623),stone)*(.602+.685*light);
   color=mix(color,granite,rock);
   float air=1.-exp(-pow(.000457*d,1.21));
   float mist=1.-smoothstep(20.,171.,vWorld.y);
   vec3 haze=mix(vec3(.56,.656,.749),vec3(.796,.859,.921),air);
   color=mix(color,haze,clamp(air+(.051+.194*mist)*(1.-air),0.,1.));
   gl_FragColor=vec4(color,1.);
 }`
export function* terrain(group:THREE.Group,wisps:THREE.Texture,sun:THREE.Vector3,pixels:Pixels){
   const uniforms={wisps:{value:wisps},crowns:{value:pixels.bake(crownField)},lightDir:{value:sun}}
   const mat=new THREE.ShaderMaterial({uniforms,vertexShader,fragmentShader,side:THREE.DoubleSide})
   // All parcels share the same edge samples. Use a finer grid close to the
   // palace and on the two most prominent ridges.
   const knots=(cut:number,hi:number,lo:number)=>{
      const values=[-cut],blocks:number[]=[]
      for(let v=-cut;v<cut;v+=480){
         blocks.push(values.length-1)
         const n=v>=hi&&v<lo?40:18
         for(let i=1;i<=n;i++)values.push(v+480*i/n)
      }
      blocks.push(values.length-1)
      return {values,blocks}
   }
   const xs=knots(3360,-2400,960),zs=knots(3360,-2400,0)
   const width=xs.values.length,height=zs.values.length
   const h=new Float32Array(width*height)
   yield .5
   for(let j=0;j<height;j++){
      for(let i=0;i<width;i++)h[j*width+i]=altitude(xs.values[i],zs.values[j])
      if(j%12===11)yield .5+.38*j/height
   }
   for(let v=1;v<zs.blocks.length;v++)for(let u=1;u<xs.blocks.length;u++){
      if(u===1)yield .88+.12*v/zs.blocks.length
      const l=xs.blocks[u-1],r=xs.blocks[u],t=zs.blocks[v-1],b=zs.blocks[v],n=r-l+1
      const p:number[]=[],norm:number[]=[],ix:number[]=[]
      let highest=-1
      for(let j=t;j<=b;j++)for(let i=l;i<=r;i++){
         const k=p.length/3,y=h[j*width+i]
         const a=min(width-1,i+1),c=max(0,i-1),e=min(height-1,j+1),f=max(0,j-1)
         p.push(xs.values[i],y,zs.values[j])
         norm.push((h[j*width+c]-h[j*width+a])/(xs.values[a]-xs.values[c]),1,(h[f*width+i]-h[e*width+i])/(zs.values[e]-zs.values[f]))
         if(i>l&&j>t)ix.push(k-n-1,k-1,k,k-n-1,k,k-n)
         highest=max(y,highest)
      }
      if(highest<=0)continue
      const geom=new THREE.BufferGeometry()
      geom.setAttribute('position',new THREE.Float32BufferAttribute(p,3))
      geom.setAttribute('normal',new THREE.Float32BufferAttribute(norm,3))
      geom.setIndex(ix)
      const patch=new THREE.Mesh(geom,mat)
      patch.name='원경 산세';patch.renderOrder=4
      group.add(patch)
   }
}
