// 2003 Geunjeongjeon window details 105 and 107. One leaf has a
// three-way lattice, whereas the short transom has a diagonal weave.
export function hallWindows(g:CanvasRenderingContext2D,save:()=>void,red=false){
 function line(x:number,y:number,u:number,v:number,width:number,tone:string){
   g.beginPath();g.moveTo(x,y);g.lineTo(u,v)
   g.strokeStyle=tone;g.lineWidth=width;g.stroke()
 }
 function rect(x:number,y:number,w:number,h:number,color:string){
   g.fillStyle=color;g.fillRect(x,y,w,h)
 }
 const paper=g.createLinearGradient(0,0,21,256)
 paper.addColorStop(0,'#b6b098');paper.addColorStop(.43,'#efe8d8');paper.addColorStop(1,'#ccc7b2')
 const wash=(color:string|CanvasGradient)=>{
   g.fillStyle=color;g.fillRect(0,0,256,256)
 }
 const chisel=(x:number,y:number,u:number,v:number,d:number,k:number,palette:string[])=>{
    line(x+k,y+k*.76,u+k,v+k*.76,d*1.41,palette[0])
    line(x,y,u,v,d,palette[1])
    line(x-k*.74,y-k*.54,u-k*.74,v-k*.54,d*.323,palette[2])
 }
 const green=['#283f38','#4a8d77','#9fb59a'],sage=['#33342a','#859469','#bbc4a7']
 const old=red?['#7a2e21','#aa4332','#cd724d']:['#4c4032','#907959','#c6ae7a']
 // Two columns and one full vertical interval. Match the pitch and
 // shoulders of the near geometry even on a three-leaf corner light.
 wash(paper)
 for(const [offset,c] of [[.904,red?'#782d23':'#4a5443'],[0,red?'#bb513c':'#73935e']] as const){
   for(let i=-1;i<=3;i++)for(let j=-2;j<=2;j++){
      const x=i*128,y=(j+Math.abs(i%2)*.5)*256
      for(const [dx,dy] of [[0,256],[128,128],[128,-128]]){
         const angle=Math.atan2(dy,dx*Math.sqrt(3))
         g.save();g.translate(x+offset*3,y+offset*6);g.scale(1/Math.sqrt(3),1);g.rotate(angle)
         g.beginPath()
         const cut=[15,7,11,20,18,30,23,30,24,33,24,30,23,30,18,20,11,7,15]
         for(let k=0;k<cut.length;k++)g.lineTo(k*256/18,cut[k])
         for(let k=cut.length-1;k>=0;k--)g.lineTo(k*256/18,-cut[k])
         g.fillStyle=c;g.fill()
         if(!offset)line(0,0,256,0,6,red?'#d57850':'#789357')
         g.restore()
      }
      if(!offset){
         g.beginPath();g.ellipse(x,y,9,16,0,0,Math.PI*2);g.fillStyle=red?'#ed9a62':'#979363';g.fill()
      }
   }
 }
 save()
 for(const upper of [false,true]){
    wash(red?'#e2d3ae':upper?'#172a25':'#77705b')
    const frame=red?['#52271d','#8d3729','#ce654a']:upper?green:sage
    for(const s of [-1,1])for(let i=-10;i<21;i++){
       const m=upper?12:37,step=upper?41:69
       chisel(-28,i*step-28*m*s/14,284,i*step+284*m*s/14,upper?5:7,2,frame)
    }
    if(upper){
       for(let i=0;i<=8;i++)chisel(i*32,0,i*32,256,3.8,1,frame)
    }
    save()
 }
 // Four leaves per bay at Sajeongjeon. The central doors are
 // wider, with the same spacing of the vertical wooden bars.
 wash(paper)
 for(let j=0;j<8;j++)chisel(j*32+16,0,j*32+16,256,9.42,4.14,old)
 for(const y of [21,128,235])for(let i=-2;i<=2;i++)chisel(0,y+i*9,256,y+i*9,3.12,1.138,old)
 save()
 // Lower panels and their chamfered, blackened corner plates.
 for(const [light,dark,middle] of [['#749c7c','#244f44','#38725e'],['#d7bd90','#594231','#aa926a']]){
    wash(middle)
    for(const s of [0,1]){
       g.save();g.translate(256*s,256*s);g.rotate(s*Math.PI)
       for(const y of [43,222]){
         line(16,y,240,y,7,dark);line(16,y+6,240,y+6,4,light)
       }
       line(17,39,17,228,4,dark);line(20,42,20,228,3,light)
       g.fillStyle='#494335';g.beginPath();g.moveTo(0,0);g.lineTo(37,0);g.bezierCurveTo(31,29,12,18,0,64);g.fill()
       rect(7,9,4,7,'#968362')
       g.restore()
    }
    save()
 }
 // Repeat a two-column cast shadow on the paper, aligned to the actual
 // intersections. The sill and frame still receive the live shadow.
 wash('#fffdf7')
 for(let i=-1;i<=3;i++)for(let j=-1;j<=1;j++){
   const x=i*128+4,y=(j+Math.abs(i%2)*.5)*256+12
   for(const [dx,dy] of [[0,256],[128,128],[128,-128]]){
      g.save();g.translate(x,y);g.scale(1/Math.sqrt(3),1)
      for(let j=0;j<6;j++)line(0,0,dx*Math.sqrt(3),dy,95-10*j,'#5d574120')
      g.restore()
   }
 }
 save()
}
