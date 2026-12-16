import {clamp} from './plan'
import {type Keys,type Walk} from './walk'

export const get=<T extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id) as T
const up=1,right=2,down=4,left=8
const codes:Record<string,number>={ArrowUp:up,ArrowRight:right,ArrowDown:down,ArrowLeft:left,KeyW:up,KeyD:right,KeyS:down,KeyA:left}
export class Controls {
 private keys=new Set<string>()
 private pads=new Map<number,number>()
 private touches=new Map<number,{x:number;y:number}>()
 private buttons:HTMLButtonElement[]
 private visible=0
 private active=false
 private lastDist=0
 private hint=0
 onMap=()=>{}
 onHelp=()=>{}
 onClose=()=>{}
 onHud=()=>{}
 onSound=()=>{}
 constructor(readonly walk:Walk,canvas:HTMLCanvasElement){
   const isMeta=(e:KeyboardEvent)=>e.key==='Meta'||e.code==='MetaLeft'||e.code==='MetaRight'
   const releaseKeys=()=>{this.keys.clear();this.paint()}
   window.addEventListener('keydown',ev=>{
     // macOS can swallow the other keyup while Command is held.
     if(isMeta(ev)){releaseKeys();return}
     if(ev.metaKey||ev.ctrlKey||ev.altKey||ev.isComposing||ev.target instanceof HTMLInputElement)return
     const code=ev.code
     if(code==='Escape'){this.onClose();return}
     if(this.active&&(code==='Space'||code in codes)){
       ev.preventDefault()
       if(ev.target instanceof HTMLButtonElement)canvas.focus({preventScroll:true})
     }
     if(ev.repeat&&!(code in codes))return
     if(code==='KeyM'){this.onMap();return}
     if(code==='KeyH'||code==='Slash'){this.onHelp();return}
     if(!this.active)return
     if(code==='Space')this.walk.frame()
     else if(code==='KeyV')this.onHud()
     else if(code==='KeyB')this.onSound()
     else if(code==='Minus')this.walk.magnify(1.203)
     else if(code==='Equal')this.walk.magnify(.831)
     else if(!(code in codes)&&!['KeyQ','KeyE','ShiftLeft','ShiftRight'].includes(code))return
     ev.preventDefault()
     this.keys.add(code)
     this.engage()
     this.paint()
   })
   window.addEventListener('keyup',ev=>{
     if(isMeta(ev)){releaseKeys();return}
     if(this.active&&ev.code==='Space'&&ev.target instanceof HTMLButtonElement)ev.preventDefault()
     this.keys.delete(ev.code);this.paint()
   })
   window.addEventListener('blur',()=>this.clear())
   window.addEventListener('pagehide',()=>this.clear())
   window.addEventListener('resize',releaseKeys)
   document.addEventListener('visibilitychange',()=>this.clear())
   const pad=get('pad')
   for(const surface of [pad,canvas])surface.addEventListener('contextmenu',e=>e.preventDefault())
   this.buttons=Array.from(pad.querySelectorAll('button'))
   const point=(ev:PointerEvent)=>{
     const r=pad.getBoundingClientRect()
     const x=(ev.clientX-r.left)/r.width-.5,y=(ev.clientY-r.top)/r.height-.5
     if(Math.hypot(x,y)<.081)return 0
     const a=Math.round(Math.atan2(y,x)/(Math.PI*.25))
     return [right,right|down,down,down|left,left,left|up,up,up|right][(a+8)%8]
   }
   pad.addEventListener('pointerdown',ev=>{
     if(!this.active)return
     ev.preventDefault()
     if(ev.isTrusted)pad.setPointerCapture(ev.pointerId)
     this.pads.set(ev.pointerId,point(ev));this.paint();this.engage()
   })
   pad.addEventListener('pointermove',ev=>{
     if(!this.active||!this.pads.has(ev.pointerId))return
     ev.preventDefault();this.pads.set(ev.pointerId,point(ev));this.paint()
   })
   const end=(ev:PointerEvent)=>{this.pads.delete(ev.pointerId);this.paint()}
   for(const type of ['pointerup','pointercancel','lostpointercapture'] as const)pad.addEventListener(type,end)
   const measure=()=>{
     const [a,b]=this.touches.values()
     return a&&b?Math.hypot(a.x-b.x,a.y-b.y):0
   }
   canvas.addEventListener('pointerdown',ev=>{
     if(!this.active)return
     if(ev.isTrusted)canvas.setPointerCapture(ev.pointerId)
     this.touches.set(ev.pointerId,{x:ev.clientX,y:ev.clientY})
     this.lastDist=measure()
     canvas.classList.add('dragging')
     this.engage()
   })
   canvas.addEventListener('pointermove',ev=>{
     const last=this.touches.get(ev.pointerId)
     if(!last||!this.active)return
     const dx=ev.clientX-last.x,dy=ev.clientY-last.y
     last.x=ev.clientX;last.y=ev.clientY
     if(this.touches.size>=2){
       const d=measure()
       if(this.lastDist>25&&d>25)this.walk.magnify(clamp(this.lastDist/d,.73,1.37))
       this.lastDist=d
     }else{
       const speed=ev.pointerType==='mouse'?.0048:.0064
       this.walk.orbit(-dx*speed,-dy*speed*.676)
     }
   })
   const finish=(ev:PointerEvent)=>{
     this.touches.delete(ev.pointerId);this.lastDist=measure()
     if(!this.touches.size)canvas.classList.remove('dragging')
   }
   for(const type of ['pointerup','pointercancel','lostpointercapture'] as const)canvas.addEventListener(type,finish)
   canvas.addEventListener('wheel',e=>{
     if(!this.active)return
     e.preventDefault()
     this.walk.magnify(Math.exp(clamp(e.deltaY*(e.deltaMode===1?.029:.0017),-.32,.32)));this.engage()
   },{passive:false})
   canvas.addEventListener('dblclick',()=>this.walk.frame())
   document.addEventListener('gesturestart',e=>e.preventDefault(),{passive:false})
   document.addEventListener('touchmove',e=>{
     if(this.active)e.preventDefault()
   },{passive:false})
 }
 enable(value:boolean){
   // An HTML dialog posts its close event after the synchronous close().
   // Do not discard a key or touch that started in the intervening frame.
   if(this.active===value)return
   this.active=value
   this.clear()
 }
 clear(){
   this.keys.clear();this.touches.clear();this.pads.clear()
   this.paint()
 }
 engage(){
   if(!this.hint)this.hint=window.setTimeout(()=>get('hint').classList.add('out'),1700)
 }
 private mask(){
    let mask=0
    for(const key of this.keys)mask|=codes[key]||0
    for(const val of this.pads.values())mask|=val
    return mask
 }
 private paint(){
    const mask=this.mask()
    if(mask!==this.visible){
      this.visible=mask
      for(const btn of this.buttons)btn.classList.toggle('pressed',!!(Number(btn.dataset.dir)&mask))
    }
 }
 read():Keys{
   const v=this.active?this.mask():0
   return {forward:+!!(v&up)-+!!(v&down),right:+!!(v&right)-+!!(v&left),
     turn:+this.keys.has('KeyE')-+this.keys.has('KeyQ'),fast:this.keys.has('ShiftLeft')||this.keys.has('ShiftRight')||get('speed').getAttribute('aria-pressed')==='true'}
 }
}
