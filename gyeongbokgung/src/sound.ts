// All sound is synthesized locally. The context is only created from the
// explicit sound button or shortcut, as required on Safari.
export class Soundscape {
  private ctx?:AudioContext
  private master?:GainNode
  private noise?:AudioBuffer
  private birdAt=0
  private lastStep=-1
  active=false
  private create(){
    const c=this.ctx=new AudioContext()
    this.master=c.createGain();this.master.gain.value=0;this.master.connect(c.destination)
    const white=this.noise=c.createBuffer(1,c.sampleRate*3,c.sampleRate)
    const a=white.getChannelData(0)
    for(let j=0;j<a.length;j++)a[j]=Math.random()*2-1
    const breeze=c.createBufferSource(),wind=c.createBiquadFilter(),vol=c.createGain()
    const lfo=c.createOscillator(),depth=c.createGain()
    wind.type='bandpass';wind.frequency.value=477;wind.Q.value=.41
    lfo.frequency.value=.106;depth.gain.value=211
    lfo.connect(depth);depth.connect(wind.frequency);lfo.start()
    vol.gain.value=.048;breeze.buffer=white;breeze.loop=true
    breeze.connect(wind);wind.connect(vol);vol.connect(this.master)
    breeze.start()
  }
  toggle(){
    if(!this.ctx)this.create()
    const ctx=this.ctx!
    if(ctx.state==='suspended')void ctx.resume()
    this.active=!this.active
    this.master!.gain.setTargetAtTime(this.active?.685:0,ctx.currentTime,.106)
    return this.active
  }
  tick(distance:number,motion:number,stone:boolean,pond:boolean){
    if(!this.active||!this.ctx)return
    const c=this.ctx,t=c.currentTime,i=Math.floor(distance/.6695)
    if(motion<.02)this.lastStep=-1
    else if(i!==this.lastStep){
       const n=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain()
       n.buffer=this.noise!
       f.type='lowpass';f.frequency.value=stone?560:1262
       f.Q.value=.585
       g.gain.value=0;g.gain.linearRampToValueAtTime(stone?.318:.147,t+.017)
       g.gain.exponentialRampToValueAtTime(.0001,t+(stone?.143:.258))
       n.connect(f);f.connect(g);g.connect(this.master!);n.start(t,Math.random()*2,.28)
       this.lastStep=i
    }
    if(t>this.birdAt){
       this.birdAt=t+6.4+Math.random()*(pond?10:17)
       const base=1470+Math.random()*645
       for(let k=0;k<3;k++){
          const voice=c.createOscillator(),g=c.createGain()
          const at=t+k*.16+(k===2?.161:0),v=base*(k===0?.84:k===1?1.05:1.13)
          voice.type='sine';voice.frequency.setValueAtTime(v,at)
          voice.frequency.exponentialRampToValueAtTime(v*1.27,at+.085)
          voice.frequency.exponentialRampToValueAtTime(v*(k===2?.82:1.1),at+.149)
          g.gain.value=0;g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(.021,at+.041);g.gain.exponentialRampToValueAtTime(.0001,at+.19)
          voice.connect(g);g.connect(this.master!)
          voice.start(at);voice.stop(at+.201)
       }
    }
  }
  pause(suspend:boolean){
    if(!this.ctx||!this.active)return
    if(suspend)void this.ctx.suspend()
    else void this.ctx.resume()
  }
}
