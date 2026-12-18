import {tau} from '../plan'

// Subjects follow Gyeongbokgung Yeonggeon Ilgi, 1865. 11. 4. Draw every
// motif at load time, on a dark ground appropriate to a board ceiling.
export function ceilingPaintings(g:CanvasRenderingContext2D,save:()=>void,hex=false){
 const gold='#ffd76e',black='#261f22',lead='#fff0c0',red='#c9472a',blue='#4779ad',jade='#228b79',mint='#94c990',ochre='#db8a40'
 function trace(line:string,fill='',stroke=black,size=1.2){
    const a=new Path2D(line)
    if(fill){g.fillStyle=fill;g.fill(a)}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=size;g.stroke(a)}
 }
 function spot(x:number,y:number,w:number,h:number,c:string,r=0,s=''){
   g.beginPath();g.ellipse(x,y,w,h,r,0,tau)
   g.fillStyle=c;g.fill()
   if(s){g.strokeStyle=s;g.lineWidth=.9;g.stroke()}
 }
 function at(x:number,y:number,scale:number,angle:number,draw:()=>void){
    g.save();g.translate(x,y);g.rotate(angle);g.scale(scale,scale);draw();g.restore()
 }
 function vapour(x:number,y:number,i:number){
   const c=[ochre,blue,jade,red][i%4]
   at(x,y,.72+i%3*.13,(i%5-2)*.22,()=>{
     trace('M-27 0 C-8 5 -20 -14 -6 -8 C3 -20 14 -8 12 -5 C31 -2 14 12 7 6 C1 14 -6 12 -9 7 Q-20 7 -27 0Z',c,lead,1.43)
     trace('M-20 3 Q-10 8 -9 0 C-8 -10 7 -7 4 0 C2 4 -5 3 -3 -1 M6 2 Q11 -3 13 1','',i%2?mint:gold,2)
   })
 }
 function field(){
   g.lineJoin='round';g.lineCap='round'
   g.fillStyle=black;g.fillRect(0,0,256,256)
   for(let j=0;j<2;j++)at(128,128,1,Math.PI*j,()=>{
      for(const [i,[x,y]] of [[-98,-109],[-51,-95],[6,-112],[82,-109],[102,-68],[83,-28],[-102,-31],[-31,-7]].entries())vapour(x,y,i)
   })
 }
 function eye(x:number,y:number){
   spot(x,y,3.74,3.4,lead,0,black);spot(x+.84,y,2.033,2.117,black);spot(x+1.38,y-1,.75,.74,lead)
 }
 function wing(){
   for(let i=0;i<10;i++){
      at(7,6-i*1.65,.714+i*.033,-.722+i*.092,()=>{
         trace('M-4 -1 Q32 -4 48 -59 C53 -24 24 8 -4 6Z',i%2?mint:jade,black)
         trace('M1 2 Q15 0 20 -9','',lead,1.8)
      })
   }
   for(let j=0;j<7;j++)spot(12+4*j,-4-j*j*.43,8.6,3.44,j%2?red:gold,-1.3+j*.119,black)
 }
 function phoenix(c:string){
    for(let j=0;j<5;j++){
      at(-16,3,.78+j*.055,j*.21-.51,()=>{
         const tail='M1 -1 Q-12 16 -30 -2 Q-43 -15 -48 -30 C-65 -65 -83 -56 -92 -40 Q-84 -47 -80 -32 Q-65 -57 -51 -16 C-31 27 -14 32 1 11Z'
         trace(tail,[red,mint,ochre,blue,jade][j],gold,1.44)
         trace('M-22 11 Q-37 6 -49 -23 T-78 -48','',lead,1.1)
      })
    }
    at(-2,-2,.978,-.16,wing)
    g.save();g.scale(1,-1);at(-4,-3,1,-.4,wing);g.restore()
    spot(-1,1,21,12,c,-.39,gold)
    for(let i=-16;i<9;i+=6)trace('M'+i+' 0 q3 9 9 2','',lead,1.72)
    trace('M6 -3 C10 -23 31 -20 37 -2 C43 18 61 15 54 3 Q41 8 45 -6 C47 -12 57 -17 62 -9 C75 12 60 24 47 22 C29 20 33 -12 22 -11 L14 0Z',c,gold,1.8)
    trace('M48 -4 Q36 -12 38 -24 L48 -16 L51 -30 L55 -17 L64 -26 Q64 -11 55 -7Z',red,gold)
    trace('M59 -6 Q74 -5 71 5 L59 1Z',gold)
    eye(54,-4)
 }
 function turtle(glyph:boolean,c:string){
    trace('M-69 9 Q-97 18 -93 -9 Q-87 3 -60 -6 M47 11 Q76 15 67 -6 C60 -33 76 -41 88 -26 Q104 -17 87 -11 L78 -17 Q87 24 48 21Z',c,lead,1.7)
    eye(83,-26)
    for(const x of [-35,35])for(const y of [-1,1])at(x,19*y,.83,y>0?0:Math.PI,()=>{
       trace('M-12 -4 L13 -8 Q23 12 33 17 L11 15 L14 21 L6 16 L1 22 Q-9 12 -12 -4Z',mint,lead)
       for(let i=0;i<3;i++)spot(i*6+2,16,1.9,5,gold,-.14)
    })
    spot(-4,0,62,32,ochre,0,lead)
    spot(-4,0,57,29,c,0,gold)
    for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){
       if(Math.abs(i)+Math.abs(j)>2)continue
       at(i*20-4,j*16+i%2*3,.97,0,()=>{
         trace('M-10 -3 L0 -8 L10 -3 L10 4 L0 8 L-10 4Z',i%2?jade:mint,gold)
       })
    }
    if(glyph){
      trace('M-27 -24 H10 L18 -16 V16 H-27Z',lead,black)
      for(let i=0;i<3;i++)for(let j=0;j<3;j++){
        const n=[4,9,2,3,5,7,8,1,6][i*3+j]
        for(let k=0;k<n;k++)spot(i*13-21+(k%3)*2.7,j*11-18+Math.floor(k/3)*2.8,1.13,1.13,n%2?black:red)
      }
    }
 }
 function crest(){
    trace('M52 -12 Q43 -26 18 -25 L30 -31 L14 -41 L33 -39 L24 -56 Q39 -38 54 -27Z',ochre,gold)
    trace('M52 -28 Q33 -55 57 -61 Q48 -51 58 -35 M44 -33 L32 -48','',gold,2.7)
 }
 function dragon(c:string){
    const wave='M-83 -30 C-66 -46 -36 -14 -70 4 C-86 16 -85 37 -55 33 C-24 31 -6 -16 -40 -15 C-60 -14 -32 27 4 26 C38 26 13 -32 52 -24'
    trace(wave,'',black,18);trace(wave,'',gold,16);trace(wave,'',c,11)
    trace(wave,'',mint,2.5)
    for(const [x,y,a] of [[-74,9,2.29],[-17,18,2.65],[21,11,.38],[22,-11,-1.72]]){
      at(x,y,.751,a,()=>{
        trace('M-5 1 L2 -6 L18 5 L34 -5','',gold,5)
        for(const t of [-1,0,1])trace('M34 -5 L41 '+(t*8-4)+' l7 -2','',lead,2.88)
      })
    }
    crest()
    trace('M34 -21 L54 -36 L74 -31 L84 -21 L72 -13 L58 -15 L72 2 L58 0 L49 -15 L37 -12Z',c,gold,1.74)
    trace('M70 -19 Q84 -27 94 -11 T110 -15 M63 -11 Q95 11 73 24 M49 -12 L54 4','',lead,1.66)
    eye(61,-25)
 }
 function steed(c:string,horn:boolean){
    trace('M-44 -4 C-76 -47 -89 8 -101 -21 Q-105 -2 -91 6 L-103 7 Q-95 32 -70 12 T-44 10Z',horn?red:blue,gold,1.96)
    for(const [j,[x,y]] of [[-24,-6],[14,0],[-27,8],[32,-4]].entries()){
       at(x,y,1,j%2?-.53:.75,()=>{
          trace('M-5 4 H10 L13 18 L27 33 L21 44 L17 35 L3 24Z',j<2?ochre:c,black)
          trace('M19 35 L27 33 L29 39 L21 45Z',black,lead)
       })
    }
    if(horn)crest()
    trace('M-46 12 Q-70 -30 -30 -20 Q4 -11 22 -24 Q26 -48 55 -35 L73 -25 L84 -13 L79 -8 L57 -17 Q49 -4 42 8 Q24 23 3 16 Q-27 6 -46 12Z',c,gold,1.3)
    for(let i=0;i<5;i++)trace('M'+(34+i*4)+' -34 q-4 -5 -11 -14','',red,3.386)
    if(horn){
      for(let i=-3;i<4;i++)for(let j=0;j<2;j++)spot(i*11-3,9*j-9,3.11,2.772,gold)
    }else{
      trace('M-19 -11 V-37 L9 -42 L17 -12Z',lead,ochre,1.33)
      for(const [x,y] of [[-6,-28],[-13,-22],[1,-32],[8,-21],[-1,-19]]){
         spot(x,y,2.019,2.2,black)
      }
    }
    eye(60,-25)
 }
 const pairs:[(color:string)=>void,string,string][]=[
   [phoenix,red,blue],[c=>turtle(true,c),jade,jade],[c=>steed(c,false),mint,lead],
   [dragon,ochre,jade],[c=>turtle(false,c),jade,mint],[c=>steed(c,true),ochre,mint]
 ]
 for(const [paint,c1,c2] of pairs){
    g.save();field()
    if(hex&&paint===dragon){
       // Jondeokjeong, 2010 survey p.124. The intertwined heads turn
       // inwards to the single flaming jewel in the hexagonal ceiling.
       for(let j=0;j<2;j++)at(128,128,1,Math.PI*j,()=>{
          at(-16,-40,.694,.976,()=>dragon(j?ochre:blue))
          trace('M6 1 Q13 -3 18 -11 Q14 -8 13 -18 Q22 -5 25 -9 Q21 3 6 5',red,gold)
       })
       spot(128,128,11,11,red,0,gold);spot(126,124,4,3,lead)
    }else{
       at(128,72,.92,-.192,()=>paint(c1))
       at(128,184,.92,Math.PI-.192,()=>paint(c2))
       g.strokeStyle=ochre;g.lineWidth=2.5;g.strokeRect(3,3,250,250)
    }
    g.restore();save()
 }
}
