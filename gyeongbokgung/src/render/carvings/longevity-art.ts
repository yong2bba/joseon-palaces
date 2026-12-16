import {Cut} from './cut'
import {leaves} from './garden-art'

const {PI,sin,cos}=Math
// Height and fired colour are independent. 128 is the lime field,
// lower values blue-grey clay and higher values iron-red clay.
class Clay extends Cut{
   pigment=128
   override ink(z:number){return 'rgb('+z+','+this.pigment+',0)'}
   stem(p:string,w=4,z=188){
      this.line(p,93,w+2.4)
      this.line(p,z,w)
   }
   local(x:number,y:number,r:number,draw:()=>void,s=r,a=0){
      this.g.save()
      this.g.translate(x,y)
      this.g.rotate(a)
      this.g.scale(r,s)
      draw()
      this.g.restore()
   }
}

function pine(c:Clay){
   c.pigment=73
   // Tracks of the layered rocks at the foot of the tree.
   for(let j=6;j>=0;j--)c.local(0,-6*j,1,()=>c.stem(
      'M9 344 Q38 358 58 360 L100 335 L114 333 L129 339 L165 335 L197 364 L224 363',4))
   c.pigment=221
   c.stem('M174 322Q166 288 168 264 Q137 243 155 211 T145 156 Q121 145 98 94 M146 158Q161 104 189 100L195 63 M186 97L220 108 L254 79L274 44',9)
   c.stem('M160 314L156 270 Q129 260 120 249 L104 229L116 211 M167 270L190 244L204 215L226 201 M154 301Q190 290 197 318 M129 310L155 288',6)
   c.plate('M138 318 Q162 292 147 266 Q133 246 150 210 Q163 188 133 144L160 139 Q154 168 171 183 Q177 195 162 230 L169 259 Q187 272 181 313Z',171,2)
   for(let i=0;i<17;i++)for(let k=-1;k<2;k++){
      const y=149+i*10,x=151+7*sin(i*.513)+.677*i+8*k
      c.oval(x,y,2.9,6,202,-.533*cos(i*.513),1.3)
   }
   for(const [x,y,a] of [[50,87,-.53],[83,85,.24],[116,96,.41],[139,83,.617],[169,42,-.451],[194,47,.16],
       [218,52,.712],[265,34,-.54],[286,34,.274],[284,58,1.17],[261,91,1.44],[247,113,1.864],[220,132,2.51],[200,143,2.216],
       [111,190,-.597],[134,186,.173],[93,210,-1.27],[97,234,-1.859],[175,246,1.826],[196,231,1.085],
       [224,191,-.51],[240,193,.284],[252,206,.908]]){
      c.local(x,y,1,()=>{
         c.pigment=64+26*sin(x)
         for(let i=-3;i<=3;i++)c.local(0,9,1,()=>{
            c.plate('M0 2 Q-6 -14 -2 -27Q4 -27 0 2',194,1.4)
            c.line('M0 -19L0 -2',133,1.4)
         },1,.376*i)
         c.oval(0,7,8,5,166,0,1)
      },1,a)
   }
}
function deer(c:Clay,x:number,y:number,r:number,left=false,run=false){
   c.local(x,y,left?-r:r,()=>{
      c.pigment=82
      for(const i of [-1,1]){
         if(run)c.stem(i>0?'M-21 -2L-10 18L-11 29L-5 27 M21 -4L25 11L36 17L34 28':
            'M-18 -4L-28 12L-21 22 M23 0L37 4L42 12L39 17',4.5)
         else c.stem(i>0?'M-23 1L-16 13L-21 33L-16 34 M22 -2L22 33L28 33':
            'M-23 1L-27 11L-38 21L-37 26 M16 0L18 12L12 31L15 34',4)
      }
      c.plate('M-25 10Q-38 -19 -14 -15Q14 -8 21 -21L30 -32L39 -23 L30 5Q25 15 8 9L-18 9Z',178,1.6)
      c.plate('M-23 -8Q-36 -21 -40 -16Q-36 -7 -25 -5 M26 -26L17 -38Q25 -39 32 -32',203)
      c.stem('M33 -31L42 -41L39 -54M41 -44L51 -49L52 -54 M35 -32L30 -51 M31 -44L23 -51',2.1)
      c.oval(38,-27,13,7,212,.123,1.4)
      c.oval(37,-29,1.9,2,91)
      c.line('M41 -24L51 -25M27 -16L32 -14M21 11Q15 3 17 -5',115,1.6)
      for(let j=0;j<6;j++)for(let k=0;k<2;k++)c.oval(-21+7*j+3*k,-9+(j%3)+6*k,1.6,1.7,122)
   },r)
}
function cranes(c:Clay){
   const wing=()=>{
      for(let i=0;i<7;i++){
         const t=4.65*i
         c.plate('M-8 2Q-18 -14 '+(-45+t*.46)+' '+(-28+t*.603)+'Q-25 1 -8 6',194,1)
      }
      for(let i=0;i<4;i++)c.oval(-11-i*4,-4-i,7,2.7,214,.79,1)
   }
   for(const [x,y,a] of [[423,88,.279],[589,96,-.131]])c.local(x,y,1,()=>{
      c.pigment=62
      c.stem('M4 -1Q-12 -1 -20 13L-34 22 M0 4L-9 18L-18 23',2)
      wing()
      c.local(11,2,-1,wing,1)
      c.oval(2,4,23,8,174,.245,1)
      c.stem('M9 2C26 2 22 22 10 15Q-12 3 -30 10L-41 14',4)
      c.oval(-31,10,5,3,215,-.17)
      c.oval(-32,9,1.2,1.2,77)
   },1,a)
   for(const [x,y,t] of [[553,186,-.11],[681,186,.066]])c.local(x,y,1,()=>{
      c.pigment=66
      c.stem('M11 7L15 24L13 46L6 47 M17 7L21 23L21 44L28 45 M21 44L16 46',2.1)
      c.stem('M-9 10Q-46 6 -22 -15 Q-8 -27 -27 -26',5)
      c.oval(-27,-26,6,3.3,216,-.137,1)
      c.oval(-29,-27,1.4,1.4,78)
      c.plate('M-29 -25L-48 -26L-30 -29Z',181)
      c.oval(5,3,26,12,175,.196,1.5)
      for(let j=0;j<6;j++)c.local(0,j*2.96,1,()=>c.plate('M-10 -4 Q6 -19 37 6Q14 -2 0 5Z',190,1.3))
   },1,t)
}
function turtles(c:Clay){
   c.pigment=79
   for(let k=0;k<4;k++)for(let i=0;i<11;i++)c.local(398+19*i+8*k,325+k*6,.86,()=>{
      c.stem('M-14 1Q0 -14 16 1 L32 23Q16 -3 6 15',3.5)
   })
   for(let j=0;j<5;j++){
      c.local(410+j*48,320+5*sin(j),1,()=>{
         c.stem('M-25 -1 Q-22 -28 -8 -27L-16 -14Q-3 -28 12 -26Q-1 -16 1 -12L17 -21',4)
      })
   }
   for(const [x,y,a] of [[419,263,-.23],[546,275,-.076]])c.local(x,y,1,()=>{
      c.pigment=57
      c.plate('M-25 2L-41 -13Q-45 1 -29 8 L-36 19L-33 23L-20 7L14 10L20 23L25 20L22 10Q35 6 25 -5Z',163,1)
      c.stem('M6 7Q24 13 31 -12L37 -14',5)
      c.oval(34,-11,7,4,212,-.16,1)
      c.oval(34,-12,1.46,1.3,69)
      c.oval(-3,-3,28,16,179,0,1.5)
      for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){
         const u=i*8-3,v=j*8
         c.oval(u,v,4,4,200,0,1.2);c.oval(u,v,1.55,1.55,132)
      }
      c.line('M-34 3Q-7 13 25 3',226,3)
   },1,a)
   c.stem('M448 251Q465 244 471 269Q475 245 493 239M476 266L480 237',1.9)
   c.oval(471,270,3,4,189)
}
function sky(c:Clay){
   c.pigment=234
   c.oval(615,43,33,31,184,0,3.8,145)
   c.oval(615,43,30,28,158)
   for(const [x,y,n] of [[17,13,4],[87,11,3],[458,29,4],[529,44,7],[583,50,5],[652,34,2],[701,24,6]]){
      c.local(x,y,1,()=>{
         for(let j=0;j<2;j++){
            c.pigment=j?62:77
            const w=n*19
            c.stem('M2 '+(j*10)+'h'+(w-6)+'q10 -4 1 -8H0q-11 3 2 8',3.7)
            for(let i=0;i<n;i+=2)c.scroll(i*20+9,10*j-3,6,.6,6,2.7,186)
         }
      })
   }
   for(const [x,y,r] of [[311,36,.7],[346,39,.67],[381,37,.65],[326,83,1.06],[309,186,1.06],[456,187,.8],
            [367,132,.46],[398,136,.4],[456,123,.49],[502,115,.622],[562,153,.416],[620,155,.55],
            [650,96,1.023],[666,124,.48],[697,139,.441],[522,82,.877],[493,103,.736]]){
      c.local(x,y,r,()=>{
         c.pigment=79
         c.plate('M-24 6Q-29 -9 -16 -14Q-10 -27 1 -17Q13 -24 17 -15 Q30 -9 21 3Q15 20 2 13Q-10 25 -17 11Z',177,2.1)
         c.scroll(-3,-2,14,1.286,7,4.1,201)
         c.line('M2 9Q19 6 15 -7',212,3.7)
      })
   }
}
function lotus(c:Clay){
   c.pigment=184
   c.stem('M815 327Q835 244 807 167 Q779 104 825 57M823 212L825 142M876 301L871 38 M858 237L912 38M926 289Q963 109 992 53M997 265L992 148',5)
   for(const [x,y,a,n] of [[825,58,.52,3],[825,142,.14,4],[871,39,-.24,7],[914,27,.35,5],[993,46,.113,8],[992,147,-.28,4]]){
      c.local(x,y,1,()=>{
         c.pigment=204
         for(let i=0;i<n;i++)c.local(0,0,1,()=>{
            c.plate('M0 0Q-15 -12 0 -29 Q12 -17 0 0Z',181,1.6)
            c.line('M0 0 Q2 -19 0 -23',205,1.4)
         },1.137+.207*cos(i*3),(i-(n-1)*.5)*.38)
         c.oval(0,-1,6,4,219)
      },n<=4?.861:1,a)
   }
   for(const [x,y,r] of [[870,130,1.19],[850,259,.664],[910,268,-.872],[976,245,.481],[1006,265,.301]]){
      c.pigment=62
      c.stem('M838 321 Q'+(x-15)+' '+(y+66)+' '+x+' '+y,5.1)
      c.local(x,y,r,()=>{
         for(let j=0;j<12;j++)c.local(0,0,1,()=>{
            c.plate('M0 0 L36 -9Q54 -3 36 13Z',157,1.27)
            c.line('M0 0L40 0 M14 0L31 9 M16 0L35 -7',197,1.3)
         },1,j*PI/6)
         c.oval(0,0,8,5,196,.2,1)
      },Math.abs(r)*.636,.367)
   }
   c.pigment=83
   for(let k=0;k<8;k++)c.local(840+13*k,326,1,()=>{
      c.stem('M0 0 Q-37 3 -1 -9 Q14 -20 17 -45 Q21 -14 2 2',3.6)
   })
   for(const [x,y,r] of [[989,297,.807],[1010,316,.975]])c.local(x,y,r,()=>{
      c.pigment=103
      c.plate('M-31 0Q-23 -16 -15 -3Q13 2 21 -2L33 -12 Q25 1 37 9Q0 16 -31 6Z',175,1.6)
      c.oval(-32,-6,8,7,195,0,1);c.oval(-35,-7,1.45,1.6,72)
      c.line('M-39 -5L-46 -3M-12 1Q5 -9 23 -2M-8 6L21 2',136,2.4)
   })
}
function vine(c:Clay){
   c.pigment=92
   c.stem('M1111 334 Q1128 259 1123 226Q1137 179 1164 137T1167 79 L1118 88L1077 44 M1169 80Q1154 39 1086 23 M1124 213L1104 261 M1138 174L1158 179 M1163 91L1103 133',4)
   for(const [x,y] of [[1092,81],[1168,37],[1145,102],[1087,161],[1035,209],[1094,221],[1137,234]]){
      for(let j=0;j<6;j++)c.local(x,y,1,()=>{
         c.plate('M0 0 Q-12 -16 1 -22Q9 -8 0 0Z',174,1.3)
         c.line('M0 0L0 -17',203,1.7)
      },1,j*1.056)
   }
   for(const [x,y] of [[1106,138],[1174,153],[1076,246]]){
      c.pigment=58
      for(let j=0;j<6;j++)for(let i=0;i<5-j*.65;i++){
         const a=x+i*8-14-j,b=y+j*8+2*cos(i*4.13)+i
         c.oval(a,b,4.7,4.7,196,0,1.13)
         c.oval(a-1,b-2,2,2,226)
      }
   }
   for(const [x,y,r] of [[1023,101,.943],[1074,74,-.867]])c.local(x,y,r,()=>{
      c.pigment=81
      c.plate('M-29 -20Q-32 -1 -8 2Q-13 -1 -15 -28Q-5 -17 0 -7L12 -16L13 -8Q34 -8 11 2 Q5 13 -11 7L-30 11L-20 2Z',178,1)
      c.oval(12,-9,6,5,213);c.oval(14,-11,1.2,1.2,68)
      c.line('M8 1L-12 -21M1 2L-8 -9 M-7 5L-26 8',112,2)
   },1)
   c.pigment=95
   for(let i=0;i<6;i++)c.stem('M'+(1120+i*11)+' 324q-6 -25 19 -66',3.1)
   for(let i=0;i<4;i++)c.stem('M1119 '+(337+i*5)+' q24 -21 76 -11',4)
}
function field(c:Clay){
   c.stem('M52 308L41 254L45 139L35 124M45 233L75 198M43 172L25 155M44 196L23 181',3.2)
   c.pigment=88
   c.flower(45,144,23,12)
   for(const [u,v] of [[28,151],[57,197],[33,225],[59,272]])c.flower(u,v,12,6)
   sky(c)
   pine(c)
   deer(c,244,267,.846)
   deer(c,334,260,.873,true)
   deer(c,401,186,.947,true,true)
   cranes(c)
   turtles(c)
   // Mountain ridges, bamboo nodes, reishi mushroom heads.
   c.pigment=60
   c.stem('M750 310L755 69',7)
   for(const [x,y,a] of [[754,72,2.827],[750,111,2.646],[747,110,.44],[758,159,2],[753,231,.022],[744,271,2.733]]){
      c.oval(x,y,7,4,201,.21,1.5)
      leaves(c,x,y,a,44,5)
   }
   for(let j=0;j<8;j++)c.stem('M'+(652+12*j)+' 339l11 -23 l33 -16 l32 -27 l39 28 l12 32',6)
   for(const [x,y,h] of [[615,318,51],[676,321,30],[319,333,20],[250,331,17]]){
      c.stem('M'+x+' '+y+'q-6 -21 3 '+(-h),4)
      for(const i of [-1,1])c.local(x+3,y-h,i,()=>{
         c.plate('M0 4Q-11 -14 -23 0Q-14 13 0 4',175,1)
         c.scroll(-13,0,6,1,6,2.7,211)
      },1)
   }
   lotus(c)
   vine(c)
}
export const longevityArt=[0,1,2].map(i=>(g:CanvasRenderingContext2D)=>{
   const c=new Clay(g)
   g.fillStyle=c.ink(56)
   g.fillRect(0,0,512,512)
   // Sample a continuous composition in three adjacent layers with an
   // eight-texel overlap for derivative filtering on both sides of a seam.
   g.translate(8-496*i,45.2)
   g.scale(1.24,1.24)
   g.beginPath();g.rect(4,4,1192,332);g.clip()
   field(c)
})
