// Test the actual animated meshes. Project the inner lining's cross section
// at each trouser vertex and the outer robe at each palm and finger.
// Both are independent point-in-polygon tests in the moving panel's frame.
import {createServer} from 'vite'
import {select,artifacts,buk} from './palace.mjs'
import assert from "node:assert/strict"
import fs from "node:fs"
import * as T from 'three'
const s=await createServer({appType:'custom',server:{middlewareMode:true,hmr:false,watch:null,ws:false,preTransformRequests:false}})
try{
 await select(s)
 const {Yangban}=await s.ssrLoadModule('/src/actor/yangban.ts')
 const man=new Yangban(new T.ShaderMaterial())
 const coat=man.coat.mesh
 const p=coat.geometry.getAttribute('position')
 const legs=[...man.left.meshes.slice(0,2),...man.right.meshes.slice(0,2)]
 const point=new T.Vector3()
 const matrix=new T.Matrix4()
 const inverse=new T.Matrix4()
 const nx=98,ny=24
 let total=0,fingers=0
 const a=Array.from({length:nx},()=>0),b=[...a]
 function section(y,start=0){
   // Ring direction in dress.ts is back to front in t and cyclic in a.
   for(let i=0;i<nx;i++){
      let j=0
      while(j<ny-1&&p.getY(start+(j+1)*(nx+1)+i)<y)j++
      const l=start+j*(nx+1)+i,r=l+nx+1,f=(y-p.getY(l))/(p.getY(r)-p.getY(l))
      a[i]=p.getX(l)+(p.getX(r)-p.getX(l))*f
      b[i]=p.getZ(l)+(p.getZ(r)-p.getZ(l))*f
   }
 }
 function measure(x,z){
    let odd=false,d2=Infinity
    for(let j=0,k=nx-1;j<nx;k=j++){
      const u=a[j],v=b[j],dx=a[k]-u,dz=b[k]-v
      if((v>z)!==(b[k]>z)&&x<u+dx*(z-v)/dz)odd=!odd
      const t=Math.min(1,Math.max(0,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz)))
      const q=(x-u-t*dx)**2+(z-v-t*dz)**2
      if(q<d2)d2=q
    }
    return (odd?-1:1)*Math.sqrt(d2)
 }
 const {Walk}=await s.ssrLoadModule('/src/walk.ts')
 const {Estate}=await s.ssrLoadModule('/src/navigation.ts')
 const estate=new Estate(),w=new Walk(estate)
 const feet=[man.left.meshes[2],man.right.meshes[2]]
 function lining(){
    inverse.copy(coat.matrixWorld).invert()
    let worst=-1
    for(const leg of legs){
       matrix.multiplyMatrices(inverse,leg.matrixWorld)
       const h=leg.geometry.getAttribute('position')
       for(let i=0;i<h.count;i++){
          point.fromBufferAttribute(h,i).applyMatrix4(matrix)
          const {x,y,z}=point
          if(y<.297||y>.946)continue
          section(y)
          worst=Math.max(worst,measure(x,z))
          total++
       }
    }
    return worst
 }
 function handGap(){
    inverse.copy(coat.matrixWorld).invert()
    let worst=1
    for(const {mesh,handStart} of man.arms){
       matrix.multiplyMatrices(inverse,mesh.matrixWorld)
       const h=mesh.geometry.getAttribute('position')
       for(let i=handStart;i<h.count;i++){
          point.fromBufferAttribute(h,i).applyMatrix4(matrix)
          const {x,y,z}=point
          if(y>1.1)continue
          section(y,man.coat.shell.outside)
          const gap=measure(x,z)
          if(gap<worst)worst=gap
          fingers++
       }
    }
    return worst
 }
 // Sample every vertex of both shoes. The smallest signed distance to the
 // walking surface is negative for buried toes and positive for a gap.
 function footGap(terrain){
    let clearance=1
    for(const foot of feet){
       const pos=foot.geometry.getAttribute('position')
       for(let i=0;i<pos.count;i++){
          point.fromBufferAttribute(pos,i).applyMatrix4(foot.matrixWorld)
          const {x,y,z}=point
          clearance=Math.min(clearance,y-terrain(x,z))
       }
    }
    return clearance
 }
 const mm=d=>Math.round(d*10000)/10||0
 const cases=[]
 const {known}=await s.ssrLoadModule('/src/plan.ts')
 const {lintelDip}=await s.ssrLoadModule('/src/sections.ts')
 const door=buk?known('원지문'):null
 // Measure the hat itself at the front, back and mid-plane of the
 // timber, including the forward excursion due to the shallow bow.
 function lintelGap(soffit){
    let gap=Infinity
    man.hat.traverse(o=>{
       if(!o.isMesh)return
       const pos=o.geometry.getAttribute('position')
       for(let i=0;i<pos.count;i++){
          point.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld)
          const x=w.x+point.z*Math.sin(w.heading)-point.x*Math.cos(w.heading)
          if(soffit){
             const z=w.z-point.z*Math.cos(w.heading)-point.x*Math.sin(w.heading)
             gap=Math.min(gap,soffit(x,z)-w.y-point.y)
          }else if(Math.abs(x-door.center[0])<.17)gap=Math.min(gap,door.platform+door.columnHeight-w.y-point.y)
       }
    })
    return gap
 }
 function check(name,x,z,end,axis='z'){
    const soffit=typeof axis==='function'?axis:null
    const gate=axis==='x'||!!soffit
    const [tx,tz]=Array.isArray(end)?end:axis==='x'?[end,z]:[x,end]
    const dx=tx-x,dz=tz-z
    w.visit({x,z,yaw:Math.atan2(dx,-dz)})
    let crownGap=Infinity
    let frames=0,penetration=-1,hi=-1,lo=1,gapHand=1
    const keys={forward:1,right:0,turn:0,fast:false}
    const start=total,from=fingers
    for(let i=0;i<1800;i++){
       if((w.x-tx)*dx+(w.z-tz)*dz>=0)keys.forward=0
       w.update(1/30,keys)
       const ground=w.footing()
       man.pose(w.time,w.gait,w.motion,ground,w.strideScale,lintelDip(w.x,w.z))
       man.group.updateMatrixWorld(true)
       if(gate)crownGap=Math.min(crownGap,lintelGap(soffit))
       penetration=Math.max(penetration,lining())
       gapHand=Math.min(gapHand,handGap())
       const gap=footGap(ground)
       lo=Math.min(lo,gap)
       hi=Math.max(hi,gap)
       frames++
       if(!keys.forward&&!w.motion)break
    }
    assert.ok(Math.hypot(w.x-tx,w.z-tz)<.065,name+' 통행 중단 '+[w.x,w.z]+' → '+[tx,tz])
    if(gate)assert.ok(Number.isFinite(crownGap)&&crownGap>.01,name+' 갓과 문틀 여유 '+crownGap)
    cases.push({name,frames,samples:total-start,coatMm:mm(penetration),hands:fingers-from,handMm:mm(gapHand),footMinMm:mm(lo),footMaxMm:mm(hi),...(gate?{hatGapMm:mm(crownGap)}:{})})
 }
 // Check both shoes separately at rest. The supporting-foot test during
 // the walk permits one shoe to be airborne, which could mask uneven idle.
 man.pose(0,0,0)
 man.group.updateMatrixWorld(true)
 const height=new T.Box3().setFromObject(man.group,true).max.y
 assert.ok(height>1.8&&height<1.85,'갓을 쓴 키')
 for(const leg of [man.left,man.right]){
   const floor=new T.Box3().setFromObject(leg.meshes[2],true).min.y
   const {hip,hz,forward,ankle,rise,kz}=leg.pose(leg.step(0,0),0,0)
   const flexion=Math.atan2(kz-hz,hip-rise)-Math.atan2(forward-kz,rise-ankle)
   assert.ok(Math.abs(floor)<.001,'선 자세에서 양발 접지')
   assert.ok(flexion>0&&flexion<Math.PI/12,'정지 시 무릎 굽힘 15° 이내')
 }
 function stop(label,visit,soffit){
    w.visit(visit)
    for(let i=0;i<18;i++){
       man.pose(i*.21,0,0,w.footing(),1,lintelDip(w.x,w.z))
       man.group.updateMatrixWorld(true)
       const gap=lintelGap(soffit)
       assert.ok(gap>.01,label+' 정지 자세 '+mm(gap)+' mm')
    }
 }
 if(!buk){
    const {actorRoutes}=await import('./estates/actor-routes.mjs')
    await actorRoutes(s,{check,stop,estate})
 }else{
 check('마당',0,-220,-226)
 check('영제교',0,-143,-157)
 check('월대 오름',2.59,-251,-267)
 check('월대 내림',2.59,-267,-251)
 check('답도 오름',.333,-251,-267)
 check('답도 내림',.333,-267,-251)
 check('취향교',-1,-756,-722)
 const [cx,cz]=door.center
 check('원지문 동행',cx-1.53,cz,cx+1.53,'x')
 check('원지문 서행',cx+1.53,cz,cx-1.53,'x')
 // A long stop at the threshold is taller than the walking pose.
 for(const delta of [-.46,-.2,0,.2,.46])for(const yaw of [0,Math.PI/2,Math.PI,3*Math.PI/2]){
    stop('원지문',{x:cx+delta,z:cz,yaw})
 }
 }
 console.table(cases)
 for(const c of cases){
    assert.ok(c.samples>10000&&c.coatMm<=0,c.name+' 도포 관통')
    assert.ok(c.hands>10000&&c.handMm>0,c.name+' 손과 도포 겹침')
    assert.ok(c.footMinMm> -10&&c.footMaxMm<10,c.name+' 발 지지 오차 1cm 이상')
 }
 fs.mkdirSync(artifacts,{recursive:true})
 fs.writeFileSync(artifacts+'actor.json',JSON.stringify(cases,null,2)+'\n')
}finally{await s.close()}
