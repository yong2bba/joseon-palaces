import {bounds,clamp,mix,random,smoothstep,tau,type Ground,type V3} from '../../plan'
import {land} from '../../land'
import {fan} from '../groves'
import type {Brush} from '../brush'
import {sub,unit,cross,mul,vadd} from '../surface'
import {Tex,tint} from '../palette'

const {sin,cos,min,max,abs}=Math
// An undercut lip above a broad sheet of exposed granite. The spring
// and its runnel belong to this one surface. The separate point in the
// inventory locates the spring without placing a well in front of it.
export function ornament(g:Brush,q:Ground,near:boolean){
 if(q.kind!=='outcrop')return
 const {x,z,w}=bounds(q.points),r=random(17731112)
 const height=q.height!,n=near?94:42,datum=land(x,z)
 // Intersect each transverse station with the same polygon used by the walker.
 const limits=(u:number)=>{
    const cuts:number[]=[]
    q.points.forEach(([l,v],i)=>{
       const [a,b]=q.points[(i+1)%q.points.length]
       if((l<=x+u)!==(a<=x+u))cuts.push(mix(v,b,(x+u-l)/(a-l))-z)
    })
    return [min(...cuts),max(...cuts)]
 }
 const stone=0xb5a496
 // Station, distance from centre along z, elevation, exposed material.
 // The lip doubles back over the spring. Outer stations taper into
 // the sloping base so neither end projects over the forecourt.
 const section=[
   [1,-.83,stone],[1,.037,stone],[.968,.146,stone],[.858,.283,stone],
   [.766,.407,stone],[.696,.446,stone],[.631,.458,stone],[.551,.478,0x746854],
   [.514,.523,0x423727],[.622,.614,0x8e7159],[.688,.653,0xb28867],
   [.679,.778,stone],[.612,.863,0x948574],[.452,.928,0x879154],[.331,.953,0x778344],
   [.129,.747,0x81934f],[.035,.362,0x938777],[0,-.64,stone]
 ]
 const rows:V3[][]=[]
 for(let i=0;i<=n;i++){
    const u=(i/n-.5)*w*.988
    const lip=smoothstep(2.481,1.306,abs(u-.184)),size=smoothstep(.003,.335,1-2*abs(i/n-.5))
    const [end,toe]=limits(u)
    const level=.933+.046*sin(u*.813)+.049*cos(u*1.734)
    const trace=section.map(([a,b],j):V3=>{
       const v=j/(section.length-1)
       const t=mix(1-v,a,lip*.84+.16)
       const spring=smoothstep(1.3,.084,abs(u))*(j<=8?1:0)
       const X=u+size*(.287*sin(v*9.153+u*.738)+.103*(r()-.5))+.163*spring*sin(j*2.437)
       const fault=smoothstep(.86,.058,abs(u+1.049+.226*(j-10)))*smoothstep(7,10,j)*smoothstep(14,12,j)
       const Z=mix(end,toe,clamp(t+size*(.168*sin(2.931*u-5*v)+.198*(r()-.5)-.383*fault)/(toe-end)))
       const foot=land(x+X,z+Z)-datum
       const fold=.111*cos(.713*u+v*5.45)+.068*sin(3.157*u-v*6.305)
       const profile=mix(.72*fold,fold+.181*sin(u+.17)+.084*sin(4.128*u-3.114*v),clamp((j-5)*.27))-.324*fault
       // Raise the banks at the two ends of the overhang.
       const edge=(1-lip)*smoothstep(.18,.51,v)*smoothstep(.8,.5,v)*height*.179
       const y=b<0?foot-.658:mix(foot,(b*height+edge)*level+profile+.103*(r()-.5),size)-.091*spring
       return [X,y,Z]
    })
    rows.push(trace)
 }
 const normal=(i:number,j:number)=>{
    const dx=sub(rows[min(n,i+1)][j],rows[max(0,i-1)][j])
    const dz=sub(rows[i][min(section.length-1,j+1)],rows[i][max(0,j-1)])
    return unit(cross(dx,dz))
 }
 for(let i=0;i<n;i++)for(let j=0;j<section.length-1;j++){
    const a=rows[i][j],b=rows[i+1][j],c=rows[i+1][j+1],d=rows[i][j+1]
    const slope=j>7&&j<12,shade=slope&&abs(a[0])<2
    const grassLine=11.92+sin(a[0]*.993)*1.346+(shade?1.688:0)
    const moss=j>grassLine&&j<16||j>3&&abs(a[0])>2.623&&j<14&&j>6+cos(a[0]*1.391)
    const face=shade&&abs(a[0]+1.174+.171*(j-10))<.359
    const tone=moss?0x758743:face?0x78746f:shade?section[j][2]:stone
    const flat=unit(cross(sub(b,a),sub(d,a))),k=shade&&(j===10||j===9)?.45:.755
    const vertex=(p:V3,u:number,v:number)=>{
       const m=unit(vadd(mul(flat,1-k),mul(normal(u,v),k)))
       const [x,y,z]=p
       const patina=.948+.121*sin(x*5.664-y*1.313)+.082*cos(x*11.029-z*.741)
       const vein=sin(3.44*x+y*.037+cos(z*1.132))*cos(z*1.502+y*2.547)
       const surface=vein>.82?0x85796d:tone
       return g.vertex(p,m,tint(moss?tone:surface,patina),moss?Tex.Moss:Tex.Granite,
          x*.679+.321*y,(z-y)*.671,shade&&v===8?.452:.978)
    }
    g.face(vertex(a,i,j),vertex(b,i+1,j),vertex(c,i+1,j+1),vertex(d,i,j+1))
    if(moss){
       const flower=j===12&&abs(a[0])>1.406||abs(a[0]+3.623)<.587&&j>7
       const grass=flower?0xbb487c:0x729236
       const count=flower?near?12:3:near?5:1
       for(let t=0;t<count;t++){
          const u=r(),v=r(),phi=r()*tau
          const p=(k:number)=>mix(mix(a[k],b[k],u),mix(d[k],c[k],u),v)
          fan(g,p(0),p(1)+.078+r()*.147,p(2)+.091,.586,.414+r()*.389,phi,r()-.488,
              t%4===1?0x799431:tint(grass,.91+.137*r()),flower&&t%4!==1?Tex.Bloom:Tex.Leaves)
       }
    }
 }
 // A dark cut and a finer thread of water descend the same triangles.
 for(let j=7;j>=2;j--){
    const iv=n/2-1
    const point=(v:number,t:number):V3=>{
       const a=rows[iv][v],b=rows[iv+1][v]
       const f=.51+.272*sin(3.724*v)
       return [mix(a[0],b[0],f),mix(a[1],b[1],f)+t,mix(a[2],b[2],f)+t*.71]
    }
    g.beam(point(j,.006),point(j+1,.006),.077+.026*sin(j),.013,0x605e4a,'cube',Tex.Granite)
    if(j>=3)g.beam(point(j,.017),point(j+1,.017),.025+.011*sin(j),.013,0x779186,'cube',Tex.Basin)
 }
}
