import {at,bounds,buildings,clamp,findGround,grounds,inPoly,known,local,mix,nearest,rad,ring,span,type Building,type V2,type V3} from './plan'
import {gateRailing,columnD,roofSpan,tabletHalf,cheonrok,terraceRails,dapdoHeight,approach,chamberFloor,doorPlane,shutGate,vaultBoard,vaultInset,libraryStair,libraryCurbs,towerStair,gardenStones,gardenLevels,terraceBase,arches,islandRails,jetty,banquetRect,raisedSpan,banquetStairs,bridge,burners,waterPots,facade,guardians,interiorStairs,isles,passage,pillarsById,plantedStep,platforms,rails,rankStones,stepsById,streams,waterShapes,wells,type Ramp} from './sections'
import {stores} from './jars'
import {plant,type Planting} from './garden'
import {overhang} from './render/roofs'
import {tabletLayout,tabletHeight} from './render/tablet'
import {plaque} from './render/paint'

type Box={x:number;z:number;a:number;b:number;cos:number;sin:number;name:string}
type Solid=Box & {bottom:number;top:number;player:boolean;camera:boolean}
type Base=Box & {h:number;r:number;outline?:V2[];f?:(u:number,v:number)=>number}
type Cell={solids:Solid[];floors:Base[];water:Base[]}
const pitch=11,playerR=.258
const abs=Math.abs,min=Math.min,max=Math.max
const key=(x:number,z:number)=>Math.floor(x/pitch)+Math.floor(z/pitch)*1024
const v2=(n:number,m:number)=>n*n+m*m
function box(x:number,z:number,w:number,d:number,angle=0,name=''):Box{
  return {x,z,a:w*.5,b:d*.5,cos:Math.cos(angle),sin:Math.sin(angle),name}
}
function contains(t:Box,x:number,z:number,pad=0,r=0){
 const dx=x-t.x,dz=z-t.z
 const u=abs(t.cos*dx-t.sin*dz)-t.a-pad
 if(u>0)return false
 const v=abs(t.sin*dx+t.cos*dz)-t.b-pad
 if(v>0)return false
 return r===0||u<=-r||v<=-r||v2(u+r,v+r)<=r*r
}
function height(t:Base,x:number,z:number){
 const dx=x-t.x,dz=z-t.z
 return t.f?t.f(t.cos*dx-t.sin*dz,t.sin*dx+t.cos*dz):t.h
}
const empty:Cell={solids:[],floors:[],water:[]}
const solidHit=(d:number,a:number,lo:number,hi:number)=>{
 if(abs(a)<1e-9)return d>=lo&&d<=hi?[-Infinity,Infinity]:[Infinity,-Infinity]
 const t=(lo-d)/a,k=(hi-d)/a
 return a>0?[t,k]:[k,t]
}
const gwang=known('광화문')
export class Estate {
 readonly planting:Planting
 private cells=new Map<number,Cell>()
 readonly eyeRadius=.155
 private add<T extends Box>(shape:T,kind:'solids'|'floors'|'water'){
   const {x,z,a,b,cos:c,sin:s}=shape
   const u=abs(a*c)+abs(b*s)+1.09,v=abs(a*s)+abs(b*c)+1.09
   for(let i=Math.floor((x-u)/pitch);i<=Math.floor((x+u)/pitch);i++){
     for(let j=Math.floor((z-v)/pitch);j<=Math.floor((z+v)/pitch);j++){
       const k=i+1024*j
       let cell=this.cells.get(k)
       if(!cell){cell={solids:[],floors:[],water:[]};this.cells.set(k,cell)}
       ;(cell[kind] as Box[]).push(shape)
     }
   }
 }
 cell(x:number,z:number){return this.cells.get(key(x,z))||empty}
 solid(b:Box,bottom:number,top:number,player=true,camera=true){
   this.add({...b,bottom,top,player,camera},'solids')
 }
 obstacle(x:number,z:number,d:number,h:number,name:string){
   this.solid(box(x,z,d,d,0,name),0,h,true,h>1.57)
 }
 private floor(b:Box,h:number,r=0,f?:Base['f']){
   this.add({...b,h,r,f},'floors')
   if(h>.178&&!f)this.solid(b,-1,h,false,true)
 }
 private water(b:Box,r=0,outline?:V2[]){
   this.add({...b,r,h:0,outline},'water')
 }
 private slope(s:Ramp){
   const {x,z,angle,length:l,top:y,bottom:h,n,w}=s
   const B=box(x+Math.sin(angle)*l/2,z+Math.cos(angle)*l/2,w,l+.009,angle,'계단')
   if(s.kind==='drive'){
       this.floor(B,y,0,(_,v)=>mix(h,y,clamp(.5-v/l)))
       for(let j=0;j<8;j++){
          const level=mix(y,h,j/8)
          this.solid(box(x,z+l*(j+.5)/8,w,l/8,angle,'어도 경사로'),h-.01,level+.01,false)
       }
       for(const side of [-1,1])this.solid(box(x+side*(w*.5-.233),z+l*.5,.542,l+.21,0,'어도 소맷돌'),0,y+.64)
       return
   }
   if(y>.325){
     for(let i=0;i<n;i++){
       const t=l*(i+.5)/n
       this.solid(box(x+Math.sin(angle)*t,z+Math.cos(angle)*t,w,l/n+.042,angle,'섬돌'),h,y-(y-h)*i/n+.05,false)
     }
   }
   if(s.kind==='jagyeong')this.solid(box(x+w*.5+.084,z+l-.142,.51,.601,0,'자경전 계단 석수'),0,y+.268,true,false)
   if(s.kind==='tablet'){
      const rim=(y-h)/n+.023,upper=y+.044
      this.floor(B,upper,0,(u,v)=>{
         const t=clamp(.5-v/l)
         return abs(u)<.545?mix(h+rim,upper,t):mix(h,y,Math.ceil(t*n)/n)
      })
      for(const side of [-1,1]){
        const u=side*(w*.5-.199)
        this.solid(box(x+Math.sin(angle)*l*.5+Math.cos(angle)*u,z+Math.cos(angle)*l*.5-Math.sin(angle)*u,.408,l+.136,angle,'궁문 소맷돌'),h,y+.36)
      }
      return
   }
   if(s.kind==='carved'||s.kind==='terrace'||s.kind==='council')for(const q of terraceRails(s)){
     this.solid(box(x+Math.sin(angle)*q.z+Math.cos(angle)*q.x,z+Math.cos(angle)*q.z-Math.sin(angle)*q.x,
       q.w,q.l,angle,'월대 소맷돌'),h,y+.79)
   }
   this.floor(B,y,0,(u,v)=>{
     const t=clamp(.5-v/l)
     if(s.kind==='carved'&&abs(u)<tabletHalf&&t>.5)return dapdoHeight(s,t)
     return mix(h,y,Math.ceil(t*n)/n)
   })
 }
 private arch(b:Building,B:Box){
   const small=b.form!=='arch',h=small?b.height:b.platform,a=b.orientation*rad
   let start=-b.width*.5
   const pier=(end:number)=>{
     this.solid(box(...at(b,(start+end)/2),end-start,b.depth,a,b.id),0,h)
   }
   for(const [x,w,ht] of arches(b)){
     pier(x-w/2+.19)
     start=x+w/2-.19
     if(shutGate(b))this.solid(box(...at(b,x,doorPlane(b)),w,.172,a,b.id+' 닫힌 문'),0,h)
     // The upper spans narrow progressively under the vault.
     const v=ht-w*.5
     for(let i=0;i<8;i++){
       const u=x+w*((i+.5)/8-.5),d=(abs(i-3.5)+.23)/4
       const y=v+w*.5*Math.sqrt(1-d*d)
       if(small)this.solid(box(...at(b,u),w/8,b.depth,a,b.id+' 홍예'),y,h,false)
       else for(const s of [-1,1]){
         const span=vaultInset(b.depth)
         this.solid(box(...at(b,u,s*(b.depth-span)/2),w/8,span,a,b.id+' 홍예'),y,h,false)
       }
     }
     if(!small)this.solid(box(...at(b,x),w,b.depth,a,b.id+' 홍예 앙판'),vaultBoard(ht)-.134,h,false)
   }
   pier(b.width*.5)
   if(small){
      const y=h-clamp(b.depth*.214,.145,.53)-.07
      this.solid(box(...b.center,b.width+.18,b.depth+.436,a,b.id+' 기와'),y-.158,h+.043,false)
      return
   }
   this.solid(B,h-.2,b.height,false)
   if(b===gwang)this.floor(B,.66,0,(_,v)=>approach(v))
   for(const q of interiorStairs(b)){
      // The stair doors are closed. Bound the rising cheeks with short
      // segments so the camera can look over the foot of each flight.
      const id=b.id+' 육축계단',count=8
      for(let i=0;i<count;i++){
        const d=q.run/count,u=q.start+(i+.5)*d
        this.solid(box(...at(b,u*q.s,q.z0),d+.008,q.w,a,id),0,h+(q.level-h)*i/count+.278)
      }
      if(q.landing)this.solid(box(...at(b,q.s*(q.start+q.run+q.landing/2),q.z0),q.landing,q.w,a,id),0,q.level)
      this.solid(box(...q.wing,q.extension,q.front-q.outer,a,b.id+' 육축 날개'),0,h)
   }
 }
 private building(b:Building){
   const [x,z]=b.center,w=b.width,d=b.depth,a=b.orientation*rad
   const B=box(x,z,w,d,a,b.id)
   if(b.structure==='bridge'){
      const k=bridge(b),w=k.width,d=k.length
      this.floor(box(x,z,w,d+.053,k.angle,b.id),b.height,0,(_,v)=>k.surface(v))
      // Sample the rising profile of the deck separately from the rails.
      const n=max(3,Math.ceil(d/1.143))
      for(let i=0;i<n;i++){
         const v=d*((i+.5)/n-.5)
         const top=k.surface(Math.sign(v)*max(0,abs(v)-d/(n*2)))+(raisedSpan(b)?.062:.017)
         this.solid(box(x+Math.sin(k.angle)*v,z+Math.cos(k.angle)*v,w,d/n,k.angle,b.id+' 교면'),-1,top,false)
      }
      if(raisedSpan(b))this.floor(box(x,z,raisedSpan(b),d,k.angle,b.id),b.height+.052,0,(_,v)=>k.surface(v)+.052)
      if(k.wood)this.floor(box(x,z-d*.5-.461,w+.373,.533,k.angle,b.id),.126)
      const edge=b.name==='영제교'?.639:k.wood?.147:.105
      for(const s of [-1,1])this.solid(box(x+Math.cos(k.angle)*(w-edge)*s/2,z-Math.sin(k.angle)*(w-edge)*s/2,edge,d-.074,k.angle,b.id+' 난간'),0,b.height+1.06,true,true)
      return
   }
   if(b.form==='revetment'){this.floor(B,b.height);return}
   if(b.structure==='wall'||b.structure==='chimney'){
      this.solid(B,0,b.height+terraceBase(b))
      if(b.structure==='chimney')this.solid(box(x,z,w+.423,d+.556,a,b.id+' 기와'),b.height-.801,b.height+.27,false)
      if(b.structure==='wall'&&b.form!=='spring'){
         const level=b.height-(b.form==='fortress'||b.form==='sluice'?.55:.21)
         this.solid(box(x,z,w+.18,d+.384,a,b.id+' 담장 기와'),level-.155,level+clamp(d*.214,.145,.53)+.057,false)
      }
      return
   }
   if(b.form==='arch'||b.form==='postern'||b.form==='moon')return this.arch(b,B)
   const {bw,bd,eave,r,hi,col}=facade(b)
   const e=overhang(b),H=b.height+(b.survey?.spire??0)
   const gable=b.roof==='matbae'
   // Include the swept corners of the tile sheet, the last rafter and
   // the verge board. Their outer edges extend beyond the column grid.
   const sweep=b.survey?.sweep??(gable?0:clamp(e*(b.tier==='A'?.165:.105),0,.521))
   const skirt=b.tier==='A'?.29:.112
   const aw=gable?b.structure==='corridor'||b.form==='inset'?.25:e*.8+skirt:e+sweep+skirt
   const ad=e+sweep+skirt
   const eaveBase=b.form==='banquet'?eave-1.14:b.stories===2?b.form==='hex'||b.form==='oct'?5.97:eave-.654:eave-(b.rank>1?.804:.557)
   if(b.form==='oct'){
      // Four full-length strips sharing their centre cover the octagon.
      const rr=b.survey!.roofRadius!,k=Math.sin(Math.PI/8),l=Math.cos(Math.PI/8)
      for(let i=0;i<4;i++){
         const phi=a+i*Math.PI/4
         this.solid(box(x,z,(w+.164)*k,(w+.164)*l,phi,b.id),0,H)
         this.solid(box(x,z,rr*2*k,rr*2*l,phi,b.id+' 처마'),eave-.557,H,false)
      }
      return
   }
   if(b.form==='corner'){
      const {landing,d,ramp}=towerStair(b)
      const {w,length,angle,n,x:cx,z:cz}=ramp
      this.floor(box(...landing,w,d,angle,b.id+' 계단참'),b.platform)
      this.slope(ramp)
      const cs=Math.cos(angle),sn=Math.sin(angle)
      for(let j=0;j<n;j++){
         const u=length*(j+.5)/n
         this.solid(box(cx+sn*u,cz+cs*u,w,length/n,angle,b.id+' 돌계단'),0,b.platform*(1-j/n),false)
      }
      for(const s of [-1,1]){
        const u=(.5*w-.086)*s,v=(length-d)*.5
        this.solid(box(cx+cs*u+sn*v,cz-sn*u+cs*v,.174,length+d,angle,b.id+' 계단 난간'),0,b.platform+.678,true,false)
      }
      this.solid(B,0,H)
      return
   }
   if(b.survey?.roofAcross){
     const span=roofSpan(b)
     this.solid(box(...span.center,w+aw*2,span.d+ad*2,a,b.id+' 처마'),max(r+2.016,eaveBase),H+.511,false)
   }else if(!b.survey?.sharedRoof||b.form==='wing')
     this.solid(box(x,z,w+aw*2,d+ad*2,a,b.id+' 처마'),max(r+2.016,eaveBase),H+.511,false)
   if(gable&&!b.survey?.sharedRoof)this.solid(box(x,z,w+2*aw+.916,.62,a,b.id+' 용마루'),H-.044,H+1.16,false)
   for(const [index,id] of (b.survey?.roofTurns??[]).entries()){
      if(!id)continue
      // The outer diagonal of a mitred bay continues to the far eave
      // of the transverse wing, past the end of this column row.
      const other=known(id),dir=index?1:-1
      const beyond=dir*local(b,...other.center)[0]-w*.5+other.depth*.5+ad
      if(beyond>0)this.solid(box(...at(b,dir*(w+beyond)*.5),beyond,d+ad*2,a,b.id+' 모서리 처마'),eaveBase,H,false)
   }
   if(b.form==='library'){
      this.solid(box(...at(b,0,d*.5+.882),.79,.23,a,b.id+' 현판'),eave-2.216,eave-.563,false)
      this.solid(box(x,z,w+1.006,d+.541,a,b.id+' 벽돌'),1.411,eave,false)
   }
   if(b.form==='geon'||b.form==='wing'){
      const reach=b.id==='장안당'||b.id==='곤녕합'?1.105:.848
      this.solid(box(x,z,w+reach*2,d+reach*2,a,b.id+' 현판'),hi-.233,hi+.339,false)
   }
   // The capitals project in front of the columns. In the rear service
   // ranges the lifted leaves under them also project over the walk.
   const screen=b.form==='rearRange'||b.form==='office'
   const projection=max(screen?.351:.265,col*.981)
   if(b.survey?.daechong)this.solid(box(...at(b,0,d*.5+.221),w,.445,a,b.id+' 분합문'),max(r+1.956,hi-1.07),hi,false)
   this.solid(box(x,z,w+projection*2,d+projection*2,a,b.id+' 창방'),max(r+1.946,hi-(screen?.641:.309)),eave,false)
   // Timber tablets hang forward of the lintels. Both faces of a
   // smaller gate may carry one, low enough to catch the follow camera.
   if(b.stories===1&&b.form!=='library'&&b.form!=='geon'&&b.form!=='wing'&&
     (b.structure==='gate'||b.structure==='hall'||b.structure==='pavilion'||b.form==='office')&&
     plaque(b.signboard??b.hanja)){
      const {plate,nameWidth,y,outset,horizontal}=tabletLayout(b,span(b.grid[0]),hi,eave,col)
      const [width,height]=plate?.outline??[nameWidth+.138,tabletHeight(b,nameWidth)+.219]
      for(const s of b.structure==='gate'&&!plate?[1,-1]:[1]){
         this.solid(box(...at(b,s*horizontal,s*(d*.5+outset-.034)),width,.236,a,b.id+' 현판'),y-height/2,y+height/2,false)
      }
   }
   if(b.survey?.shaftRadius){
      const side=b.survey.plinthRadius!
      // Three overlapping rectangles exactly cover a regular hexagon.
      for(let i=0;i<3;i++){
         const theta=a+i*Math.PI/3
         this.floor(box(x,z,side,side*Math.sqrt(3),theta,b.id+' 기단'),r)
         const length=b.survey.shaftRadius
         this.solid(box(x,z,length,length*Math.sqrt(3),theta,b.id),0,H)
         this.solid(box(x,z,4.157,4.157*Math.sqrt(3),theta,b.id+' 누마루'),b.survey.upperBase!-.52,H,false)
         for(const side of [-1,1])for(const edge of [-1,1]){
           const reach=3.89,span=reach/2-(i===0?.652:0)
           const u=edge*(reach-span)/2,v=side*reach*.866
           this.solid(box(x+Math.cos(theta)*u+Math.sin(theta)*v,z-Math.sin(theta)*u+Math.cos(theta)*v,span,.121,theta,b.id+' 난간'),0,1.65)
         }
      }
      this.floor(box(x,z,1.274,6.18,a,b.id+' 문지방'),b.survey.lowerFloor!)
      for(const q of stepsById.get(b.id)!)this.slope(q)
      return
   }
   if(b.form!=='hex'){
     if(b.id==='강녕전'||b.id==='자경전'||b.form==='rearHall'||b.form==='twinHall'){
       const {width,low}=chamberFloor(b)
       this.floor(box(x,z,bw,bd,a,b.id+' 장주초'),low)
       this.floor(box(x,z,width,bd,a,b.id+' 기단'),r)
     }else this.floor(box(x,z,bw,bd,a,b.id+' 기단'),r)
     if(b.id==='교태전')for(const s of [-1,1]){
        this.solid(box(...at(b,s*(w*.5-1.535),d*.5+1.791),1.43,.484,a,b.id+' 아궁이'),0,r+.444)
     }
     for(const q of stepsById.get(b.id)!)this.slope(q)
   }
   if(b.structure==='gate'){
      const {col,xs,ceiling}=passage(b)
      for(const u of xs){
         this.solid(box(...at(b,u),col,d+.218,a,b.id+' 문설주'),0,ceiling)
         if(col>.39)this.solid(box(...at(b,u),col,d+col,a,b.id+' 문기둥'),0,ceiling,false)
      }
      if(b.form==='stacked')for(let i=1;i<xs.length;i++){
         const low=hi-(i===2?.617:1.081)-.027
         this.solid(box(...at(b,(xs[i]+xs[i-1])*.5),xs[i]-xs[i-1],.784,a,b.id+' 인방'),low,hi,false)
      }
      this.solid(B,ceiling,H,false)
      return
   }
   if(b.form==='cloister'){
     // One inward side is open. The two ends meet doors or rooms.
     // On the south rows the closed side faces +Z in the local frame.
     const side=b.orientation===0?1:-1,top=r+b.columnHeight-.21
     for(const [u,v] of pillarsById.get(b.id)!)this.obstacle(u,v,columnD(b)*1.219,top,b.id+' 기둥')
     this.solid(box(...at(b,0,side*(d*.5-.052)),w,.254,a,b.id+' 바깥벽'),0,top)
     for(const s of [-1,1])this.solid(box(...at(b,s*(w*.5-.052)),.243,d,a,b.id+' 끝벽'),0,top)
     this.solid(B,top,H,false)
     return
   }
   if(b.open||b.form==='banquet'){
     const banquet=b.form==='banquet'
     if(banquet)this.floor(box(x,z,banquetRect.w,banquetRect.d,a,'경회루 내진'),r+banquetRect.lift)
     const y=banquet?r+b.survey!.stoneShaft!-.043:r+b.columnHeight-.144
     for(const [u,v] of pillarsById.get(b.id)!)this.obstacle(u,v,banquet?.909:.319,y,b.id+' 기둥')
     this.solid(B,y,H,false)
     if(banquet)for(const {x,near,far,w} of banquetStairs){
       this.solid(box(...at(b,x,(near+far+.322)/2),w+.189,near-far+.482,a,b.id+' 누상계단'),0,y)
     }
     return
   }
   this.solid(B,0,H)
   const foot=(b.id==='강녕전'||b.form==='rearHall'||b.form==='twinHall')?.597:col
   this.solid(box(x,z,w+foot,d+foot,a,b.id+' 기둥'),0,hi+.239,false)
 }
 constructor(){
   for(const b of buildings)this.building(b)
   for(const q of platforms){
     const B=box(q.x,q.z,q.w,q.d,0,q.kind)
     if(q.kind==='garden'){
        this.floor(B,q.y,0,(_,v)=>plantedStep(q.z+v,q.t,q.b))
        const steps=gardenLevels(q.t,q.b)
        for(let j=1;j<steps.length;j++){
           const start=steps[j],end=steps[j-1],z=(start+end)*.5
           this.solid(box(q.x,z,q.w,end-start+.155,0,q.name),0,plantedStep(z,q.t,q.b)+.021,false)
        }
     }else this.floor(B,q.y)
     for(const r of q.ramps)this.slope(r)
     if(q.kind==='libraryCourt'){
        const s=libraryStair
        for(const u of libraryCurbs){
           this.solid(box(s.x+u,s.z+s.length*.5,.414,s.length+.19,0,'집옥재 계단 소맷돌'),0,q.y+.19,true,false)
           this.solid(box(s.x+u,s.z+s.length+.058,.634,.686,0,'집옥재 석수'),0,.923,false)
        }
        for(const sign of [-1,1])this.solid(box(q.x+sign*(q.w+s.w)*.25,q.b-.159,(q.w-s.w)*.5,.121,0,'집옥재 난간'),q.y,q.y+.5,true,false)
     }
   }
   for(const q of grounds){
     const {x,z,w,d}=bounds(q.points)
     if(q.kind==='court'||q.kind==='paving')this.floor(box(x,z,w,d),.015)
     if(q.kind==='avenue'){
       this.floor(box(x,z,w,d),.052)
       if(d>w)this.floor(box(x,z,w*(q.midRatio??.32),d),.104)
     }
     if(q.kind==='woldae')this.floor(box(x,z,5.26,d),.698)
     if(q.kind==='spring')this.solid(box(q.points[0][0],q.points[0][1]-.35,2.26,1.88,0,q.name),0,1.13,true,false)
   }
   for(const q of wells){
     const {x,z,name,rim:r,y,square,width:w,h}=q
     if(square)this.solid(box(x,z,r*2,r*2,0,name),0,y)
     else for(let i=0;i<4;i++)this.solid(box(x,z,r*1.849,r*.7654,i*Math.PI/4,name),0,y)
     if(q.bucket)this.solid(box(x+.851,z+.248,.392,.392,0,name+' 두레박'),0,h+.455)
     const size=w*(square?.94:.88)
     this.floor(box(x,z,size,size,0,name+' 석대'),h,square?0:size/2)
   }
   for(const q of gardenStones)this.solid(box(q.x,q.z,q.w,q.d,0,q.name),q.y,q.y+q.h)
   for(const q of rails.concat(islandRails)){
      if(q.z>0){
        // The large posts on the Gwanghwamun platform stand on a
        // continuous stone footing. The central ramp is still open.
        const {foot,postHeight}=gateRailing
        this.solid(box(q.x,q.z,foot,q.w+foot,0,'광화문 월대 난간'),q.y,q.y+postHeight,true,true)
      }else this.solid(box(q.x,q.z,q.side?.197:q.w,q.side?q.w:.197,0,'월대 난간'),q.y,q.y+1.026)
   }
   for(const q of rankStones)this.solid(box(q.x,q.z,q.width,q.depth,0,'품계석'),0,q.sill+q.stone+.015,true,false)
   for(const {x,z} of cheonrok)this.solid(box(x,z,1.56,.812,0,'천록상'),0,.586,true,false)
   for(const [x,z,a] of guardians)this.solid(box(x,z,2.542,3.151,a,'해태상'),0,3.6)
   for(const {x,y,z} of burners)this.solid(box(x,z,1.236,1.236,0,'향로'),y,y+2.106)
   for(const {x,y,z} of waterPots)this.solid(box(x,z,1.042,1.042,0,'드므'),y,y+1.038,true,false)
   for(const s of streams)this.water(box(s.x,s.z,s.width,s.length+.28,s.angle,s.g.name))
   for(const q of waterShapes)this.water(box(q.x,q.z,q.w,q.d,0,q.g.name),q.r,q.r?undefined:q.g.points)
   this.floor(box(jetty.r-jetty.w/12,jetty.z,jetty.w/6,jetty.d-.234,0,'승선 첫 단'),.18)
   for(const q of isles)this.floor(box(q.x,q.z,q.w,q.d,0,'섬'),q.circle?.24:.18,q.circle?min(q.w,q.d)/2:0)
   for(const store of stores)for(const q of store.rows){
      this.floor(box(q.x,q.z,q.width,q.run+.003,q.a,store.name),q.y)
      for(const t of q.units){
         this.solid(box(t.x,t.z,t.w*.928,t.w*.928,0,'장독'),q.y,q.y+t.h+.051)
      }
   }
   this.planting=plant(this)
 }
 inside(x:number,z:number){
    // Exterior space has no public streets. Allow looking back at the south and side facades.
    if(z>=-3.32&&z<105&&abs(x)<94)return true
    if(z>-290&&z<-210&&(x<-221&&x>-283||x>191&&x<236))return true
    return inPoly(x,z,ring)
 }
 floorAt(x:number,z:number,cell=this.cell(x,z)){
   let y=0
   for(const s of cell.floors)if(s.h>y&&contains(s,x,z,0,s.r))y=max(y,height(s,x,z))
   return y
 }
 waterAt(x:number,z:number,cell=this.cell(x,z),r=.016){
   for(const t of cell.water)if(contains(t,x,z,r,t.r)){
     if(!t.outline||inPoly(x,z,t.outline))return true
     if(inPoly(x-r,z,t.outline)||inPoly(x+r,z,t.outline)||inPoly(x,z-r,t.outline)||inPoly(x,z+r,t.outline))return true
   }
   return false
 }
 // Returns a finite elevation only if a human can stand there. A bridge or island,
 // unlike a paving decal, can carry a walker across the pond.
 walkY(x:number,z:number,r=playerR){
    const cell=this.cell(x,z)
    for(const t of cell.solids){
      if(t.player&&contains(t,x,z,r,r))return NaN
    }
    if(!this.inside(x,z))return NaN
    let y=this.floorAt(x,z,cell)
    if(this.waterAt(x,z,cell,.101)){
      let dry=false
      for(const f of cell.floors)if(f.h>.172&&contains(f,x,z,0,f.r)){dry=true;break}
      if(!dry)return NaN
    }
    return y
 }
 blockedBy(x:number,z:number,r=playerR){
   const cell=this.cell(x,z)
   for(const t of cell.solids)if(t.player&&contains(t,x,z,r,r))return t.name
   if(!this.inside(x,z))return '궁장 경계'
   if(this.waterAt(x,z,cell,.101)&&!Number.isFinite(this.walkY(x,z,r)))return '물가'
   return ''
 }
 // Movement is substepped even during a long frame. Separate tangent motion
 // permits sliding alongside walls. Height change is limited in both directions.
 move(x:number,z:number,y:number,dx:number,dz:number):V3{
   const n=max(1,Math.ceil(Math.hypot(dx,dz)/.086))
   const attempt=(u:number,v:number)=>{
      const h=this.walkY(u,v)
      if(!(abs(h-y)<=.294))return false
      x=u;z=v;y=h;return true
   }
   const u=dx/n,v=dz/n
   for(let j=0;j<n;j++){
     if(attempt(x+u,z+v))continue
     if(abs(u)>.000001&&attempt(x+u,z))continue
     if(abs(v)>.000001&&attempt(x,z+v))continue
     // Facing an angled wall, project the failed step along its local tangent.
     const t=this.cell(x,z).solids.find(t=>t.player&&abs(t.cos*t.sin)>.001&&contains(t,x+u,z+v,playerR,playerR))
     if(t){
       const a=u*t.cos-v*t.sin,b=u*t.sin+v*t.cos
       if(abs(a)>.000001&&attempt(x+a*t.cos,z-a*t.sin))continue
       if(abs(b)>.000001&&attempt(x+b*t.sin,z+b*t.cos))continue
     }
     break
   }
   return [x,y,z]
 }
 // Do not let a low, hidden outbuilding across a wall win over a
 // visible hall. Aim first at its sign, then a point below the ridge.
 sight(x:number,y:number,z:number,heading:number){
   const from:V3=[x,y+1.61,z]
   // The two outdoor stores (醬庫) are named in the plan. Prefer them
   // only inside their yards and when the terraces are directly visible.
   for(const s of stores){
      const dx=s.x-x,dz=s.z-z
      if(abs(dx)>s.w*.5+9.64||abs(dz)>s.d*.5+9.64)continue
      const inside=abs(dx)<=s.w*.5&&abs(dz)<=s.d*.5
      if(inside||(dx*Math.sin(heading)-dz*Math.cos(heading)>.753*Math.hypot(dx,dz)
        &&this.eye(from,[s.x,1.827,s.z],0,'장독')>.99))return s.place
   }
   const place=nearest(x,z,heading,b=>{
     const [cx,cz]=b.center
     const sign=min(b.height*.73,max(1.25,b.platform+b.columnHeight*.8))
     if(this.eye(from,[cx,sign,cz],0,b.id)>.995)return true
     return b.height>4.1&&this.eye(from,[cx,b.height*.876,cz],0,b.id)>.995
   })
   const east=place.survey?.eastName
   if(east){
      const [u,v]=local(place,x,z)
      if(u>place.width*.5&&abs(v)<=place.depth*.5+.55*(u-place.width*.5)){
        return {id:east[0],name:east[0],hanja:east[1],area:place.area}
      }
   }
   // A named numaru is part of the post grid of its parent hall. Keep
   // its position on that grid without adding the same floor space twice.
   const alcove=place.survey?.alcove
   if(alcove){
     const [u,v]=local(place,x,z),posts=span(place.grid[0]),i=alcove.bay
     if(u<posts[i+1]+.25&&u>posts[i]-2.65&&abs(v)<place.depth*.5+5.45){
        return {id:alcove.name,name:alcove.name,hanja:alcove.hanja,area:place.area}
     }
   }
   return place
 }
 // Swept near-plane sphere against the local timber-and-masonry volumes. The
 // returned fraction always lies on the player side of the first occluder.
 eye(from:V3,to:V3,margin=this.eyeRadius,target?:string){
   const [x,y,z]=from,u=to[0]-x,v=to[1]-y,w=to[2]-z
   let best=1
   const seen=new Set<Solid>()
   // Each broad-phase box extends at least 1.09 m beyond its solid.
   // The same ray also serves labels across a 100 m pond.
   const n=max(1,Math.ceil(max(abs(u),abs(w))/1.84))
   let prev:Cell|undefined
   for(let i=0;i<=n;i++){
    const cell=this.cell(x+u*i/n,z+w*i/n)
    if(cell===prev)continue
    prev=cell
    for(const t of cell.solids){
     if(!t.camera||seen.has(t))continue
     seen.add(t)
     if(target&&(t.name===target||t.name.startsWith(target+' ')))continue
     const dx=x-t.x,dz=z-t.z,c=t.cos,s=t.sin
     const U=c*dx-s*dz,V=s*dx+c*dz
     // Very close to a post or the edge of a high podium the shoulder
     // can be inside the safety padding, yet still outside the stone.
     // Shrink only that padding, otherwise the ray misses the entry face.
     const spare=max(abs(U)-t.a,abs(V)-t.b,t.bottom-y,y-t.top)
     const pad=min(margin,max(0,spare-.00001))
     const [a,b]=solidHit(U,c*u-s*w,-t.a-pad,t.a+pad)
     if(a>=best||b<0)continue
     const [h,j]=solidHit(y,v,t.bottom-pad,t.top+pad)
     if(h>=best||j<0)continue
     const [k,l]=solidHit(V,s*u+c*w,-t.b-pad,t.b+pad)
     const first=max(a,h,k)
     if(first<=min(b,j,l)&&first>=-.0001)best=max(0,min(best,first-.003))
    }
   }
   return best
 }
}
