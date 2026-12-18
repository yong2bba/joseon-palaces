import {Tex} from '../palette'

type G=CanvasRenderingContext2D
const outline='#361d29',cream='#ffe9b1',jade='#5cc290',blue='#667ac2',gold='#f8af48',red='#b43825'
const turn=Math.PI*2
function base(g:G,c:string){
 g.fillStyle=c;g.fillRect(0,0,256,256)
 g.lineJoin='round';g.lineCap='round'
}
function pip(g:G,x:number,y:number,r:number,c:string){
 g.beginPath();g.arc(x,y,r,0,turn);g.fillStyle=c;g.fill()
}
function stroke(g:G,p:string,c:string,w:number){
 g.strokeStyle=c;g.lineWidth=w;g.stroke(new Path2D(p))
}
function flower(g:G,x:number,y:number,r:number,n:number,c:string,wide=1){
 g.save();g.translate(x,y);g.scale(wide,1)
 for(let j=0;j<n;j++){
    g.rotate(turn/n)
    const a=n>6?.355:.438
    pip(g,0,r*.626,r*a,outline)
    pip(g,0,r*.626,r*a*.91,cream)
    pip(g,0,r*.626,r*a*.782,c)
    pip(g,0,r*.523,r*.187,n>6?blue:red)
 }
 pip(g,0,0,r*.4,outline);pip(g,0,0,r*.342,gold);pip(g,0,0,r*.156,n>6?blue:'#671c29')
 g.restore()
}

// The two interlaced scrolls and alternating flower centres around 興化門
// are small enough that the thick strokes must survive a few mip levels.
export function blossoms(g:G){
 g.save();base(g,'#17412b')
 for(let k=0;k<2;k++){
    if(k){g.translate(256,256);g.rotate(Math.PI)}
    const d='M-9 118Q28 154 61 98C88 33 52 0 31 38C20 66 40 89 48 61M57 112Q96 119 94 175C90 207 66 204 70 163Q72 157 78 166M0 97Q19 130 35 104Q20 95 0 97'
    stroke(g,d,outline,19);stroke(g,d,'#d2e59c',13);stroke(g,d,jade,8)
    pip(g,53,136,8,cream)
 }
 flower(g,128,128,105,6,'#fb9f43',.436)
 stroke(g,'M0 4H256M0 252H256','#ad3828',7)
 g.restore()
}

export function silk(g:G){
 g.save();base(g,'#962e1d')
 for(let j=0;j<3;j++){
    for(let i=0;i<3;i++){
       const x=i*128,y=j*128
       g.save();g.translate(x,y)
       const d='M0 -56L56 0 0 56 -56 0 Z'
       stroke(g,d,outline,59);stroke(g,d,cream,47);stroke(g,d,jade,39);stroke(g,d,'#296353',21)
       flower(g,0,0,31,8,cream)
       g.restore()
    }
 }
 for(const x of [64,192])for(const y of [64,192]){
    pip(g,x,y,31,outline);pip(g,x,y,27,blue);flower(g,x,y,19,6,cream)
 }
 g.restore()
}

export function lotusHead(g:G){
 g.save()
 base(g,'#a93b29')
 for(const [j,c] of ['#285245',cream,blue,gold,'#d4442a',cream,'#296252',jade,cream,red,blue].entries()){
    const X=231-j*13
    const p='M'+X+' -12L'+(X+17)+' 19L'+(X-13)+' 63L'+(X+19)+' 108L'+(X+19)+' 148L'+(X-13)+' 193L'+(X+17)+' 237L'+X+' 268'
    stroke(g,p,outline,20);stroke(g,p,c,14)
 }
 for(let j=0;j<2;j++){
    if(j){g.translate(0,256);g.scale(1,-1)}
    const p='M-8 56C26 0 78 3 65 39Q58 59 49 34M4 91Q39 3 90 76L104 91'
    stroke(g,p,outline,28);stroke(g,p,cream,21);stroke(g,p,jade,15)
 }
 flower(g,53,128,89,8,cream,.498);flower(g,55,128,56,6,red,.483)
 g.restore()
}

// Mortared ashlar in the lower five rows of the fire wall on A-204.
// Top four courses of dark brick are laid separately at the sill.
export function galleryStone(g:G){
  base(g,'#e2dfcc')
  for(let j=0;j<6;j++)for(let i=-1;i<6;i++){
     const t=Math.sin(11*Math.sin(j*197+(i+6)%6*117)),u=Math.sin(j*9+(i+6)%6*51)
     const w=256/6,x=(i+(j%2)*.36)*w,y=j*w
     g.fillStyle='rgb('+[180+t*9,166+t*8,147+t*8+u*4].join(',')+')'
     g.fillRect(x+1,y+1,w-2,w-2)
     g.fillStyle='rgba(79,65,61,.47)'
     g.fillRect(x+1,y+1,w-2,1.4)
     g.fillRect(x+1,y+1,1.3,w-2)
     for(let k=1;k<228;k++){
        g.fillStyle=k%2?'rgba(61,54,53,.29)':'rgba(255,250,238,.48)'
        g.fillRect(x+2+(Math.sin(k*137)+1)*19,y+2+(Math.sin(k*83+t)+1)*19,k%5?1:1.6,1)
     }
  }
}

// The small, pale-green lotus heads on the open corridor (gg-4-31).
// One repeat covers one uninterrupted tie, flower at each shoulder.
export function tie(g:G){
 g.save()
 base(g,'#7db795')
 for(let j=0;j<2;j++){
    if(j){g.translate(0,256);g.scale(1,-1)}
    for(const [k,c] of [outline,'#1d4037',cream,red,cream,'#266352',jade].entries()){
       g.fillStyle=c
       g.fillRect(0,k*4,256,4)
    }
 }
 for(let j=0;j<2;j++){
    if(j){g.translate(256,0);g.scale(-1,1)}
    g.fillStyle='#307458';g.fillRect(0,0,52,256)
    for(const [i,c] of [cream,outline,'#285245',cream,blue,outline,gold,red,cream,'#296252'].entries()){
       const a=41+i*2.55,x=a+4
       const d='M'+a+' -12 Q'+a+' 17 '+x+' 63 Q'+(x+1)+' 99 '+(x+4)+' 128 Q'+(x+1)+' 158 '+x+' 193 Q'+a+' 239 '+a+' 268'
       stroke(g,d,c,3.9)
    }
    g.save()
    g.translate(25,128);g.scale(.163,1)
    flower(g,0,0,122,8,'#82c397',1);flower(g,0,0,90,8,blue);flower(g,0,0,63,6,red)
    g.restore()
 }
 g.restore()
}

// A dark end grain, a very thin green cut line, then the white
// four-leaf seal. The round red flowers are on the lower rafters.
export function flyEnd(g:G){
 g.save()
 base(g,'#216856')
 g.fillStyle='#80b38c';g.fillRect(8,8,240,240)
 g.fillStyle='#1b332c';g.fillRect(16,16,224,224)
 g.translate(128,128)
 for(let j=0;j<4;j++){
    g.rotate(Math.PI/2)
    const tip='M4 0Q14 -18 31 -34Q48 -59 77 -74Q64 -43 47 -23Q21 2 4 0'
    g.fillStyle='#e4e0be';g.fill(new Path2D(tip))
    stroke(g,'M23 -9L67 -63','#9aab88',2)
    pip(g,0,-69,12,'#d5dfc5')
 }
 pip(g,0,0,15,'#e3ebce')
 g.restore()
}
