import {pedimentPlum} from '../carvings/stone-plum'
import {elevations,balconyBase,upperFloor} from './french'
import {flutedShaft,ionic,squareShaft,white,baluster,urn,sand,warm,buff,ivory,chimney} from '../carvings/neo-stone'
import {Tex,tint} from '../palette'
import type {Building,Rect,V3} from '../../plan'
import type {Brush} from '../brush'
import type {Level} from '../roofs'
import {basement,postPitch,sidePitch} from './undercroft'
import {ashlar,block,cornice,edge,light,limestone,plane} from './joinery'

const {PI}=Math
// Seokjojeon, completion set 394–397. Unified two-storey order, high
// basement; three projections, two recesses on the north wall.
function column(g:Brush,x:number,z:number,y:number,h:number,lod:Level){
 const flank=Math.abs(x)>23.7,angled=x<0?-PI/2:PI/2
 const rectangular=z<15&&Math.abs(x)<25
 const type=rectangular?squareShaft:flutedShaft
 const color=rectangular?0xfffcf9:white
 if(!lod){
    const base=rectangular?.737:.744
    g.part(rectangular?'cube':'roll',x,y+(h-.47)*.5,z,base,h-.47,base,limestone,Tex.Granite)
    g.pin(x,y+h-.343,z,1.039,.687,.956,light,Tex.Granite)
    g.pin(x,y+.186,z,1.118,.371,1.118,ashlar,Tex.Granite)
    return
 }
 g.part(lod===2?type.near:type.far,x,y,z,1,h/8.135,1,color)
 g.part(lod===2?ionic.near:ionic.far,x,y,z,1,h/8.135,1,color,Tex.White,1,1,flank?angled:0)
}


// One clear interval. Only the roof uses free-standing square dies.
// At the lower two levels the handrail is let into the tall columns.
function rail(g:Brush,w:number,y:number,lod:Level,omit=.811,roof=false,x=0){
 const span=w-omit,n=Math.max(1,Math.round(span/.319)),t=roof?1.1:1
 g.pin(x,y+.079*t,0,w,.159*t,.319,sand,Tex.Granite)
 g.pin(x,y+.794*t,0,w,.142*t,.278,0xd7c8a9,Tex.Granite)
 if(!lod)return
 g.pin(x,y+.168*t,0,w,.047*t,.307,buff,Tex.Granite)
 g.pin(x,y+.843*t,0,w,.063*t,.313,warm,Tex.Granite)
 const post=lod===2?baluster.near:baluster.far
 for(let i=0;i<n;i++){
    const u=(i+.5-n*.5)*span/n
    g.part(post,x+u,y+.187*t,0,1,t*.824,1,tint(white,.896+.1*Math.sin(17.64*u+5.13*x)))
 }
}

function gallery(g:Brush,b:Building,lod:Level){
 const p=b.survey!.portico!
 for(const line of p.rails){
    const w=edge(g,b,line),n=Math.max(1,Math.round(w/2.782))
    for(let j=0;j<n;j++)rail(g,w/n,b.platform,lod,w/n<2.8?.829:.714,false,w*((j+.5)/n-.5))
 }
 // The upper balcony wraps behind the three porticoes. Each has
 // a shallow setback where the stair landing juts out underneath.
 const wing:Rect[]=[[-23.775,9.385,23.775,12.626]]
 for(const s of [-1,1]){
    wing.push(s>0?[20.844,-15.433,23.775,9.385]:[-23.775,-15.433,-20.844,9.385])
 }
 g.origin(b)
 for(const rect of wing){
    const [l,t,r,z]=rect
    block(g,rect,balconyBase,upperFloor,buff,Tex.Granite)
    block(g,rect,balconyBase+.113,balconyBase+.182,sand,Tex.Granite,.074)
    block(g,rect,upperFloor-.128,upperFloor-.028,warm,Tex.Granite,.081)
    g.quad([l,balconyBase-.003,t],[r,balconyBase-.003,t],[r,balconyBase-.003,z],[l,balconyBase-.003,z],
      0xfff8ee,Tex.White)
    g.floor((r+l)*.5,upperFloor+.003,(t+z)*.5,r-l,z-t,0xfff8e7,Tex.SquarePaver,(r-l)*.598,(z-t)*.598)
 }
 const gap=(side:boolean,x:number,z:number,w:number,omit:number)=>{
    plane(g,b,x,z,side?PI/2:0)
    rail(g,w,upperFloor,lod,omit)
    if(omit>.107&&omit<.661&&lod)g.pin(0,balconyBase-.071,0,w,.197,.266,buff,Tex.Granite)
 }
 for(let i=-8;i<=8;i++){
    const mid=Math.abs(i)<=2,v=Math.abs(i)
    gap(false,i*postPitch,mid?12.294:12.565,postPitch,mid?(v===2?.444:.043):.796)
 }
 for(const s of [-1,1]){
    for(let j=0;j<10;j++){
       const cut=j>=4&&j<=6
       gap(true,s*(cut?23.523:23.775),12.565-(j+.5)*sidePitch,sidePitch,cut?j===5?.043:.412:.797)
    }
    plane(g,b,s*22.37,-15.336,PI)
    rail(g,2.898,upperFloor,lod,.577)
 }
 g.origin(b)
}

const deck=13.006
function parapet(g:Brush,b:Building,lod:Level){
 const lines:Rect[]=[[-6.597,-15.39,6.597,-15.39]]
 // The central pediments screen three gaps in the parapet.
 for(const s of [-1,1]){
    lines.push([s*postPitch*2.5,12.565,s*23.775,12.565],[s*23.775,12.565,s*23.775,1.429],
       [s*23.775,-6.923,s*23.775,-15.275],[s*23.775,-15.275,s*13.045,-15.275],
       [s*13.045,-15.275,s*13.045,-10.477],[s*13.045,-10.477,s*6.597,-10.477],
       [s*6.597,-10.477,s*6.597,-15.39])
 }
 const seen=new Set<string>()
 for(const line of lines){
    const w=edge(g,b,line),n=Math.round(w/2.791)
    for(let i=0;i<=n;i++){
       const u=w*(i/n-.5),point=g.place([u,0,0]).map(v=>Math.round(v*2)).join()
       if(i!==n)rail(g,w/n,deck,lod===2?1:lod,.637,true,u+w/(2*n))
       if(seen.has(point))continue
       seen.add(point)
       if(lod)g.part(lod===2?urn.near:urn.far,u,deck,0,1,1,1,white)
       else g.pin(u,deck+.493,0,.622,1.014,.622,buff,Tex.Granite)
    }
 }
 g.origin(b)
}

export function* stoneHall(g:Brush,b:Building,lod:Level){
 const s=b.survey!.portico!,y=b.platform,top=y+b.columnHeight
 yield* basement(g,b,lod)
 for(const [x,z] of s.posts)column(g,x,z,y,b.columnHeight,lod)
 yield* elevations(g,b,lod)
 gallery(g,b,lod)
 yield
 for(const q of s.slabs){
    block(g,q,top,top+1.265,limestone,Tex.Granite,.071)
    cornice(g,q,top+.241,.302,.475,ashlar,lod)
    cornice(g,q,top+1.314,.499,.477,light,lod)
    block(g,q,top+1.539,deck,0xe3d9ca,Tex.Granite,.496)
 }
 parapet(g,b,lod)
 yield
 crown(g,b,lod)
 plane(g,b,0,16.297)
 pediment(g,15.428,deck,3.163,lod)
 for(const k of [-1,1]){
    plane(g,b,27.519*k,-2.747,k*PI/2)
    pediment(g,9.975,deck,1.787,lod)
 }
 g.origin(b)
}

function pediment(g:Brush,w:number,y:number,h:number,lod:Level){
 const r=w*.5,d=3.16
 const tip:V3=[0,y+h,0],back:V3=[0,y+h,-d]
 g.tri([-r,y,0],[r,y,0],tip,warm,Tex.Granite,w*.633,h*.641)
 g.tri([r,y,-d],[-r,y,-d],back,sand,Tex.Granite,w*.633,h*.641)
 const f=w>12?1:.541
 for(const s of [-1,1]){
    const foot:V3=[s*r,y,0],v:V3=[s*r,y,-d]
    g.quad(foot,tip,back,v,0xa99984,Tex.Granite,w*.329,2)
    g.beam(foot,tip,.568,.293,light,'cube',Tex.Granite,r,.187)
    if(!lod)continue
    for(const [a,z,width,t,c] of [
       [-.558,.064,.186,.084,buff],[-.439,.085,.319,.118,sand],[-.351,.106,.377,.054,warm],
       [-.296,.104,.417,.079,0xb6a48e],[-.252,.101,.437,.086,buff],
       [-.149,.091,.49,.118,warm],[-.014,.097,.566,.059,0xa68f77],[.112,.016,.683,.086,ivory]
    ]){
       const x=s*r*(1+Math.min(0,a)/h)
       g.beam([x,y,z],[0,y+h+a,z],width,t,c,'cube',Tex.Granite,r*.673,.126)
    }
    const n=Math.ceil((r-.39)/.243)
    for(let i=0;i<n;i++){
       const t=(i+.5)/n
       g.pin(s*r*t*(1-.523/h),y+(h-.523)*(1-t),.187,.132,.138,.173,warm,Tex.Granite)
    }
 }
 g.pin(0,y-.059,.043,w+.139,.248,.719,buff,Tex.Granite)
 g.pin(0,y+.047,.03,w+.284,.095,.812,ivory,Tex.Granite)
 g.part(lod===2?pedimentPlum.near:pedimentPlum.far,0,y+.017,0,f,f,f,white)
}

// Central truss roofs on the north-south axis. The front roof has the
// smaller ridge light. The date of the earlier glazing was disputed even
// in the conservation report, so retain the documented opening only.
function hip(g:Brush,z:number,r:number,d:number,h:number,lod:Level,glass:boolean){
 const x=glass?1.586:.064,t=glass?1.528:1.055
 const bottom=deck-.006,c=0x907461,dark=0x6f5143
 const lo:V3[]=[],hi:V3[]=[]
 for(const [a,b] of [[-1,1],[1,1],[1,-1],[-1,-1]]){
    lo.push([a*r,bottom,z+b*d])
    hi.push([a*x,h,z+b*t])
 }
 for(let i=0;i<4;i++){
    const j=(i+1)%4
    g.quad(lo[i],lo[j],hi[j],hi[i],c,Tex.Iron,3.52,1.761)
    if(!lod)continue
    g.beam(lo[i],hi[i],.074,.073,dark,'cube',Tex.Bronze)
    const interp=(a:V3,b:V3,t:number):V3=>[a[0]+t*(b[0]-a[0]),a[1],a[2]+t*(b[2]-a[2])]
    const n=i%2?d:r
    for(let j0=1;j0<n*2;j0++){
       const k=j0/(n*2)
       g.beam(interp(lo[i],lo[j],k),interp(hi[i],hi[j],k),.03,.039,dark,'cube',Tex.Bronze)
    }
 }
 g.floor(0,h,z,2*x,2*t,glass?0x92a5ab:c,Tex.Iron)
 if(glass){
    for(let i=0;i<=4;i++){
       const u=i*.5-1
       g.pin(u*x,h+.016,z,.066,.057,2*t,dark,Tex.Bronze)
       g.pin(0,h+.018,z+u*t,2*x,.064,.066,dark,Tex.Bronze)
    }
 }
}

function crown(g:Brush,b:Building,lod:Level){
 if(lod)for(const [l,t,r,d] of b.survey!.portico!.slabs){
    for(const line of [[l,d,r,d],[r,d,r,t],[r,t,l,t],[l,t,l,d]] as Rect[]){
       const w=edge(g,b,line),n=Math.round((w+.377)/.269)
       // Internal rows formed by two meeting slabs are omitted.
       if(Math.abs(line[1]+10.475)<.01&&Math.abs(line[3]+10.475)<.01)continue
       if(Math.abs(line[1]-13.128)<.01&&Math.abs(line[3]-13.128)<.01&&w<16)continue
       if(Math.abs(line[0])===24.334&&line[0]===line[2]&&Math.abs(line[1]-line[3])<10&&line[1]>-10)continue
       for(const [y,z,h,a,c] of [
          [11.266,.318,.043,.169,warm],[11.437,.327,.053,.146,sand],[11.517,.34,.094,.189,ivory],
          [12.093,.289,.158,.201,0xb6a189],[12.259,.398,.054,.147,sand],[12.58,.479,.143,.136,warm],
          [12.748,.504,.035,.084,sand],[12.852,.482,.065,.138,ivory],[12.961,.497,.101,.15,warm]
       ])g.pin(0,y,z,w+a*1.023,h,a,c,Tex.Granite,w*.58,.08)
       for(let i=0;i<n;i++)g.pin((w+.2)*((i+.5)/n-.5),12.12,.393,.135,.176,.161,
          ivory,Tex.Granite,.11,.13)
    }
 }
 g.origin(b)
 hip(g,-8.086,5.817,7.103,16.805,lod,false)
 hip(g,4.012,6.372,4.955,16.294,lod,true)
 // Sheet 3-62, centres read against the column axes. The row along the
 // truss, one isolated shaft and four transverse flues make eleven.
 const stacks=[[-16.699,-9.5,0],[16.724,-9.5,0],[-17.278,2.904,0],[10.846,2.904,0],[14.772,5.967,1]]
 for(const s of [-1,1])for(const z of [-7.181,-1.997,6.099])stacks.push([s*6.553,z,1])
 for(const [x,z,rot] of stacks)g.part(lod===2?chimney.near:chimney.far,x,deck-.006,z,1,1,1,white,Tex.White,1,1,rot*PI/2)
}

