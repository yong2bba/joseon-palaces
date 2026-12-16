import {sashes,hung,transoms} from './carvings/domestic'
import {windowPull} from './carvings/fittings'
import {royalTablet} from './tablet'
import {mainField,loftField,tabletField} from './carvings/tablet-cut'
import {plainDouble} from './carvings/wings'
import type {Building} from '../plan'
import type {Brush} from './brush'
import {paint as p,plaque,Tex} from './paint'
import type {Level} from './roofs'

// Geoncheonggung uses the domestic vocabulary of the late Joseon period.
// The reception hall alone is left open up to a dark rear screen.
export function foldingDoors(g:Brush,b:Building,xs:number[],side:number,y:number,t:number,lod:Level){
 const w=xs.at(-1)!-xs[0],h=t-y
 const wing=b.form==='wing',front=wing?-.062:-.109
 const [start,count]=b.survey?.openBays??[0,0],queen=b.id==='곤녕합',king=b.id==='장안당'
 const floor=y+.172,high=t-.317
 const open=(i:number)=>i>=start&&i<start+count
 for(let i=0;i<xs.length-1;i++){
    const l=xs[i],u=xs[i+1],m=(l+u)*.5,a=u-l,n=Math.max(1,Math.round(a/1.289))
    const interior=open(i),z=interior?-Math.min(3.766,b.depth-.85):front
    // The dark screen and side reveals close the room for collision and avoid
    // giving a view through a wall in the oblique, shoulder-height camera.
    const blind=wing&&(b.id==='옥호루'?side===0:side===3),light=king&&i===xs.length-2||wing
    const band=king&&!interior
    const head=high-(band?.468:0)
    const p0=interior?0x705335:blind?0x796142:light?0xfff9f2:king?0x956744:0xf6efe7
    const screen=light||king&&!interior?Tex.LiftingDoor:Tex.WarmScreen
    if(lod===2){
       const tex=interior||king&&!light?Tex.WarmScreen:Tex.LiftingDoor
       const back=z-.031
       g.quad([l,floor,back],[u,floor,back],[u,high,back],[l,high,back],p.darkwood,Tex.Wood,a*.68,1,.66,.84)
       sashes(g,l+.093,u-.093,floor+(interior?.092:.551),head,z,n*2,tex,interior?0x9f8f7d:0xffffff)
    }else g.quad([l,floor,z],[u,floor,z],[u,head,z],[l,head,z],p0,screen,screen===Tex.LiftingDoor?4:n,1,1,interior?.433:.846)
    if(band){
       if(lod===2)transoms(g,l+.122,u-.122,head+.044,high-.055,z,2,true)
       else g.quad([l,head,z],[u,head,z],[u,high,z],[l,high,z],0xd4a17e,Tex.Transom,2,1,.956,.847)
       for(const v of [head,high])g.pin(m,v,z+.042,a,.114,.153,p.cedar,Tex.Wood)
       g.pin(m,(high+head)*.5,z+.045,.073,high-head,.108,p.darkwood,Tex.Wood)
    }
    g.box(m,y+.081,z*.5+.031,a,.179,.318-z,interior?0xa76842:0x8a5634,Tex.Wood,a*2.04,1,.841,.712,1)
    if(!lod)continue
    if(interior){
       g.pin(m,high+.11,z*.5,a,.175,.036-z,p.umber,Tex.Wood)
       if(!open(i-1))g.box(l,(y+t)*.5,z*.5,.151,h,-z,0x715133,Tex.Wood)
       if(!open(i+1))g.box(u,(y+t)*.5,z*.5,.151,h,-z,0x715133,Tex.Wood)
       g.box(m,high-.04,-.987,a-.221,.159,2.584,0x965937,Tex.Wood)
       g.box(m,high-.119,-1.103,a-.388,.056,2.087,0xd4b17f,Tex.WarmScreen,2)
       // A pair of doors on each side folds flat and hangs from an
       // iron hook, leaving the middle of the bay open.
       const leaf=(a-.314)*.25
       for(const k of [-1,1]){
          const x=m+k*(a*.5-.182-leaf*.573),v=high-.135
          g.box(x,v,.226,leaf+.092,.085,1.554,0xba7c45,Tex.Wood)
          g.box(x,v+.061,.149,leaf+.087,.057,1.54,p.darkwood,Tex.Wood)
          if(lod===2)hung(g,x,v-.073,.218,leaf-.044,1.522,true)
          else g.box(x,v-.048,.218,leaf-.044,.021,1.39,0xd6ae85,Tex.LiftingDoor)
          if(lod===2){
            g.pin(x,v+.244,.853,.024,.597,.027,0x362825)
            g.beam([x,v+.559,.412],[x,v+.523,.852],.032,.03,0x382822,'wood')
            g.pin(x,v-.062,.876,leaf*.852,.026,.038,p.cedar)
            g.pin(x,v-.061,1.004,.022,.041,.095,p.ink)
          }
       }
       if(king&&i===start+1){
          g.pin(m,(floor+high)*.5,z+.024,a-.117,high-floor,.101,0x393726,Tex.Pine)
       }
       // Seams of the broad boards and the recessed threshold
       for(let k=1;k<8;k++)g.pin(m,floor+.005,k*z/8,a,.009,.021,p.darkwood)
       g.pin(m,y+.177,.14,a,.109,.137,p.cedar,Tex.Wood)
       for(const x of [l,u]){
          g.pin(x,(floor+high)*.5,z+.112,.198,high-floor,.17,p.umber,Tex.Wood)
          g.pin(x,(floor+high)*.5,.035,.175,high-floor,.172,p.cedar,Tex.Wood)
       }
    }else{
       for(let j=0;j<n*2;j++){
          const x=l+(j+.5)*a/(n*2)
          const tone=queen?0x9d6541:p.cedar
          g.pin(x,floor+.283,z+.021,a/(2*n)-.033,.535,.106,tone,Tex.Wood)
          g.pin(x,floor+.288,z+.081,a/(2*n)-.101,.429,.024,p.darkwood)
          g.pin(x,floor+.288,z+.097,a/(2*n)-.126,.387,.025,0x955632,Tex.Wood)
          g.pin(x+a/(4*n),head-(head-floor)*.5,z+.028,.05,head-floor,.08,p.darkwood)
       }
       for(const x of [l,u])g.pin(x,(y+t)*.5,z*.5,.153,h,.031-z,p.darkwood,Tex.Wood)
       g.pin(m,floor+.53,z+.056,a,.079,.097,p.darkwood)
    }
    if(lod===2){
       g.pin(m,floor-.063,.131,a,.153,.102,p.darkwood,Tex.Wood)
       for(let j=0,n=Math.round(a/.397);j<n;j++){
         g.pin(l+(j+.5)*a/n,floor-.072,.199,.217,.11,.078,0xaa6941,Tex.Wood)
       }
       g.pin(m,t-.059,.06,a,.18,.18,p.darkwood)
       g.pin(m,t-.158,.091,a,.049,.201,p.oak)
       g.pin(m,t-.295,.049,a,.094,.179,p.cedar)
    }
 }
 g.box(0,t-.118,.003,w,.278,.159,p.cedar,Tex.Wood,w*.612)
 g.pin(0,floor-.036,.135,w,.08,.143,p.darkwood,Tex.Wood)
 if(lod&&b.survey?.verses)inscriptions(g,b,xs,side,y,h,lod)
}

// Stone piers under the projecting floors of Chusubuyongnu and Okhoru.
export function raisedBay(g:Brush,b:Building,x:number[],z:number[],lod:Level){
 const r=b.platform,w=b.width,d=b.depth
 g.box(0,.067,0,w+.54,.142,d+.53,p.slab,Tex.Granite,w/2.86,1)
 for(const u of x)for(const v of z){
   g.pin(u,r*.49,v,.447,r*.887,.459,p.stone,Tex.Granite)
   if(lod){
     g.pin(u,.18,v,.581,.163,.568,p.granite,Tex.Granite)
     g.pin(u,r-.191,v,.523,.141,.525,p.slab,Tex.Granite)
   }
 }
 if(b.id==='옥호루'){
   // Closed boards between the stone supports of Okhoru, unlike the
   // open foot of the pavilion at the opposite end of the residence.
   g.box(0,r*.49,0,w+.052,r*.923,d+.053,p.cedar,Tex.Wood,6,1)
   if(lod){
      for(const y of [.21,r-.309]){
        g.pin(0,y,d/2+.057,w-.226,.113,.06,p.umber,Tex.Wood)
        g.pin(w/2+.062,y,0,.071,.113,d-.226,p.umber,Tex.Wood)
      }
      for(let i=1;i<9;i++)g.pin((i/9-.5)*(w-.316),r*.44,d/2+.064,.019,r*.638,.072,p.darkwood)
      for(let i=1;i<17;i++)g.pin(w/2+.063,r*.44,(i/17-.5)*(d-.334),.071,r*.638,.018,p.darkwood)
   }
 }
 g.box(0,r-.086,0,w+.298,.175,d+.301,p.darkwood,Tex.Wood,w*.43)
 if(lod){
    for(const x of [-w*.5,w*.5])g.pin(x,r-.202,0,.216,.139,d+.35,p.cedar)
    for(const z of [-d*.5,d*.5])g.pin(0,r-.202,z,w+.35,.139,.216,p.cedar)
 }
}

// The entrance row has a high brick sill, white returns and timber shutters.
export function outerWall(g:Brush,xs:number[],y:number,h:number,lod:Level){
 const w=xs.at(-1)!-xs[0],base=h*.346,main=h*.582
 g.box(0,y+base*.5,0,w,base,.422,0xdad2c5,Tex.Blocks,w/1.441,.826,.968,1,3)
 g.box(0,y+(base+main)*.5,0,w,main-base,.334,0x8b8275,Tex.Brick,w/1.507,.766,.957,.942,3)
 g.pin(0,y+.068,.079,w,.153,.423,p.slab,Tex.Granite)
 g.pin(0,y+base,.013,w,.048,.434,0xe3d6c5,Tex.Granite)
 const top=y+h,low=y+main,wood=0x814824,high=top-.157
 for(let i=1;i<xs.length;i++){
    const l=xs[i-1],u=xs[i],m=(l+u)*.5,a=(u-l)*.223
    g.quad([l,low,0],[u,low,0],[u,top,0],[l,top,0],0xfff6e5,Tex.Plaster,1,1,.951,.886)
    g.quad([m-a,low,.066],[m+a,low,.066],[m+a,high,.066],[m-a,high,.066],0xe3d6b9,Tex.LiftingDoor,2,1,.928,.77)
    if(!lod)continue
    g.pin(l,(low+top)*.5,.067,.166,top-low,.227,p.darkwood,Tex.Wood)
    for(const x of [m-a,m,m+a])g.pin(x,(low+high)*.5,.091,.074,high-low,.086,wood,Tex.Wood)
    g.pin(m,high,.095,a*2+.016,.095,.095,p.cedar,Tex.Wood)
 }
 for(let j=xs.length===4?2:1;j<xs.length-1;j+=2){
    const x=xs[j]
    g.box(x,y+h*.5,.11,.462,h,.564,0x897f71,Tex.Brick,.355,h*1.265,.961,.856)
    if(lod)g.pin(x,y+.133,.112,.504,.274,.606,p.slab,Tex.Granite)
 }
 g.pin(w*.5,(top+low)*.5,0,.212,top-low,.211,p.cedar,Tex.Wood)
 g.pin(0,low,.062,w,.134,.326,p.darkwood,Tex.Wood)
 if(lod)g.pin(0,high+.086,.046,w,.147,.29,wood,Tex.Wood,w*.513)
}

// South-facing lines are numbered from the left of the open hall. On
// the adjoining pavilion the inscription turns the corner to the east.
function inscriptions(g:Brush,b:Building,xs:number[],side:number,y:number,h:number,lod:Level){
 const verses=b.survey!.verses!,main=b.id==='곤녕합'
 const d=(b.survey!.postWidth??.274)*.5+.071
 for(const [i,[index,,width,height]] of verses.entries()){
    if(main?side!==0:index===0?side!==0:side!==1)continue
    const x=main?xs[index]:side===0?xs[1]:xs[index-1]
    const t=y+h-.359,v=t-height
    g.pin(x,(v+t)*.5,d-.033,width+.026,height+.021,.051,p.umber)
    const u=1/verses.length
    const field=main?mainField:loftField
    g.part(lod===2?field.near:field.far,x,(v+t)*.5,d,width,height,1,0xffffff,
       main?Tex.ChamberVerse:Tex.LoftVerse,i*u+.0045,0)
 }
}
export function homeTablet(g:Brush,b:Building,xs:number[],side:number,crown:number,lod:Level){
 const south=b.id==='추수부용루'?3:0,east=b.survey?.eastName
 if(!lod||side!==south&&!(side===1&&east))return
 const t=plaque(side===1?east![1]:b.hanja)
 if(!t)return
 const [first,count]=b.survey?.openBays??[0,xs.length-1]
 const x=(xs[first]+xs[first+count])*.5
 const wide=b.id==='추수부용루'
 const w=wide?1.71:side===1?1.453:1.116,h=w*(wide?.213:side===1?.273:.311)
 const y=crown+.057,z=b.survey?.tablet?1.072:wide?.811:side===1?.686:.366
 if(b.survey?.tablet){
   for(const s of [-1,1])g.pin(x+s*.351,y+.017,z*.464,.047,.078,z*.933,p.darkwood)
   return royalTablet(g,b,x,y,z,lod)
 }
 g.pin(x,y,z-.029,w+.048,h+.043,.096,p.umber,Tex.Wood)
 g.part(lod===2?tabletField.near:tabletField.far,x,y,z+.024,w,h,1,0xffffff,t.tex,t.u0,t.v0)
 for(const s of [-1,1]){
   g.pin(x+s*w*.407,y+.027,z*.455,.054,.085,z*.907,p.darkwood)
   if(lod===2){
      g.pin(x,y+s*(h*.5+.013),z,w+.052,.026,.065,0xebc8a4,Tex.TabletJewel,6,1)
      g.pin(x+(w*.5+.013)*s,y,z,.026,h,.064,0xdbb48c,Tex.TabletJewel,1,3)
   }
 }
}
export function homeSupports(g:Brush,b:Building,xs:number[],w:number,y:number,e:number,lod:Level,side:boolean){
 const deep=0x552a16,amber=0xab6434,honey=0xb67845
 const arm=b.bracket==='ikgong',h=e-y
 const d=arm?.433:.156
 g.box(0,(e+y)*.5,-.116,w+.236,h,.237,0x59311f,Tex.Wood,w*.626,1,.76,.642,3)
 g.box(0,y-.037,0,w+.301,.238,.361,0xa56337,Tex.Wood,w*.526,1,.869,.971)
 if(!lod)return
 g.pin(0,y+.113,.021,w+.36,.129,.408,deep,Tex.Wood,w*.5)
 g.pin(0,y+h*.444,.078,w+.433,.183,.36,p.cedar,Tex.Wood,w*.63)
 g.beam([-w*.5-d,e-.232,d],[w*.5+d,e-.232,d],.277,.277,amber,'wood',Tex.Wood,1,w*.42)
 g.pin(0,e-.402,d,w+d*2.03,.134,.222,deep,Tex.Wood,w*.63)
 for(const [i,x] of xs.entries()){
    if(side&&(i===0||i===xs.length-1))continue
    g.pin(x,y+h*.228,.092,.37,.264,.613,amber,Tex.Wood)
    g.pin(x,y+h*.557,d*.727,.267,h*.302,d*1.74+.722,p.darkwood,Tex.Wood)
    if(!arm){
       if(lod===2){
          g.pin(x,y+h*.343,.161,.561,.139,.437,honey,Tex.Wood)
          g.pin(x,y+h*.575,d*1.594+.362,.249,.215,.076,0x9f663a,Tex.Wood)
       }
       continue
    }
    g.part(lod===2?plainDouble.near:plainDouble.far,x,y+h*.317,.335,.797,h*.772,.965,0xffffff)
    if(lod===2){
       g.pin(x,y+h*.585,.994,.252,.277,.062,honey,Tex.Wood)
       g.pin(x,y+h*.584,1.024,.207,.225,.034,0x754320,Tex.Wood)
       g.pin(x,y+h*.579,1.042,.161,.175,.024,0xb37c4a,Tex.Wood)
    }
 }
}

export function westPassage(g:Brush,b:Building,xs:number[],base:number,high:number,lod:Level){
 const wood=0x854728
 for(let i=0;i<xs.length-1;i++){
   const a=xs[i],c=xs[i+1],m=(a+c)*.5,d=c-a,t=base+.567,h=high-.224
   const panel=(w:number,y:number,q:number,z:number,tone:number,tex:Tex,u=1)=>{
      g.quad([m-w*.5,y,z],[m+w*.5,y,z],[m+w*.5,q,z],[m-w*.5,q,z],tone,tex,u,1,.953,.777)
   }
   const kitchen=b.survey?.rooms?.[i]==='廚'
   panel(d,base,high,-.133,p.cedar,Tex.Wood,3)
   panel(d-.265,t,h,-.095,0xffefd6,Tex.Plaster,1.5)
   const v=kitchen?base+.041:t+.065,q=kitchen?h-.233:h-.071,w=kitchen?1.605:1.244
   panel(w,v,q,-.035,kitchen?0xbd8852:0xece1d1,kitchen?Tex.Door:Tex.WarmScreen)
   if(!lod)continue
   for(const x of [m-w/2,m,m+w/2])g.pin(x,(q+v)*.5,-.027,.083,q-v,.088,wood,Tex.Wood)
   for(const y of [v-.023,q+.038])g.pin(m,y,-.008,w+.141,.106,.145,wood,Tex.Wood)
   if(kitchen&&lod===2)for(const s of [-1,1]){
      windowPull(g,m+s*.092,v+.813,.033,.451,true)
   }
   if(!kitchen){
      g.pin(m,base+.232,-.031,d-.153,.313,.123,0x673d27,Tex.Wood)
      g.pin(m,t-.041,.005,d,.126,.135,wood,Tex.Wood)
   }
 }
}
