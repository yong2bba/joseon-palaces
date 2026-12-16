import {Cut} from './cut'

// Four dies for small fired bricks. Keep the grounded bird of the west
// gate distinct from the long-legged bird in flight above the garden arch.
export function moonArt(g:CanvasRenderingContext2D){
   const m=new Cut(g)
   g.fillStyle='#383838'
   g.fillRect(0,0,512,512)
   // The outer quills turn back along the left edge of the square.
   for(let j=0;j<5;j++){
      const x=31+10*j,y=31+j*33
      m.scroll(x,y+8,19,1.4,6.8,8,166)
      m.line('M'+x+' '+(y+25)+' Q78 '+(y+32)+' 105 150',148,11)
   }
   for(let j=0;j<6;j++){
      const y=15+j*17,x=156-j*11
      m.plate('M106 135 Q51 '+(y+6)+' '+x+' '+y+' Q94 '+(y+11)+' 138 140 Z',149+j*7,3,63)
      m.line('M110 136 Q70 '+(y+16)+' '+(x-13)+' '+(y+5),222,4)
   }
   m.plate('M95 143 Q48 157 52 232 C91 193 101 248 146 213 Q186 193 194 231 Q214 188 151 151 Z',168,4,66)
   for(let j=0;j<4;j++){
      m.line('M68 '+(182+j*12)+' C102 '+(159+j*17)+' 110 '+(224+j*9)+' 149 '+(178+j*9),90,8)
      m.line('M71 '+(178+j*12)+' C102 '+(155+j*17)+' 110 '+(220+j*9)+' 149 '+(174+j*9),222,5)
   }
   m.plate('M111 125 Q186 137 181 82 C164 63 166 34 199 46 Q236 50 237 77 L209 67 C234 143 194 180 148 182 Z',181,4,67)
   m.line('M196 120 Q214 96 196 75 L196 64',225,8)
   m.line('M191 101 Q186 88 188 79 M183 118 Q178 104 182 98',99,5)
   for(const tip of [143,162,187])m.line('M191 53 Q174 51 '+tip+' 16',187,8)
   m.oval(195,55,7,7,226,0,2)
   m.oval(196,55,3.6,3.6,47)
   m.oval(134,138,56,36,183,.28,4,83)
   for(let i=0;i<3;i++)for(let j=0;j<5;j++){
      const x=105+16*j-i*4,y=113+i*16+j*3
      m.line('M'+x+' '+y+' q-8 14 7 10',107,4)
   }
   m.line('M151 176 Q196 164 224 207 M165 184 Q205 180 215 224',199,8)
   m.line('M173 175 L198 229 M173 176 L235 181',167,5)

   g.save();g.translate(256,0)
   m.plate('M129 53 Q163 119 128 215 Q90 146 129 53Z',177,5,72)
   m.oval(128,90,12,19,221)
   for(const side of [1,-1]){
      g.save();g.translate(128,0);g.scale(side,1)
      m.plate('M12 136 C40 21 110 9 119 67 Q122 112 86 106 Q114 74 83 75 C54 75 60 122 91 143 Q79 153 66 149 L78 181 Q68 185 55 175 L53 212 Q31 204 12 170Z',182,5,76)
      m.line('M19 144 Q54 32 100 58 Q110 65 109 76',225,6)
      m.oval(12,75,5,7,209,0,3)
      m.oval(13,74,2.4,3,78)
      g.restore()
   }
   g.restore()
   g.save();g.translate(0,256)
   m.line('M78 119 L21 222 M97 123 L38 226',171,9)
   m.plate('M28 199 L79 93 L119 74 L190 104 Q148 165 70 177Z',147,4,68)
   m.line('M133 153 C130 242 232 170 186 132 C168 99 190 80 207 77 L237 54',194,13)
   m.line('M143 76 Q179 27 225 32 L188 104',182,14)
   m.oval(205,81,17,11,219,-.51,3)
   m.oval(206,78,4,4,55)
   for(let j=0;j<5;j++){
      const y=42+j*18
      m.plate('M172 117 Q135 '+(y-16)+' 18 '+y+' Q42 '+(y+14)+' 92 '+(y+27)+'Z',142+15*j,3,80)
      m.line('M39 '+(y+3)+' Q104 '+(y+7)+' 149 111',221,4)
   }
   g.restore()
   g.save();g.translate(384,384);g.scale(.95,1.89)
   g.textAlign='center';g.textBaseline='middle';g.fillStyle='#cecece';g.font='75px Bukgwol'
   g.fillText('門輝延',0,0,220)
   g.restore()
}
