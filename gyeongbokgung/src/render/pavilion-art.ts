import type {Building} from '../plan'

// Hyangwonjeong 077–080. One of the four shutter leaves and its lower
// carved panel. The small central part of the pattern repeats twice.
export function pavilionArt(g:CanvasRenderingContext2D,verses:NonNullable<Building['survey']>['verses'],save:()=>void){
   const fill=(c:string,x=0,y=0,w=256,h=256)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
   const rect=(c:string,t:number,x:number,y:number,w:number,h:number)=>{
     g.strokeStyle=c;g.lineWidth=t;g.strokeRect(x,y,w,h)
   }
   const bright='#89c8a2',jade='#40957f',pine='#185349',shadow='#173b39'
   const paper=g.createLinearGradient(0,0,0,256)
   paper.addColorStop(0,'#a09d90');paper.addColorStop(.479,'#fffbe4');paper.addColorStop(1,'#d2ceb7')
   g.fillStyle=paper;g.fillRect(0,0,256,256)
   g.save()
   g.scale(1,.5)
   for(const [color,t,k] of [[shadow,10,4.4],[jade,8.6,0],[bright,2.86,-2.83]] as const){
      g.save();g.translate(k,k)
      for(let j=0;j<2;j++){
         g.save();g.translate(0,256*j)
         rect(color,t,34,20,188,216)
         rect(color,t,67,67,122,122)
         for(const s of [1,-1]){
            g.save()
            if(s<0){g.translate(256,256);g.scale(-1,-1)}
            rect(color,t,34,46,57,63)
            rect(color,t,67,89,36,38)
            rect(color,t,106,21,44,46)
            rect(color,t,166,47,54,62)
            rect(color,t,155,89,36,38)
            rect(color,t,34,127,33,29)
            g.restore()
         }
         g.restore()
      }
      g.restore()
   }
   g.restore()
   rect(shadow,25,12,6,232,244)
   rect(jade,17,12,6,232,244)
   rect(pine,4,1,1,254,254)
   rect(bright,2,19,10,218,236)
   save()

   // Raised rails and coloured floral relief in a recessed field.
   fill('#80a485')
   rect(pine,26,13,13,230,230);rect(bright,8,21,24,211,206)
   for(let i=0;i<2;i++){
     g.save()
     if(i){g.translate(256,0);g.scale(-1,1)}
     const leaf=new Path2D('M129 148 Q94 208 47 148 C10 97 57 62 77 97 C95 133 41 146 65 113 M59 87 Q89 41 107 89')
     for(const [w,col] of [[26,shadow],[20,'#bad4bb'],[13,'#59949c'],[6,pine]] as const){
       g.lineWidth=w;g.strokeStyle=col;g.stroke(leaf)
     }
     g.restore()
   }
   for(let i=0;i<9;i++){
     g.save();g.translate(128,121);g.rotate(Math.PI*2*i/9)
     for(const [r,c] of [[24,pine],[20,'#f8e9b2'],[14,'#d77873']] as const){
        g.fillStyle=c;g.beginPath();g.ellipse(0,-30,r*.65,r,0,0,2*Math.PI);g.fill()
     }
     g.restore()
   }
   g.fillStyle='#e9b153';g.beginPath();g.arc(128,121,17,0,2*Math.PI);g.fill()
   save()

   // Re-use the window panel decoration for a small openwork railing.
   fill('#5b261e');rect('#ae5a40',15,8,10,240,236)
   fill('#a7cdad',0,35,256,186);rect('#24453a',5,2,42,252,172)
   for(let i=0;i<2;i++){
      g.save()
      if(i){g.translate(256,0);g.scale(-1,1)}
      const d=new Path2D('M139 105 C96 157 87 55 43 104 Q24 119 44 146 Q81 182 87 131 C47 109 56 152 74 147 M99 101 Q128 194 96 177')
      for(const [c,w] of [[pine,41],['#efdfad',27],['#54867f',18],['#6e3c38',8]] as const){
         g.lineWidth=w;g.strokeStyle=c;g.stroke(d)
      }
      g.restore()
   }
   save()
   fill('#f5ebdd')
   g.textAlign='center';g.textBaseline='alphabetic'
   g.font='41px Bukgwol'
   g.fillStyle='#2a4a99'
   for(const [i,[,line]] of (verses??[]).entries()){
     for(const [j,glyph] of [...line].entries()){
       const m=g.measureText(glyph)
       g.fillText(glyph,(i+.5)*51.2,31+j*48+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)*.5,42)
     }
   }
   save()
}

// A peltate leaf. Translucent secondary veins follow the radial folds.
// The geometry supplies the scalloped edge and the lifted lip.
export function lotusLeaf(g:CanvasRenderingContext2D){
   const radial=g.createRadialGradient(128,128,0,128,128,136)
   radial.addColorStop(0,'#e5e6bb');radial.addColorStop(.091,'#bcb9aa')
   radial.addColorStop(.55,'#f8f8e6');radial.addColorStop(.95,'#cbc9b8')
   radial.addColorStop(1,'#f7eece')
   g.fillStyle=radial;g.fillRect(0,0,256,256)
   g.save();g.translate(128,128)
   for(let i=0;i<21;i++){
      g.rotate(2*Math.PI/21)
      const bend=8*Math.sin(i*2.61)
      g.beginPath();g.moveTo(0,0);g.lineTo(145,bend+12);g.lineTo(145,bend-1)
      g.closePath();g.fillStyle='#546a731a';g.fill()
      for(const s of [1,-1]){
        g.beginPath();g.moveTo(0,s);g.quadraticCurveTo(62,s,149,bend+s)
        for(let j=3;j<14;j++){
           const x=j*9.54
           g.moveTo(x,s+bend*x*x/22200)
           g.quadraticCurveTo(x+6,s*2+bend*x*x/20700,x+12,s*x*.155+bend*x*x/19600)
        }
        g.strokeStyle=s<0?'#ffffff79':'#34592b36';g.lineWidth=s<0?1.4:.785;g.stroke()
      }
   }
   g.beginPath();g.arc(0,0,5.14,0,Math.PI*2);g.fillStyle='#fff7cf';g.fill()
   g.restore()
}
