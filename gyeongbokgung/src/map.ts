import {buk,edition} from './edition'
import {clamp,grounds,buildings,bounds,holes,rad,ring,mapFrame,type V2} from './plan'
import {get} from './input'
import {Directory,num} from './directory'
import {Trail} from './trail'
import {stores} from './jars'
import type {Walk} from './walk'
import {visits,type Stop} from './stops'
export {visits,type Stop}

type Context=CanvasRenderingContext2D
const {east,north,cx,cz,panZ,fitW,fitD,rx,rz}=mapFrame
const scale=Math.min(2.6,3900/Math.max(mapFrame.w,mapFrame.d))
function path(ctx:Context,p:V2[],fill:string,stroke?:string,width=.5){
 ctx.beginPath();ctx.moveTo(...p[0])
 for(let j=1;j<p.length;j++)ctx.lineTo(...p[j])
 if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
 if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke()}
}
function makeMap(){
 const map=document.createElement('canvas')
 map.width=Math.round(mapFrame.w*scale);map.height=Math.round(mapFrame.d*scale)
 const c=map.getContext('2d')!
 c.fillStyle='#dfd4b5';c.fillRect(0,0,map.width,map.height)
 c.setTransform(scale,0,0,scale,east*scale,north*scale)
 c.lineJoin='round'
 path(c,ring,'#f1e9ce','#5e5844',1.57)
 for(const p of holes)path(c,p,'#dfd4b5','#625b47',1.27)
 for(const g of grounds){
    const k=g.kind,{l,t,w,d,x,z}=bounds(g.points)
    if(k==='bench'||k==='grade'||k==='tree'||k==='relief')continue
    if(!buk){
       if(k==='drain'||k==='stoneBed'||k==='barrier'||k==='gardenFlight'){
          path(c,g.points,'',k==='drain'?'#7eaaa8':k==='gardenFlight'?'#baaa8a':'#9a8c6a',g.width??.78)
          continue
       }
       if(k==='boat'||k==='courtRanks')continue
       if(g.points.length===1&&k!=='well'){
          c.beginPath()
          c.arc(x,z,Math.max(.58,(g.width??1.7)*.5),0,Math.PI*2)
          c.fillStyle=k==='fountain'||k==='spring'||k==='basin'?'#83a7a5':'#998769'
          c.fill()
          continue
       }
       if(k==='paddy'||k==='gardenStep'){path(c,g.points,'#baca91','#838855',.54);continue}
       if(k==='outcrop'){path(c,g.points,'#b8ab90','#857d68',.51);continue}
    }
    if(k==='trees'||k==='hill'){
       if(k==='trees')path(c,g.points,'#95ad6b59')
       continue
    }
    if(k==='well'){
      const r=Math.max(1.02,(g.width??2)*.39)
      c.beginPath()
      if(g.shape==='square')c.rect(x-r,z-r,2*r,2*r)
      else c.arc(x,z,r,0,Math.PI*2)
      c.fillStyle='#63999c';c.fill();c.strokeStyle='#92866b';c.lineWidth=.47;c.stroke()
      continue
    }
    if(k==='path'){path(c,g.points,'',g.style==='stone'?'#fffae7':'#d2b98c',g.width);continue}
    if(k==='stream'||k==='spring'){path(c,g.points,'','#7eaaa8',g.width);continue}
    if(k==='roundPond'||g.shape==='circle'){
      c.beginPath();c.fillStyle=k==='roundPond'?'#82aaa6':'#cad29d'
      if(g.shape==='circle')c.arc(x,z,w*.5,0,Math.PI*2)
      else c.roundRect(l,t,w,d,11)
      c.fill();continue
    }
    if(k==='pond'||k==='reservoir')path(c,g.points,'#82aaa6','#54827e')
    else if(k==='garden'||k==='island')path(c,g.points,'#cad29d','#90946e')
    else path(c,g.points,k==='avenue'?'#fffae7':'#e4d8b9','#b4a685')
 }
 c.fillStyle='#725649'
 for(const store of stores)for(const row of store.rows)for(const jar of row.units){
    c.beginPath();c.arc(jar.x,jar.z,jar.w*.658,0,Math.PI*2);c.fill()
 }
 for(const b of buildings){
   let color=b.tier==='A'?'#334b42':b.tier==='B'?'#62746a':'#8e8c74'
   if(b.structure==='wall'){
     path(c,b.footprint,'#645e4a','#665f4f',b.form==='fortress'?.733:.229)
     continue
   }
   if(b.structure==='gate')color='#b56647'
   if(b.structure==='bridge')color='#f8ecc9'
   if(b.structure==='foundation')color='#c9baa1'
   path(c,b.footprint,color,'#5c5544',.39)
   if(b.width>4.3&&b.depth>4&&b.structure!=='corridor'){
     c.save();c.translate(...b.center);c.rotate(-b.orientation*Math.PI/180)
     c.strokeStyle='#f6e4b29a';c.lineWidth=.43;c.beginPath()
     c.moveTo(-.4*b.width,0);c.lineTo(.4*b.width,0);c.stroke();c.restore()
   }
 }
 return map
}
function arrow(c:Context,x:number,z:number,direction:number,scale:number){
 c.save();c.translate(x,z);c.rotate(direction);c.scale(scale,scale)
 c.shadowColor='#492e1d88';c.shadowBlur=4
 c.lineJoin='round'
 path(c,[[0,-13],[8.4,9.25],[0,5.5],[-8.4,9.25]],'#aa3421','#fff7d9',2.19)
 c.restore()
}
export class Survey{
 private chart=makeMap()
 private mini=get<HTMLCanvasElement>('mini')
 private paper=get<HTMLCanvasElement>('survey')
 private pins:V2[]=[]
 private view={x:cx,z:cz,zoom:1}
 private scale=1
 private touches=new Map<number,V2>()
 private dirty=false
 private moved=0
 private w=0
 private h=0
 private ratio=1
 private lastX=Infinity;private lastZ=Infinity;private lastAngle=Infinity;private lastYaw=Infinity
 private directory:Directory
 private trail:Trail
 constructor(private walk:Walk,private jump:(stop:Stop)=>void){
    if(!buk){
       const angle:number=JSON.parse(edition.peaks).north
       const mark=document.querySelector<HTMLElement>('.north')!
       mark.style.left=(50+45.65*Math.sin(angle*rad))+'%'
       mark.style.top=(50-45.65*Math.cos(angle*rad))+'%'
       mark.style.translate='-50% -50%'
       const north=get('northmark')
       north.style.rotate=angle+'deg'
       north.title='진북 방향'
    }
    this.trail=new Trail(walk)
    this.directory=new Directory(walk,()=>{
      const {highlighted,places}=this.directory,list=highlighted.length?highlighted:places
      if(this.directory.searching&&list.length)this.fit(list.map(v=>v.pin))
      else {this.view={x:cx,z:cz,zoom:1};this.full()}
    },v=>this.choose(v))
    get('cancel-route').onclick=()=>{
      this.trail.reset()
      this.update(true)
      this.full()
    }
    const go=(x:number,z:number,zoom:number)=>{this.view={x,z,zoom};this.full()}
    get('reset-map').onclick=()=>go(cx,cz,1)
    get('where').onclick=()=>go(walk.x,walk.z,3.62)
    get('in').onclick=()=>this.resize(1.55)
    get('out').onclick=()=>this.resize(1/1.55)
    const p=this.paper
    const point=(ev:PointerEvent|WheelEvent):V2=>{
      const r=p.getBoundingClientRect()
      return [ev.clientX-r.left,ev.clientY-r.top]
    }
    const dist=()=>{
      const [a,b]=this.touches.values()
      return Math.hypot(a[0]-b[0],a[1]-b[1])
    }
    p.addEventListener('wheel',ev=>{
       ev.preventDefault()
       this.resize(Math.exp(clamp(-ev.deltaY*.003,-.33,.33)),...point(ev))
    },{passive:false})
    p.addEventListener('pointerdown',ev=>{
      p.setPointerCapture(ev.pointerId)
      this.touches.set(ev.pointerId,point(ev))
      this.moved=this.touches.size>1?8:0
    })
    p.addEventListener('pointermove',ev=>{
      const t=this.touches.get(ev.pointerId)
      if(!t)return
      const [x,y]=point(ev),dx=x-t[0],dy=y-t[1]
      this.moved+=Math.abs(dx)+Math.abs(dy)
      if(this.touches.size>1){
         const d=dist()
         this.touches.set(ev.pointerId,[x,y])
         if(d>9){
            const [a,b]=this.touches.values()
            this.resize(dist()/d,(a[0]+b[0])*.5,(a[1]+b[1])*.5)
         }
      }else{
         this.touches.set(ev.pointerId,[x,y])
         this.view.x-=dx/this.scale;this.view.z-=dy/this.scale;this.queue()
      }
    })
    p.addEventListener('pointerup',ev=>{
      if(this.moved<6){
        const [x,y]=point(ev);let key=-1,best=16
        this.pins.forEach(([u,v],j)=>{
           const d=Math.hypot(u-x,v-y)
           if(d<best){best=d;key=j}
        })
        if(key>=0)this.choose(this.directory.places[key])
      }
      this.touches.delete(ev.pointerId)
    })
    for(const kind of ['pointercancel','lostpointercapture'] as const)p.addEventListener(kind,ev=>this.touches.delete(ev.pointerId))
 }
 private async choose(stop:Stop){
   if(!this.directory.walking){
      this.trail.reset()
      if(this.directory.searching){
        this.directory.reset()
        this.view={x:cx,z:cz,zoom:1}
      }
      this.jump(stop)
      return
   }
   if(await this.trail.start(stop)){
      this.update(true)
      this.fit(this.trail.line.length?this.trail.line:[stop.pin])
   }
 }
 private fit(ps:V2[]){
   const {w,d,x,z}=bounds(ps)
   const room=this.trail.active?78:28
   const factor=1/Math.min((this.w-18)/fitW,(this.h-room+6)/fitD)
   const s=Math.min((this.w-92)/(w+28),(this.h-room-28)/(d+32))
   const zoom=clamp(s*factor,1,6.8)
   this.view={x,z,zoom}
   this.full()
 }
 private resize(factor:number,x=this.w/2,z=this.h/2){
   const k=clamp(this.view.zoom*factor,1,12)
   const d=(1-this.view.zoom/k)/this.scale
   this.view.x+=(x-this.w/2)*d;this.view.z+=(z-this.h/2+(this.trail.active?25:0))*d
   this.view.zoom=k
   this.queue()
 }
 private queue(){
    if(this.dirty)return
    this.dirty=true;requestAnimationFrame(()=>this.full())
 }
 update(force=false){
    const {x,z,heading,yaw}=this.walk
    if(!force&&Math.abs(x-this.lastX)+Math.abs(z-this.lastZ)<.068&&Math.abs(heading-this.lastAngle)<.008&&Math.abs(yaw-this.lastYaw)<.008)return
    this.lastX=x;this.lastZ=z;this.lastAngle=heading;this.lastYaw=yaw
    const c=this.mini.getContext('2d')!,n=this.mini.width,k=n/166
    c.fillStyle='#dfd4b5';c.fillRect(0,0,n,n)
    c.drawImage(this.chart,(x+east-83)*scale,(z+north-83)*scale,166*scale,166*scale,0,0,n,n)
    c.save();c.translate(n/2,n/2);c.rotate(yaw);c.scale(k,k)
    c.beginPath();c.moveTo(0,0);c.arc(0,0,39,-Math.PI/2-.57,-Math.PI/2+.57);c.closePath()
    const cone=c.createRadialGradient(0,0,0,0,0,39)
    cone.addColorStop(0,'#bd4b25a6');cone.addColorStop(1,'#af4f2519')
    c.fillStyle=cone;c.fill();c.restore()
    this.trail.update()
    this.trail.draw(c,u=>n/2+(u-x)*k,v=>n/2+(v-z)*k,true)
    arrow(c,n/2,n/2,heading,n/151)
    this.mini.dataset.position=[x,z,heading].map(a=>a.toFixed(3)).join(' ')
 }
 full(){
   this.dirty=false
   const p=this.paper,w=p.clientWidth,h=p.clientHeight
   if(!w||!h)return
   const k=this.ratio=Math.min(devicePixelRatio,2)
   this.w=w;this.h=h
   if(p.width!==Math.round(w*k)||p.height!==Math.round(h*k)){
     p.width=Math.round(w*k);p.height=Math.round(h*k)
   }
   const c=p.getContext('2d')!
   c.setTransform(k,0,0,k,0,0)
   c.fillStyle='#dfd4b5';c.fillRect(0,0,w,h)
   const room=this.trail.active?50:0
   const s=this.scale=Math.min((w-18)/fitW,(h-22-room)/fitD)*this.view.zoom
   const v=this.view
   const radiusX=Math.max(0,rx-w*.452/s),radiusZ=Math.max(0,rz-(h-room)*.45/s)
   v.x=clamp(v.x,cx-radiusX,cx+radiusX);v.z=clamp(v.z,panZ-radiusZ,panZ+radiusZ)
   const X=(x:number)=>w*.5+(x-v.x)*s,Z=(z:number)=>(h-room)*.5+(z-v.z)*s
   c.drawImage(this.chart,X(-east),Z(-north),this.chart.width/scale*s,this.chart.height/scale*s)
   const r=clamp(s*11,6.3,12.4)
   const pins:V2[]=this.pins=[]
   const {places:list,highlighted,searching:search}=this.directory
   const target=list.find(stop=>stop.id===this.trail.target?.id)
   const dense=search&&list.length>10
   const drawn:V2[]=[]
   for(const [j,stop] of list.entries()){
      let x=X(stop.pin[0]),y=Z(stop.pin[1])
      const mark=target===stop||!target&&highlighted.includes(stop)
      if(x< -r||y< -r||x>w+r||y>h+r||buk&&!search&&s<.58&&j===2){
         pins.push([-999,-999]);continue
      }
      if(!mark&&search&&(target||highlighted.length&&!highlighted.includes(stop)||dense&&(s<1.12&&j>17||drawn.some(([u,v])=>Math.hypot(u-x,v-y)<r*2.32)))){
         pins.push([-999,-999])
         if(!target&&!highlighted.length){
            c.fillStyle='#a74b31';c.beginPath();c.arc(x,y,2.18,0,Math.PI*2);c.fill()
         }
         continue
      }
      // Keep the numbered stops distinct as the entire 870 m north-south axis shrinks.
      const ox=x,oy=y
      for(let k=1;k<15&&drawn.some(([u,v])=>Math.hypot(x-u,y-v)<r*2.22);k++){
        x=ox+(k%2?-1:1)*Math.ceil(k/2)*r*1.75
      }
      pins.push([x,y]);drawn.push([x,y])
      if(ox!==x)path(c,[[ox,oy],[x,y]],'','#96472f',1.35)
      c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle='#91422f';c.fill()
      c.strokeStyle='#fff5d8';c.lineWidth=1.22;c.stroke()
      c.textAlign='center';c.textBaseline='middle'
      c.font='600 '+(r*(j>=99?.874:1.115))+'px system-ui';c.fillStyle='#fff8dd';c.fillText(num(j),x,y+.19)
      if(s>1.56&&(!search||mark&&highlighted.length<=1||list.length<5&&s>4.03)){
        c.textAlign='left';c.font='13px Bukgwol';c.lineWidth=4
        const available=c.measureText(stop.title).width
        const l=x+r+available+6>w?x-r-4-available:x+r+4
        c.strokeText(stop.title,l,y)
        c.fillStyle='#213e35';c.fillText(stop.title,l,y)
      }
   }
   this.trail.draw(c,X,Z)
   arrow(c,X(this.walk.x),Z(this.walk.z),this.walk.heading,.963)
   if(w>220&&h>239&&!this.trail.active){
     const meters=s>5?10:s>2?20:s>1?50:100
     const l=meters*s
     path(c,[[12,h-16],[12,h-12],[12+l,h-12],[12+l,h-16]],'','#6c5a3a',1.5)
     c.fillStyle='#5c4d32';c.textAlign='left';c.font='11px system-ui';c.fillText(meters+' m',12,h-24)
   }
 }
}
