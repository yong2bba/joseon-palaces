import {land} from './land'
import {buk} from './edition'
import {bounds,findGround,hash,rad,random} from './plan'

// All jar, map, collision, AO and step positions come from the same
// surveyed yards. The locations of individual vessels are illustrative.
export const stores=findGround('jarTerrace').map(q=>{
 const {x,z,w,d}=bounds(q.points)
 const a=q.facing!*rad,c=Math.cos(a),s=Math.sin(a)
 const across=s?w:d,along=s?d:w
 const width=along,run=across/q.tiers!,rise=q.height!
 const rand=random(hash(q.name!)),lanes=q.lanes!,count=q.count!
 const rows=Array.from({length:q.tiers!},(_,i)=>{
    const y=(i+1)*rise,v=across*.5-run*(i+.5),cx=x+s*v,cz=z+c*v
    // Leave a shared aisle through the estimated rows. Some of the
    // garden terraces are less than four metres wide.
    const aisle=buk?0:Math.min(1.41,along*.303)
    const cell=(along-aisle)/count
    const units=[]
    for(let j=0;j<lanes;j++)for(let k=0;k<count;k++){
       const u=buk?along*((k+.5)/count-.5)+(rand()-.5)*.083:
          -along/2+cell*(k+.5)+(k>=Math.ceil(count/2)?aisle:0)+(rand()-.5)*.056
       const v=run*((j+.5)/lanes-.5)+(rand()-.5)*.072
       const size=.735+.374*rand()+.031*i+(j===0?.058:-.08)
       const h=buk?size:Math.min(size,cell*1.003,run/lanes*.995)
       const w=h*(.706+rand()*.186)
       const color=[0x603c2a,0x61372a,0x694134,0x5e4539,0x8a5641,0x54413e,0x49342c,0x875439][Math.floor(rand()*8)]
       units.push({x:cx+c*u+s*v,z:cz-s*u+c*v,y,w,h,color,turn:rand()*6.28})
    }
    return {x:cx,z:cz,y,width,run,a,units}
 })
 const place=buk?{name:'장고',hanja:'醬庫',area:'장고',id:q.facing===90?'서장고':'동장고'}:
   {name:q.name!,hanja:q.name!.startsWith('장옹대')?'醬甕臺':'醬庫',area:'장독대',id:q.name!}
 return {x,z,w,d,base:land(x,z),rows,name:q.name!,place}
})
export type JarStore=typeof stores[number]
