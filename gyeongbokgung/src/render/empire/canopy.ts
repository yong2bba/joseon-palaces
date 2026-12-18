import type {Brush} from '../brush'
import type {Level} from '../roofs'
import type {Building,V3} from '../../plan'
import {mix} from '../../plan'
import {Tex} from '../palette'
import {plane} from './joinery'
import {hip,flue} from './zinc'

const seam=0x465750,rain=0x3f4343,zinc=0x62726a
const {PI,sin,cos}=Math

function gutter(g:Brush,x:number,z:number,y:number,a:number,lod:Level){
 if(!lod)return
 const d:V3=[x,y-.158,z]
 const u=x+.205*sin(a),v=z+.205*cos(a)
 g.beam([u,y+.02,v],d,.123,.127,rain,'wood',Tex.Iron)
 g.beam(d,[x,.146,z],.092,.092,rain,'wood',Tex.Iron)
 g.beam([x,.146,z],[u,.069,v],.114,.113,0x4d5c5f,'wood',Tex.Iron)
 g.pin(u,.013,v,.363,.042,.385,0xaaa79d,Tex.Granite)
 g.pin(u,.035,v,.213,.017,.241,0x6e6e6c,Tex.Granite)
 if(lod===2)for(let i=0;i<4;i++)g.part('wood',x,.656+i*1.123,z,.112,.055,.112,rain,Tex.Iron)
}

function gable(g:Brush,lod:Level){
 const green=0x92a48f,trim=0x576763,W=2.599,crest=8.455
 g.tri([-W,7.124,0],[W,7.124,0],[0,crest,0],green,Tex.Post,4,2)
 if(!lod)return
 for(const k of [-1,1]){
    g.beam([0,crest,.024],[k*W,7.116,.024],.179,.231,trim,'cube',Tex.Wood)
    g.beam([0,crest-.09,.087],[k*W,7.026,.087],.104,.049,0x879385,'cube',Tex.Wood)
    if(lod===2){
       for(let i=1;i<16;i++){
          const x=W*i/16,h=(1-i/16)*1.247
          g.pin(k*x,7.114+.5*h,.005,.017,h,.02,0x718470,Tex.Post)
       }
       // Under each apex the bargeboard ends in two opposing scrolls.
       const stops=[[0,8.014],[.016,8.033],[.035,8.035],[.066,8.054],[.079,8.067],
          [.089,8.069],[.097,8.082],[.117,8.084],[.122,8.11],[.149,8.121],[.206,8.101],[.233,8.102],
          [.259,8.113],[.279,8.115],[.291,8.124],[.308,8.125],[.346,8.142]]
       for(let i=1;i<stops.length;i++){
          const [x,y]=stops[i-1],[u,h]=stops[i]
          g.quad([x*k,y,.147],[u*k,h,.147],[u*k,8.343-u*.53,.147],[x*k,8.343-x*.53,.147],0xeee4dd,Tex.Iron)
       }
       for(const s of [-1,1]){
          const pt=(j:number):V3=>{
             const t=j/21,a=PI*(1.881*t+.866),r=.063-.058*t
             return [k*(.148+s*(.062+r*cos(a))),8.146-r*sin(a)-.009*(!j?1:0),.153]
          }
          for(let j=0;j<21;j++)g.beam(pt(j),pt(j+1),.006,.0083,0x282f30)
          g.ball(...pt(21),.021,.018,.01,0x282f30)
       }
    }
 }
}

export function canopy(g:Brush,b:Building,lod:Level){
 const y=4.357,j=4.635,z=-1.274
 // Three independent sheds meet in mitres. The rear wall continues
 // without a porch, all the way to the eaves of the main roof.
 const field=(a:V3,b:V3,c:V3,d:V3,n:number)=>{
    const dark=0x356156
    g.quad(a,b,c,d,zinc,Tex.Iron,n*.437,2.388)
    g.beam(a,b,.203,.116,dark,'cube',Tex.Wood)
    g.beam([a[0],y+.02,a[2]],[b[0],y+.02,b[2]],.144,.136,seam,'wood',Tex.Iron)
    if(lod)for(let i=0;i<=n;i++){
       if(i&&i<n&&lod<2)continue
       const t=i/n,q=i===0||i===n?.076:.034
       g.beam([mix(a[0],b[0],t),y,mix(a[2],b[2],t)],[mix(d[0],c[0],t),j,mix(d[2],c[2],t)],q,q,seam,'cube',Tex.Iron)
    }
 }
 for(const k of [-1,1]){
    field([9.927*k,y,6.968],[9.927*k,y,-6.918],[7.554*k,j,-6.918],[7.554*k,j,4.337],31)
    gutter(g,k*9.739,-6.788,y,k*PI/2,lod)
    gutter(g,k*2.237,-7.012,5.309,PI,lod)
 }
 field([-9.927,y,6.968],[9.927,y,6.968],[7.554,j,4.337],[-7.554,j,4.337],43)
 const brick=0xfff8ed
 g.box(-.024,4.926,z,15.298,.146,11.345,brick,Tex.EmpireHeader,12.141,.221)
 g.box(-.024,5.116,z,15.354,.238,11.395,brick,Tex.EmpireBrick,12.184,.361)
 g.pin(-.024,5.195,z,15.539,.098,11.57,0x9c8d73,Tex.Granite)
 if(lod===2)for(const k of [-1,1]){
    for(let i=-37;i<=37;i++)g.pin(.204*i,5.099,z+k*5.714,.107,.163,.097,0x934d3d,Tex.Granite)
    for(let i=-27;i<=27;i++)g.pin(k*7.676,5.099,z+i*.201,.097,.163,.109,0x934d3d,Tex.Granite)
 }
 hip(g,15.858,11.959,5.337,7.177,lod,0x5b6661,9.973,-.024,z,.405,false,2.56)
 hip(g,10.201,5.259,7.144,8.53,lod,0x5b6661,10.201,-.024,z,.405)
 for(const k of [-1,1]){
    flue(g,k*2.102,z,8.147,9.034,.489,lod,0xe0ab87)
    plane(g,b,k*4.991-.024,z,k*PI/2)
    gable(g,lod)
    g.origin(b)
 }
}
