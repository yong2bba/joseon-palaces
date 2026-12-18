import type {V2,V3} from '../../plan'
import type {Surface} from '../surface'
import {Tex} from '../palette'
import {carving} from './chisel'
import {chase} from './bronze'
import {windHole} from './banquet-rail'
import {paper} from './sash'

const {sin,cos,PI}=Math
const clay=0x606165,rim=0x898a8d,red=0x9f3629,pine=0x39785e

// 2012 drawings pp.114–115. Three jars fitted to a central cylinder.
// The diameters in the two elevations differ from the overall height.
export const lotusPot=carving('부용정 절병통 삼단 호',(g,fine)=>{
   const n=fine?24:12
   g.lathe(0,0,0,[[.135,-.092],[.148,.003],[.169,.015],[.207,.057],[.226,.098],[.23,.146],[.224,.196],
      [.202,.239],[.169,.276],[.13,.303],[.096,.315],[.089,.445],[.12,.448],[.143,.465],
      [.15,.507],[.146,.555],[.119,.599],[.076,.617],[.066,.781],[.083,.795],[.092,.817],
      [.09,.85],[.08,.877],[.051,.905],[.033,1.066],[.032,1.144],[.045,1.161],[.045,1.186],[.023,1.221],[.001,1.25]],n,clay,Tex.Granite)
   if(fine)for(const [r,y] of [[.14,.002],[.123,.447],[.085,.798],[.041,1.15]])
      g.lathe(0,y,0,[[r-.043,-.018],[r+.009,-.007],[r+.007,.007],[r-.023,.013]],n,0x44464b)
},21)

// Extrude a timber or a ceramic profile along X. 'pole' is a point in
// the kernel of the side silhouette. A curved cut has separate normals.
function mould(g:Surface,curve:V2[],pole:V2,width:number,col:number,tex:Tex){
   const r=width*.5
   const q=([z,y]:V2,k:number):V3=>[k*r,y,z]
   for(let j=0;j<curve.length;j++){
      const a=curve[j],b=curve[(j+1)%curve.length]
      g.quad(q(a,1),q(a,-1),q(b,-1),q(b,1),col,tex,.35,.165)
      g.tri(q(a,1),q(b,1),q(pole,1),col,tex)
      g.tri(q(b,-1),q(a,-1),q(pole,-1),col,tex)
   }
}

// The scroll faces the centre of the roof. A flame leaves the jaw
// towards the outside. It has no separate dragon head or human figure.
const rolled=(library:boolean)=>carving(library?'취두 주합루 눈과 권운':'부용정 취두 권운과 이빨',(g,fine)=>{
   const outline:V2[]=[[.02,0],[.55,0],[.55,.334],[.542,.362],[.516,.38],[.31,.384],[.241,.394],
     [.185,.429],[.1,.563],[.063,.614],[.007,.644],[-.047,.65],[-.105,.64],[-.155,.608],[-.188,.562],
     [-.2,.507],[-.194,.453],[-.129,.324],[-.065,.238],[.003,.075]]
   mould(g,outline,[.128,.304],.254,clay,Tex.Granite)
   for(const d of [-1,1]){
      const line=(f:(t:number)=>V2,w:number,m:number,h=.128,c=rim,taper=0)=>
        chase(g,t=>{const [z,y]=f(t);return [d*h,y,z]},w,m,c,fine?6:4,taper,Tex.Granite)
      line(t=>{const v=1.52*PI-2.98*PI*t,r=.139*(1-.931*t)
         return [-.052+.029*(1-t)+r*cos(v),.512-r*sin(v)]},.017,fine?37:17,.132,rim,.38)
      line(t=>[.54-.268*t-.33*t*t,.357+.117*t**5],.015,12)
      line(t=>[-.044+.321*sin(PI*t*.97),.164+.119*cos(PI*t)],.016,fine?21:9,.131)
      if(library)line(t=>[.066+.077*cos(2*PI*t),.336+.037*sin(2*PI*t)+.021*cos(2*PI*t)],.013,fine?24:10,.131)
      if(!fine)continue
      for(let k=0;k<3;k++)
         line(t=>[.241+t*.249,.137+.034*k+(.032+.146*t)*t],.013,12,.131,rim,.83)
      if(!library)for(let k=0;k<12;k++){
         const a=k*PI/6
         line(t=>[.068+.044*cos(a)*t+.014*sin(a)*t*t,.357+.046*sin(a)*t-.014*cos(a)*t*t],.01,5,.131,0x797776,.46)
      }
      for(let k=0;k<4;k++)for(const j of [-1,1])
         line(t=>[.04+k*.049,.163+j*(.108-.007*k*k-.036*t)],.011,2,.133)
   }
   if(library)g.unitBlock()
},19)
export const lotusGuard=rolled(false),archiveGuard=rolled(true)

// Jangji WD-1, WD-2. Two opposed hooked stiles and four smaller
// corner cells in each of the three fields. All muntins are 12×33 mm.
const leaf=(hook:boolean)=>carving('부용정 '+(hook?'완자살':'띠살'),(g,fine)=>{
   const w=.424,h=hook?1.135:1.376
   paper(g,w,h,-.017,Tex.Hanji,0xfff7e3)
   const bar=(x:number,y:number,d:number,m:number)=>{
      if(fine)g.box(x,y,.001,d,m,.033,pine,Tex.Wood,d,m,3)
      else g.quad([x-d/2,y-m/2,.005],[x+d/2,y-m/2,.005],[x+d/2,y+m/2,.005],[x-d/2,y+m/2,.005],pine)
   }
   if(!hook){
      for(let i=0;i<8;i++)bar((i-3.5)*w/8,h/2,.012,h)
      for(const y of [.093,h*.5,h-.093])for(let i=-3;i<3;i++){
         if(y!==h*.5&&(i===-3||i===2))continue
         bar(0,y+(i+.5)*.046,w,.012)
      }
      return
   }
   for(let j=0;j<3;j++){
      const y=h*(j+.5)/3
      bar(0,y,w,.012)
      if(j)bar(0,y-h/6,w,.012)
      for(const a of [-1,1]){
         bar(.066*a,y,.012,h/3)
         for(const s of [-1,1]){
            bar(.142*a,y+.091*s,.15,.012)
            bar(.142*a,y+.14*s,.012,.098)
            bar(.104*a,y+.052*s,.088,.012)
            bar(.142*a,y+.053*s,.012,.109)
         }
      }
   }
},7)
export const lotusFret=leaf(true),lotusBars=leaf(false)
export const lotusVent=carving('부용정 궁판 안상',(g,fine)=>{
   windHole(g,.236,.145,.021,.083,.032,fine,red)
},9)
export const lotusStay=carving('부용정 계자각',(g,fine)=>{
   const line:V2[]=[[-.034,-.109],[.033,-.109],[.036,.188],[.047,.293],[.065,.343],[.115,.433],
     [.14,.44],[.157,.475],[.146,.499],[.102,.503],[.056,.481],[.024,.418],[-.013,.386],[-.034,.301]]
   mould(g,line,[.022,.352],.036,red,Tex.Wood)
   g.box(0,.519,.097,.057,.057,.193,pine,Tex.Wood,.071,.178)
   if(fine){
      g.box(0,-.033,.046,.04,.047,.025,0x68372c,Tex.Wood)
      for(const a of [-1,1])chase(g,t=>[a*.018,.483-.134*t*t,.14-.142*t],.005,8,0xd5915f,4,0,Tex.Wood)
      chase(g,t=>[.028*cos(t*2*PI),.193+.026*sin(t*2*PI),.04],.004,11,0xd8ad6f,4,.11,Tex.Wood)
   }
},8)
export const lotusWheel=carving('부용정 평난간 빗살과 고리',(g,fine)=>{
   const n=fine?20:9
   for(const a of [-1,1]){
      chase(g,t=>[.348*(t-.5),a*.241*(t-.5),a*.004],.01,1,0x6d9881,5,0,Tex.Wood)
      for(const k of [-1,1])
         chase(g,t=>[.212*a+k*(.043-.043*cos(PI*t/2)),.242-.139*t,.002],.01,6,0x6d9881,4,0,Tex.Wood)
   }
   chase(g,t=>[.083*cos(2*PI*t),.083*sin(2*PI*t),.01],.013,n,pine,5,0,Tex.Wood)
   if(fine)chase(g,t=>[.069*cos(2*PI*t),.069*sin(2*PI*t),.017],.006,n,0xd5c792,5,0,Tex.Wood)
},9)

// Ju-ham-nu, survey pp.266–267. The four fish sockets rise to a
// blade-like prow. Eyes sit high, just in front of the flared ears.
export const fishSocket=carving('주합루 물고기 토수',(g,fine)=>{
   const n=fine?20:8,body=0xd5d1ca,edge=0xfffbea
   // [axial station, underside, top, half-width]. The opening of the
   // mouth is at the timber end, not on the pointed nose.
   const course=[[0,.039,.39,.178],[.03,.032,.39,.176],[.07,.027,.37,.16],
     [.17,.021,.335,.149],[.27,.041,.325,.133],[.36,.083,.326,.108],[.44,.15,.341,.067],
     [.504,.249,.353,.022],[.525,.333,.354,.005]]
   const coords=(u:number,a:number):V3=>{
      const z=u*.525
      let j=1
      while(j+1<course.length&&z>course[j][0])j++
      const p=course[j-1],q=course[j],k=(z-p[0])/(q[0]-p[0])
      const h=p[2]+(q[2]-p[2])*k,l=p[1]+(q[1]-p[1])*k,r=p[3]+(q[3]-p[3])*k
      const f=(s:number)=>Math.sign(s)*Math.pow(Math.abs(s),.64)
      return [r*f(cos(a)),.5*(h+l+(h-l)*f(sin(a))),z]
   }
   for(let i=0;i<n;i++){
      const at=(j:number,r:number)=>coords(course[j][0]/.525,(i+r)*2*PI/n)
      for(let j=1;j<course.length;j++)
         g.quad(at(j-1,0),at(j-1,1),at(j,1),at(j,0),body,Tex.Iron,.181,.095)
      g.tri(at(8,0),at(8,1),[0,.344,.526],body)
      g.tri(at(0,1),at(0,0),[0,.2,0],0x78736e)
   }
   chase(g,t=>coords(.028,2*PI*t),.012,n,edge,5,0,Tex.Iron)
   for(const k of [-1,1]){
      const at=(u:number,a:number,x=0):V3=>{
         const [w,y,z]=coords(u,a)
         return [k*(x+w),y,z]
      }
      chase(g,t=>at(.478+.069*cos(t*2*PI),.974+.343*sin(t*2*PI),.006),.017,n,edge,6,0,Tex.Iron)
      chase(g,t=>at(.478,.967,.011+t*.017),.019,2,0x716d61,7,0,Tex.Iron)
      for(let j=0;j<(fine?3:1);j++)chase(g,t=>at(.43-.318*t,.693+j*.172+.576*t*t,.004),.016,8,edge,5,.48,Tex.Iron)
      chase(g,t=>at(.11+.868*t,-.969+.197*t),.011,n,0xb0a390,5,.53,Tex.Iron)
      if(fine)for(let i=0;i<8;i++)for(let j=0;j<5;j++){
         const u=.105+i*.084+(j%2)*.042,a=-.817+j*.304
         chase(g,t=>at(u+.055*sin(t*PI),a+.318*t),.0046,6,0xfff8e4,4,.25,Tex.Iron)
      }
   }
   g.unitBlock()
},16)

// The pavilion on Aeryeonji has four holes per uninterrupted face in
// the Dong-A copy. The present red bottle railing is a different design.
export const lowVent=carving('애련정 녹색 궁판',(g,fine)=>{
   windHole(g,.71,.272,.052,.128,.052,fine,0x498668)
},10)

// Two bulbous bodies above a ring of tiles, as silhouetted above the
// small roof in the Dong-A scroll. The Jondeokjeong neck ends in a cusp.
export const bottle=carving('후원 정자의 호형 절병통',(g,fine)=>{
   const n=fine?24:10
   g.lathe(0,0,0,[[.126,-.021],[.152,.003],[.172,.021],[.196,.066],[.209,.107],
      [.207,.152],[.194,.208],[.162,.248],[.114,.277],[.087,.285],[.078,.298],
      [.077,.326],[.112,.359],[.126,.397],[.125,.443],[.105,.486],[.074,.511],
      [.032,.52],[.001,.524]],n,clay,Tex.Granite)
   for(const y of [.294,.319])g.lathe(0,y,0,[[.073,-.009],[.096,-.005],[.095,.014],[.076,.019]],n,0x454648)
},15)
