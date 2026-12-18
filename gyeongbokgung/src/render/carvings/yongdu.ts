import type {Building,V3} from '../../plan'
import type {Brush} from '../brush'
import {chase} from './bronze'
import {Tex} from '../palette'
import {Stone} from '../sculpt'
import {carving,curl,finishBlock,frame,ridge} from './chisel'

const {sin,cos,PI}=Math
// Geunjeongjeon, 192. Deeply open jaw, tip of the nose rolled inward,
// combed flutes running from the cheek to a high curl at the back.
// The smaller Sajeongjeon type has a roundel under each eye.
function head(small:boolean){
   return carving(small?'용두 나선 볼':'용두 긴 갈기',(g,fine)=>{
      const s=new Stone([-.229,-.123,-.491],[.458,.704,.995],fine?.0083:.044)
      const h=frame(s)
      h.oval(0,.095,-.063,.113,.147,.206,.024,0,.127)
      h.oval(0,.233,.061,.116,.129,.179,.049,0,-.207)
      h.pen(.044,[0,.215,-.074,.106],[0,.252,-.217,.092],[0,.372,-.297,.079])
      h.pen(.044,[0,.109,-.162,.095],[0,.21,-.27,.081],[0,.342,-.318,.064])
      h.oval(0,.084,-.165,.086,.08,.107,.029,0,-.411)
      h.oval(0,.275,.147,.115,.114,.157,.042,0,-.112)
      h.oval(0,.301,.268,.103,.078,.123,.02,0,-.452)
      h.oval(0,.341,.335,.105,.094,.066,.021,0,-.297)
      h.pen(.016,[0,.219,.138,.067],[0,.268,.306,.037],[0,.29,.369,.041])
      // Lower lip terminates short of the nose, curving back up.
      h.pen(.017,[0,.061,.054,.093],[0,.036,.174,.058],
         [0,.038,.254,.047],[0,.072,.303,.029])
      h.oval(0,.14,.217,.225,.079,.12,-.018,0,-.06)
      h.oval(0,.199,.335,.208,.047,.118,-.01,0,-.164)
      h.oval(0,.055,.062,.115,.062,.101,.01)
      if(fine)s.reduction=(x,y,z)=>z<-.115||y<.123||Math.abs(x)<.03?2:1
      for(const k of [-1,1]){
         // Deep nostril, prominent supraorbital ledge, nearly round pupil.
         h.oval(k*.096,.344,.331,.041,.047,.048,-.006)
         h.oval(k*.068,.326,.329,.022,.032,.029,.006)
         h.oval(k*.113,.258,.141,.044,.061,.073,-.006,0,.345)
         h.oval(k*.099,.251,.154,.04,.042,.042,.009)
         h.pen(.009,[k*.089,.289,.224,.014],[k*.096,.329,.155,.023],
            [k*.103,.323,.111,.026],[k*.102,.275,.059,.018])
         h.pen(.009,[k*.052,.035,.231,.035],[k*.065,.054,.277,.024],[k*.048,.119,.307,.005])
         h.pen(.009,[k*.053,.282,.322,.026],[k*.059,.205,.335,.008])
         if(fine){
            h.oval(k*.137,.25,.158,.012,.023,.019,.003)
            h.oval(k*.147,.255,.165,.007,.009,.009,-.003)
            for(let i=0;i<2;i++){
               const z=.193+i*.043
               h.pen(.003,[k*.045,.061,z,.015],[k*.042,.094+.008*i,z+.006,.005])
               h.pen(.003,[k*.052,.229+.006*i,z+.051,.015],[k*.051,.212+.006*i,z+.055,.007])
            }
            for(let i=0;i<6;i++){
               const u=i*.038
               h.oval(k*(.087+.019*sin(i*.69)),.352-.051*i/5+.021*sin(i*.896),.173-u,.015,.014,.015,.005)
            }
            for(let j=0;j<6;j++){
               h.oval(k*.117,.043+j*.032,.126-.013*j,.025,.026,.025,.008)
            }
         }
      }
      finishBlock(g,s,fine,g=>{
         for(const k of [-1,1]){
            const side=(y:number,z:number)=>h.side(k,y,z,.208,.205)
            for(let j=0;j<(small?4:7);j++){
               const u=j/(small?3:6)
               ridge(g,s,t=>{
                  const z=.019-u*.021-t*(.262+u*.122)
                  return side(.046+.13*u+t*(.036+.104*u)+t*t*(.124-.016*u)-.031*sin(t*2.997),z)
               },small?.015:.012,23,1.13,.19)
            }
            ridge(g,s,t=>{
               const [z,y]=curl(t,-1.257,1.216)
               return side(.381+.058*y,-.294+.062*z)
            },.013,22,.813,.332)
            ridge(g,s,t=>side(.298-.124*t+.084*t*t+.022*cos(t*6.284),.314-.383*t),.012,24,.98,.27)
            ridge(g,s,t=>side(.075-.032*sin(t*PI)+.01*sin(1.94*t*PI),.093+.218*t),.012,18,.911,.07)
            ridge(g,s,t=>side(.288+.094*sin(t*3.727),.368-.117*t),.014,22,.92,.363)
            if(small)ridge(g,s,t=>{
               const [z,y]=curl(t,2.29,-1.72)
               return side(.09+.077*y,.092+.077*z)
            },.017,22,1.151,.26)
            else for(let j=0;j<3;j++)ridge(g,s,t=>side(.155+.075*t+.029*j,.05-.294*t+.032*j),.012,19,.827,.52)
         }
         for(let j=0;j<3;j++)ridge(g,s,t=>h.front(.165*(t-.5),.297+j*.025-.026*cos(t*2*PI),.45,.297),.009,11)
      },([x,y,z],n)=>n[1]<-.196&&z>.128&&y<.297?.696:.968)
   },12)
}
export const dragonHead=head(false)
const long=dragonHead,short=head(true)

export const ridgeWires=carving('용두 장식철물',(g,fine)=>{
   // Thin, forked bird deterrent visible in 5671 and 5674.
   for(let k=-2;k<=2;k++){
      chase(g,t=>[k*t*.038,t*(.196-.038*Math.abs(k)),k*.016*t],.005,2,0x302f2a,fine?6:3,.56,Tex.Iron)
   }
},9)
export function yongdu(g:Brush,b:Building,p:V3,angle:number,room:number,where:'top'|'hip'|'slope',fine:boolean,grade=0){
   const full=b.id==='근정전'||b.id==='경회루'||b.id==='광화문'
   const dimensions=(where==='slope'?b.survey?.oldDragon:undefined)??b.survey?.dragon
   const size=!dimensions&&where==='slope'?.811:1
   const [w,h,d]=dimensions??(full?[.265,.45,.785]:b.id==='사정전'?[.128,.299,.424]:[.169,.296,.434])
   const scale=Math.min(size,room/(d+.026))
   const item=full?long:short
   const x=sin(angle),z=cos(angle),a=Math.atan(grade*.876),u=cos(a)*scale,v=sin(a)*scale
   g.stamp(fine?item.near:item.far,p,[z*w*scale,0,-x*w*scale],[x*h*v,h*u,z*h*v],[x*d*u,-d*v,z*d*u],b.survey?.glaze?0x30575d:0x606260)
   if(fine&&(b.form==='arch'||b.id==='흥화문'||b.form==='stacked'&&b.structure==='gate')&&where!=='top'){
      g.part(ridgeWires.near,p[0],p[1]+.681*h*scale,p[2],1,1,1,0xffffff,Tex.White,1,1,angle)
   }
}
