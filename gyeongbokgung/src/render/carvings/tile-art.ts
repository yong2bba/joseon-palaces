import {Cut} from './cut'

type Ctx=CanvasRenderingContext2D
const {PI}=Math
const rim='M128 9 C62 9 10 54 10 116 C10 172 53 216 128 248 C203 216 246 172 246 116 C246 54 194 9 128 9 Z'

// Four small stamps on the projecting ends of the rolls. The two birds
// face the same way, but their crests and spreading feathers differ.
function cap(c:Cut,kind:number){
   const g=c.g
   c.plate(rim,196,4,107)
   g.save()
   g.translate(128,120)
   g.scale(.844,.841)
   g.translate(-128,-120)
   c.plate(rim,98,6,169)
   c.line(rim,69,3)
   g.restore()
   if(kind===2){
      const route='M128 32V220 M63 64H193 M34 101H222 M34 131H222 M60 171H196 M95 65V101 M164 65V101 M93 131V171 M165 131V171'
      c.line(route,45,10);c.line(route,192,6)
      return
   }
   if(kind===3){
      for(let i=0;i<6;i++){
         g.save();g.translate(128,118);g.rotate(i*PI/3)
         const d='M0 0Q-12 -21 -27 -42Q-30 -77 0 -79Q30 -77 27 -42Q12 -21 0 0'
         c.line(d,45,10);c.line(d,198,6)
         g.restore()
      }
      c.oval(128,118,7,7,208)
      return
   }
   const fold=kind===0
   // The little feet turn under the bird. The tail goes around the
   // lower waist and the wing feathers open into shallow fans.
   c.line('M119 142Q111 176 123 191L141 190M112 143L106 175L88 177M139 190L146 186M121 191L120 195',174,5)
   for(const sign of [-1,1]){
      g.save();g.translate(128,0);g.scale(sign,1)
      const wing=fold?'M9 127C35 95 29 69 40 60Q82 76 76 139Q37 141 9 127Z':
         'M10 99Q45 114 74 76L80 131Q31 151 10 129Z'
      c.plate(wing,158,4,61)
      for(let i=0;i<6;i++){
         const q=19+i*9.6,p=fold?q*.473+23:q*1.07+2
         const path=fold?'M'+q+' '+(125+i*2)+' Q'+(q+17)+' 91 '+p+' '+(66+i*4):
            'M'+q+' '+(130+i)+' Q'+(q+10)+' 121 '+p+' '+(108-i*5)
         c.line(path,79,7)
         c.line(path,210,4.5)
      }
      for(let j=0;j<4;j++){
         const x=15+j*10
         c.plate('M2 74 Q'+x+' 46 '+(x+15)+' '+(43+j*6)+' Q'+(x+2)+' '+(54+j*6)+' 2 74Z',177)
      }
      g.restore()
   }
   c.plate(fold?'M122 72 Q115 51 138 56L159 66L142 68Q135 79 157 102Q172 139 144 154Q123 168 100 139Q87 110 122 72Z':
      'M126 78Q132 54 147 59L160 66L148 71Q136 71 141 86 Q172 107 143 144 Q121 155 101 134Q80 96 126 78Z',193,3,74)
   c.oval(135,63,3,3,96)
   if(!fold)for(let i=0;i<3;i++)c.line('M134 '+(72-i*6)+'Q110 '+(78-i*10)+' 67 '+(64-i*8),181,4.3)
   for(let j=0;j<3;j++)for(let k=0;k<3;k++)c.oval(110+15*k+6*(j%2),97+14*j,7,7,207,0,2,131)
   c.plate('M147 129C166 145 157 167 138 169 Q100 163 81 190L69 185Q85 147 128 150L124 139Z',189,3,62)
   for(let j=0;j<4;j++){
      c.line('M'+(70+5*j)+' '+(183-2*j)+' Q93 '+(151+2*j)+' 139 '+(155+3*j),131+j*13,2.3)
   }
   c.line('M151 145Q145 164 118 158Q92 157 77 178',138,3)
   c.plate('M70 180Q60 175 58 166Q76 160 77 175Q88 162 91 159L96 162L83 185Q70 202 67 193Z',202)
   c.line('M71 182L56 186',156,3)
}
export function rollArt(g:Ctx){
   const c=new Cut(g)
   c.plate('M0 0H512V512H0Z',136)
   for(let i=0;i<4;i++){
      g.save()
      g.translate(i%2*256,i>1?256:0)
      cap(c,i)
      g.restore()
   }
}

function firedEdge(c:Cut){
   const outer='M8 8 Q256 137 504 8 L492 106 L400 203 L256 249 L112 203 L20 106 Z'
   const frame='M31 45 Q256 167 481 45L466 105L389 185L256 225L123 185L46 105Z'
   c.plate(outer,197,7,72)
   c.plate(frame,91,5,151)
   c.line(frame,65,3.2)
   c.line('M27 32 Q256 149 485 32',234,5)
}
// Long, arched body and the turn back towards the flaming pearl. Each
// leg branches from the high relief, with three fine claws at its end.
function ridgeBeast(c:Cut){
   const body='M214 171C126 206 77 98 209 113 C274 111 344 149 411 121'
   c.line(body,43,38);c.line(body,148,29)
   for(let i=0;i<4;i++){
      c.line('M375 128Q409 '+(134+i*4)+' '+(457-i*9)+' '+(89+i*12),166,5)
   }
   for(const [x,y,sg] of [[141,130,-1],[177,116,-1],[293,130,1],[376,127,1]]){
      c.line('M'+x+' '+y+'q'+(sg*18)+' 41 '+(sg*37)+' 2l'+(sg*21)+' -17',73,14)
      c.line('M'+x+' '+y+'q'+(sg*18)+' 41 '+(sg*37)+' 2l'+(sg*21)+' -17',201,9)
      for(let j=-1;j<=1;j++){
         c.line('M'+(x+sg*57)+' '+(y-16)+'l'+(j*11+sg*4)+' -12',182,4)
      }
   }
   for(let i=0;i<23;i++){
      const x=149+i*10.73,y=113+.058*(x-148)+.0045*Math.max(0,191-x)**2-.002*Math.max(0,x-346)**2
      for(const k of [-1,0,1]){
         c.oval(x+(k?4:0),y+8*k,5.5,4.9,211,.105,1.4,111)
      }
   }
   for(let i=0;i<5;i++)c.line('M211 '+(153+i*8)+'q-29 19 -62 -2',199,4.6)
   c.plate('M188 176Q198 151 238 151L250 164Q272 146 288 165L279 175L268 168Q241 173 237 182L280 192L263 204Q212 196 188 176Z',196,4,64)
   c.line('M237 178Q269 164 282 176L255 189L240 186',70,5)
   c.line('M246 182Q274 175 282 185',168,4)
   c.oval(230,164,10,8,221,0,3,77)
   c.oval(231,164,3,4,75)
   c.oval(276,162,4,4,64)
   for(const x of [247,256])c.plate('M'+x+' 169l4 9 3 -10Z',218)
   c.line('M244 163Q226 136 199 153M232 153L216 133M277 154Q309 137 329 158',201,5)
   c.line('M211 183Q194 201 159 187M243 190Q226 212 196 196',197,5)
   c.oval(320,175,13,14,199,0,4,71)
   c.oval(316,170,5,6,229)
   c.line('M311 157Q342 167 341 147Q348 171 338 177Q363 164 357 151',174,5)
   for(const [x,y,k] of [[93,89,1],[415,85,-1],[365,174,-1]]){
      c.scroll(x,y,14,-.55,6.173,5)
      c.line('M'+x+' '+y+'q'+(k*9)+' 9 '+(k*23)+' -2',197,5)
   }
}
function sprig(c:Cut){
   for(const k of [-1,1]){
      const g=c.g
      g.save();g.translate(256,0);g.scale(k,1)
      c.line('M0 148Q81 140 131 116Q154 99 191 102',172,8)
      c.line('M0 151Q47 131 91 174M0 152 Q65 155 57 195M0 128 Q27 130 37 107',199,10)
      c.plate('M76 143C111 117 151 107 163 119Q129 156 76 143Z',192,4,81)
      c.plate('M-1 143C-3 115 18 118 14 106L-1 104Z',198)
      c.line('M136 105Q152 95 168 99',181,5)
      g.restore()
   }
   c.line('M256 107V211',218,8)
}
export function panArt(g:Ctx){
   const c=new Cut(g)
   c.plate('M0 0H512V512H0Z',135)
   for(let i=0;i<2;i++){
      g.save();g.translate(0,i*256)
      firedEdge(c)
      if(i)sprig(c)
      else ridgeBeast(c)
      g.restore()
   }
}

// At a distance the entire eave fits into a shallow band. Bake the
// same two stamps at their screen pitch, with a raking highlight.
export function distantEnds(g:Ctx){
   g.save()
   g.fillStyle='#383733'
   g.fillRect(0,0,256,256)
   const c=new Cut(g)
   for(let k=-1;k<=1;k++){
      g.save()
      g.translate(k*128+64,76);g.scale(.249,.514)
      firedEdge(c)
      ridgeBeast(c)
      g.restore()
   }
   for(let k=0;k<2;k++){
      g.save();g.translate(k*128+31,1);g.scale(.26,.495)
      cap(c,0)
      g.restore()
   }
   g.restore()
   const im=g.getImageData(0,0,256,256),p=im.data
   for(let i=p.length-4;i>=0;i-=4){
      const m=p[i],prev=p[Math.max(0,i-1028)]
      p[i]=p[i+1]=p[i+2]=32+.615*m+.338*(m-prev)
   }
   g.putImageData(im,0,0)
}
