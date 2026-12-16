// Shallow relief. Offset chisel lines leave a lit lip and a dark groove.
// Two birds, one inverted around the centre, follow one another's tails.
export function stoneReliefs(g:CanvasRenderingContext2D,save:()=>void){
 function raised(path:string,width:number,tone:string,solid=false){
   const d=new Path2D(path)
   g.save()
   g.translate(1.25,2)
   g.lineWidth=width+1.96;g.strokeStyle='#796d5e';g.stroke(d)
   g.translate(-2.67,-3.6)
   g.lineWidth=width+1.18;g.strokeStyle='#fffdf4';g.stroke(d)
   g.restore()
   if(solid){g.fillStyle=tone;g.fill(d)}
   g.strokeStyle=tone;g.lineWidth=width;g.stroke(d)
 }
 function inset(x:number,y:number,u:number,v:number){
   raised('M'+x+' '+y+' H'+(x+u)+' V'+(y+v)+' H'+x+'Z',4,'#ebe6df')
 }
 g.save();g.lineCap='round';g.lineJoin='round'
 g.fillStyle='#ddd7cd';g.fillRect(0,0,256,256)
 g.fillStyle='#bab4a9';g.fillRect(12,12,232,232)
 inset(5,5,246,246);inset(12,12,232,232)
 g.translate(128,128)
 raised('M-7 0a7 7 0 1 0 14 0a7 7 0 1 0 -14 0',1.8,'#faf5ed',true)
 for(let i=0;i<2;i++){
   g.rotate(Math.PI)
   raised('M-82 -11 C-125 -39 -95 -93 -62 -104 C-46 -111 -28 -101 -38 -91 C-43 -84 -54 -85 -52 -96 C-80 -93 -101 -62 -81 -34',3.1,'#dfd9d0')
   raised('M-69 -9 C-115 -75 -17 -83 -13 -64 C-8 -49 -22 -42 -29 -53 Q-36 -64 -23 -62',4.2,'#f0e8df')
   raised('M-81 -20 C-86 -53 -57 -72 -43 -62 C-31 -52 -44 -38 -53 -46 Q-60 -52 -49 -54',3.6,'#ebe5dc')
   raised('M-47 9 Q-12 -14 -48 -39 Q-54 -22 -63 -14',5,'#ebe6df',true)
   raised('M-41 17 Q-18 -3 -22 -26 Q-30 -25 -38 -17',3,'#dfddd7')
   raised('M-79 -27 C-84 -6 -71 23 -45 25 C-31 28 -15 26 -11 39 C-36 38 -26 54 -53 44 C-74 39 -93 14 -84 -25 Z',4,'#eee7de',true)
   raised('M-43 28 Q-32 32 -21 29 Q-5 29 -12 42 Q-18 50 -27 43 Q-34 36 -41 39',3,'#eae3d9',true)
   raised('M-15 33 L-1 29 L-12 40',2,'#efebe6',true)
   raised('M-25 34 L-23 34',1.6,'#625a4e')
   raised('M-29 29 C-42 11 -48 16 -58 13 M-32 32 C-52 19 -63 36 -73 15',1.5,'#fefbf0')
   for(let j=0;j<4;j++)raised('M-72 '+(6+j*6)+' Q-106 '+(-9+j*11)+' -103 '+(-26+j*17),3.35,'#e5ded5')
   raised('M-74 31 Q-93 30 -91 39 Q-80 61 -68 45',3,'#ded8ce')
   raised('M-108 -66 C-95 -115 -111 -86 -108 -107 Q-90 -100 -79 -108',3,'#ddd9d2')
   raised('M11 -57 C-38 -76 1 -114 9 -101 Q19 -92 6 -87 Q0 -86 3 -93',3.4,'#e1dace')
   raised('M16 -21 Q12 -36 41 -26 Q54 -16 30 -13',2.6,'#eae5dd')
 }
 g.restore();g.fillStyle='#e7e0d340';g.fillRect(0,0,256,256);save()
 g.save();g.lineCap='round';g.lineJoin='round'
 g.fillStyle='#e7e2dc';g.fillRect(0,0,256,256)
 // Repeats over one short section of a riser, with a flattened aspect ratio.
 g.scale(1,5.12)
 g.fillStyle='#b5afa4';g.fillRect(0,6,256,38)
 for(const y of [5,45])raised('M0 '+y+'H256',1.6,'#ded7ca')
 for(let i=0;i<4;i++){
    g.save();g.translate(64*i,25);g.scale(1,i%2?-1:1)
    raised('M0 0 C13 -19 55 -19 64 0 M6 -6 C17 -17 48 -15 47 1 C46 15 17 11 25 -1 Q27 -7 35 -3',2.6,'#ddd6ca')
    raised('M1 0 Q15 -9 21 2 Q18 12 2 1',1.8,'#e6dfd4',true)
    g.restore()
 }
 g.restore();g.fillStyle='#e7e0d354';g.fillRect(0,0,256,256);save()
}

// 2003 Geunjeongjeon window details 105 and 107. One leaf has a
// three-way lattice, whereas the short transom has a diagonal weave.
export function hallWindows(g:CanvasRenderingContext2D,save:()=>void){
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
 const old=['#4c4032','#907959','#c6ae7a']
 wash(paper)
 for(const s of [-1,1])for(let i=-4;i<18;i++){
   chisel(-32,256*i/13-128*s/13,288,256*i/13+128*s*9/13,3.46,1.91,green)
 }
 for(let j=0;j<=8;j++){
    chisel(j*32,-4,j*32,260,5.22,2.41,green)
    for(let i=-1;i<=13;i++){
      const y=(i+(j%2)*.5)*256/13,x=j*32
      rect(x-4,y-2,8,4,'#57866e')
      rect(x-1.5,y-.86,3,1.72,'#c2b586')
    }
 }
 save()
 for(const upper of [false,true]){
    wash(upper?'#172a25':'#77705b')
    const frame=upper?green:sage
    for(const s of [-1,1])for(let i=-10;i<21;i++){
       const m=upper?18:29,step=upper?34:46
       chisel(-28,i*step-28*m*s/14,284,i*step+284*m*s/14,upper?5:6,2,frame)
    }
    if(upper){
       for(let i=0;i<=8;i++)chisel(i*32,0,i*32,256,3.8,1,green)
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
}
