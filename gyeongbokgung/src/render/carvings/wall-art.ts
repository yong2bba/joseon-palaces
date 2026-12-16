import {Cut} from './cut'
const {sin,cos,PI}=Math
type Ctx=CanvasRenderingContext2D

// Red patterned bricks set into lime mortar. All cells use the same
// 256 square; rotations and mouldings belong to the individual wall.
function laid(c:Cut,code:string|Path2D,width:number){
   c.line(code,74,width+4)
   c.line(code,143,width)
   c.line(code,189,width-2.27)
}
function diaper(c:Cut,diamond:boolean){
   const g=c.g
   g.translate(128,128);g.rotate(-PI/4)
   const s=128*Math.SQRT2
   const scale=s/256
   g.scale(scale*.666667,scale*.666667)
   for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){
      g.save();g.translate(256*j,256*k)
      if(diamond)laid(c,'M-98 -98H98V98H-98Z M-65 -65H65V65H-65Z M-26 -26H26V26H-26Z',22)
      else{
         for(let i=0;i<4;i++){
            laid(c,'M0 15V-72H-118 M-43 -118H-118 M-42 -26V-72 M-88 -37V-112',23)
            g.rotate(PI/2)
         }
         laid(c,'M-128 -128V128H128',22)
      }
      g.restore()
   }
}
function honeycomb(c:Cut,blossom:boolean){
   const g=c.g
   for(let j=-1;j<=4;j++)for(let i=-1;i<=2;i++){
      const x=128*i+64*(Math.abs(j)%2),y=64*j
      g.save();g.translate(x,y)
      const ring=(r:number)=>{
         const p=new Path2D()
         for(let k=0;k<6;k++){
            const a=k*PI/3
            p.lineTo(r*sin(a)*1.299,r*cos(a))
         }
         p.closePath()
         return p
      }
      if(blossom){
         c.plate(ring(42),193,3,84)
         c.plate(ring(35),52)
         for(let j=0;j<3;j++){
            g.rotate(PI*2/3)
            c.oval(0,-11.8,6.4,10,177,.27,2,72)
         }
         c.oval(0,0,5,5,202,0,2,73)
      }else {
         c.plate(ring(41),189,3,72)
         c.plate(ring(31),63)
         c.plate(ring(23),185,2,72)
         c.plate(ring(14),69)
      }
      g.restore()
   }
}
function seal(c:Cut,right:boolean){
   laid(c,'M11 11H245V245H11Z',16)
   if(right){
      laid(c,'M34 35H222V54H176V73H219V113H195V94H177V119H150V78H167 M121 35V128 M96 53H36V85H75V113H39 M93 73V129H53V151H35 M83 151H128V167H90V203H39V222H121V192H150V222H221V187H175 M219 136H153V166H218 M46 182H63',13)
   }else{
      laid(c,'M43 52H212 M124 33V80 M33 79H220V130H135V108H184 M39 105H102V127H36V148H214 M83 159V201H45V165H118V220H37 M136 162H218 M157 183V207 M201 166V221H155',14)
   }
}
function band(c:Cut){
   const g=c.g
   for(let j=-1;j<3;j++){
      g.save();g.translate(j*128,0)
      laid(c,'M-4 196H94V148H20V94H78V58H-1 M94 196H135 M-5 29H110V119H50 M-4 225H128',14)
      g.restore()
   }
}
function sprig(c:Cut){
   const g=c.g
   laid(c,'M14 6H244V250H14Z',12)
   c.line('M107 251 Q164 203 126 165 Q90 120 166 89 L152 39 M140 207 L151 166 L203 119 M108 238L90 185L61 163 M129 152L108 128L54 109 M133 112 L104 76',156,9)
   for(const [x,y,s] of [[163,36,1],[205,117,.68],[61,161,.63],[55,110,.69],[96,68,.63],[146,144,1.33],[178,176,.48],[91,196,.47]]){
      g.save();g.translate(x,y);g.scale(1.49*s,s*.88)
      for(let j=0;j<5;j++){
         g.rotate(PI*.4);c.oval(0,-12,7,11,186,0,2,102)
      }
      c.oval(0,0,6,6,95);g.restore()
   }
}

export const wallArt=[false,true].map(letters=>(g:Ctx)=>{
   const c=new Cut(g)
   g.lineCap='square';g.lineJoin='miter'
   g.fillStyle=c.ink(58);g.fillRect(0,0,512,512)
   for(let j=0;j<4;j++){
      g.save()
      g.translate((j%2)*256,(j>>1)*256)
      g.beginPath();g.rect(0,0,256,256);g.clip()
      if(letters){
         if(j<2)seal(c,!!j)
         else if(j===2)band(c)
         else sprig(c)
      }else if(j<2)diaper(c,!!j)
      else honeycomb(c,j===3)
      g.restore()
   }
})
