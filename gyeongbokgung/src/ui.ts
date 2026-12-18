import {entrance} from './edition'
import {get,Controls} from './input'
import {Survey,type Stop} from './map'
import {Soundscape} from './sound'
import type {Walk} from './walk'
import {byId,known,turn} from './plan'
import type {Destination} from './destinations'
export class Interface{
  readonly controls:Controls
  readonly survey:Survey
  readonly sound=new Soundscape()
  readonly help=get<HTMLDialogElement>('help')
  readonly chart=get<HTMLDialogElement>('atlas')
  private last:Pick<ReturnType<typeof known>,'id'|'name'|'hanja'|'area'>=known(entrance.gate)
  // A visit can focus a small annex or a section of a wall. Keep that
  // selection until the visitor turns or steps away from the chosen view.
  private focus?:Destination
  private updateAt=-100
  get paused(){return this.help.open||this.chart.open}
  get label(){return this.last}
  private trip?:AbortController
  constructor(readonly walk:Walk,private canvas:HTMLCanvasElement,
              private prepare:(v:Stop,signal:AbortSignal,report:(progress:number)=>void)=>Promise<boolean>,
              private redraw:()=>void){
    this.survey=new Survey(walk,v=>void this.travel(v))
    const c=this.controls=new Controls(walk,canvas)
    const close=()=>this.close()
    const restore=()=>{
       if(!this.chart.open)this.cancelTrip()
       c.enable(!this.paused);this.sound.pause(this.paused)
       // Native Escape can close a dialog without our close button.
       if(!this.paused)this.resumeFocus()
    }
    const toggle=(d:HTMLDialogElement)=>{
      if(d.open){this.close();return}
      this.close()
      c.enable(false);d.showModal()
      if(d===this.chart)this.survey.full()
      this.sound.pause(true)
    }
    c.onHelp=()=>toggle(this.help);c.onMap=()=>toggle(this.chart)
    c.onClose=()=>{this.close();get('hud').classList.remove('off')}
    c.onHud=()=>get('hud').classList.toggle('off')
    c.onSound=()=>{
       const on=this.sound.toggle()
       get('sound').setAttribute('aria-pressed',String(on))
       get('sound').querySelector('use')!.setAttribute('href',on?'#volume':'#muted')
    }
    for(const d of [this.chart,this.help]){
       d.addEventListener('close',restore)
       d.addEventListener('click',e=>{
          if(e.target!==d)return
          const b=d.getBoundingClientRect()
          if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)this.close()
       })
    }
    get('map').onclick=c.onMap
    get('help-open').onclick=c.onHelp
    get('recenter').onclick=()=>{walk.frame();this.resumeFocus()}
    get('sound').onclick=()=>{c.onSound();this.resumeFocus()}
    get('speed').onclick=()=>{
      const b=get('speed')
      b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));this.resumeFocus()
    }
    for(const b of document.querySelectorAll<HTMLElement>('[data-close]'))b.onclick=close
    document.addEventListener('visibilitychange',()=>this.sound.pause(document.hidden||this.paused))
    window.addEventListener('resize',()=>{if(this.chart.open)this.survey.full()})
    c.enable(true)
  }
  private cancelTrip(){
    if(!this.trip)return
    this.trip.abort()
    this.trip=undefined
    this.chart.removeAttribute('aria-busy')
    get('travel').hidden=true
    get('atlas-body').inert=false
  }
  private async travel(v:Stop){
    if(this.trip)return
    const trip=this.trip=new AbortController()
    const message=get('travel')
    const report=(n:number)=>{message.textContent=v.title+' · 이동 준비 '+Math.ceil(n*100)+'%'}
    report(0)
    message.hidden=false
    get('atlas-body').inert=true
    this.chart.setAttribute('aria-busy','true')
    try{
      if(!await this.prepare(v,trip.signal,report)||trip.signal.aborted||!this.chart.open)return
      this.walk.visit(v)
      this.focus='area' in v?v as Destination:undefined
      this.close()
      this.redraw()
    }finally{
      if(this.trip===trip)this.cancelTrip()
    }
  }
  private resumeFocus(){this.canvas.focus({preventScroll:true})}
  close(){
    this.cancelTrip()
    const wasOpen=this.paused
    if(this.help.open)this.help.close()
    if(this.chart.open)this.chart.close()
    this.controls.enable(true)
    this.sound.pause(false)
    if(wasOpen)this.resumeFocus()
  }
  draw(force=false){
    const w=this.walk
    this.survey.update(force)
    if(w.time>=this.updateAt||force){
      this.updateAt=w.time+.159
      const f=this.focus
      if(f&&(Math.hypot(w.x-f.x,w.z-f.z)>1.21||Math.abs(turn(w.yaw-f.yaw))>.258))this.focus=undefined
      const b=this.focus?(byId.get(this.focus.id)??this.focus):w.estate.sight(w.x,w.y,w.z,w.yaw)
      if(b!==this.last||force){
         this.last=b
         get('name').textContent=b.name
         get('hanja').textContent=b.hanja
         get('sign').dataset.id=b.id
      }
    }
    this.sound.tick(w.gait,w.motion,w.y>.028||this.last.area==='근정전',this.last.name==='향원정'||this.last.name==='경회루')
  }
}
