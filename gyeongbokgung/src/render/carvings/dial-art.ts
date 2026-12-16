// The operator looks from the centre of the ring. The northern
// transit is 子, with east 卯 at the right when looking north.
const compass='子癸丑艮寅甲卯乙辰巽巳丙午丁未坤申庚酉辛戌乾亥壬'
const polar='北極高三十七度三十九分一十五秒'
const spring='冬至小寒大寒立春雨水驚蟄春分淸明穀雨立夏小滿芒種'
const autumn='夏至小暑大暑立秋處暑白露秋分寒露霜降立冬小雪大雪'
export const dialWords=compass+polar+spring+autumn
export function drawDial(g:CanvasRenderingContext2D){
   g.save()
   const {PI}=Math
   g.fillStyle='#bf915f'
   g.fillRect(0,0,256,256)
   g.translate(128,128)
   g.strokeStyle='#654433'
   g.lineWidth=.74
   g.beginPath();g.arc(0,0,115,0,PI*2);g.stroke()
   g.fillStyle='#483325'
   g.textAlign='center'
   g.textBaseline='middle'
   g.font='10px Bukgwol'
   for(const ch of compass){
      g.fillText(ch,0,-120.4)
      g.save()
      g.rotate(PI/24)
      g.fillRect(-.38,-125,.76,10)
      g.restore()
      g.rotate(PI/12)
   }
   function line(text:string,a:number,step:number,n:number){
      g.save();g.rotate(a);g.font=(n===1?'11':'8')+'px Bukgwol'
      for(let i=0;i<text.length;i+=n){
         for(let j=0;j<n;j++)g.fillText(text[i+j],0,(n===1?-106:-110)+j*7.7)
         g.rotate(step)
      }
      g.restore()
   }
   line(polar,-1.033,.1475,1)
   line(spring,2.439,-.158,2)
   line(autumn,-.704,-.158,2)
   g.restore()
}
