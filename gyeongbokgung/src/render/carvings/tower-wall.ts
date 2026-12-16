import {carving} from './chisel'
import {fluting,squareTurn} from './stone-bands'
import {waterSpout} from './spout'
import {stairBeast} from './stair-beast'
import {jagyeongBase} from './jagyeong'
import type {Brush} from '../brush'
import {Tex,paint,tint} from '../palette'

const {PI,cos,sin}=Math
// Inverted lotus moulding with paired scrolls, negatives 008646–7.
// The upturned leaf is repeated halfway between two opposed curls.
const vine=carving('십자각 당초문',(g,fine)=>{
   for(const d of [-1,1]){
      fluting(g,t=>[d*(.015+.467*t),-.048-.038*sin(2*PI*t)+.086*t],.027,fine?23:9,.274,.834,Tex.Granite,fine?4:2)
      fluting(g,t=>{
         const a=.706+t*6.27,r=1-.761*t
         return [d*(.29+.117*cos(a)*r),.008+.085*sin(a)*r]
      },.022,fine?19:9,.177,.936,Tex.Granite,fine?4:2)
      fluting(g,t=>[d*(.044+.078*t+.023*sin(1.56*PI*t)),.09-.168*t],.021,fine?11:5,.244,.932)
      if(fine){
         fluting(g,t=>[d*(.396+.066*t),.001-.087*t+.034*sin(3*PI*t)],.016,12,.264,.886)
         fluting(g,t=>[d*(.031+.058*t),-.033-.073*t+.017*sin(2.79*t)],.017,13,.628,.855)
         fluting(g,t=>[d*(.141+.177*t),-.108+.051*t-.026*sin(3.352*t)],.014,12,.483,.918)
      }
   }
   fluting(g,t=>[0,-.061+.164*t],.019,fine?9:4,.079,.846)
},12)

// One course, cross-shaped hole cut right through the depth of the
// parapet. Stagger alternate courses rather than painting aligned rows.
const cross=carving('십자각 여장 십자공',(g,fine)=>{
   const clay=0xffead8
   for(const s of [-1,1]){
      g.box(s*.326,0,0,.348,.213,.358,clay,Tex.BlackBrick,.451,.459,.841,.976,3)
      for(const d of [-1,1])g.box(s*.106,d*.0725,0,.092,.068,.358,clay,Tex.BlackBrick,.117,.167,.765,.944)
      if(fine)g.box(s*.03,s*.093,0,.178,.027,.358,clay,Tex.BlackBrick,.154,.082,.776,.931)
   }
},10)
const gate=carving('십자각 소문',(g,fine)=>{
   const n=fine?27:7
   for(const d of [-1,1])g.box(d*.844,.942,0,.546,1.884,.721,0xebe1cc,Tex.Plaster,.812,2.16,.833,1)
   for(let i=0;i<n;i++){
      const a=PI*i/n,b=PI*(i+1)/n
      const x=.572*cos(a),u=.572*cos(b),y=1.842+.223*sin(a),v=1.842+.223*sin(b)
      for(const k of [-1,1]){
         const z=.361*k
         g.quad([u,v,z],[x,y,z],[x,2.341,z],[u,2.341,z],0xefe6ce,Tex.Plaster,.057,.437)
      }
      g.quad([x,y,-.36],[u,v,-.36],[u,v,.36],[x,y,.36],0xcec3ac,Tex.Plaster)
   }
   for(const d of [-1,1]){
      g.box(d*.843,2.116,0,.547,.469,.721,0xede4d1,Tex.Plaster)
      g.box(d*.281,.96,-.111,.56,1.921,.156,0x836249,Tex.RedPlanks,1,1,.726,.876)
      if(fine)for(let j=0;j<4;j++){
         g.box(d*.281,.151+j*.51,-.023,.548,.067,.027,0x362d2a)
         for(const k of [-1,1])g.box(d*.281+.164*k,.151+j*.51,-.007,.036,.037,.019,0x513f34)
      }
   }
   g.box(0,1.991,-.114,1.147,.197,.153,0x634533,Tex.Wood)
   g.box(0,2.375,0,2.417,.104,.868,0x95897a,Tex.Granite)
   g.box(0,2.458,0,2.53,.067,.926,paint.cap)
   g.box(0,2.534,0,2.186,.118,.747,paint.granite,Tex.Granite)
   g.box(0,2.627,0,2.029,.097,.57,paint.stone,Tex.Granite)
   g.box(0,2.701,0,1.786,.082,.378,paint.cap)
},11)
const capital=carving('동십자각 석주',(g,fine)=>{
   squareTurn(g,fine?[[.215,0],[.215,.667],[.207,.689],[.199,.701],[.199,.907],[.181,.929],
      [.181,.964],[.264,.976],[.264,1.135],[.249,1.147]]:[[.215,0],[.2,.949],[.264,.978],[.264,1.147]],.017)
},9)
export function watchFace(g:Brush,width:number,base:number,opening:number|null,direction:number,fine:boolean){
   const dx=width*.5,c=paint.slab,b=paint.stone
   const parts=opening===null?[[-dx,dx]]:[[-dx,opening-1.113],[opening+1.113,dx]]
   const across=opening===null?[[-dx,dx]]:[[-dx,opening-1.481],[opening+1.481,dx]]
   for(const [start,end] of parts){
      const w=end-start,mid=(start+end)*.5
      if(w<.04)continue
      g.pin(mid,base+.091,-.19,w,.182,.357,0xf6e5d7,Tex.BlackBrick,w/.997,.44)
      for(let j=0;j<3;j++){
         const odd=j%2,number=Math.max(1,Math.round((w-.364)/.768))
         const n=number+odd,pitch=(w-.173)/(number+1)
         const y=base+.182+.213*(j+.5),border=(w-n*pitch)/2
         for(let i=0;i<n;i++){
            g.part(fine?cross.near:cross.far,mid+(i+.5-n/2)*pitch,y,-.191,pitch,1,1,0xffffff)
         }
         if(border>.003)for(const k of [-1,1])
            g.pin(mid+k*(w-border)/2,y,-.191,border,.213,.358,0xffebd5,Tex.BlackBrick,border,.45)
      }
      g.pin(mid,base+.857,-.19,w,.074,.36,0xfbe5d9,Tex.BlackBrick,w/.997,.214)
      g.pin(mid,base+.911,-.195,w+.024,.041,.444,0x75695d,Tex.Granite)
      g.pin(mid,base+.951,-.195,w+.044,.051,.497,0x958875,Tex.Granite)
      g.pin(mid,base+.999,-.195,w+.083,.053,.534,0xcbbeaa,Tex.Granite)
   }
   if(opening!==null)g.part(fine?gate.near:gate.far,opening,base,-.033,1,1,1,0xffffff)
   for(const [start,end] of across){
      const w=end-start,x=(end+start)*.5
      if(w<.085)continue
      for(const [y,h,z] of [[.49,.129,.141],[.612,.145,.108],[.705,.052,.079],[1.066,.046,.079],[1.167,.182,.12],[1.293,.094,.149]]){
         g.pin(x,base-y-.165,.025,w,h,z*2,y<.65?c:b,Tex.Granite,w*.428,.234)
      }
      g.pin(x,base-1.055,.031,w,.32,.119,0xcbbda8,Tex.Granite,w*.438,.337)
      const n=Math.max(1,Math.round(w/.824)),pitch=w/n
      for(let i=0;i<n;i++)g.part(fine?vine.near:vine.far,start+(i+.5)*pitch,base-1.061,.091,pitch,1,1,c)
   }
   for(const k of [-1,1]){
      // Two 016710 spouts are spaced at about 0.38 of the south face.
      // On the stair side they straddle the door.
      const x=opening===null?k*width*.189:k<0?(opening-dx)*.52:(dx+opening)*.599
      const head=direction===1||direction===2
      waterSpout(g,head?'head':'towerChute',x,base-.632,.032,.42,.327,.517,0,fine)
   }
}
export function watchSteps(g:Brush,r:number,w:number,landing:number,l:number,side:number,fine:boolean){
   const x=side*(w*.5-.154),z=l-.267,east=side<0
   const h=east?1.147:1.333
   // One stone curb opposite the little solid wall along the ramp.
   // The upper end dies into the cap of the landing. The animal occupies
   // the very last post and looks away from the tower, down the stairs.
   g.pin(x,r-.229,-landing*.5,.336,.47,landing,paint.slab,Tex.Granite)
   g.pin(x,r-.174,.021,.331,.484,.319,paint.stone,Tex.Granite)
   g.beam([x,r-.133,.052],[x,.602,l-.416],.328,.284,paint.slab,'cube',Tex.Granite)
   for(let j=0;j<6;j++){
      const t=(j+.5)/6,a=r-.182-(r-.713)*t
      g.pin(x,a/2,t*(l-.562),.28,a,(l-.562)/6,paint.granite,Tex.Blocks,.152,Math.max(.2,a*.364))
   }
   if(east)g.part(fine?capital.near:capital.far,x,0,z,1,1,1.102,0xccc0af)
   else jagyeongBase(g,x,z,fine)
   stairBeast(g,east?'eastTower':'westTower',x,h,z,fine,east?[.479,.416,.554]:[.516,.467,.751],0,0xcfc2ac)
   const p=-side*(w*.5-.071)
   const n=Math.ceil(l/1.639)
   for(let j=0;j<n;j++){
      const a=l*j/n,b=a+l/n,y=r+.50-(r-1.352)*j/n
      g.pin(p,y*.5,(a+b)/2,.273,y,l/n,tint(paint.shadeStone,.953+.025*j),Tex.Blocks,.409,y*.62)
      g.pin(p,y+.17,(a+b)/2,.277,.347,l/n,0xecddc8,Tex.BrickRed,.188,.26)
      g.pin(p,y+.346,(a+b)/2,.462,.067,l/n+.045,paint.cap,Tex.Roof)
   }
}
