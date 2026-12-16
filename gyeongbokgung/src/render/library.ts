import {at,rad,span,tau,type Building,type V3} from '../plan'
import {libraryCourt,libraryCurbs,libraryStair} from '../sections'
import {Brush} from './brush'
import {paint as p,Tex} from './paint'
import {beast,stair,wh} from './masonry'
import {column,frontage,sign,supports} from './timber'
import {radialRoof,roof,type Level} from './roofs'

const {sin,cos}=Math
const pine=0x23796a,lacquer=0x843832
function fence(g:Brush,width:number,y:number,lod:Level,tall=.51){
 const n=Math.ceil(width/1.574)
 g.pin(0,y+tall-.045,0,width,.097,.088,lacquer)
 if(lod)g.pin(0,y+.093,0,width,.099,.112,p.red2)
 for(let j=0;j<=n;j++){
    const x=(j/n-.5)*width
    g.pin(x,y+tall*.553,0,.106,tall*1.106,.106,lacquer)
    if(lod===2)g.pin(x,y+tall*1.12,0,.125,.054,.122,p.red)
 }
}
function terrace(g:Brush,lod:Level){
 const s=libraryStair,{x,z,y,w,d,b}=libraryCourt
 g.set(x,0,z)
 g.box(0,y/2,0,w,y,d,0xe5d5b8,Tex.Blocks,w/4.01,.8,.76,1,3)
 for(const [h,t,col] of [[.125,.241,0xc3b399],[y-.157,.289,0xe2d6bc],[1.087,.131,0xc3b79d]]){
   g.pin(0,h,0,w+.135,t,d+.158,col,Tex.Granite,w/2.36,1)
 }
 g.floor(0,y,0,w+.109,d+.141,0xd5c5a6,Tex.Paving,w/3.16,d/3.53)
 stair(g,s,lod)
 for(const u of libraryCurbs){
   const width=Math.abs(u)>2?.451:.322
   g.beam([u,y+.092,0],[u,.243,s.length],width,.338,p.stone,'cube',Tex.Granite)
   g.beam([u,y+.227,0],[u,.37,s.length],width+.027,.172,p.slab,'wood',Tex.Granite)
   g.pin(u,.182,s.length,width+.26,.367,.616,p.stone,Tex.Granite)
   if(lod)beast(g,u,.316,s.length+.05,width*.895,p.stone,lod===2)
 }
 g.beam([0,y+.022,.02],[0,y-.675,1.17],.72,.134,p.slab,'cube',Tex.Carving)
 for(const k of [-1,1]){
    g.set(x+k*(w+s.w)*.25,y,b-.159)
    fence(g,(w-s.w)*.5,0,lod)
 }
}
function glass(g:Brush,w:number,y:number,h:number,lod:Level,count:number,z=0,pane=false){
 g.quad([-w/2,y,z],[w/2,y,z],[w/2,y+h,z],[-w/2,y+h,z],pane?wh:0xeaf2ed,pane?Tex.Pane:Tex.JadeWindow,count,1,.949,.893)
 if(lod){
    for(let j=0;j<=count;j++)g.pin((j/count-.5)*w,y+h*.5,z+.034,pane?.053:.065,h+.046,.082,pane?0x41776c:0x1e615c)
    for(const k of pane?[0,1]:[0,.5,1])g.pin(0,y+k*h,z+.037,w,pane?.061:.043,.099,pane?0x467b6f:0x1a584e)
 }
}
function brickGables(g:Brush,b:Building,lod:Level){
 const w=b.width,d=b.depth,r=b.platform,e=b.survey!.eave!,end=b.height
 const a=d*.5+b.survey!.overhang!,rise=.427
 for(const side of [1,3]){
   frontage(g,b,w,d,side)
   const base=1.411,t=3.842
   g.box(0,(t+base)*.5,.19,d+.541,t-base,.584,p.stone,Tex.Granite,d/2,1,.79,1,3)
   g.box(0,t+.161,.192,d+.534,.33,.604,0x816b53,Tex.Brick,d/1.55,.41)
   g.box(0,(e+t+.338)*.5,.184,d+.529,e-t-.322,.57,0xffe6b5,Tex.BrickRed,d/1.388,(e-t-.322)*1.373,.946,.879,3)
   const n=lod===2?14:6
   const profile=(f:number)=>{
      const q=1-Math.abs(f)
      return e+(end-e)*q*(rise+(1-rise)*q)+.135*(1-.79*q)-.042
   }
   const baseY=e-.022,z=.459
   for(let i=-n;i<n;i++){
      const x=a*i/n,y=a*(i+1)/n,h=profile(i/n),u=profile((i+1)/n)
      const lower=[x,baseY,z] as V3
      const k=g.count
      const point=(v:V3)=>g.vertex(v,[0,0,1],0xffe3b7,Tex.BrickRed,v[0]/1.388,(v[1]-e)*1.32,.94)
      point(lower);point([y,baseY,z]);point([y,u,z]);point([x,h,z])
      g.face(k,k+1,k+2,k+3)
      g.quad([x,h,z-.72],[x,h,z+.086],[y,u,z+.086],[y,u,z-.72],p.umber)
      if(lod)g.beam([x,h-.068,z+.016],[y,u-.068,z+.016],.127,.159,0x834d36)
   }
   for(const k of [-1,1]){
     g.pin(k*(d*.5+.102),r-.128,.193,.626,.269,.656,p.slab,Tex.Granite)
     g.ball(k*.724,e+.696,.47,.431,.476,.042,0xbc6b44)
     g.ball(k*.724,e+.696,.488,.323,.361,.043,0x422921)
     if(lod)for(let j=0;j<5;j++)g.pin(k*(d*.5+.389+j*.165),e-.523+j*.094,.16,.303,.101,.598,0xc99067)
   }
 }
 g.origin(b)
}

function front(g:Brush,b:Building,lod:Level){
 const xs=span(b.grid[0]),r=b.platform,crown=r+b.columnHeight,e=b.survey!.eave!,d=b.depth,w=b.width
 const plinth=r+.071
 frontage(g,b,w,d,0)
 const z=-.121
 for(let j=0;j<5;j++){
   const a=xs[j],c=xs[j+1],m=(a+c)*.5,h=c-a,room=j===0||j===4
   const y=r+2.061,lo=r+2.216,top=crown-.13
   g.quad([a,lo,z],[c,lo,z],[c,top,z],[a,top,z],wh,Tex.GoldLattice,2,1,1,.951)
   if(lod){
     g.pin(m,(lo+top)*.5,z+.026,.092,top-lo,.085,0x265d50)
     g.pin(m,lo,z+.047,h,.057,.112,0x24584e)
   }
   if(room){
     const [x0,z0]=at(b,m,d/2)
     g.set(x0,0,z0)
     g.box(0,r+1.035,-.279,h,2.081,.253,lacquer,Tex.Wood)
     glass(g,h-.462,r+.57,1.352,lod,4,-.107)
     if(lod)g.box(0,r+.341,-.073,h-.453,.199,.107,0x84a78e,Tex.Meoricho,3)
     frontage(g,b,w,d,0)
   }else{
     const depth=-3.021
     g.box(m,r+.049,depth*.5,h,.118,-depth+.42,0xba8c5c,Tex.Wood,h*2,1)
     g.quad([a,r,depth],[c,r,depth],[c,y,depth],[a,y,depth],0x474133,Tex.JadeWindow,4,1,.607,.476)
     g.pin(m,y-.118,depth*.5,h,.128,-depth,p.umber)
     if(j===1||j===3){
        const x=j===1?a:c
        g.pin(x,(r+y)*.5,depth*.5,.139,y-r,-depth,p.umber,Tex.Wood)
     }
     for(const sign of [-1,1]){
        const x=m+sign*(h/2-.571)
        g.box(x,r+1.063,-.145,.647,1.912,.131,0xe6e2dc,Tex.Cloth,1,1,.972,.873)
        g.pin(x,r+.18,-.114,.654,.075,.156,p.red2)
        if(lod===2){
          g.pin(x,y+.054,.173,.871,.026,.057,0x699584)
          g.pin(x,r+.313,-.071,.643,.029,.02,0xbaac99)
          for(const k of [-1,1]){
            const u=x+k*.243,v=r+1.051
            g.ball(u,v,-.064,.082,.089,.023,0x271d18)
            g.ball(u,v,-.053,.049,.057,.012,0xcfc8b7)
            g.ball(u,r+1.95,-.059,.053,.06,.017,0x271d18)
          }
        }
     }
   }
   g.pin(m,r+2.112,-.031,h,.213,.259,lacquer,Tex.Wood)
   if(lod)g.pin(m,crown-.028,.043,h,.082,.239,pine)
 }
 for(const [j,x] of xs.entries()){
   column(g,x,0,r,crown-r,.389,false,lod,false,false)
   if(lod){
     g.part('oct',x,plinth+.119,0,.521,.223,.52,p.slab,Tex.Granite)
     g.ball(x,plinth+.243,0,.527,.364,.529,p.stone)
     // Each of the six front posts carries a line of the paired inscriptions.
     const top=crown-.221,bottom=top-1.791,u=.108,face=j===0||j===xs.length-1?.481:.268
     g.pin(x,(top+bottom)*.5,face-.043,.244,top-bottom+.027,.074,p.umber)
     g.quad([x-u,bottom,face],[x+u,bottom,face],[x+u,top,face],[x-u,top,face],
         wh,j<3?Tex.ScrollLeft:Tex.ScrollRight,.326,1,1,1,(j%3)/3+.003)
   }
 }
 supports(g,b,xs,w,crown,e,.398,lod,false,false)
 sign(g,b,e-1.388,.882,.677,lod)
 g.origin(b)
 g.floor(0,e-.473,0,w,d,p.deep,Tex.Wood,5,3)
}
function rear(g:Brush,b:Building,lod:Level){
 const r=b.platform,w=b.width,h=b.survey!.eave!
 frontage(g,b,w,b.depth,2)
 g.box(0,(h+r)*.5,0,w+.422,h-r,.429,0xfbe2b7,Tex.BrickRed,w/1.388,(h-r)*1.273,.878,.895,3)
 g.pin(0,r+.105,0,w+.522,.209,.532,p.granite,Tex.Granite)
 // The rear moon door is closed, so no opening leads into an interior.
 const u=.966,y=r+1.193
 g.ball(0,y,.226,u*2.34,u*2.34,.13,p.granite)
 const n=lod?36:12
 for(let i=0;i<n;i++){
    const angle=tau*i/n,next=tau*(i+1)/n
    const pt=(a:number,k:number):V3=>[sin(a)*u*k,y+cos(a)*u*k,.313]
    const a=pt(angle,1),p0=pt(next,1)
    g.quad(pt(next,1.174),pt(angle,1.174),a,p0,i%2?0xdcbba0:0xc79d7f,Tex.Granite)
    const j=g.count
    for(const v of [[0,y,.312] as V3,p0,a])g.vertex(v,[0,0,1],0x8d4531,Tex.Wood,v[0]*3,(v[1]-y)*.42)
    g.face(j,j+1,j+2)
 }
 g.pin(0,y,.333,.087,u*2,.068,p.darkwood)
 for(const t of [-1,1])g.ball(t*.133,y-.137,.357,.091,.094,.062,p.gold)
 g.pin(0,h-.061,.16,w+.785,.249,.542,p.deep)
 if(lod)for(let i=0;i<6;i++){
   const x=(i/5-.5)*w
   g.part('step',x,h-.451,.379,.757,.893,.954,wh)
 }
 g.origin(b)
}
export function library(g:Brush,b:Building,lod:Level){
 terrace(g,lod)
 const w=b.width,d=b.depth,court=libraryCourt.y,plinth=b.platform
 g.origin(b)
 g.box(0,(court+plinth)*.5,0,w+1.126,plinth-court,d+.883,p.stone,Tex.Blocks,w/2.89,.214,.921,1,1)
 brickGables(g,b,lod)
 rear(g,b,lod)
 front(g,b,lod)
 roof(g,b,{w,d,y:b.survey!.eave!,top:b.height,e:b.survey!.overhang!,up:.135,spring:.427},lod)
 if(lod)for(const s of [-1,1]){
   const x=s*(w/2+.766),y=b.height+.496
   g.ball(x,y,0,.457,.49,.416,0x62796c)
   g.beam([x,y+.003,0],[x-s*.358,y+.31,0],.193,.217,0x517365,'wood')
   g.beam([x-s*.358,y+.31,0],[x-s*.211,y+.475,0],.117,.114,0x52705b,'wood')
   for(const j of [-1,1])g.ball(x-.082*s,y+.042,j*.183,.125,.125,.085,0xbdb592)
 }
}

// The bridge to Palujeong has two storeys. The shorter east link steps down
// to Hyeopgildang. The red timber screens below the windows enclose the base.
export function libraryLink(g:Brush,b:Building,lod:Level){
 const west=b.stories===2,r=b.platform,w=b.width,d=b.depth
 const bounds=west?[r,4.969,7.218]:[r,4.51]
 const eave=bounds[b.stories]+.173
 g.origin(b)
 g.box(0,r/2,0,w+.069,r,d-.174,p.red2,Tex.Wood,4,2,.688,.788,3)
 for(const side of [0,2]){
   frontage(g,b,w,d,side)
   for(const y of [.148,r-.152])g.pin(0,y,0,w,.142,.179,lacquer,Tex.Wood)
   for(let j=-1;j<=1;j++)g.pin(w*j/2,r*.5,-.037,.166,r,.185,lacquer,Tex.Wood)
   for(let j=0;j<b.stories;j++){
      const y=bounds[j],t=bounds[j+1],bot=y+.496,top=t-.537
      g.pin(0,y+.249,-.076,w,.517,.144,lacquer,Tex.Wood)
      g.pin(0,t-.283,-.073,w,.593,.148,lacquer,Tex.Wood)
      glass(g,w-.049,bot,top-bot,lod,8,0,true)
      g.pin(0,t-.137,.063,w+.126,.272,.346,wh,Tex.Beam,2)
      if(lod){
        g.pin(0,y+.291,.051,w,.137,.121,wh,Tex.Eave,1.977)
        g.pin(0,t-.399,.059,w,.071,.134,pine)
        for(const k of [-1,0,1])g.pin(w*k/2,(t+y)*.5,.071,.175,t-y,.198,lacquer,Tex.Wood)
      }
   }
 }
 g.origin(b)
 g.box(0,(r+eave)*.5,0,w+.049,eave-r,d-.326,p.umber,Tex.Wood,4,1)
 g.box(0,eave-.076,0,w+.341,.223,d+.628,wh,Tex.Eave,3)
 roof(g,b,{w,d,y:eave,top:b.height,e:.812,style:'matbae',sweep:0,up:.127},lod)
}

export function octagonalLibrary(g:Brush,b:Building,lod:Level){
 const s=b.survey!,r=b.platform,R=b.width/2,da=tau/8
 const k=Math.cos(da/2)*R,m=2*Math.sin(da/2)*R
 const floor=s.lowerFloor!,upper=s.upperBase!,top=s.upperCrown!,eave=s.eave!
 const ring=(radius:number,y:number,t:number,col:number,tex:Tex=Tex.White)=>{
    g.part('oct',0,y-t*.5,0,2*radius,t,2*radius,col,tex,9,1)
 }
 g.origin(b)
 ring(R-.011,r-.117,r-.117,p.stone,Tex.Blocks)
 ring(R+.082,r,.122,p.slab,Tex.Granite)
 ring(R*.924,floor,.245,p.red2,Tex.Wood)
 ring(R*.89,upper-.138,.158,p.red2,Tex.Wood)
 ring(R,upper,.166,p.rust,Tex.Wood)
 ring(R*.864,top+.18,.247,p.deep)
 const f=.84,w=m*f
 for(let i=0;i<8;i++){
    const dir=da*i
    function elevation(h:number){
      const [x,z]=at(b,sin(dir)*h,cos(dir)*h)
      g.set(x,0,z,dir+b.orientation*rad)
    }
    elevation(k*f)
    const j=-w/2
    g.pin(j,(floor+r-.213)*.5,0,.466,floor-r-.176,.466,p.stone,Tex.Granite,1,1.533,-da/2)
    if(lod){
      g.pin(j,r+.103,0,.601,.207,.601,p.slab,Tex.Granite,1,1,-da/2)
      g.pin(j,floor-.225,0,.658,.183,.664,lacquer,Tex.Wood,1,1,-da/2)
    }
    for(const [y,h] of [[floor,upper],[upper,top]]){
       const low=y+.372,high=h-.476
       g.pin(0,y+.196,-.05,w,.392,.134,pine)
       glass(g,w-.386,low,high-low,lod,4,0,true)
       g.pin(j,(y+h)*.5,0,.262,h-y,.263,p.red2,Tex.Wood,1,1,-da/2)
       g.pin(0,h-.256,-.048,w,.465,.142,lacquer,Tex.Wood)
       g.pin(0,(high+low)*.5,-.091,w,high-low,.096,lacquer,Tex.Wood)
       g.pin(0,h-.164,.066,w+.092,.265,.331,wh,Tex.Beam,1.457)
       if(lod){
         g.pin(0,y+.269,.029,w,.156,.132,wh,Tex.Eave,2)
         g.pin(0,h-.361,.04,w,.094,.142,pine)
         for(const v of [-1,1])g.pin(v*w*.42,(low+high)*.5,.082,.11,high-low,.127,lacquer)
       }
    }
    if(lod){
      g.part('step',j,top+.254,.183,.712,.653,1.125,wh,Tex.White,1,1,-da/2)
      g.beam([j,upper-.578,0],[-m*.5,upper-.115,k*(1-f)],.139,.155,lacquer)
      g.pin(0,top+.249,.124,w+.36,.271,.561,wh,Tex.Eave,1.36)
    }
    elevation(k)
    fence(g,m,upper,lod,.602)
    if(lod){
      g.pin(0,upper+.25,0,m,.112,.104,wh,Tex.Beam,3)
      for(let a=0;a<8;a++){
        const x=m*((a+.5)/8-.5)
        g.pin(x,upper+.329,.016,.064,.407,.08,pine)
        if(lod===2)for(const h of [.167,.286,.459])g.pin(x,upper+h,.019,.073,.043,.084,h===.286?0xe5ba89:0x8db6ad)
      }
    }
    elevation(k*.926)
    g.pin(0,floor+.1,0,m*.93,.105,.094,p.red)
    if(lod){
      g.pin(0,floor+.302,0,m*.939,.083,.08,lacquer)
      for(let j=-2;j<2;j++)g.pin(m*.93*j/4,floor+.169,0,.081,.388,.081,lacquer)
    }
 }
 g.origin(b)
 radialRoof(g,b,eave,s.finialBase!,s.roofRadius!,8,lod)
 g.lathe(0,s.finialBase!,0,[[.387,-.12],[.348,.079],[.271,.153],[.324,.216],[.131,.298],[.181,.396],[.135,.596],[.085,.678],[.134,.776],[.029,.904]],lod?14:8,0x50635c)
}
