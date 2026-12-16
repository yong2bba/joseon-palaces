import {tau} from '../plan'

// Painted ends of the changbang and pyeongbang, diamond lattice, a pair
// of openwork friezes above the side leaves and the gate parapet.
export function gateArt(g:CanvasRenderingContext2D,finish:()=>void){
 const fill=(c:string,x=0,y=0,w=256,h=256)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 function rule(c:string,w:number,...path:number[]){
   g.beginPath();g.moveTo(path[0],path[1])
   for(let i=2;i<path.length;i+=2)g.lineTo(path[i],path[i+1])
   g.lineWidth=w;g.strokeStyle=c;g.stroke()
 }
 function box(c:string,w:number,x:number,y:number,a:number,b:number){
   g.strokeStyle=c;g.lineWidth=w;g.strokeRect(x,y,a,b)
 }
 function disk(c:string,x:number,y:number,w:number){
    g.fillStyle=c;g.beginPath();g.arc(x,y,w,0,tau);g.fill()
 }
 const green='#407e62',red='#b44b34',azure='#437a9b',cream='#f0dbac',ink='#192f2c'
 const bands=[ink,red,cream,azure,ink,'#72ba9c',cream,red,ink]
 function flower(x:number,y:number,a:number,b:number){
   g.save();g.translate(x,y);g.scale(a,b)
   for(let i=0;i<8;i++){
     g.rotate(tau/8)
     for(const [r,c] of [[.36,ink],[.32,cream],[.26,red],[.17,'#ebb961']] as const){
       g.fillStyle=c;g.beginPath();g.ellipse(0,-.546,r,r*1.35,0,0,tau);g.fill()
     }
   }
   disk(ink,0,0,.389);disk(azure,0,0,.314);disk(cream,0,0,.151);g.restore()
 }
 fill('#478267')
 for(let y=0;y<250;y+=7)fill('#233e2c27',0,y,256,2)
 for(let i=0;i<2;i++){
   g.save()
   if(i){g.translate(256,0);g.scale(-1,1)}
   for(let j=bands.length-1;j>=0;j--){
     const x=65+j*4.02
     rule(bands[j],5.2,x,8,x-6,44,x,81,x-7,128,x,175,x-6,212,x,248)
   }
   fill('#4b9693',0,0,59,256)
   for(let n=0;n<2;n++){
     g.save()
     if(n){g.translate(0,256);g.scale(1,-1)}
     for(let j=0;j<bands.length;j++){
       const x=j*2.39
       rule(bands[j],5,x,114,x+12,41,x+31,55,x+34,89,x+25,126,x+24,138)
     }
     g.restore()
   }
   flower(21,128,16,87);flower(53,128,10,56)
   g.restore()
 }
 for(let i=0;i<2;i++){
   g.save()
   if(i){g.translate(0,256);g.scale(1,-1)}
   fill('#2b2a1f',0,0,256,11);fill(red,0,11,256,13)
   fill(cream,0,24,256,6);fill('#233535',0,30,256,7)
   g.restore()
 }
 finish()
 fill('#fff3d0')
 for(let x=-256;x<520;x+=32)for(const s of [-1,1]){
   rule('#362d24',8.4,x,0,x+256*s,256)
   rule('#589377',5.1,x,0,x+256*s,256)
   rule('#9db484',1.2,x-2,0,x+256*s-2,256)
 }
 box(ink,11,5,5,246,246);box('#89532e',6,13,13,230,230)
 finish()
 fill('#a5422d')
 for(let j=0;j<2;j++)for(let i=0;i<2;i++){
   const x=128*i+64,y=128*j+64
   box('#742f21',5,x-60,y-61,120,122)
   box('#713923',7,x-50,y-46,100,92)
   g.beginPath()
   for(let k=0;k<8;k++)g.lineTo(x+49*Math.cos(tau*k/8),y+41*Math.sin(tau*k/8))
   g.closePath();g.fillStyle='#272620';g.fill()
   g.lineWidth=8;g.strokeStyle=cream;g.stroke();g.lineWidth=4;g.strokeStyle=green;g.stroke()
 }
 finish()
 fill('#23554b')
 for(const [t,c] of [[9,red],[16,'#e6b369'],[23,ink],[34,'#79b485'],[42,cream]] as const){
   rule(c,10,2,t,210,t,256,128,210,256-t,2,256-t)
 }
 for(let j=0;j<2;j++){
    const x=110*j+57
    flower(x,128,56,71)
    disk(cream,x,128,14);disk(ink,x,128,9)
 }
 finish()
 // Pale square stones with carved medallions alternating with small bricks.
 fill('#665b4e')
 for(let i=0;i<5;i++)for(let j=0;j<4;j++){
   const v=(i*13+j*3)%7
   const grey=94+v*4
   fill('rgb('+grey+','+(grey-7)+','+(grey-9)+')',j*32+1,i*51+2,31,48)
   rule('#555048',2,j*32+1,i*51+5,j*32+1,i*51+49,j*32+33,i*51+49)
 }
 fill('#dfcbb5',128,0,128,256)
 box('#bda78f',4,132,4,119,248)
 g.save();g.translate(192,128);g.scale(.57,1)
 disk('#af9078',0,0,73);disk('#e5d3bd',-1,-2,69)
 for(let i=0;i<10;i++){
   g.rotate(tau/10)
   disk('#aa8f76',0,37,17);disk('#efdfc7',-2,35,14);disk('#c8af91',-1,35,8)
 }
 disk('#c2a17e',0,0,28);disk('#f5e4cd',-1,-2,22);g.restore()
 finish()
}
