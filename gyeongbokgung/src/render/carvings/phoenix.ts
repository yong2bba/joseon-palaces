import {Cut} from './cut'
// Original height drawing. Coordinates are on a 512-square drafting
// surface, with the foot of the slab at the bottom. Values are elevations,
// never the colour of the stone. See data/carvings.md, items 04–07.
type Ctx=CanvasRenderingContext2D
export type Panel='gate'|'upper'|'lower'
const {cos,sin,PI}=Math

// Four lobes, a tiny cusp on each axis, and a plum spray in each corner.
export function frame(p:Cut,variant:Panel|'injeong'){
   const {g}=p
   g.fillStyle=p.ink(220)
   g.fillRect(0,0,512,512)
   g.strokeStyle=p.ink(131);g.lineWidth=3
   g.strokeRect(8,7,496,498)
   for(const a of [-1,1])for(const b of [-1,1]){
      g.save()
      g.translate(a<0?512:0,b<0?512:0);g.scale(a,b)
      p.plate('M10 10H211Q127 17 99 84Q25 108 10 214Z',115)
      if(variant==='injeong'){
         p.plate('M80 9Q54 28 75 56Q77 19 111 11Q88 6 85 9M12 122C17 84 60 106 68 71Q57 80 53 67Q34 84 12 72Q28 93 12 122',196,2)
         p.scroll(49,41,35,-.72,9,10,205)
         p.scroll(88,20,12,0,6.7,6,193)
         p.scroll(23,104,12,.66,-6,6,183)
         p.line('M28 103 C18 143 51 127 16 178 Q18 129 8 120',180,6)
         g.restore()
         continue
      }
      const whole=variant==='gate'
      p.line('M92 18 Q65 25 39 14 C80 51 80 72 39 84 Q14 91 19 121',197,7)
      p.plate('M69 48Q98 49 104 25Q85 24 69 48Z M53 81Q73 93 83 74Q60 70 53 81Z M25 93Q6 78 19 62Q30 78 25 93Z',186,1.7)
      p.flower(whole?35:39,whole?44:45,whole?20:23,whole?8:6)
      if(!whole){
         p.scroll(41,105,12,.9,-7,5,209)
         p.plate('M94 15Q103 4 124 15Q109 27 94 15Z',175,1.2)
      }
      g.restore()
   }
   const contour='M256 16 C263 26 263 23 286 25 C346 29 376 58 388 95 C449 108 481 151 482 211 Q481 249 491 256 Q481 263 482 301 C481 361 449 404 388 417 C376 454 346 483 286 487 Q261 487 256 496 Q251 487 226 487 C166 483 136 454 124 417 C63 404 31 361 30 301 Q31 263 21 256 Q31 249 30 211 C31 151 63 108 124 95 C136 58 166 29 226 25 C249 23 249 26 256 16Z'
   p.line(contour,119,28)
   p.line(contour,219,21)
   p.plate(contour,75,3.7,145)
   return new Path2D(contour)
}

export function cloud(p:Cut,x:number,y:number,w:number,flip=1){
  const {g}=p
  g.save();g.translate(x,y);g.scale(w*flip,w)
  p.plate('M-8 9Q-23 15 -31 7Q-42 -7 -24 -14Q-21 -28 -5 -29Q11 -31 15 -15Q36 -16 34 0Q33 14 17 11C-4 6 -3 27 16 30 Q-29 35 -8 9Z',157,3,81)
  p.line('M-16 -3C-9 -13 -3 2 -14 5 Q-24 7 -24 -11 M9 -16Q20 0 9 2Q-2 3 1 -9Q3 -17 8 -9',96,3.5)
  g.restore()
}

// Ocellae of the long gate tail are small rings with radiating barbs.
// The hall's two tails diverge here, with shorter flames above and
// broad streaming vanes in the lower panel.
function tail(p:Cut,variant:Panel){
  const {g}=p
  if(variant==='gate'){
     p.plate('M96 233 C44 141 155 81 187 60Q272 -9 355 76 Q411 128 306 150 C244 112 263 73 218 108 Q114 149 132 233Z',137,2,79)
     for(let row=0;row<3;row++)for(let j=0;j<10;j++){
        const t=(j+.41*(row%2))/9
        const a=2.914-2.221*t
        const x=237+(183-row*27)*cos(a),y=219-(182-row*28)*sin(a)
        if(y>174&&x>230)continue
        g.save();g.translate(x,y);g.rotate(-a+.09)
        p.plate('M-21 -12Q-13 -23 9 -15Q28 -11 17 11Q6 21 -20 12 Q-11 -2 -21 -12Z',145,1.5,108)
        for(let k=-3;k<=3;k++){
           const y=k*3.5
           p.line('M-17 '+y+' Q-12 '+(y*1.3)+' 1 '+(y*.66),109,1.5)
        }
        p.oval(7,0,9.4,8.3,182,.131,1.8)
        p.oval(8.8,.55,4.4,4.2,109)
        g.restore()
     }
     cloud(p,289,86,.977,-1)
     p.line('M276 127 Q312 143 327 172 Q318 150 347 155',144,7)
     p.scroll(83,202,21,.78,-6.53,5)
  }else if(variant==='upper'){
     for(let j=0;j<4;j++){
        g.save();g.translate(8*j,17*j);g.rotate(-.016*j)
        const d=new Path2D('M102 169 Q123 78 206 60 Q258 41 333 78')
        p.line(d,88,18);p.line(d,166-j*5,12)
        for(let k=0;k<11;k++){
           const u=k/10
           g.save();g.translate(135+189*u,108-174*u+141*u*u)
           g.rotate(-.78+u*1.48)
           p.plate('M0 1Q-16 -5 -9 -17 Q0 -9 16 -3',173,1.32)
           g.restore()
        }
        g.restore()
     }
     cloud(p,259,89,.94)
     p.scroll(147,105,19,.07,-6.57,5)
     p.scroll(104,142,23,1,-6.44,7)
  }else{
     p.plate('M71 176 Q169 -8 351 67 Q403 83 401 155 Q307 74 230 134 Q148 136 112 208Z',142,2.5)
     for(let i=0;i<10;i++){
        p.line('M106 '+(175+i*5)+' Q159 '+(32+i*9)+' 273 '+(56+i*8)+' T384 '+(132+i*7),95,3.5)
     }
     p.plate('M276 41Q342 36 377 92Q393 138 350 148L255 147Q283 123 251 101Q273 83 276 41Z',149,3.4,89)
     cloud(p,314,89,1.33)
     cloud(p,279,126,.83,-1)
     p.scroll(348,110,28,2.08,6.48,7,166)
     p.scroll(202,139,27,1.17,-7.35,7,170)
     p.scroll(335,157,29,.93,6.37,7)
  }
}

// One wing grows from a rounded shoulder, then divides into a fan of
// long flights. Coverts overlap both the quills and the flank.
function wing(p:Cut,top:boolean,variant:Panel){
  const {g}=p,wide=variant==='lower'
  g.save()
  if(!top){
     g.translate(0,506)
     g.scale(1,-1)
     g.translate(-8,-8)
     if(variant!=='lower')g.transform(1,-.08,0,1,12,13)
  }
  if(wide)g.transform(1.066,0,0,1.015,-13,2)
  const count=wide?9:8
  for(let i=0;i<count;i++){
     const t=i/(count-1)
     const toX=wide?93-15*sin(PI*t):145-39*sin(PI*.68*t)
     const toY=wide?114+104*t:100+96*t
     const x=214-47*t,y=183+54*t
     const cx=toX+(x-toX)*.56+11*(1-t),cy=toY+(y-toY)*.62-5
     const d=new Path2D()
     d.moveTo(x,y)
     d.quadraticCurveTo(cx-11,cy+8,toX-6,toY+8)
     d.bezierCurveTo(toX-14,toY-4,toX-1,toY-10,toX+7,toY-3)
     d.quadraticCurveTo(cx+9,cy-5,x+7,y-6)
     d.closePath()
     p.plate(d,184+i*3,2.6,110)
     p.line('M'+(toX+1)+' '+(toY+2)+' Q'+cx+' '+cy+' '+(x+2)+' '+(y-2),204+i*2,2.6)
  }
  p.plate('M132 224Q164 204 205 166Q217 174 205 202Q184 221 161 246L140 251Z',171,2.7)
  for(let i=0;i<4;i++)for(let j=0;j<5;j++){
     const x=141+13.8*j-6.8*i+4.7*(i%2),y=208-8.9*j+10.9*i
     p.oval(x,y,11.1,7.79,173+i*9,-.58,1.67,97)
  }
  const bow=wide?'M92 115 C138 158 207 134 215 186 Q215 219 198 238':'M139 101 C140 111 216 137 216 176 C217 196 195 205 186 219'
  p.line(bow,90,12)
  p.line(bow,209,6.2)
  g.restore()
}

function bird(p:Cut,variant:Panel){
   const {g}=p
   // Tail rosette and folded feathers behind the two outspread wings.
   for(let i=-4;i<=4;i++){
      const a=i*.282
      p.oval(115-29*cos(a),249+31*sin(a),24,8.5,187-i*2,-a,2.6)
   }
   wing(p,true,variant)
   wing(p,false,variant)
   g.save()
   if(variant==='lower')g.transform(1.01,.027,-.043,1,2,-14)
   p.plate('M105 250Q138 195 196 223Q203 228 218 211C226 203 232 184 252 190Q275 193 272 215Q253 215 237 232Q217 258 180 266Q127 277 105 250Z',201,4,79)
   p.plate('M154 259 Q219 251 239 213Q243 194 261 197Q261 208 248 219Q202 267 154 259Z',218)
   if(variant!=='gate')for(let i=0;i<6;i++){
      const x=179+i*10,y=228-15*(i/6)**2
      p.line('M'+x+' '+y+' Q'+(x+13)+' '+(y+3)+' '+(x+18)+' '+(y+21),137,2.3)
   }
   for(let j=0;j<5;j++)for(let k=-2;k<=2;k++){
      const x=111+14*j+(k%2)*4,y=246+k*11-2*j
      if(k*k+(j-2)**2<7)p.oval(x,y,10.2,7.39,180+5*j,-.24+.32*k,1.67,118)
   }
   // Crest swept back from the eye, sharply curved upper bill,
   // and a second lower mandible separated by a deeper notch.
   if(variant==='gate'){
      p.plate('M245 198C243 174 213 171 222 156Q237 146 239 168L259 193Z M259 195C255 170 240 160 252 154 Q268 153 260 166L265 191Z',196,3.3,91)
   }else{
      p.plate('M240 198 Q208 176 224 158Q244 140 248 165Q235 169 238 157Q222 175 254 186 C248 158 279 163 270 181 Q261 189 260 174L260 191Z',201,3.4,85)
      p.oval(241,192,7,5,197,0,2)
   }
   p.plate('M231 206Q239 182 255 189Q271 189 275 203Q269 222 253 219Q238 211 231 206Z',216,2.73,129)
   p.plate('M253 216L275 208Q288 214 283 234Q275 220 265 218L276 231Q257 226 253 216Z',226,3.1,69)
   p.line('M266 217L280 225',106,2.6)
   p.plate('M244 199Q257 192 265 203Q258 214 244 199Z',153,2,105)
   p.oval(256,202,3.77,3.2,62,-.14)
   p.oval(257,200.5,1.6,1.6,227)
   p.line('M237 202Q243 191 265 194',230,3.3)
   if(variant!=='gate')p.scroll(271,236,8.8,-.6,5.63,4,187)
   g.restore()
}

export function pairedPhoenix(g:Ctx,variant:Panel){
   const p=new Cut(g),contour=frame(p,variant)
   g.save();g.clip(contour)
   for(let i=0;i<2;i++){
      tail(p,variant)
      g.translate(512,512);g.rotate(PI)
   }
   // Clouds between neck and wing leave a channel round the centre.
   for(let i=0;i<2;i++){
      p.scroll(98,285,21,.412,-6.45,6.3)
      p.plate('M108 285 Q65 287 95 332 Q77 331 65 303 Q49 283 65 265 Q81 251 104 261Z',145,2)
      p.line('M206 264 Q181 279 205 299Q212 306 194 308Q198 314 221 313',144,6)
      p.scroll(213,284,13,.25,-6.74,5)
      p.line('M195 337Q182 324 200 315 Q186 337 226 342 Q263 342 260 365 Q247 356 230 362 Q201 366 215 385',142,6)
      p.line('M197 383Q176 379 186 358 Q191 352 199 359 Q194 366 211 375',128,7)
      if(variant!=='gate'){
         p.scroll(71,186,22,-1.83,6.753,7)
         p.scroll(89,334,18,.78,-6.573,5)
         p.line('M72 194 Q46 172 89 136Q112 115 121 121',145,6)
      }
      g.translate(512,512);g.rotate(PI)
   }
   for(let i=0;i<2;i++){
      bird(p,variant)
      g.translate(512,512);g.rotate(PI)
   }
   if(variant==='gate'){
      p.line('M224 269Q255 266 256 235Q265 240 257 262L282 249',158,7)
      p.scroll(251,249,17,.75,6.76,6.3,169)
   }else if(variant==='upper'){
      p.oval(256,256,19.6,19.6,198,0,3.8,76)
      p.line('M237 256 C238 242 256 239 256 256 C256 273 274 271 275 256',89,4.6)
   }else{
      p.line('M228 230C271 246 268 259 244 277Q234 292 257 302',179,8)
      p.scroll(258,246,19,1.53,-5.79,6,174)
   }
   g.restore()
}

export function tendrils(g:Ctx){
   const p=new Cut(g)
   for(let j=0;j<4;j++){
      g.save();g.translate(0,128*j)
      g.fillStyle=p.ink(216);g.fillRect(0,0,512,128)
      g.fillStyle=p.ink(76);g.fillRect(11,17,490,94)
      g.save();g.beginPath();g.rect(10,16,492,96);g.clip()
      g.translate(256,64);g.scale(1,1-j*.028)
      if(j%2)g.scale(1,-1)
      for(let d=0;d<2;d++){
        g.save();g.scale(d?-1:1,1)
        // Two S curves with an inward curl at each change of direction.
        g.save()
        g.translate(26,0)
        g.scale(.917,1)
        for(let k=0;k<2;k++){
          g.save()
          g.translate(112*k,0)
          p.line('M-3 0C10 -44 48 -39 58 1 C73 48 105 22 110 3',192,15.5)
          for(let i=0;i<2;i++){
             g.save()
             if(i)g.translate(56,0)
             if(i)g.scale(1,-1)
             p.plate('M8 -15Q-1 7 14 20Q40 41 49 13Q56 -17 32 -16Q19 -16 21 0 Q23 8 31 7Q39 6 36 -2Q45 3 39 11Q32 23 19 13Q9 6 19 -12Z',192)
             p.plate('M34 -30 Q56 -27 57 -47 Q71 -31 56 -18 Q47 -15 34 -30Z',183)
             g.restore()
          }
          g.restore()
        }
        g.restore()
        g.restore()
      }
      p.flower(0,j===3?31:0,j===3?47:36,j===3?8:4)
      g.restore()
      g.restore()
   }
}
