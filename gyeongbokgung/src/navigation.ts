import {land,buildingBase,sloping,wallRuns,flights} from './land'
import {buk,edition} from './edition'
import {byId,at,bounds,buildings,clamp,findGround,grounds,holes,inPoly,known,local,mix,nearest,rad,ring,span,type Building,type V2,type V3} from './plan'
import {ceremonial,hexParlor,deckThickness,railingSpans,undercroft,gateYards,seasonalStacks,loftShaft,loftFloor,loftEntries,courtLoft,gateCheek,porchDepth,sillWidth,gateSteps,gateRailing,columnD,roofSpan,hallSteps,cheekEdge,cheonrok,cheonrokSeat,terraceRails,approach,chamberFloor,doorPlane,shutGate,vaultBoard,vaultInset,libraryStair,librarySlab,libraryCurbs,towerStair,windStand,gardenStones,gardenSteps,terraceBase,arches,islandRails,jetty,pondStones,northBeds,banquetRect,raisedSpan,banquetStairs,bridge,burners,waterPots,facade,guardians,interiorStairs,isles,passage,pillarsById,platforms,rails,rankStones,processions,stepsById,streams,waterShapes,wells,type Ramp} from './sections'
import {stores} from './jars'
import {lines,plots,siteObjects,levees} from './earthworks'
import {plant,type Planting} from './garden'
import {overhang} from './render/roofs'
import {tabletLayout,tabletHeight} from './render/tablet'
import {plaque} from './render/paint'

type Box={x:number;z:number;a:number;b:number;cos:number;sin:number;name:string}
type Solid=Box & {bottom:number;top:number;above?:number;below?:number;player:boolean;camera:boolean}
type Base=Box & {h:number;r:number;soffit?:number;deck?:boolean;outline?:V2[];f?:(u:number,v:number)=>number}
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
// A layer boundary is defined by the underside of the ceiling.
const onLevel=(t:Solid,level:number)=>t.player&&(t.above===undefined||level+1.879>=t.above)
    &&(t.below===undefined||level+1.879<t.below)
const solidHit=(d:number,a:number,lo:number,hi:number)=>{
 if(abs(a)<1e-9)return d>=lo&&d<=hi?[-Infinity,Infinity]:[Infinity,-Infinity]
 const t=(lo-d)/a,k=(hi-d)/a
 return a>0?[t,k]:[k,t]
}
// Build narrow horizontal bands of potential crossings. A palace
// boundary may have hundreds of bends and subcourts. Retain the
// exact even–odd test at vertices and on the edges of the walled lots.
function district(points:V2[]){
   const {l,r,t,b}=bounds(points)
   const bands=new Map<number,[number,number,number,number][]>()
   for(let i=0,j=points.length-1;i<points.length;j=i++){
      const [x,z]=points[i],[u,v]=points[j]
      if(z===v)continue
      for(let k=Math.floor(min(z,v)/pitch);k<=Math.floor(max(z,v)/pitch);k++){
        const row=bands.get(k)??[]
        row.push([x,z,u,v])
        bands.set(k,row)
      }
   }
   return (x:number,z:number)=>{
      if(x<l||x>r||z<t||z>b)return false
      const row=bands.get(Math.floor(z/pitch))
      let inside=false
      if(row)for(const e of row)if((e[1]>z)!==(e[3]>z)&&x<(e[2]-e[0])*(z-e[1])/(e[3]-e[1])+e[0])inside=!inside
      return inside
   }
}
const courtyard=district(ring),enclaves=holes.map(district),aprons=(edition.exterior??[]).map(district)
const gwang=byId.get('광화문')
export class Estate {
 // On steep ceremonial flights, a single movement can otherwise
 // combine the last sloping part of the slab with a full riser.
 private steep:Box[]=[]
 shortStride(x:number,z:number,u:number,v:number){
    for(const q of this.steep){
       const r=q.a+q.b+.1
       if(q.x+r>=min(x,u)&&q.x-r<=max(x,u)&&q.z+r>=min(z,v)&&q.z-r<=max(z,v))return true
    }
    return false
 }
 private datum=0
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
 solid(b:Box,bottom:number,top:number,player=true,camera=true,above?:number,below?:number){
   this.add({...b,above,below,bottom:bottom+this.datum,top:top+this.datum,player,camera},'solids')
 }
 obstacle(x:number,z:number,d:number,h:number,name:string){
   this.solid(box(x,z,d,d,0,name),0,h,true,h>1.57)
 }
 private floor(b:Box,h:number,r=0,f?:Base['f'],deck=false){
   const base=this.datum
   this.add({...b,h:h+base,r,deck,f:f&&base?((u:number,v:number)=>base+f(u,v)):f},'floors')
   if(h>.178&&!f)this.solid(b,-1,h,false,true)
 }
 private water(b:Box,r=0,outline?:V2[]){
   this.add({...b,r,h:0,outline},'water')
 }
 private slope(s:Ramp){
   const {x,z,angle,length:l,top:y,bottom:h,n,w}=s
   const B=box(x+Math.sin(angle)*l/2,z+Math.cos(angle)*l/2,w,l+.009,angle,'계단')
   if(s.kind==='drive'||s.kind==='incline'){
       this.floor(B,y,0,(_,v)=>mix(h,y,clamp(.5-v/l)))
       if(s.kind==='incline'){
          for(let j=0;j<8;j++){
             const v=l*(j+.5)/8
             this.solid(box(x+Math.sin(angle)*v,z+Math.cos(angle)*v,w,l/8,angle,'경사로'),h-.01,mix(y,h,j/8)+.01,false)
          }
          return
       }
       for(let j=0;j<8;j++){
          const level=mix(y,h,j/8)
          this.solid(box(x,z+l*(j+.5)/8,w,l/8,angle,'어도 경사로'),h-.01,level+.01,false)
       }
       for(const side of [-1,1])this.solid(box(x+side*(w*.5-.233),z+l*.5,.542,l+.21,0,'어도 소맷돌'),0,y+.64)
       return
   }
   const layout=s.stone&&ceremonial(s)
   if(s.stone?.section&&layout&&layout.h>=.236)this.steep.push(B)
   const gate=s.kind==='carved'?hallSteps(s):s.kind==='tablet'||s.kind==='gateWing'?gateSteps(s):null
   const sides=s.kind==='terrace'||s.kind==='council'
   const edge=(i:number)=>layout?layout.edge(i):gate?gate.edge(i):sides?cheekEdge(s,i):l*i/n
   if(y>.325){
     for(let i=0;i<n;i++){
       const a=edge(i),b=edge(i+1),t=(a+b)*.5
       this.solid(box(x+Math.sin(angle)*t,z+Math.cos(angle)*t,w,b-a+.042,angle,'섬돌'),h,y-(s.stone?.section?layout!.h*i:(y-h)*i/n)+.05,false)
     }
   }
   if(layout){
      this.floor(B,y,0,(u,v)=>layout.height(u,v+l*.5))
      for(const q of layout.posts){
         const v=q.from+q.l/2
         this.solid(box(x+Math.sin(angle)*v+Math.cos(angle)*q.x,z+Math.cos(angle)*v-Math.sin(angle)*q.x,
           q.w,q.l,angle,'월대 소맷돌'),h,y+.108)
      }
      return
   }
   if(s.kind==='sill')for(const sign of [-1,1]){
      const width=sillWidth(s),u=sign*(w-width)*.5,v=l*(n-1)/(2*n)
      this.solid(box(x+Math.sin(angle)*v+Math.cos(angle)*u,z+Math.cos(angle)*v-Math.sin(angle)*u,
         width,2*v,angle,'보계 소맷돌'),h,y+.04)
   }
   if(s.kind==='carved'||s.kind==='terrace'||s.kind==='council')for(const q of terraceRails(s)){
     this.solid(box(x+Math.sin(angle)*q.z+Math.cos(angle)*q.x,z+Math.cos(angle)*q.z-Math.sin(angle)*q.x,
       q.w,q.l,angle,'월대 소맷돌'),h,y+.79)
   }
   if(gate){
      const {start,end,crest,half,edge}=gate
      const carved=s.kind!=='gateWing'
      this.floor(B,carved?crest:y,0,(u,v)=>{
         const d=v+l*.5
         if(carved&&abs(u)<half&&d>=start&&d<=end)
            return mix(crest,crest-3*gate.h,(d-start)/(end-start))
         for(let j=0;j<n;j++)if(d<=edge(j+1))return y-j*gate.h
         return h
      })
      if(s.kind==='tablet')for(const side of [-1,1]){
        const u=side*gateCheek,t=end-.477
        this.solid(box(x+Math.sin(angle)*t+Math.cos(angle)*u,z+Math.cos(angle)*t-Math.sin(angle)*u,.388,1.142,angle,'궁문 소맷돌'),gate.foot,y+.18)
      }
      return
   }
   this.floor(B,y,0,(u,v)=>{
     if(sides){
        for(let i=0;i<n;i++)if(v+l/2<=edge(i+1))return y-i*(y-h)/n
        return h
     }
     if(s===libraryStair){
        const {width,start,end,crest,h}=librarySlab,d=v+l*.5
        if(abs(u)<=width/2&&d>=start&&d<=end)return mix(crest,crest-2*h,(d-start)/(end-start))
     }
     const t=clamp(.5-v/l)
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
     const jamb=b.id==='연휘문'?.067:.19
     pier(x-w/2+jamb)
     start=x+w/2-jamb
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
   if(b.id==='연휘문'){
      this.floor(box(...b.center,1.929,1.106,a),.32)
      this.floor(box(...b.center,1.951,1.618,a),.156)
      this.solid(box(...b.center,2.33,2.054,a,b.id+' 기와'),3.082,4.16,false)
      return
   }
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
      if(q.shoulder){
         const {x,z,w,d,top}=q.shoulder
         this.solid(box(...at(b,x,z),w,d,a,b.id+' 여장 끝 석수대'),0,top+1.01)
      }
   }
 }
 private building(b:Building){
   const [x,z]=b.center,w=b.width,d=b.depth,a=b.orientation*rad
   const B=box(x,z,w,d,a,b.id)
   if(b.form==='hex'&&b.open){
     const {radius,shore,foot,faces}=hexParlor(b)
     // Half the foundation rests on the shore. The shallow bands
     // end at the retaining wall. Only the floor spans the water.
     const m=18,d=shore*Math.sqrt(.75)/m
     for(let i=0;i<m;i++){
        const v=d*(i+.5)
        this.floor(box(...at(b,0,v),shore*(2-v/(m*d)),d+.001,a,b.id+' 방전'),foot)
     }
     for(let i=0;i<faces.length;i++){
        const {angle,columns,rails}=faces[i],t=a+angle
        const place=(u:number,v:number):V2=>[x+Math.cos(t)*u+Math.sin(t)*v,z-Math.sin(t)*u+Math.cos(t)*v]
        if(i<3){
           this.floor(box(x,z,radius,radius*Math.sqrt(3),t,b.id+' 마루'),b.platform)
           this.solid(box(x,z,4.56,4.56*Math.sqrt(3),t,b.id+' 처마'),2.32,b.height,false)
        }
        for(const [u,v,w] of columns)this.obstacle(...place(u,v),w+.054,3.15,b.id+' 기둥')
        for(const [u,v,w] of rails)this.solid(box(...place(u,v),w,.094,t,b.id+' 난간'),b.platform,b.platform+.571)
     }
     return
   }
   const portico=b.survey?.portico
   if(portico){
      const {platform:h,height:top}=b,{arcade}=portico
      const soffit=arcade?this.datum+arcade.soffit:undefined
      if(arcade)for(const [l,t,r,v] of arcade.enclosed)
         this.solid(box(...at(b,(l+r)*.5,(t+v)*.5),r-l,v-t,a,b.id+' 지층 벽'),-.24,h,true,true,undefined,soffit)
      if(arcade)for(const [u,v,w,d,hi] of arcade.blocks)
         this.solid(box(...at(b,u,v),w,d,a,b.id+' 돌계단 벽'),-.24,hi)
      if(portico.plinths)for(const [l,t,r,v,hi] of portico.plinths)
         this.floor(box(...at(b,(l+r)*.5,(t+v)*.5),r-l,v-t,a,b.id+' 지대석'),hi)
      for(const [l,t,r,v] of portico.slabs){
         const c=at(b,(l+r)*.5,(t+v)*.5)
         const slab=box(...c,r-l,v-t,a,b.id+' 회랑')
         if(!arcade)this.floor(slab,h)
         else{
            this.add({...slab,h:this.datum+h,r:0,soffit},'floors')
            this.solid(slab,arcade.soffit,h,false)
         }
         this.solid(box(...c,r-l+.996,v-t+.996,a,b.id+' 회랑 상부'),portico.head,top,false)
      }
      for(const [l,t,r,v] of portico.rooms)
         this.solid(box(...at(b,(l+r)*.5,(t+v)*.5),r-l+.138,v-t+.138,a,b.id),0,top)
      for(const [u,v,w,d] of portico.posts){
         if(arcade)this.solid(box(...at(b,u,v),arcade.pier,arcade.pier,a,b.id+' 지층 각주'),0,h,true,true,undefined,soffit)
         this.solid(box(...at(b,u,v),w+.113,d+.113,a,b.id+' 기둥'),h,top,true,true,soffit)
      }
      for(const [u,v,x,z] of portico.rails){
         const dir=Math.atan2(v-z,x-u)
         this.solid(box(...at(b,(u+x)*.5,(v+z)*.5),Math.hypot(x-u,z-v),.176,a+dir,b.id+' 난간'),h-.187,h+1.061,true,true,soffit)
      }
      for(const q of stepsById.get(b.id)!)this.slope(q)
      return
   }
   if(b.structure==='bridge'){
      const k=bridge(b),w=k.width,d=k.length
      this.floor(box(x,z,w,d+.053,k.angle,b.id),b.height,0,(_,v)=>k.surface(v),!buk)
      // Sample the rising profile of the deck separately from the rails.
      const n=max(3,Math.ceil(d/1.143))
      for(let i=0;i<n;i++){
         const v=d*((i+.5)/n-.5)
         const top=k.surface(Math.sign(v)*max(0,abs(v)-d/(n*2)))+(raisedSpan(b)?k.lift+.01:.017)
         this.solid(box(x+Math.sin(k.angle)*v,z+Math.cos(k.angle)*v,w,d/n,k.angle,b.id+' 교면'),-1,top,false)
      }
      if(raisedSpan(b))this.floor(box(x,z,raisedSpan(b),d,k.angle,b.id),b.height+k.lift,0,(_,v)=>k.surface(v)+k.lift)
      if(buk&&k.wood)this.floor(box(x,z-d*.5-.461,w+.373,.533,k.angle,b.id),.126)
      const edge=b.survey?.deck?.rail??(b.form==='ansang'?.409:b.name==='영제교'?.639:b.form==='slab'&&w<3?.046:k.wood?.147:b.area==='경회루'?.387:k.rails?.286:.182)
      for(const s of [-1,1])this.solid(box(x+Math.cos(k.angle)*(w-edge)*s/2,z-Math.sin(k.angle)*(w-edge)*s/2,edge,d-.074,k.angle,b.id+' 난간'),0,b.height+(b.survey?.deck?1.301:b.form==='ansang'?1.146:1.06),true,true)
      if(b.survey?.deck?.rail)for(const s of [-1,1])for(const t of [-1,1]){
         this.solid(box(...at(b,s*(w-edge)*.5,t*(d-.415)*.5),.508,.508,k.angle,b.id+' 법수'),0,b.height+1.611,true,true)
      }
      if(b.area==='경회루')for(const s of [-1,1])for(const u of [-1,1]){
         this.solid(box(x+u*(d*.5-.192),z+s*(w*.5-.19),.408,.406,0,b.id+' 법수'),b.height,b.height+1.52,false)
      }
      return
   }
   if(b.structure==='foundation'){
      this.floor(B,b.platform)
      for(const q of stepsById.get(b.id)!)this.slope(q)
      if(!b.form)for(const u of span(b.grid[0]))for(const v of span(b.grid[1]))
         this.floor(box(...at(b,u,v),.459,.459,a,b.id+' 초석'),b.height)
      return
   }
   if(b.form==='stepped'&&b.structure==='sundial'){
      this.solid(B,0,b.height)
      return
   }
   if(b.form==='curtain'){
      this.floor(B,b.platform)
      for(const u of span(b.grid[0]))this.solid(box(...at(b,u),.592,d+.193,a,b.id+' 휘장'),0,b.height)
      this.solid(B,b.columnHeight,b.height,false)
      return
   }
   if(b.form==='hongsal'){
      this.floor(B,b.platform)
      for(const dir of [-1,1])this.solid(box(...at(b,dir*w/2),.341,d,a,b.id),0,b.height)
      this.solid(B,b.height-1,b.height,false)
      return
   }
   if(b.form==='sundial'){
      this.floor(B,b.platform)
      this.slope(stepsById.get(b.id)![0])
      this.solid(box(x,z,.395,.395,0,b.id),b.platform,b.height)
      return
   }
   if(b.form==='wicket'){
      const {xs,col,ceiling}=passage(b)
      const [aRoof,dRoof]=b.survey!.roofSize!
      const threshold=b.id==='불로문'
      this.floor(box(x,z,w+.27,threshold?d+.309:d-.153,a),b.platform)
      if(b.platform>.26)this.floor(box(x,z,w+.293,d+.284,a),.214)
      for(const u of xs){
         this.solid(box(...at(b,u),col+.122,threshold?.806:d,a,b.id+' 문기둥'),0,ceiling)
      }
      this.solid(B,ceiling,b.height,false)
      if(b.area==='경회루'){
         // The paired bracket arms reach well past the posts. Use the
         // depth of the arms on both sides for the camera only.
         for(const u of xs)this.solid(box(...at(b,u),col+.191,d+.785,a,b.id+' 익공'),ceiling-.217,b.height-.68,false)
      }
      this.solid(box(x,z,aRoof,dRoof,a,b.id+' 처마'),b.height-1.014,b.height+.05,false)
      return
   }
   if(b.form==='revetment'){this.floor(B,b.height);return}
   if(b.structure==='wall'||b.structure==='chimney'){
      this.solid(B,0,b.height+terraceBase(b))
      if(b.structure==='chimney')this.solid(box(x,z,w+.423,d+.556,a,b.id+' 기와'),b.height+terraceBase(b)-.921,b.height+terraceBase(b)+.046,false)
      if(b.structure==='wall'&&b.form!=='spring'){
         const level=b.height-(b.form==='fortress'||b.form==='sluice'?.55:.21)
         this.solid(box(x,z,w+.18,d+.384,a,b.id+' 담장 기와'),level-.155,level+clamp(d*.214,.145,.53)+.057,false)
         if(b.form==='amisanE'&&!b.orientation)this.solid(box(x-w*.21,z,w*.58+.18,d+.384,a,b.id+' 꺾임'),level,b.height+.406,false)
      }
      return
   }
   if(b.form==='arch'||b.form==='postern'||b.form==='moon')return this.arch(b,B)
   for(const {x,z,h} of seasonalStacks(b)){
      this.solid(box(...at(b,x,z+.539),1.102,2.118,a,b.id+' 굴뚝 받침'),0,.624)
      this.solid(box(...at(b,x,z),.921,.921,a,b.id+' 굴뚝'),.618,h)
      this.solid(box(...at(b,x,z),1.304,1.304,a,b.id+' 굴뚝 기와'),h-.948,h-.322,false)
   }
   const {bw,bd,eave,r,hi,col,lift}=facade(b)
   const e=overhang(b),H=b.height+lift+(b.survey?.spire??0)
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
      const {landing,d,ramp,side}=towerStair(b)
      const {w,length,angle,n,x:cx,z:cz}=ramp
      this.floor(box(...landing,w,d,angle,b.id+' 계단참'),b.platform)
      this.slope(ramp)
      const cs=Math.cos(angle),sn=Math.sin(angle)
      for(let j=0;j<n;j++){
         const u=length*(j+.5)/n
         this.solid(box(cx+sn*u,cz+cs*u,w,length/n,angle,b.id+' 돌계단'),0,b.platform*(1-j/n),false)
      }
      for(const s of [-1,1]){
        const outside=s===side,u=(.5*w-(outside?.154:.071))*s,v=(length-d)*.5
        this.solid(box(cx+cs*u+sn*v,cz-sn*u+cs*v,outside?.346:.298,length+d,angle,b.id+' 계단 난간'),0,b.platform+.678,true,false)
        if(outside){
           const z=length-.267
           this.solid(box(cx+cs*u+sn*z,cz-sn*u+cs*z,s<0?.528:.675,s<0?.585:.82,angle,b.id+' 서수'),0,s<0?1.563:1.8)
        }
      }
      this.solid(B,0,H)
      // The vine bands and the six projecting stone courses below
      // the parapet stand proud of the base on all four faces.
      this.solid(box(x,z,b.width+.35,b.depth+.35,a,b.id+' 돌림띠'),b.platform-1.51,b.platform+.04,false)
      return
   }
   if(b.survey?.canopy){
     // Two roofs along the same six-bay passage. The high end also
     // accommodates the stairs so a camera can follow the ascent.
     const [joint,,lift]=b.survey.canopy
     for(const [l,t,dh] of [[-w*.5,joint,0],[joint,w*.5,lift]]){
        const centre=at(b,(l+t)*.5)
        this.solid(box(...centre,t-l+.47,d+ad*2,a,b.id+' 처마'),max(2.218,eaveBase)+dh,H+dh+.174,false)
        this.solid(box(...centre,t-l+.02,d,a,b.id+' 대들보'),hi-.168+dh,H+dh,false)
     }
     for(const [x,z] of pillarsById.get(b.id)!)
        this.obstacle(x,z,max(.26,col),hi+(local(b,x,z)[0]>=joint-.02?lift:0),b.id+' 기둥')
     this.floor(box(x,z,bw,bd,a,b.id+' 복도 바닥'),r)
     return
   }
   if(b.survey?.roofAcross){
     const span=roofSpan(b)
     this.solid(box(...span.center,w+aw*2,span.d+ad*2,a,b.id+' 처마'),max(r+2.016,eaveBase),H+.511,false)
   }else if(!b.survey?.sharedRoof||b.form==='wing'||b.form==='firewall')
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
   if(undercroft(b)){
      const floor=r-deckThickness(b)
      this.floor(box(x,z,bw,bd,a,b.id+' 누하'),0)
      for(const u of span(b.grid[0]))for(const v of span(b.grid[1])){
         this.obstacle(...at(b,u,v),Math.max(.393,col*1.391),floor,b.id+' 누하주')
      }
      this.solid(box(x,z,bw,bd,a,b.id+' 누마루'),floor,H,false)
      return
   }
   if(b.survey?.railing)for(let i=0;i<4;i++)for(const {u,z:v,span} of railingSpans(b,i)){
      const dir=a+i*Math.PI/2,cs=Math.cos(dir),sn=Math.sin(dir)
      this.solid(box(x+cs*u+sn*v,z+cs*v-sn*u,span+.064,.116,dir,b.id+' 평난간'),r-.032,r+.642)
   }
   if(courtLoft(b)){
      const q=loftEntries.find(t=>t.id===b.id)!
      const floor=loftFloor(b)-.265
      this.floor(box(x,z,bw,bd,a,b.id+' 누하'),r)
      for(const u of span(b.grid[0]))for(const v of span(b.grid[1])){
         if(loftShaft(b,u,v))this.obstacle(...at(b,u,v),.559,floor,b.id+' 석주')
      }
      this.solid(box(x,z,w+.431,d+.431,a,b.id+' 누마루'),floor,H,false)
      this.solid(box(q.x+q.dir*.219,q.z,2.074,.319,q.angle,b.id+' 현판'),2.458,3.593,false)
      if(b.id==='융문루')this.solid(box(q.x+q.dir*.567,q.z,1.081,1.07,q.angle,'융문루 사다리'),.273,2.339)
      return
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
      for(const [u] of b.survey?.boards??[])this.solid(box(...at(b,u,d*.5+outset-.034),width,.236,a,b.id+' 부속 현판'),y-height/2,y+height/2,false)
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
      this.floor(box(x,z,1.274,6.736,a,b.id+' 문지방'),b.survey.lowerFloor!)
      for(const q of stepsById.get(b.id)!)this.slope(q)
      return
   }
   if(b.form!=='hex'){
     if(b.survey?.court){
       const {beds,blocks,across}=b.survey.court
       for(const [u,v,w,d,h,_,drop] of beds){
          const rect=box(...at(b,u,v),w,d,a,b.id+' 월대')
          this.floor(rect,drop?max(h,h-drop):h,0,drop?(x,z)=>h-drop*((across?x/w:z/d)+.5):undefined)
          if(drop)for(let k=0;k<8;k++){
             const t=(k+.5)/8-.5
             const p=across?box(...at(b,u+w*t,v),w/8,d,a,b.id+' 월랑 기단')
                           :box(...at(b,u,v+d*t),w,d/8,a,b.id+' 월대')
             this.solid(p,across?-1.4:-.3,h-drop*(drop<0?k+1:k)/8,false)
          }
       }
       for(const [u,v,w,d,height] of blocks??[])this.solid(box(...at(b,u,v),w,d,a,b.id+(height?' 소맷돌':' 난간')),0,height??hi)
     }else if(b.id==='강녕전'||b.id==='자경전'||b.form==='rearHall'||b.form==='twinHall'){
       const {width,low}=chamberFloor(b)
       this.floor(box(x,z,bw,bd,a,b.id+' 장주초'),low)
       this.floor(box(x,z,width,bd,a,b.id+' 기단'),r)
     }else this.floor(box(x,z,bw,bd,a,b.id+' 기단'),r)
     for(const side of [0,2]){
        const depth=porchDepth(b,side)
        if(!depth)continue
        const t=(side?-1:1)*(d/2+depth-.043)
        const gap=b.form==='annex'&&side===2?0:.585
        for(const sign of [-1,1]){
           const pos=at(b,sign*(w/2+gap)/2,t)
           this.solid(box(...pos,w/2-gap+.048,.16,a,b.id+' 툇마루 난간'),r-.026,r+(b.form==='annex'?.462:.757))
        }
        this.solid(box(...at(b,0,t*.5),w,Math.abs(t)+.16,a,b.id+' 툇마루'),r-.241,r+(b.form==='annex'?.075:.361),false)
     }
     if(b.id==='교태전')for(const s of [-1,1]){
        this.solid(box(...at(b,s*(w*.5-1.535),d*.5+1.791),1.43,.484,a,b.id+' 아궁이'),0,r+.444)
     }
     for(const q of stepsById.get(b.id)!)this.slope(q)
   }
   if(b.structure==='gate'&&b.survey?.outside){
      // A gate in a gallery keeps the longitudinal aisle(s) open.
      // Only a two-bay section has a middle row of posts.
      const {col,xs,ceiling}=passage(b)
      for(const x of xs)for(const z of span(b.grid[1]))
        this.obstacle(...at(b,x,z),col,ceiling,b.id+' 문기둥')
      if(!b.open)for(const s of [-1,1])
        this.solid(box(...at(b,(w*.5-.389)*s,b.survey.outside*(d*.5-.621)),.198,1.375,a,b.id+' 문짝'),-.3,ceiling)
      this.solid(B,ceiling-.272,H,false)
      return
   }
   if(b.structure==='gate'){
      const {col,xs,ceiling}=passage(b)
      for(const u of xs){
         this.solid(box(...at(b,u),col,d+.218,a,b.id+' 문설주'),0,ceiling)
         if(col>.39)this.solid(box(...at(b,u),col,d+col,a,b.id+' 문기둥'),0,ceiling,false)
      }
      if(b.survey?.passages){
         const [first,n]=b.survey.passages
         for(let j=0;j<xs.length-1;j++)if(j<first||j>=first+n){
            this.solid(box(...at(b,(xs[j]+xs[j+1])/2),xs[j+1]-xs[j],d,a,b.id+' 협칸 벽'),0,ceiling)
         }
      }
      if(b.form==='stacked'||b.form==='portal')for(let i=1;i<xs.length;i++){
         const low=hi-(i===xs.length/2?.617:1.081)-.027
         this.solid(box(...at(b,(xs[i]+xs[i-1])*.5),xs[i]-xs[i-1],.784,a,b.id+' 인방'),low,hi,false)
      }
      this.solid(B,ceiling,H,false)
      return
   }
   if(b.form==='cloister'){
     // One inward side is open. The two ends meet doors or rooms.
     // On the south rows the closed side faces +Z in the local frame.
     const side=b.survey?.outside??(b.orientation===0?1:-1),top=r+b.columnHeight+lift-.21
     for(const [u,v] of pillarsById.get(b.id)!)this.obstacle(u,v,columnD(b)*1.219,top,b.id+' 기둥')
     this.solid(box(...at(b,0,side*(d*.5-.052)),w,.254,a,b.id+' 바깥벽'),b.survey?.outside?-2.48:0,top)
     for(const s of [-1,1])if(!b.survey?.openEnds?.[s<0?0:1])
       this.solid(box(...at(b,s*(w*.5-.052)),.243,d,a,b.id+' 끝벽'),0,top)
     this.solid(B,top,H,false)
     return
   }
   if(b.open||b.form==='banquet'){
     const banquet=b.form==='banquet'
     if(banquet)this.floor(box(x,z,banquetRect.w,banquetRect.d,a,'경회루 내진'),r+banquetRect.lift)
     const y=banquet?r+b.survey!.stoneShaft!-.043:r+b.columnHeight-.144
     for(const [u,v] of pillarsById.get(b.id)!)this.obstacle(u,v,banquet?.909:buk?.319:max(.26,col),y,b.id+' 기둥')
     this.solid(B,y,H,false)
     if(banquet)this.solid(box(x,z,w+1.55,d+1.55,a,'경회루 궁판과 계자'),y,b.survey!.upperBase!+.795,false)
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
   for(const b of buildings){
      if(!buk&&b.structure==='wall'){
         const d=b.depth,a=b.orientation*rad
         for(const {center,width,base,foot} of wallRuns(b)){
            this.datum=base
            this.solid(box(...center,width,d,a,b.id),foot,b.height)
            if(b.form!=='hedge'&&b.form!=='screen')this.solid(box(...center,width+.18,d+.384,a,b.id+' 담장 기와'),b.height-.36,b.height+.122,false)
         }
      }else{
         this.datum=buildingBase(b)
         this.building(b)
      }
   }
   this.datum=0
   for(const q of flights){
      this.slope(q)
      for(const [l,t,r,b,,top] of q.terraces??[]){
         const c=Math.cos(q.angle),s=Math.sin(q.angle),u=(l+r)/2,v=(t+b)/2
         this.floor(box(q.x+u*c+v*s,q.z-u*s+v*c,r-l,b-t,q.angle,q.name+' 계단참'),top)
      }
   }
   for(const q of platforms){
     const B=box(q.x,q.z,q.w,q.d,0,q.kind)
     if(q.kind==='garden'){
        for(const {x,w,end,start,h} of gardenSteps(q.t,q.b,q.l,q.r)){
           this.floor(box(x,(start+end)*.5,w,end-start,0,q.name),h)
           // Grass blades reach .39 m above each bed. Do not back
           // the camera into the next terrace's planting.
           this.solid(box(x,(start+end)*.5,w+.29,end-start+.37,0,q.name+' 화단'),h,h+.397,false)
        }
     }else this.floor(B,q.y)
     for(const r of q.ramps)this.slope(r)
     if(q.kind==='libraryCourt'){
        const s=libraryStair
        for(const u of libraryCurbs){
           const out=abs(u)>2
           for(let i=0;i<8;i++){
              const l=s.length/10
              this.solid(box(s.x+u,s.z+(i+.5)*l,out?.575:.365,l+.052,0,'집옥재 계단 소맷돌'),0,q.y-i*librarySlab.h+(out?.317:.134))
           }
           this.solid(box(s.x+u,s.z+(out?2.494:2.416),out?.706:.517,out?.61:.729,0,'집옥재 석수'),0,1.16)
        }
     }
   }
   for(const g of gateYards){
      const {x,north,length:l,height:h,span,shoulder}=g
      this.floor(box(x,north+l/2,span*2,l),h+.104,0,(u,v)=>g.level(u,v+l/2))
      for(let j=1;j<=8;j++){
         const w=span-(span-shoulder)*(j-1)/8
         this.solid(box(x,north+l*(j-.5)/8,w*2,l/8,0,g.id+' 안마당'),0,h*j/8+.104,false)
      }
   }
   for(const q of grounds){
     const {x,z,w,d}=bounds(q.points)
     if(buk&&(q.kind==='court'||q.kind==='paving'))this.floor(box(x,z,w,d),.015)
     if(q.kind==='avenue'){
       this.floor(box(x,z,w,d),.052)
       if(d>w)this.floor(box(x,z,w*(q.midRatio??.32),d),.104)
     }
     if(q.kind==='woldae')this.floor(box(x,z,5.26,d),.698)
     if(buk&&q.kind==='spring'){
        const [u,v]=q.points[0]
        this.solid(box(u+.421,v-.946,5.391,3.432,0,q.name),0,.699)
        for(let i=0;i<4;i++){
           const step=box(u+3.236+i*.319,v-.946,.326,3.281,0,q.name)
           this.floor(step,.693-i*.171)
           this.solid(step,0,.693-i*.171,false)
        }
        this.solid(box(u+.197,v-2.757,3.067,.324,0,q.name),0,.682)
        this.solid(box(u+1.584,v+1.413,1.09,.293,0,q.name),0,.528)
        this.solid(box(u+1.434,v+1.9,.772,.685,0,q.name),0,.241)
        this.solid(box(u-1.592,v+1.89,1.077,1.204,0,q.name),0,.522)
        this.solid(box(u,v-.946,1.298,1.179,0,q.name),.682,1.122)
        this.solid(box(u,v+1.021,4.274,.512,0,q.name),0,.517)
        this.solid(box(u,v+1.9,2.099,1.25,0,q.name),0,.356)
     }
   }
   for(const q of wells){
     const {x,z,name,rim:r,y,square,width:w,h}=q
     this.datum=q.level??land(x,z)
     if(square)this.solid(box(x,z,r*2,r*2,0,name),0,y)
     else for(let i=0;i<4;i++)this.solid(box(x,z,r*1.849,r*.7654,i*Math.PI/4,name),0,y)
     if(q.bucket)this.solid(box(x+.851,z+.248,.392,.392,0,name+' 두레박'),0,h+.455)
     const size=w*(square?.94:.88)
     this.floor(box(x,z,size,size,0,name+' 석대'),h,square?0:size/2)
   }
   this.datum=0
   for(const {x,z,w,d,angle,y,cap,kind,name} of lines){
      if(kind!=='drain')this.solid(box(x,z,w,d,angle,name),y-.139,cap,true,cap-y>.628)
   }
   for(const {x,z,w,d,angle,h,name} of plots){
      const y=land(x,z)
      this.solid(box(x,z,w,d,angle,name),y-.18,y+h+.165)
   }
   for(const {x,z,w,d,h,angle,name,y,kind,points} of siteObjects){
      if(kind==='outcrop'){
         // Staggered rock footprints follow the polygon. A single huge
         // bounding box would block the spring and its approaches.
         const m=Math.ceil(w/.827),n=Math.ceil(d/.827)
         for(let i=0;i<n;i++)for(let j=0;j<m;j++){
            const a=x+w*((j+.5)/m-.5),b=z+d*((i+.5)/n-.5)
            if(!inPoly(a,b,points))continue
            this.solid(box(a,b,w/m,d/n,0,name),land(a,b)-.562,y+h)
         }
      }else if(kind==='fountain'){
         for(let i=0;i<4;i++)this.solid(box(x,z,w*.924,w*.383,i*Math.PI/4,name),y,y+.546)
         this.solid(box(x,z,.764,.764,0,name),y,y+h)
      }else this.solid(box(x,z,w,d,angle,name),y-.224,y+h)
   }
   for(const q of levees){
      const {x,z,w,d}=bounds(q.points)
      this.water(box(x,z,w,d,0,q.name),0,q.points)
   }
   for(const q of northBeds)this.solid(box(q.x,q.z,q.w,q.d,0,q.name),0,q.y)
   for(const q of [...gardenStones,...pondStones,...(windStand?[windStand]:[])]){
      const y=q.y+land(q.x,q.z)
      this.solid(box(q.x,q.z,q.w,q.d,0,q.name),y,y+q.h)
   }
   for(const {x,y,z,w,side} of islandRails){
      this.solid(box(x,z,side?.286:w,side?w:.286,0,'경회루 섬 난간'),y,y+.838)
      for(const d of [-1,1])this.solid(box(x+(side?0:d*w*.5),z+(side?d*w*.5:0),.409,.409,0,'경회루 섬 법수'),y,y+1.52,false)
   }
   for(const q of rails){
      if(q.z>0){
        // The large posts on the Gwanghwamun platform stand on a
        // continuous stone footing. The central ramp is still open.
        const {foot,postHeight}=gateRailing
        this.solid(box(q.x,q.z,foot,q.w+foot,0,'광화문 월대 난간'),q.y,q.y+postHeight,true,true)
      }else this.solid(box(q.x,q.z,q.side?.197:q.w,q.side?q.w:.197,0,'월대 난간'),q.y,q.y+1.026)
   }
   if(buk)for(const q of rankStones)this.solid(box(q.x,q.z,q.width,q.depth,0,'품계석'),0,q.sill+q.stone+.015,true,false)
   for(const {stones,angle} of processions)for(const q of stones){
      const y=land(q.x,q.z)+.015
      this.solid(box(q.x,q.z,q.width,q.depth,angle,'품계석'),y,y+q.sill+q.stone,true,false)
   }
   for(const {x,z,yaw} of cheonrok){
      const {width,depth,offset,top}=cheonrokSeat
      this.solid(box(x,z+offset*Math.cos(yaw),width,depth,0,'천록상'),0,top+.49,true,false)
   }
   for(const [x,z,a] of guardians)this.solid(box(x,z,2.542,3.151,a,'해태상'),0,3.6)
   for(const {x,y,z} of burners)this.solid(box(x,z,1.028,1.028,0,'향로'),y,y+1.711)
   for(const {x,y,z} of waterPots)this.solid(box(x,z,1.144,1.148,0,'드므'),y,y+.741,true,false)
   for(const s of streams)this.water(box(s.x,s.z,s.width,s.length+.28,s.angle,s.g.name))
   for(const q of waterShapes)this.water(box(q.x,q.z,q.w,q.d,0,q.g.name),q.r,q.r?undefined:q.g.points)
   if(jetty)this.floor(box(jetty.r-jetty.w/(jetty.steps*2),jetty.z,jetty.w/jetty.steps,jetty.d-.234,0,'승선 첫 단'),.18)
   for(const q of isles)this.floor(box(q.x,q.z,q.w,q.d,0,'섬'),land(q.x,q.z)+(q.circle?.24:.18),q.circle?min(q.w,q.d)/2:q.rim?q.radius??0:0)
   for(const store of stores)for(const q of store.rows){
      this.datum=store.base
      this.floor(box(q.x,q.z,q.width,q.run+.003,q.a,store.name),q.y)
      for(const t of q.units){
         this.solid(box(t.x,t.z,t.w*.928,t.w*.928,0,'장독'),q.y,q.y+t.h+.051)
      }
   }
   this.datum=0
   this.planting=plant(this)
 }
 inside(x:number,z:number){
    // Exterior space has no public streets. Allow looking back at the south and side facades.
    if(!buk){
       if(courtyard(x,z)){
         for(const contains of enclaves)if(contains(x,z))return false
         return true
       }
       for(const contains of aprons)if(contains(x,z))return true
       return false
    }
    if(z>=-3.32&&z<105&&abs(x)<94)return true
    if(z>-290&&z<-210&&(x<-221&&x>-283||x>191&&x<236))return true
    return inPoly(x,z,ring)
 }
 // The same plan coordinates may fall on a raised walk or underneath
 // it. A known foot level selects the low walk. With no height hint
 // (overview, destinations, route raster), use the topmost floor.
 lowerWalk(x:number,z:number,y:number){
    return this.cell(x,z).floors.some(t=>t.soffit!==undefined&&y+1.879<t.soffit&&contains(t,x,z,0))
 }
 floorAt(x:number,z:number,cell=this.cell(x,z),level=Infinity){
   let y=land(x,z)
   for(const s of cell.floors)if(s.h>y&&(s.soffit===undefined||level+1.879>=s.soffit)&&contains(s,x,z,0,s.r))y=max(y,height(s,x,z))
   return y
 }
 // Test the entire short segment from (x-dx,z-dz) to (x,z) against
 // raised rectangular plinths. A chord through a corner can be shorter
 // than *both* an input substep and the path sampler's fixed interval.
 crossesLedge(x:number,z:number,dx:number,dz:number,limit:number,level=Infinity){
   for(const t of this.cell(x,z).floors){
     if(t.h<=limit||t.f||t.r||t.soffit!==undefined&&level+1.879<t.soffit)continue
     const u=x-t.x-dx*.5,v=z-t.z-dz*.5
     const a=u*t.cos-v*t.sin,b=u*t.sin+v*t.cos
     const du=dx*t.cos-dz*t.sin,dv=dx*t.sin+dz*t.cos
     if(abs(a)>t.a+abs(du)*.5||abs(b)>t.b+abs(dv)*.5)continue
     // Separating axes of the rectangle and the normal to the line.
     if(abs(a*dv-b*du)<=t.a*abs(dv)+t.b*abs(du))return true
   }
   return false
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
 walkY(x:number,z:number,r=playerR,level=Infinity){
    const cell=this.cell(x,z)
    for(const t of cell.solids){
      if(onLevel(t,level)&&contains(t,x,z,r,r))return NaN
    }
    if(!this.inside(x,z))return NaN
    let y=this.floorAt(x,z,cell,level)
    if(this.waterAt(x,z,cell,.101)){
      let dry=false
      for(const f of cell.floors)if((f.deck||f.h>.172)&&contains(f,x,z,0,f.r)){dry=true;break}
      if(!dry)return NaN
    }
    return y
 }
 blockedBy(x:number,z:number,r=playerR,level=Infinity){
   const cell=this.cell(x,z)
   for(const t of cell.solids)if(onLevel(t,level)&&contains(t,x,z,r,r))return t.name
   if(!this.inside(x,z))return '궁장 경계'
   if(this.waterAt(x,z,cell,.101)&&!Number.isFinite(this.walkY(x,z,r)))return '물가'
   return ''
 }
 // Movement is substepped even during a long frame. Separate tangent motion
 // permits sliding alongside walls. Height change is limited in both directions.
 move(x:number,z:number,y:number,dx:number,dz:number):V3{
   const stride=!buk&&this.shortStride(x,z,x+dx,z+dz)?.036:.086
   const n=max(1,Math.ceil(Math.hypot(dx,dz)/stride))
   const attempt=(u:number,v:number)=>{
      const h=this.walkY(u,v,playerR,y)
      if(!(abs(h-y)<=.294))return false
      x=u;z=v;y=h;return true
   }
   const u=dx/n,v=dz/n
   for(let j=0;j<n;j++){
     if(attempt(x+u,z+v))continue
     if(abs(u)>.000001&&attempt(x+u,z))continue
     if(abs(v)>.000001&&attempt(x,z+v))continue
     // Facing an angled wall, project the failed step along its local tangent.
     const t=this.cell(x,z).solids.find(t=>onLevel(t,y)&&abs(t.cos*t.sin)>.001&&contains(t,x+u,z+v,playerR,playerR))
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
   // Prefer outdoor stores (醬庫) only from their own yards. Keep the
   // name on a gate while crossing it, even if jars are visible beyond.
   let beyond:typeof stores[number]['place']|undefined
   for(const s of stores){
      const dx=s.x-x,dz=s.z-z
      if(abs(dx)>s.w*.5+9.64||abs(dz)>s.d*.5+9.64)continue
      const inside=abs(dx)<=s.w*.5&&abs(dz)<=s.d*.5
      if(inside||(dx*Math.sin(heading)-dz*Math.cos(heading)>.753*Math.hypot(dx,dz)
        &&this.eye(from,[s.x,s.base+1.827,s.z],0,'장독')>.99)){
          if(buk||inside)return s.place
          beyond=s.place
          break
        }
   }
   const place=nearest(x,z,heading,b=>{
     const [cx,cz]=b.center
     const datum=buildingBase(b)
     const sign=datum+min(b.height*.73,max(1.25,b.platform+b.columnHeight*.8))
     if(this.eye(from,[cx,sign,cz],0,b.id)>.995)return true
     return b.height>4.1&&this.eye(from,[cx,datum+b.height*.876,cz],0,b.id)>.995
   })
   if(beyond){
     if(place.structure!=='gate')return beyond
     const [u,v]=local(place,x,z)
     if(abs(u)>place.width*.5+.23||abs(v)>place.depth*.5+.48)return beyond
   }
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
    if(sloping&&y+v*i/n<land(x+u*i/n,z+w*i/n)+margin)return min(best,max(0,(i-1)/n))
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
