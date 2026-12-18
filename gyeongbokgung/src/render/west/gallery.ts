import {known,local,span,type Building} from '../../plan'
import {facade,stepsById} from '../../sections'
import {roofStep} from '../../land'
import type {Brush} from '../brush'
import {frontage} from '../timber'
import {transom} from '../carvings/western-gates'
import {gatePull} from '../carvings/hardware'
import {cloudWing} from '../carvings/wings'
import {stair} from '../masonry'
import {Tex,paint as p} from '../palette'
import {roof,overhang,tilePitch,strip,crest,fascia,type Curve,type Level} from '../roofs'

const white=0xffffff
// The gate frame serves as the end wall of the short vented bay.
function atPortal(b:Building,k:number){
 const q=b.survey?.valley
 return q?.[1]&&k*local(b,...known(q[0]).center)[0]<0
}
// Both the walking plane and the lower ends of the posts follow the
// slope of the lime floor under the second, horizontal run of eaves.
function paving(g:Brush,b:Building,lod:Level){
 const beds=b.survey!.court!.beds
 const ground=(u:number)=>{
    const [x,,w,,h,,fall=0]=beds.find(([x,z,w])=>!z&&Math.abs(u-x)<w/2+.0011)!
    return h-fall*((u-x)/w+.5)
 }
 for(const [x,z,w,d,y,,drop=0] of beds){
    const h=y-.5*drop,side=b.survey!.outside!
    function cut(v:number,dy:number,height:number,depth:number,color:number,tex:Tex){
       g.stamp('cube',[x,h-dy-height/2,v],[w,-drop,0],[0,height,0],[0,0,depth],
         color,tex,w/(tex===Tex.Blocks?3.1:1.984),height/1.40)
    }
    if(z){
       cut(z,0,.313,d,p.slab,Tex.Granite)
       continue
    }
    // Set the foot down into the ground under the tall northern
    // landing. Don't expose a void behind the steps on the open side.
    cut(0,.053,h+2.781-Math.abs(drop)/2,d-.027,0xb3a898,Tex.Blocks)
    cut(0,0,.143,d,0xe0dcca,Tex.Plaster)
    if(lod)for(const k of [-1,1]){
       const dz=(d/2-.258)*k
       cut(dz,-.006,k===side?.321:.253,.571,p.slab,Tex.Granite)
       const n=Math.ceil(w/1.985)
       for(let i=1;i<n;i++)g.pin(x+w*(i/n-.5),y-drop*i/n+.005,dz,.009,.005,.568,0x75685e)
    }
 }
 for(const s of stepsById.get(b.id)!)stair(g,s,lod)
 g.origin(b)
 return ground
}

// Vent in a vermilion plaster field. Faces on either side of the
// wall are finished differently (A-204, gg-4-30 and gg-4-33).
function fireWall(g:Brush,x:number,w:number,base:number,crown:number,lod:Level,bars=false){
 const h=crown-base,s=Math.min(h-.976,1.927),line=base+s
 const u=Math.min(.603,w/2-.332),a=.356,y=line+.517
 const brick=0x7c746c,warm=0xb86152,wood=0x7f382e,green=0x679a81
 g.pin(x,base+(s-.399)*.5,.047,w,s-.399,.233,white,Tex.GalleryStone,w/1.486,(s-.399)/1.518)
 g.pin(x,line-.233,.045,w,.432,.24,brick,Tex.Brick,w*.694,.612)
 g.pin(x,base+s*.5,-.105,w,s,.099,warm,Tex.Plaster,w*.612,.905)
 g.pin(x,line,0,w,.138,.365,0x733426,Tex.Wood,w*.435)
 if(lod){
    g.pin(x,base+.132,-.162,w,.124,.057,p.red2,Tex.Wood)
    g.pin(x,base+.245,-.161,w,.029,.025,0xdd987d)
    g.pin(x,line-.128,-.161,w,.028,.026,0xdd987d)
    for(const k of [-1,1])g.pin(x+k*(w*.5-.24),base+s*.502,-.159,.024,s-.205,.035,0xe99b75)
 }
 if(bars){
    const n=lod===2?Math.ceil(w/.193):8
    for(let i=1;i<n;i++)g.pin(x+w*(i/n-.5),(crown+line)*.5,0,.054,crown-line,.079,p.red2,Tex.Wood)
    g.pin(x,(crown+line)*.5,0,w,.103,.114,p.red,Tex.Wood)
    return
 }
 if(!lod){
    g.pin(x,(crown+line)*.5,0,w,crown-line,.209,warm,Tex.Plaster)
    g.pin(x,y,0,u*2,a*2,.276,p.deep)
    return
 }
 for(const k of [-1,1]){
    const v=w/2-u
    g.pin(x+k*(u+v/2),line+(crown-line)/2,0,v,crown-line,.205,warm,Tex.Plaster)
    g.pin(x+k*u,y,0,.102,2*a+.115,.261,green,Tex.Wood)
    g.pin(x,y+k*a,0,2*u,.095,.264,green,Tex.Wood)
    for(const m of [-1,1]){
       g.pin(x+k*(u+.057),y,m*.111,.027,2*a+.12,.031,0xfcd49f)
       g.pin(x,y+k*(a+.054),m*.111,2*u+.136,.031,.027,0xfcd49f)
    }
 }
 g.pin(x,.5*(crown+y+a),0,2*u,crown-y-a,.209,warm,Tex.Plaster)
 g.pin(x,.5*(line+y-a),0,2*u,y-a-line,.209,warm,Tex.Plaster)
 if(lod===1){g.pin(x,y,0,2*u,2*a,.155,p.deep,Tex.Vents,1,1);return}
 for(let i=-6;i<=6;i++)g.pin(x+i*u/7,y,0,.033,a*2,.103,0x455848,Tex.Wood)
 for(let i=-3;i<=3;i++)g.pin(x,y+i*a/4,0,2*u,.029,.094,0x607960,Tex.Wood)
}

function door(g:Brush,base:number,crown:number,lod:Level){
 const left=1.223,h=2.342,bar=base+h
 for(const k of [-1,1]){
   g.pin(k*left,base+h/2,-.596,.119,h,1.198,0x893f32,Tex.RedPlanks,1,1)
   g.pin(k*(left+.071),base+h*.5,0,.197,h,.275,p.red2,Tex.Wood)
   if(lod){
      for(const v of [.21,1.034,h-.246])g.pin(k*(left-.07),base+v,-.596,.049,.078,1.17,0x403437,Tex.Iron)
      gatePull(g,k*(left-.079),base+1.323,-1.029,-k*Math.PI*.5,.614,.613,lod===2)
   }
 }
 g.pin(0,bar,0,2.77,.199,.293,p.red2,Tex.Wood)
 const top=bar+.478
 g.pin(0,top,0,2.724,.104,.211,0x914833)
 for(let j=-2;j<=2;j++){
    g.part(lod===2?transom.near:transom.far,j*.48,bar+.266,0,.468,1.375,1.736,white)
    g.pin(j*.48+.238,bar+.266,0,.042,.361,.146,p.red,Tex.Wood)
 }
 g.pin(-1.198,bar+.266,0,.042,.361,.146,p.red,Tex.Wood)
 const h2=crown-top
 for(let i=-11;i<=11;i++)g.pin(.108*i,top+h2/2,0,.046,h2,.093,p.red2,Tex.Wood)
}

function skeleton(g:Brush,b:Building,lod:Level,ground:(x:number)=>number){
 const xs=span(b.grid[0]),w=b.width,d=b.depth*.5
 const {hi:c,eave}=facade(b)
 const [west,east]=[-1,1].map(k=>roofStep(b,k))
 const tee=b.survey?.valley
 const posts=xs.filter((x,i)=>{
    if(i&&i<xs.length-1)return true
    const end=i?1:0
    if(atPortal(b,end?1:-1))return false
    if(tee&&!tee[1]&&!b.survey?.roofJoints?.[end])return false
    if(!b.survey?.roofJoints?.[end])return true
    const rise=end?east:west
    return rise>0||rise===0&&!!end
 })
 for(const x of posts){
    const base=ground(x)
    for(const v of span(b.grid[1])){
       const h=c-base+(v?0:.808)
       const r=v?b.survey!.postWidth!:.42
       g.part(lod===2?'pillar':'roll',x,base+.09+h*.5,v,r,h-.149,r,p.red,Tex.Post)
       if(!lod)continue
       const a=v?r*4/3:.57
       g.pin(x,base+.096,v,a,.213,a,0xd4c6af,Tex.Granite)
       if(lod===2){
          for(const k of [-1,1]){
             const run=v?d:0
             if(v&&k!==Math.sign(v))continue
             g.part(cloudWing.near,x,c-.233,k*(run+.289),.411,.365,.842,white,Tex.White,1,1,k<0?Math.PI:0)
          }
       }
    }
    if(lod){
       g.pin(x,c+.147,0,.28,.456,d*2+.753,0x528e77,Tex.Wood)
       g.pin(x,c+.599,0,.261,.355,1.931,0x649479,Tex.Wood)
       for(const k of [-1,1]){
          if(lod===2){
             g.pin(x,c+.103,k*d*.492,d-.354,.332,.285,white,Tex.WestTie,1,1,Math.PI/2)
             g.pin(x,c+.134,k*(d+.35),.28,.286,.109,white,Tex.CrossEnd)
          }
       }
    }
 }
 for(const k of [-1,1]){
    const Z=d*k
    for(let j=1;j<xs.length;j++){
       const l=xs[j-1],r=xs[j],u=(l+r)/2
       g.pin(u,c-.067,Z,r-l,.282,.307,white,Tex.WestTie)
       if(lod){
          g.pin(u,c+.205,Z,r-l,.229,.299,white,Tex.WestTie)
          g.pin(u,c-.243,Z,r-l,.074,.192,0x296e58)
          g.pin(u,c+.614,k*1.004,r-l,.217,.213,white,Tex.WestTie)
       }
    }
    if(!lod)continue
    const edge=eave+.116,center=b.height-.553
    const W=w/2
    // The rafters run up from the eave to the two intermediate
    // purlins and thence to the crown. Read on the line at z=930.
    const q=Math.min(d*.51,1.015),mid=eave+(b.grid[1].length===1?.512:1.065)
    for(const [a,v,t,r] of [[d,edge,q,mid],[q,mid,0,center]]){
       g.quad([-W,v,k*a],[W,v,k*a],[W,r,k*t],[-W,r,k*t],0x96b4a2,Tex.Wood,w*.262,1)
       if(lod===2){
          const n=Math.ceil(w/.334)
          for(let j=0;j<n;j++){
             const x=((j+.5)/n-.5)*w
             g.beam([x,v-.071,k*a],[x,r-.071,k*t],.153,.146,0x468e77,'roll',Tex.Wood)
          }
       }
    }
 }
 if(lod)g.pin(0,b.height-.76,0,w,.277,.295,0x48836a)
}

// The short rake projecting over the lower roof (gg-4-35 and A-225).
// Start on the upper lip of the infilled gable, keeping its five
// courses so the tile surfaces meet across all distance bands.
function rake(g:Brush,b:Building,dir:number,lod:Level){
 const w=b.width*.5,e=overhang(b),d=b.depth*.5+e
 const pitch=tilePitch(b),y=b.survey!.eave!,h=b.height-y
 const a=b.orientation*Math.PI/180
 const phase=(Math.cos(a)*b.center[0]-Math.sin(a)*b.center[1])%(4*pitch)
 const extra=.814
 for(const k of [-1,1]){
    const panel:Curve=(u,t)=>{
       const p=(dir*u+1)/2
       return [dir*(w+p*extra),y+h*t*(.39+.61*t)+p*p*(.172+.057*t),k*d*(1-t)]
    }
    strip(g,panel,3,5,1,0,Math.hypot(h,d)/(4.13*pitch),0x565e69,pitch,false,0,0,phase)
    fascia(g,panel,false,k,3,extra,.165,e+.41,lod===2?1:lod,false,false,pitch,b,0,true,phase)
    for(let i=0;i<5;i++){
       const l=panel(dir,i/5),r=panel(dir,(i+1)/5)
       const z=.087*dir
       const a=panel(-dir,i/5),q=panel(-dir,(i+1)/5)
       g.quad(l,r,[r[0]-z,r[1]-.333,r[2]],[l[0]-z,l[1]-.333,l[2]],0x944137,Tex.Wood)
       g.quad([l[0]-z,l[1]-.321,l[2]],[r[0]-z,r[1]-.321,r[2]],
          [q[0],q[1]-.158,q[2]],[a[0],a[1]-.158,a[2]],0x587764,Tex.Wood)
       if(lod){
          crest(g,l,r,.113,lod,0x68696b)
          g.beam([l[0]-z,l[1]-.277,l[2]],[r[0]-z,r[1]-.277,r[2]],.137,.186,0xa04939)
          if(lod===2)for(let j=0;j<4;j++){
             const t=(i+j/4)/5,v=panel(dir,t),u=panel(dir,t+.033)
             g.beam([v[0]-z,v[1]-.019,v[2]],[v[0]+z*1.447,v[1]-.052,v[2]],.187,.234,0x6e7177,'wood',Tex.Granite)
             g.beam([u[0],u[1]-.058,u[2]],[u[0]+z*1.937,u[1]-.119,u[2]],.127,.187,0x93938e,'wood',Tex.Granite)
          }
       }
    }
 }
 crest(g,[w*dir,b.height,0],[(w+extra)*dir,b.height+.229,0],.14,lod,0x706f71)
}

export function* range(g:Brush,b:Building,lod:Level){
 const {hi,eave,lift}=facade(b),{width:w,depth:d}=b
 const ground=paving(g,b,lod)
 const val=b.survey!.valley
 const outside=b.survey!.outside!
 const xs=span(b.grid[0])
 const a=outside===1?0:2
 frontage(g,b,w,d,a)
 if(!b.open&&b.structure==='gate')door(g,ground(0),hi,lod)
 else if(!b.open)for(let i=1;i<xs.length;i++){
    const x=(xs[i-1]+xs[i])/2
    const base=Math.min(ground(xs[i-1]+.001),ground(xs[i]-.001))
    fireWall(g,x*outside,xs[i]-xs[i-1],base,hi,lod,!!val?.[1]&&xs[i]-xs[i-1]<2.71)
 }
 for(const k of [-1,1]){
    if(atPortal(b,k)||b.survey!.openEnds?.[k<0?0:1])continue
    frontage(g,b,w,d,k<0?3:1)
    if(b.grid[1].length===1)fireWall(g,0,d,ground(k*w*.5),hi,lod)
    else for(const s of [-1,1])fireWall(g,d*.25*s,d*.5,ground(k*w*.5),hi,lod)
 }
 // The extra bay at the southwest return is bounded on the north.
 if(val?.[1]&&b.grid[0][0]===2.79){
    frontage(g,b,w,d,2)
    fireWall(g,w/2-1.395,2.79,ground(-w/2),hi,lod)
 }
 g.origin(b)
 skeleton(g,b,lod,ground)
 yield
 roof(g,b,{w,d,y:eave,top:b.height+lift,e:overhang(b)},lod)
 for(const dir of [-1,1])if(roofStep(b,dir)>0)rake(g,b,dir,lod)
}
