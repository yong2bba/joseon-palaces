import {Cut} from './cut'

// The two rows use the same twelve characters. Each is drawn in a
// separate 128 × 128 cell and engraved wherever it occurs. The short
// wedge at the end of a stroke is made by the unloading of the brush.
export const rankLetters='正從一二三四五六七八九品'
export const northLetters='門武癸廣'
export function rankArt(g:CanvasRenderingContext2D){
   g.fillStyle='#d6d6d6'
   g.fillRect(0,0,512,512)
   const c=new Cut(g)
   function horizontal(x:number,y:number,w:number,dy:number,r:number){
      const end=x+w,b=y+dy
      const p='M'+x+' '+y+' Q'+(x+w*.44)+' '+(y+dy*.59+1.1)+' '+end+' '+b
      c.line(p,111,r+1.67)
      c.line(p,37,r)
      c.plate('M'+(end-8)+' '+(b+.62)+' l5 -5 8 4 -1 3 -12 0 Z',35)
   }
   const pen=(p:string,r=4.85)=>{c.line(p,122,r+2.1);c.line(p,29,r)}
   function mouth(x:number,y:number,w:number,h:number){
      g.save()
      g.translate(x,y)
      g.scale(w/32,h/26)
      pen('M1 0 Q2 14 3 29 M3 2 L28 0 32 2 29 26 M4 24 L29 23',w>54?2.93:5.1)
      g.restore()
   }
   for(const [k,ch] of [...rankLetters,...northLetters].entries()){
      g.save()
      g.translate(128*(k%4)+11,Math.floor(k/4)*128+3)
      g.scale(.82,.969)
      switch(ch){
         case '正':
            horizontal(28,37,65,-6,5)
            pen('M62 36 Q67 40 65 48 L64 88 M33 59 L37 63 39 91',6.2)
            horizontal(65,62,21,-4,5)
            horizontal(19,93,83,-6,5.4)
            break
         case '從':
            pen('M38 22 Q33 35 18 47 M40 44 Q30 61 16 70 M30 57 Q32 86 30 105')
            pen('M60 23 Q59 41 46 56 M57 39 Q66 47 65 51 M91 21 Q87 37 76 51 M88 36 L104 50',4.6)
            pen('M73 51 L74 87 M52 62 Q50 85 39 100 M51 77 Q73 97 105 99')
            horizontal(76,68,17,-4,4.3)
            break
         case '一':
            horizontal(22,65,76,-5,6.2)
            break
         case '二':
            horizontal(36,47,49,-6,5.1)
            horizontal(23,85,76,-6,5.4)
            break
         case '三':
            horizontal(31,38,57,-6,4.9)
            horizontal(39,63,42,-6,4.9)
            horizontal(20,93,81,-6,5.4)
            break
         case '四':
            mouth(23,35,76,56)
            pen('M51 39 Q51 62 36 73 M68 37 Q63 65 72 66 Q78 68 84 65',5.8)
            break
         case '五':
            horizontal(30,36,59,-7,5.1)
            pen('M60 37 Q53 63 44 92 M32 64 L79 56 83 59 78 89',6.3)
            horizontal(19,93,83,-5,5.2)
            break
         case '六':
            pen('M54 24 Q67 29 65 40',7.1)
            horizontal(23,56,78,-8,5.2)
            pen('M49 66 Q44 82 24 95 M75 64 Q94 75 99 92',6.7)
            break
         case '七':
            horizontal(19,68,83,-18,5.7)
            pen('M48 26 Q54 30 53 40 L54 77 Q53 96 68 95 L91 92 Q96 91 96 87 L94 72',6.1)
            break
         case '八':
            pen('M44 43 Q36 74 17 92 M61 37 Q74 68 93 83 L105 87',6.4)
            c.plate('M74 65 Q86 80 109 87 L98 92 89 91Z',42)
            break
         case '九':
            pen('M52 22 L57 26 Q51 85 19 100 M24 56 L74 45 Q81 44 79 52 L72 83 Q69 96 85 96 L103 93 100 74',6.2)
            break
         // Seal-like forms on the two stones above the north arches.
         case '門':
            pen('M18 20 Q21 55 20 94 Q20 101 15 106 M19 27 Q38 38 51 24 L51 59 Q40 67 22 61 M21 44 Q33 54 51 41')
            pen('M73 25 Q86 37 104 24 L104 101 Q104 109 94 97 M73 25 L73 59 Q87 65 103 58 M73 43 Q90 50 103 40')
            break
         case '武':
            pen('M54 17 Q56 27 69 30 M20 45 Q29 52 98 40 M71 42 Q73 78 99 96 Q106 99 105 82')
            pen('M48 45 Q53 52 50 88 M30 61 Q34 71 33 94 M51 70 L66 66 M17 97 Q43 93 73 85')
            pen('M81 21 L91 29',6)
            break
         case '癸':
            pen('M20 29 Q35 33 49 21 Q45 45 21 48 M15 39 Q25 40 30 44 M57 20 Q62 40 78 45 L99 51')
            pen('M89 18 Q90 26 69 38 M103 32 Q98 39 85 44')
            pen('M35 57 Q53 62 80 54 M24 73 Q59 77 92 69 M61 60 Q57 94 19 102 M65 70 Q73 95 103 101')
            break
         case '廣':
            pen('M59 14 L66 22 M23 27 Q44 29 106 23 M24 25 Q29 67 13 100')
            pen('M36 41 L99 37 M54 32 L54 52 M85 30 L85 49 M36 52 L103 48',4.1)
            mouth(43,60,51,24)
            pen('M69 53 L69 84 M46 71 L90 70 M54 90 Q50 98 32 104 M80 89 Q92 93 105 104',4)
            break
         case '品':
            mouth(44,24,37,28);mouth(23,69,29,26);mouth(68,67,33,28)
            break
      }
      g.restore()
   }
}
