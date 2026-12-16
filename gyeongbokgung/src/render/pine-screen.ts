import {random,tau} from '../plan'

// Painted screen in Jangandang.
export function drawPine(g:CanvasRenderingContext2D,finish:()=>void){
  const r=random(811)
  const base='#e5d4b3',light='#f9e8cb',umber='#604a36',ash='#877357',clay='#985936'
  function plate(paper=base,w=178){
    g.save()
    g.fillStyle=paper;g.fillRect(0,0,256,256)
    g.lineJoin='round';g.lineCap='round'
    g.scale(256/w,1)
  }
  function end(){g.restore();finish()}
  function path(code:string,c=ash,size=3,fill=''){
    const p=new Path2D(code)
    g.save();g.translate(1.44,1.72)
    g.lineWidth=size+1.7;g.strokeStyle=umber;g.stroke(p)
    g.translate(-2.5,-2.5);g.lineWidth=size+1.15;g.strokeStyle=light;g.stroke(p)
    g.restore();g.lineWidth=size;g.strokeStyle=c;g.stroke(p)
    if(fill){g.fillStyle=fill;g.fill(p)}
  }
  function dot(x:number,y:number,dx:number,dy:number,c:string,a=0){
    g.beginPath();g.ellipse(x,y,dx,dy,a,0,tau)
    g.lineWidth=1.55;g.strokeStyle=umber;g.stroke()
    g.fillStyle=c;g.fill()
  }
  function copy(x:number,y:number,s:number,f:()=>void){
    g.save();g.translate(x,y);g.scale(s,s);f();g.restore()
  }
  function rocks(){
    path('M2 252 L4 238 Q37 204 61 218 L76 188 103 176 144 203 134 212 174 232 177 253 Z',ash,3,'#a39271')
    path('M27 246 L61 218 55 242 68 232 M104 178 L92 210 71 228 M98 216 L122 204 108 224 123 226 105 246 M139 224 L131 235 153 242',ash,2)
  }
  function pine(){
    path('M112 208 Q87 155 115 132 T119 91 Q77 64 112 28',umber,17)
    path('M112 208 Q85 154 115 132 T119 91 Q76 63 112 28',ash,10)
    path('M127 102 Q109 86 84 98 T44 88 M106 62 L69 44 M122 130 Q140 154 152 107 M105 50 L146 44 M114 171 L144 157',ash,6)
    path('M112 207 L106 163 116 131 M129 117 L124 102',umber,1.2)
    for(const [x,y] of [[107,27],[67,44],[132,41],[49,86],[90,87],[148,109],[136,152],[42,68],[83,16]]){
      for(let i=0;i<14;i++){
        const a=Math.PI*(i/15-.48),l=r()*13+10
        const u=x+Math.sin(a)*l*.58,v=y-Math.cos(a)*l*.39
        dot(u,v,1.72,l*.58,r()<.48?ash:'#786149',a)
      }
      dot(x,y,4,3,clay)
    }
  }
  function crane(){
    path('M43 83 L40 111 18 142 M67 79 L65 119 74 142 M16 146 L19 142 24 147 M68 146 L73 142 81 146',umber,3)
    path('M23 61 Q54 52 88 67 C103 68 110 49 93 36 Q67 12 103 5 L103 11 C84 12 90 25 100 31 C128 57 106 84 70 93 Q42 102 20 83 L4 90 Z',ash,3,'#c2a780')
    path('M102 6 L137 18 104 14 Z',umber,1.7,ash)
    dot(103,8,8,5,clay);dot(106,10,1.8,1.8,umber)
    path('M72 68 Q34 51 9 76 L25 69 10 86 34 74 24 87 Q72 77 72 68 Z',umber,2,ash)
    path('M50 66 L24 71 M68 68 L36 77',light,1)
  }
  plate();pine();rocks();copy(9,115,.55,crane);end()
}
