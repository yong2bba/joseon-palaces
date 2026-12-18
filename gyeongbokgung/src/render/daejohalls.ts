import {span,type Building} from '../plan'
import {stepsById,facade} from '../sections'
import type {Brush} from './brush'
import {Tex,paint as p} from './palette'
import {frame,platform,sign,type Frame} from './timber'
import {overhang,roof,type Level} from './roofs'
import {court} from './courts'
import {ceremonialStair} from './ceremony'
import {squareDoors,greenSill} from './huijeongdang'
import {stair} from './masonry'
import {councilSash} from './carvings/sash'
import {windowPull,cornerIron} from './carvings/fittings'

const ochre=0xd2a752
function lowFence(g:Brush,l:number,r:number,y:number,z:number,lod:Level,cross=false){
 const n=Math.round((r-l)/(cross?.806:.506)),d=(r-l)/n
 for(const h of [.061,.548])g.pin((l+r)/2,y+h,z,r-l+.094,.077,.093,p.red,Tex.Wood)
 g.beam([l-.049,y+.61,z],[r+.049,y+.61,z],.085,.089,p.red2,'roll',Tex.Wood,1,1)
 for(let j=0;j<=n;j++){
    const x=l+j*d
    g.pin(x,y+.322,z,.057,.567,.063,p.red2,Tex.Wood)
    if(!j)continue
    if(cross){
       for(const s of [-1,1])g.beam([x-d,y+.302+s*.219,z],[x,y+.302-s*.219,z],.044,.043,p.red)
    }else{
       g.pin(x-d/2,y+.441,z,d,.118,.05,ochre,Tex.Wood)
       g.pin(x-d/2,y+.218,z,d,.238,.047,0x77a960,Tex.Wood)
       g.pin(x-d/2,y+.211,z,d*.49,.123,.065,0x244131)
       g.pin(x-d/2,y+.353,z,d,.053,.066,p.red2)
       if(lod===2)g.ball(x-d/2,y+.493,z,.135,.094,.109,0x8fb66b)
    }
 }
}
function bars(g:Brush,l:number,r:number,base:number,head:number,z:number,count:number,lod:Level){
 const pitch=(r-l)/count
 const wood=0xaa8243
 for(let j=0;j<count;j++){
    const x=l+pitch*(j+.5)
    councilSash(g,x,base+.066,z+.019,pitch-.105,head-base-.132,lod===2)
    for(const s of [-1,1]){
       g.pin(x+s*(pitch-.058)/2,(head+base)/2,z+.041,.051,head-base,.095,wood,Tex.Wood)
       g.pin(x,s<0?base+.035:head-.035,z+.04,pitch-.09,.07,.091,wood,Tex.Wood)
       if(lod===2)for(const d of [-1,1])cornerIron(g,x+s*(pitch*.5-.006),d>0?base+.01:head-.01,z+.087,-s,d,.618,false)
    }
    if(lod===2)windowPull(g,x+(j%2?-1:1)*(pitch/2-.133),base+.93,z+.091,.861,true)
 }
}
function facadeScreen(g:Brush,b:Building,f:Frame,xs:number[],side:number,lod:Level,c:number){
 const dj=b.id==='대조전',loft=b.id==='징광루',wing=b.form==='linkedHall'
 const front=!side,m=(xs.length-1)/2,w=xs.at(-1)!-xs[0]
 const y=f.base+.168,top=f.crown-.274,h=top-y
 const recess=front?(dj?2.325:wing?.766:loft?f.mode==='upper'?.735:1.062:1.255):0
 g.pin(0,(y+top)*.5,-recess-.146,w,h+.397,.145,p.red2,Tex.Wood)
 g.pin(0,f.crown-.167,-recess,w,.347,.221,0xf9fce7,Tex.HeadBeam,w*.364)
 if(front){
    g.pin(0,y-.099,-recess*.5,w+.29,.209,recess+.421,0x973723,Tex.Wood)
    g.pin(0,y-.019,-recess*.5,w+.296,.052,recess+.43,ochre,Tex.Wood,w*.499,recess*.712)
    g.pin(0,top+.038,-recess*.5,w,.077,recess+.16,0x7b8b5e,Tex.Wood,w*.43,recess*.369)
 }
 for(let j=0;j<xs.length-1;j++){
    const l=xs[j]+c*.411,r=xs[j+1]-c*.411,d=r-l,x=(r+l)/2
    const mid=Math.abs(j+.5-m)<1.499
    if(front&&lod){
       g.pin(xs[j],(y+top)/2,-recess,.229,h+.154,.229,p.red,Tex.Wood)
       if(j===xs.length-2)g.pin(xs[j+1],(y+top)/2,-recess,.229,h+.154,.229,p.red,Tex.Wood)
       if(loft&&(f.mode==='upper'||j!==m-.5)||(dj||b.id==='집상전')&&!mid)lowFence(g,l-.054,r+.054,y,.224,lod)
    }
    if(front&&wing&&(j===0||j===xs.length-2)&&lod)lowFence(g,l-.079,r+.079,y,.169,lod,true)
    const lower=y+(dj?.541:.388)
    if(!lod){
       g.pin(x,(lower+top)/2,-recess,d,top-lower,.099,0xf7ebac,Tex.CouncilLattice,d*1.113)
       g.pin(xs[j],(y+top)/2,0,c,h+.441,c,p.red)
       if(j===xs.length-2)g.pin(xs[j+1],(y+top)/2,0,c,h+.441,c,p.red)
    }else{
       bars(g,l,r,lower,top,-recess,d>2.694?4:d>2.15?3:2,lod)
       if(dj&&front)g.pin(x,top-.33,-recess+.089,d,.037,.027,0x735431,Tex.Wood)
    }
    g.pin(x,(lower+y)/2,-recess+.02,d,lower-y,.186,0x779d57,Tex.Wood)
    const n=Math.round(d/.912)
    for(let i=0;i<n;i++){
       const u=l+d*(i+.5)/n
       g.pin(u,y+(lower-y)*.517,-recess+.122,d*.517/n,(lower-y)*.388,.027,0x284532)
       if(i&&lod)g.pin(l+d*i/n,y+(lower-y)/2,-recess+.13,.048,lower-y,.056,p.green)
    }
    for(const a of [y,lower])g.pin(x,a,-recess+.032,d+.068,.076,.244,0x734831,Tex.Wood)
 }
 if(front){
    // Access to the ondol rooms on either side of the daechong.
    for(const x of [...dj?[xs[m-1.5],xs[m+1.5]]:[],xs[0],xs.at(-1)!]){
       const end=Math.abs(x)>=w/2-.01
       if(end){
          g.pin(x,(y+top)/2,-recess*.5,.134,h,recess,0xd6b673,Tex.CouncilLattice,recess*1.158)
          continue
       }
       g.pin(x,top-.028,-recess*.5,.146,.133,recess,p.red,Tex.Wood)
       g.pin(x,top-.219,-recess*.5,.107,.248,recess,0xf4eabe,Tex.Transom)
       for(const z of [-recess+.219,-.245]){
          g.pin(x,y+h*.464,z,.117,h*.942,.264,0x163459,Tex.Cloth)
          for(const a of [-1,1])g.ball(x+.073*a,y+1.486,z,.064,.072,.081,0xf3ead3)
       }
    }
 }
}

// Two squat, covered cauldrons flanking the foot of the stair.
function vessel(g:Brush,x:number,z:number,lod:Level){
 const n=lod===2?37:14
 for(let i=0;i<3;i++){
    const a=i*2*Math.PI/3+.18
    g.part('roll',x+.332*Math.cos(a),.169,z+.332*Math.sin(a),.119,.366,.114,0x473b2f,Tex.Iron)
 }
 g.lathe(x,.193,z,[[0,0],[.19,.012],[.389,.052],[.517,.179],[.549,.261],[.533,.419],
   [.432,.523],[.384,.538],[.405,.61],[.398,.658],[.352,.666],[.329,.619],[.326,.487],[0,.437]],n,
   0x51483a,Tex.Iron)
 g.lathe(x,.809,z,[[.386,0],[.399,.053],[.366,.094],[.296,.148],[.104,.185],[0,.188]],n,0x635749,Tex.Iron)
}

export function* daejojeon(g:Brush,b:Building,lod:Level){
 const {platform:base,width:w,depth:d}=b,s=b.survey!,eave=s.eave!
 court(g,b,lod,ceremonialStair)
 for(const [u,v] of s.court!.blocks!)vessel(g,u,v,lod)
 yield
 frame(g,b,{x:span(b.grid[0]),z:span(b.grid[1]),base,crown:base+b.columnHeight,eave,mode:'hall',square:true,sign:true,face:facadeScreen},lod)
 yield
 roof(g,b,{w,d,e:overhang(b),y:eave,top:b.height-1.25,raised:[5.626,1.25],ridge:false,
   inset:.426,spring:.345,gable:.454},lod)
}

export function* jipsang(g:Brush,b:Building,lod:Level){
 const {platform:base,width:w,depth:d}=b,s=b.survey!,eave=s.eave!
 platform(g,b,lod)
 frame(g,b,{x:span(b.grid[0]),z:span(b.grid[1]),base,crown:base+b.columnHeight,eave,mode:'hall',square:true,sign:true,face:facadeScreen},lod)
 yield
 roof(g,b,{w,d,e:overhang(b),y:eave,top:b.height-.94,raised:[4.266,.94],ridge:false,
   inset:.398,spring:.349,gable:.462},lod)
}
export function linkedHall(g:Brush,b:Building,lod:Level){
 const {platform:base,width:w,depth:d}=b,s=b.survey!,eave=s.eave!
 const x=span(b.grid[0]),z=span(b.grid[1]),{bw,bd}=facade(b)
 g.pin(0,base-.112,0,bw,.225,bd,p.red2,Tex.Wood)
 g.floor(0,base+.004,0,bw,bd,ochre,Tex.Wood,bw*.413,bd*.427)
 for(const u of x)for(const v of z)g.pin(u,(base-.169)/2,v,.241,base-.091,.24,p.stone,Tex.Granite)
 for(const s of stepsById.get(b.id)!)stair(g,s,lod)
 g.origin(b)
 frame(g,b,{x,z,base,crown:base+b.columnHeight,eave,mode:'upper',square:true,sign:true,face:facadeScreen},lod)
 roof(g,b,{w,d,e:overhang(b),y:eave,top:b.height},lod)
}

function kitchenFront(g:Brush,_:Building,f:Frame,xs:number[],_side:number,lod:Level,c:number){
 const top=f.crown-.266,y=f.base,w=xs.at(-1)!-xs[0]
 g.pin(0,(y+top)/2,-.121,w,top-y,.086,p.red2,Tex.Wood)
 g.pin(0,top+.051,0,w,.473,.116,p.red2,Tex.Wood)
 for(let i=1;i<xs.length;i++){
    const x=(xs[i]+xs[i-1])/2,d=xs[i]-xs[i-1]-c*.872
    greenSill(g,x,y,d,.289,lod)
    squareDoors(g,x,y+.288,d,top-y-.288,3,lod)
 }
}
export function sideKitchen(g:Brush,b:Building,lod:Level){
 const {platform:base,width:w,depth:d}=b,{eave}=facade(b)
 platform(g,b,lod)
 frame(g,b,{x:span(b.grid[0]),z:span(b.grid[1]),base,crown:base+b.columnHeight,eave,mode:'hall',square:true,face:kitchenFront},lod)
 roof(g,b,{w,d,e:overhang(b),y:eave,top:b.height},lod)
}

// Jinggwangnu was a two-storey blue-green pavilion with a second
// name at the lower door. The present hall has one storey.
export function* jinggwangnu(g:Brush,b:Building,lod:Level){
 const {platform:base,width:w,depth:d}=b,s=b.survey!,eave=s.eave!
 const x=span(b.grid[0]),z=span(b.grid[1])
 const U=s.upperBase!,C=s.upperCrown!,E=s.upperEave!,[sw,sd]=s.upper!
 platform(g,b,lod)
 frame(g,b,{x,z,base,crown:base+b.columnHeight,eave,mode:'hall',square:true,face:facadeScreen},lod)
 if(lod){
    sign(g,{...b,hanja:s.boards![0][1]},base+b.columnHeight+.077,d/2+.733,2.819,lod)
    for(const s of [-1,1])g.pin(s*1.008,base+b.columnHeight+.117,d*.5+.354,.127,.147,.766,p.red)
 }
 yield
 roof(g,b,{w,d,e:overhang(b),y:eave,top:U+.11,skirt:[sw-.234,sd-.195],up:.93,sweep:.622},lod)
 yield
 g.pin(0,U-.106,0,sw+.873,.341,sd+.853,p.red2,Tex.Wood)
 frame(g,b,{x:x.map(u=>u*sw/w),z:z.map(v=>v*sd/d),base:U,crown:C,eave:E,mode:'upper',square:true,face:facadeScreen},lod)
 if(lod){
    sign(g,b,C+.115,sd*.5+.726,2.819,lod)
    for(const s of [-1,1])g.pin(s*1.008,C+.152,sd*.5+.354,.127,.147,.766,p.red)
 }
 yield
 roof(g,b,{w:sw,d:sd,e:s.upperOverhang!,y:E,top:b.height,
    inset:.465,spring:.423,gable:.439,up:.693,sweep:.459},lod)
}
