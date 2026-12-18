import * as THREE from 'three'
import {extent} from './plan'
import {entrance,buk} from './edition'
import {get} from './input'
import {Interface} from './ui'
import {Estate} from './navigation'
import {lintelDip} from './sections'
import {reliefLayers} from './render/carvings/relief'
import {prepareCarvings} from './render/carvings/prepare'
import {Daylight} from './render/light'
import {Palace,reserve,type Preparation} from './render/parcels'
import {siteSections} from './render/site'
import {paintLayers} from './render/paint'
import {groundShading} from './render/occlusion'
import {stones} from './render/flagstones'
import {Sky} from './render/sky'
import {Groves} from './render/groves'
import {Water} from './render/water'
import {Yangban} from './actor/yangban'
import {Walk} from './walk'

const replay=import.meta.env.MODE==='test'?new URLSearchParams(location.search).get('test'):null
const manual=replay!==null&&replay!=='live'
const canvas=get<HTMLCanvasElement>('palace')
const splash=get('splash')
const status=get('status')

function makeRenderer(){
  const r=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
  r.info.autoReset=false
  return r
}
const progress=get<HTMLProgressElement>('progress')
const nextFrame=()=>new Promise<number>(resolve=>requestAnimationFrame(resolve))
// During startup the browser can paint the progress bar and handle input
// between tasks without waiting for an unused display refresh at each step.
const tasks=new MessageChannel()
function yieldTask(){
  return new Promise<void>(resolve=>{
    tasks.port1.onmessage=()=>resolve()
    tasks.port2.postMessage(null)
  })
}
function loading(message:string,value:number){
  progress.value=Math.round(value)
  status.textContent=message+' · '+progress.value+'%'
}
async function sections<T>(steps:Generator<number,T>,label:string,from:number,to:number){
  loading(label,from)
  await yieldTask()
  let at=performance.now()
  for(;;){
    const step=steps.next()
    if(step.done)return step.value
    if(performance.now()-at>=7){
      loading(label,from+(to-from)*step.value)
      await yieldTask()
      at=performance.now()
    }
  }
}

// Keep the largest upload from coexisting with all the terrain and mesh
// work arrays. The original deterministic bake is retained for context loss.
async function buildScene(){
  let waiting=false
  const reliefs=prepareCarvings(fraction=>{
    if(waiting&&Math.round(62+6*fraction)>progress.value)loading('조각을 다듬고 있습니다',62+6*fraction)
  })
  // The workers only build geometry. Make progress on the stone while
  // the font loads, but keep every painted glyph behind the font barrier.
  const supplement=document.documentElement.dataset.rare??''
  const faces=await document.fonts.load('30px Bukgwol',entrance.gate+supplement)
  if(faces.length<(supplement?2:1))throw new Error('현판 글꼴을 찾을 수 없습니다.')
  loading('궁궐의 길을 읽고 있습니다',2)
  await yieldTask()
  const renderer=makeRenderer()
  const estate=new Estate()
  const walk=new Walk(estate)
  const atlas=await sections(paintLayers(),'단청과 현판을 그리고 있습니다',6,46)
  await yieldTask()
  renderer.initTexture(atlas)
  atlas.image.data=null
  const reliefMap=await sections(reliefLayers(),'답도와 부조를 새기고 있습니다',46,51)
  const ao=await sections(groundShading(estate.planting),'마당에 그늘을 드리우고 있습니다',51,55)
  await yieldTask()
  const stoneMap=stones()
  const light=new Daylight(estate.planting,{atlas,ao,stoneMap,reliefMap})
  // Send the large relief texture during preparation. Pixels retains the
  // generator for context restoration and releases the staging buffer.
  renderer.initTexture(reliefMap)
  const groves=new Groves(light,estate.planting)
  const palace=new Palace(light)
  const sky=new Sky()
  await sections(sky.prepare(light.pixels),'북악산과 인왕산을 그리고 있습니다',56,62)
  waiting=true
  await reliefs
  const site=await sections(siteSections(light),'월대와 연못을 만들고 있습니다',68,79)
  loading('산책을 준비하고 있습니다',80)
  await yieldTask()
  const water=new Water(light)
  const actor=new Yangban(light.material)
  const work=reserve(palace,groves,walk.x,walk.z,true)
  while(!work.done){
    loading('궁궐의 문을 열고 있습니다',85+12*work.progress)
    await yieldTask()
    work.spend(6)
  }
  loading(entrance.gate+' 앞에 도착했습니다',99)
  await nextFrame()
  tasks.port1.close()
  tasks.port2.close()
  return {renderer,estate,walk,light,groves,palace,sky,site,water,actor}
}
type SceneParts=Awaited<ReturnType<typeof buildScene>>

export class PalaceWalk{
  renderer:THREE.WebGLRenderer
  readonly scene=new THREE.Scene()
  readonly camera=new THREE.PerspectiveCamera(54,1,.081,3740)
  readonly estate:Estate
  readonly walk:Walk
  readonly light:Daylight
  readonly groves:Groves
  readonly palace:Palace
  readonly sky:Sky
  readonly site:SceneParts['site']
  readonly exterior:THREE.Object3D
  readonly water:Water
  readonly actor:Yangban
  readonly ui:Interface
  private ahead?:Preparation
  private at=0
  private lost=false
  private frame=0
  private scale=0
  last={calls:0,tris:0,mainCalls:0,mainTris:0,ms:0,number:0}
  constructor(parts:SceneParts){
    this.renderer=parts.renderer
    this.estate=parts.estate
    this.walk=parts.walk
    this.light=parts.light
    this.groves=parts.groves
    this.palace=parts.palace
    this.sky=parts.sky
    this.site=parts.site
    this.exterior=this.site.getObjectByName('성 바깥')!
    this.water=parts.water
    this.actor=parts.actor
    this.ui=new Interface(this.walk,canvas,(v,signal,report)=>this.prepare(v.x,v.z,signal,report),()=>this.render(true))
    this.scene.background=new THREE.Color(0xd4dbcb)
    this.scene.add(this.sky.group,this.groves.group,this.site,this.palace.group,this.water.mesh,this.actor.group)
    this.resize()
    canvas.addEventListener('webglcontextlost',e=>{
      e.preventDefault()
      this.lost=true
      this.ui.close()
      this.ui.controls.clear()
      progress.removeAttribute('value')
      this.releaseGraphics()
      status.textContent='그래픽을 다시 불러오고 있습니다'
      splash.classList.remove('out')
    })
    canvas.addEventListener('webglcontextrestored',()=>{
      this.renderer=makeRenderer()
      this.scale=0
      this.light.pixels.restore()
      this.light.invalidate()
      this.lost=false
      this.resize()
      this.render(true)
      splash.classList.add('out')
    })
    window.addEventListener('resize',()=>{
      if(this.resize()&&(manual||this.ui.paused))this.render(true)
    })
    this.render(true)
    loading('산책을 시작합니다',100)
    get('hud').inert=false
    splash.classList.add('out')
    if(!manual)requestAnimationFrame(this.animate)
  }
  async prepare(x:number,z:number,signal:AbortSignal,report:(progress:number)=>void){
    if(signal.aborted||this.lost)return false
    this.ahead=undefined
    const work=reserve(this.palace,this.groves,x,z,true)
    const undo=()=>{
      this.ahead=reserve(this.palace,this.groves,this.walk.x,this.walk.z,false)
      this.palace.trim(this.walk.x,this.walk.z)
    }
    signal.addEventListener('abort',undo,{once:true})
    // The old scene and its minimap stay in place until the full incoming
    // set, including nearby transitions, is ready. Escape cancels safely.
    try{
      while(!work.done){
        await nextFrame()
        if(signal.aborted||this.lost)return false
        work.spend(5)
        report(work.progress)
      }
      await nextFrame()
      return !signal.aborted&&!this.lost
    }finally{
      signal.removeEventListener('abort',undo)
    }
  }
  private releaseGraphics(){
    // Context loss invalidates the handles but not the JS geometry. Detach
    // the old renderer's listeners now, including those on inactive LODs.
    // Otherwise their eventual eviction deletes buffers in the new context.
    const materials=new Set<THREE.Material>()
    const geometries=new Set<THREE.BufferGeometry>()
    const free=(o:THREE.Object3D)=>{
      if(o instanceof THREE.InstancedMesh)o.dispose()
      if(o instanceof THREE.Mesh){
        geometries.add(o.geometry)
        for(const m of Array.isArray(o.material)?o.material:[o.material])materials.add(m)
      }
    }
    this.scene.traverse(free)
    for(const cell of this.palace.cells)for(const v of cell.versions.values()){
      if(v!==cell.active)v.group.traverse(free)
    }
    for(const g of geometries)g.dispose()
    for(const m of materials)m.dispose()
    this.water.release()
    this.light.releasePass()
    this.renderer.dispose()
  }
  resize(){
    if(this.lost)return false
    const width=canvas.clientWidth,height=canvas.clientHeight
    if(!width||!height)return false
    const scale=Math.min(devicePixelRatio||1,2,Math.sqrt(2960000/(width*height)))
    if(this.scale===scale&&this.renderer.domElement.width===Math.floor(width*scale)&&this.renderer.domElement.height===Math.floor(height*scale))return false
    this.scale=scale
    this.renderer.setDrawingBufferSize(width,height,scale)
    const cam=this.camera
    cam.aspect=width/height
    cam.fov=Math.min(70,54+Math.max(0,1.01-cam.aspect)*29)
    cam.updateProjectionMatrix()
    return true
  }
  step(dt:number){
    if(this.ui.paused)return
    const keys=this.ui.controls.read()
    const n=Math.max(1,Math.ceil(dt/.041))
    for(let i=0;i<n;i++)this.walk.update(dt/n,keys)
  }
  private animate=(stamp:number)=>{
    requestAnimationFrame(this.animate)
    const dt=this.at?Math.min(.115,Math.max(0,(stamp-this.at)/1000)):0
    this.at=stamp
    if(this.lost||document.hidden||this.ui.paused)return
    this.step(dt)
    this.render()
  }
  render(snap=false){
    if(this.lost)return
    this.actor.group.visible=this.walk.camera(this.camera,snap)
    this.draw(this.camera,snap)
  }
  prefetch(){
    this.ahead?.spend(3)
    return this.ahead?.done??true
  }
  draw(camera:THREE.Camera,snap=false,overview=false){
    const start=performance.now()
    const {scene,renderer,light,walk:w}=this
    const fixed=camera!==this.camera&&!this.actor.group.visible
    const x=overview?(buk?0:extent.x):fixed?camera.position.x:w.x,z=overview?(buk?-416:extent.z):fixed?camera.position.z:w.z
    renderer.info.reset()
    this.exterior.visible=this.sky.group.visible=!overview
    ;(scene.background as THREE.Color).set(overview?0xfaf9f3:0xd4dbcb)
    const moved=this.palace.update(x,z,overview)
    const trees=this.groves.update(x,z,overview)
    if(camera===this.camera&&!overview&&(moved||trees)){
      this.ahead=reserve(this.palace,this.groves,x,z,false)
    }
    this.site.update(x,z,overview)
    light.actor.set(w.x,this.actor.group.visible?w.y:-32,w.z)
    this.actor.move(w.x,w.y,w.z,w.heading)
    if(this.actor.group.visible)this.actor.pose(w.time,w.gait,w.motion,w.footing(),w.strideScale,lintelDip(w.x,w.z))
    this.sky.clock.value=w.time
    light.shadows(renderer,scene,x,z,overview)
    light.portrait(renderer,scene)
    if(this.actor.group.visible)this.actor.contacts(light.soles)
    this.water.update(renderer,scene,camera,w.time,snap)
    const stats=renderer.info.render
    const calls=stats.calls,tris=stats.triangles
    renderer.render(scene,camera)
    this.ui.draw(snap)
    if(!this.ui.paused&&!overview&&!snap)this.prefetch()
    this.last={number:++this.frame,calls:stats.calls,tris:stats.triangles,mainCalls:stats.calls-calls,mainTris:stats.triangles-tris,ms:performance.now()-start}
  }
}
async function run(){
  try{
    const app=new PalaceWalk(await buildScene())
    if(import.meta.env.MODE==='test'&&replay!==null)(await import('./inspect')).install(app)
    document.documentElement.dataset.ready='true'
  }catch(err){
    status.textContent='궁궐을 불러오지 못했습니다. 연결 상태와 WebGL 2 지원 여부를 확인하고 새로고침해 주세요.'
    progress.hidden=true
    document.documentElement.dataset.ready='error'
    splash.classList.remove('out')
    throw err
  }
}
requestAnimationFrame(run)
