import {Cut} from './cut'
type Ctx=CanvasRenderingContext2D
const {cos,sin,PI}=Math

// Each centreline is an open run of the dragon's body. Place ribs or
// scales across it, with scalloped borders where the belly turns away.
function coil(p:Cut,pts:number[][],r:number,plain=false){
   const {g}=p
   const d=new Path2D()
   for(const [x,y] of pts)d.lineTo(x,y)
   p.line(d,56,r*2+7)
   p.line(d,164,r*2)
   for(let k=1;k<pts.length;k++){
      const [x,y]=pts[k-1],[u,v]=pts[k],n=Math.ceil(Math.hypot(x-u,y-v)/(r*.58))
      g.save()
      g.translate(x,y)
      g.rotate(Math.atan2(v-y,u-x))
      for(let j=0;j<n;j++){
         g.translate(Math.hypot(x-u,y-v)/n,0)
         if(plain){
            const rib='M0 -'+r+'Q'+r*.57+' 0 0 '+r
            p.line(rib,76,5)
            p.line(rib,207,2)
         }else{
            for(let i=-1;i<=1;i++)p.oval((i?0:r*.24),r*.583*i,r*.414,r*.353,198,0,3.4,89)
         }
      }
      g.restore()
   }
}
function limb(p:Cut,path:string,x:number,y:number,angle:number){
   const {g}=p
   p.line(path,73,34)
   p.line(path,185,26)
   g.save()
   g.translate(x,y)
   g.rotate(angle)
   for(const a of [-1.28,-.487,.238,1.135]){
      g.save()
      g.rotate(a)
      p.plate('M-9 -11 Q18 -22 32 -2 L36 9 Q26 0 17 8 L-5 11',204,3.6,74)
      g.restore()
   }
   p.oval(0,0,17,14,201)
   g.restore()
}

// Centre of the southern facade. Four widely splayed feet, coils piled
// behind the forelegs, a long turned-up tongue and two fans of mane.
function headOn(p:Cut){
   const {g}=p
   coil(p,[[112,390],[194,427],[269,415],[310,398]],38,true)
   coil(p,[[230,364],[159,336],[158,268],[224,205],[293,179],[363,200],[367,256],[313,314]],45)
   coil(p,[[141,179],[182,253],[246,303],[319,286],[390,217],[394,157]],33,true)
   for(const d of [-1,1]){
      g.save()
      g.translate(256,0)
      g.scale(d,1)
      limb(p,'M-7 355 Q39 341 78 402 L142 420',146,417,.4)
      limb(p,'M23 294 Q100 319 130 233 L167 170',172,174,-.66)
      g.restore()
   }
   coil(p,[[241,361],[295,365],[353,343],[403,307]],26)
   p.plate('M377 300L422 258L427 280L449 264L430 314L392 332Z',188,5,65)
   p.plate('M242 358 Q226 395 287 425 C246 437 219 406 216 350Z',221,5,71)
   for(const d of [-1,1]){
      g.save()
      g.translate(256,0)
      g.scale(d,1)
      for(let j=0;j<6;j++){
         g.save()
         g.translate(0,17*j)
         g.rotate(j*.04)
         p.plate('M66 76Q96 94 135 53 Q130 115 53 115Z',158+j*7,4,82)
         g.restore()
      }
      p.plate('M32 110 Q77 78 89 43 C100 85 85 94 65 116Z',191,4,62)
      g.restore()
   }
   p.oval(256,165,92,84,195,0,5,74)
   p.oval(256,202,59,51,217,0,4,105)
   p.oval(256,205,48,33,43)
   p.plate('M234 215H279Q272 257 286 284C311 328 228 350 220 311 Q219 281 252 277 Q240 304 265 305 Q246 286 234 215Z',218,5,64)
   p.line('M254 220 Q254 251 265 267',133,4)
   for(const d of [-1,1]){
      g.save()
      g.translate(256,0)
      g.scale(d,1)
      p.plate('M6 138 Q40 93 83 138 Q57 125 22 150Z',226,5,87)
      p.oval(34,158,22,21,211,0,6,66)
      p.oval(34,158,10,10,76)
      p.oval(37,156,6,5,238)
      p.plate('M24 185L46 176L34 224Z',239,4,74)
      const w='M36 184 C96 219 130 178 107 169 Q90 165 99 182'
      p.line(w,68,21);p.line(w,216,13)
      g.restore()
   }
   p.oval(256,184,37,22,230,0,5,89)
   for(const d of [-1,1])p.oval(256+17*d,186,8,5,89,-d*.54)
}

function profile(p:Cut,open:boolean){
   const {g}=p
   if(!open){g.translate(512,0);g.scale(-1,1)}
   limb(p,'M291 385 Q343 372 380 418',382,415,.53)
   coil(p,[[161,376],[225,423],[277,425],[340,399]],32,true)
   limb(p,'M236 387 L127 418',133,415,2.59)
   coil(p,[[171,263],[173,321],[242,361],[348,355],[399,337]],38)
   p.plate('M373 318L431 288L417 313L455 302L434 326L450 327L397 365Z',182,5,65)
   coil(p,[[213,113],[133,92],[83,141],[108,191],[190,216],[258,257]],39)
   coil(p,[[132,161],[168,204],[256,241],[312,287]],40,true)
   limb(p,'M263 269 Q216 327 104 258',93,257,3.27)
   limb(p,'M294 281 Q374 307 400 199',401,191,-1.18)
   if(!open){g.translate(-12,90);g.rotate(-.291)}
   for(let j=0;j<6;j++){
      g.save();g.translate(0,j*19);g.rotate(-j*.054)
      p.plate('M209 69 Q134 57 115 31 Q114 87 185 110Z',151+j*7,4,76)
      g.restore()
   }
   p.plate('M178 109Q111 82 161 39Q159 70 204 75 L312 98 Q321 50 298 34 Q362 50 338 123Z',194,5,66)
   p.plate('M294 54 Q347 71 345 105 Q392 136 351 151 Q334 157 311 144 Q262 124 221 165 Q176 172 166 138 Q174 64 294 54Z',192,5,71)
   p.plate('M212 135 Q167 98 133 139 Q152 156 193 152 L203 169Z',206,4,84)
   p.plate('M210 98 Q254 102 244 79 L257 84 L264 68 Q314 67 310 104 L246 126Z',221,4,95)
   p.oval(284,107,24,13,227,-.39,4,68)
   p.oval(292,104,9,9,69)
   p.oval(295,101,4,4,230)
   p.oval(346,117,34,24,231,.469,4,81)
   p.oval(360,116,9,6,89,.54)
   p.oval(325,138,29,16,216,-.356,4,85)
   g.save()
   if(!open){g.translate(4,48);g.scale(1,.67)}
   p.plate('M197 160 Q236 123 339 150 Q351 167 340 186 Q303 176 243 187 L324 219 L325 248 Q270 230 224 199 Q191 183 197 160Z',93,6,60)
   for(let j=0;j<6;j++){
      p.oval(253+j*15,164,8,13,211,-.365,2,91)
      p.oval(242+j*13,190+j*6,7,13,206,.31,2,93)
   }
   p.plate('M288 168L353 169L338 195L322 177L288 176Z',232,3,63)
   const jaw='M342 148 C317 143 212 136 214 167 Q215 191 321 239'
   p.line(jaw,69,26)
   p.line(jaw,215,17)
   g.restore()
   if(open)p.plate('M250 180 C281 168 374 212 348 238 Q320 186 250 180Z',218,4,73)
}

// Small fired brick, Geonchunmun. A different running profile and a
// long, uncluttered crest fit the low rectangle of the bond.
function runner(p:Cut){
   const {g}=p
   g.scale(1,1.61)
   g.translate(0,24)
   for(const [x,y,d] of [[119,202,-1],[196,197,1],[357,192,-1],[420,208,1]])
      limb(p,'M'+(x-19*d)+' '+(y-52)+'L'+x+' '+y,x,y,d<0?2.378:.83)
   const path='M88 78 C37 225 155 233 202 119 C253 2 320 21 364 91 Q416 177 454 208'
   p.line(path,63,57);p.line(path,185,47)
   const rings=new Path2D()
   rings.moveTo(88,78);rings.bezierCurveTo(37,225,155,233,202,119)
   rings.bezierCurveTo(253,2,320,21,364,91);rings.quadraticCurveTo(416,177,454,208)
   g.save()
   g.lineWidth=46;g.setLineDash([3.8,16]);g.lineCap='butt'
   g.strokeStyle=p.ink(83);g.stroke(rings)
   g.restore()
   for(let j=0;j<3;j++){
      const d='M'+(206-j*13)+' 126 C234 33 325 '+(17-j*16)+' 363 '+(88-j*14)+' Q413 151 468 211'
      p.line(d,71,11);p.line(d,213,5)
   }
   p.plate('M53 80Q85 81 71 54Q66 24 111 45 Q141 67 103 87 L77 118Z',186,5,76)
   p.line('M87 62C58 93 12 77 35 55M101 54Q150 35 121 23',222,11)
   p.oval(81,61,15,12,224,0,4,74)
   p.oval(78,61,7,6,61)
   p.scroll(56,112,23,1.54,-6.2,10,217)
   p.scroll(450,95,24,1.021,7,9,206)
}

// Four different cuts share one set of mip levels. Keep the edge of
// each tile blank, including along the joints of the voussoirs.
export function keystones(g:Ctx){
   const p=new Cut(g)
   g.fillStyle=p.ink(92)
   g.fillRect(0,0,512,512)
   for(let i=0;i<4;i++){
      g.save()
      g.translate(i%2*256,Math.floor(i/2)*256)
      g.scale(.5,.5)
      if(i===0)headOn(p)
      else if(i===3)runner(p)
      else profile(p,i===1)
      g.restore()
   }
}

// Arch opening centred on (256,256) in the upper half of the sheet.
// Bind the little flames to the true angle, even at the springing.
function lintel(p:Cut){
   const {g}=p
   g.save()
   g.translate(256,256)
   for(const r of [178,202]){
      const arc=new Path2D()
      arc.arc(0,0,r,PI+.105,PI*2-.105)
      p.line(arc,174,6)
   }
   for(let j=-16;j<=16;j++){
      g.save()
      g.rotate(j*.087)
      p.plate('M-7 -197 C-3 -185 -12 -188 -4 -181 Q6 -176 6 -190 Q1 -184 -7 -197Z',226,1.5,97)
      g.restore()
   }
   for(const d of [-1,1]){
      g.save()
      g.scale(d,1)
      const cloud='M0 -237 H97 Q116 -236 114 -218 V-207 H92 V-222 H57 Q45 -220 45 -211 H71 M147 -224 V-199 H122 V-189 H153 V-211 M0 -215 H25 Q35 -218 29 -227 H17 M86 -213 V-202 H103 M134 -236 H177 Q193 -223 175 -216 L164 -228 M196 -233 H220 Q246 -231 243 -205 L240 -28 Q226 -7 211 -26 V-74 H228 M218 -55 V-39 M229 -85 V-107 H209 Q208 -129 220 -125 H229 V-153 H205 V-177 H228 V-213 Q215 -222 210 -207 M186 -166 V-197 H202 M179 -180 H158 V-160 H190 V-144 H172 M195 -137 V-104 H185 V-118'
      p.line(cloud,61,12)
      p.line(cloud,188,8)
      for(const [x,y,r,a] of [[104,-221,10,4],[21,-224,8,1],[138,-215,12,2],[131,-174,10,1],[183,-136,10,3],[217,-92,9,5],[212,-155,11,0],[196,-47,9,1],[181,-202,14,2],[218,-198,14,0]]){
         p.scroll(x,y,r,a,6.65,5,204)
      }
      g.restore()
   }
   for(let j=0;j<4;j++)p.oval(0,-219-8*j,3.1,3,201,0,1)
   g.restore()
}

// A low brick parapet. The frame and the fire-cross are red clay left
// proud of the lime. The dark openings form a separate staggered grille.
export function parapet(g:Ctx){
   const p=new Cut(g)
   g.fillStyle=p.ink(88);g.fillRect(0,0,256,256)
   for(const s of [-1,1]){
      g.save()
      if(s<0){g.translate(256,0);g.scale(-1,1)}
      const fret='M6 6V250M13 12H52V21H24V32H63V12H85V24H72V35H96V12H119V29H111 M125 12V44H72V57H19V93H45V80H32V70H58V105H12V141H44V120H25V127H34 M14 153H57V118H70V62H114V100H83V74H102V89 M15 163H44V194H15V213H48V205H61V156M34 174V182H19V163 M12 244V226H46V244H25 M59 238H104V216H86V228H76V204H125V247H114 M73 119H88V111H65 M74 190H90V181H81'
      p.line(fret,61,10)
      p.line(fret,196,6)
      p.plate('M128 136 Q117 134 108 117 Q105 126 115 139 L126 151 L126 157 Q112 152 110 144 Q105 146 107 151 Q91 147 89 134 Q82 135 89 151 L79 145 Q85 166 111 160 L125 167 Q122 179 110 171 Q115 184 128 185Z',209,3,54)
      g.restore()
   }
   p.plate('M122 174 Q124 148 120 135 Q129 129 128 110 Q142 133 132 174Z',209)
}
export function grille(g:Ctx){
   const p=new Cut(g)
   g.fillStyle=p.ink(41);g.fillRect(0,0,256,256)
   for(const x of [4,84,172,252])p.line('M'+x+' 3V253',194,8)
   for(let k=0;k<=18;k++){
      const y=k*13.76+4
      const mid=k>6&&k<12
      p.line('M4 '+y+'H'+(mid?84:252)+'M172 '+y+'H252',193,6)
      for(const x of [44,128,212])if(Math.floor((k+x/40)%4)<2&&k<18&&((k<6||k>=12)||x!==128))
         p.line('M'+x+' '+y+'v13',191,6)
   }
   p.line('M85 113H172 M85 142H172 M128 113V168',198,7)
}
export function stoneDoor(g:Ctx){
   const p=new Cut(g)
   g.fillStyle=p.ink(104);g.fillRect(0,0,512,512)
   lintel(p)
   g.translate(0,256)
   parapet(g)
   g.translate(256,0)
   grille(g)
}
