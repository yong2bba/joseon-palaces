import {Cut} from './cut'
const {PI,sin,cos}=Math

// Two slightly different open flowers on the solid lower blocks at
// Hamwolji and Nakhadam. The lower register carries moulded frames and
// panels from the three stone stands. The last row is for Yeolsang.
export const stoneWords=['涵月池','落霞潭','洌上眞源']
export function gardenStoneArt(g:CanvasRenderingContext2D){
   const c=new Cut(g)
   g.fillStyle=c.ink(112)
   g.fillRect(0,0,512,512)
   function leaf(){
      const p='M1 -1Q-1 -19 13 -31Q23 -35 20 -16Q31 -25 39 -44T63 -52Q53 -36 61 -31Q66 -23 78 -24Q87 -23 81 -17L73 -12Q52 1 30 -4Q36 3 51 6Q58 8 52 15Q36 21 23 12Q8 10 1 3Z'
      c.plate(p,163,2,61)
      c.line('M2 2 Q14 -8 34 -12 Q46 -14 56 -34 M26 -11L17 -22 M45 -15L60 -13',212,4)
   }
   for(let k=0;k<2;k++){
      g.save();g.translate(128+256*k,103)
      for(const s of [-1,1]){
         g.save();g.scale(s,1)
         c.line('M-6 94Q12 73 45 70Q95 62 88 7 L74 -56',67,15)
         c.line('M-6 94Q12 73 45 70Q95 62 88 7 L74 -56',188,9)
         for(const [x,y,a,w] of [[26,63,.028,.959],[76,16,-.761,.62],[43,-34,-.27,.854]]){
            g.save();g.translate(x,y)
            g.rotate(a+s*.086*k)
            g.scale(w,w)
            leaf();g.restore()
         }
         c.line('M2 65L-4 38 M31 68Q62 98 99 82',174,7)
         g.restore()
      }
      g.save();g.scale(1,.79);g.rotate(k?.15:-.14)
      for(let m=0;m<9;m++){
         const a=2*PI*m/9+k*.748
         g.save();g.translate(43*sin(a),-16-42*cos(a));g.rotate(a)
         c.plate('M-15 14C-27 3 -38 -17 -26 -27Q-16 -35 -7 -30Q12 -40 18 -28Q35 -21 25 -11T13 14Z',194,2,78)
         c.line('M-13 9Q-28 -24 -12 -24Q9 -18 19 -28',221,4)
         g.restore()
      }
      c.oval(0,-10,41,22,177,0,2)
      c.line('M-33 -1Q-46 -31 -5 -23Q35 -31 34 -2',232,7)
      for(let j=-2;j<3;j++)c.oval(j*9,-9,5,5,194,j*.267,1.8)
      c.plate('M-44 -4Q-20 7 -12 0T19 -2Q31 -6 42 3Q43 28 -10 33Q-45 25 -44 -4Z',218,2.6)
      g.restore();g.restore()
   }
   function word(text:string,x:number,y:number,w:number,h:number){
      g.fillStyle=c.ink(214)
      g.fillRect(x,y,w,h)
      const span=w/text.length
      g.save()
      g.fillStyle=c.ink(32)
      g.strokeStyle=c.ink(63)
      g.lineWidth=1.16
      g.textAlign='center'
      g.textBaseline='middle'
      g.font='66px Bukgwol'
      g.translate(x,y+h*.496)
      g.scale(1,h/143)
      for(const [i,ch] of [...text].reverse().entries()){
         const u=(i+.5)*span
         g.strokeText(ch,u,0)
         g.fillText(ch,u,0)
      }
      g.restore()
   }
   for(let k=0;k<2;k++)word(stoneWords[k],256*k,212,256,98)
   for(let k=0;k<2;k++){
      g.save();g.translate(256*k+128,358)
      const pane='M-120 -39H120V39H-120Z'
      c.line(pane,64,10);c.line(pane,204,6)
      if(k===0){
         c.plate('M-82 1 Q-73 -24 -54 -14 Q-34 -25 -15 -18 Q-2 -30 9 -17 T35 -21 Q65 -19 71 -11L82 0 L72 15Q56 18 40 13Q23 26 16 18Q-8 30 -24 19Q-52 23 -72 14Z',202,4,72)
         c.oval(1,1,59,11,115,0,2)
      }else{
         for(const s of [-1,1]){
            g.save();g.scale(s*.846,.694);g.translate(40,23)
            leaf();g.restore()
         }
         c.flower(0,-2,37,8)
      }
      g.restore()
   }
   // Low, wide clerical script. Work in four independent fields so the
   // crown of the horizontal strokes follows the two granite lintels.
   g.fillStyle=c.ink(214)
   g.fillRect(0,406,512,106)
   g.save()
   g.translate(42,433)
   g.scale(1.06,1.1)
   const cut=(d:string,w=4)=>c.line(d,32,w)
   const tail=(d:string)=>c.plate(d,32)
   // 源
   tail('M5 2Q8 -2 15 3L28 5Q17 10 6 10Z M4 13Q11 15 26 11Q18 19 6 21Z M1 27Q16 26 24 19Q18 31 5 37Q-1 39 1 27Z')
   cut('M31 5Q31 33 8 38 M33 6Q52 3 72 5 M54 6L50 11 M40 12L70 11L69 26L40 26Z M40 19L69 18 M55 27L54 39L50 37',5.2)
   tail('M44 29Q43 38 35 39Q29 32 44 29Z M62 30Q72 31 75 35L68 41Z')
   g.translate(91,0)
   // 眞
   cut('M25 6Q35 4 54 5 M40 2V11 M23 29L25 11H57V28 M26 17L56 17 M24 23L56 23',4.1)
   tail('M4 30Q28 24 50 26Q73 29 79 27Q78 35 70 35Q33 28 3 38Q-2 36 4 30Z M35 34Q28 43 18 43Q17 37 35 34Z M47 34Q59 34 62 41Q55 48 47 34Z')
   g.translate(115,0)
   // 上
   cut('M32 29L32 6',7.9)
   tail('M33 9Q43 8 63 9Q58 15 33 16Z M6 29Q34 24 58 27Q75 29 82 27Q83 38 69 36Q40 31 6 39Q-2 36 6 29Z')
   g.translate(100,1)
   // 洌
   tail('M4 0Q18 3 28 2Q28 9 5 10Z M3 14Q18 14 28 10Q22 18 3 22Z M1 30Q16 27 31 19Q23 32 3 41Q-1 39 1 30Z')
   cut('M31 5Q41 3 56 4 M45 6Q40 14 31 19 M40 13L56 12Q52 26 23 39 M34 19L40 24 M62 8L61 26',5.9)
   cut('M76 6L76 37Q69 39 61 30',8.1)
   g.restore()
}
