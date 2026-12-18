import assert from 'node:assert/strict'
import * as T from 'three'
import {palace} from '../palace.mjs'

// Sample the underside of the actual stone lintel, arched opening or
// crossbeam in gate coordinates. Do not substitute the height of the post:
// the timbers, hardware and nameboard may extend below the post head.
function overhead({local,buildingBase,Brush,build},b){
 const brush=new Brush(true),material=new T.MeshBasicMaterial()
 build(brush,b,2)
 const group=brush.finish(material,b.id)
 const cells=new Float32Array(121*501).fill(Infinity)
 const low=buildingBase(b)+1.234
 const matrix=new T.Matrix4(),point=new T.Vector3()
 for(const mesh of group.children){
   const p=mesh.geometry.getAttribute('position'),ix=mesh.geometry.index.array
   for(let n=0;n<(mesh.isInstancedMesh?mesh.count:1);n++){
      if(mesh.isInstancedMesh)mesh.getMatrixAt(n,matrix)
      else matrix.identity()
      const xyz=new Float64Array(p.count*3)
      for(let i=0;i<p.count;i++){
         point.fromBufferAttribute(p,i).applyMatrix4(matrix)
         const [u,v]=local(b,point.x,point.z)
         xyz[i*3]=60+100*u
         xyz[i*3+1]=point.y
         xyz[i*3+2]=250+100*v
      }
      for(let i=0;i<ix.length;i+=3){
         const a=ix[i]*3,c=ix[i+1]*3,d=ix[i+2]*3
         const x=xyz[a],y=xyz[a+1],z=xyz[a+2],u=xyz[c],v=xyz[c+2],l=xyz[d],t=xyz[d+2]
         if(Math.max(y,xyz[c+1],xyz[d+1])<low)continue
         const left=Math.max(0,Math.ceil(Math.min(x,u,l))),right=Math.min(120,Math.floor(Math.max(x,u,l)))
         const top=Math.max(0,Math.ceil(Math.min(z,v,t))),bottom=Math.min(500,Math.floor(Math.max(z,v,t)))
         const det=(u-x)*(t-z)-(l-x)*(v-z)
         if(right<left||top>bottom||Math.abs(det)<1e-9)continue
         for(let r=top;r<=bottom;r++)for(let q=left;q<=right;q++){
            const A=((q-x)*(t-z)-(r-z)*(l-x))/det,B=((r-z)*(u-x)-(q-x)*(v-z))/det
            if(A<0||B<0||A+B>1)continue
            const level=y*(1-A-B)+xyz[c+1]*A+xyz[d+1]*B
            const k=r*121+q
            if(level>low&&level<cells[k])cells[k]=level
         }
      }
   }
 }
 material.dispose()
 return (x,z)=>{
    const [u,v]=local(b,x,z)
    const i=60+Math.round(u*100),j=250+Math.round(v*100)
    return i<0||i>120||j<0||j>500?Infinity:cells[j*121+i]
 }
}

const selection={
 // bridge, hall, front and back of run, offset of walking lane, low gate.
 changdeokgung:['금천교','인정전',31.241,20.751,1.94,'불로문'],
 changgyeonggung:['옥천교','명정전',22.379,14.729,1.727,'명정전-북익과수라간사이-001'],
 deoksugung:['금천교','중화전',31.644,20.838,1.924,'강입문-2'],
 gyeonghuigung:['금천교','숭정전',26.055,15.803,2.058,'명덕문']
}

export async function actorRoutes(s,{check,stop,estate}){
 const read=name=>s.ssrLoadModule('/src/'+name+'.ts')
 const {known,at,local,rad}=await read('plan')
 const {buildingBase}=await read('land')
 const {Brush}=await read('render/brush'),{build}=await read('render/architecture')
 const [span,hall,front,back,lane,gate]=selection[palace]
 function line(b,u,start,end,label,soffit){
    const [x,z]=at(b,u,start)
    assert(!estate.blockedBy(x,z),label+' 시작점')
    check(label,x,z,at(b,u,end),soffit)
 }
 const bridge=known(span)
 line(bridge,0,bridge.depth/2+.311,-bridge.depth/2-.311,span)
 const court=known(hall)
 for(const [u,name] of [[lane,'월대'],[.19,'답도']]){
    line(court,u,front,back,hall+' '+name+' 오름')
    line(court,u,back,front,hall+' '+name+' 내림')
 }
 const gates=[gate]
 if(palace==='changdeokgung')gates.push('주합루와 어수문-어수문협문-001')
 for(const id of gates){
    const b=known(id),label=b.name==='미상'?id:b.name
    const soffit=overhead({local,buildingBase,Brush,build},b)
    for(const dir of [1,-1])line(b,0,1.491*dir,-1.491*dir,label+(dir>0?' 진입':' 나옴'),soffit)
    for(const delta of [-.46,-.2,0,.2,.46])for(const yaw of [0,Math.PI/2,Math.PI,3*Math.PI/2]){
       const [x,z]=at(b,0,delta)
       stop(label,{x,z,yaw:yaw-b.orientation*rad},soffit)
    }
 }
 if(palace==='gyeonghuigung'){
    for(const dir of [1,-1])line(known('자정문'),.19,dir>0?9.63:4.718,dir>0?4.718:9.63,'자정문 쌍봉'+(dir>0?' 오름':' 내림'))
 }
}
