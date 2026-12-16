import {write} from './lettering'

type Ctx=CanvasRenderingContext2D
// Horizontal radius, height, pen pressure, shear, set width. Individual
// fittings for the three panels that carry the heading of the main axis.
const samples:Record<string,number[]>={
  乾淸宮:[61,153,1.148,.008,67],
  長安堂:[45,184,1,-.019,65],
  坤寧閤:[48,207,1.122,.009,66],
  隆文樓:[63,188,1.073,-.019,78],
  隆武樓:[65,187,1.029,.023,79],
  玉壺樓:[54,167,1.084,-.103,71],
  含弘門:[74,212,1.19,-.036,78],
  資始門:[64,189,1.063,-.059,77],
  利見門:[68,196,1.102,-.039,77],
  含光門:[65,201,1.252,.042,76],
  聚奎門:[68,184,1.269,.034,76],
  光化門:[55,196,1.145,-.021,79],
  興禮門:[69,195,1.202,.063,80],
  勤政門:[64,197,1.211,.043,79],
  勤政殿:[63,184,.933,-.056,79],
  思政殿:[69,217,1.191,-.132,81],
  修政殿:[62,201,1,-.116,80],
  千秋殿:[61,196,.98,-.055,76],
  慶會樓:[69,201,1.159,-.067,79],
  慈慶殿:[68,203,1.209,-.04,78],
  協慶堂:[63,192,1.044,.019,79],
  淸讌樓:[64,178,1,.01,78],
  月華門:[64,164,1.169,.018,76],
  日華門:[67,159,1.215,.01,74],
  香遠亭:[49,179,.789,-.056,69],
  康寧殿:[63,168,1,-.098,73],
  交泰殿:[61,172,1.048,-.039,73],
}
export const hasInscription=(word:string)=>Object.hasOwn(samples,word)
export function inscription(g:Ctx,word:string,colour:string){
   const dims=samples[word]
   if(!dims)return false
   const [w,h,pressure,tilt,track]=dims
   const start=word==='長安堂'||word==='坤寧閤'?119-track:word==='香遠亭'?52:128-track
   g.save()
   g.fillStyle=colour
   for(const [i,ch] of [...word].reverse().entries()){
      const k=ch==='勤'?1.107:ch==='讌'||ch==='興'?.962:ch==='修'?.96:1
      const y=word==='光化門'?126-(i-1)*3:128
      if(!write(g,ch,start+i*track,y,w*(ch==='門'?.897:1),h,pressure*k,tilt))throw Error('글씨 '+ch)
   }
   g.restore()
   return true
}

// Height in the unused half of the alpha channel. Read the painted rather
// than nominal ink, so the thin inside turns keep the same silhouette as
// the brush. The colour and shadow passes sample exactly this field.
export function cutInk(p:Uint8ClampedArray,x:number,y:number,w:number,h:number,reversed:boolean,outline=false){
   for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){
      const k=4*(j*256+i)
      const a=Math.min(1,Math.max(0,(p[k]*.461+p[k+1]*.539-60)/121))
      const ink=reversed?1-a:a
      // Jangandang is half relief. Lower only the outline instead of
      // raising the entire stroke. Use neighbouring RGB, never the alpha
      // already set on the preceding row.
      if(outline){
         let edge=0
         for(const s of [-4,4,-1024,1024]){
            if(k+s<0||k+s>p.length-4)continue
            const b=Math.min(1,Math.max(0,(p[k+s]*.461+p[k+s+1]*.539-60)/121))
            edge=Math.max(edge,b-a)
         }
         p[k+3]=132-Math.round(edge*32)
      }else p[k+3]=132+Math.round(122*ink)
   }
}

// Painted Seven Treasures, broken chains, paired clouds and the stamped
// gilt circles of the two side gates. Periodic seams run along the grain.
export function tabletArt(g:Ctx,finish:()=>void){
   const gold='#fcd580',white='#f9edcb',jade='#77c3b7',blue='#46689a'
   const deep='#3d2133',red='#be2823'
   function line(w:number,c:string,d:string){
      g.strokeStyle=c;g.lineWidth=w;g.lineJoin='round';g.lineCap='round';g.stroke(new Path2D(d))
   }
   function dot(x:number,y:number,r:number,c:string){
      g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=c;g.fill()
   }
   function field(c:string){
      g.fillStyle=c;g.fillRect(0,0,256,256)
   }
   function repeat(c:string,d:string,w=16){
      line(w+6,deep,d);line(w+2,white,d);line(w-3,c,d)
   }
   for(let i=0;i<4;i++){
      const pale=i===1
      field(pale?'#8f9876':i===2?'#a3402f':i===3?'#a7814b':red)
      if(pale||i===3){
         for(const x of [0,128,256]){
            const y=x===128?232:19
            const c=pale?'#e18b5a':jade
            g.save();g.translate(x,y);g.scale(.721,1)
            if(x===128)g.rotate(Math.PI)
            line(5,c,'M-97 0 A97 115 0 0 0 97 0')
            for(let j=0;j<7;j++){
               g.save();g.rotate(j*Math.PI/7)
               line(5,c,'M-5 0Q-11 41 16 52Q25 95 3 91Q-11 78 9 67 M11 44Q39 46 27 28')
               g.restore()
            }
            g.restore()
         }
         for(const y of [5,251])line(6,gold,'M0 '+y+'H256')
         finish()
         continue
      }
      for(let j=0;j<9;j++)for(let k=0;k<6;k++){
         const x=(j+.437*(k%2))*32,y=20+43*k
         dot(x,y,6,white);dot(x,y,3.84,(j+k)%3?red:blue)
      }
      for(let j=0;j<2;j++){
         g.save()
         if(j){g.translate(256,256);g.rotate(Math.PI)}
         repeat(j?jade:blue,'M0 118Q13 71 30 92C59 114 29 177 15 132Q9 176 51 186Q91 182 70 142',12)
         repeat(j?white:jade,'M75 147Q45 119 70 72Q85 52 101 75Q108 93 91 98Q79 98 84 81',9)
         g.restore()
      }
      repeat(jade,'M69 139L111 83L154 127L113 187Z',15)
      repeat(blue,'M112 142L156 77L193 119L153 178L130 151',15)
      if(i===2){
         repeat(gold,'M79 46L116 82M147 192L177 224',10)
         dot(130,130,27,deep);dot(130,130,24,gold)
         for(let j=0;j<6;j++)dot(130+16*Math.cos(j*1.047),130+16*Math.sin(j*1.047),9,blue)
         dot(130,130,9,red)
      }
      for(const y of [5,251])line(7,deep,'M0 '+y+'H256')
      finish()
   }
   field('#58321e')
   line(13,'#dfae5b','M0 24H256 M0 228H256 M0 62H224V195H36V97H181V158H84V132H142 M256 62H249')
   finish()
   field('#71362a')
   for(const k of [-1,1]){
      g.save();g.translate(128,0);g.scale(k,1)
      line(8,'#f5d4a5','M0 202Q16 90 66 82C76 81 87 101 78 124Q56 166 43 114 M6 194Q28 125 86 156Q107 171 88 199Q68 204 77 176 M0 179 Q56 48 7 44')
      line(5,'#70b993','M0 193Q57 137 63 208 M0 96L0 35')
      g.restore()
   }
   finish()
}
