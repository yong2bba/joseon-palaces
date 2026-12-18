import * as THREE from 'three'
import {clamp,mix,smoothstep,tau,type V3} from '../plan'
import {Tex,tint} from '../render/paint'
import type {train} from './dress'
type MovingCoat=ReturnType<typeof train>
import {Tailor,silk as s,type Section,section,adjust} from './tailor'
const {abs,cos,sin,PI,sqrt}=Math
export const stride=1.339
export type Footing=(x:number,z:number)=>number
export type Footfall={rise:number;hz:number;hip:number;kz:number;ankle:number;forward:number}

// Each ring joins the upper arm to the hanging bottom seam. The last
// three values are half width, x at the top, and the lower seam's offset.
// A second cut keeps the cloth broad below the forearms in the gongsu pose.
const walking=[
 [1.396,.021,1.253,-.07,.037,.102,.01],
 [1.395,.029,1.202,-.079,.062,.135,.016],
 [1.384,.039,1.134,-.095,.072,.157,.021],
 [1.361,.058,1.036,-.128,.079,.178,.028],
 [1.328,.084,.934,-.154,.084,.193,.028],
 [1.283,.11,.823,-.147,.085,.205,.019],
 [1.221,.143,.746,-.117,.081,.209,.016],
 [1.166,.183,.695,-.083,.078,.211,.012],
 [1.141,.19,.662,-.037,.079,.21,.012],
 [1.111,.21,.638,.042,.074,.211,.009],
 [1.091,.233,.626,.124,.073,.212,.01],
 [1.066,.264,.622,.193,.068,.21,.012],
 [1.043,.301,.627,.24,.057,.199,.016],
]
const resting=[
 [1.396,.021,1.253,-.07,.037,.102,.01],
 [1.395,.029,1.202,-.079,.062,.135,.016],
 [1.385,.043,1.118,-.091,.074,.157,.024],
 [1.363,.063,1.02,-.113,.077,.176,.028],
 [1.327,.093,.947,-.122,.084,.193,.033],
 [1.288,.123,.868,-.108,.084,.198,.042],
 [1.237,.155,.813,-.074,.081,.199,.05],
 [1.19,.183,.758,-.02,.077,.193,.064],
 [1.166,.206,.715,.033,.073,.182,.084],
 [1.147,.217,.689,.084,.067,.169,.11],
 [1.137,.225,.681,.132,.061,.148,.131],
 [1.125,.235,.683,.168,.055,.124,.147],
 [1.113,.246,.704,.202,.052,.093,.166],
]
const sides=36,bands=24
function drapeSleeve(g:Tailor,dir:number,rows:number[][]){
 const rest=rows===resting
 const ring=(t:number,f:number,shrink=1):V3=>{
   const at=t*(rows.length-1),i=Math.min(rows.length-2,Math.floor(at)),b=at-i
   const prev=rows[Math.max(0,i-1)],next=rows[Math.min(i+2,rows.length-1)]
   const [y0,z0,y1,z1,w,x,d]=rows[i].map((v,j)=>{
      const end=rows[i+1][j]
      const m=(end-prev[j])*.5,n=(next[j]-v)*.5
      return mix(v,end,b*b*(3-2*b))+b*(1-b)*(m*(1-b)-n*b)
   })
   const a=f*tau,co=cos(a)*shrink,h=(1-co)*.5
   // Long folds from the shoulder seam. Smaller ripples under the elbow.
   const bend=a+.311*sin(PI*t+.5)+.276*t*t
   const fold=(.006+.0069*sin(PI*t))*(sin(bend*5)+.47*sin(bend*9-3*t)+.241*cos(a*13-1.47*t))
   const k=sin(a)*shrink
   const roll=rest?smoothstep(.467,.961,t)*(.983-.361*h):0
   const span=k*(w+fold*.689)
   const side=x+d*h+span*cos(roll)
   const z=mix(z0,z1,h)+sin(3*a+2*t)*.0039+.46*fold+span*sin(roll)
   return [side*dir,mix(y0,y1,h)+fold*co*.89,z]
 }
 g.cloth((t,u)=>ring(t,u),s.jade,sides,bands,Tex.Cloth,2.24,2,(u,t)=>{
    const inner=.5-.5*sin(u*tau)
    return .997+.047*sin(u*tau*5+1.27*t)-inner*(.203-.156*t)
 })
 // Turn the edge in, with a dark inner lining beyond the white binding.
 const inner=(t:number,u:number):V3=>{
    // A recessed lining following the opening. The opening turns inward
    // as the arms fold, so a straight extrusion here would break through.
    const [x,y,z]=ring(1,u,1-.33*t)
    const h=.5-.5*cos(tau*u)
    return [x+dir*t*(rest?.038-.045*h:.006),y+t*.014,z-t*(rest?.025+.015*h:.049)]
 }
 g.cloth((t,u)=>inner(.214*t,u),s.ivory,sides,2,Tex.Cloth,2.2,.114)
 g.cloth((t,u)=>inner(.214+.786*t,u),s.shade,sides,4,Tex.Cloth,2,.3,(_,t)=>.874-.311*t)
 const centre=inner(1,.25)
 g.cloth((t,u)=>{
    const [x,y,z]=inner(1,u)
    return [mix(x,centre[0]-dir*.026,t),mix(y,centre[1],t),mix(z,centre[2]-.018,t)]
 },s.shade,sides,2,Tex.Cloth,1,1,()=>.622)
 const edge:V3[]=[]
 for(let j=0;j<=48;j++)edge.push(ring(1,j/48))
 g.tube(edge,.00277,s.edge)
 // Short white jeogori sleeve. Both profiles share the same rings,
 // including a rolled wrist hem and the end hidden inside the robe.
 g.cloth((t,u)=>{
    const a=tau*u
    const f=clamp((t-.128)/.872)
    const r=(.029+.0048*f+.0023*sin(f*PI)+.0012*cos(7*a))*(.687+.352*smoothstep(0,.134,t))
    const across=r*sin(a),high=r*cos(a)
    const roll=rest?1.221:.082,turn=rest?.069:.473
    const x=rest?.058+.111*f:.207+.009*f,y=rest?1.041+.012*f:.951+.049*f
    const z=rest?.24-.035*f:.313-.108*f
    return [dir*(x+across*cos(roll)-high*sin(roll)*sin(turn)),y+high*cos(turn),z+across*sin(roll)+high*cos(roll)*sin(turn)]
 },s.ivory,22,9,Tex.Cloth,.57,.3,(_,t)=>.991-.38*t*t)
}
// Use separating planes on the moving meshes. The hem can be lifted by a
// step under one knee while the hand on that side is still on its way back.
// Work in chest space, where both hands and sleeves were modelled.
function clearance(dir:number,hand:number,pull:Float32Array){
 const planes=5
 const x=new Float32Array(planes),z=new Float32Array(planes)
 const near=new Float32Array(planes),far=new Float32Array(planes)
 for(let i=0;i<planes;i++){
    const a=i*PI*.5/(planes-1)
    x[i]=cos(a)*dir;z[i]=sin(a)
 }
 const point=new THREE.Vector3()
 const matrix=new THREE.Matrix4()
 return (p:Float32Array,body:THREE.Group,skirt:MovingCoat)=>{
    let low=2,high=0
    near.fill(2);far.fill(-2)
    for(let j=hand;j<p.length;j+=3){
       low=Math.min(low,p[j+1]);high=Math.max(high,p[j+1])
       for(let k=0;k<planes;k++)near[k]=Math.min(near[k],x[k]*p[j]+z[k]*p[j+2])
    }
    matrix.copy(body.matrix).invert().multiply(skirt.mesh.matrix)
    const pos=skirt.mesh.geometry.getAttribute('position')
    const {outside,length}=skirt.shell
    for(let i=outside;i<outside+length;i++){
       point.fromBufferAttribute(pos,i).applyMatrix4(matrix)
       // Pad both ends by one full band. Fade farther sections so the
       // offset never jumps when a ring leaves the interval.
       const penalty=2.9*Math.max(0,low-point.y-.047,point.y-high-.047)
       if(penalty>.717)continue
       for(let k=0;k<planes;k++)far[k]=Math.max(far[k],x[k]*point.x+z[k]*point.z-penalty)
    }
    let gap=-2,axis=0
    for(let i=0;i<planes;i++){
       const d=near[i]-far[i]
       if(d>gap){gap=d;axis=i}
    }
    if(gap>=.005)return
    // Average nearby directions, keeping the full correction along
    // the separating axis even at a tie between two directions.
    let dx=0,dz=0
    for(let i=0;i<planes;i++){
       const w=smoothstep(gap-.024,gap,near[i]-far[i])
       dx+=w*x[i];dz+=w*z[i]
    }
    const f=(.005-gap)/(x[axis]*dx+z[axis]*dz)
    for(let j=0;j<p.length;j+=3){
       const u=pull[j/3]
       p[j]+=f*u*dx;p[j+2]+=f*u*dz
    }
 }
}
export function sleeves(mat:THREE.Material,dir:number){
 const g=new Tailor(),folded=new Tailor()
 drapeSleeve(g,dir,walking)
 drapeSleeve(folded,dir,resting)
 const restCloth=folded.geometry().getAttribute('position').array as Float32Array
 const hand=g.count*3
 const skin=s.skin
 // The little finger is on the trailing side of the hand. Each fingertip
 // rounds off separately and the thumb starts higher on the palm.
 g.form([
  [.855,.008,.019,.316,.198*dir],[.866,.014,.035,.316,.199*dir],
  [.88,.017,.039,.315,.204*dir],[.902,.02,.037,.315,.207*dir],
  [.923,.021,.034,.315,.21*dir],[.946,.023,.03,.312,.209*dir],
  [.96,.024,.028,.31,.207*dir],[.971,.023,.028,.31,.207*dir]
 ],skin,24)
 for(let j=0;j<4;j++){
    const z=.289+j*.0174,tip=[.823,.812,.805,.811][j],knuckle=.871+.004*j
    const width=[.00795,.009,.0098,.0094][j]
    const finger:Section[]=[]
    for(let i=12;i>=0;i--){
       const f=i/12,y=mix(knuckle,tip,f),x=dir*(.205-.012*f-.021*f*f)
       const h=width*(1+.053*sin(4*PI*f)-.101*f)*Math.sqrt(clamp((1.001-f)*9))
       finger.push([y,h,h*(1-.11*f),z+(j-1.5)*.002*f,x])
    }
    g.form(finger,skin,11)
 }
 const thumb:Section[]=[]
 for(let i=12;i>=0;i--){
    const t=i/12,r=.0137*(1-.229*t)*sqrt(clamp((1.002-t)*6))
    thumb.push([.926-.063*t,r,r,.338+.027*sin(t*2.092),dir*(.203-.024*t-.003*sin(3*t))])
 }
 g.form(thumb,tint(s.skin,.975),13)
 const mesh=g.item(mat,'넓은 소매와 손')
 const p=mesh.geometry.getAttribute('position').array as Float32Array
 const update=adjust(mesh)
 // Keep the shoulder anchored while the cuff tracks the wrist. Precompute
 // the weights in the flat cloth so that the seams do not slip as it bends.
 const pull=new Float32Array(p.length/3),sleeve=pull.slice(),hang=pull.slice()
 for(let i=0;i<pull.length;i++){
    const y=p[3*i+1]
    const f=clamp(Math.floor(i/(sides+1))/bands)
    const arm=smoothstep(1.364,1.044,y)
    const slack=3*i<hand?smoothstep(.893,.62,y):0
    const attach=smoothstep(.03,.576,f)
    pull[i]=arm*smoothstep(.209,.975,f)*(1-.222*slack)
    sleeve[i]=arm*attach
    hang[i]=slack
 }
 const clearPalm=clearance(dir,hand,pull)
 const animate=(stride:number,strength:number,time:number,lag:number,body:THREE.Group,coat:MovingCoat)=>{
    // A reserved counter-swing. Resolve the arm as two links. Let the
    // elbows extend on the descent and carry the loose seams a little
    // behind the motion of the wrists.
    const rest=1-smoothstep(.045,.966,strength)
    const arm=smoothstep(.021,.708,strength)
    const step=stride*strength
    const upper=.075+.379*step,forearm=.468+.346*step
    const drop=.393-.275*cos(upper)-.241*cos(forearm)
    const depth=.275*sin(upper)+.241*sin(forearm)-.295
    const forward=.5+.5*step
    const lift=sin(rest*PI)
    const sweep=smoothstep(.478,.953,strength)
    // Bring the wrists in front of the moving skirt before folding them.
    const approach=depth*sweep+.046*lift
    const angle=rest*1.476,ca=cos(angle),sa=sin(angle),cp=cos(1.298*rest),sp=sin(1.298*rest)
    update((j,x,y,z)=>{
      const weight=sleeve[j/3],loose=hang[j/3]
      const elbow=smoothstep(-.174,.243,z)
      const handShift=weight*(.611+.389*elbow-.112*loose)
      const space=(.067-.043*forward)*arm+.024*lift
      p[j]=x+dir*(space*(.179*weight+.821*pull[j/3])+.0041*weight*sin(1.9*time+dir))
      p[j+1]=y+handShift*(drop*sweep+.012*lift)+.006*loose*lag*strength
      p[j+2]=z+handShift*approach+loose*strength*(.047*lag+.018*sin(time*1.91))
      if(rest>0){
         if(j>=hand){
            const u=x*dir-.207,v=y-.95
            // Rotate the palm towards the abdomen as the hands overlap.
            const f=clamp(-v/.147),a=u+f*f*.021*rest,b=z-.313
            const h=a*cp-b*sp
            p[j]+=dir*(ca*h-u+sa*v-.146*rest)
            p[j+1]+=(ca-1)*v-sa*h+(.091+.004*dir)*rest
            p[j+2]+=a*sp+b*(cp-1)-(.073-.021*dir)*rest
         }else{
            p[j]+=(restCloth[j]-x)*rest
            p[j+1]+=(restCloth[j+1]-y+.009*dir*weight)*rest
            p[j+2]+=(restCloth[j+2]-z+.019*dir*weight)*rest
         }
      }
    })
    clearPalm(p,body,coat)
    mesh.geometry.computeVertexNormals()
 }
 return {mesh,animate,handStart:hand/3}
}
function shoe(color:number,side:number){
 const g=new Tailor()
 // White beoseon with a turned seam; dark hye, light line across the toe and heel.
 g.form([[-.054,.036,.093,.041],[-.022,.037,.088,.038],[.017,.038,.055,.007],[.093,.039,.045,0],[.122,.041,.044,.003]],s.stocking,24,Tex.Cloth,.016)
 const rows:Section[]=[
  [-.087,.043,.128,.054],[-.082,.051,.137,.054],[-.07,.054,.139,.054],
  [-.059,.054,.141,.054],[-.043,.054,.14,.053],[-.031,.051,.126,.047],
  [-.024,.048,.12,.044],[-.021,.043,.114,.041]]
 const fit=(y:number,a:number,[x,t,z]:V3):V3=>{
    const heel=clamp((.082-z)/.14),toe=smoothstep(.11,.2,z)
    return [x*(1-.271*heel)+side*z*.071,t+.026*toe+smoothstep(-.071,-.021,y)*.039*heel,z]
 }
 g.form(rows,color,36,Tex.Cloth,0,fit)
 g.form([[...rows[0]],[-.087,.001,.002,.055]],0x211e1b,36,Tex.White,0,fit)
 const edge:V3[]=[]
 for(let j=0;j<=42;j++){
   const a=j*tau/42
   edge.push(fit(-.023,a,[.049*sin(a),-.023,.044+.122*cos(a)]))
 }
 g.tube(edge,.0034,s.edge)
 for(const dir of [-1,1]){
   g.tube([[.036*dir+side*.008,-.024,.121],[.031*dir+side*.011,-.008,.147],[.006*dir+side*.012,-.004,.16]],[.0052,.0043,.0033],s.ivory)
 }
 return g
}
export function makeLeg(mat:THREE.Material,side:number){
 const thigh=new Tailor(),shin=new Tailor()
 thigh.form([[-.47,.057,.065],[-.442,.078,.08],[-.371,.086,.088],[-.18,.081,.087],[-.039,.072,.086],[.033,.063,.063]],s.ivory,22,Tex.Cloth,.069)
 shin.form([[-.375,.042,.047],[-.349,.044,.052],[-.305,.051,.057],[-.273,.074,.081],[-.248,.087,.084],[-.218,.079,.08],[-.141,.084,.085],[-.048,.086,.086],[.021,.076,.077],[.048,.062,.061]],s.ivory,32,Tex.Cloth,.062)
 for(const y of [-.312,-.301,-.299])shin.ring(y,.05,.053,.0061,0xe7dcc4)
 shin.oval(.051*side,-.313,0,.018,.029,.026,s.ivory)
 shin.tube([[.049*side,-.315,.001],[.053*side,-.351,.023],[.048*side,-.382,.013]],[.0063,.005,.0042],s.ivory)
 const a=thigh.item(mat,'바지 윗부분'),b=shin.item(mat,'바지 · 대님'),c=shoe(s.shoe,side).item(mat,'버선과 혜')
 const yaw=side*.07,cy=cos(yaw),sy=sin(yaw)
 const h=c.geometry.getAttribute('position')
 const sole:V3[]=[]
 for(let i=0;i<h.count;i++)if(h.getY(i)<.019)sole.push([h.getX(i),h.getY(i),h.getZ(i)])
 // Contact is evaluated at the heel, ball and turned toe after rotating
 // the shoe. In the stance phase its horizontal travel cancels the stride.
 function step(cycle:number,strength:number,surface?:Footing,scale=1){
    let t=cycle+(side<0?.5:0)
    t-=Math.floor(t)
    const stance=.522,u=.087*side,swing=clamp((t-stance)/(1-stance))
    const angle=strength*(.205*smoothstep(.367,.567,t)-.135*(1-smoothstep(0,.142,t))
       +.128*sin(PI*swing)-.34*smoothstep(.642,.964,t))
    const hz=.005+side*.017*cos(cycle*tau)*strength
    const m=sin(angle),k=cos(angle)
    const length=stride*scale*strength,from=(stance*.5-t)*length+side*.014*(1-strength)
    // Fix the ball on its tread, clearing the next riser. A shoe may extend
    // past the edge of a stone step by a few centimetres.
    const place=(v:number)=>{
       const centre=v+.05,level=surface?surface(u,centre):0
       if(surface)for(const dir of [-1,1]){
          const edge=dir*.193
          if(surface(u,centre+edge)<level+.076)continue
          let lo=0,hi=1
          for(let i=0;i<6;i++){
             const f=(lo+hi)*.5
             if(surface(u,centre+edge*f)>level+.076)hi=f
             else lo=f
          }
          v+=edge*(lo-1)
          break
       }
       return {v,level}
    }
    // Interpolate two floor contacts during swing so the toes start rising
    // before they reach a flight of steps.
    const a=place(from),b=swing?place(from+length):a
    const h=clamp(b.level-a.level,-.36,.36),move=smoothstep(0,1,swing)
    const lift=sin(PI*swing),bias=clamp(h*3,-1,1)*lift*lift
    let forward=mix(a.v,b.v,move-.127*bias)+.087*m+(1-k)*(angle>0?.119:-.074)
    let support=-1
    // On the way down a sloping relief can end at a vertical riser.
    // If the entire shoe has crossed that edge before the hips, limiting
    // ankle extension alone would leave the stance foot suspended.
    // Shorten just this landing until the sole can reach the upper lip.
    for(let attempt=0;attempt<7;attempt++){
       let contact=-1
       support=-1
       for(const [x,y,z] of sole){
          const v=z*k+y*m
          const up=surface?surface(u+x*cy+v*sy,forward+v*cy-x*sy):0
          const rise=clamp(up,-.27,.46)
          support=Math.max(support,rise-y*k+z*m)
          contact=Math.max(contact,up-y*k+z*m)
       }
       if(swing||support-contact<.001||attempt===6)break
       forward*=.79
    }
    const airborne=mix(a.level,b.level,move+.197*bias)+.087
       +strength*lift*(.094+.343*abs(h))
    const ankle=swing?Math.max(support,Math.min(.384,airborne)):support
    return {u,hz,forward,ankle,angle}
 }
 function pose(target:ReturnType<typeof step>,bob:number,sway:number){
    const {u,hz,forward,ankle,angle}=target
    const hip=.941+bob
    // Two-link inverse kinematics. Both joints move around the weight-bearing foot.
    const dy=hip-ankle,dz=forward-hz,d=Math.hypot(dy,dz)
    const L=.431,J=.426
    const dt=(L*L-J*J+d*d)/(2*d)
    const rise=Math.sqrt(Math.max(0,L*L-dt*dt))
    const ky=hip+(dz*rise-dy*dt)/d,kz=hz+(dy*rise+dz*dt)/d
    a.position.set(u+sway*.5,hip,hz)
    a.rotation.x=-Math.atan2(kz-hz,hip-ky)
    b.position.set(u,ky,kz)
    b.rotation.x=-Math.atan2(forward-kz,ky-ankle)
    c.position.set(u,ankle,forward);c.rotation.set(angle,yaw,0,'YXZ')
    return {rise:ky,hz,hip,kz,ankle,forward}
 }
 return {meshes:[a,b,c],step,pose}
}
