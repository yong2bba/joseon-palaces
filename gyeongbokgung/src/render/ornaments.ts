import {random,tau} from '../plan'

// Original drawings in the vocabulary of the moulded brick panels. The shallow
// light edge and dark arris on each line model relief in the lime infill.
export function drawOrnaments(g:CanvasRenderingContext2D,finish:()=>void){
  const r=random(811)
  const base='#e5d4b3',light='#f9e8cb',umber='#604a36',ash='#877357',clay='#985936'
  function plate(paper=base,w=178){
    g.save()
    g.fillStyle=paper;g.fillRect(0,0,256,256)
    g.lineJoin='round';g.lineCap='round'
    g.scale(256/w,1)
  }
  function end(){g.restore();finish()}
  function path(code:string,c=ash,size=3,fill=''){
    const p=new Path2D(code)
    g.save();g.translate(1.44,1.72)
    g.lineWidth=size+1.7;g.strokeStyle=umber;g.stroke(p)
    g.translate(-2.5,-2.5);g.lineWidth=size+1.15;g.strokeStyle=light;g.stroke(p)
    g.restore();g.lineWidth=size;g.strokeStyle=c;g.stroke(p)
    if(fill){g.fillStyle=fill;g.fill(p)}
  }
  function dot(x:number,y:number,dx:number,dy:number,c:string,a=0){
    g.beginPath();g.ellipse(x,y,dx,dy,a,0,tau)
    g.lineWidth=1.55;g.strokeStyle=umber;g.stroke()
    g.fillStyle=c;g.fill()
  }
  function copy(x:number,y:number,s:number,f:()=>void){
    g.save();g.translate(x,y);g.scale(s,s);f();g.restore()
  }
  function rocks(){
    path('M2 252 L4 238 Q37 204 61 218 L76 188 103 176 144 203 134 212 174 232 177 253 Z',ash,3,'#a39271')
    path('M27 246 L61 218 55 242 68 232 M104 178 L92 210 71 228 M98 216 L122 204 108 224 123 226 105 246 M139 224 L131 235 153 242',ash,2)
  }
  function pine(){
    path('M112 208 Q87 155 115 132 T119 91 Q77 64 112 28',umber,17)
    path('M112 208 Q85 154 115 132 T119 91 Q76 63 112 28',ash,10)
    path('M127 102 Q109 86 84 98 T44 88 M106 62 L69 44 M122 130 Q140 154 152 107 M105 50 L146 44 M114 171 L144 157',ash,6)
    path('M112 207 L106 163 116 131 M129 117 L124 102',umber,1.2)
    for(const [x,y] of [[107,27],[67,44],[132,41],[49,86],[90,87],[148,109],[136,152],[42,68],[83,16]]){
      for(let i=0;i<14;i++){
        const a=Math.PI*(i/15-.48),l=r()*13+10
        const u=x+Math.sin(a)*l*.58,v=y-Math.cos(a)*l*.39
        dot(u,v,1.72,l*.58,r()<.48?ash:'#786149',a)
      }
      dot(x,y,4,3,clay)
    }
  }
  function blossom(x:number,y:number,s:number){
    for(let i=0;i<6;i++){
      const a=tau*i/6
      dot(x+s*.58*Math.sin(a),y+s*.58*Math.cos(a),s*.41,s*.46,r()>.7?'#bb7a57':'#ae6547',-a)
    }
    dot(x,y,s*.34,s*.34,'#e3b17c')
    for(let i=0;i<5;i++)dot(x+Math.cos(i*tau/5)*s*.3,y+Math.sin(i*tau/5)*s*.3,.83,.83,umber)
  }
  function plum(){
    path('M126 202 L136 176 112 155 65 141 42 112 77 83 63 54',ash,12)
    path('M47 122 L24 102 25 78 M61 147 L53 183 15 161 M76 141 L128 106 126 80 157 58 M111 118 L99 94 M75 84 L97 64 99 34 145 24 M63 53 L26 31 M68 56 L64 19',ash,5.5)
    for(const [x,y] of [[26,78],[55,176],[20,155],[124,94],[153,58],[94,85],[149,24],[104,44],[24,33],[59,25],[69,62],[28,102],[148,123]]){
      for(const a of [-1,1])dot(x+11*a,y+12,5.4,10.7,ash,-a*.76)
      blossom(x,y,10+r()*6)
    }
  }
  function bamboo(){
    for(const [x,k,h] of [[86,-.22,10],[78,.279,64],[73,-.064,55],[94,.145,22]]){
      for(let y=245;y>h;y-=38){
        const X=x+k*(245-y)
        path('M'+X+' '+y+' l'+k*34+' -34',ash,5.4)
        dot(X,y,4.1,1.5,umber)
        if(y>176||r()<.31)continue
        const s=x<80?-1:1
        path('M'+X+' '+y+' l'+s*32+' -23',ash,2.8)
        for(let j=0;j<4;j++){
          const a=s*(1.85+j*.47)
          const u=X+s*24+Math.sin(a)*16,v=y-19-Math.cos(a)*17
          if(u>14&&u<164&&v>15)dot(u,v,3.6,17,ash,a)
        }
      }
    }
  }
  function crane(){
    path('M43 83 L40 111 18 142 M67 79 L65 119 74 142 M16 146 L19 142 24 147 M68 146 L73 142 81 146',umber,3)
    path('M23 61 Q54 52 88 67 C103 68 110 49 93 36 Q67 12 103 5 L103 11 C84 12 90 25 100 31 C128 57 106 84 70 93 Q42 102 20 83 L4 90 Z',ash,3,'#c2a780')
    path('M102 6 L137 18 104 14 Z',umber,1.7,ash)
    dot(103,8,8,5,clay);dot(106,10,1.8,1.8,umber)
    path('M72 68 Q34 51 9 76 L25 69 10 86 34 74 24 87 Q72 77 72 68 Z',umber,2,ash)
    path('M50 66 L24 71 M68 68 L36 77',light,1)
  }
  function deer(){
    path('M38 74 L33 100 22 129 M52 76 L45 103 50 128 M79 77 L77 102 84 129 M90 75 L91 103 108 127',umber,5)
    path('M26 63 Q27 50 68 55 Q93 61 96 32 L103 26 116 42 103 48 Q100 80 83 84 L40 84 Q17 77 18 49 Z',ash,3,'#9f7653')
    for(let i=0;i<12;i++)dot(34+(i%6)*9,61+Math.floor(i/6)*9,2.2,1.9,base)
    dot(104,32,2.2,2.2,umber)
    path('M100 28 L81 14 84 3 M90 20 L72 18 65 11 M103 26 L102 5 M101 19 L111 11 M101 12 L94 6',umber,3)
  }
  // Central tablets. The subjects vary on successive faces.
  plate();pine();rocks();copy(9,115,.55,crane);end()
  plate();plum();rocks();end()
  plate();bamboo();rocks();end()
  plate();copy(20,47,1.07,crane);for(const [x,y] of [[30,36],[53,19],[145,136],[56,179]])blossom(x,y,12)
  rocks();end()
  plate()
  for(let i=0;i<4;i++){
    g.save();g.translate(89,128);g.rotate(Math.PI*i*.5);g.scale(i%2?1.45:1,i%2?1:1.45)
    path('M0 -78 L-79 -78 -79 0 M0 0 L-79 0 M-51 -78 L-51 -26 -80 -26 M-26 0 L-26 -51 -78 -51',ash,8)
    g.restore()
  }
  end()
  // A guardian face fired in a square mould. A separate band carries a vine scroll.
  plate('#b29977',256)
  for(const side of [-1,1]){
    g.save();g.translate(128,1);g.scale(side,1)
    path('M0 39 Q37 4 100 21 L75 85 Q127 100 116 163 L93 138 Q99 205 38 227 L35 196 0 220',ash,10)
    path('M11 135 Q18 83 71 75 Q86 92 65 122 Q47 140 11 135 M19 76 Q43 55 75 54 M60 138 Q95 155 67 168 L39 157 31 185 9 168',ash,11)
    dot(44,112,12,14,umber);dot(41,108,4,5,base)
    path('M0 150 L17 156 29 144 M8 188 L23 208',umber,7)
    g.restore()
  }
  end()
  plate(base,512)
  for(let i=0;i<2;i++)copy(256*i,0,1,()=>{
    path('M0 110 C70 32 85 191 162 169 S215 68 178 104 Q163 130 189 134 M58 108 C91 117 96 197 54 168 Q38 157 53 138 M141 146 C147 27 220 62 256 110',clay,30)
  })
  end()
  // A single 768-unit composition, split only at upload into three square
  // array layers. The cloud silhouettes and shore carry across both joins.
  function flight(x:number,y:number,angle:number,scale:number){
    g.save();g.translate(x,y);g.rotate(angle);g.scale(scale,scale)
    path('M-41 0 L-12 1 Q21 13 32 1 L62 -2 31 -4 Q1 -23 -22 -60 Q-31 -32 -7 -4 L-26 -6 Z',ash,2,'#b5a588')
    path('M-8 -2 Q-15 16 -38 19 Q-12 23 21 4 M-24 -47 L-3 -20 M-20 -33 L-6 -13',umber,2)
    dot(35,-2,5,3,clay);dot(37,-1,1,1,umber)
    g.restore()
  }
  function turtle(){
    path('M3 49 Q11 18 43 21 Q74 20 81 45 Q89 18 104 27 L116 33 L101 37 Q89 65 60 58 L34 56 11 61 20 49 Z',ash,2.8,'#a28967')
    path('M21 46 L26 28 47 38 70 29 75 45 Z M45 23 L47 38 46 48 M17 67 L32 52 M78 69 L66 55',umber,3.4)
    dot(104,29,2,2,umber)
  }
  function lingzhi(x:number,y:number,k:number){
    copy(x,y,k,()=>{
      path('M17 35 Q18 19 13 12 M18 35 L29 23',ash,3)
      path('M1 13 C-3 1 8 3 12 5 Q30 -2 28 10 Q24 14 17 12 Q9 16 1 13 M24 23 Q21 16 30 17 Q45 13 38 22 Z',ash,2,'#a27a58')
    })
  }
  function landscape(){
    for(const y of [226,237,246])path('M0 '+y+' q24 -15 52 0 '+Array(14).fill('t52 0').join(' '),ash,3)
    path('M112 154 L154 124 176 131 212 74 230 88 276 51 311 126 350 101 382 158 455 144 510 189 498 215 175 227 Z','#998770',2,'#c5b08e')
    path('M150 149 L181 142 212 78 201 112 217 103 192 155 229 134 203 180 M229 91 L276 52 265 83 274 84 239 124 M262 130 L291 112 295 92 M341 136 L349 107 366 144 M319 163 L341 150 356 169',ash,2.4)
    for(const [x,y,k] of [[174,43,.79],[265,18,.67],[382,18,.62],[470,72,.729],[505,14,.49]]){
      copy(x,y,k,()=>path('M0 21 Q0 8 19 12 Q27 -9 49 9 Q76 0 70 16 Q73 29 58 27 Q49 25 55 20 Q59 15 64 20 M60 28 L4 29 -9 35 Q-5 18 17 19 L26 19 Q33 7 40 18 L36 22',ash,3))
    }
    copy(.5,5,.924,pine)
    copy(8,25,.856,rocks)
    dot(335,42,24,24,'#b78e63')
    for(const [x,y,a,k] of [[190,58,.03,.57],[258,34,-.19,.49],[410,75,-.16,.724],[480,55,.17,.51],[292,134,-.11,.66]])flight(x,y,a,k)
    copy(130,159,.836,turtle)
    copy(163,30,.798,rocks);copy(453,40,.716,rocks)
    copy(260,132,.622,deer)
    g.save();g.translate(455,94);g.scale(-.897,.897);deer();g.restore()
    for(const [x,y,k] of [[14,183,.898],[220,193,.632],[304,196,.597],[426,165,.92],[474,191,.78]])lingzhi(x,y,k)
    copy(471,91,.743,crane)
    g.save();g.translate(690,31);g.scale(-1.029,1.192);crane();g.restore()
    copy(621,-8,.903,bamboo)
    for(const [x,y,u] of [[523,164,-24],[644,122,1],[704,151,21],[564,181,-7]]){
      path('M'+x+' '+y+' q'+u+' 13 1 '+(229-y),ash,2.5)
      for(let i=0;i<5;i++)dot(x+(i-2)*5,y+Math.abs(i-2)*2,4.2,13,'#be9374',(i-2)*.503)
      dot(x+u*.24,y+28,13,5,'#9a895f',-.213)
    }
    path('M531 8 Q549 17 566 14 Q601 2 646 22 L711 16 742 31 Q752 60 727 79',ash,5)
    for(const x of [563,733])for(let j=0;j<4;j++)for(let i=0;i<4-j;i++)dot(x+(i+j*.5)*7-10,34+j*7,3.6,3.9,ash)
    for(const x of [541,585,679,710])dot(x,27,13,7,'#a39370',.65)
    copy(622,31,.8,rocks)
  }
  for(let i=0;i<3;i++){
    plate('#ddc9a6',256);g.translate(-i*256,0)
    landscape()
    g.fillStyle='rgba(220,200,175,.196)';g.fillRect(0,0,768,256)
    end()
  }
  // Interlocking herringbone with a continuous key border on the flower wall.
  plate('#c17550',256)
  for(let j=0;j<8;j++)for(let i=-1;i<9;i++){
    const x=i*32+(j%2)*16,y=j*32-2
    g.save();g.translate(x,y);g.rotate((i+j)%2?Math.PI*.25:-Math.PI*.25)
    g.fillStyle=(i+j)%2?'#cf956c':'#deb188'
    g.fillRect(-26,-4,52,9);g.strokeStyle='#f2d8af';g.lineWidth=2;g.strokeRect(-26,-4,52,9);g.restore()
  }
  for(const s of [0,1]){
    g.save()
    if(s){g.translate(256,256);g.rotate(Math.PI)}
    g.fillStyle='#bb7151';g.fillRect(0,0,256,42)
    for(let i=0;i<4;i++)copy(i*64,0,1,()=>path('M0 10 H48 V29 H31 V17 M0 29 H15 V10 M48 29 H64',base,5))
    g.fillStyle=light;g.fillRect(0,39,256,4);g.restore()
  }
  end()
  // Turtle-shell lattice and two smaller groups of moulded reliefs.
  plate('#c7855b',256)
  for(let j=-1;j<7;j++)for(let i=-1;i<6;i++){
    const x=64*i+(j%2)*32,y=j*42.6667
    g.save();g.translate(x,y)
    for(const s of [1,.846,.411]){
      g.save();g.scale(s,s)
      path('M-31 14 L-31 -14 0 -29 31 -14 31 14 0 29 Z','#ebc099',3/s)
      g.restore()
    }
    dot(0,0,4,4,base)
    g.restore()
  }
  end()
  plate('#bdab8e',256)
  flight(108,154,-.483,1.77);end()
  plate('#bdab8e',256)
  path('M35 155 Q13 140 22 86 Q37 109 64 84 L86 35 102 67 Q134 54 166 74 L194 52 211 97 Q230 134 201 144 L218 189 201 211 162 205 171 190 147 163 108 161 95 196 51 207 56 185 68 158 35 173 Z',ash,5,'#a89877')
  path('M61 112 Q78 89 91 121 L105 115 101 137 62 136 M169 114 Q211 103 184 128 Q158 140 177 184 M130 104 Q111 154 159 156 M200 98 Q238 61 231 27 Q253 85 209 109 M55 144 L49 153',umber,4)
  dot(79,111,5,4,umber)
  end()
}
