import {Cut} from './cut'
import {rollArt} from './tile-art'
import {frame,cloud} from './phoenix'
type Ctx=CanvasRenderingContext2D
const {PI,cos,sin}=Math

// KCISA 111978-9. The paired birds lie across the panel. The narrow
// necks circle the centre, the tips of the wings open above and below
// each body. Keep sprays of small blossoms in two opposite shoulders.
function gateBird(p:Cut,high:boolean){
 const {g}=p
 for(let i=0;i<2;i++){
    g.save()
    if(i){g.translate(0,512);g.scale(1,-1)}
    // Group the primaries into a wide comb and a shorter dark row.
    for(let j=0;j<8;j++){
       g.save()
       g.translate(j*6,8-j*4)
       p.plate('M119 230Q88 181 115 154Q104 187 145 208L151 233Z',161+4*j,2.61,72)
       g.restore()
       p.oval(143+1.44*j,195+7.93*j,34,6,165+j,0,1.549,66)
    }
    for(let j=0;j<4;j++)p.oval(153+j*7.3,226-j*3.2,27,7,187,-.772,1.993,67)
    g.restore()
 }
 for(let i=-4;i<=4;i++){
    const a=i*.173
    p.oval(86+11*(1-cos(a)),256+34*sin(a),22,6.4,173,a,2,73)
 }
 p.plate('M76 253Q86 229 120 231Q168 234 185 217Q202 172 227 180Q202 206 211 232Q222 277 175 285Q141 295 92 280Z',197,3,65)
 for(let j=0;j<5;j++){
    g.save()
    g.translate(86+j*20,232+3*sin(j*.8))
    p.line('M17 4Q7 18 11 26Q6 30 8 44M24 24Q18 27 19 32',97,3.5)
    g.restore()
 }
 p.plate('M165 236Q185 226 192 204Q199 218 192 224Q207 224 210 241Q191 232 189 251Q178 237 165 236',217,2.115)
 // Long crest, beak and the receding, much shorter second neck plume.
 p.plate('M195 218Q165 209 201 177Q235 134 270 159Q284 188 245 184L221 175Q206 193 212 211Z',196,3.412,58)
 p.plate('M254 171C244 149 289 113 367 100Q329 112 291 151Q342 142 341 161Q309 169 270 174Z',177,3,69)
 p.plate('M243 182Q261 187 270 209L270 224Q259 210 228 192Z',202,2.863,80)
 p.oval(241,159,25,21,217,-.33,2.81,77)
 p.oval(242,155,9.2,8,93,0,2.7,168)
 p.oval(244,154,4.9,4.5,203)
 p.line('M232 182Q221 191 219 198M223 145Q203 151 196 166M248 189Q268 200 265 218',115,3)
 if(high){
    p.line('M227 146Q204 127 199 153M243 135Q239 119 225 122M258 139Q277 126 277 115',155,6)
    p.oval(206,196,15,5,214,-.42,2)
 }else p.scroll(203,188,10,.473,-6.72,5.2)
}

export function westGateBirds(g:Ctx){
 const p=new Cut(g)
 g.save()
 const well=frame(p,'gate')
 g.clip(well)
 for(let i=0;i<2;i++){
    for(const [x,y,r] of [[169,126,21],[201,99,22],[240,97,24],[280,79,18],
        [196,146,14],[146,146,11],[170,173,21],[202,171,17]])p.flower(x,y,r,8)
    for(const [x,y,w] of [[103,307,.721],[92,345,.632],[124,361,.653],[151,392,.911],[205,379,.722]]){
       cloud(p,x,y,w,-1)
    }
    p.line('M210 387Q174 427 127 431Q204 435 245 388Q232 403 193 451',155,10)
    g.translate(512,512);g.rotate(PI)
 }
 for(let i=0;i<2;i++){
    gateBird(p,i===0)
    g.translate(512,512);g.rotate(PI)
 }
 p.line('M270 218Q244 210 228 219Q244 240 235 255C228 275 207 295 213 313Q222 272 252 271',167,13)
 p.scroll(256,256,28,.008,6.373,15,214)
 g.restore()
}

// Shorter frontal carving directly below the sloping slab. The slots
// are shared by the three riser courses at the throne hall.
export function westRisers(g:Ctx){
 const p=new Cut(g)
 for(let j=0;j<4;j++){
    g.save()
    g.translate(0,128*j)
    g.fillStyle=p.ink(213);g.fillRect(0,0,512,128)
    g.fillStyle=p.ink(71);g.fillRect(12,10,488,108)
    p.line('M17 16H495V112H17Z',131,5)
    for(let i=0;i<4;i++){
       const x=82+116*i
       g.save()
       g.translate(x,64)
       g.scale((i+j)%2?-1:1,1)
       if(j){
          p.line('M-64 31Q-31 -7 2 -27Q34 -43 58 24Q86 47 109 6',185,11)
          p.flower(0,1,j===1?27:31,j===2?6:8)
          p.plate('M20 25Q33 31 40 6Q43 30 34 36L7 40Z',159,3)
       }else{
          p.plate('M-48 -21Q-35 -45 -1 -17Q6 -34 41 -23Q54 -4 36 10Q23 9 19 -8Q6 44 -19 35Q-48 29 -28 8Q-20 6 -11 14L-11 -2Q-39 11 -48 -21',191,3,76)
          p.scroll(7,9,23,-1.026,6.31,9,207)
       }
       g.restore()
    }
    g.restore()
 }
}


// Stucco-free head turned downwards, open pinions above three rows
// of short coverts. The branch runs along the crown (KCISA 115396).
// Reuse the quadrant for a flower seal absent from this palace.
export function westRoll(g:Ctx){
 rollArt(g)
 const c=new Cut(g)
 g.save();g.translate(256,256)
 c.plate('M0 0H256V256H0Z',136)
 c.plate('M129 6C208 6 247 57 245 117C244 177 204 216 129 245C54 219 12 176 12 115C12 55 56 6 129 6Z',211,5,75)
 c.plate('M130 25C190 24 230 68 228 113C228 168 198 200 129 224C66 202 28 163 28 117C27 67 73 23 130 25Z',117,4,68)
 c.line('M64 51Q131 24 193 51',186,6)
 for(const s of [-1,1]){
    g.save();g.translate(128,0);g.scale(s,1)
    for(let j=0;j<3;j++){
       const x=12+j*16,y=36+j*j
       c.line('M'+x+' '+y+' l11 11 M'+(x-3)+' '+y+' l13 -5',190,5)
    }
    g.translate(0,s*6)
    c.plate('M5 99Q51 94 76 73Q98 93 86 129C78 159 55 158 13 144Z',185,4,63)
    for(let j=0;j<8;j++){
       const x=12+j*9,y=119-j*1.6,m=98-j*3.3
       const d='M'+x+' '+y+' q2 -16 -5 '+(m-y)
       c.line(d,63,7);c.line(d,222,4)
    }
    for(let n=0;n<3;n++)for(let j=0;j<5;j++){
       const x=16+j*13-4*(n%2),y=116+n*11-j*2.3
       c.plate('M'+x+' '+y+' q5 -14 13 -4l-2 13q-3 -5 -12 3Z',198,2.1,80)
    }
    g.restore()
 }
 c.plate('M126 58C108 92 152 113 150 153L134 187Q111 177 121 154Q110 104 126 58Z',211,4,73)
 for(let j=0;j<5;j++){
    const x=136+(j-2)*5
    c.line('M'+x+' 169Q'+(x+14)+' 144 '+(x-11)+' 102Q'+(x-25)+' 75 '+(x-5)+' 53',99,3.7)
 }
 for(let i=0;i<7;i++){
    const a=67+11*i,x=122+(i-2)*2
    c.line('M'+(x-11)+' '+a+' l13 14 l9 -16',205,5)
 }
 c.plate('M146 149 Q141 168 122 165Q109 154 107 151C106 175 102 179 112 191Q123 199 135 187Q143 176 154 170Z',213,3,67)
 c.oval(119,181,5,7,49,.16,2.5,248)
 c.line('M126 189 q7 23 22 6 q11 -10 19 -5 q-9 -14 -18 -1',203,6)
 c.line('M109 185Q92 174 87 181M110 189Q89 188 91 196 M115 192 Q102 197 106 201',211,5)
 g.restore()
}

// NMK glass plate sh-6, the lower slab. More of the lower wing than
// of the upper is visible at the left. The opposing crowns enclose a
// single whirl. The restored upper slab is the weaker source.
function courtBird(p:Cut,cock:boolean,upper:boolean){
 const {g}=p
 g.save()
 if(!cock){g.translate(2,8);g.rotate(-.029)}
 for(let i=0;i<2;i++){
    g.save()
    if(i){g.translate(-18,519);g.scale(1,-1.053);g.rotate(.109)}
    // Leading edge rising to a sharp, independently curled tip.
    p.plate('M78 262C97 247 100 212 89 182Q98 142 147 127Q135 88 205 66Q162 111 193 153Q218 188 203 246Q171 288 78 262Z',144,4,57)
    for(let j=0;j<9;j++){
       const x=84+12*j,y=158-7*j
       const b=233+4.6*cos(j*.887)
       p.plate('M'+x+' '+b+'Q'+(x+7)+' '+(y+33)+' '+(x-1)+' '+y+
          'Q'+(x+17)+' '+(y-11)+' '+(x+15)+' '+(b-7)+'L'+(x+4)+' '+(b+9)+'Z',163+(j%4)*6,3.09,79)
       p.line('M'+(x+7)+' '+(b-23)+' Q'+(x+11)+' '+(y+27)+' '+(x+5)+' '+(y+14),113,2.3)
    }
    for(let row=0;row<3;row++)for(let j=0;j<6;j++){
       const x=99+j*17-4*(row%2),y=197+row*16-8*sin(j*.91)
       p.oval(x,y,12,16,168+10*row,-.196,2.763,80)
    }
    p.line('M197 231C215 171 152 135 204 80',210,8)
    g.restore()
 }
 // The short fanned tails at the two long sides of the shield.
 for(let j=-3;j<=3;j++){
    p.oval(82+2*j*j,247+j*13,26,9,173,-.11*j,2.97,68)
 }
 p.plate('M94 230Q150 225 191 242C207 233 174 208 191 164Q208 125 236 131Q259 154 226 186C199 213 240 253 197 281C159 309 94 277 84 253Z',196,4,71)
 for(let i=0;i<3;i++)for(let j=0;j<5;j++){
    const x=111+j*16-(i%2)*6,y=246+15*i+3*sin(1.957*j)
    p.line('M'+(x+10)+' '+(y-7)+'q-18 3 -5 15',95,3.01)
 }
 for(let j=0;j<4;j++)p.line('M204 '+(229-j*14)+' q11 8 18 1',88,2.84)
 // Two swept crest feathers and a small hooked bill, separated from
 // the cloud tips by the groove on the back of the bird's head.
 p.plate('M183 161Q192 128 224 123C224 88 264 75 288 61Q276 85 269 101C245 136 221 122 217 153Z',174,3,67)
 p.plate('M213 136Q248 127 272 101Q298 79 352 96C322 105 284 150 238 143Z',191,3,68)
 p.line('M233 130Q283 112 321 99',98,3.9)
 p.plate('M180 174C188 131 231 124 250 156Q276 172 288 191Q264 182 238 184Q222 202 199 185Z',202,3.71,63)
 p.oval(231,162,10.2,7,64,.119,2.943,235)
 p.oval(232,162,5.17,4.7,205)
 p.line('M247 166Q260 170 271 182M209 173Q208 186 196 178M222 153Q232 140 244 148',108,3)
 if(cock){
    for(let i=0;i<3;i++)p.oval(192+i*13,141-i*8,6,15,209,-.523,2.3)
    p.line('M243 184Q248 202 237 205Q222 203 234 192',166,7)
 }
 p.plate('M128 120Q153 86 200 75Q162 77 178 62Q211 40 258 50Q239 55 212 77Q169 90 128 120Z',184,3.147,67)
 if(upper)for(const [x,y,r] of [[109,394,19],[162,395,17],[141,421,21]])p.flower(x,y,r,7)
 g.restore()
}

function throneBirds(g:Ctx,upper:boolean){
 const p=new Cut(g)
 g.save()
 const well=frame(p,upper?'upper':'lower')
 g.clip(well)
 for(let k=0;k<2;k++){
    cloud(p,86,321,.717,-1)
    cloud(p,123,372,.684)
    cloud(p,205,422,.876)
    p.scroll(283,87,25,.831,7.496,9,183)
    p.line('M219 454Q282 437 299 409Q276 452 236 471M227 413Q271 413 285 394',172,10)
    g.translate(512,512);g.rotate(PI)
 }
 for(let k=0;k<2;k++){
    courtBird(p,k===1,upper)
    g.translate(512,512);g.rotate(PI)
 }
 p.plate('M251 210C300 205 302 291 256 294C234 299 235 318 213 320C239 291 216 284 224 247C227 232 247 241 251 210Z',172,4,73)
 p.scroll(256,257,34,-1.393,7.744,12,219)
 g.restore()
}
export function lowerCourt(g:Ctx){throneBirds(g,false)}
export function upperCourt(g:Ctx){throneBirds(g,true)}

// The lower stair has scrolls. Three distinct pairs of foliage
// and one long strip in the middle. Compare sh-6 and KCISA 62402.
export function courtRisers(g:Ctx){
 const p=new Cut(g)
 for(let i=0;i<4;i++){
    g.save()
    g.translate(0,128*i)
    g.fillStyle=p.ink(204);g.fillRect(0,0,512,128)
    g.fillStyle=p.ink(63);g.fillRect(11,8,490,112)
    p.line('M17 14H495V114H17Z',128,5)
    for(const k of [-1,1]){
       g.save();g.translate(256,64);g.scale(k,i===3?-1:1)
       p.line('M-16 16Q27 -42 57 -27C83 -7 79 26 115 27S168 -28 198 -18Q227 -9 222 13',193,12)
       p.plate('M89 -19Q115 -39 123 -27Q128 -19 112 -15Q137 -6 141 -31Q143 -7 138 3Q115 20 101 3Q87 -3 89 -19',174,4,75)
       p.scroll(58,3,26,4.34,6.679,11,172)
       p.scroll(183,7,21,1.077,-7.361,9.8,173)
       p.line('M33 -12Q21 -37 7 -37M70 27Q87 44 122 37M139 -23Q150 -41 178 -31',174,9)
       if(i===1||i===3)p.plate('M132 15Q147 -1 153 31Q154 8 169 12Q176 43 132 38Z',185,3,81)
       g.restore()
    }
    if(i===2||i===3)p.flower(256,68,28,i===2?7:9)
    else p.scroll(256,66,22,-.137,7.85,11,204)
    g.restore()
 }
}

// 2024 삼중계 상세 S2. The narrow panel has an open central
// field between the facing crests, and no large central whorl.
export function northCourt(g:Ctx){
 const p=new Cut(g)
 g.save()
 const well=frame(p,'lower')
 g.clip(well)
 for(let i=0;i<2;i++){
    g.save()
    g.translate(-17,9)
    g.scale(.971,.953)
    courtBird(p,!i,false)
    g.restore()
    p.line('M74 233Q35 141 93 121C129 101 113 180 81 147C74 134 97 129 94 142',175,8)
    p.scroll(76,189,20,.219,7.814,9.5,181)
    p.line('M153 417Q220 392 231 435C204 412 147 475 113 406Q149 426 164 409',164,13)
    p.line('M98 272Q70 348 118 391',198,10)
    g.translate(512,512);g.rotate(PI)
 }
 for(let i=0;i<2;i++){
    p.plate('M233 183Q249 166 269 191L256 218Q234 220 243 236Q272 232 268 252Q260 274 241 255C216 231 251 218 238 207Z',196,3.816,73)
    p.line('M243 202L266 196M247 227Q258 206 283 214',102,3)
    g.translate(512,512);g.rotate(PI)
 }
 g.restore()
}
