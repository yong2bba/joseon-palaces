import {clamp,mix,random,smoothstep,tau,type V3} from '../plan'
import {sub,unit,cross} from '../render/brush'
import {Tex,tint} from '../render/paint'
import {silk as s,Tailor,section,type Section} from './tailor'

const {sin,cos,abs,exp,PI,sqrt}=Math
const brow=0x392720,eyeLevel=1.554
// Horizontal sections from the chin to the crown, in the local frame
// of the head. All the fine features follow the curved front surface.
const rows:Section[]=[
 [1.456,.008,.008,.055],[1.459,.024,.018,.055],[1.467,.046,.045,.034],
 [1.481,.056,.063,.017],[1.498,.065,.079,.002],[1.513,.069,.086,0],
 [1.528,.073,.094,-.005],[1.541,.076,.098,-.006],[1.553,.077,.095,-.008],
 [1.565,.077,.094,-.009],[1.576,.077,.1,-.009],[1.591,.076,.104,-.014],
 [1.613,.078,.101,-.013],[1.627,.077,.093,-.015],[1.641,.068,.082,-.017],
 [1.658,.054,.064,-.018],[1.67,.036,.041,-.019],[1.676,.011,.013,-.024]]
function bump(x:number,y:number){return exp(-x*x-y*y)}
function relief(u:number,y:number){
 const cheek=bump((u-.044)/.021,(y-1.537)/.019)
 const lips=bump(u/.032,(y-1.494)/.017)
 const chin=bump(u/.018,(y-1.467)/.01)
 const socket=bump((u-.033)/.018,(y-1.558)/.01)
 const ridge=.0157*bump(u/.0115,(y-1.54)/.026)
 const tip=.0138*bump(u/.0116,(y-1.522)/.008)
 const ala=.0082*bump((u-.013)/.0071,(y-1.519)/.0059)
 const crease=.0017*bump((u-.019-(1.519-y)*.36)/.0045,(y-1.506)/.012)
 const nose=(ridge+tip+ala)*smoothstep(1.51,1.518,y)
 return .0083*cheek+.0048*lips+.0034*chin-.0034*socket+nose-crease
}
function front(u:number,y:number,raise=0){
 const [w,d,z]=section(rows,y),f=sqrt(clamp(1-(u/w)**2))
 return z+d*f+smoothstep(.08,.59,f)*(relief(abs(u),y)+.014*(1-f)*smoothstep(1.466,1.537,y))+raise
}
function face(g:Tailor){
 // The angular samples are denser along the nose. The shared surface
 // shades continuously from the tip to both cheeks.
 const n=96
 const at=(y:number,a:number):V3=>{
    const [w,d,z]=section(rows,y),x=w*sin(a)
    return [x,y,cos(a)<0?z+d*cos(a):front(x,y)]
 }
 const slices=rows.flatMap(([y],i)=>{
    if(i===0)return [y]
    const prev=rows[i-1][0]
    const count=Math.ceil((y-prev)/(y<1.592?(y<1.529&&y>1.506?.0017:.0038):.015))
    return Array.from({length:count},(_,j)=>mix(prev,y,(j+1)/count))
 })
 for(let i=0;i<slices.length;i++){
   const y=slices[i]
   for(let j=0;j<=n;j++){
     const t=j*tau/n,a=t-.611*sin(t),p=at(y,a)
     const norm=unit(cross(sub(at(y,a+.01),at(y,a-.01)),sub(at(y+.002,a),at(y-.002,a))))
     const u=abs(p[0]),f=smoothstep(.02,.5,cos(a))
     const cheek=bump((u-.045)/.025,(y-1.532)/.018)*f
     const socket=bump((u-.032)/.022,(y-1.559)/.013)*f
     const lip=bump(u/.029,(y-1.493)/.009)*f
     const jaw=bump((u-.041)/.027,(y-1.48)/.021)
     const nose=bump(u/.016,(y-1.521)/.012)*f
     const flush=cheek+.76*lip+.85*nose
     const r=clamp(244+6*flush-19*jaw-21*socket,0,255)
     const gr=188-13*flush-12*jaw-26*socket,b=146-8*flush-9*jaw-20*socket
     const roots=smoothstep(1.486-.01*sin(u*59),1.468-.009*sin(u*59),y)*smoothstep(.044,.024,u)*f
     const tone=(.87+.13*smoothstep(1.457,1.486,y))*(1-.69*roots)
     const k=g.vertex(p,norm,(r<<16)|(gr<<8)|b,Tex.White,0,0,tone)
     if(i&&j)g.face(k-n-2,k-n-1,k,k-1)
   }
 }
}
function eye(g:Tailor,dir:number){
 const at=(u:number,y:number,d:number):V3=>[dir*u,eyeLevel+y,front(u,eyeLevel+y,d)]
 const mean=(t:number)=>.0001+t*.0016
 const upper=(t:number)=>mean(t)+.00348*sin(PI*t)**.834
 const lower=(t:number)=>mean(t)-.00308*sin(PI*t)**.84
 const surface=(u:number,h:number)=>.00137+.0016*bump((u-.031)/.011,h/.009)
 const width=.0322,inner=.0147
 const t1=(t:number)=>inner+width*t
 const border=(t:number)=>.00098+.00013*sin(PI*t)-.00016*t
 const top:V3[]=[],low:V3[]=[],lid:V3[]=[],crease:V3[]=[],shadow:V3[]=[],thick:number[]=[]
 for(let j=0;j<=16;j++){
   const t=j/16,u=t1(t),h=upper(t),l=lower(t),q=sin(PI*t)
   top.push(at(u,h,surface(u,h)))
   low.push(at(u,l,surface(u,l)))
   lid.push(at(u,h+.00039,surface(u,h)+.00041))
   crease.push(at(u,h+.00193+.00104*q,.00107))
   shadow.push(at(u,l-.00263-.00046*q,.00104))
   thick.push(border(t)*(.473+.61*q))
 }
 g.ribbon(low,top,0xefe3d2,Tex.White)
 const centre=.0306
 // Clip each iris to the lids to keep the eyes recessed in
 // profile and avoid a white or black disc sticking through either lid.
 for(const [r,color,d] of [[.0055,0x30231f,.00017],[.0046,0x60402b,.00027],[.00307,0x1c1714,.0004]]){
   const l:V3[]=[],h:V3[]=[]
   for(let j=0;j<=16;j++){
      const x=r*(j/8-1),u=centre+x,f=(u-inner)/width
      const span=sqrt(Math.max(0,r*r-x*x))
      const y1=Math.max(.0011-span,lower(f)),y2=Math.min(.0011+span,upper(f))
      l.push(at(u,y1,surface(u,y1)+d))
      h.push(at(u,y2,surface(u,y2)+d))
   }
   g.ribbon(l,h,color,Tex.White)
 }
 const [x,y,z]=at(centre-.00161*dir,.00236,.00359)
 g.oval(x,y,z,.00171,.00146,.00076,0xffedd5,7)
 g.tube(lid,thick,brow,6)
 g.tube(low,.00039,0xb46f58,5)
 g.tube(crease,thick.map(x=>x*.574),0xae694e,5)
 g.tube(shadow,thick.map(x=>x*.379),0xe0a381,4)
 const browLine:V3[]=[],r:number[]=[]
 for(let i=0;i<=12;i++){
    const t=i/12,u=.013+.0464*t
    browLine.push(at(u,.0155+.0038*sin(PI*t)-.00036*t,.00144))
    r.push(.00028+.00307*(.277+.797*sin(PI*t)**.676)*(1-t**5))
 }
 g.tube(browLine,r,0x412e25,7)
}
function ear(g:Tailor,dir:number){
 // A curved outer helix, a smaller folded ridge and lobe.
 g.oval(.0757*dir,1.537,-.001,.023,.059,.033,s.skin)
 g.oval(.085*dir,1.538,.001,.007,.036,.021,0xbe7053)
 const helix:V3[]=[]
 for(let i=0;i<=14;i++){
    const a=tau*(i/17-.123)
    helix.push([dir*(.083+.003*cos(a)),1.537+.026*sin(a),-.002+.013*cos(a)])
 }
 g.tube(helix,.0034,0xe9a379,6)
 g.tube([[dir*.087,1.523,.002],[dir*.089,1.532,-.004],[dir*.089,1.545,-.006],
    [dir*.087,1.551,.004],[dir*.084,1.545,.008]],.00212,s.skin,6)
 g.oval(.08*dir,1.514,.004,.012,.018,.017,s.skin)
}
function beard(g:Tailor){
 const rng=random(98)
 const p=(u:number,y:number,e:number):V3=>[u,y,front(u,y,e)]
 for(const dir of [-1,1]){
    const [a,b,c]=p(.01034*dir,1.5162,.00109)
    g.oval(a,b,c,.0065,.00325,.0045,0x904833,10)
    const moustache:V3[]=[]
    for(let j=0;j<=10;j++){
       const t=j/10
       moustache.push(p(dir*(.00128+.038*t),1.504-.004*t-.013*t*t,.0018+.003*t))
    }
    g.tube(moustache,[.0015,.0026,.0031,.0034,.0037,.0036,.0033,.0029,.0024,.0016,.00023],0x33251f)
    for(let j=0;j<21;j++){
       const u=.0016+rng()*.026,y=1.507-.149*u-7.2*u*u
       g.tube([p(dir*u,y,.0015),p(dir*(u+.006),y-.007,.006),
          p(dir*(u+.01+rng()*.008),y-.011-rng()*.008,.0068)],[.00028,.00086,.00008],tint(s.hair,.89+1.14*rng()),4)
    }
 }
 const mouth:V3[]=[],low:V3[]=[],high:V3[]=[]
 for(let j=0;j<=16;j++){
    const t=j/8-1,x=.022*t,y=1.4945+.00075*cos(t*PI)-.00078*exp(-(t*t)*25)
    const d=.0018+.0017*cos(t*PI*.5)
    mouth.push(p(x,y,d+.0004))
    low.push(p(x,y-.0045*(1-t*t),d-.0012))
    high.push(p(x,y+.0027*(1-t*t)*(1+.58*sin(abs(t)*PI*2)),d-.00089))
 }
 g.ribbon(low,mouth,0xcf8267,Tex.White)
 g.ribbon(mouth,high,0xb56351,Tex.White)
 g.tube(mouth,.00062,0x783f37,5)
 // Feather the lower beard into the jaw. The fine tapered locks extend
 // beyond the main mass at unequal lengths.
 g.form([[1.411,.004,.004,.066],[1.427,.016,.011,.065],[1.443,.023,.015,.065],
   [1.459,.031,.022,.063],[1.47,.03,.015,.071],[1.477,.02,.01,.076],
   [1.483,.008,.004,.08]],0x322521,26,Tex.White,.09)
 for(let j=0;j<65;j++){
    const t=rng()*2-1,u=abs(t),x=.037*t
    const y=1.482+rng()*.0041-.0097*sin(u*2.57)+.0027*u,k=1.403+.023*rng()+.019*u*u
    const line:V3[]=[p(x,y,.00055),p(x*.9,1.467,.007),
       [.026*t,1.447,.083-.016*u*u],[.019*t,1.435,.078-.014*u*u],[.013*t,k,.066+rng()*.009]]
    g.tube(line,[.000021,.00098,.00132,.00076,.000081],tint(s.hair,.821+rng()*.85),4)
 }
}
export function features(g:Tailor){
 face(g)
 for(const dir of [-1,1]){eye(g,dir);ear(g,dir)}
 beard(g)
}
