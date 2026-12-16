import * as THREE from 'three'
import {finish} from './pixels'
import {ceilingPaintings} from './ceilings'
import {stoneReliefs,hallWindows} from './court-art'
import {banquetArt} from './banquet-art'
import {clearSash,jadeLeaf,goldTransom} from './library-art'
import {pavilionArt,lotusLeaf} from './pavilion-art'
import {bracketArt} from './bracket-art'
import {gateArt} from './gate-art'
import {chamberScreens} from './chamber-screens'
import {drawOrnaments} from './ornaments'
import {rankStones} from '../sections'
import {buildings,random,tau,clamp} from '../plan'

// Each layer wraps independently. Repeating modules keep their own mip chain,
// so a tile edge never picks up a neighbouring panel or a sign.
export const enum Tex {
  White, Granite, Blocks, Brick, Roof, Wood, Plaster, Earth, Paving, Avenue, Beam, Eave, Lotus,
  Screen, Door, Gallery, Paper, Reed, Cloth, Course, BrickRed, TileEnd, Lattice, Bark, Moss, Scale, Leaves, Needles, Willow, Bloom, Grass,
  Sash, Carving, Pine, Plum, Bamboo, Crane, Key, Mask, Vine, Longevity1, Longevity2, Longevity3, FlowerWall, TurtleShell, BirdRelief, BeastRelief, Perforated, WarmScreen, JadeWindow, GoldLattice, ScrollLeft, ScrollRight, Clock, Phoenix, SacredTurtle, DragonHorse, TwinDragon, TwinTurtle, Qilin, Meadow, CourtScreen, SideScreen, Transom, Sill, BlackBrick, SquareEnd, Rafter, CloudArm, Wadang, HeadBeam, GateLattice, Vents, ScrollEnd, Parapet, Flags, Dapdo, ScrollStone, ThroneLattice, ThroneLight, UpperLight, CouncilLattice, ThronePanel, CouncilPanel, Coffer, CofferHigh, Bang, Maru, Fret, Patina, GreenLeaf, Diamond, Maze, ShrineLeaf, Straw, Glaze, HamhwaScroll, LongLattice, ShortLattice, Post,
  LotusLeaf, BeamMiddle, Meoricho, CloudFace, ArmTip, BluePanel, Cheomcha, TabletRed, TabletGreen, LakeLattice, LakePanel, LakeRail, Verse, Pane, ChamberVerse, LoftVerse, LiftingDoor, Sign,
}
export const paint={
  stone:0xd5cbbb, slab:0xccc2ab, granite:0xbdae98, shadeStone:0xa39b8f,
  tile:0x4f5761,cap:0x3a424a,edge:0x2b333f,clay:0xb7a68e,white:0xf2edda,
  red:0xa54132,red2:0x813629,rust:0x9c4631,ink:0x2c2822,
  green:0x267766,verdigris:0x609985,deep:0x1d5046,dark:0x253938,
  jade:0x7aa58e,blue:0x356881,gold:0xf3c166,paper:0xe6d7ad,
  cedar:0x945739,darkwood:0x643722,oak:0xb3794c,umber:0x4c3327,
}
export const tint=(col:number,n:number)=>{
  const f=(x:number)=>Math.min(255,Math.max(0,Math.round(x*n)))
  return f(col>>>16)<<16|f((col>>8)&255)<<8|f(col&255)
}
type Plaque={tex:number;u:number;v:number;u0:number;v0:number}
const labels=new Map<string,Plaque>()
const signPages:string[][]=[]
const vertical=(k:string)=>k.endsWith('品')||k==='集玉齋'
// Signs are long and narrow. Several share a texture layer. Hero plaques
// have twice the short-edge resolution of the smaller tablets.
function collect(words:string[],columns:boolean,n:number){
 const list=[...new Set(words.filter(k=>k&&k.length<=5&&vertical(k)===columns&&!labels.has(k)))]
 for(let i=0;i<list.length;i+=n){
   const tex=Tex.Sign+signPages.length,block=list.slice(i,i+n),span=1/n
   for(const [j,word] of block.entries())labels.set(word,{
     tex,u:columns?span-.011:.984,v:columns?.984:span-.011,
     u0:columns?span*j+.0055:.008,v0:columns?.008:span*(n-1-j)+.0055,
   })
   signPages.push(block)
 }
}
const tabletColors=new Map(buildings.filter(b=>b.survey?.tablet).map(b=>[b.hanja,b.survey!.tablet!.color]))
const signed=buildings.filter(b=>b.tier!=='C'&&b.structure!=='bridge'&&b.structure!=='chimney')
collect(signed.map(b=>b.hanja).concat(rankStones.map(q=>q.title)),true,2)
collect(signed.filter(b=>b.tier==='A'||b.survey?.daechong||b.survey?.tablet).flatMap(b=>b.survey?.eastName?[b.hanja,b.survey.eastName[1]]:[b.hanja]),false,2)
collect([...signed.map(b=>b.signboard??b.hanja),'洌上眞源'],false,4)
const libraryVerses=[['稱物納照鏡心彌光','寶花留硏筆墨生香','太華夜碧人聞淸鐘'],['西山朝來致有爽氣','玉樹淩霄雲煙煥采','灑潤含膏雲氣多壽']]
const hallVerses=['偶坐南池注水經','閒眠東閣修花史','能招過客飮文字','雲裏帝城雙鳳闕','可釣可畊盤谷序']
// The font builder reads the actual atlas pages, including auxiliary
// boards and rank stones. Keep the transcribed lines in a single place.
export function inscriptions(){
 const verses=['향원정','곤녕합','옥호루'].flatMap(name=>buildings.find(b=>b.id===name)!.survey!.verses!.map(v=>v[1]))
 return [...signPages.flat(),...libraryVerses.flat(),...hallVerses,...verses,'御筆','XVI'].join('')
}
export function plaque(hanja:string){return labels.get(hanja)}
const N=256
type Ct=CanvasRenderingContext2D
// Periodic, three-scale granite weathering. The channels carry mineral
// speckles, mottled patches and vertical run-off, sampled independently.
function patina(g:Ct){
 const rand=random(3939),image=g.createImageData(N,N)
 const m=image.data
 function noise(nx:number,ny=nx){
   const samples=new Float32Array(nx*ny)
   for(let i=0;i<samples.length;i++)samples[i]=rand()-.5
   const fade=(s:number)=>s*s*(3-2*s)
   return (x:number,y:number)=>{
     const a=x*nx/N,b=y*ny/N,i=a|0,j=b|0,u=fade(a-i),v=fade(b-j)
     const f=(k:number)=>samples[k*nx+i]*(1-u)+samples[k*nx+(i+1)%nx]*u
     return f(j)*(1-v)+f((j+1)%ny)*v
   }
 }
 const grain=noise(124),coarse=noise(58),cloud=noise(7),bloom=noise(17),vein=noise(43)
 const streak=noise(43,5),wash=noise(109,9)
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
    const q=4*(i+j*N),c=grain(i,j),v=vein(i,j),f=coarse(i,j)
    const r=rand()
    m[q]=130+94*c+39*f+63*(r-.5)+(r<.038?-82:r>.959?58:0)
    m[q+1]=127+159*cloud(i,j)+101*bloom(i,j)+79*v+53*c+17*(rand()-.5)
    m[q+2]=126+148*streak(i,j)+83*wash(i,j)+67*f+24*v
    m[q+3]=255
 }
 g.putImageData(image,0,0)
}
export const makePaint=()=>finish(paintLayers())
export function* paintLayers(){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=N
 const g=canvas.getContext('2d',{willReadFrequently:true})!
 const rand=random(777)
 if(Tex.Sign+signPages.length>256)throw new Error('색인 텍스처 층 수 초과')
 const layers=Tex.Sign+signPages.length
 const pixels=new Uint8Array(N*N*4*layers)
 let layer=0
 function save(source=g){
  // The atlas repeats at the seam. Leave a transparent guard around
  // foliage so the base of a tuft cannot leak into its sky-facing edge.
  if(layer>=Tex.Leaves&&layer<=Tex.Grass){
    g.clearRect(0,0,N,3);g.clearRect(0,N-3,N,3)
    g.clearRect(0,0,3,N);g.clearRect(N-3,0,3,N)
  }
  const image=source.getImageData(0,0,N,N)
  pixels.set(image.data,N*N*4*layer)
  layer++
  source.clearRect(0,0,N,N)
 }
 function fill(color:string,x=0,y=0,w=N,h=N){g.fillStyle=color;g.fillRect(x,y,w,h)}
 function line(c:string,weight:number,...a:number[]){
  g.strokeStyle=c;g.lineWidth=weight;g.beginPath();g.moveTo(a[0],a[1])
  for(let i=2;i<a.length;i+=2)g.lineTo(a[i],a[i+1])
  g.stroke()
 }
 function edge(c:string,w:number,x:number,y:number,dx:number,dy:number){g.strokeStyle=c;g.lineWidth=w;g.strokeRect(x,y,dx,dy)}
 function disk(c:string,x:number,y:number,r:number){
  g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle=c;g.fill()
 }
 // Reuse the scratch grids; not a single noise sample is skipped.
 const noiseField=new Float32Array(N*N),samples=new Float32Array(128*128)
 // Interpolate each horizontal sample once and reuse it across scanlines.
 // Float64 keeps the exact JS intermediates of the original bilinear blend.
 const rows=new Float64Array(128*N)
 function grain(amp:number,oct:number,sharp=1){
  // periodic multi-frequency plaster, stone, dust and timber variation
  const data=g.getImageData(0,0,N,N),p=data.data
  const a=noiseField.fill(0)
  for(let n=4;n<=128;n*=2){
    const v=samples,k=oct*Math.pow(4/n,.13)
    for(let j=0;j<n*n;j++)v[j]=rand()-.5
    for(let j=0;j<n;j++)for(let i=0;i<N;i++){
      const x=i*n/N,x0=x|0,x1=(x0+1)&(n-1),fx=x-x0
      rows[j*N+i]=v[j*n+x0]*(1-fx)+v[j*n+x1]*fx
    }
    for(let j=0;j<N;j++){
      const y=j*n/N,y0=y|0,y1=(y0+1)&(n-1),fy=y-y0
      for(let i=0;i<N;i++)a[j*N+i]+=k*(rows[y0*N+i]*(1-fy)+rows[y1*N+i]*fy)
    }
  }
  for(let i=0;i<N*N;i++){
    const q=((rand()-.5)*amp+a[i])*sharp
    const j=i*4
    p[j]+=q;p[j+1]+=q;p[j+2]+=q
  }
  g.putImageData(data,0,0)
 }
 function masonry(nx:number,ny:number,seam:number,variation:number,angle=false){
  const w=N/nx,h=N/ny
  fill('#756d62')
  for(let j=0;j<ny;j++){
    let left=(j%2?-.46:-.07)*w
    for(let i=0;i<nx;i++){
      const y=h*j,x=left
      const right=i===nx-1 ? N+(j%2?-.46:-.07)*w : left+w*(.85+.3*rand())
      const v=248-rand()*variation
      const near=seam*.54
      const col='rgb('+v+','+(v-rand()*3)+','+(v-rand()*5)+')'
      for(const k of x<0?[0,N]:right>N?[-N,0]:[0]){
        fill(col,x+k+near,y+near,right-x-seam,h-seam)
        line('rgba(255,255,246,.78)',1,x+k+near,y+h-near,x+k+near,y+near,right+k-near,y+near)
        line('rgba(44,42,36,.31)',1,x+k+near,y+h-near,right+k-near,y+h-near,right+k-near,y+near)
        if(angle)for(let f=0;f<5;f++){
          const u=x+rand()*(right-x)+k,v=y+(rand()>.5?h:0)
          line('rgba(78,74,65,.52)',.9,u,v,u+1,v+rand()*2.3)
        }
      }
      left=right
    }
  }
 }
 function flower(x:number,y:number,size:number,base:string='#bd4736'){
  g.save();g.translate(x,y);g.scale(size/32,size/32)
  disk('#173f39',0,0,31)
  for(let j=0;j<8;j++){
    g.rotate(tau/8)
    for(const [r,w,color] of [[28,11,'#efd8a3'],[26,8.5,base],[21,6,'#e28c46']] as const){
      g.fillStyle=color;g.beginPath();g.ellipse(0,-r/2,w,r/2,0,0,tau);g.fill()
    }
  }
  disk('#0c4d40',0,0,12);disk('#74b89d',0,0,9);disk('#ffe19a',0,0,5)
  g.restore()
 }
 function band(c:string,y:number,h:number){fill(c,0,y,N,h);fill(c,0,N-y-h,N,h)}
 function weave(x:number,y:number,nx:number,ny:number,w:number,h:number,c:string,k=2){
   for(let i=0;i<=nx;i++)fill(c,x+i*w/nx-k/2,y,k,h)
   for(let j=0;j<=ny;j++)fill(c,x,y+j*h/ny-k/2,w,k)
 }
 fill('#ffffff');save();yield layer/layers
 fill('#efede8');grain(52,15);save();yield layer/layers
 masonry(3,5,1.3,25,true);grain(30,16);save();yield layer/layers
 masonry(4,9,2.1,36);grain(20,9);save();yield layer/layers
 // Four channels and five courses of giwa, half-round roll tiles catch sunlight.
 {
  const image=g.createImageData(N,N),p=image.data
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    const u=(x%64)/64,t=(y/256*5+(u>.28&&u<.72?.35:0))%1
    const a=(u-.5)*2
    let f=Math.abs(a)<.39?.9+.26*Math.cos((a+.115)*6.5)-a*.24:
      .8+.19*Math.cos((Math.abs(a)-1)*4.5)+.08*a
    if(Math.abs(a)>.33&&Math.abs(a)<.41)f*=.66
    f*=t<.08?.66+4*t:t<.13?1.12:1-.08*t
    const i=(y*N+x)*4,h=f*216+(rand()-.5)*20
    p[i]=h;p[i+1]=h;p[i+2]=h;p[i+3]=255
  }
  g.putImageData(image,0,0);save();yield layer/layers
 }
 fill('#eee8df')
 for(let i=0;i<580;i++){
  const x=rand()*256,y=rand()*256
  g.lineWidth=rand()*1.5;g.strokeStyle=rand()>.55?'#35190922':'#fff1ba2f';g.beginPath();g.moveTo(x,y)
  g.bezierCurveTo(x+rand()*2,y+31,x-2,y+57,x,y+rand()*160)
  g.stroke()
 }
 grain(19,7);save();yield layer/layers
 fill('#f3efea');grain(22,12);save();yield layer/layers
 fill('#e9dac4');grain(38,17)
 for(let i=0;i<1500;i++)disk(rand()>.37?'#75684942':'#fffbd552',rand()*256,rand()*256,rand()**3*1+.15)
 save();yield layer/layers
 masonry(4,6,1.15,40,true);grain(37,19);save();yield layer/layers
 masonry(3,4,1.25,33,true);grain(42,16);save();yield layer/layers
 fill('#245c51')
 band('#482c20',0,10);band('#dd7044',10,16);band('#f3d984',26,5)
 band('#2a473e',31,19);band('#8ac1a3',50,11);band('#cfdbb0',61,4)
 for(let i=0;i<8;i++){
  line('#f1c178',3,i*32,49,i*32+16,32,i*32+32,49)
  line('#f1c178',3,i*32,207,i*32+16,224,i*32+32,207)
  disk('#3d80a3',i*32+16,42,3);disk('#3d80a3',i*32+16,214,3)
 }
 for(let k=0;k<2;k++){
  let x=k*128
  for(const [size,c] of [[68,'#122d30'],[62,'#e6c571'],[55,'#317a83'],[48,'#7eb79a']] as const){
   g.beginPath();g.moveTo(x-3,128);g.lineTo(x+64,128-size);g.lineTo(x+131,128);g.lineTo(x+64,128+size);g.fillStyle=c;g.fill()
  }
  flower(x+64,128,43)
  disk('#d4884e',x,128,13);disk('#a4342a',x,128,8)
 }
 grain(8,6);save();yield layer/layers
 fill('#125345')
 band('#943b2d',0,32);band('#e6ad73',32,11);band('#376252',43,20);band('#789b78',63,47);band('#e2dfb4',110,7)
 for(let i=0;i<8;i++)flower(i*32+16,128,22,'#437a86')
 save();yield layer/layers
 fill('#236755')
 for(const [r,c] of [[121,'#152f32'],[115,'#e4c87a'],[106,'#478e8b'],[98,'#183e39']] as const)disk(c,128,128,r)
 flower(128,128,107,'#d25431')
 for(let i=0;i<24;i++) disk('#f9e9ba',128+102*Math.cos(i*tau/24),128+102*Math.sin(i*tau/24),3)
 save();yield layer/layers
 fill('#efe7c9')
 for(let k=0;k<4;k++){
   const x=k*64
   edge('#283f36',4,x+2,1,60,254);edge('#658e70',6,x+5,6,54,244)
   weave(x+8,9,6,21,48,202,'#476958',2.1)
   fill('#4f8874',x+7,212,50,36);edge('#b8ba87',1.5,x+12,217,40,26)
   for(let i=0;i<5;i++)for(let j=0;j<10;j++){
    const u=x+16+i*8,v=19+j*19
    line('#8f9b78',1.3,u-3,v-4,u+3,v-4,u+3,v+3,u-3,v+3,u-3,v-4)
   }
 }
 grain(7,5);save();yield layer/layers
 fill('#954132');weave(0,0,12,1,256,256,'#532f24',1.6)
 for(let i=0;i<5;i++){
  const y=19+i*54
  fill('#652e23',0,y,256,11);fill('#af5840',0,y+1,256,7)
  for(let j=0;j<12;j++){
    const u=11+j*21.333
    disk('#321e17',u,y+6,3);disk('#bf9952',u,y+4.8,2.6)
  }
 }
 grain(18,9);save();yield layer/layers
 fill('#b86b58')
 for(let k=0;k<2;k++){
  const x=k*128
  fill('#953e2d',x+2,0,8,256)
  fill('#5e2e23',x+1,0,2,256)
  fill('#953e2d',x+8,167,119,8)
  edge('#a8553a',3,x+17,180,100,65)
  g.beginPath();g.roundRect(x+26,43,82,86,26);g.fillStyle='#375242';g.fill();g.strokeStyle='#723927';g.lineWidth=6;g.stroke()
  weave(x+36,53,10,10,62,66,'#76866a',2)
 }
 grain(13,7);save();yield layer/layers
 fill('#f9efd1')
 for(let j=0;j<2;j++){
  const x=j*128
  weave(x+4,2,9,17,120,210,'#673d27',3.1)
  fill('#895031',x,211,128,46)
  edge('#57321e',4,x+10,218,108,30)
  edge('#985b35',9,x+4,3,120,251)
 }
 grain(11,7);save();yield layer/layers
 fill('#f6eed6')
 for(let i=0;i<42;i++)fill(i%2?'#70533365':'#3826118a',i*6.1,0,1+rand(),256)
 for(let i=0;i<7;i++)fill('#4c311c68',0,i*37,256,2.5)
 save();yield layer/layers
 fill('#faf9f4');weave(0,0,64,62,256,256,'#8e88791c',1);grain(16,5);save();yield layer/layers
 masonry(6,10,2.2,42);grain(12,14);save();yield layer/layers
 masonry(5,8,1.9,35)
 fill('#b15b39af');grain(17,8);save();yield layer/layers
 fill('#3c3c38')
 for(let t=-2;t<=2;t++){
   const x=t*128+64
   g.save();g.translate(x,0);g.scale(1,1.61)
   line('#232625',26,-64,28,0,55,64,28)
   line('#85847d',19,-64,24,0,51,64,24)
   line('#afa99f',3,-64,31,0,58,64,31)
   disk('#333435',0,40,42);disk('#aaa69c',0,38,40)
   disk('#5c5d5b',0,38,36)
   for(let j=0;j<9;j++)disk('#aeaca5',22*Math.sin(j*tau/9),38+22*Math.cos(j*tau/9),5)
   disk('#989992',0,38,9)
   g.restore()
 }
 fill('#c6bba5',0,141,256,115);grain(11,8);save();yield layer/layers
 fill('#23342d')
 weave(0,0,12,16,256,256,'#668677',5)
 weave(0,0,3,2,256,256,'#945640',9);save();yield layer/layers
 fill('#d8c1ac');grain(56,30)
 for(let i=0;i<240;i++){
  const x=rand()*256,y=rand()*256
  line('#27190f50',rand()*5,x,y,x+rand()*10-5,y+rand()*55)
 }
 save();yield layer/layers
 fill('#dae3bf');grain(70,27);save();yield layer/layers
 fill('#87aa93')
 for(let i=0;i<10;i++)for(let j=-1;j<12;j++){
  disk('#e2d6ac',i*28-14*(j%2),j*24,16);disk('#2d615d',i*28-14*(j%2),j*24,13)
  disk('#a75a46',i*28-14*(j%2),j*24,7)
 }
 save();yield layer/layers
 // Foliage is drawn as a cluster of twigs. Transparent margins leave
 // irregular silhouettes, even when a whole twig becomes sub-pixel.
 const leafRand=random(1710)
 function leaf(x:number,z:number,a:number,l:number,w:number,k:number,flower=false){
    g.fillStyle=flower?(leafRand()<.37?'#fff2e8':'#f8c2bb'):'rgb('+[k*.973,k,k*.884].join(',')+')'
    g.beginPath();g.ellipse(x,z,l,w,a,0,tau);g.fill()
 }
 function branch(pine:boolean,bloom=false){
   for(let j=0;j<66;j++){
     const a=j*2.39996+leafRand()*.19
     const r=(.34+leafRand()*.66)*107,x=128+Math.cos(a)*r,y=128+Math.sin(a)*r
     line('#594836',.61,128,147,x,y)
     for(let i=0;i<(pine?104:37);i++){
       const b=leafRand()*tau,d=Math.sqrt(leafRand())*22
       const k=142+leafRand()*78-(y-128)*.32-Math.sin(b)*16
       const f=bloom&&j%6===0
       leaf(x+Math.cos(b)*d,y+Math.sin(b)*d,pine?b-.743:leafRand()*tau,
          pine?4+leafRand()*7:3+leafRand()*5,pine?.57+leafRand()*1.1:1.2+leafRand()*3.4,k,f)
     }
   }
 }
 branch(false);save();yield layer/layers
 branch(true);save();yield layer/layers
 for(let j=0;j<35;j++){
   const x=30+196*leafRand(),y=96+155*leafRand(),d=24*(leafRand()-.5)
   const k=136+leafRand()*112
   const wiggle=(t:number)=>x+d*t+Math.sin(t*4+x)*5
   line('#8f8751',1,x,-1,wiggle(.444),y*.444,wiggle(1),y)
   for(let i=0;i<62;i++){
     const t=i/61,a=i%2?1:-1
     leaf(wiggle(t)+a*3.5,y*t,1.56-a*(.17+leafRand()*.6),3+leafRand()*8,1.4+leafRand()*.81,k)
   }
 }
 save();yield layer/layers
 branch(false,true);save();yield layer/layers
 for(let i=0;i<103;i++){
   const x=61+134*leafRand(),a=x-128+(leafRand()-.5)*82,y=233-leafRand()*205
   const k=128+Math.floor(leafRand()*112)
   g.fillStyle='rgb('+[k*.907,k,k*.72].join(',')+')'
   g.beginPath();g.moveTo(x-3,256);g.quadraticCurveTo(x+a*.07,y+20,x+a*.46,y)
   g.quadraticCurveTo(x+a*.09,y+25,x+3,256);g.fill()
 }
 save();yield layer/layers
 fill('#b14430');for(let i=0;i<10;i++)line('#e3b477',3,0,25.6*i,256,25.6*i+25.6)
 save();yield layer/layers
 fill('#dbc6a9')
 for(let i=-2;i<=2;i++){
    const x=i*128+64
    for(const sign of [-1,1])for(const c of [0,1]){
      g.lineWidth=c?5:13
      g.strokeStyle=c?'#fff0ca':'#8a725c'
      g.beginPath();g.moveTo(x,124)
      g.bezierCurveTo(x+sign*72,109,x+sign*39,21,x+sign*7,45)
      g.bezierCurveTo(x+sign*(-12),82,x+sign*29,108,x+sign*28,61)
      g.moveTo(x,122)
      g.bezierCurveTo(x+sign*126,111,x+sign*46,250,x+sign*21,182)
      g.bezierCurveTo(x+sign*(-2),143,x+sign*54,134,x+sign*43,173)
      g.stroke()
    }
    disk('#896e56',x,119,18);disk('#f3e3cb',x-1,116,13)
 }
 grain(17,16);save();yield layer/layers
 drawOrnaments(g,()=>{grain(29,15);save()});yield layer/layers
 masonry(4,9,2.5,46);grain(22,12)
 for(let i=0;i<3;i++)for(let j=0;j<3;j++){
   const x=(i+.5)*N/3,y=(j+.5)*N/3
   fill('#232320',x-29,y-9,58,18);fill('#242421',x-10,y-28,20,56)
   g.clearRect(x-26,y-4,52,11);g.clearRect(x-7,y-24,14,50)
 }
 save();yield layer/layers
 // Translucent paper and narrow, unpainted doors. Two leaves per repeat.
 fill('#f6dbac')
 for(let k=0;k<2;k++){
    const x=k*128
    weave(x+7,10,12,18,114,211,'#714023',2.51)
    for(const z of [40,97,158,203])fill('#60321d',x+8,z,113,3)
    fill('#85472a',x,212,129,47)
    edge('#47261a',4,x+11,216,106,31)
    edge('#b07848',3,x+15,219,98,25)
    edge('#9b5d37',12,x+6,6,116,244)
    edge('#61321f',3,x+2,2,124,252)
    for(const z of [48,184]){
      fill('#413932',x+(k?105:0),z,23,5)
      disk('#d29758',x+(k?111:17),z+2.5,1.84)
    }
 }
 grain(18,11);save();yield layer/layers
 jadeLeaf(g);grain(15,11);save();yield layer/layers
 goldTransom(g);grain(13,7);save();yield layer/layers
 // Order as seen looking north. Each column carries one vertical line.
 for(const panel of libraryVerses){
    fill('#ede2c7')
    for(const [i,words] of panel.entries()){
       g.save();g.translate((i+.5)*256/3,0);g.scale(1.947,1)
       g.textAlign='center';g.textBaseline='middle'
       g.font='30px Bukgwol'
       g.fillStyle='#251d18'
       ;[...words].forEach((ch,k)=>g.fillText(ch,0,21+k*30.41))
       g.restore()
       fill('#9a4231',i*256/3+8,230,9,6)
    }
    grain(12,6);save();yield layer/layers
 }
 // The surviving sketch shows a round western clock on a pale timber tower.
 // The numerals, hands and time of day are a reconstruction.
 fill('#dfd3bb')
 disk('#393225',128,128,127)
 disk('#a68c57',128,128,120)
 disk('#3a322d',128,128,115)
 disk('#faf1da',128,128,111)
 const faceInk='#261c13'
 for(let j=0;j<60;j++){
    const a=j*tau/60,b=j%5===0?95:103
    line(faceInk,j%5===0?3:1,128+b*Math.sin(a),128-b*Math.cos(a),128+110*Math.sin(a),128-110*Math.cos(a))
 }
 g.save()
 g.translate(128,128)
 g.textAlign='center';g.textBaseline='middle'
 g.font='20px Bukgwol';g.fillStyle=faceInk
 for(const numeral of 'XII I II III IV V VI VII VIII IX X XI'.split(' ')){
    g.fillText(numeral,0,-84);g.rotate(tau/12)
 }
 g.restore()
 line(faceInk,7,128,128,185,103)
 line(faceInk,4,112,124,224,151)
 disk(faceInk,128,128,9)
 disk('#c09c60',128,128,4)
 grain(13,6);save();yield layer/layers
 ceilingPaintings(g,save);yield layer/layers
 // The outer meadow uses the same sand aggregate as the inner yards.
 pixels.copyWithin(layer*N*N*4,Tex.Earth*N*N*4,(Tex.Earth+1)*N*N*4)
 layer++
 chamberScreens(g,()=>{grain(11,6);save()});yield layer/layers
 // Buyeon end, bands running along each rafter and the curls on salmi.
 fill('#296149')
 for(const [w,k,c] of [[15,10,'#ddc493'],[12,23,'#1c3031'],[17,39,'#3a916e'],[4,51,'#f0d58f']] as const)edge(c,w,k,k,256-2*k,256-2*k)
 flower(128,128,72,'#2b6a78');grain(9,7);save();yield layer/layers
 fill('#699168')
 band('#242923',0,6);band('#db7945',6,9);band('#f7dc96',15,4);band('#22594d',19,15)
 band('#85baa5',34,5);band('#ffd69b',39,3);band('#94362d',42,7);band('#e5925e',49,5)
 for(let j=0;j<8;j++){
   const d=j*32
   for(let s=0;s<2;s++){
     g.save()
     if(s){g.translate(0,256);g.scale(1,-1)}
     disk('#e5d7b2',d+16,26,6);disk('#24443c',d+16,26,3)
     line('#143934',9,d,54,d+16,72,d+32,54)
     line('#edc08c',3,d,54,d+16,72,d+32,54)
     g.restore()
   }
   fill('#34564245',d,82,3,93)
 }
 grain(18,12);save();yield layer/layers
 fill('#43886f')
 band('#282521',1,10);band('#d07449',10,11);band('#ecd198',21,5)
 for(const k of [0,1]){
   g.save()
   if(k){g.translate(256,256);g.scale(-1,-1)}
   for(const [t,c] of [[51,'#0e2d29'],[43,'#e9d5ae'],[35,'#a7472c'],[24,'#e99345'],[12,'#2f5542']] as const){
     g.strokeStyle=c;g.lineWidth=t;g.lineCap='round';g.beginPath()
     g.moveTo(-15,133);g.bezierCurveTo(37,136,29,40,88,66);g.bezierCurveTo(127,90,71,130,69,98)
     g.stroke()
   }
   g.restore()
 }
 flower(130,128,48,'#418699');grain(12,7);save();yield layer/layers
 // Low relief on the end tiles. Offset the lights on the raised rings.
 fill('#484847')
 for(const [r,c] of [[127,'#9c9d97'],[119,'#4c4d4f'],[113,'#80817f'],[104,'#383c3b'],[99,'#717370']] as const)disk(c,128,128,r)
 for(let i=0;i<12;i++){
    const a=tau*i/12
    const x=128+91*Math.cos(a),y=128+91*Math.sin(a)
    disk('#41423f',x+2,y+2,5);disk('#b0ada1',x-2,y-2,4)
    g.save();g.translate(128,128);g.rotate(a)
    for(const [w,h,c] of [[1,1,'#383c3b'],[.86,.83,'#bab7aa'],[.65,.7,'#777875']] as const){
      g.fillStyle=c;g.beginPath();g.ellipse(54,0,29*w,11*h,0,0,tau);g.fill()
    }
    g.restore()
 }
 disk('#484742',128,128,26);disk('#b3b0a8',125,125,22);disk('#696a69',129,129,17)
 grain(26,13);save();yield layer/layers
 gateArt(g,()=>{grain(12,7);save()});yield layer/layers
 // Coarse granite under the high-resolution paving joint map.
 fill('#dfdacd');grain(43,19);save();yield layer/layers
 stoneReliefs(g,()=>{grain(38,14);save()});yield layer/layers
 hallWindows(g,()=>{grain(21,13);save()});yield layer/layers
 banquetArt(g,()=>{grain(28,12);save()});yield layer/layers
 patina(g);save();yield layer/layers
 // Pale mokchang doors with horizontal bands crossing long narrow slats.
 const field=g.createLinearGradient(0,0,9,256)
 field.addColorStop(0,'#abb49f');field.addColorStop(.47,'#f2edd7');field.addColorStop(1,'#e4e8c9')
 g.fillStyle=field;g.fillRect(0,0,N,N)
 for(let x=27;x<233;x+=16.7){
   fill('#244334',x-4,0,9.6,N);fill('#73a989',x-3,0,6,N);fill('#aabf91',x-3,0,2,N)
 }
 for(const y of [24,30,36,42,48,54,60,66,122,127,132,137,192,198,204,210,216,222,228,234]){
   fill('#244334',0,y,N,2.89);fill('#8db98c',0,y,N,1.96)
 }
 edge('#164532',23,10,4,236,248);edge('#629472',13,9,4,238,248)
 edge('#a4bb86',3,16,9,224,238)
 for(const x of [3,233])for(const y of [51,203])fill('#383b25',x,y,20,4)
 grain(12,9);save();yield layer/layers
 fill('#203e2c')
 for(let i=-9;i<=9;i++)for(const s of [-1,1])line('#85b489',3,0,i*32,256,256*s+i*32)
 edge('#468265',18,8,8,240,240);edge('#b3c08c',4,11,11,234,234)
 grain(14,6);save();yield layer/layers
 // Alternating key fret painted in the gables above Taewonjeon.
 fill('#4c5452')
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   g.save();g.translate(i*64+32,j*64+32);g.rotate((i+j)%2?Math.PI:0)
   line('#dbcbb6',6,-32,-23,21,-23,21,11,-1,11,-1,-6,9,-6)
   line('#dbcbb6',6,-15,-22,-15,25,31,25)
   g.restore()
 }
 grain(24,7);save();yield layer/layers
 // 井字살 on a single tall folding leaf, repeated in groups of four.
 fill('#e5dbb6')
 for(let i=1;i<9;i++){
    const x=18+24.4*i
    fill('#294834',x-5,0,12,256);fill('#6b9673',x-5,0,8,256)
 }
 for(let j=0;j<26;j++){
    const y=11+j*9.2
    fill('#264537',0,y-1,256,4.3);fill('#749974',0,y-1,256,2.83)
 }
 for(const y of [8,129,247])fill('#42775e',0,y-3,N,7)
 edge('#214734',21,11,2,234,252);edge('#528169',15,12,3,232,250)
 edge('#a4a678',4,18,6,220,244)
 grain(15,11);save();yield layer/layers
 fill('#a17c50')
 for(let i=0;i<2274;i++){
    const x=rand()*256,y=rand()*256,l=17+rand()*52,k=(rand()-.5)*1.58
    line(i%3?'#d7b576ad':i%4?'#4a291766':'#e9c580ca',1.05+rand(),x,y,x+Math.cos(k)*l,y+Math.sin(k)*l)
 }
 grain(22,11);save();yield layer/layers
 // Fine throwing lines and simple wiped half-moons below the neck.
 fill('#ede3d6')
 for(let j=0;j<256;j+=1.74+rand()*4){
    line('#71463820',.59+rand()*1.16,0,j,51,j+rand(),155,j+rand(),256,j)
 }
 for(let i=0;i<73;i++){
    const x=rand()*256,y=26+rand()*201
    line('#813b2114',rand()*2.3,x,y,x-.7,y+rand()*22)
 }
 for(let j=0;j<8;j++){
    const k=32*j,band='#93563f57'
    g.strokeStyle=band;g.lineWidth=1.56;g.beginPath()
    g.bezierCurveTo(k+1,96,k+14,72,k+30,92);g.stroke()
    line(band,1,k+8,94,k+16,87,k+26,94)
 }
 grain(26,14);save();yield layer/layers
 // Stone-coloured boards, read from the western nu toward the east,
 // and the two different patterns of sash in photographs 5770, 5772.
 fill('#eee6d6')
 for(const [i,t] of hallVerses.entries()){
    g.save()
    g.translate((i+.5)*256/5,0);g.scale(1.114,1)
    g.textAlign='center';g.textBaseline='middle'
    g.font='30px Bukgwol'
    g.fillStyle='#281e1a'
    ;[...t].forEach((c,j)=>g.fillText(c,0,25+j*34))
    g.restore()
    fill('#9c4033',(i+.168)*256/5,239,5,5)
 }
 grain(9,4);save();yield layer/layers
 for(const openwork of [true,false]){
    const light=openwork?'#41776a':'#71a99a',dark=openwork?'#1a493e':'#426961'
    fill('#e5e0c9')
    const n=openwork?10:7
    for(let i=1;i<n;i++){
       const x=18+218*i/n
       fill(dark,x-4,0,10,256);fill(light,x-4,0,7,256)
    }
    for(let i=0;i<30;i++){
       if(openwork&&i>4&&i<12||openwork&&i>16&&i<25)continue
       const y=9+i*(openwork?7.41:7.32)
       fill(dark,0,y-1.1,256,3.12);fill(light,0,y-1.1,256,2.37)
    }
    edge(dark,23,10,2,236,248);edge(light,18,11,3,234,249)
    fill(light,0,224,256,32)
    edge(dark,4,23,228,210,24)
    for(const s of [14,242])for(const j of [16,115,212])fill('#18251f',s-4,j-3,8,7)
    grain(13,8);save();yield layer/layers
 }
 // Tapered pillars map the full length to one repeat. A little exposed
 // grain, checks and water marks near the foot, soot below the capital.
 {
   const image=g.createImageData(N,N),dest=image.data,k=N*N*4
   const rng=random(7717)
   const pat=(x:number,y:number,ch:number)=>pixels[Tex.Patina*k+((y&255)*N+(x&255))*4+ch]/255-.5
   for(let j=0;j<N;j++)for(let i=0;i<N;i++){
     const p=(j*N+i)*4,along=(i+Math.round(2*pat(i>>1,j>>1,1)))&255
     const q=Tex.Wood*k+((j*2%256)*N+along)*4
     const lower=Math.max(0,(j-194+14*pat(i*2,j*3,1))/62)
     const tone=1.026-.184*Math.max(0,1-j/66)-.23*Math.max(0,1-(255-j)/14)
       +.195*pat(i,j,2)+.11*pat(i,(j*2)&255,0)
     for(let d=0;d<3;d++)dest[p+d]=pixels[q+d]*tone+lower*(d===0?-11:29)
     dest[p+3]=255
   }
   g.putImageData(image,0,0)
   for(let i=0;i<46;i++){
      const x=rng()*256,y=rng()<.68?256:rng()*169,h=8+46*rng()
      g.lineWidth=.48+.87*rng()
      g.beginPath();g.moveTo(x,y)
      for(let j=1;j<=5;j++)g.lineTo(x+rng()*.987,y-h*j/5)
      g.strokeStyle=rng()>.233?'#4017004d':'#cea17768';g.stroke()
   }
   save();yield layer/layers
 }
 lotusLeaf(g);grain(15,6);save();yield layer/layers
 bracketArt(g,()=>{grain(9,7);save()});yield layer/layers
 // Knots and rings picked out in the painted frame of the measured tablets.
 for(const green of [false,true]){
    fill(green?'#7ba584':'#b33429')
    band('#533022',0,13);band('#f5c983',13,6)
    for(const [w,c] of [[16,'#432c29'],[13,'#f2ce8f'],[9,green?'#448062':'#276487'],[4,'#eee9bf']] as const){
      for(const j of [53,203]){
        line(c,w,j,58,j+40,129,j,198,j-40,129,j,58)
      }
      for(const y of [97,159])line(c,w,0,y,38,y,65,128,100,y,156,y,191,128,218,y,256,y)
      for(let i=0;i<2;i++){
        g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(128,101+54*i,29,0,tau);g.stroke()
      }
    }
    disk('#ecd9a6',128,128,13);grain(15,8);save();yield layer/layers
 }
 pavilionArt(g,buildings.find(b=>b.id==='향원정')!.survey!.verses,()=>{grain(11,7);save()});yield layer/layers
 clearSash(g);grain(12,6);save();yield layer/layers
 // Five inscriptions facing the women's court and three on the corner
 // pavilion. The break is between the two buildings sharing one roof.
 for(const name of ['곤녕합','옥호루']){
    const inscriptions=buildings.find(b=>b.id===name)!.survey!.verses!
    const span=256/inscriptions.length
    fill('#ede4d2')
    for(const [slot,[,line]] of inscriptions.entries()){
       g.save();g.translate((slot+.5)*span,0);g.scale(span/34,1)
       g.textAlign='center';g.textBaseline='middle'
       g.font='29px Bukgwol'
       g.fillStyle='#29221c'
       ;[...line].forEach((ch,j)=>g.fillText(ch,0,26+j*34.07,26))
       g.restore()
       fill('#90462c',slot*span+span*.097,232,span*.122,5.8)
    }
    grain(9,6);save();yield layer/layers
 }
 // Four-panel lifting doors. Long vertical bars alternate with closely
 // spaced horizontal bands. Build one leaf with iron fittings.
 fill('#e8e0cf')
 for(const x of [32,50,68,86,104,122,140,158,176,194,212,230]){
    fill('#593524',x-6,0,10,256);fill('#a36f48',x-6,0,6.66,256)
 }
 for(const j of [12,17,22,27,32,37,42,47,116,121,126,131,136,141,209,214,219,224,229,234,239,244]){
    fill('#503120',0,j,256,2.61);fill('#9e6846',0,j,256,1.69)
 }
 edge('#49291b',18,8,3,240,250);edge('#a6683e',13,10,3,236,250)
 edge('#73432b',4,17,9,222,238)
 for(const x of [0,230])for(const y of [26,214]){
    fill('#322d24',x,y,26,5);fill('#b6985c',x+12,y+1,6,2)
 }
 grain(17,9);save();yield layer/layers
 if(layer!==Tex.Sign)throw new Error('텍스처 순서 확인 '+layer)
 const packed=document.createElement('canvas')
 packed.width=packed.height=N
 // Both surfaces are read back for a CPU texture array. A GPU-backed
 // packing canvas would round-trip through the driver for each page.
 const ctx=packed.getContext('2d',{willReadFrequently:true})!
 function saveSign(word:string){
    const {u,v,u0,v0}=labels.get(word)!
    ctx.drawImage(canvas,Math.round((u0-.0055)*N),Math.round((1-v-v0-.0055)*N),Math.round((u+.011)*N),Math.round((v+.011)*N))
    g.clearRect(0,0,N,N)
 }
 for(const page of signPages){
  ctx.fillStyle='#221e18';ctx.fillRect(0,0,N,N)
  for(const word of page){
  if(word==='洌上眞源'){
    fill('#c4baa5');grain(43,79)
    g.save();g.translate(0,128);g.scale(1,2.86)
    g.font='52px Bukgwol'
    g.textAlign='center';g.textBaseline='middle'
    ;[...word].reverse().forEach((ch,i)=>{
      g.fillStyle='#f7eedb';g.fillText(ch,36+i*62,2)
      g.fillStyle='#746958';g.fillText(ch,35+i*62,.34)
    })
    g.restore();saveSign(word)
    continue
  }
  if(word.endsWith('品')||word==='集玉齋'){
    const rank=word.endsWith('品')
    fill(rank?'#d1c8b7':'#291e13');grain(rank?36:12,13)
    if(!rank){
      edge('#ae793f',3,6,4,244,248)
      edge('#bf935c',3.6,23,11.5,210,233)
      for(const x of [14,242])for(let j=0;j<28;j++){
         const y=8+j*8.88
         line('#d1ad78',2.12,x-7,y,x,y-3.48,x+7,y,x,y+3.48,x-7,y)
      }
      for(const y of [7.5,248.5])for(let j=0;j<13;j++){
         const x=20+j*18
         line('#d1ad78',2,x-7,y,x,y-2.77,x+7,y,x,y+2.77,x-7,y)
      }
    }
    g.save();g.translate(128,0);g.scale(rank?2.03:2.267,1)
    g.fillStyle=rank?'#554e46':'#d9ae71'
    g.textAlign='center';g.textBaseline='middle'
    g.font=rank?'56px Bukgwol':'66px Bukgwol'
    for(const [i,ch] of [...word].entries())g.fillText(ch,0,rank?59+69*i:53+76*i)
    g.restore();saveSign(word)
    continue
  }
  const color=tabletColors.get(word)
  if(color){
    fill(color==='ink'?'#f8efd8':'#201d1a')
    for(let j=1;j<8;j++)fill('#13100f2a',j*32,0,.971,256)
    grain(10,5)
    const chars=[...word].reverse(),letter=color==='ink'?'#241a1b':color==='gold'?'#ffda79':'#fff7e5'
    g.save()
    g.textAlign='center';g.textBaseline='alphabetic'
    // This face has full brush strokes. Synthetic bold closes the white
    // space in dense forms such as 勤 and 殿 when the board is minified.
    g.font='73px Bukgwol'
    for(const [i,v] of chars.entries()){
       const x=word==='香遠亭'?56+i*69:(i+.5)*256/chars.length
       // The calligraphic em box can sit well above the
       // visual centre. Centre the measured ink, keeping a clear margin.
       const m=g.measureText(v)
       const a=m.actualBoundingBoxAscent,d=m.actualBoundingBoxDescent
       const h=Math.max(a+d,61)
       const bias=(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)*.5
       g.save()
       g.translate(x,127)
       g.scale(word==='香遠亭'?.739:.953,(word==='香遠亭'?167:196)/h)
       const y=(a-d)*.5
       g.fillStyle='#100b0b84';g.fillText(v,bias+1.71,y+1.71,231/chars.length)
       g.fillStyle=g.strokeStyle=letter
       g.lineWidth=word==='香遠亭'?.32:.55
       g.strokeText(v,bias,y,231/chars.length);g.fillText(v,bias,y,231/chars.length)
       g.restore()
    }
    if(word==='香遠亭'){
       g.font='14px Bukgwol'
       g.fillStyle='#382926'
       g.save();g.translate(236,17);g.scale(1,2.9)
       g.fillText('御',0,13);g.fillText('筆',0,28)
       g.restore()
       // Indicate the three seals without imitating their engraving.
       for(const [x,y] of [[15,138],[14,186],[221,39]]){
          edge('#ae4c2fcc',1.7,x,y,8,27)
          fill('#b7613a87',x+2,y+5,5,18)
       }
    }
    g.restore();saveSign(word)
    continue
  }
  const home=word==='長安堂'||word==='坤寧閤'||word==='秋水芙蓉樓'||word==='玉壺樓'||word==='四時香樓'||word==='正化堂'||word==='正始閤'
  const whiteBoard=home||word==='乾淸宮'||word==='日華門'||word==='月華門'
  fill(whiteBoard?'#edd4a9':'#231f19');edge('#8e3928',13,6,6,244,244);edge('#bc9156',4,13,13,230,230)
  edge('#6c5d3a',2,18,18,220,220)
  if(home){
     fill('#32231c')
     if(word!=='秋水芙蓉樓')fill('#f7f1e4',5,4,246,248)
     grain(7,18)
  }
  const official=['光化門','興禮門','勤政門','勤政殿','思政殿','慶會樓','康寧殿','交泰殿','資善堂','丕顯閣','泰元殿','慈慶殿','璿源殿','文慶殿','會安殿'].includes(word)
  if(official){
    fill('#271e1b');edge('#87362b',15,7,7,242,242)
    for(let j=0;j<2;j++){
      const v=j?249:7
      edge('#d29b54',2,3,3,250,250)
      for(let i=0;i<30;i++){
        const x=i*8.64+1
        line(i%2?'#89b596':'#eab675',2,x,v+3,x+4,v-3,x+8,v+3)
      }
      for(let k=0;k<11;k++){
         const y=24+k*21
         line(k%2?'#88b399':'#e4bc73',2,v-3,y-9,v+3,y,v-3,y+9)
      }
    }
    edge('#d9ae72',2,14,14,228,228)
  }
  if(word==='璿源殿'){
    fill('#171613',15,17,226,222)
    for(const y of [8,248])for(let i=0;i<9;i++){
       const x=27+i*25
       disk('#6e9e85',x,y,6.17)
       line('#ebcc80',2,x-6,y-2,x+4,y-4,x+1,y+4,x-6,y-2)
    }
  }
  const chars=[...word].reverse()
  const ivory=word==='神武門'||word==='思政殿'
  g.fillStyle=word==='秋水芙蓉樓'?'#fff0d8':whiteBoard?'#362c21':ivory?'#f4ead5':'#f3c66b'
  g.textAlign='center';g.textBaseline='middle'
  g.font='72px Bukgwol'
  g.save();g.translate(0,128);g.scale(1,home?2.03:word==='璿源殿'?2.16:2.38)
  chars.forEach((v,i)=>{
    const x=23+(i+.5)*210/chars.length
    if(official){g.lineWidth=.42;g.strokeStyle=g.fillStyle;g.strokeText(v,x,1,205/chars.length)}
    g.fillText(v,x,1,205/chars.length)
  });g.restore()
  saveSign(word)
  }
  save(ctx);yield layer/layers
 }
 const atlas=new THREE.DataArrayTexture(pixels,N,N,layer)
 atlas.format=THREE.RGBAFormat
 atlas.wrapS=atlas.wrapT=THREE.RepeatWrapping
 atlas.magFilter=THREE.LinearFilter;atlas.minFilter=THREE.LinearMipmapLinearFilter
 atlas.generateMipmaps=true;atlas.needsUpdate=true;atlas.anisotropy=4
 return atlas
}
