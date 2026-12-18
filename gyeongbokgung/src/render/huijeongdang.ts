import {span,type Building,type V3} from '../plan'
import type {Ramp} from '../sections'
import type {Brush} from './brush'
import {Tex,paint as p,tint} from './palette'
import {frame,type Frame} from './timber'
import {overhang,roof,type Level} from './roofs'
import {court} from './courts'
import {redLattice,redSquares} from './carvings/donggwol-lattice'
import {cornerIron,windowPull,pinHinge} from './carvings/fittings'

const red=0xb04232
// A short removable wooden stair. Lay the top of each tread on the
// level sampled in navigation. The ends of the planks sit in the
// mortises of the two long inclined stringers.
export function woodenFlight(g:Brush,s:Ramp,lod:Level){
 const {x,z,w,length:l,bottom:lo,top:hi,angle,n}=s
 const d=l/n,h=(hi-lo)/n
 g.set(x,0,z,angle)
 if(!lod){
    g.beam([0,hi-.026,0],[0,lo+.03,l],w,.167,red)
    return
 }
 const t=w>.96?.091:.069
 for(let j=0;j<n;j++){
   const y=hi-j*h,m=d*(j+.5)
   g.pin(0,y-.039,m,w-t*1.84,.078,d+.028,tint(red,1+.073*Math.sin(j)),Tex.Wood,1,.21)
   if(lod===2){
      g.pin(0,y-.074,m+d*.5,w-t,.044,.037,p.red2,Tex.Wood)
      g.pin(0,y-.009,m+d*.5+.014,w-t*1.91,.018,.019,0xd3653f,Tex.Wood)
   }
 }
 for(const k of [-1,1]){
    const u=k*(w-t)*.5
    g.beam([u,hi+.047,-.011],[u,lo+.03,l+.043],t,.245,p.red2,'cube',Tex.Wood,.142,1.684)
    g.beam([u,hi+.115,.064],[u,lo+.098,l+.118],t+.009,.048,red,'cube',Tex.Wood,.127,1.609)
    if(lod===2)for(let i=0;i<n;i++)g.ball(u+k*t*.51,hi-i*h-.055,(i+.5)*d,.019,.026,.026,p.ink)
 }
}

// Dark outlines inside the green panels. This low
// band changes pitch independently of the four leaves above it.
export function greenSill(g:Brush,x:number,y:number,w:number,h:number,lod:Level){
 const count=Math.round(w/.91),dx=w/count
 g.pin(x,y+h*.5,.028,w,h,.127,0x569173,Tex.Wood,w,.287)
 g.pin(x,y+.042,.078,w,.084,.134,p.red2,Tex.Wood)
 for(let j=0;j<count;j++){
    const u=x+dx*(j+.5-count/2)
    if(lod){
       g.pin(u,y+h*.539,.099,dx-.041,h-.138,.026,0x75aa77,Tex.Wood)
       g.pin(u,y+h*.532,.115,dx*.583,h*.369,.018,0x25332b,Tex.Wood)
       if(j)g.pin(u-dx*.5,y+h*.538,.108,.048,h-.094,.093,0x385c47,Tex.Wood)
       if(lod===2){
         g.pin(u,y+h*.532,.127,dx*.516,h*.26,.012,0x3a5440,Tex.Wood)
         for(const s of [-1,1])g.pin(u+dx*.289*s,y+h*.532,.126,.048,h*.183,.012,0x242925)
       }
    }else g.pin(u,y+h*.529,.099,dx*.535,h*.366,.019,0x284538)
 }
}

export function squareDoors(g:Brush,x:number,y:number,w:number,h:number,count:number,lod:Level){
 const d=w/count
 for(let j=0;j<count;j++){
    const u=x+(j+.5-count/2)*d
    if(!lod){
       g.pin(u,y+h/2,-.012,d-.024,h,.054,0xfab8a1,Tex.Lattice,1,2.2)
       continue
    }
    redSquares(g,u,y+.07,.016,d-.091,h-.14,lod===2)
    for(const k of [-1,1]){
       const outer=u+k*(d-.049)/2
       g.pin(outer,y+h*.5,.033,.046,h,.087,red,Tex.Wood,.033,1.618)
       g.pin(u,y+(h-.07)*(k+1)/2+.035,.033,d-.083,.07,.084,red,Tex.Wood)
       if(lod===2){
          for(const r of [-1,1])cornerIron(g,outer+k*.019,r>0?y+.01:y+h-.01,.078,-k,r,.564,true)
          if(j%2===0)pinHinge(g,u-d*.5,y+(k>0?.225:h-.225),.082,.633,true)
       }
    }
    if(lod===2)windowPull(g,u+(j%2?-1:1)*(d/2-.096),y+.814,.083,.679,true)
 }
}
function doors(g:Brush,_:Building,f:Frame,xs:number[],side:number,lod:Level,c:number){
 const w=xs.at(-1)!-xs[0],bottom=f.base,head=f.crown-.605
 g.quad([-w/2,bottom,-.112],[w/2,bottom,-.112],[w/2,f.crown,-.112],[-w/2,f.crown,-.112],p.red2,Tex.Wood)
 g.pin(0,head,.02,w,.085,.226,red,Tex.Wood,w*.486)
 g.pin(0,bottom+.433,.019,w,.088,.232,red,Tex.Wood,w*.492)
 g.pin(0,f.crown-.165,.021,w,.249,.254,0xfef5df,Tex.HeadBeam,w/3.11)
 for(let i=1;i<xs.length;i++){
    const width=xs[i]-xs[i-1]-c*.878,x=(xs[i]+xs[i-1])/2
    const leaves=side%2&&width<2.41?3:4
    greenSill(g,x,bottom,width,.403,lod)
    squareDoors(g,x,bottom+.47,width,head-bottom-.508,leaves,lod)
    for(const s of [-1,1])redLattice(g,x+s*width*.25,head+.041,.008,width/2,.302,'light',lod===2)
    if(lod)g.pin(x,head+.183,.013,.058,.323,.175,0x5a8157,Tex.Wood)
 }
 if(!lod)for(const x of xs)g.pin(x,(bottom+f.crown)/2,0,c,f.crown-bottom,c,red)
}

// The two full bays between the three names have broad ochre panels
// with a semicircular red centre and concentric blue bands.
function panels(g:Brush,y:number,z:number,lod:Level){
 for(const x of [-3.1,3.1]){
    g.pin(x,y+.291,z,2.819,.588,.112,0xc58354,Tex.Wood)
    const n=lod===2?32:12
    const arc=(i:number,r:number):V3=>[x+Math.cos(i*Math.PI/n)*r*1.411,y+.012+Math.sin(i*Math.PI/n)*r,z+.06]
    for(const [a,b,c] of [[0,.226,0xbc3929],[.226,.275,0x654041],[.275,.367,0xd5af7b],[.367,.483,0x516681],[.483,.522,0x84342e]]){
       for(let i=0;i<n;i++){
          if(!a)g.tri(arc(i,a),arc(i,b),arc(i+1,b),c)
          else g.quad(arc(i,a),arc(i,b),arc(i+1,b),arc(i+1,a),c)
       }
    }
    if(lod===2)for(let i=1;i<n;i+=2){
       const [u,v]=arc(i,.425)
       g.ball(u,v,z+.063,.024,.023,.009,0xd8b888)
    }
 }
}

export function* huijeongdang(g:Brush,b:Building,lod:Level){
 const {width:w,depth:d,platform:base}=b,s=b.survey!
 court(g,b,lod,woodenFlight)
 const x=span(b.grid[0]),z=span(b.grid[1])
 const [[,,,,low],...floors]=s.court!.beds
 for(const [u,v,r,t] of floors){
    g.pin(u,base-.099,v,r,.198,t,p.red2,Tex.Wood,r*.399,t*.422)
    if(lod)g.pin(u,base-.023,v,r+.027,.046,t+.022,0xa95d38,Tex.Wood,r*.467,t*.464)
 }
 const foot=base-low-.195
 for(const u of x){
    g.pin(u,base-.197,0,.284,.226,d+.383,p.red2,Tex.Wood)
    for(const v of z){
       if(!lod&&Math.abs(u)<w/2-.12&&Math.abs(v)<d/2-.12)continue
       const shade=tint(p.stone,1+.043*Math.sin(u*78+v*41))
       g.pin(u,low+foot*.5,v,.327,foot,.327,shade,Tex.Granite,.234,1.03)
       if(lod){
          g.pin(u,low+.044,v,.427,.091,.427,p.slab,Tex.Granite)
          g.pin(u,base-.341,v,.385,.098,.381,p.stone,Tex.Granite)
          g.pin(u,base-.241,v,.434,.111,.453,p.red,Tex.Wood)
       }
    }
 }
 if(lod){
    for(const v of z)g.pin(0,base-.211,v,w+.401,.182,.261,0x823624,Tex.Wood,w*.529)
    for(const v of [2.517,3.654])g.pin(8.307,base-.243,v,1.243,.153,.137,p.red2,Tex.Wood)
 }
 yield
 frame(g,b,{x,z,base,crown:base+b.columnHeight,eave:s.eave!,mode:'upper',sign:true,face:doors},lod)
 if(lod)panels(g,base+b.columnHeight-.132,d/2+.263,lod)
 yield
 roof(g,b,{w,d,y:s.eave!,top:b.height,e:overhang(b),inset:.468,gable:.489,spring:.46},lod)
}
