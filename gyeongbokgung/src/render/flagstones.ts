import * as THREE from 'three'
import {mix,random,type V2} from '../plan'

// The flagstones in Geunjeongjeon 252, 270 and 284 have shared,
// slightly wandering joints. Two channels keep the stone colour and
// the recessed joint separate so each area can weather differently.
const size=1024
const pages=2
export function stones(){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=size
  const ctx=canvas.getContext('2d',{willReadFrequently:true,alpha:false})!
  const data=new Uint8Array(size*size*2*pages)
  for(let layer=0;layer<pages;layer++){
    paint(ctx,!!layer)
    const pixels=ctx.getImageData(0,0,size,size).data
    for(let j=0,i=2*layer*size*size;j<pixels.length;j+=4){
       data[i++]=pixels[j];data[i++]=pixels[j+1]
    }
  }
  const map=new THREE.DataArrayTexture(data,size,size,pages)
  map.format=THREE.RGFormat
  map.wrapS=map.wrapT=THREE.RepeatWrapping
  map.minFilter=THREE.LinearMipmapLinearFilter
  map.magFilter=THREE.LinearFilter
  map.generateMipmaps=true;map.needsUpdate=true
  map.anisotropy=4
  return map
}
function paint(g:CanvasRenderingContext2D,ordered:boolean){
  const r=random(ordered?1270:1252)
  const n=ordered?8:9,p=size/n
  const jagged=ordered?.479:.753
  const offsets=Array.from({length:n},()=>r()-.5)
  const lines=Array.from({length:n},()=>r()-.5)
  const nodes=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j):V2=>{
      const offset=.173*offsets[i]+.323*(r()-.5)
      return [(i+(r()-.5)*.286+lines[i]*.19)*p,(j+offset)*p]
  }))
  function corner(i:number,j:number,row:number):V2{
     const [x,y]=nodes[i%n][j%n]
     if(!ordered)return [x+(i===n?size:0),y+(j===n?size:0)]
     // Horizontal joints are shared. Upright ones end in the middle
     // of the next course, as in the pavement beside the raised walk.
     const k=i+offsets[row]*.703+(nodes[i%n][row][0]/p-(i%n))*.894
     const sag=.041*Math.sin(4*Math.PI*k/n+1.68*(j%n))
     return [(k+.024*Math.cos((i*j)%n))*p,(j+.436*lines[j%n]+sag)*p]
  }
  // Use the same broken edge in reverse order for the neighbouring
  // block. This prevents overdraw and gaps from accumulating at T joints.
  const edges=new Map<number,V2[]>()
  let row=0
  function edge(i:number,j:number,axis:number,flip=false){
     const key=((i%n)*n+(j%n))*2+axis
     const a=corner(i,j,row),b=corner(i+axis,j+1-axis,row)
     if(!edges.has(key)){
        const cuts:V2[]=[]
        let tilt=0
        for(let k=1;k<16;k++){
           const t=k/16
           tilt=tilt*.738+(r()-.51)*2.57
           const offset=(tilt+2*(r()-.5))*jagged*Math.sin(Math.PI*t)
           cuts.push([t,offset])
        }
        edges.set(key,cuts)
     }
     const q=edges.get(key)!.map(([t,d]):V2=>[
       mix(a[0],b[0],t)+(1-axis)*d,mix(a[1],b[1],t)+axis*d])
     return flip?q.reverse():q
  }
  g.fillStyle='rgb(134,0,0)';g.fillRect(0,0,size,size)
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
      row=j
      const centre=corner(i,j,j)
      const sides=[edge(i,j,1),edge(i+1,j,0),edge(i,j+1,1,true),edge(i,j,0,true)]
      const path=new Path2D(),light=new Path2D(),dark=new Path2D()
      const chips=new Path2D()
      for(const [s,points] of sides.entries()){
         const a=(r()>.83?1:0),b=(r()>.88?2:0)
         const lip=s===0||s===3?light:dark
         const mark=Math.floor(4+r()*7)
         for(let k=a;k<points.length-b;k++){
            let [x,y]=points[k]
            if(k===mark&&r()<.56){
               const chip=1.662+r()*4.17
               if(s===0||s===2)y+=s===0?chip:-chip
               else x+=s===3?chip:-chip
               if(r()>.45){
                  const angle=s*1.571+1.576+r()-.5
                  chips.moveTo(x,y)
                  for(let f=0;f<7;f++){
                     x+=Math.cos(angle)*2.09+(r()-.5)*3
                     y+=Math.sin(angle)*2.51+(r()-.5)*2.72
                     chips.lineTo(x,y)
                  }
                  ;[x,y]=points[k]
               }
            }
            if(k===a&&s===0)path.moveTo(x,y)
            else path.lineTo(x,y)
            if(k===a)lip.moveTo(x,y)
            else lip.lineTo(x,y)
         }
      }
      path.closePath()
      const shade=225+Math.floor((r()-.5)*29+(r()-.5)*10)
      const seam=ordered?1.34+r()*1.575:1.89+r()*2.39
      for(const dx of i===0?[0,size]:i===n-1?[0,-size]:[0]){
         for(const dy of j===0?[0,size]:j===n-1?[0,-size]:[0]){
            g.save();g.translate(dx,dy)
            const tint=g.createLinearGradient(centre[0],centre[1],centre[0]+p,centre[1]+p)
            tint.addColorStop(0,'rgb('+(shade-8)+',252,0)')
            tint.addColorStop(1,'rgb('+(shade+6)+',252,0)')
            g.fillStyle=tint;g.fill(path)
            g.clip(path)
            const line=(q:Path2D,c:string,s:number)=>{
              g.strokeStyle=c;g.lineWidth=s;g.stroke(q)
            }
            line(path,'rgba(157,219,0,.217)',seam+8.63)
            line(light,'rgba(255,254,0,.78)',seam+5.17)
            line(dark,'rgba(114,201,0,.352)',seam+3.78)
            line(path,'rgb(128,12,0)',seam)
            line(chips,'rgba(113,103,0,.76)',1.042)
            g.restore()
         }
      }
  }
}
