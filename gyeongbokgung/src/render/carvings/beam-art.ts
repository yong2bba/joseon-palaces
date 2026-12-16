// Painted faces of the projecting members. Green and white lines follow
// the cut edge of the timber, not the bounding rectangle of a whole bay.
export function beamArt(g:CanvasRenderingContext2D,finish:()=>void){
   const ink='#122f2b',leaf='#2d775d',jade='#62bb99',white='#e3e7ce'
   const red='#ae3527',brick='#7b2e1f',ocher='#f69757',dark='#431e15'
   const fill=(colour:string,x=0,y=0,w=256,h=256)=>{
      g.fillStyle=colour;g.fillRect(x,y,w,h)
   }
   function curve(colour:string,w:number,d:string){
      g.lineJoin='round';g.lineCap='round';g.strokeStyle=colour;g.lineWidth=w;g.stroke(new Path2D(d))
   }
   function out(d:string){
      curve(ink,23,d)
      curve(jade,15,d)
      curve(white,4,d)
   }
   function mirror(d:()=>void){
      g.save();d();g.translate(256,0);g.scale(-1,1);d();g.restore()
   }
   // Exposed lower arris, viewed between two ends of the cheomcha.
   fill(brick)
   mirror(()=>{
      fill(dark,0,0,14);fill(red,14,0,46);fill('#f37959',60,0,63)
   })
   fill(white,108,0,40);finish()

   // The cloud curl at the root of a salmi. The side follows the
   // horizontal grain while the bottom returns into the next piece.
   fill(brick)
   fill('#5a3021',0,0,256,53)
   out('M0 162Q55 232 89 125C104 62 51 32 34 92Q29 139 68 114')
   out('M19 250 Q81 264 103 144 C121 61 169 40 190 91 C217 161 148 195 139 130 Q137 107 162 110')
   out('M126 56C165 4 193 25 220 40Q235 46 256 23')
   out('M121 174 Q154 244 205 172Q228 136 259 145')
   finish()

   // Curving green edge over three colours of the cheomcha.
   fill('#174e41');fill('#548269',0,30,256,131)
   fill('#254939',0,197,256,59);fill(ink,0,167,256,39)
   fill(red,0,207,256,29);fill(ocher,0,235,256,6)
   fill(white,0,241,256,6);fill('#60312c',0,248,256,8)
   mirror(()=>{
      out('M5 86 Q39 16 73 86 Q90 130 45 144 Q21 138 34 103 L51 101')
      curve(white,5,'M11 22H100')
   })
   finish()

   // Trapezoidal small block. A fine cloud sits below the lip.
   fill(ink);fill(leaf,7,11,242,232);fill(white,11,13,234,224)
   fill(jade,18,19,220,205);fill(ink,34,36,188,156)
   fill('#24624d',39,44,178,141)
   mirror(()=>{
      curve(ink,18,'M57 157Q64 72 120 127L123 152')
      curve(jade,11,'M57 152Q63 69 115 124L124 155')
      curve(jade,10,'M59 106Q83 63 128 62')
   })
   finish()

   // End of a 쇠서. Small four-lobed mark inside the pale border.
   fill(ink);fill(jade,8,8,240,240);fill(white,18,17,220,222)
   fill(leaf,27,26,202,204)
   mirror(()=>{
      const d='M141 128Q69 8 38 34Q13 60 63 111L89 128Q11 197 42 222Q68 249 141 128Z'
      g.fillStyle=white;g.fill(new Path2D(d))
      curve(dark,6,d)
      curve(red,9,'M64 67L110 128L69 187')
   })
   for(const [r,col] of [[32,ink],[25,ocher],[18,white],[10,red]] as const){
      g.beginPath();g.arc(128,128,r,0,Math.PI*2);g.fillStyle=col;g.fill()
   }
   finish()
   
   fill('#7e3831')
   mirror(()=>{
      const rim='M25 262Q45 238 43 203Q42 166 69 157Q105 144 125 83'
      curve(red,40,rim);curve(ink,27,rim);curve(leaf,19,rim);curve(jade,10,rim);curve(white,2,rim)
      const apex='M130 54Q120 26 112 43Q101 75 128 60'
      curve(ink,22,apex);curve(jade,10,apex)
      curve(white,3,apex)
      for(const d of [
         'M129 181Q125 133 108 158Q101 174 130 169',
         'M130 176Q91 161 78 189Q71 210 95 197',
         'M128 201Q78 225 112 247Q131 259 124 216'
      ]){
         curve(ink,17,d);curve(jade,12,d);curve(white,3,d)
      }
   })
   finish()
   fill('#156354')
   mirror(()=>{
      const rim='M27 262Q36 182 55 165Q112 141 128 38'
      curve(dark,30,rim);curve('#dab585',14,rim);curve(ink,6,rim)
      for(const p of ['M131 250Q59 246 82 205Q113 190 106 223Q84 227 87 215',
          'M124 245Q128 173 86 193','M133 202Q138 168 111 178Q103 161 120 156Q136 147 128 126']){
         curve(ink,15,p);curve('#6cbd8d',8,p)
      }
   })
   finish()
}

// Front ends of the lower circular rafters. The short pointed petal
// turns inward and the pale edge remains continuous round its tip.
export function rafterFlower(g:CanvasRenderingContext2D){
   g.save()
   g.fillStyle='#27634e';g.fillRect(0,0,256,256)
   g.translate(128,128)
   const disk=(r:number,c:string)=>{
      g.beginPath();g.arc(0,0,r,0,2*Math.PI);g.fillStyle=c;g.fill()
   }
   for(let j=0;j<8;j++){
      g.rotate(Math.PI/4)
      for(const [k,c] of [[1,'#f9e4ba'],[.83,'#ea9871'],[.682,'#bc3a30']] as const){
         g.save()
         g.translate(0,-31);g.scale(k,k)
         g.fillStyle=c
         g.fill(new Path2D('M-20 3 Q-46 -20 -32 -40 Q-26 -55 0 -79 Q26 -55 32 -40 Q46 -20 20 3 Z'))
         g.restore()
      }
      g.strokeStyle='#e77954';g.lineWidth=3.7
      g.stroke(new Path2D('M-12 -48 Q-18 -61 0 -73 Q20 -55 12 -48'))
   }
   disk(50,'#184333');disk(44,'#e7e4bf');disk(40,'#63ad90');disk(33,'#26805c')
   disk(26,'#5fb799')
   g.restore()
}

// Two lobes repeat around each half of the cylinder. Along the axis,
// the scroll, blue bands and stepped collar occupy the outer third.
export function rafterBand(g:CanvasRenderingContext2D){
   g.save()
   g.lineCap='round';g.lineJoin='round'
   const strip=(y:number,h:number,c:string)=>{g.fillStyle=c;g.fillRect(0,y,256,h)}
   strip(0,256,'#467c59')
   const path=(d:string,c:string,w:number)=>{
      g.strokeStyle=c;g.lineWidth=w;g.stroke(new Path2D(d))
   }
   for(let k=0;k<2;k++){
      g.save()
      if(!k){g.translate(0,256);g.scale(1,-1)}
      const t=k?.467:.641
      g.scale(1,t)
      strip(0,85,'#152c2c')
      strip(3,26,'#56a785')
      strip(23,35,'#245340')
      strip(60,10,'#cf754b')
      strip(63,4,'#e9be70')
      strip(71,4,'#182f29')
      strip(78,6,'#65ae7b')
      for(let j=0;j<2;j++){
         g.save();g.translate(64+128*j,0)
         for(const s of [-1,1]){
            g.save();g.scale(s,1)
            for(const [w,c] of [[16,'#102721'],[12,'#d6cb9c'],[10,'#5d79aa'],[4,'#324c89']] as const)
               path('M0 60 C25 61 40 59 69 45',c,w)
            const scroll='M-1 48 Q5 26 18 17 C34 5 59 8 54 19 Q51 26 39 22 C30 19 34 13 43 15'
            for(const [w,c] of [[14,'#0f302c'],[10,'#75c9a6'],[3,'#d0e1bf']] as const)path(scroll,c,w)
            path('M6 40 Q28 32 36 27 C50 35 39 44 3 49','#142529',9)
            path('M6 40 Q28 32 36 27 C50 35 39 44 3 49','#e9d4ae',5)
            path('M5 42 Q30 36 36 30 C43 36 28 43 3 47','#cb594b',4)
            g.restore()
         }
         path('M0 24 C-9 37 -15 41 0 53 C15 41 9 37 0 24','#142b2e',7)
         path('M0 27 C-8 37 -12 41 0 52 C12 41 8 37 0 27','#e5c17c',3)
         g.restore()
      }
      g.restore()
   }
   g.restore()
}
