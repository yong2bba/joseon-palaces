import {Cut} from './cut'

// Three strips on one plate. The upper and lower courses repeat in groups
// of three petals (NRICH 955). The last strip is the single narrow face
// directly below the twin dragons, as seen from the courtyard (KHS 5798).
export function libraryBands(g:CanvasRenderingContext2D){
   const p=new Cut(g)
   const strip=(k:number,draw:()=>void)=>{
      g.save()
      g.translate(0,k*512/3)
      g.scale(512/540,512/570)
      g.beginPath();g.rect(0,0,540,190);g.clip()
      g.fillStyle=p.ink(204);g.fillRect(0,0,540,190)
      draw()
      g.restore()
   }
   strip(0,()=>{
      for(let i=-1;i<4;i++){
         g.save();g.translate(i*180,0)
         p.plate('M-58 180Q-46 40 52 8Q113 40 126 112L85 180Z',157,3.3,85)
         g.restore()
      }
      for(let i=-1;i<4;i++){
         g.save();g.translate(i*180,0)
         p.plate('M-42 180Q-15 131 15 76Q24 52 60 40Q117 25 132 10Q154 28 184 38Q217 48 196 82L139 180Z',199,3,77)
         p.plate('M-11 179L53 69Q62 56 97 52L135 41L166 57Q182 63 166 88L115 179Z',145,3,97)
         p.plate('M23 179Q83 73 104 79Q124 79 108 111L75 179Z',201,4,85)
         p.line('M47 177L96 97',109,5.5)
         g.restore()
      }
      p.line('M0 180H540',124,5)
   })
   strip(1,()=>{
      for(let j=0;j<3;j++){
         g.save();g.translate(j*180+90,0)
         p.plate('M-90 8H90V139Q86 168 0 181Q-86 168 -90 139Z',158,3.2,96)
         p.plate('M-4 127C-41 102 -13 56 -8 21Q34 46 19 80Q10 65 7 84Q24 105 -4 127Z',198,3.3,83)
         p.oval(0,105,27,24,197,0,3,91)
         for(const d of [-1,1]){
            g.save();g.scale(d,1)
            p.plate('M43 10Q106 39 85 122Q76 182 20 168Q-15 157 1 119Q8 84 42 91Q70 96 57 126Q49 140 34 132Q25 122 38 113Q9 125 32 147Q61 158 65 119Q78 70 24 10Z',201,3.5,88)
            p.line('M41 11Q88 48 77 115Q68 171 34 157',179,5)
            g.restore()
         }
         g.restore()
      }
   })
   strip(2,()=>{
      const rim='M80 21H460Q513 21 513 78V112Q513 169 460 169H80Q27 169 27 112V78Q27 21 80 21Z'
      p.line(rim,121,15);p.line(rim,214,9);p.plate(rim,93,3,131)
      for(const d of [-1,1]){
         g.save();g.translate(270,95);g.scale(d,1)
         p.plate('M-2 14C46 16 68 -7 96 7C148 46 198 31 212 3Q249 -28 203 -47Q178 -60 141 -40Q107 -16 96 -30Q143 -32 157 -56C200 -78 256 -45 230 11Q208 69 125 47Q78 28 52 36L23 54Z',203,4,60)
         p.plate('M-4 9C42 -18 66 -18 71 -54Q83 -39 80 -28Q109 -12 149 -18C189 -21 195 -56 211 -30Q218 -2 184 -1Q133 4 89 0Q38 4 25 25Z',198,3,65)
         p.plate('M5 1Q22 -18 20 -45Q19 -64 38 -51Q57 -22 5 1ZM3 15C42 11 64 53 93 46Q80 71 52 53Q7 33 5 60Z',213,3,61)
         p.scroll(188,-23,25,1.3,-6.51,9,199)
         g.restore()
      }
      p.plate('M270 160Q250 135 254 89L256 32Q270 23 284 32L286 89Q290 135 270 160Z',215,3,111)
      p.line('M270 43V82',154,5.5)
   })
}
