import {windowBars} from './carvings/pavilion-screen'
import type {Building} from '../plan'

// Hyangwonjeong 077–080. One of the four shutter leaves and its lower
// carved panel. The small central part of the pattern repeats twice.
export function pavilionArt(g:CanvasRenderingContext2D,verses:NonNullable<Building['survey']>['verses'],save:()=>void){
   const fill=(c:string,x=0,y=0,w=256,h=256)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
   const rect=(c:string,t:number,x:number,y:number,w:number,h:number)=>{
     g.strokeStyle=c;g.lineWidth=t;g.strokeRect(x,y,w,h)
   }
   const jade='#8fb374',pine='#526545'
   const paper=g.createLinearGradient(0,0,0,256)
   paper.addColorStop(0,'#a1987d');paper.addColorStop(.479,'#fffbe4');paper.addColorStop(1,'#dfd7c2')
   g.fillStyle=paper;g.fillRect(0,0,256,256)
   for(const i of [0,1]){
      g.save();g.translate(128,128+(i?0:1))
      g.strokeStyle=i?'#90ac72':'#4e5839';g.lineWidth=i?4.3:6
      g.beginPath()
      windowBars((x,y,u,v)=>{g.moveTo(x*1.589,y*.851);g.lineTo(u*1.589,v*.851)})
      g.stroke()
      g.restore()
   }
   rect(pine,26,11,1,234,254);rect(jade,22,11,0,234,256)
   save()

   // Paint on the inset wooden board. A pointed pink bloom rests
   // between two blue scrolls on a forked green stem.
   fill('#9cb976')
   rect(pine,24,15,18,226,220);rect(jade,24,11,14,234,228)
   g.save()
   g.translate(128,128);g.scale(.772,1.13)
   function paint(path:string,a:string,b:string,w=2){
      const shape=new Path2D(path)
      g.fillStyle=a;g.fill(shape)
      g.strokeStyle=b;g.lineWidth=w;g.stroke(shape)
   }
   const milk='#fff3bf'
   paint('M0 -70 Q15 -55 38 -56 Q55 -59 65 -43 Q113 -42 112 -7 Q121 36 93 41 Q68 44 51 55 Q29 69 0 63 Q-26 69 -51 55 Q-68 44 -93 41 Q-121 36 -112 -7 Q-113 -42 -65 -43 Q-55 -59 -38 -56 Q-15 -55 0 -70 Z','#783428',milk,3)
   for(const s of [-1,1]){
      g.save();g.scale(s,1)
      paint('M44 -20 Q79 -25 90 -35 Q116 -31 112 0 Q106 -27 87 -15 Q84 -4 67 0 Z','#63b997',milk)
      paint('M41 21 Q80 42 84 8 Q78 -5 90 -10 Q109 -7 111 19 Q108 49 77 36 Q68 34 50 47 Z','#7799cf',milk)
      paint('M49 22 C86 38 94 22 81 17 Q63 25 74 5 Q87 -6 94 8 Q110 38 77 34 Q66 32 64 42Z','#db963a',milk)
      paint('M0 18 Q21 -8 36 -23 Q53 -21 68 3 L62 6 L69 15 Q46 30 0 18Z','#ea8d7a',milk)
      paint('M0 17 Q19 -23 5 -41 C23 -64 44 -41 32 -33 Q17 -23 23 -8 L14 24Z','#ffcd97',milk)
      g.restore()
   }
   paint('M0 -55 Q8 -44 24 -40 Q38 -17 18 -7 Q0 21 -18 -7 Q-38 -17 -24 -40 Q-8 -44 0 -55 Z','#f0ad9e','#f8e2ad')
   for(const d of [-1,1]){
      g.save();g.scale(d,1)
      paint('M0 -45 L13 -26 Q15 -16 3 2 L0 15 Z','#df6d67','#ffd2ae',1)
      paint('M0 13 Q30 -2 32 -31 Q29 -66 48 -50 Q57 -37 46 -30 Q42 -1 8 18 Z','#647cc3','#e7dfc9',2)
      paint('M0 12 Q17 -3 38 11 Q56 30 72 28 Q53 48 38 45 Q24 65 17 54 Q4 55 6 22 L0 34 Z','#59a89f',milk)
      paint('M0 16 C19 -4 57 40 37 47 Q20 60 17 41 Q15 28 28 28 Q34 21 0 16Z','#306c6d','#8ed3ae',2)
      g.restore()
   }
   paint('M0 -20 L8 4 Q-1 12 0 22 Q1 12 -8 4 Z','#55ba89',milk)
   paint('M0 13 Q12 23 0 56 Q-12 23 0 13 Z','#7685d4',milk)
   g.restore()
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
