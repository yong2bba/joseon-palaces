import * as THREE from 'three'
import {mix,tau,type V3} from '../plan'
import {Tex} from '../render/paint'
import {silk as s,Tailor,section,type Section} from './tailor'
import {features} from './face'

const {sin,cos,PI}=Math
function hair(g:Tailor){
 // Combed towards the topknot. The radius changes under the mesh
 // headband at the temples and the nape.
 const profile:Section[]=[
   [1.48,.021,.016,-.065],[1.493,.052,.032,-.062],
   [1.515,.066,.041,-.061],[1.544,.075,.054,-.054],[1.567,.079,.069,-.046],
   [1.589,.081,.092,-.026],[1.604,.081,.106,-.016],[1.623,.08,.105,-.016],
   [1.643,.074,.096,-.015],[1.656,.066,.084,-.016],[1.666,.056,.066,-.018],[1.68,.023,.032,-.019]]
 const bottom=profile[0][0]
 const point=(t:number,u:number):V3=>{
   const y=bottom+t*.2
   const [w,d,z]=section(profile,y)
   const a=u*tau+.13*sin(u*tau)*(.5-t)
   const k=.00053*sin(57*u*tau+.73*sin(y*13))
   return [(w+k)*sin(a),y,z+(d+k)*cos(a)]
 }
 const strand=(u:number,t:number)=>.852+.221*cos(2*u*tau)+.142*sin(34*u*tau-t*3)+.118*sin(43*u*tau+2*t)
 g.cloth(point,0x30282a,120,17,Tex.White,1,1,strand)
 g.form([[1.663,.023,.026,-.021],[1.68,.031,.034,-.026],[1.706,.03,.031,-.027],
     [1.718,.024,.026,-.029],[1.723,.006,.006,-.029]],s.hair,26,Tex.Cloth,.043)
 const band=(t:number,u:number):V3=>{
    const a=tau*u
    const y=1.59-.024*(.5-.5*cos(a))+.037*t
    const w=.081+.0024*sin(t*PI),d=.107+.0031*sin(t*PI)
    return [w*sin(a),y,-.014+d*cos(a)]
 }
 g.cloth(band,0x282326,56,4,Tex.Cloth,1,.32)
 for(const t of [0,.93])g.tube(Array.from({length:57},(_,i)=>band(t,i/56)),.00165,0x343033,5)
 for(const dir of [-1,1]){
   g.oval(dir*.08,1.596,.018,.012,.012,.012,s.bronze,8)
   g.tube([[dir*.069,1.545,.034],[dir*.071,1.575,.03],[dir*.07,1.601,.034]],[.0011,.0085,.011],s.hair)
   g.tube([[dir*.076,1.555,.022],[dir*.078,1.571,.023],[dir*.079,1.594,.02]],[.00036,.0039,.0046],s.hair,5)
 }
}
// Round each change of direction along the two fabric strings.
function thong(g:Tailor,path:V3[],radius:number){
 const arc:V3[]=[path[0]]
 for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i]
    for(const t of [.197,.803])arc.push([mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)])
 }
 arc.push(path[path.length-1])
 g.tube(arc,radius,s.horse,6)
}
function hat(g:Tailor,web:Tailor){
 const ink=0x12161c,r=.242,sharp=0x1e2126
 const Y=1.665
 // Slightly convex yangtae, woven crown, bold edge and narrow inner binding.
 web.lathe(0,Y,0,[[.069,.002],[.083,.003],[.112,.002],[.181,-.001],[.226,-.005],[r,-.0074]],84,ink)
 g.ring(Y-.0076,r,r,.00248,ink)
 g.ring(Y-.0072,r-.0046,r-.0046,.00095,sharp)
 g.ring(Y+.0017,.079,.079,.004,ink)
 web.lathe(0,Y,0,[[.079,.003],[.077,.023],[.073,.061],[.069,.093],[.066,.155],[.063,.157],[.00001,.157]],64,ink)
 for(const [h,w,t] of [[.002,.079,.005],[.014,.078,.0021],[.146,.067,.0015],[.154,.066,.0022],[.156,.064,.0013]])g.ring(Y+h,w,w,t,sharp)
 g.lathe(0,Y,0,[[.075,.003],[.075,.011],[.073,.018]],48,ink)
 for(let j=0;j<37;j++){
   const a=tau*j/37
   g.tube([[sin(a)*.079,Y+.001,cos(a)*.079],[sin(a)*.166,Y-.002,cos(a)*.166],[sin(a)*r,Y-.0073,cos(a)*r]],.00039,sharp,4)
 }
 for(const dir of [-1,1]){
   const line:V3[]=[[.09*dir,Y+.003,.032],[.082*dir,1.604,.034],[.078*dir,1.55,.029],[.067*dir,1.493,.04],[.045*dir,1.458,.07],[.027*dir,1.443,.089],[.006*dir,1.437,.101]]
   thong(g,line,.00328)
   const beads:V3[]=[]
   for(let j=0;j<=21;j++){
      const t=j/21
      const u=dir*mix(.11,.039,t**2),y=Y-.284*t,z=.031+.11*t*t
      beads.push([u,y,z])
      if(j===0||j===19)g.oval(u,y,z,.009,.018,.009,s.bronze,8)
      if(j>1&&j<19){
        const d=j===15||j===16?.0113:.0086
        g.oval(u,y,z,d,d*1.18,d,j>=15?0x81502c:j%3?0x241f22:0x463325,6)
      }
   }
   g.tube(beads,.00159,0x5e4438,5)
   g.tube([beads[21],[.03*dir,1.36,.148],[.022*dir,1.35,.152],[.013*dir,1.346,.153],[0,1.345,.153]],.0018,0x533b29)
 }
 g.oval(0,1.437,.101,.023,.017,.017,s.horse)
 thong(g,[[-.002,1.436,.102],[-.028,1.405,.115],[-.047,1.332,.131],[-.051,1.311,.135]],.0042)
 thong(g,[[.003,1.436,.102],[-.017,1.389,.12],[-.023,1.365,.134],[-.034,1.347,.141]],.00277)
}
export function makeHead(material:THREE.ShaderMaterial){
 const group=new THREE.Group()
 const head=new Tailor(),veil=new Tailor()
 features(head);hair(head);hat(head,veil)
 const brim=material.clone()
 brim.uniforms=material.uniforms
 brim.transparent=true;brim.depthWrite=false
 brim.fragmentShader=material.fragmentShader.replace('gl_FragColor=vec4(col,1.);',
 /* glsl */`
    // The two sides of the hollow crown overlap. The brim is a single
    // surface. Filter the weave before the threads turn into moire.
    float brim=smoothstep(.69,.95,abs(vNormal.y));
    vec2 w=vUv*mix(vec2(237.,91.),vec2(362.,83.),brim);
    vec2 knit=cos(w*6.283185)*(1.-smoothstep(vec2(.203),vec2(.669),fwidth(w)));
    float thread=knit.x+knit.y*.64;
    float coverage=.609+.089*brim+.099*thread;
    gl_FragColor=vec4(col+.014*max(thread,0.),coverage);`)
 const a=head.item(material,'얼굴 · 망건과 갓끈'),b=veil.item(brim,'흑립 · 말총 양태')
 b.renderOrder=5
 group.add(a,b)
 for(const obj of [a,b])obj.position.y=-1.438
 group.name='머리와 갓';group.position.y=1.438
 return group
}
