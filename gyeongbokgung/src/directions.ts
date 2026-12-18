import {edition} from './edition'
const raster=(await edition.routes()).default
import type {Estate} from './navigation'
import {clear} from './routes'
import {len,type V2} from './plan'

// Loaded on the first request for a walking route. A reverse breadth-first
// search gives *every* reachable point a way back to the destination, so a
// wrong turn, a detour or a stop in a courtyard costs no second flood fill.
const {step,ox,oz,cols,rows,runs,lips}=JSON.parse(raster) as {
  step:number;ox:number;oz:number;cols:number;rows:number;runs:number[];lips:number[]
}
const cell=(x:number,z:number)=>Math.round((x-ox)/step)+cols*Math.round((z-oz)/step)
const coords=(i:number):V2=>[ox+(i%cols)*step,oz+Math.floor(i/cols)*step]
const shifts=[0,-1,1,-cols,cols,0]
export function lengthOf(path:V2[]){
  let total=0
  for(let i=1;i<path.length;i++)total+=len(path[i-1],path[i])
  return total
}
export class Directions {
  private grid=new Uint8Array(rows*cols)
  private end:V2=[0,0]
  private goal=-1
  constructor(private readonly estate:Estate){
    const grid=this.grid
    let i=0
    for(let j=0;j<runs.length;j+=2){
       i+=runs[j]
       const end=i+runs[j+1]
       grid.fill(15,i,end)
       i=end
    }
    // Lower bits encode legal directions. A blocked neighbour has no
    // directions. A cliff is different, with walkable land on both sides.
    for(const side of lips){
       const k=side>>1
       if(side&1){grid[k]&=7;grid[k+cols]&=11}
       else {grid[k]&=13;grid[k+1]&=14}
    }
  }
  private join(p:V2,linked:boolean){
     const k=cell(...p),space=this.grid
     let v=-1,best=Infinity
     for(let n=0;n<=5;n++){
       for(let a=-n;a<=n;a++)for(let b=-n;b<=n;b++){
          if(Math.max(Math.abs(a),Math.abs(b))!==n)continue
          const i=k+a*cols+b,f=space[i]
          if(!f||linked&&!(f>>4))continue
          const q=coords(i),d=len(q,p)
          if(d<best&&clear(this.estate,p,q,.258)){
             best=d
             v=i
          }
       }
       if(v!==-1)return v
     }
     return -1
  }
  setTarget(end:V2){
    this.end=end
    const space=this.grid,i=this.join(end,false)
    if(i===this.goal)return i!==-1
    if(this.goal!==-1)for(let j=0;j<space.length;j++)space[j]&=15
    this.goal=i
    if(i===-1)return false
    // Only the active frontier is retained. The upper bits of each cell
    // store the direction towards the previous wave (5 means arrival).
    const queue=new Int32Array(65536),mask=queue.length-1
    let start=0,tail=1
    queue[0]=i;space[i]|=80
    while(start<tail){
       const k=queue[start++&mask],f=space[k]
       if((f&1)&&space[k-1]&&space[k-1]<16){queue[tail++&mask]=k-1;space[k-1]|=32}
       if((f&2)&&space[k+1]&&space[k+1]<16){queue[tail++&mask]=k+1;space[k+1]|=16}
       if((f&4)&&space[k-cols]&&space[k-cols]<16){queue[tail++&mask]=k-cols;space[k-cols]|=64}
       if((f&8)&&space[k+cols]&&space[k+cols]<16){queue[tail++&mask]=k+cols;space[k+cols]|=48}
       if(tail-start>mask)throw Error('산책로 대기열 한도')
    }
    return true
  }
  // A cheap conservative screen before walking a candidate segment at
  // five-centimetre resolution. Follow each cell edge the line crosses.
  private visible(a:V2,b:V2){
    const grid=this.grid
    let k=cell(...a)
    const end=cell(...b)
    const dx=end%cols-k%cols,dz=Math.floor(end/cols)-Math.floor(k/cols)
    const u=dx<0?-1:1,v=dz<0?-cols:cols,n=Math.abs(dx),m=Math.abs(dz)
    const U=dx<0?1:2,V=dz<0?4:8
    let along=m,across=n
    while(k!==end){
       if(along<across){
          if(!(grid[k]&U))return false
          k+=u;along+=m*2
       }else{
          if(!(grid[k]&V))return false
          k+=v;across+=n*2
       }
       if(!grid[k])return false
    }
    return true
  }
  // The ground-level arcade underneath a raised portico shares its x,z
  // coordinates with the upper gallery in the map raster. Search only
  // as far as the next open bay, then rejoin the outdoor direction field.
  private fromArcade(start:V2,level:number):V2[]{
    const q=[start],prev=[-1],indices=[0],seen=new Set([0])
    const stride=.246
    const allowed=(a:V2,b:V2)=>clear(this.estate,a,b,.258,level)
    for(let i=0;i<q.length&&i<4096;i++){
       const a=q[i]
       if(!this.estate.lowerWalk(...a,level)){
          const path=this.route(a)
          if(path.length){
             const tail:V2[]=[]
             while(i>0){
                let k=prev[i]
                while(prev[k]>=0&&allowed(q[prev[k]],q[i]))k=prev[k]
                tail.push(q[k])
                i=k
             }
             return tail.reverse().concat(path)
          }
       }
       for(const d of [-1,1,-1024,1024]){
          const j=indices[i]+d
          if(seen.has(j))continue
          const p:V2=[a[0]+(Math.abs(d)===1?d:0)*stride,a[1]+(Math.abs(d)===1?0:d/1024)*stride]
          if(!allowed(a,p))continue
          seen.add(j);q.push(p);prev.push(i);indices.push(j)
       }
    }
    return []
  }
  route(start:V2,level=Infinity):V2[]{
    if(this.goal===-1)return []
    if(level!==Infinity&&this.estate.lowerWalk(...start,level))return this.fromArcade(start,level)
    if(len(start,this.end)<56&&clear(this.estate,start,this.end,.258))return [start,this.end]
    let i=this.join(start,true)
    if(i===-1)return []
    const path:V2[]=[start]
    while(i!==this.goal){
      path.push(coords(i))
      i+=shifts[this.grid[i]>>4]
    }
    path.push(coords(i),this.end)
    // Replace the square turns of the survey lattice with straight walks,
    // retaining a joint whenever a real step, wall or water edge demands it.
    const line:V2[]=[start],last=path.length-1
    for(let j=0;j<last;){
       let a=j,b=j+1
       const open=(k:number)=>this.visible(path[j],path[k])
       while(b<=last&&open(b)){
          a=b
          if(b===last||a-j>=256)break
          b=Math.min(last,j+2*(b-j))
       }
       while(b-a>1){
          const m=(a+b)>>1
          if(open(m))a=m
          else b=m
       }
       if(a===j)a++
       if(!clear(this.estate,path[j],path[a],.258)){
          let near=j,far=a
          while(far-near>1){
             const mid=(near+far)>>1
             if(clear(this.estate,path[j],path[mid],.272))near=mid
             else far=mid
          }
          if(near===j&&!clear(this.estate,path[j],path[j+1],.258))return []
          a=Math.max(j+1,near)
       }
       line.push(path[a])
       j=a
    }
    return line
  }
}
