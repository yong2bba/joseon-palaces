import {Cut} from './cut'
import {leaves} from './garden-art'
const {sin,cos,PI}=Math
type Ctx=CanvasRenderingContext2D
// National Museum glass negatives 008661 through 008653, running from
// north to south. Clay inserts on lime. The citron panel is now lost.
function garden(c:Cut,i:number){
   const g=c.g
   function stem(s:string,w:number,z=174){
      c.line(s,93,w+3)
      c.line(s,z,w)
      if(w>8)c.line(s,127,2.25)
   }
   const twig=(x:number,y:number,a:number,r:number)=>{
      g.save();g.translate(x,y);g.rotate(a);g.scale(r,r)
      c.plate('M0 0Q-12 -11 -4 -29Q16 -10 0 0Z',174,1.3)
      c.line('M0 0L-4 -26 M-1 -9L4 -15 M-1 -7L-7 -14',89,2.23)
      g.restore()
   }
   function bee(x:number,y:number,s:number,a:number){
      g.save();g.translate(x,y);g.rotate(a);g.scale(s,s)
      for(let j=0;j<2;j++){
         g.scale(-1,1)
         c.plate('M0 2Q4 -16 19 -21Q31 -19 21 -8L14 -1Q29 5 12 17 L4 13Z',185,1.42)
         c.line('M0 2L21 -17M0 1L18 -8 M1 0L14 8 M0 -4L7 -19',103,1.71)
         c.oval(13,7,4,3,118)
      }
      c.oval(0,2,3,13,222,.024,1.1)
      g.restore()
   }
   function bloom(x:number,y:number,k:number,r:number){
      g.save();g.translate(x,y);g.scale(r,r)
      if(k===0){
         for(let m=1;m>=0;m--)for(let j=0;j<14;j++){
            g.rotate(.45)
            c.oval(0,-7-7*m,3.5,7+3*m,176+29*(1-m),.356,1.17)
         }
         for(let j=0;j<9;j++){
            g.rotate(.698)
            c.line('M-2 -4Q1 -5 2 -19',90,2.14)
         }
         c.oval(0,0,4,4,94)
      }else if(k===1){
         for(let m=3;m>=1;m--)for(let j=0;j<5;j++){
            g.rotate(1.315)
            c.oval(0,-4*m,3.66*m,5*m,217-15*m,.34,1.7)
         }
         for(let m=1;m<4;m++){
            for(let j=0;j<5;j++){
               g.rotate(1.296)
               c.line('M-9 '+(-m*6)+'Q-2 '+(-m*6-9)+' 7 '+(-m*6),88,2.57)
            }
         }
         c.oval(0,0,5,5,76)
      }else if(k===2){
         c.plate('M0 12Q-11 18 -16 10Q-24 -14 0 -23Q23 -13 17 8Q10 17 0 12Z',171,1.6)
         c.line('M2 -17Q-6 -3 1 12',88,2.9)
      }else if(k===3){
         // The rounded fruit breaks open to show seed chambers.
         c.oval(0,0,25,24,177,.16,2)
         c.plate('M-18 -8L-25 -28L-7 -24L-6 -33L10 -18L22 -24L12 -10',194,1.6)
         c.oval(0,2,14,14,94)
         for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)c.oval(i*8,j*8+2,3.1,3.3,224)
      }else if(k===4){
         for(let j=0;j<6;j++){
            g.rotate(PI/3);c.oval(0,-10,7,11,184,j%2?.34:-.163,1.5)
         }
         c.oval(0,0,6,5,93)
      }else{
         for(let j=-2;j<=2;j++)stem('M0 9q'+j*12+' -19 '+(6+j*8)+' -32',6)
         c.oval(0,8,13,11,199,.13,1)
      }
      g.restore()
   }
   if(i===8){
      for(const side of [-1,1]){
         g.save();g.translate(125+side*8,263);g.rotate(side*.016)
         for(let k=0;k<4;k++){
            const x=side*Math.max(0,k-1)*11,y=-66*k
            stem('M'+x+' '+y+'l'+(k>=1?side*11:0)+' -65',11.5)
            c.oval(x,y,9,4,214,.09,1.7)
         }
         g.restore()
      }
      stem('M87 58L53 38L34 22M100 94 L66 102L26 139 M147 132L180 113 L226 136 M160 39 L216 74 L232 37',4.3)
      for(const [u,v,a,r] of [[95,34,2.798,66],[35,29,3.511,33],[78,102,2.686,48],[24,138,2.31,28],[108,173,2.763,74],
         [164,42,.124,64],[184,113,.343,52],[212,68,.374,40],[208,36,-.579,42],[143,174,.392,68],[106,234,2.988,42],[145,240,.246,43]]){
         leaves(c,u,v,a,r,4)
      }
      return
   }
   if(i===0){
      c.oval(150,41,33,33,168,0,3)
      c.oval(150,41,27,27,79)
      stem('M218 256Q246 152 164 195 L133 204 Q146 143 119 119L108 79',17)
      stem('M147 198L101 192L53 206 M145 191 L89 149 L32 143 M109 114L49 104L30 68 M120 129L178 140L169 168',6)
      for(const [u,v,h] of [[34,72,32],[57,109,76],[80,104,96],[93,63,39],[115,123,92],[143,187,102],
              [156,190,160],[175,177,96],[205,183,176],[226,169,148]]){
         const stemX=u+.073*h*sin(u)
         stem('M'+u+' '+v+'Q'+(u+6)+' '+(v-h*.5)+' '+stemX+' '+(v-h),5)
         for(let k=0;k<h/13;k++)c.flower(u+(stemX-u)*k*13/h+(k%2?5:-5),v-13*k,4.8+1.13*sin(k*u),5)
      }
      for(let j=0;j<5;j++)leaves(c,54+j*14,205+j*3,2.703,56,4)
      for(let j=0;j<8;j++)c.flower(28+j*13,143+j*3.8+sin(j*2)*8,7,5)
      for(let j=0;j<5;j++)leaves(c,181+j*7,238-7*j,1.058,33,3)
      c.oval(98,88,21,10,188,.65,1.78)
      c.oval(86,76,9,7,206,.19,1.13);c.oval(83,77,1.9,1.9,76)
      c.plate('M76 75L61 80L80 81Z M96 86L134 115L109 81Z',183)
      c.line('M92 83L113 94',103,1.76)
   }else if(i===4||i===6){
      // Two different silhouettes, in particular the bend of the left stem.
      if(i===4){
         stem('M60 233Q51 210 97 186 L127 151 L98 114Q75 49 113 20 M86 190L60 167L34 90 M92 185L40 139 M114 241Q132 175 189 166 L170 96L225 77',6.5)
      }else{
         stem('M72 237Q41 205 93 175Q145 155 104 79L97 42M85 173L50 139L42 80 M93 223 Q109 199 81 174L47 173 M124 232Q162 194 209 169Q240 149 201 81 M152 203L135 136',7.7)
      }
      const pts=i===4?[[104,26],[96,87],[36,56],[41,106],[53,151],[118,156],[174,95],[207,77],[224,134],[206,176]]:
          [[41,81],[110,55],[79,128],[32,166],[105,96],[136,133],[179,94],[218,42],[207,81],[219,184]]
      for(const [x,y] of pts){
         twig(x+5,y+16,1.438,.668);twig(x-4,y+21,-1.379,.649)
         bloom(x,y,0,.948+.26*sin(x))
      }
      for(const side of [-1,1])bee(135+side*77,21,.832,side*.582)
   }else{
      const pair=i===3||i===5
      if(pair)stem('M29 141Q71 158 58 196 M54 147L35 118 M168 100L169 58 L131 42 M179 164L200 123 M197 120 L202 83 M62 110Q92 130 82 153',4)
      else stem('M32 54L58 89L38 115 M112 147L51 176L43 141 M116 116Q139 164 162 155 M127 208L181 189L213 132L183 120 M140 93L137 36L176 76 M90 148L66 72L88 23',4.7)
      for(const [x,y] of (pair?[[43,142],[54,149],[169,61],[185,82],[79,155],[196,183],[107,214],[44,106],[212,92],[72,98]]:
         [[62,78],[114,147],[208,166],[49,188],[155,157],[114,130],[188,126],[180,184],[85,63],[131,176],[167,78],[52,101],[95,111]])){
         twig(x,y,-.78,.817)
         twig(x,y,1.17,.703)
      }
      stem(pair?'M113 243Q92 184 118 152L125 62':'M139 242Q144 200 112 163L110 116L76 68',15)
      stem(pair?'M106 162L48 132L51 73L35 35 M120 126L195 91L214 44 M114 191Q172 153 204 184L222 210 M112 212L59 190 M133 86L152 46':
         'M104 162L62 122L29 63 M125 193L182 144L184 74L211 47 M108 121L159 89L154 33 M146 224L176 175L209 159 M127 197L68 180L33 194',8)
      const pts=[
         [],[[41,58],[137,59],[195,64],[184,114],[81,162],[36,188],[205,171]],
         [[44,95],[131,83],[213,72],[201,164],[59,154],[162,142]],
         [[40,38],[127,57],[213,36],[59,132],[57,191],[190,123],[203,200]],[],
         [[45,41],[129,44],[207,23],[70,100],[34,146],[171,96],[212,168],[58,191]],[],
         [[36,45],[106,43],[202,36],[78,112],[204,112],[33,153],[201,180],[57,198]]
      ][i]
      for(const [j,[x,y]] of pts.entries()){
         twig(x,y+17,-.925,.897);twig(x-1,y+17,1.464,.88)
         const k=i===1?j%2?2:4:i===3&&[1,3,5].includes(j)?3:i===5?5:i===2&&j<=2?1:4
         bloom(x,y,k,.712+.105*cos(x*13)+([1,3,5].includes(j)?.374:0))
      }
      if(i===1||i===2||i===5)bee(i===1?79:36,27,.738,-.471)
   }
   if(i!==0){
      for(let j=0;j<6;j++){
         stem('M'+(98+j*6)+' 251q'+(j*5-10)+' -34 '+(j*14-26)+' -56',3.1)
         stem('M'+(32+3*j)+' 251 q52 '+(-56+j*6)+' 161 0',4.45)
      }
   }
}
// Small moulded characters. Read from right to left. Positions of the
// inset white joints follow photographs of the actual brick lettering.
const writing=[
   // Western outer wall. 春 長 年 萬 歲 萬 康 樂
   'M18 20H49V38H18M75 19H107 M77 38H106V49H19 M62 17V68M19 63H105 M20 72H39L54 63H69L79 72H107 M28 101V80H99V101H41V91H87',
   'M18 20H51V41H18V53H109 M17 31H38 M63 20V51M107 20H75 M107 31H75M107 41H75 M17 66H106 M58 56V99H23V76 M40 66V87 M71 98V78H84V99H106V74 M97 65V85',
   'M43 19V37H94V19M19 19V50H108 V65H19 M58 62V107 M18 77H44 M18 88H44V104H18 M73 103V78H107M84 91H107V103H81 M40 19H82',
   'M17 26H51 M17 38H51 M30 18L42 38 M18 40L44 17 M73 25H107 M73 38H107 M84 17L99 38 M74 38L101 17 M18 50H107 V73H18Z M30 61H94 M63 49V83 M17 106V84H106V106H34 M77 83V95H95',
   'M20 18H48V36H21 M63 16V40H108M63 27H101 M19 50H105 M19 61H55 M19 105V71H55V92H33 M76 49V98L103 104 M102 62L77 88M87 55L100 72M61 106V79H102',
   'M16 26H51M23 17L44 38 M18 38L42 17 M72 26H107 M80 18L99 38 M81 38L98 17M18 49H107V72H18Z M30 61H95 M62 49V82 M20 106V83H107V106H33 V94H50M76 81V94H94',
   'M20 22H46V104 M18 36H34 M18 49H34V63H20 M60 52V23H104V52H73V36H91 M18 75H108 M18 88H29V104H19 M62 74V104H50 M63 85H86V104H105 M99 76V91',
   'M19 20V47H106V20 M33 19V34H92V19H48 M19 61H106 M63 47V106 M19 74H46V105H18 M19 89H46 M80 105V74H106 M80 89H106 M80 105H106',
   // Inside and to the east of the flue
   'M19 23H105M62 21V102M19 49H106M19 69H46V103H19M78 103V69H106 M24 90H46 M79 90H107',
   'M20 24H106M61 17V39 M19 38H104V53H71 M20 53H46 M19 65H105M62 53V66 M18 75H51V94H31 M19 106H53M68 76H106M90 78V106H68M67 88H76',
   'M16 23H106M63 23V52M16 38H46M78 38H106 M20 52H106V68H19Z M20 104V81H105V104H35 M64 70V92H82',
   'M65 51V16H106 V51Z M21 18H52V43H22V69H49M20 104H49V82H19 M63 104V65H106V104 M62 80H106 M83 62V105',
   'M19 23H45L55 45L19 89H47L54 102M71 26H105M71 49H106M64 60H105V87H65 M61 74H108 M84 25V103 M61 102H104',
   'M18 92H37V73H49V45H58V18H70V45H80V73H92V92H107 M19 20H38V47H20V69H35 M107 20H91V47H107V69H95 M18 105H107',
   'M18 21H60M19 32H48 M36 25V58M19 45H48M18 58H48M57 22V62 M70 22H108V54H70Z M19 71H105 M19 86H105 M19 102H105 M63 71V102',
]
function seals(c:Cut,i:number){
   const g=c.g
   g.lineJoin='round';g.lineCap='square'
   function stripe(p:string,w=8){
      c.line(p,103,w+2)
      c.line(p,187,w)
   }
   if(i<writing.length){
      stripe('M14 8H111Q118 8 118 15V109Q118 118 110 118H15Q8 118 8 8 110V16Q8 8 14 8Z')
      stripe(writing[i],7.97)
   }else{
      g.translate(63,63)
      for(let j=0;j<4;j++){
         g.rotate(PI*.5)
         if(i===15)stripe('M-59 -59H-8V-32H-42 V-44H-25 M-58 -22H-20V-6H-10 M-47 -22V-6 M0 0V-60')
         if(i===16)stripe('M-58 4V-55 H-12 V-35 H-28 V-15H0V0H-41V-36 M-56 -4H-41')
         if(i===17)stripe('M-58 -58H-12V-11H-58Z M-38 -56V-11M-57 -36H-8M-50 0H0V-42')
      }
   }
}
export const jagyeongArt=Array.from({length:5},(_,j)=>(g:Ctx)=>{
   const c=new Cut(g),n=j<3?2:3,w=j<3?256:170
   g.fillStyle=c.ink(58);g.fillRect(0,0,512,512)
   for(let k=0;k<n*n;k++){
      g.save();g.translate(k%n*w,Math.floor(k/n)*w)
      g.beginPath();g.rect(3,3,w-6,w-6);g.clip()
      if(n===3){
         g.scale(1.35,1.35);seals(c,9*(j-3)+k)
      }else if(j*4+k<9)garden(c,j*4+k)
      else if(j===2&&k===1){
         // Side panel, flowers, birds and butterflies in hexagonal cells.
         g.scale(.707,1)
         for(let a=0;a<6;a++)for(let b=0;b<4;b++){
            const x=59*a+35,y=61*b+35
            g.save();g.translate(x,y)
            const p=new Path2D()
            for(let t=0;t<6;t++)p.lineTo(34*cos(t*PI/3),32*sin(t*PI/3))
            p.closePath();c.line(p,183,5)
            if((a+b)%4===0){
               c.oval(0,0,15,7,192,-.322)
               c.oval(11,-8,6,6,201)
               c.line('M-6 3L-18 -12 M2 -2L-9 -11',163,5)
            }else if((2*a+b)%5===0){
               for(const s of [-1,1])c.oval(8*s,0,6,17,177,s*.47)
            }else{
               c.line('M-5 16L0 -10',156,3)
               c.flower(0,-7,11,6)
               c.oval(-6,7,8,4,166,.6)
            }
            g.restore()
         }
      }
      g.restore()
   }
})
