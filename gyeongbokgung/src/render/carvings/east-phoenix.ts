import {Cut} from './cut'
import {frame} from './phoenix'

type Ctx=CanvasRenderingContext2D
const {sin,cos,PI}=Math
// Two fans of scalloped coverts, then the splayed primaries. The narrow
// folded wing reappears past the body. Normalised to the stone, so that
// the same sculpting tool works on the two different stair gradients.
function spread(p:Cut){
   const {g}=p
   for(let i=0;i<6;i++){
      const x=136+i*9,y=111-i*11
      p.plate(`M${111+i*8} 163Q${x-21} ${y-15} ${x} ${y}L${x+8} 162Q${x} 226 146 243Z`,154+i*6,2,89)
   }
   for(let i=0;i<6;i++){
      const t=i*9
      p.plate(`M126 ${332+t} Q112 ${338+t} 115 ${349+t} L${173+t*.46} ${321+t*.5} Q206 288 173 274Z`,179-i*4,2,90)
   }
   for(let i=-6;i<=6;i++){
      const a=i*.211,x=104-36*cos(a),y=208+33*sin(a)
      p.oval(x,y,18,5,156,-a,1.61)
   }
   p.oval(100,211,25,19,178,.14,2.8)
   p.scroll(101,212,17,.33,6,6.5,201)
   for(let i=0;i<5;i++){
      const radius=94-i*14
      for(let j=0;j<12;j++){
         const a=-1.18+j*.211+i*.037
         const x=193-radius*cos(a),y=213+(radius-10)*sin(a)
         p.oval(x,y,17-i,11-i*.57,178+i*8,-a*.73,1.5,108)
      }
   }
   p.line('M183 56C191 90 214 118 180 174Q145 218 207 269Q250 303 116 391',96,15)
   p.line('M183 56C191 90 214 118 180 174Q145 218 207 269Q250 303 116 391',212,9)
}
function bird(p:Cut){
   const {g}=p
   // Leg, talons and trailing plumes behind the neck.
   p.line('M154 226Q210 222 224 282L252 276 M219 276Q186 279 199 293 Q214 299 212 287 M199 272Q156 269 154 302',144,9)
   for(let j=0;j<3;j++){
      g.save()
      g.translate(-3*j,j*22)
      p.plate('M187 51C250 29 257 126 379 101Q320 139 255 108Q231 92 223 90L217 99Q192 85 187 51Z',134,2.7,78)
      p.line('M230 69Q257 95 323 106',79,3)
      g.restore()
   }
   spread(p)
   // Profile, comb, beak and long, turning neck. The beaks flank the
   // central spiral. This slab has no inscribed plum or flames there.
   p.plate('M168 221Q186 232 196 195C201 164 229 149 252 160Q261 164 263 181Q253 182 243 176L224 197C214 230 202 247 182 251Q154 246 168 221Z',200,2.8,80)
   p.plate('M249 166Q247 150 262 156Q278 161 265 180Q269 158 255 170Q251 180 249 166Z M211 169C178 171 192 129 171 141Q183 152 167 169Q153 144 134 153Q151 138 148 113Q173 137 173 124Q194 124 196 144Q186 153 211 169Z',162,2,94)
   p.line('M219 182Q244 195 252 172',96,3)
   p.scroll(222,198,13,.44,6.1,5.6,190)
   p.plate('M231 171Q245 170 249 181Q239 184 231 171Z',94)
   p.oval(240,177,3.35,2.94,218)
   p.plate('M251 178Q266 183 263 199L250 188L243 184Z',196,2,83)
   p.line('M247 184L258 190',89,2)
   for(let j=0;j<5;j++)p.oval(176+j*4,218+j*9,10,8,211,.39,1.7)
}

function wisps(p:Cut){
   const {g}=p
   // The long ribbons above each crown make a second, wider S.
   p.plate('M211 39Q260 45 279 73Q313 114 370 93Q401 83 422 159Q391 119 344 139Q290 158 245 107Q206 76 211 39Z',132,3,78)
   for(const [x,y,r,a] of [[239,70,22,-1],[282,49,20,-1],[258,86,24,1],[295,82,20,-1],[266,117,22,-1],[344,102,26,-1],[322,132,24,1],[417,186,24,1],[404,155,16,-1]]){
      g.save()
      p.scroll(x,y,r,1,a*6.35,11,178)
      g.restore()
   }
   p.line('M270 127Q226 99 215 120Q222 140 244 133Q266 133 283 159Q288 179 298 158Q260 138 259 139',177,8)
}
export function injeong(g:Ctx){
   const p=new Cut(g)
   g.save()
   g.clip(frame(p,'injeong'))
   for(let i=0;i<2;i++){
      if(i)g.transform(-1,0,0,-1,512,512)
      bird(p)
      wisps(p)
   }
   p.oval(256,256,34,32,87)
   p.scroll(256,256,32,-1.13,7.86,16,218)
   p.line('M218 248Q222 226 248 225M294 264Q290 286 264 287',170,5)
   g.restore()
}

// Separate tools for the four repeated reliefs of the riser. NRICH
// 1041 shows two flowering scrolls and two with recurved foliage.
export function flowerBands(g:Ctx){
  const p=new Cut(g)
  for(let j=0;j<4;j++){
    g.save();g.translate(0,j*128)
    g.fillStyle=p.ink(215);g.fillRect(0,0,512,128)
    g.fillStyle=p.ink(78);g.fillRect(13,14,486,100)
    g.save();g.beginPath();g.rect(13,14,486,100);g.clip()
    g.translate(256,64)
    for(let i=0;i<2;i++){
       if(i)g.scale(-1,1)
       if(j===0){
          p.line('M0 27Q63 -74 114 -17C158 39 178 48 203 22Q247 -37 151 -35 M221 3Q219 -29 235 -35',182,14)
          p.scroll(63,21,24,0,7,12,192)
          p.scroll(17,-18,25,.54,-6,12,197)
          p.flower(154,1,36,7)
       }else if(j===1){
          p.line('M0 17C27 -55 82 -48 113 -1S208 40 212 -8Q201 -51 167 -27Q143 3 185 7',193,16)
          p.plate('M36 1Q17 48 44 38Q65 24 79 45Q79 31 104 37Q99 18 84 14Q117 6 72 -13Q88 23 57 10Q41 -11 36 1 M111 -15Q141 -18 137 -39Q83 -32 111 -15',174)
       }else if(j===2){
          p.line('M0 32Q32 -101 120 -1Q178 65 216 5Q237 -42 173 -32',189,14)
          p.flower(61,8,35,8)
          p.flower(178,-1,26,7)
          p.plate('M111 -17Q90 -35 93 -46Q119 -45 123 -22Q138 -59 164 -35Q145 -22 111 -17 M116 13Q98 42 76 25Q106 23 114 8Q141 15 143 31Q113 44 116 13',185)
       }else{
          p.plate('M2 -37Q56 -58 91 -11Q111 -45 163 -45Q161 -30 193 -31Q163 -8 126 -10Q89 4 169 31L151 41Q91 50 66 5Q49 -15 20 -4Q36 16 58 13Q41 35 5 19Q-5 11 17 -19Q15 -21 2 -37',194,2)
          p.scroll(181,5,33,-.071,-8,14,201)
          p.line('M1 25Q47 59 69 18',178,10)
       }
       p.plate('M229 4Q212 28 241 44Q239 26 229 4 M226 -15Q215 -38 239 -44Q229 -29 226 -15',182)
    }
    if(j===2)p.oval(0,34,13,9,204,0,2)
    g.restore();g.restore()
  }
}
