import {Cut} from './cut'
const {PI,sin,cos}=Math
// Moulded stamping bricks. Local canvas 256 × 176. The high points
// of each relief catch the sun, with cuts between fur, scales and toes.
function nati(c:Cut){
   const g=c.g
   for(const sign of [1,-1]){
      g.save()
      g.translate(128,0);g.scale(sign,1)
      c.plate('M0 19 C20 2 65 21 71 45 C95 67 66 106 113 99 Q86 129 59 94 L35 107 10 101Z',134,3,85)
      for(let j=0;j<6;j++){
         g.save();g.translate(-j*4.7,j*2)
         c.line('M13 19 Q48 14 64 48 C85 80 57 91 97 105',193,3.2)
         g.restore()
      }
      c.plate('M46 42 Q58 24 79 23 C92 20 100 13 101 10 Q100 35 61 61Z',173,3,88)
      for(let i=0;i<5;i++)c.line('M'+(63+i*7)+' '+(26-i)+'l5 '+(18-i),109,2.2)
      c.scroll(91,22,9,2.09,4.9,3,193)
      c.plate('M43 82 C79 89 64 126 98 136 Q113 144 114 152 L72 151 C53 145 45 131 30 109Z',161,3,94)
      for(let k=0;k<4;k++){
         const x=80+k*9
         c.oval(x,144,6,9,205,.2,1)
         c.line('M'+(x-5)+' 146q5 -4 10 1',121,1.8)
      }
      for(let q=0;q<4;q++)c.line('M'+(53+q*4)+' 108l18 -6',207,2.5)
      c.plate('M12 107 C3 141 13 164 40 144 Q23 142 30 115Z',145)
      for(let k=0;k<3;k++)c.line('M'+(16+k*4)+' 118Q10 156 35 148',192,2)
      g.restore()
   }
   c.oval(128,103,48,30,144,0,2)
   c.oval(128,64,58,48,184,0,2)
   for(const s of [-1,1]){
      g.save();g.translate(128,0);g.scale(s,1)
      c.plate('M35 47Q67 34 56 83Q50 68 34 72Z',201,2)
      c.oval(16,65,13,13,220,0,2)
      c.oval(16,63,4.5,5.1,89)
      c.line('M4 64Q4 53 20 53Q34 51 38 43',121,5)
      c.line('M3 60Q10 47 24 48L32 37',235,5)
      c.line('M7 87Q26 91 34 78T48 72',111,4)
      c.line('M3 93Q28 96 35 82T45 75',231,4)
      for(let i=0;i<4;i++){
         c.oval(6+9*i,103-i*2,4,6,219,0,1.2)
         c.oval(10+i*8,118-2*i,3,3,207,0,1)
      }
      for(const [x,y] of [[19,32],[43,47],[39,68]])c.oval(x,y,5,5,226,0,1.3)
      g.restore()
   }
   c.oval(128,34,7.7,7.7,228,0,1.8)
   c.oval(128,79,16,9,237,0,2)
   c.line('M116 79L121 81 M135 81L140 79',113,4)
}

function spread(c:Cut,phoenix:boolean){
   const g=c.g
   if(phoenix){
      for(const [j,a] of [-.36,-.09,.16].entries()){
         g.save();g.translate(115,76);g.rotate(a)
         c.plate('M1 -12 Q-24 -9 -56 -42 C-77 -61 -120 -45 -96 -24 Q-83 -15 -62 -24 Q-39 -4 -6 4Z',193,2)
         c.line('M-1 -3Q-20 -1 -56 -32T-96 -31',114,3)
         for(let k=0;k<7;k++)c.line('M'+(-24-k*9)+' '+(-10-k*4)+' l-7 6',104+j*8,1.9)
         g.restore()
      }
   }else{
      c.plate('M117 81L78 57L70 84L81 92L110 99Z',184,2)
      for(let i=0;i<4;i++)c.line('M'+(79+i*4)+' '+(66+i*4)+' l-6 17',130,2)
   }
   for(const q of [0,11])c.line('M117 96Q93 78 71 99L'+(41-q)+' '+(139-q)+'l-17 -2m17 2l-13 9m13 -9l-1 11',164,5)
   const feathers=(n:number)=>{
      c.plate('M0 0 Q-8 -38 24 -53 L90 -80 Q87 -45 49 -16L29 2Z',160,2)
      for(let i=0;i<n;i++){
         const a=21+i*4,b=-52+i*4.7
         const d=new Path2D()
         d.moveTo(a,b+12);d.quadraticCurveTo(43,b+3,91-i*1.44,b-25)
         d.quadraticCurveTo(91-i*1.32,b-13,a,b+12)
         c.plate(d,195,1.38,112)
      }
      for(let i=0;i<4;i++)for(let j=0;j<5-i;j++)
         c.oval(9+8*i+j*8,-17-i*11+j*3,7,11,188,.84,1.5)
   }
   g.save()
   if(phoenix){g.translate(132,78);g.rotate(-.572);g.scale(.862,.814)}
   else {g.translate(113,94);g.scale(-1,.937)}
   feathers(7);g.restore()
   c.oval(127,86,47,24,174,.226,2)
   if(phoenix){
      c.plate('M115 90 Q100 57 78 64 Q90 29 132 54 L160 62 L157 99Z',185,1.5)
      for(let i=0;i<5;i++)c.line('M86 57Q99 43 110 63T143 65',134+i*6,3)
   }
   g.save();g.translate(139,89)
   if(phoenix)g.rotate(1.262)
   feathers(8)
   g.restore()
   if(phoenix){
      c.line('M124 70 Q133 53 151 58 Q159 73 135 82',208,14)
      c.oval(141,78,14,11,222,.47,2)
      c.plate('M129 80L114 96L137 89L141 83Z',187,1.3)
      c.oval(137,78,3.8,3.2,92)
      c.line('M143 74Q143 63 129 64L119 53',202,4)
      for(let i=0;i<3;i++)c.line('M108 102Q93 94 93 87L'+(84+i*9)+' 77',204,3.5)
   }else{
      const p='M155 81C190 101 178 130 147 124Q112 100 104 133'
      c.line(p,122,17);c.line(p,203,12)
      c.oval(104,132,12,7,223,-.546,1.3)
      c.plate('M97 131L76 157L102 139L109 157L108 135Z',163)
      c.oval(104,130,3.7,3.9,92)
      for(let i=0;i<4;i++)c.line('M'+(121+7*i)+' '+(111+i*2)+'l-3 11',143,1.8)
   }
}

function bat(c:Cut){
   c.plate('M108 62Q74 24 67 45C48 74 90 91 87 63L91 57Q88 110 46 88C9 64 67 3 103 26Q107 23 109 12L123 34Q97 60 113 74Z',166,2)
   c.plate('M132 35Q147 35 152 20Q164 38 174 25Q171 42 185 42Q190 57 204 54Q201 73 217 71Q214 91 229 94Q206 126 221 138Q146 98 149 153Q157 161 164 149C143 185 105 139 142 117Q192 96 166 76L137 88Z',165,2)
   const g=c.g
   g.save();g.translate(245,191);g.rotate(PI)
   c.line('M138 96C75 97 50 117 44 69Q46 19 107 54Q127 77 94 87Q85 63 78 86',141,9)
   c.line('M130 110Q71 124 59 94C21 50 104 29 101 73',209,6)
   g.restore()
   c.line('M103 72Q40 56 71 30Q101 14 113 55 M159 78Q223 100 193 119Q204 122 215 120',154,14)
   c.line('M122 64Q37 -10 31 58C13 128 127 91 80 55',186,9)
   for(let k=0;k<10;k++){
      g.save();g.translate(126,81);g.rotate(k<6?.005+k*.224:PI+.17*(k-6))
      c.line('M14 -1 Q49 -8 75 -24',113,3)
      c.line('M14 2 Q45 -4 70 -20',216,4)
      g.restore()
   }
   c.plate('M119 19Q84 64 112 106L133 110Q160 79 119 19Z',209,3)
   for(let i=0;i<8;i++){
      const x=119+i*.7,y=31+i*9,r=8+sin(i*.395)*12
      c.line('M'+(x-r)+' '+y+' q'+r+' -8 '+(2*r)+' 0',127,3)
   }
   for(const s of [-1,1]){
      c.oval(121+s*16,106,10,9,184,0,2)
      c.oval(121+s*16,106,3.4,3.4,237)
      c.line('M122 109q'+(s*27)+' 28 '+(s*38)+' 8',204,5)
   }
}

function beasts(c:Cut,spotted:boolean){
   c.plate('M80 63Q38 40 41 79Q48 121 23 126Q33 104 31 70C27 37 47 34 86 48Z',167,2)
   c.plate('M62 52L70 40Q92 6 138 18C188 18 219 57 194 101L168 114L129 87Q89 77 91 114L106 135L77 137C63 134 56 110 60 90Z',164,2)
   c.plate('M94 53Q125 51 112 81T105 113Q109 131 133 133L130 113L123 106Q141 87 136 64Z',158,2)
   c.plate('M132 48Q180 60 159 109L186 139Q195 159 210 146L184 105Q211 53 169 49Z',167,2)
   c.plate('M139 96C138 119 154 129 186 146L172 116L164 82Z',145,1.9)
   for(const [x,y] of [[96,135],[123,129],[197,145],[177,139]]){
      c.oval(x,y,16,8,182,.193,1.6)
      for(let j=0;j<3;j++)c.oval(x+(j-1)*6,y+4,3.5,5,208,.14,1)
   }
   if(spotted){
      c.scroll(60,48,25,-.36,10,9,198)
      for(let j=0;j<5;j++)for(let k=0;k<7;k++){
         const x=73+k*11+j*4,y=33+j*11-9*sin(k*.45)
         c.oval(x,y,4.4,4.4,201,0,1.35,114)
         c.oval(x,y,1.9,1.9,123)
      }
      c.oval(178,75,40,32,186,.41,2)
      for(let i=0;i<13;i++){
         const a=i*.41,x=179+36*cos(a),y=75+28*sin(a)
         c.scroll(x,y,8,a,6,4,212)
      }
      c.plate('M166 62 Q180 48 201 73L211 99Q196 125 174 102L157 99Z',204,2)
      c.oval(178,77,6.8,5,234,0,1.6);c.oval(179,79,2.7,2.7,98)
      c.oval(197,80,5,4.9,219,0,1);c.oval(197,81,2.6,2.6,107)
      c.line('M169 87L188 94L200 91M174 95Q193 109 208 98',122,4)
      c.line('M202 94Q228 113 216 123T230 136',191,4.6)
      c.line('M161 82Q150 122 162 128T154 149',209,4)
      c.plate('M188 60 Q196 24 165 15 Q180 27 179 57Z',221,2)
   }else{
      for(let j=0;j<7;j++)c.line('M'+(69+j*13)+' '+(42-20*sin(j*.42))+'q-8 13 15 31',118,3.1)
      for(let j=0;j<4;j++)c.line('M63 '+(62+j*11)+' q18 -8 28 13',116,3.2)
      c.oval(173,78,43,29,184,.282,2)
      c.plate('M193 63Q231 57 218 111Q192 102 193 63Z',207,1.8)
      c.oval(177,79,8,4,230,-.19,2);c.oval(178,79,3.2,3.2,88)
      c.line('M159 87Q179 96 187 86M161 93Q178 106 188 92',116,2.2)
      c.line('M159 76 C141 91 143 132 162 129 Q177 122 167 118',120,15)
      c.line('M159 76 C141 91 143 132 162 129 Q177 122 167 118',219,10)
      for(let i=0;i<6;i++)c.line('M144 '+(91+4*i)+'l10 2',145,1.4)
      c.plate('M177 104 Q151 83 131 59 Q142 91 167 113Z',232,1.8)
   }
}

export function animalStamp(c:Cut,n:number){
   const g=c.g
   g.save()
   if(n===7||n===6){g.translate(256,0);g.scale(-1,1)}
   if(n===0)nati(c)
   if(n===1||n===2||n===7)spread(c,n===1)
   if(n===3||n===6)bat(c)
   if(n===4||n===5)beasts(c,n===4)
   g.restore()
}
