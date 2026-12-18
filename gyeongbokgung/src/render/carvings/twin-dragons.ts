import {Cut} from './cut'

// Jibokjae, NRICH 1081. Work in millimetres on the inclined stone.
// Grey levels represent the depth of the cut, never the stone colour.
type Station=[number,number,number]
const {PI,cos,sin,hypot}=Math

// A tapering coil, from the flame at the end of the tail to the neck.
// Along each bend, lay the scales by arc length with a half-scale offset
// from row to row. The broad transverse plates form the pale belly.
function coil(p:Cut,lower:boolean){
   const spine:Station[]=[
     [103,88,14],[86,130,20],[93,168,24],[129,185,27],
     [163,177,30],[188,132,34],[226,99,38],[293,99,40],
     [360,124,41],[406,169,40],[411,218,39],[378,246,38],
     [336,235,35],[285,204,32],[248,204,31],[211,234,27]
   ]
   if(lower){spine[2][0]+=5;spine[8][1]-=7;spine[12][1]-=5}
   scaledCoil(p,spine)
}

// The Jibokjae and Junghwa carvings have different silhouettes.
// Run the same scale and belly tools along either physical spine.
export function scaledCoil(p:Cut,spine:Station[]){
   const {g}=p
   const track:{x:number;y:number;r:number;a:number;s:number}[]=[]
   let total=0
   for(let i=1;i<spine.length;i++){
      const a=spine[i-2]||spine[0],b=spine[i-1],c=spine[i],d=spine[i+1]||c
      for(let j=i===1?0:1;j<=14;j++){
         const t=j/14
         const point=(k:number)=>b[k]+t*.5*(c[k]-a[k]+t*(2*a[k]-5*b[k]+4*c[k]-d[k]+t*(3*(b[k]-c[k])+d[k]-a[k])))
         const x=point(0),y=point(1),last=track.at(-1)
         const angle=last?Math.atan2(y-last.y,x-last.x):0
         if(last)total+=hypot(x-last.x,y-last.y)
         track.push({x,y,r:point(2),a:angle,s:total})
      }
   }
   track[0].a=track[1].a
   const ribbon=(left:number,right:number)=>{
      const path=new Path2D()
      for(const side of [left,right])for(let i=0;i<track.length;i++){
         const {x,y,r,a}=track[side===left?i:track.length-1-i]
         path.lineTo(x-sin(a)*r*side,y+cos(a)*r*side)
      }
      path.closePath()
      return path
   }
   const back=ribbon(-1,1)
   p.plate(back,155,4,55)
   g.save();g.clip(back)
   for(let row=-2;row<=2;row++){
      let next=0
      for(const {x,y,r,a,s} of track){
         if(s<next)continue
         const pitch=9+.29*r
         next=s+pitch
         g.save();g.translate(x,y);g.rotate(a)
         g.translate(row%2?pitch*.5:0,row*r*.394)
         g.scale(pitch/20,r/38)
         const scale='M-14 -10Q-9 -15 3 -11Q18 -7 12 5Q4 15 -14 10Q-5 0 -14 -10Z'
         p.plate(scale,193-9*row*row,1.65,121)
         p.line('M-7 -6Q7 -9 8 1',202-9*row*row,3.5)
         g.restore()
      }
   }
   const underside=ribbon(-1,-.61)
   g.clip(underside)
   p.plate(underside,187)
   let next=0
   for(const {x,y,r,a,s} of track){
      if(s<next)continue
      next=s+8+r*.31
      g.save();g.translate(x,y);g.rotate(a);g.scale(1,r/36)
      p.line('M0 -40Q9 -32 1 -20',124,3)
      p.line('M5 -39Q14 -32 6 -20',204,4)
      g.restore()
   }
   g.restore()
   p.line(underside,123,2.6)
}

export function foot(p:Cut,x:number,y:number,angle:number,size:number){
   const {g}=p
   g.save();g.translate(x,y);g.rotate(angle);g.scale(size,size)
   const hand='M33 29Q22 16 13 14C1 16 -3 9 -11 11Q-23 14 -26 4Q-33 -11 -16 -23Q-7 -29 2 -22Q19 -32 23 -14L23 -3Q26 5 43 10'
   p.line(hand,76,6);p.plate(hand,194)
   for(const [u,v,a] of [[-18,7,-.64],[-17,-3,-.26],[-8,-11,.21],[11,-10,.8]]){
      g.save();g.translate(u,v);g.rotate(a)
      p.plate('M7 5Q2 -2 0 -9Q-4 -22 -15 -16Q-20 -13 -16 -6Q-11 -13 -6 -3L-4 4Z',207,2.3,110)
      p.plate('M-18 -13Q-27 -7 -18 2Q-17 -6 -10 -7Z',224,2,80)
      g.restore()
   }
   p.line('M-9 5Q0 -2 10 1Q24 15 35 15',166,2.7)
   p.line('M34 8Q27 12 25 20 M41 10Q33 16 32 26',128,2.5)
   g.restore()
}

function limbs(p:Cut){
   p.plate('M202 113C171 143 128 130 142 86Q151 47 183 41L197 62Q169 86 177 99L215 74ZM373 111Q386 35 441 43L468 63L452 88Q414 67 409 145Z',167,3.4,77)
   p.line('M147 104Q152 107 174 108 M145 89L173 95 M151 75L178 81 M163 61L185 71',122,3)
   p.plate('M150 150Q144 202 97 211C61 216 53 255 79 278L116 277Q88 250 118 223Q166 215 184 186ZM424 200Q485 293 421 324Q388 340 342 331L324 317Q407 321 408 262Z',160,3.4,74)
   for(let k=0;k<6;k++){
      p.oval(78+3*(k-3)**2,217+k*9,10,9,182,-.67,1.7,121)
      p.oval(412+k*5,315-1.7*k*k,13,11,181,-.1,2,114)
   }
   p.plate('M348 303Q384 301 401 272Q403 302 366 315Z M119 212Q105 246 121 261Q75 252 93 219Z',186,3,96)
   for(let k=0;k<5;k++)p.line('M'+(349+11*k)+' 318q9 4 9 14',109,3.4)
   p.line('M398 97Q401 57 444 57 M412 115Q417 77 449 71',129,3.8)
   p.line('M370 319C402 303 414 293 420 266 M359 321Q397 312 409 284',199,4)
}

// A long raised border follows the spine and folds back on itself near the
// head. Separate the crest's saw teeth from the finer overlapping scales.
function crest(p:Cut,lower:boolean){
   const {g}=p
   p.plate('M96 95C55 135 67 205 132 211C208 219 181 102 294 131Q339 143 374 206L364 212Q352 203 341 199L346 188Q328 188 318 195L313 181Q303 177 289 182L291 168Q273 165 259 179L252 166L219 187C196 201 175 233 123 228L119 234L101 224L99 230L84 212L82 221L69 197L64 204L61 182L55 183L58 156L52 151L62 130L56 124L67 109L66 96L80 102Z',156,2.8,82)
   const sweep='M110 108C93 70 49 152 88 190C111 214 150 224 179 190C199 165 215 114 277 129Q347 138 373 212'
   p.line(sweep,81,17);p.line(sweep,210,11)
   p.line('M93 121C100 81 115 83 116 110',185,4.8)
   p.plate('M210 164Q224 153 241 158L257 139Q260 151 278 145L300 140L305 150L324 149L328 163L348 168L346 178Q360 183 363 199Q344 183 325 181Q307 165 286 161Q248 155 215 187Z',184,2.8,85)
   p.plate('M99 94C92 66 43 77 55 45Q58 61 73 57L96 78C98 60 65 60 100 28C94 48 120 52 113 72Q117 48 143 44Q120 60 121 96Z',177,3,87)
   p.line('M64 59Q87 65 90 78 M98 46Q113 62 108 85 M129 55Q115 71 117 83',131,3.4)
   // Long, tapering flame on the outside of the coil.
   g.save()
   if(lower)g.transform(1,.02,0,.93,1,3)
   p.plate('M341 206C423 226 446 186 425 124C416 102 423 74 447 56Q439 92 449 110Q471 105 485 77Q493 128 456 134C475 231 410 246 341 206Z',202,3,78)
   p.line('M354 211Q453 239 445 165Q426 98 437 79 M448 125L469 107',146,3.5)
   p.plate('M373 102Q368 56 309 43Q382 19 387 99Z M292 117Q243 93 199 96Q177 87 210 56C143 68 154 120 208 116L218 134Q237 113 292 117Z',190,3,76)
   p.line('M182 76Q158 111 228 106L269 112 M334 42Q376 45 381 83',134,3.5)
   p.plate('M419 171Q381 191 401 173Q411 155 417 159Q428 163 419 171ZM417 128Q382 143 398 125Q406 108 413 114Q425 116 417 128Z',205,2.5,94)
   g.restore()
}

// The projecting nose lies to the outside of the pearl. An open underjaw
// with a row of teeth, a whisker and a forked chin point towards the centre.
function head(p:Cut,lower:boolean){
   const {g}=p
   g.save()
   if(lower)g.transform(.98,.049,-.036,1,16,-8)
   p.plate('M218 231C194 201 207 189 196 179Q234 180 235 220Q251 211 248 201L259 216L271 214L265 228L281 224Q271 247 237 252L232 276Q277 300 240 318L200 286Z',173,3.7,65)
   p.plate('M178 227Q188 211 184 194Q184 184 170 190Q184 174 205 188Q222 204 218 225Z',205,3,81)
   p.line('M193 191Q210 200 201 222',163,4)
   p.line('M218 220Q213 205 213 192 M239 235L255 221 M234 243Q254 245 267 232 M232 281Q263 302 239 307',128,3.6)
   p.plate('M160 287Q180 248 226 251Q244 274 232 296Q221 316 198 316L178 307Z',63,3,122)
   for(let i=0;i<6;i++){
      g.save();g.translate(226-i*i*1.14,272+i*7.4);g.rotate(i*.22)
      p.plate('M4 -6Q1 5 -13 7L-8 -4L-10 -8Z',213,1.8,91)
      g.restore()
   }
   p.plate('M221 258C235 277 226 300 203 309Q188 313 199 334Q202 323 207 326Q216 344 233 340Q217 332 227 318C249 294 249 273 238 249Z',203,3.5,82)
   p.line('M235 270Q240 295 216 313Q207 317 211 325',168,4)
   p.plate('M142 263C151 234 165 224 175 216Q198 198 190 189Q218 191 226 224Q234 240 247 238Q257 253 229 267Q203 274 183 307Q151 307 142 263Z',191,3,80)
   p.plate('M209 235Q201 218 224 198Q244 251 209 245Z',216,3,97)
   p.line('M214 236L222 213',158,4)
   p.plate('M144 267Q137 248 150 248L147 235L162 243L169 229L177 237Q192 222 207 237Q220 246 237 240L229 253Q206 251 196 263Q168 277 144 267Z',212,2.7,115)
   p.oval(165,264,12,10.1,192,.2,3,78)
   p.oval(167,266,7.6,6.3,221,0,1.6,151)
   p.oval(171,267,2.9,3.6,101)
   p.oval(198,255,13.2,11.4,189,-.31,3,75)
   p.oval(196,255,8,7.5,222,0,1.6,134)
   p.oval(193,257,3.7,4.3,94)
   p.plate('M177 260Q190 236 216 243Q218 238 222 232L231 242Q217 251 206 249Q192 248 177 260Z M145 259Q148 246 159 250L171 251L178 263Q161 253 145 259Z',227,2,110)
   p.plate('M149 293Q122 301 132 329Q140 312 158 315L152 331Q164 325 168 316L163 341L180 321L198 323Q191 303 174 300Z',181,3,79)
   p.line('M159 305Q143 308 139 315 M173 313L159 325 M181 314L171 330',135,3)
   p.line('M156 305Q142 312 141 326 M169 313Q164 323 155 330 M182 315Q178 329 165 337',205,4)
   p.plate('M156 302Q166 283 187 278Q218 265 219 255Q225 244 237 252C251 267 228 275 229 262Q220 275 209 279L190 292L202 289Q194 308 170 310Z',214,3.2,92)
   p.line('M174 294C198 291 221 250 231 259 M181 302L196 295',157,3)
   p.oval(164,295,21,18,221,-.51,3.7,92)
   p.oval(153,302,10.2,11.4,204,-.5,2.5,126)
   p.oval(162,291,5.2,4.1,129,-.38,2.7,182)
   p.line('M151 292Q158 279 171 284',239,4.2)
   p.line('M176 310Q186 303 195 311Q195 302 210 293',179,4.1)
   p.line('M142 295C120 309 123 331 139 336 M181 301C198 287 198 301 211 285 M231 229Q244 231 253 215',115,3.2)
   g.restore()
}

function clouds(p:Cut){
   const {g}=p
   for(const [x,y,a,size] of [[64,322,-.9,.89],[61,384,1.2,.8],[497,147,1.33,1.04],[490,211,2.4,.85],[498,355,1.4,.96]]){
      g.save();g.translate(x,y);g.rotate(a);g.scale(size,size)
      p.plate('M-17 10Q-43 7 -33 -14Q-29 -26 -13 -23Q3 -46 20 -26Q39 -18 24 1Q13 10 -5 0Q-6 17 28 28C2 32 -4 24 -17 10Z',149,3,70)
      p.scroll(-16,-12,12,2.77,6.41,4,174)
      p.scroll(11,-15,12,1.85,-6.53,4.5,174)
      g.restore()
   }
   p.plate('M50 310Q30 280 67 267Q58 275 78 288Q59 296 50 310Z M486 137Q487 106 510 84Q500 105 518 117L511 136Z M451 357Q503 327 496 289Q523 344 451 357Z',158,2.5,83)
   p.scroll(494,182,14,2.6,-6.07,6,164)
   p.plate('M425 316C482 323 439 250 505 224Q462 266 473 296Q467 338 434 334Q407 328 423 312Z',169,2.6,82)
   p.line('M447 324C475 309 445 271 488 241',124,3.4)
   p.scroll(436,319,13,1.07,-6.23,5,177)
   p.plate('M245 347Q185 324 160 353Q183 346 199 361Q173 369 142 354Q140 339 121 344Q122 370 163 369Q202 389 245 361Z',167,3,68)
   p.scroll(128,348,16,1.35,-6.51,6,181)
   p.scroll(205,352,12,2.12,5.81,5,190)
}

export function twinDragons(g:CanvasRenderingContext2D){
   const p=new Cut(g)
   g.fillStyle=p.ink(214);g.fillRect(0,0,512,512)
   g.scale(512/557,512/720)
   const field=new Path2D('M83 24H474Q503 24 503 49Q528 49 528 80V640Q528 671 503 671Q503 696 474 696H83Q54 696 54 671Q29 671 29 640V80Q29 49 54 49Q54 24 83 24Z')
   p.line(field,120,16);p.line(field,217,10);p.plate(field,80,3,118)
   g.clip(field)
   for(let j=0;j<2;j++){
      clouds(p)
      limbs(p)
      coil(p,!!j)
      crest(p,!!j)
      foot(p,223,58,2.74,1.06)
      foot(p,465,67,2.85,1.09)
      foot(p,108,281,3.22,.98)
      foot(p,305,297,.12,1.13)
      head(p,!!j)
      g.translate(557,720);g.rotate(PI)
   }
   p.oval(278.5,360,38,38,147,0,4,70)
   p.oval(278.5,360,32,32,186)
   p.oval(278.5,360,26,26,207)
   p.scroll(278.5,360,23,1.5,11.56,5.4,226)
}
