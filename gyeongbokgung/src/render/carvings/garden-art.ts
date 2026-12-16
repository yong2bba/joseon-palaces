import {Cut} from './cut'
import {animalStamp} from './clay-animals'

const {PI,sin,cos}=Math
type Ctx=CanvasRenderingContext2D

// Central panels are lime mortar with ridges of fired clay. Stems and
// rocks are composed in the vertical 256 × 336 field of each tablet.
export function leaves(c:Cut,x:number,y:number,a:number,r:number,n:number){
   const g=c.g
   g.save();g.translate(x,y);g.rotate(a)
   for(let i=0;i<n;i++){
      g.save();g.rotate((i-(n-1)*.5)*.514)
      const w=r*(.883+.153*cos(i*8))
      const p=new Path2D()
      p.moveTo(0,0);p.quadraticCurveTo(w*.391,-w*.384,w,w*.132)
      p.quadraticCurveTo(w*.63,w*.124,0,0)
      c.plate(p,169,1.5,93)
      c.line('M0 0 Q'+(w*.382)+' '+(-w*.119)+' '+(w*.803)+' 0',216,2)
      g.restore()
   }
   g.restore()
}
function hill(c:Cut,x:number,y:number,r:number){
   const g=c.g
   g.save();g.translate(x,y);g.scale(r,r)
   c.plate('M-112 101 L-96 25Q-60 19 -23 -27T53 -37L103 88Z',168,3)
   for(let i=0;i<8;i++){
      g.save();g.translate(0,i*8-14)
      c.line('M-99 54 Q-77 33 -39 3 T26 -21 L54 -3 L74 14',110,3.7)
      c.line('M-96 59 Q-72 34 -36 10 T25 -14 L54 2',203,2.4)
      g.restore()
   }
   g.restore()
}
function bamboo(c:Cut,herb:boolean){
   const g=c.g
   for(let i=0;i<2;i++){
      const x=i?135:104,a=i?.109:.024,y=herb?282:267
      g.save();g.translate(x,y);g.rotate(a)
      const d=(y-29)/3
      for(let k=0;k<3;k++){
         const h=-k*d
         const stalk='M-9 '+h+'q3 -36 -1 '+(-d)+' h21 q-3 37 -2 '+d+'Z'
         c.plate(stalk,154,1.6,81)
         c.line('M-3 '+(h-2)+'l-1 '+(-d+6),204,3.6)
         c.oval(0,h-d,12.5,5,203,0,2.1)
      }
      g.restore()
   }
   c.line('M121 254L130 274L177 291 M17 303Q58 243 142 289',157,6)
   c.line('M102 180L64 130L27 117 M161 109L194 84L212 94 M109 101L70 107L35 98 M119 241L186 209 L212 174',180,5.3)
   for(const [x,y,a,w,n] of [[103,30,2.548,53,4],[160,29,.538,56,5],[192,85,.904,47,5],[53,103,2.091,45,4],
           [71,138,2.04,48,4],[176,214,-.7,52,4],[125,219,2.619,42,4]])
      leaves(c,x,y,a,w,n)
   hill(c,57,herb?286:263,1.155)
   if(herb){
      for(const [x,y] of [[183,286],[222,277],[198,258]]){
         c.line('M190 332L'+x+' '+y,182,7)
         c.flower(x,y,18,4)
      }
   }else leaves(c,188,331,-1.586,82,5)
}

function plum(c:Cut){
   c.plate('M241 252 Q222 278 187 271L151 249 L78 241 Q30 263 13 237L12 219L85 206L153 216L227 181L249 194Z',157,2)
   c.line('M16 231Q48 214 98 225T235 201 M14 241Q59 221 115 238T229 211',111,3)
   c.line('M28 338Q104 262 212 309L224 249 M123 290L152 253 M220 246L242 196',168,7)
   for(const [x,h] of [[36,38],[76,59],[104,17],[150,34],[186,13],[219,39]]){
      const p='M'+x+' 214q-9 -39 0 -123t0 '+(h-91)
      c.line(p,172,7)
      const len=195-h
      for(let k=0;k<len/19;k++){
         const y=h+10+k*19,a=k%2===0?-1:1
         const u=x+4*cos((y-h)*.037)+9*a
         c.line('M'+x+' '+y+'l'+(u-x)+' -6',168,2.8)
         c.flower(u,y-8,7.1+1.8*sin(x*y),5)
      }
   }
   c.oval(75,42,19,9,178,.392,2)
   c.oval(88,39,7,7,213)
   c.plate('M84 42L54 12L38 8L66 46Z M92 39L108 42L93 45Z',203)
   c.oval(89,39,1.7,1.7,92)
   hill(c,234,305,.815)
   for(const [x,y] of [[19,304],[83,288],[121,291],[101,319]])leaves(c,x,y,-1.424,32,5)
}

function deer(c:Cut,x:number,y:number,k:number){
   const g=c.g
   g.save();g.translate(x,y);g.scale(k,k)
   for(const [u,v] of [[-27,4],[-19,-2],[16,1],[23,-2]]){
      c.line('M'+u+' 3L'+(u+v*2)+' 21L'+(u+v)+' 39l5 2',191,5.8)
   }
   c.plate('M-27 12Q-36 -7 -23 -14 Q-10 -19 13 -10Q33 -12 39 -39L48 -38Q41 -12 33 4Q22 10 3 7Z',184,2)
   c.plate('M-22 -9L-39 -17Q-40 -5 -24 -3Z M28 -42L44 -36L38 -51Z',201)
   c.line('M45 -42L39 -65L43 -75 M40 -58L30 -63L32 -74 M48 -42L51 -67L58 -73',209,3.4)
   c.oval(49,-38,14,8,227,.191,1.6)
   c.oval(48,-41,2,2,91)
   for(let j=0;j<5;j++)c.oval(-18+j*7,-9+j%2*5,1.9,2.1,122)
   g.restore()
}
function pine(c:Cut,herb:boolean){
   const g=c.g
   c.plate('M84 328Q150 291 103 221Q66 163 123 104L148 100Q103 160 150 234L173 309L191 328Z',156,2)
   for(let i=0;i<6;i++){
      g.save();g.translate(i*5,0)
      c.line('M132 310Q127 258 103 211Q74 161 119 103',111,3.7)
      c.line('M134 309Q130 257 106 210Q78 162 122 104',198,2)
      g.restore()
   }
   for(const code of ['M122 140L147 92L218 44 M146 96L120 42L98 35','M102 153L69 121L11 135 M65 113L79 54L42 39',
         'M111 126L182 120L200 177 M202 175L225 192 M187 145L220 97']){
      c.line(code,123,14);c.line(code,171,9)
   }
   for(const [x,y] of [[49,116],[72,88],[88,65],[48,49],[38,74],[98,44],[122,65],[158,49],[201,30],
         [211,62],[193,88],[165,100],[210,109],[193,170],[228,179],[27,151]]){
      for(let j=0;j<4;j++){
         const u=x+13*cos(j*4),v=y+11*sin(j*4)
         c.oval(u,v,18,11,154,j*.372,2)
         for(let k=-2;k<=2;k++)c.line('M'+u+' '+(v+8)+'l'+(7*k)+' -15',193,2.7)
      }
   }
   hill(c,119,310,1.197)
   deer(c,65,268,.917)
   if(herb)for(const [x,y] of [[23,304],[176,263],[222,246]]){
      c.line('M'+x+' 323l-3 '+(y-324),156,8)
      c.flower(x,y,16,5)
   }
   else leaves(c,201,328,-1.321,82,5)
}

function flowers(c:Cut,chrysanthemum:boolean,fly:boolean){
   const g=c.g
   const heads=chrysanthemum?[[116,50],[57,106],[177,39],[213,93],[149,131],[79,171],[52,216]]:
         [[144,33],[178,65],[72,76],[129,98],[94,138],[175,143],[128,206]]
   for(const [j,[x,y]] of heads.entries()){
      const u=chrysanthemum?155:102
      const p='M'+u+' 309Q'+(x*1.134)+' '+(y+89)+' '+x+' '+y
      c.line(p,130,9);c.line(p,194,4)
      for(const side of [-1,1]){
         g.save();g.translate(x,y+22);g.scale(side,1)
         c.plate('M0 9Q11 -6 31 -4L25 3L43 8L29 13L41 26Q8 31 0 9Z',156,2)
         c.line('M0 9L32 13',211,2.6)
         g.restore()
      }
      if(chrysanthemum){
         for(let k=0;k<15;k++){
            const a=2*PI*k/15
            c.oval(x+14*cos(a),y+14*sin(a),14,4.4,179,a+.281,1.6,106)
         }
         c.oval(x,y,9,9,211)
      }else c.flower(x,y,19+4*sin(j*9),5)
   }
   if(chrysanthemum)hill(c,142,318,.971)
   else{
      leaves(c,87,305,-1.83,98,5)
      c.line('M89 323L55 175 M66 239L26 213 M85 290L130 238',180,7)
      hill(c,174,331,1.284)
   }
   if(fly){
      const x=chrysanthemum?199:53
      g.save();g.translate(x,44);g.rotate(-.489)
      for(const sign of [-1,1]){
         c.oval(sign*13,-7,15,9,182,-sign*.491,2)
         c.oval(sign*9,8,8,6,147,sign*.542,1.4)
         c.oval(sign*14,-8,5,4,224)
      }
      c.line('M0 14L0 -12L6 -23M0 -11L-7 -21',210,3)
      g.restore()
   }
}
function fret(c:Cut){
   const p='M20 21H236V315H20Z M36 42H220V294H36Z M128 37V300 M38 168H216'
   c.line(p,99,14);c.line(p,176,9)
   for(const dx of [-1,1])for(const dy of [-1,1]){
      c.g.save();c.g.translate(128,168);c.g.scale(dx,dy)
      const a='M87 21H19V105H89 M20 76H62V39H19 M37 130V116 H69 V131 M45 0V19'
      c.line(a,96,15);c.line(a,171,10)
      c.g.restore()
   }
}
function vine(c:Cut){
   const p='M22 85 Q6 22 61 38C113 57 121 127 192 65 S273 18 322 63S395 107 439 52 Q483 10 490 63 Q494 103 462 85'
   const branches='M83 49 Q138 71 140 27Q151 8 168 27 M185 73Q207 33 233 70T203 91 M297 41Q321 96 345 53T378 48 M417 73Q442 53 459 69T485 56'
   c.line(p,149,19);c.line(p,208,14)
   c.line(branches,159,17);c.line(branches,196,13)
   c.oval(28,81,12,11,201);c.oval(165,28,10,10,203);c.oval(380,48,10,10,194)
}

function composition(c:Cut,n:number){
   switch(n){
      case 0:case 6:return bamboo(c,!n)
      case 1:return plum(c)
      case 2:case 7:return flowers(c,true,n===7)
      case 3:return fret(c)
      case 4:case 8:return flowers(c,false,n===8)
      case 5:case 9:return pine(c,n===5)
   }
}
export const amisanArt=Array.from({length:5},(_,k)=>(g:Ctx)=>{
   const c=new Cut(g)
   g.fillStyle=c.ink(53);g.fillRect(0,0,512,512)
   for(let i=0;i<2;i++){
      const index=k*2+i
      g.save()
      g.translate(256*i,0);g.beginPath();g.rect(6,6,244,324);g.clip()
      composition(c,index)
      g.restore()
      if(index>=8)continue
      g.save()
      g.translate(256*i,336);g.beginPath();g.rect(6,6,244,164);g.clip()
      animalStamp(c,index)
      g.restore()
   }
   if(k===4){g.translate(0,384);vine(c)}
})
