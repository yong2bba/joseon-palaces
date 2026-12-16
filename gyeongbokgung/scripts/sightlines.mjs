// Raycast independently against the detailed building meshes. This tests
// the actual gap between the shoulder pivot and the moving camera, not
// whether a second call to the navigation function gives the same answer.
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {createServer} from 'vite'
import {DoubleSide,MeshBasicMaterial,PerspectiveCamera,Vector3,Box3,Mesh,Raycaster} from 'three'

const server=await createServer({appType:'custom',server:{middlewareMode:true,watch:null,hmr:false,preTransformRequests:false}})
const use=id=>server.ssrLoadModule('/src/'+id+'.ts')
const mat=new MeshBasicMaterial({side:DoubleSide})
const {PI,min,max,floor}=Math
const fixed=x=>+x.toFixed(4)
const trials=[],grid=new Map(),pitch=10
const visitCells=(bounds,fn)=>{
 const {min:a,max:b}=bounds
 for(let x=floor(a.x/pitch);x<=floor(b.x/pitch);x++)
   for(let z=floor(a.z/pitch);z<=floor(b.z/pitch);z++)fn(x+z*8192)
}
try{
 const {Walk}=await use('walk'),{Estate}=await use('navigation')
 const {destinations}=await use('destinations')
 const {buildings,rad,at,span,random,hash}=await use('plan')
 const {makeSite}=await use('render/site')
 const {lintelDip,arches,shutGate,platforms,guardians,rails,wells,rankStones}=await use('sections')
 const {Brush,disposeGroup}=await use('render/brush')
 const {build}=await use('render/architecture')
 const {Tex}=await use('render/paint')
 const walk=new Walk(new Estate()),camera=new PerspectiveCamera(54,1.6,.081,3740)
 let gates=0,openings=0
 const cases={}
 function test(part,id,pose,fov=54){
   camera.fov=fov
   walk.visit(pose);walk.camera(camera,true)
   sample(part,id,pose,new Vector3(...walk.pivot()),camera.position.clone(),fov)
 }
 function sample(part,id,pose,from,to,fov){
   const delta=to.clone().sub(from),length=delta.length()
   const caster=new Raycaster(from,delta.normalize(),.0001,length)
   const bounds=new Box3().setFromPoints([from,to])
   const trial={id,part,pose:{x:pose.x,z:pose.z,yaw:pose.yaw,tilt:pose.tilt,zoom:pose.zoom},fov,caster,bounds,length,to}
   trials.push(trial)
   visitCells(bounds,key=>{
     if(!grid.has(key))grid.set(key,[])
     grid.get(key).push(trial)
   })
   cases[part]=(cases[part]??0)+1
 }
 for(const q of destinations){
   for(const fov of [54,70])test('visit',q.id,q,fov)
   for(let k=0;k<8;k++)for(const tilt of [-.24,0,.39,.808]){
     test('orbit',q.id,{x:q.x,z:q.z,yaw:q.yaw+k*PI*.25,tilt,zoom:6.27},k%2?70:54)
   }
 }
 for(const b of buildings){
   if(b.structure!=='gate'||shutGate(b))continue
   gates++
   const xs=span(b.grid[0])
   const gaps=['arch','moon','postern'].includes(b.form)?arches(b).map(([x])=>x):xs.slice(1).map((u,i)=>(u+xs[i])/2)
   const d=b.depth*.5+max(.58,b.platform*2.5+.5)
   for(const u of gaps){
     openings++
     // Test the centre of each open bay at the crown, brim, sleeves
     // and shins. The crown and the brim include 5 cm for gait motion.
     const n=Math.ceil(2*d/(b.form==='wicket'?.08:.902))
     for(const [width,h] of [[0,1.872],[.247,1.715],[.299,.936],[.216,.405]]){
       for(const delta of width?[-width,width]:[0]){
          const point=v=>{
             const [x,z]=at(b,u+delta,v)
             const y=walk.estate.walkY(...at(b,u,v))
             assert.ok(Number.isFinite(y))
             return new Vector3(x,y+h-(h>1.6?lintelDip(x,z):0),z)
          }
          let last=point(-d)
          for(let j=1;j<=n;j++){
             const next=point(d*(2*j/n-1))
             sample('clearance',b.id,{x:last.x,z:last.z},last,next)
             last=next
          }
       }
     }
     for(const v of [-d,-d*.5,0,d*.5,d]){
       const [x,z]=at(b,u,v)
       for(let k=0;k<4;k++)for(const tilt of [0,.427]){
         test('gate',b.id,{x,z,yaw:-b.orientation*rad+k*PI*.5,tilt},k%2?70:54)
       }
     }
   }
 }
 // Independent approach points along both long and short elevations.
 // The generator seed is the permanent building identifier.
 for(const b of buildings){
   const rand=random(hash(b.id))
   for(let j=0;j<4;j++){
      const dir=j>1?-1:1,side=j%2
      const w=side?b.depth:b.width,d=side?b.width:b.depth
      const samples=max(3,Math.ceil(w/4))
      for(let i=0;i<samples;i++){
         const lateral=((i+rand())/samples-.5)*(w+2.57)
         const offset=dir*(d*.5+.421+4.19*rand()**2)
         const [x,z]=side?at(b,offset,lateral):at(b,lateral,offset)
         if(!Number.isFinite(walk.estate.walkY(x,z,.319)))continue
         const normal=PI*(1-j*.5)-b.orientation*rad
         for(const tilt of [-.422+.249*rand(),.186+.893*rand()]){
            const yaw=normal+(rand()-.5)*2.241
            test('perimeter',b.id,{x,z,yaw,tilt,zoom:2.12+6.28*rand()},rand()<.5?70:54)
         }
      }
   }
 }
 // Low viewing angles around raised stonework and the two lakes.
 const ring=(title,u,v,r,n)=>{
   for(let k=0;k<n;k++){
      const a=k*PI*2/n,x=u+Math.sin(a)*r,z=v-Math.cos(a)*r
      if(!Number.isFinite(walk.estate.walkY(x,z,.319)))continue
      for(const tilt of [-.402,-.253,0,.562]){
        test('court',title,{x,z,yaw:a,tilt,zoom:min(8.4,r+2.78)})
      }
   }
 }
 for(const [x,z] of guardians)ring('해태상',x,z,3.3,16)
 for(const q of platforms)for(const r of q.ramps){
    ring(q.name,r.x,r.z,r.length+.921,14)
 }
 for(const q of rails)ring('난간',q.x,q.z,2.38,10)
 for(const q of wells)ring(q.name,q.x,q.z,2.21,8)
 for(const q of rankStones)ring('품계석',q.x,q.z,1.316,8)
 console.log({openings,gates,cases})
 const norm=new Mesh(undefined,mat),nearby=new Set(),point=new Vector3(),hits=[]
 const bounds=new Box3(),chunk=new Box3()
 let rays=0,triangles=0
 function inspect(b,set){
   for(const mesh of set.children){
     const geom=mesh.geometry
     if(!geom.boundingBox)geom.computeBoundingBox()
     if(!mesh.boundingBox&&mesh.isInstancedMesh)mesh.computeBoundingBox()
     chunk.copy(mesh.isInstancedMesh?mesh.boundingBox:geom.boundingBox).applyMatrix4(mesh.matrixWorld)
     nearby.clear()
     visitCells(chunk,k=>{
        for(const t of grid.get(k)??[])if(t.bounds.intersectsBox(chunk))nearby.add(t)
     })
     const count=mesh.isInstancedMesh?mesh.count:1
     triangles+=count*geom.index.count/3
     if(!nearby.size)continue
     norm.geometry=geom
     for(let i=0;i<count;i++){
       if(mesh.isInstancedMesh)mesh.getMatrixAt(i,norm.matrixWorld)
       else norm.matrixWorld.identity()
       norm.matrixWorld.premultiply(mesh.matrixWorld)
       bounds.copy(geom.boundingBox).applyMatrix4(norm.matrixWorld)
       for(const t of nearby){
         if(!t.bounds.intersectsBox(bounds))continue
         const ray=t.caster.ray
         if(!bounds.containsPoint(ray.origin)&&(!ray.intersectBox(bounds,point)||point.distanceTo(ray.origin)>t.caster.far))continue
         rays++
         hits.length=0
         norm.raycast(t.caster,hits)
         for(const q of hits){
           if(q.distance>=t.caster.far)continue
           t.caster.far=q.distance
           const ink=mesh.isInstancedMesh?geom.attributes.iInk:geom.attributes.ink
           const tex=ink.array[(mesh.isInstancedMesh?i:q.face.a)*4+3]
           t.failure={obstacle:b.id,shape:mesh.name.slice(b.id.length+1),type:b.structure,tex:Tex[tex]??tex,
             point:q.point.toArray().map(fixed),penetration:fixed(t.length-q.distance)}
         }
       }
     }
   }
 }
 for(const b of buildings){
   const g=new Brush()
   build(g,b,2)
   const set=g.finish(mat,b.id)
   inspect(b,set)
   disposeGroup(set)
 }
 const buildingTriangles=triangles
 const site=makeSite({material:mat,woodland:[]})
 site.updateMatrixWorld()
 const skip=new Set(site.zones.map(z=>z.far))
 const courts=site.children.filter(g=>!skip.has(g)&&!['박석·어도·흙마당','성 바깥','향원지 연꽃과 호안'].includes(g.name))
 for(const g of courts)inspect({id:g.name,structure:'court'},g)
 const failures=trials.filter(t=>t.failure).map(t=>({
    part:t.part,id:t.id,pose:t.pose,fov:t.fov,eye:t.to.toArray().map(fixed),...t.failure
 }))
 const data={destinations:destinations.length,gates,openings,cases,cameras:trials.length-cases.clearance,tests:trials.length,buildings:buildings.length,courts:courts.length,buildingTriangles,triangles,rays,failures}
 mkdirSync('artifacts',{recursive:true})
 writeFileSync('artifacts/sightlines.json',JSON.stringify(data,null,2)+'\n')
 console.log({...data,failures:failures.length})
 assert.equal(openings,454)
 assert.equal(failures.length,0,'인물과 카메라 사이 건축물 간섭')
}finally{mat.dispose();await server.close()}
