import {buk} from './edition'
import {len,extent,type V2} from './plan'
import type {Estate} from './navigation'

// The continuous line test is shared with the visitor map. The A* search below
// is for verification and recording only. It never moves an actor.
const left=buk?354:20-extent.l,north=buk?910:20-extent.t
const W=buk?1731:Math.ceil((extent.w+40)/.415),H=buk?2532:Math.ceil((extent.d+40)/.415)
const dx=[1,-1,0,0,1,-1,-1,1],dz=[0,0,1,-1,1,-1,1,-1]
class Heap {
 keys:number[]=[]
 values:number[]=[]
 push(x:number,key:number){
   let i=this.keys.length
   while(i){
     const p=(i-1)>>1
     if(this.keys[p]<=key)break
     this.keys[i]=this.keys[p];this.values[i]=this.values[p]
     i=p
   }
   this.keys[i]=key;this.values[i]=x
 }
 pop(){
   const result=this.values[0],key=this.keys.pop()!,item=this.values.pop()!
   let i=0
   if(this.keys.length){
     while(i*2+1<this.keys.length){
       let j=i*2+1
       if(j+1<this.keys.length&&this.keys[j+1]<this.keys[j])j++
       if(this.keys[j]>=key)break
       this.keys[i]=this.keys[j];this.values[i]=this.values[j]
       i=j
     }
     this.keys[i]=key;this.values[i]=item
   }
   return result
 }
}
export function clear(estate:Estate,from:V2,to:V2,r=.346,level=Infinity){
 const stride=!buk&&estate.shortStride(...from,...to)?.018:.05
 const d=len(from,to),n=Math.max(1,Math.ceil(d/stride))
 let old=estate.walkY(...from,r,level),older=old
 if(!Number.isFinite(old))return false
 for(let i=1;i<=n;i++){
   const x=from[0]+(to[0]-from[0])*i/n,z=from[1]+(to[1]-from[1])*i/n
   const y=estate.walkY(x,z,r,level)
   // A diagonal can graze two step corners less than a single 86 mm
   // movement substep apart. Reject that line even if a 50 mm sampling
   // grid happens to land exactly on the sliver between them.
   if(!(Math.abs(y-old)<=.29&&Math.abs(y-older)<=.29))return false
   if(!buk&&estate.crossesLedge(x,z,(to[0]-from[0])/n,(to[1]-from[1])/n,Math.max(y,old)+.29,level))return false
   if(y!==old){
     for(let k=1;k<5;k++){
        const h=estate.walkY(x-(to[0]-from[0])*k/(5*n),z-(to[1]-from[1])*k/(5*n),r,level)
        if(!(Math.abs(h-y)<=.29&&Math.abs(h-old)<=.29&&Math.abs(h-older)<=.29))return false
     }
   }
   older=old;old=y
 }
 return true
}
export function path(estate:Estate,from:V2,to:V2,r=.347):V2[]{
 if(clear(estate,from,to,r))return [to]
 const step=.415,cell=(x:number,z:number)=>Math.round((x+left)/step)+Math.round((z+north)/step)*W
 const space=(k:number):V2=>[+(k%W*step-left).toFixed(4),+((k/W|0)*step-north).toFixed(4)]
 if(!Number.isFinite(estate.walkY(...from,r)))throw Error('출발 지점이 막혔습니다 '+from+' '+estate.blockedBy(...from,r))
 if(!Number.isFinite(estate.walkY(...to,r)))throw Error('도착 지점이 막혔습니다 '+to+' '+estate.blockedBy(...to,r))
 const start=cell(...from),end=cell(...to),queue=new Heap()
 const heuristic=(k:number)=>Math.hypot(k%W-end%W,(k/W|0)-(end/W|0))*1.161
 const seen=new Map<number,number>(),prev=new Map<number,number>(),values=new Map<number,number>()
 const open=new Set<number>()
 function store(k:number){
    if(!values.has(k))values.set(k,estate.walkY(...space(k),r))
    return values.get(k)!
 }
 queue.push(start,0)
 prev.set(start,-1)
 open.add(start);seen.set(start,0)
 let k=start,total=0
 while(queue.keys.length){
   const current=queue.pop()
   if(!open.has(current))continue
   open.delete(current)
   k=current
   if(heuristic(k)<3&&clear(estate,space(k),to,r))break
   if(total++>560000)throw Error('경로 탐색 한도 '+to)
   const h=store(k)
   for(let j=0;j<8;j++){
     const next=k+dx[j]+dz[j]*W
     const score=seen.get(k)!+(j>3?1.414213:1)
     if((seen.get(next)??Infinity)<=score||next<0||next>W*H)continue
     const q=store(next)
     if(!Number.isFinite(q))continue
     if((Math.abs(h-q)>.01||j>=4)&&!clear(estate,space(k),space(next),r))continue
     prev.set(next,k);seen.set(next,score)
     queue.push(next,score+heuristic(next));open.add(next)
   }
 }
 if(!clear(estate,space(k),to,r))throw Error('연결 경로 없음 '+from+' → '+to+' 최종 '+space(k)+' 탐색 '+total)
 const pts:V2[]=[to]
 for(;k!==-1;k=prev.get(k)!)pts.push(space(k))
 pts.push(from);pts.reverse()
 const keep:V2[]=[]
 for(let i=0;i<pts.length-1;){
   let j=pts.length-1
   while(j>i+1&&!clear(estate,pts[i],pts[j],r))j--
   if(j===i+1&&!clear(estate,pts[i],pts[j],r))throw Error('좁은 모서리 '+pts[i]+' → '+pts[j])
   keep.push(pts[j]);i=j
 }
 return keep
}
