import {span,at,rad,type V3,type Building} from '../../plan'
import {paint as p,Tex,tint} from '../palette'
import {frame,column,type Frame} from '../timber'
import {court} from '../courts'
import {roof,underGable,type Level,type Ceramics} from '../roofs'
import {cap,stair} from '../masonry'
import {gatePull} from '../carvings/hardware'
import {ridgeFigures} from '../carvings/japsang'
import {flankRow,middleRow,sleeveDragon} from '../carvings/daehan'
import type {Brush} from '../brush'
import type {Ramp} from '../../sections'

const {sin,PI}=Math,white=0xffffff,earth=0xdbc6a6
const grey=0xcac2ae

function flight(g:Brush,s:Ramp,lod:Level){
 const {x,z,angle,w,length:l,top:h,bottom:y,n}=s
 if(s.kind!=='incline'){
    if(lod<2)return stair(g,s,lod)
    g.set(x,0,z,angle)
    for(let j=0;j<n;j++){
       const m=j%2?3:4,D=l/n,H=h-(h-y)*j/n
       for(let i=0;i<m;i++){
          const X=(i+.5-m/2)*w/m
          g.pin(X,(H+y)/2-.011,D*(j+.5),w/m-.009,H-y+.021,D+.002,
             tint(p.stone,.968+.038*sin(5.9*i+3.601*j)),Tex.Granite,.71,D)
          g.pin(X,H-.048,D*(j+1),w/m-.013,.061,.016,p.stone,Tex.Granite)
       }
    }
    return
 }
 g.set(x,0,z,angle)
 g.quad([-w/2,y+.009,l],[w/2,y+.009,l],[w/2,h+.009,0],[-w/2,h+.009,0],earth,Tex.Earth,1.92,1.647)
 for(const a of [-w/2,w/2])g.tri([a,y-.035,l],[a,h,0],[a,y-.035,0],p.slab,Tex.Granite,2,.4)
 if(!lod)return
 for(const k of [-1,1]){
    // Exposed retaining course under the rear slope, finished so that
    // the earth, rather than a kerb, meets the upper landing.
    if(s.angle<PI)continue
    const d=l/6
    for(let i=0;i<6;i++){
       const a=i*d,b=a+d,u=k*(w*.5-.111)
       g.stamp('cube',[u,(h+y-(h-y)*(i+.5)/6)*.5-.024,(a+b)*.5],[.231,0,0],[0,(h-y)*(1-(i+.5)/6)+.039,0],[0,-(h-y)/6,d-.007],p.slab,Tex.Granite,.14,.397)
    }
 }
}

// One side of a 21.25 kan U-shaped coping, including the cheek and
// the run flanking the ramp. The article gives only the total length.
// Each axial half in this interpretation is 8.41+1.04+1.626+8.24 m.
function edging(g:Brush,b:Building,lod:Level){
 const h=b.platform
 for(const k of [-1,1]){
    const x=2.941*k,w=.364
    const line=(u:number,a:number,c:number,r:number,t:number,count:number)=>{
       const n=lod===2?count:1,d=(c-a)/n
       for(let j=0;j<n;j++){
          const y=r+(t-r)*(j+.5)/n
          g.stamp('cube',[u,y-.131,a+(j+.5)*d],[w,0,0],[0,.262,0],[0,(t-r)/n,d-.008],
            tint(p.stone,.963+.036*sin(j*2.381+k*2)),Tex.Granite,.23,d*.622)
          if(lod===2)g.stamp('cube',[u,y-.035,a+(j+.5)*d],[w+.015,0,0],[0,.059,0],[0,(t-r)/n,d-.01],p.stone,Tex.Granite,.21,d*.513)
       }
    }
    line(9.24*k,0,8.41,h+.175,h+.175,6)
    g.pin(k*8.722,h+.075,8.228,1.04,.212,w,p.stone,Tex.Granite)
    line(8.2*k,8.41,10.036,h+.175,.234,1)
    const n=lod?8:1
    // Tapered blocks under the sloping wing cheek and the long strip
    // on either side of the packed approach.
    for(const [u,d,a,c] of [[x,3.89,.714,.495],[k*8.2,1.626,.661,.119]]){
       for(let j=0;j<n;j++){
          const t=a+(c-a)*(j+.5)/n
          g.pin(u,t*.5-.018,8.41+(j+.5)*d/n,w-.026,t+.036,d/n+.001,p.slab,Tex.Granite)
       }
    }
    line(x,5.6,8.41,.799,.799,2)
    line(x,8.41,12.3,.799,.56,3)
    g.pin(x,.281,12.67,w,.562,.734,p.slab,Tex.Granite,.154,.384)
    if(lod===2){
       g.pin(x,.523,12.67,w+.015,.052,.731,p.stone,Tex.Granite)
       g.beam([x,.552,12.314],[x,.552,13.036],.087,.084,p.slab,'roll',Tex.Granite)
    }
    g.part(lod===2?sleeveDragon.near:sleeveDragon.far,x,0,13.44,k>0?.46:.45,k>0?.617:.627,.8,grey)
 }
}

// 2005 survey plans 132–134. The centre stiles are higher, but all
// three leaves have five lines of iron studs carried by transverse bars.
function doors(g:Brush,b:Building,xs:number[],lod:Level){
 const street=b.id==='대한문'
 const low=b.platform+.013,top=b.platform+b.columnHeight
 for(const [i,[width,h,n]] of b.survey!.leaves!.entries()){
    const central=i===1,L=width/2,m=(xs[i]+xs[i+1])/2
    const y=low+h+.006,wide=xs[i+1]-xs[i]-.383
    g.pin(m,(y+top)/2,.006,wide,top-y,.322,p.red2,Tex.Wood)
    if(lod){
       g.pin(m,y+.102,.176,wide,.204,.086,white,Tex.HeadBeam,1.05,1)
       if(!central&&top-y>.63){
          const c=street?14:Math.floor((wide-.043)/.262)
          g.box(m,y+.459,0,wide,.355,.357,0x9b3829,Tex.Wood)
          for(let j=-c;j<=c;j++)g.pin(m+j*.131,y+.46,.171,.044,.369,.041,0xcb5c39,Tex.Wood)
          g.pin(m,y+.269,0,wide,.15,.43,p.red2,Tex.Wood)
       }
    }
    for(const k of [-1,1]){
       const x=m+k*(L+.051),z=-L/2-.018,axis=-k*PI/2
       const count=central?6:5,plate=central?middleRow:flankRow
       g.pin(x+.104*k,low+h/2,.01,.215,h,.341,p.red2,Tex.Wood)
       g.pin(x,low+h/2,z,.092,h,L-.003,0x963529,Tex.Wood,.84,1.531)
       if(!lod)continue
       for(let j=0;j<count;j++){
          const d=L/count
          g.pin(x,low+h/2,-.018-d*(j+.5),.1,h-.005,d-.006,j%2?0xab4835:0x9e3e2d,Tex.Wood,.42,1.687)
       }
       for(let j=0;j<n;j++){
          const a=low+(street?central?.373+j*1.103:.36+.973*j:h*(.079+.854*j/(n-1)))
          g.pin(x+.109*k,a,z,.123,.151,L-.063,0x803128,Tex.Wood)
          g.part(lod===2?plate.near:plate.far,x-.049*k,a,z,L*.5,1,1,white,Tex.White,1,1,axis)
       }
       if(lod===2){
          gatePull(g,x-.058*k,low+1.32,-L+.128,axis,1.181,1.109,true)
          g.pin(x+.06*k,low+1.025,-L+.178,.033,.67,.127,p.ink,Tex.Iron)
          for(const a of [.721,1.101])g.pin(x+.123*k,low+a,-L+.18,.129,.081,.091,0x433930,Tex.Iron)
          g.pin(x-k*.058,low+.109,-.147,.021,.211,.247,p.ink,Tex.Iron)
       }
    }
 }
}

const sides:NonNullable<Frame['face']>=(g,b,f,xs,j,lod)=>{
 if(j%2===0)return
 // The police and ticket booths seen in the modern drawings are gone.
 // Plank screens and two dark ledges remain between the end posts.
 const h=f.crown-f.base
 for(let i=1;i<xs.length;i++){
    const a=xs[i-1],b=xs[i],w=b-a,x=(a+b)/2,y=f.base
    g.box(x,y+h*.5,0,w,h,.118,0xd7ad84,Tex.Wood,1.5,2)
    if(!lod)continue
    for(let m=1;m<14;m++)g.pin(a+w*m/14,y+h/2,0,.018,h,.131,0x9a6651,Tex.Wood)
    for(const k of [.28,1.404,3.667,h-.182]){
       g.pin(x,y+k,0,w,.268,.294,p.red2,Tex.Wood)
       if(lod===2)g.pin(x,y+k-.105,0,w,.027,.31,0xc3573c,Tex.Wood)
    }
    g.pin(x,y+.139,0,w,.278,.363,p.slab,Tex.Granite)
 }
}

// Only the two ends are coffered (five by eight flowers per end).
// The much taller central bay is open to the rafters.
function ceiling(g:Brush,b:Building,xs:number[],lod:Level){
 const h=b.platform+b.columnHeight,H=h+1.728
 for(const u of xs){
    const end=Math.abs(u)>6
    g.pin(u,h+.784,0,.419,.512,8.538,white,Tex.HeadBeam,1,2.263)
    g.pin(u,h+.497,0,.358,.139,8.481,white,Tex.Cheomcha,1,7)
    g.pin(u,h+1.275,0,.328,.277,4.078,white,Tex.BeamMiddle,1,2)
    for(const a of [-1,1]){
       g.pin(u,h+.991,a*2.081,.361,.417,.449,white,Tex.ArmSide)
       if(!end)g.pin(u,h+1.809,a*2.081,.369,1.386,.389,white,Tex.Meoricho)
    }
 }
 for(const a of [-1,1]){
    const l=a<0?xs[0]+.47:xs[2]+.335,t=l+3.7,w=t-l,z=1.1
    const c=(l+t)/2
    g.quad([l,H,-z],[t,H,-z],[t,H,z],[l,H,z],white,Tex.Coffer,4,2.5)
    for(const k of [-1,1]){
       g.pin(c,H-.016,k*z,w+.081,.19,.174,white,Tex.HeadBeam)
       g.pin(c+k*w/2,H-.027,0,.181,.178,2*z,white,Tex.HeadBeam)
    }
    if(lod===2){
       for(let i=1;i<8;i++)g.pin(l+w*i/8,H-.029,0,.054,.061,2*z,p.green,Tex.Wood)
       for(let i=1;i<5;i++)g.pin(c,H-.03,z*(i/2.5-1),w,.062,.052,0xb05234,Tex.Wood)
       for(const k of [-1,1])for(let j=0;j<13;j++){
          const x=l+(j+.5)*w/13
          g.beam([x,H+.047,k*z],[x,H-.239,k*3.211],.144,.152,j%2?0x578a6a:0x478269,'roll')
       }
    }
 }
 for(const k of [-1,1]){
    for(const [z,v] of [[3.473,1.312],[2.036,1.794]]){
       g.pin(0,h+v,k*z,b.width,.236,.317,white,Tex.BeamMiddle,5,1)
       if(lod===2)g.pin(0,h+v-.129,k*z,b.width,.061,.267,white,Tex.Cheomcha,15,1)
    }
    const n=lod===2?32:16
    const r=h+3.603
    g.quad([-2.85,h+1.544,k*3.454],[2.85,h+1.544,k*3.454],[2.85,r,0],[-2.85,r,0],0x466358,Tex.Wood)
    for(let j=0;j<n;j++){
       const u=5.66*((j+.5)/n-.5)
       g.beam([u,h+1.507,k*3.461],[u,r-.063,0],.136,.138,0x97c2a1,'roll')
    }
 }
 g.pin(0,h+3.321,0,7.21,.373,.347,white,Tex.BeamMiddle,2,1)
}

export function* daehanmun(g:Brush,b:Building,lod:Level){
 const s=b.survey!,x=span(b.grid[0]),z=span(b.grid[1])
 const base=b.platform,crown=base+b.columnHeight,eave=s.eave!
 court(g,b,lod,flight)
 g.floor(0,base+.01,0,14.446,b.depth+.06,earth,Tex.Earth,3.241,1.882)
 edging(g,b,lod)
 yield
 frame(g,b,{x,z,base,crown,eave,mode:'passage',customPosts:true,sign:true,face:sides},lod)
 for(const u of x)for(const v of z)column(g,u,v,base,b.columnHeight,.54,false,lod,false,true,false,s.postBase)
 doors(g,b,x,lod)
 if(lod)ceiling(g,b,x,lod)
 yield
 const pieces:Ceramics[]=([[[.329,.44,.492],[.37,.356,.49]],[[.17,.462,.492],[.3,.359,.465]],
   [[.175,.456,.529],[.36,.36,.492]],[[.175,.45,.529],[.29,.36,.435]]] as [V3,V3][]).map(([dragon,tosu])=>({line:ridgeFigures(b,0,1),dragon,tosu}))
 roof(g,b,{w:b.width,d:b.depth,e:s.overhang!,y:eave,top:s.ridgeSection![0]-.694,inset:s.inset,
    ceramics:(u,v)=>pieces[(u>0?1:0)+(v<0?2:0)]},lod)
}

// The gate is flanked by squared stone on both photographs. Change
// only these two lengths. The curtain turns at the adjoining building.
export function flankingWall(g:Brush,b:Building,lod:Level){
 const {width:w,height:h,depth:d}=b,top=h-.34
 const c=0xc1b9aa
 if(lod===2){
    g.box(0,top/2,0,w,top-.036,d-.045,0x897f73,Tex.Granite)
    const n=14,step=top/n
    for(let j=0;j<n;j++){
       const m=j<3?Math.round(w/1.18):Math.round(w/.461)
       const seam=(i:number)=>w*((i===0||i===m?i:i+(j%2?.215:-.175)+.077*sin(j*11+i*2.74))/m-.5)
       const H=step*j
       for(let i=0;i<m;i++){
          const l=seam(i),r=seam(i+1)
          const t=tint(j<3?0xcabfad:c,.872+.168*(.5+.5*sin(i*26.122+j*4.81)))
          g.pin((l+r)/2,H+.5*step,0,r-l-.012,step-.013,d+.007*sin(i+j),t,Tex.Granite,(r-l)*.533,.187)
       }
    }
 }else g.box(0,top/2,0,w,top,d,c,Tex.Blocks,w*.61,top*.814)
 g.pin(0,top-.078,0,w+.051,.194,d+.126,p.granite,Tex.Granite,w*.618,.161)
 cap(g,w,d,top,lod,p.tile,true)
}

// Jowonmun and Junghwamun share a 3 x 2 bay paljak composition.
// Work between the real column centres. The line of the door sills
// in both plans is offset slightly from the roof's transverse axis.
// Polished round seat cut directly into a square flag, as seen on
// the 2021 record photographs, retaining the taper of the post above.
export function imperialColumn(g:Brush,b:Building,x:number,v:number,lod:Level,d=b.survey!.postWidth!){
 const base=b.platform,h=b.columnHeight,r=b.survey!.postBase!
 column(g,x,v,base+r-.013,h-r+.013,d,false,lod,false,true,true)
 g.pin(x,base+.012,v,d*2.373,.071,d*1.918,p.slab,Tex.Granite)
 if(lod<2)g.part('wood',x,base+r*.52,v,d*1.308,r,d*1.308,p.slab,Tex.Granite)
 else g.lathe(x,base,v,[[d*.732,.031],[d*.694,.061],[d*.608,r-.024],[d*.584,r],[0,r]],
      21,p.slab,Tex.Granite)
}

export function imperialFrame(g:Brush,b:Building,lod:Level){
 const s=b.survey!,x=span(b.grid[0]),z=span(b.grid[1])
 const base=b.platform,crown=base+b.columnHeight,eave=s.eave!,w=b.width,d=b.depth
 frame(g,b,{x,z,base,crown,eave,mode:'passage',customPosts:true,sign:!!s.tablet,face:sides},lod)
 for(const u of x){
    for(const v of z){
       if(b.id==='중화문')imperialColumn(g,b,u,v,lod)
       else column(g,u,v,base,b.columnHeight,s.postWidth!,false,lod,false,true,false,s.postBase)
    }
 }
 const [a,t]=at(b,0,z[1])
 g.set(a,0,t,b.orientation*rad)
 doors(g,b,x,lod)
 g.origin(b)
 if(!lod)return

 // Tie beams, short uprights, round purlins and a field of painted
 // rafters on both slopes, seen looking up through the wide middle bay.
 const r=eave+1.413,spanInside=2*underGable(b)
 // Keep even the splayed end of the roof lining inside the vertical
 // boards of the gable. Bridge the remaining space on each side below
 // the little hip, where the boards meet the tiles.
 const lining=spanInside-.154
 for(const u of x){
    g.pin(u,crown+.507,0,.362,.514,d+.667,white,Tex.HeadBeam,1,2)
    g.pin(u,crown+.234,0,.334,.092,d+.617,white,Tex.Cheomcha,1,8)
    for(const k of [-1,1]){
       const a=d*.274*k
       g.pin(u,crown+1.041,a,.331,.875,.384,white,Tex.Meoricho)
       g.pin(u,crown+1.314,a,.355,.131,.737,p.green,Tex.Wood)
       g.pin(u,crown+1.417,a,.298,.113,1.123,white,Tex.Cheomcha)
       g.pin(u,crown+1.067,a,.391,.264,.418,white,Tex.Cheomcha)
    }
    g.pin(u,crown+1.697,0,.329,.451,d*.584,white,Tex.BeamMiddle,1,2)
    if(Math.abs(u)<spanInside*.5)g.pin(u,(r+crown+1.842)/2,0,.293,r-crown-1.624,.334,white,Tex.Meoricho)
 }
 g.pin(0,r-.148,0,spanInside,.415,.382,white,Tex.HeadBeam,w*.364,1)
 for(const k of [-1,1]){
    const v=d*.5*k,h=eave-.135
    g.quad([-lining/2,h,v],[lining/2,h,v],[lining/2,r,0],[-lining/2,r,0],0x31504b,Tex.Wood,w*.497,d*.52)
    for(const side of [-1,1]){
       const u=side*lining/2
       g.tri([u,h,v],[u,r,0],[u,h,0],0x416559,Tex.Wood,1,1)
       g.quad([side*w/2,h,v],[u,h,v],[u,h,0],[side*w/2,h,0],0x416559,Tex.Wood,1,1)
    }
    g.pin(0,eave+.273,d*.274*k,(w+spanInside)*.5,.397,.389,white,Tex.BeamMiddle,w*.426,1)
    g.pin(0,h-.134,v,w,.265,.282,white,Tex.BeamMiddle,w*.349,1)
    const n=lod===2?Math.round(lining/.211):25
    for(let j=0;j<n;j++){
       const a=lining*((j+.5)/n-.5)
       g.beam([a,h-.041,v],[a,r-.055,0],.154,.163,j%2?0x5e8670:0x659680,'roll')
       if(lod===2)g.beam([a,h-.067,v],[a,h+.228,v*.788],.166,.17,white,'roll',Tex.Meoricho)
    }
 }
}

export function* jowonmun(g:Brush,b:Building,lod:Level){
 const s=b.survey!
 court(g,b,lod)
 // The proposed plan is paved right across the three independent openings.
 g.floor(0,b.platform+.009,0,14.14,8.17,0xc2bba9,Tex.Paving,11.5,4.5)
 yield
 imperialFrame(g,b,lod)
 yield
 roof(g,b,{w:b.width,d:b.depth,e:s.overhang!,y:s.eave!,top:s.ridgeSection![0]-.545,inset:s.inset},lod)
}
