// Changgyeonggung. Compare NRICH 1088 and 1089 with the old oblique
// photograph in KHS 1111102260000 (two stairs on the same negative).
// All grey levels are cutting depths. No source pixels are used.
import {Cut} from './cut'
import {cloud} from './phoenix'
type Ctx=CanvasRenderingContext2D
const {sin,cos,PI}=Math

function borders(p:Cut,high:boolean){
 const {g}=p
 g.fillStyle=p.ink(217)
 g.fillRect(0,0,512,512)
 p.line('M6 6H506V506H6Z',118,3)
 for(const a of [-1,1])for(const b of [-1,1]){
    g.save()
    g.translate(a<0?512:0,b<0?512:0);g.scale(a,b)
    p.plate('M9 10H202Q146 23 100 98Q51 118 10 238Z',78)
    p.plate('M12 59C31 93 67 84 78 42Q83 84 103 68Q89 94 68 77Q82 113 47 111Q69 91 38 82Q7 81 12 59 M74 29Q91 48 111 17Q129 38 74 29',178,2)
    p.flower(high?49:51,high?51:41,high?31:35,high?8:10)
    p.scroll(46,102,17,.22,7.01,8)
    p.scroll(21,86,9,-.38,6,6)
    p.scroll(106,28,15,-.98,-6,9)
    if(high){
       p.scroll(137,19,13,.078,-6,6)
       p.line('M22 107C7 123 25 145 34 126C43 104 6 116 19 182',178,6)
    }else{
       p.line('M33 106Q11 139 31 146Q15 165 21 192M111 17Q147 4 164 19Q195 7 203 12',191,7)
       p.line('M18 37Q12 80 56 78Q87 81 91 40',200,4)
    }
    g.restore()
 }
 const contour=new Path2D()
 for(const a of [-1,1])for(const b of [-1,1]){
    // Four concave cusps close a tall pointed field. The shoulder of
    // the higher panel is slightly squarer than that of the lower one.
    const t=new Path2D(high?
       'M256 23C221 50 119 36 100 109Q63 126 60 170Q55 217 34 256':
       'M256 27C200 52 131 41 93 111Q57 133 55 193Q54 232 34 256')
    const m=new DOMMatrix([a,0,0,b,a<0?512:0,b<0?512:0])
    contour.addPath(t,m)
 }
 p.line(contour,91,29)
 p.line(contour,205,23)
 p.line(contour,115,5)
 const well=new Path2D(high?
   'M256 37C213 63 136 53 109 118Q72 132 67 175Q62 224 46 256Q62 288 67 337Q72 380 109 394C136 459 213 449 256 475C299 449 376 459 403 394Q440 380 445 337Q450 288 466 256Q450 224 445 175Q440 132 403 118C376 53 299 63 256 37Z':
   'M256 41C201 63 145 56 102 120Q67 136 65 196Q64 234 45 256Q64 278 65 316Q67 376 102 392C145 456 201 449 256 471C311 449 367 456 410 392Q445 376 447 316Q448 278 467 256Q448 234 447 196Q445 136 410 120C367 56 311 63 256 41Z')
 p.plate(well,74,2,105)
 g.clip(well)
}
function wings(p:Cut,high:boolean){
 const {g}=p
 // Scalloped inner rows with two fans of pointed primaries at the
 // shoulder and the long tail swept out behind the folded wing.
 for(let i=0;i<7;i++){
    const sp=high?i*8.9:i*7
    g.save()
    g.translate(high?sp+6:sp-8,(high?-1.36:-1)*sp)
    g.rotate((i-3)*.052)
    p.plate(high?'M119 229Q88 160 135 163Q119 177 159 224L171 251Z':'M128 219Q97 165 111 150Q128 158 167 205L171 239Z',158+i*5,2.31,83)
    g.restore()
 }
 for(let i=0;i<6;i++){
    g.save()
    g.translate(9*i,11*i)
    p.plate('M141 265Q110 282 98 339Q112 353 115 340L157 285Z',176-i*3,1.94,85)
    g.restore()
 }
 // Little secondary wing spreading across the side of the panel.
 for(let i=-5;i<=5;i++){
    const a=i*.18+.41,x=99+38*(1-cos(a)),y=252+47*sin(a)
    p.oval(x,y,36,8.7,157,-a,1.74,85)
 }
 for(let i=0;i<5;i++)for(let j=-5;j<=5;j++){
    const a=j*.205+.211,x=205-(98-14*i)*cos(a),y=239+(91-11*i)*sin(a)
    p.oval(x,y,19-i,11-i*.656,173+i*7,-a*.705,1.995,91)
 }
 for(let i=0;i<3;i++)p.oval(137-i*16,251+i*5,12,14,196,i*.32,2,82)
 p.scroll(109,258,18,.371,6.515,7.64,201)
 const stem=high?'M173 356Q212 302 174 268Q142 238 185 188Q209 162 220 108':
     'M141 393Q230 315 181 267Q158 245 199 200Q227 178 137 108'
 p.line(stem,87,15)
 p.line(stem,214,8)
}
function neck(p:Cut,high:boolean){
 const {g}=p
 g.save()
 // The heads look inward, one above and one below the central curl.
 p.plate('M173 244C194 205 206 244 204 269Q199 295 221 296L232 284Q251 281 259 301Q245 320 224 322C163 325 181 283 173 244Z',202,2.8,79)
 if(high){
    p.plate('M209 307Q215 324 193 337Q221 341 228 325Q225 341 195 365Q231 362 241 334Q256 315 249 305L232 310Z',188,2.4,87)
    p.line('M201 348Q224 343 239 315M225 344Q250 311 247 302',109,3)
    p.line('M231 333Q232 362 204 392M243 330Q256 357 227 371Q222 389 216 401',179,7)
 }else{
    p.plate('M213 304Q218 323 193 323Q195 343 216 333Q243 350 251 326L243 302Z',173,2.5,81)
    for(let i=0;i<3;i++)p.oval(207+i*13,329+2*i,13,7,182,-.631,2)
    p.scroll(205,285,14,-.41,6.3,6.3,179)
 }
 p.plate('M211 308Q223 285 222 270Q247 275 257 298Q246 316 215 318Z',220,2.36,100)
 p.plate('M242 293Q253 297 261 278L254 254Q284 278 259 307Z',188,2.24,84)
 p.line('M258 299Q269 279 259 269',91,3.511)
 p.oval(236,298,8,6.33,111,-.58,1.996)
 p.oval(237,296,3.6,4.4,236)
 for(let j=0;j<4;j++)p.oval(185+j*7,229-j*8,9.239,8,205,0,1.92)
 g.restore()
}
function panel(g:Ctx,high:boolean){
 const p=new Cut(g)
 g.save()
 borders(p,high)
 for(let j=0;j<2;j++){
    for(const [x,y,k] of [[186,102,.785],[251,83,1.015],[297,102,.993],[334,116,.724],[86,201,.712]]){
       cloud(p,x,y,k,high?-1:1)
    }
    for(let k=0;k<3;k++){
       g.save()
       g.translate(k*11,0)
       p.line(high?'M248 191Q224 174 239 152Q253 129 237 126':'M235 198Q283 154 219 142Q186 135 216 124',149,8.4)
       g.restore()
    }
    if(!high)for(let i=0;i<3;i++)p.flower(354-i*13,112+i*18,16.5,7)
    wings(p,high)
    g.translate(512,512);g.rotate(PI)
 }
 p.scroll(256,256,35.3,1.05,6.517,13,192)
 for(let j=0;j<2;j++){
    neck(p,high)
    g.translate(512,512);g.rotate(PI)
 }
 g.restore()
}
export const upper=(g:Ctx)=>panel(g,true)
export const lower=(g:Ctx)=>panel(g,false)


// NRICH 1039 and 1040. Each narrow facing has two shoots issuing
// from the middle. On the lowest stone three fields meet, separated
// by a bundle of fine vertical reeds.
export function palmettes(g:Ctx){
 const p=new Cut(g)
 for(let j=0;j<4;j++){
    g.save()
    g.translate(0,j*128)
    g.fillStyle=p.ink(215);g.fillRect(0,0,512,128)
    g.fillStyle=p.ink(72);g.fillRect(13,13,486,102)
    p.line('M14 14H498V114H14Z',104,3)
    g.translate(256,64)
    for(const s of [-1,1]){
       g.save();g.scale(s,1)
       if(j===3){
          p.plate('M-6 41C25 5 77 6 82 -24Q114 -14 86 6Q67 21 116 27C178 43 149 -39 210 -29Q170 -18 183 -2Q221 -19 228 26C196 -12 203 53 165 29Q117 57 88 29Q63 43 63 18Q37 20 19 46Z',180,3,91)
          p.scroll(132,-8,27,.651,-6.64,12,186)
          p.scroll(51,-27,21,-.713,6.188,14,174)
          p.scroll(22,-19,17,.37,6.224,11,164)
          p.line('M9 34Q69 -37 107 17Q125 33 169 17Q225 -6 210 -34',205,10)
       }else{
          if(j===2)g.scale(1,-1)
          p.line('M-3 33C37 -31 98 -51 147 -12C187 20 197 39 220 -21',187,13)
          p.plate('M44 -9Q6 -2 10 -31Q33 -21 40 -43Q61 -46 59 -28Q79 -38 89 -22Q74 0 44 -9 M108 -29Q116 -46 135 -32Q152 -47 163 -29Q184 -31 184 -10Q164 5 151 -11Z',164,2.064)
          p.scroll(102,14,31,-.16,-6.751,14,177)
          p.scroll(53,24,20,1.01,6,12,172)
          p.scroll(214,-13,23,1.013,6.142,12,189)
          p.line('M37 44Q28 19 40 12Q61 -5 83 28M118 16Q136 37 167 32Q187 28 201 41',175,8)
          if(!j)p.oval(0,43,56,10,211,0,3)
       }
       g.restore()
    }
    g.restore()
 }
}
