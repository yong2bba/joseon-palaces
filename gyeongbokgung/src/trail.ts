import type {Walk} from './walk'
import type {Stop} from './stops'
import type {Directions} from './directions'
import {get} from './input'
import {len,type V2} from './plan'
import {clear} from './routes'

function caption(node:HTMLElement,title:string,detail:string){
  const label=document.createElement('span'),distance=document.createElement('b')
  label.textContent=title
  distance.textContent=detail
  node.replaceChildren(label,distance)
}

// Nothing here advances the player. The small map and large map share this
// line, even when the visitor chooses to stray into a neighbouring court.
export class Trail {
  private field?:Directions
  private job=0
  private sign=get('waypoint')
  private card=get('itinerary')
  private note=get('journey')
  private follow=get('follow')
  private destination?:Stop
  private last:V2=[Infinity,Infinity]
  line:V2[]=[]
  private message=''
  get target(){return this.destination}
  get active(){return !this.card.hidden}
  constructor(private walk:Walk){
    this.follow.addEventListener('click',()=>{
       if(this.line.length>1){
         const [x,z]=this.line[1]
         walk.aim(Math.atan2(x-walk.x,walk.z-z),-.012)
       }
    })
  }
  reset(){
    ++this.job
    this.destination=undefined
    this.line=[]
    this.message=''
    this.sign.hidden=this.card.hidden=true
  }
  async start(stop:Stop){
    this.reset()
    const job=this.job
    this.card.hidden=false
    this.follow.hidden=true
    this.note.textContent='길을 찾는 중'
    try{
      if(!this.field){
        const {Directions}=await import('./directions')
        if(this.job!==job)return
        this.field=new Directions(this.walk.estate)
      }
      this.destination=stop
      this.field.setTarget([stop.x,stop.z])
      this.update(true)
    }catch(e){
      if(this.job===job)this.note.textContent='지도를 다시 열어 주세요'
      console.error(e)
    }
    return this.job===job
  }
  update(newGoal=false){
    const goal=this.destination
    const {x,z,estate}=this.walk,p:V2=[x,z]
    if(!goal){
       if(this.message==='도착'&&len(this.last,p)>3.76)this.reset()
       return
    }
    if(!newGoal&&len(this.last,p)<.55)return
    this.last=p
    let line=this.line
    // Reuse the visible portion of the path as the player walks. Otherwise
    // request a new way out of this court from the reverse direction field.
    if(!estate.lowerWalk(x,z,this.walk.ground)&&line.length>1&&len(p,line[0])<11&&len(p,line[1])<110&&clear(estate,p,line[1],.258)){
       if(line.length>2&&len(p,line[1])<7&&clear(estate,p,line[2],.264))line.shift()
       line[0]=p
    }else line=this.line=this.field!.route(p,this.walk.ground)
    let d=0
    for(let j=1;j<line.length;j++)d+=len(line[j-1],line[j])
    const done=!!line.length&&d<=1.36
    const msg=!line.length?'길로 나와 주세요':done?'도착':Math.round(d)+' m'
    if(this.message===msg)return
    this.message=msg
    caption(this.sign,goal.title,msg)
    caption(this.note,goal.title,msg)
    this.sign.hidden=false
    this.follow.hidden=!line.length||done
    if(done)this.destination=undefined
  }
  draw(c:CanvasRenderingContext2D,X:(x:number)=>number,Z:(z:number)=>number,mini=false){
    const ps=this.line
    if(!ps.length)return
    c.save()
    c.lineCap='round';c.lineJoin='round'
    c.beginPath()
    c.moveTo(X(ps[0][0]),Z(ps[0][1]))
    for(let i=1;i<ps.length;i++)c.lineTo(X(ps[i][0]),Z(ps[i][1]))
    c.lineWidth=mini?11:5.4;c.strokeStyle='#fff8df';c.stroke()
    c.lineWidth=mini?6:2.94;c.strokeStyle='#007274';c.stroke()
    const [x,z]=ps[ps.length-1]
    c.beginPath()
    c.arc(X(x),Z(z),mini?10:5.57,0,2*Math.PI)
    c.fillStyle='#007274';c.fill()
    c.lineWidth=mini?4.4:2.1;c.strokeStyle='#fffce8';c.stroke()
    c.restore()
  }
}
