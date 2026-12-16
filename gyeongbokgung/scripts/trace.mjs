// 원 도면을 펼치고 판독용 격자 또는 건물 대조도를 출력한다. 이미지는 런타임에 쓰지 않는다.
import {sheet,source,mapCoords,m} from './coordinates.mjs'
import sharp from 'sharp'
import {existsSync,readFileSync,writeFileSync,mkdirSync} from 'node:fs'
mkdirSync('.work',{recursive:true})
const {data,info:{width:W,height:H}}=await sharp('reference/02-bukgwol-dohyeong-cad-kogl1.jpg').greyscale().raw().toBuffer({resolveWithObject:true})
let cells=[]
function findBays(){
  const seen=Uint8Array.from(data,v=>+(v<=184))
  const stack=new Int32Array(W*H)
  for(let i=W;i<seen.length-W;i++) {
    if(seen[i])continue
    let k=1,n=0,l=W,r=0,t=H,b=0,sx=0,sy=0
    seen[i]=1;stack[0]=i
    while(k) {
      const j=stack[--k],x=j%W,y=j/W|0
      n++;sx+=x;sy+=y;l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)
      for(const e of [j-1,j+1,j-W,j+W])if(seen[e]===0){seen[e]=1;stack[k++]=e}
    }
    let w=r+1-l,h=b+1-t
    if(n>=28&&n<1800&&w>=4&&h>=4&&w<58&&h<58&&n/(w*h)>.63&&Math.max(w,h)/Math.min(w,h)<4.5) {
      let [x,y]=sheet(sx/n,sy/n)
      if(x<90&&y>775||x>1300)continue
      cells.push([+x.toFixed(2),+y.toFixed(2),n,w,h])
    }
  }
  writeFileSync('.work/cells.json',JSON.stringify(cells))
  console.log(cells.length,'칸 후보')
}
if(!existsSync('.work/cells.json')||process.argv.includes('extract'))findBays()
else cells=JSON.parse(readFileSync('.work/cells.json'))
let buildings=[]
if(process.argv.includes('compare'))buildings=JSON.parse(readFileSync('data/buildings.json'))
const covered=(v)=>{
  const [x,y]=mapCoords(...v.center)
  const a=v.orientation*Math.PI/180,c=Math.cos(a),s=Math.sin(a)
  return ([u,z])=>Math.abs((u-x)*c-(z-y)*s)<=v.width/(2*m)+0.3&&Math.abs((z-y)*c+(u-x)*s)<=v.depth/(2*m)+0.3
}
let unmatched=cells
for (const v of buildings){
  const test=covered(v);unmatched=unmatched.filter(p=>!test(p))
}
if(buildings.length){console.log(unmatched.length,'미대응 후보');writeFileSync('.work/unmatched.json',JSON.stringify(unmatched))}
const [x0=0,y0=0,x1=1400,y1=2015,zoom=1]=process.argv.slice(2).map(v=>+v||undefined)
const width=Math.round((x1-x0)*zoom),height=Math.round((y1-y0)*zoom)
let buf=Buffer.alloc(width*height)
for(let j=0;j<height;j++)for(let i=0;i<width;i++) {
 const [a,b]=source(x0+i/zoom,y0+j/zoom)
 const k=(b|0)*W+(a|0),f=a%1,g=b%1
 buf[j*width+i]=(a<0||a>W-2||b<0||b>H-2)?255:(1-g)*((1-f)*data[k]+f*data[k+1])+g*((1-f)*data[k+W]+f*data[k+1+W])
}
let svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'">'
let labels=''
if(!process.argv.includes('clean')){
 for(let j=0;j<2;j++) for(let i=j?y0:x0;i<(j?y1:x1);i+=10) {
  let p=(i-(j?y0:x0))*zoom,color=i%100?'#298bc0':'#cf435b'
  svg+='<path d="'+(j?'M0 '+p+' H'+width:'M'+p+' 0 V'+height)+'" stroke="'+color+'" stroke-opacity="'+(i%20?.22:.5)+'" />'
  if(!(i%20)) for(let v=0;v<2;v++)labels+='<text fill="'+color+'" x="'+(j?(v?width-36:3):p+1)+'" y="'+(j?p+12:(v?height-4:13))+'" style="font:13px sans-serif">'+i+'</text>'
 }
}
for(const v of buildings) {
 const p=v.footprint.map(([x,z])=>mapCoords(x,z)).map(([x,y])=>[(x-x0)*zoom,(y-y0)*zoom].join(',')).join(' ')
 const color={gate:'#215ed1',wall:'#883591',corridor:'#188e79'}[v.structure]??'#d4760a'
 svg+='<polygon points="'+p+'" fill="'+color+'" fill-opacity=".28" stroke="'+color+'" stroke-width="1" />'
}
if(process.argv.includes('dots')||buildings.length)
 for(const [x,y] of unmatched)if(x>=x0&&x<x1&&y>=y0&&y<y1)svg+='<circle cx="'+((x-x0)*zoom)+'" cy="'+((y-y0)*zoom)+'" r="'+Math.min(3,zoom*1.45)+'" fill="red" />'
svg+=labels+'</svg>'
await sharp(buf,{raw:{width,height,channels:1}}).toColourspace('srgb').composite([{input:Buffer.from(svg)}]).png().toFile('.work/grid.png')
