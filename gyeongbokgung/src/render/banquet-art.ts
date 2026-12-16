import {random,tau} from '../plan'

export function banquetArt(g:CanvasRenderingContext2D,save:()=>void){
 const rand=random(5721)
 const box=(c:string,x=0,y=0,w=256,h=256)=>{
   g.fillStyle=c;g.fillRect(x,y,w,h)
 }
 const line=(x:number,y:number,u:number,v:number,w:number,c:string)=>{
   g.lineWidth=w;g.strokeStyle=c;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
 }
 const dot=(r:number,c:string,x=0,y=0,h=r)=>{
   g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,h,0,0,tau);g.fill()
 }
 const flower=(x:number,y:number,small=false,blue=false)=>{
   g.save();g.translate(x,y);if(small)g.scale(.703,.703)
   const petals=(r:number,c:string,h=r)=>{
      for(let j=0;j<8;j++){
        g.rotate(Math.PI/4);dot(r,c,0,24,h)
      }
   }
   petals(14,blue?'#dcb863':'#a9c8a2',16)
   petals(12,'#fbe8b3',13)
   petals(6,blue?'#327384':'#d25c3c',9)
   dot(21,blue?'#844424':'#963321');dot(18,blue?'#ce672c':'#dc4f36')
   for(let j=0;j<6;j++){g.rotate(tau/6);dot(6,'#efb653',0,10)}
   dot(8,'#487864');dot(4,'#e3d587')
   g.restore()
 }
 // Coffers below the platform. The red framing meets at a green
 // rosette, shared by four boards. The five flowers vary in scale.
 box('#443126')
 for(let j=0;j<4;j++){
    g.save();g.translate(128,128);g.rotate(j*tau/4);g.translate(-128,-128)
    box('#251f17',0,0,256,17)
    box('#bd5231',0,0,256,12)
    box('#f7d88d',0,7,256,3)
    box('#e69a64',0,1,256,1)
    for(const x of [15,241]){
       box('#386651',x-12,0,24,16)
       box('#b0c68c',x-10,0,20,12)
       box('#2e7862',x-7,0,14,8)
    }
    line(62,62,128,128,11,'#356356')
    line(62,62,128,128,5,'#e9dc9c')
    flower(65,65)
    g.restore()
 }
 flower(128,128,false,true)
 for(const x of [0,256])for(const y of [0,256])flower(x,y,true,true)
 save()
 // Upper coffer with alternating orange-and-cream bands.
 box('#bd6233')
 for(const [k,w,c] of [[0,14,'#64372a'],[8,7,'#eeae6b'],[15,9,'#743125'],[21,7,'#f4cc87'],
    [28,6,'#784025'],[35,9,'#db8442']] as const){
   g.strokeStyle=c;g.lineWidth=w;g.strokeRect(k,k,256-k*2,256-k*2)
 }
 for(const x of [0,256])for(const y of [0,256])flower(x,y,true)
 g.save();g.translate(128,128);g.scale(1.9,1.9);flower(0,0,false,true);g.restore()
 save()
 // Paving follows a tight square grid, distinct from the split granite outside.
 box('#b7a696')
 for(let i=0;i<6;i++)for(let j=0;j<6;j++){
    const d=256/6,x=i*d,y=j*d,f=Math.floor(123+rand()*49)
    box('rgb('+f+','+(f-4)+','+(f-1)+')',x+.59,y+.59,d-1.18,d-1.18)
    line(x+1,y+1,x+1,y+d-.13,.9,'rgba(230,217,187,.66)')
    line(x+1,y+1,x+d-.31,y+1,.91,'rgba(35,28,19,.64)')
 }
 save()
 box('#a26941')
 for(let j=0;j<7;j++){
    const l=j*256/7
    for(let t=0;t<20;t++)line(t%2?0:256,l+rand()*32,t%2?256:0,l+rand()*35,2*rand(),'#61382428')
    line(0,l,256,l,2.5,'#452b1c')
    line(0,l+2,256,l+2,1,'#ecb47e')
 }
 for(const x of [0,245]){
   box('#824a2d',x,0,11,256)
   box('#5b3119',x+1,0,2,256)
 }
 save()
 // A pierced, alternating fret on the upper gallery.
 box('#542617')
 for(let j=0;j<4;j++)for(let i=0;i<4;i++){
    g.save();g.translate(32+i*64,32+j*64);g.rotate(Math.PI*.25)
    box('#a15a36',-19,-19,38,38)
    box('#ebbe76',-13,-13,26,26)
    box('#723a1d',-8,-8,16,16)
    g.restore()
 }
 save()
 g.lineWidth=1
}
