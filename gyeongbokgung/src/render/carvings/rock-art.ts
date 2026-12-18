import {write} from './lettering'

// The three channels hold the depth of the cut, the remaining pigment
// and a spare channel. Life 1–3 are free of chimney reliefs at Donggwol.
export function bullo(g:CanvasRenderingContext2D){
   g.fillStyle='#388000'
   g.fillRect(0,0,512,512)
   g.fillStyle='#030400'
   for(const [i,ch] of [...'門老不'].entries()){
      if(!write(g,ch,173+i*82,244,68,314,.926,-.024))throw Error('석문 글자 '+ch)
   }
}

// Hongjae jeonseo. An excerpt from Jeongjo's own 1798 preface, set
// vertically in the same face as the other small print on this page.
export const preface=['御製萬川明月主人翁自序','月一也水之類萬也','以水而受月','前川月也後川亦月也']
export function jeongjo(g:CanvasRenderingContext2D){
   g.save()
   g.fillStyle='#ba8666';g.fillRect(0,0,256,256)
   for(let i=0;i<256;i++){
      g.fillStyle='rgba(59,33,11,'+(.126+.09*Math.cos(i*1.613))+')'
      g.fillRect(0,i,256,1)
   }
   g.fillStyle='#45241b';g.font='19px Bukgwol';g.textAlign='center';g.textBaseline='middle'
   for(const [i,line] of preface.entries()){
      g.save()
      g.translate(202-47*i,0);g.scale(.352,1)
      for(const [j,ch] of [...line].entries())g.fillText(ch,0,33+j*19.1)
      g.restore()
   }
   g.restore()
}

export function blueCoffer(g:CanvasRenderingContext2D){
   g.save()
   g.fillStyle='#263866';g.fillRect(0,0,256,256)
   for(const [k,c] of ['#631f13','#e7643c','#e7ba73','#215c4f','#141c39'].entries()){
      g.strokeStyle=c;g.lineWidth=4;g.strokeRect(2+k*4,2+k*4,252-8*k,252-8*k)
   }
   g.translate(128,128)
   const oval=(x:number,y:number,a:number,b:number,c:string)=>{
      g.beginPath();g.ellipse(x,y,a,b,0,0,2*Math.PI);g.fillStyle=c;g.fill()
   }
   for(let j=0;j<12;j++){
      g.rotate(Math.PI/6)
      g.lineWidth=3.7;g.strokeStyle='#5b91bf'
      g.beginPath();g.moveTo(38,0)
      g.bezierCurveTo(87,-37,62,36,94,14)
      g.bezierCurveTo(103,0,76,-6,85,9)
      g.stroke()
      oval(41,0,23,11,'#fbdfb0')
      oval(41,0,17,6,'#db7251')
      oval(44,0,11,3,'#ffffff')
   }
   oval(0,0,32,32,'#f7da94');oval(0,0,26,26,'#e06249')
   for(let j=0;j<8;j++){
      g.rotate(Math.PI/4);oval(18,0,8,4,'#ffe992')
   }
   oval(0,0,10,10,'#b03726')
   g.restore()
}

// The inscription on the upstream face has four small vertical lines
// above a horizontal split and a larger title below, from right to left.
// Heonjong edition, Gunggwolji, vol. 2 p.266, including the graph 飜.
export const soyoLines=['飛流三百尺','遙落九天來','看是白虹起','飜成萬壑雷','玉流川']
export function soyo(g:CanvasRenderingContext2D){
   g.save()
   g.fillStyle='#388000';g.fillRect(0,0,512,512)
   g.fillStyle='#063300'
   g.textAlign='center';g.textBaseline='middle'
   for(let i=0;i<4;i++){
      g.font='45px Bukgwol'
      for(const [j,ch] of [...soyoLines[i]].entries()){
         g.save()
         g.translate(353-i*64,49+j*39.8)
         g.scale(1,.841);g.rotate(.021*Math.sin(i*11+j))
         g.fillText(ch,0,0);g.restore()
      }
   }
   g.fillStyle='#042200'
   g.font='68px Bukgwol'
   for(const [j,ch] of [...soyoLines[4]].entries()){
      g.save();g.translate(337-j*91,396+3.73*j)
      g.scale(1.098,.921);g.rotate(-.065)
      g.fillText(ch,0,0);g.restore()
   }
   g.restore()
}

// Four small medallions and the diagonal centre, seen from below the
// east gate. Double red dividers leave a blue lozenge at each joint.
export function honghwaCoffer(g:CanvasRenderingContext2D){
   g.save()
   g.fillStyle='#202636';g.fillRect(0,0,256,256)
   const square=(k:number,c:string)=>{
      g.fillStyle=c;g.fillRect(k,k,256-2*k,256-2*k)
   }
   for(const [i,c] of ['#b53b21','#ebbf77','#82271e','#122838','#185369','#2e9282','#122733'].entries())square(i*3,c)
   function drop(x:number,y:number,a:number,b:number,c:string){
      g.beginPath();g.ellipse(x,y,a,b,0,0,2*Math.PI);g.fillStyle=c;g.fill()
   }
   function flower(x:number,y:number,k:number,t:number){
      g.save()
      g.translate(x,y);g.rotate(t);g.scale(k,k)
      for(let j=0;j<8;j++){
         g.rotate(Math.PI/4)
         drop(38,0,27,13.7,'#42a28e');drop(39,0,23,11,'#225079')
         drop(40,0,20,8,'#75acde');drop(43,0,12,4,'#f3ce87')
         g.rotate(Math.PI/8)
         drop(26,0,19,10.5,'#ffc076');drop(26,0,16,8.1,'#c34a37')
         drop(32,0,8.8,4.2,'#fb9685')
         g.rotate(-Math.PI/8)
      }
      drop(0,0,19,19,'#fde9b6');drop(0,0,16,16,'#15564c')
      for(let j=0;j<8;j++){
         g.rotate(Math.PI/4);drop(11,0,5,2.8,'#75ae83')
      }
      drop(0,0,7,7,'#f3c342')
      g.restore()
   }
   for(const x of [-1,1])for(const y of [-1,1]){
      flower(128+x*48,128+y*48,.87,x*y*.08)
      flower(128+x*91,128+y*91,.32,0)
   }
   flower(128,128,.498,.392)
   for(const t of [0,Math.PI/2,Math.PI,Math.PI*1.5]){
      g.save();g.translate(128,128);g.rotate(t)
      drop(86,0,19,13,'#cd4c36');drop(86,0,14,10,'#f9c28a')
      drop(88,0,11,5,'#467cad');drop(92,0,5,3,'#f3d8a1')
      g.restore()
   }
   g.restore()
}

