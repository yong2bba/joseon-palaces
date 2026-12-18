// Probe every parcel at every distance independently of the WebGL culler.
// Compare vertices on both sides of a connected roof rather than assuming
// that equal elevations in the inventory imply a seamless rendered roof.
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {createServer} from 'vite'
import {MeshBasicMaterial,Matrix4,Vector3} from 'three'

import {artifacts,buk,select} from './palace.mjs'

const v=await createServer({appType:'custom',server:{middlewareMode:true,watch:null,hmr:false,ws:false,preTransformRequests:false}})
const material=new MeshBasicMaterial()
try{
 await select(v)
 const plan=await v.ssrLoadModule('/src/plan.ts')
 const land=await v.ssrLoadModule('/src/land.ts')
 const sections=await v.ssrLoadModule('/src/sections.ts')
 const {overhang}=await v.ssrLoadModule('/src/render/roofs.ts')
 const {guardian}=await v.ssrLoadModule('/src/render/guardians.ts')
 const {gateRail,drive}=await v.ssrLoadModule('/src/render/woldae.ts')
 const {rails,stepsById,platforms,guardians}=sections
 const {buildings,byId,local,span}=plan
 const {Brush,disposeGroup}=await v.ssrLoadModule('/src/render/brush.ts')
 const {build}=await v.ssrLoadModule('/src/render/architecture.ts')
 const {Tex,plaque}=await v.ssrLoadModule('/src/render/paint.ts')
 const joints=new Map(),shares=new Map(),channels=new Map()
 for(const b of buildings){
   const owner=b.survey?.sharedRoof
   if(!owner)continue
   const p=byId.get(owner)
   const crossWing=p?.survey?.crossWing===b.id
   assert.ok(p&&(p.survey?.roofAcross||p.survey?.roofExtension||p.survey?.roofTurns||crossWing),b.id+' 지붕을 올릴 건물')
   assert.equal(crossWing?p.survey.upperBase:p.height,b.height,b.id+' 공유 용마루 높이')
   assert.equal(p.survey.eave,b.survey.eave,b.id+' 공유 처마 높이')
   if(!shares.has(owner))shares.set(owner,[])
   shares.get(owner).push(b)
 }
 let coveredCorners=0
 function below(x,z,a,b,c){
    const edge=(p,q)=>(x-p[0])*(q[2]-p[2])-(z-p[2])*(q[0]-p[0])
    const u=edge(a,b),v=edge(b,c),w=edge(c,a)
    if(Math.abs(u+v+w)<1e-8)return false
    return Math.min(u,v,w)>-1e-6||Math.max(u,v,w)<1e-6
 }
 const residence=[]
 const totals=[],bad=new Set(),notes=[],brackets=[],tablets=[],footings=[]
 const check=(invariant,b,why)=>{
    if(!invariant)bad.add(b.id+' '+why)
 }
 const cap=value=>Math.round(value*10000)/10000
 // Test the trusses against the triangulated pan surface, not against a
 // nominal ridge height. The roof slopes down towards both ends. Only the
 // framing drawn before the tiles is constrained (no crest or guardian).
 const trusses=[]
 function underTiles(b,level,points,g){
    const {position:p,ink,index}=g.pack()
    const strips=new Map()
    for(let j=0;j<index.length;j+=3){
       const a=index[j],c=index[j+1],d=index[j+2]
       if(ink[4*a+3]!==Tex.Roof||ink[4*c+3]!==Tex.Roof||ink[4*d+3]!==Tex.Roof)continue
       const x=p[3*a],z=p[3*a+2],y=p[3*a+1]
       const X=p[3*c]-x,Z=p[3*c+2]-z,U=p[3*d]-x,V=p[3*d+2]-z,det=X*V-U*Z
       if(Math.abs(det)<1e-9)continue
       const triangle={x,y,z,X,Z,U,V,det,r:p[3*c+1]-y,s:p[3*d+1]-y}
       const l=x+Math.min(0,X,U),h=x+Math.max(0,X,U)
       for(let i=Math.floor(l-.001);i<=Math.floor(h+.001);i++){
          if(!strips.has(i))strips.set(i,[])
          strips.get(i).push(triangle)
       }
    }
    let checked=0,max=-Infinity
    for(const [x,y,z] of points){
       let high=-Infinity
       for(const t of strips.get(Math.floor(x))??[]){
          const dx=x-t.x,dz=z-t.z
          const u=(dx*t.V-dz*t.U)/t.det,v=(dz*t.X-dx*t.Z)/t.det
          if(Math.min(u,v,1-u-v)<-1e-5)continue
          high=Math.max(high,t.y+t.r*u+t.s*v)
       }
       if(!Number.isFinite(high))continue
       checked++
       max=Math.max(max,y-high)
    }
    if(checked){
       check(max<.009,b,level+'단계 기와 위로 드러난 가구 '+cap(max)+' m')
       trusses.push({id:b.id,level,checked,clearanceMM:cap(-max*1000)})
    }
 }
 const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
 // Check the position of sloping walls, footings, real surface vertices
 // and all eight transformed corners of each repeated part. A stale brush
 // frame after an oblique facade can move a whole group to the wrong court.
 function envelope(b,level){
   const v=new Vector3(),m=new Matrix4()
   const a=b.orientation*plan.rad,c=Math.cos(a),s=Math.sin(a),[x,z]=b.center,y=land.buildingBase(b)
   const {bw,bd}=sections.facade(b)
   const e=overhang(b)+1.41
   let l=Math.min(-bw/2-.541,-b.width/2-e),r=-l,t=Math.min(-bd/2-.541,-b.depth/2-e),f=-t
   const include=(x,z)=>{
     const [u,q]=plan.local(b,x,z)
     l=Math.min(l,u-.429);r=Math.max(r,u+.429);t=Math.min(t,q-.429);f=Math.max(f,q+.429)
   }
   for(const p of b.footprint)include(...p)
   if(b.survey?.crossWing)for(const p of byId.get(b.survey.crossWing).footprint)include(...p)
   for(const [end,id] of (b.survey?.roofTurns??[]).entries())if(id){
      const q=byId.get(id),dir=end?1:-1
      // Use the far edge of the crossing eave for this triangle only.
      const u=plan.local(b,...q.center)[0]+dir*(q.depth/2+overhang(q))
      include(...plan.at(b,u,0))
   }
   for(const [u,q,w,d] of b.survey?.court?.beds??[])
     for(const i of [-1,1])for(const j of [-1,1])include(...plan.at(b,u+i*w/2,q+j*d/2))
   for(const [u,v,w,d] of b.survey?.portico?.arcade?.blocks??[])
      for(const i of [-1,1])for(const j of [-1,1])include(...plan.at(b,u+i*w*.5,v+j*d*.5))
   for(const part of ['slabs','plinths']){
     for(const [x1,z1,x2,z2] of b.survey?.portico?.[part]??[]){
        check(x1<x2&&z1<z2,b,'회랑·지대석 경계 '+part)
        include(...plan.at(b,x1,z1))
        include(...plan.at(b,x2,z2))
     }
   }
   for(const {x,z,angle:a,length:d,w} of sections.stepsById.get(b.id))
     for(let k of [1,-1])include(x+d*Math.sin(a)+k*w/2*Math.cos(a),z+d*Math.cos(a)-k*w/2*Math.sin(a))
   const ridge=b.survey?.ridgeSection
   let h=ridge?ridge[1]+.012:b.height+1.945,extreme=0,msg,low=-3
   if(b.structure==='wall'){
     const runs=land.wallRuns(b)
     h=b.height+Math.max(...runs.map(q=>q.base))-y+.687
     low=Math.min(...runs.map(q=>q.base+q.foot))-y-.124
   }
   if(b.form==='trestle'){
     const w=b.width*.5-.201
     low=Math.min(...[1,-1].flatMap(s=>plan.span(b.grid[1]).map(z=>land.gradeAt(plan.at(b,s*w,z))-y)))-.587
   }
   const test=({x:px,y:py,z:pz},name,lod)=>{
     const u=(px-x)*c-(pz-z)*s,q=(px-x)*s+(pz-z)*c,w=py-y
     const far=Math.max(l-u,u-r,t-q,q-f,w-h,low-w,0)
     if(far>extreme||!Number.isFinite(far)){extreme=far;msg=[name.split(' · ').at(-1),lod,...[u,w,q,far].map(x=>x.toFixed(2))].join(' ')}
   }

   return mesh=>{
     const lod=level
       const pos=mesh.geometry.getAttribute('position')
       if(mesh.isInstancedMesh){
          if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox()
          const a=mesh.geometry.boundingBox
          for(let i=0;i<mesh.count;i++){
             mesh.getMatrixAt(i,m)
             for(let j=0;j<8;j++)test(v.set(j&4?a.min.x:a.max.x,j&2?a.min.y:a.max.y,j&1?a.min.z:a.max.z).applyMatrix4(m),mesh.name,lod)
          }
       }else for(let j=0;j<pos.count;j++)test(v.fromBufferAttribute(pos,j),mesh.name,lod)
       if(msg)bad.add(b.id+' 건물 경계 초과 '+msg)
   }
 }
 let checked=0,stepFaces=0
 for(const level of [0,1,2]){
   const sums={level,buildings:0,faces:0,instances:0,vertices:0,roofs:0,panels:0}
   for(const b of buildings){
     const role=b.structure
     const seam=b.survey?.roofJoints,turn=b.survey?.roofTurns
     // Extremes of the actual tile vertices in each transverse section
     // describe the diagonal cut, without repeating renderer formulas.
     const sections=new Map(),valley=[]
     if(b.form==='inset')check(!!seam,b,'행각 안 문 지붕')
     const closures=[[],[]]
     const base=land.buildingBase(b)
     const drops=[land.roofStep(b,-1),land.roofStep(b,1)]
     const sides=[[],[]],panel=shares.get(b.id),skin=new Map()
     const triangles=[]
     let minY=Infinity,maxY=-Infinity,roof=0,board=0,topAtCentre=0,guardTop=0
     let inside=0
     const arms=[0,0],tableau=[],home=[],lines=[]
     let rafters=0
     const piles=[]
     const truss=!buk&&b.tier==='A'&&(b.form==='portal'||b.survey?.crossWing)
     const eave=base+(b.survey?.upperEave??b.survey?.eave)
     const highParts=[]
     let tiled=false
     class Inspect extends Brush{
        stamp(shape,pos,ax,ay,az,...rest){
          if(truss&&!tiled&&['roll','wood','cube','pillar','oct'].includes(shape)&&
             this.place(pos)[1]+.5*(Math.abs(ax[1])+Math.abs(ay[1])+Math.abs(az[1]))>eave-.22){
             for(let k=0;k<8;k++){
                const p=this.place(pos.map((x,i)=>x+.5*(ax[i]*(k&1?1:-1)+ay[i]*(k&2?1:-1)+az[i]*(k&4?1:-1))))
                if(p[1]>eave-.22)highParts.push(p)
             }
          }
          if(b.survey?.ridgeSection){
             if(shape==='cube'&&Math.abs(Math.abs(pos[0])-.5*Math.abs(ax[0]))<1e-5&&Math.abs(pos[2])<.01)
               topAtCentre=Math.max(topAtCentre,pos[1]+.5*ay[1]-.5*Math.sign(pos[0])*ax[1])
             if(b.survey.crownDragon?Math.abs(pos[2])<.01&&/^용두 /.test(shape.name??''):/^취두 /.test(shape.name??''))guardTop=Math.max(guardTop,pos[1]+ay[1])
          }
          if(/^현판 알판( 원경)?$/.test(shape.name??shape)){
             const [ink,tex,u,v]=rest
             const t=[plaque(b.hanja),b.survey?.eastName&&plaque(b.survey.eastName[1]),...(b.survey?.boards??[]).map(([,k])=>plaque(k))].find(q=>q&&q.tex===tex&&q.u0===u&&q.v0===v)
             check(!!t,b,'현판 글씨와 알판 주소')
             check(t?.u===.984&&t?.v===.489,b,'현판 면 비율')
             for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
                const placed=this.place(pos.map((a,k)=>a+.5*(ax[k]*i+ay[k]*j)))
                if(b.area==='건청궁')home.push([placed,tex,u+.492*(i+1),v+.2445*(j+1)])
                if(b.survey?.tablet)tableau.push(placed)
             }
             board++
          }
          if(rest[1]===Tex.ChamberVerse||rest[1]===Tex.LoftVerse){
             for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]])lines.push(this.place(pos.map((a,k)=>a+.5*(ax[k]*i+ay[k]*j))))
          }
          if(/^(일반|부속) 현판 글씨/.test(shape.name??shape)){
             const t=plaque(b.signboard??b.hanja)
             check(t&&rest[1]===t.tex&&rest[2]===t.u0&&rest[3]===t.v0&&((shape.name??shape).startsWith('일반')?t.v===.489:buk?t.v===.239:t.v>0&&t.v<.25&&Math.abs(Math.round(1/(t.v+.011))-1/(t.v+.011))<1e-6),b,'현판 글씨 배열')
             board++
          }
          if(shape==='doubleRafter')rafters++
          if(b.survey?.pierSpan&&shape==='wood'&&pos[1]+ay[1]*.5< -1.5&&pos[1]-ay[1]*.5>0){
             piles.push(pos.map((v,i)=>v+ay[i]*.5))
          }
          if(/^(dapo[123]|향원정 주간포)( 원경)?$/.test(shape.name??shape)){
            const storey=b.survey?.upperGanpo&&this.place(pos)[1]-base>b.survey.upperBase?1:0
            // Inner and outer arms can have the same order. Each face
            // is built in its own frame. The projection points into -Z
            // only on the return, even on rotated gates.
            if(b.survey?.innerDapo&&az[2]<-.99*Math.hypot(...az)){
               check(shape.name?.startsWith('dapo'+b.survey.innerDapo),b,'안쪽 출목 수')
               inside++
            }else arms[storey]++
          }
          super.stamp(shape,pos,ax,ay,az,...rest)
        }
        vertex(pt,n,c,tex,u,w,ao=1){
          const placed=this.place(pt)
          if(truss&&!tiled){
             if(tex===Tex.Roof&&placed[1]>eave-.051)tiled=true
             else if(placed[1]>eave-.22)highParts.push(placed)
          }
          if(!Number.isFinite(placed[0]+placed[1]+placed[2]+n[0]+n[1]+n[2]+u+w+c+tex+ao))bad.add(b.id+' 유효하지 않은 꼭짓점')
          if(tex===Tex.Wood&&(drops[0]>0||drops[1]>0)){
             const [x]=local(b,placed[0],placed[2])
             for(const j of [0,1])if(drops[j]>0&&Math.abs(x-(j-.5)*b.width)<.0001)closures[j].push(placed)
          }
          if(tex===Tex.Roof){
             roof++
             if(panel)skin.set(this.count,placed)
             if(b.survey?.valley)valley.push(placed)
             if(turn){
                const [x,z]=local(b,placed[0],placed[2]),q=cap(z)
                if(!sections.has(q))sections.set(q,[Infinity,-Infinity,null,null])
                const edge=sections.get(q)
                if(x<edge[0]){edge[0]=x;edge[2]=placed}
                if(x>edge[1]){edge[1]=x;edge[3]=placed}
             }else if(seam){
                const [x]=local(b,placed[0],placed[2])
                for(const i of [0,1])if(Math.abs(x-(i-.5)*b.width)<.0001)sides[i].push(placed)
             }
          }
          if(tex===Tex.ChamberVerse||tex===Tex.LoftVerse)lines.push(placed)
          if(tex>=Tex.Sign){
             if(b.area==='건청궁')home.push([placed,tex,u,w])
             board++
             if(b.survey?.tablet)tableau.push(placed)
          }
          return super.vertex(pt,n,c,tex,u,w,ao)
        }
     }
     const g=new Inspect(level===2)
     build(g,b,level)
     if(highParts.length)underTiles(b,level,highParts,g)
     if(b.survey?.ridgeSection){
        const [centre,tip]=b.survey.ridgeSection
        check(Math.abs(topAtCentre-centre)<.001,b,'어칸 용마루 상단 '+topAtCentre)
        if(level)check(Math.abs(guardTop-tip)<.001,b,(b.survey.crownDragon?'용두':'취두')+' 상단 '+guardTop)
     }
     const out=g.finish(material,b.id)
     let count=0
     const boundsTest=buk?null:envelope(b,level)
     for(const mesh of out.children){
        boundsTest?.(mesh)
        const geom=mesh.geometry
        const p=geom.getAttribute('position'),n=p.count,t=geom.getIndex()
        const bounds=mesh.isInstancedMesh?mesh.boundingSphere:geom.boundingSphere
        check(bounds?.radius>0&&Number.isFinite(bounds.radius),b,'공간 경계 '+mesh.name)
        check(t&&t.count>0&&t.count%3===0,b,'삼각형 지수 '+mesh.name)
        for(const i of t.array)if(i>=n){bad.add(b.id+' 꼭짓점 범위');break}
        if(mesh.isInstancedMesh){
           sums.instances+=mesh.count
           const a=mesh.instanceMatrix.array
           if(b.survey?.stack){
              // All masonry except the foot is shared instanced geometry.
              // Check the placed pots themselves against the recorded height.
              for(let i=0;i<a.length;i+=16)
                for(let j=0;j<p.count;j++)
                  maxY=Math.max(maxY,a[i+1]*p.getX(j)+a[i+5]*p.getY(j)+a[i+9]*p.getZ(j)+a[i+13])
           }
           for(let i=0;i<a.length;i+=16){
              for(const d of [0,4,8])if(!(a[i+d]**2+a[i+d+1]**2+a[i+d+2]**2>1e-12))bad.add(b.id+' 비어 있는 부재 '+mesh.name)
              for(let d=0;d<16;d++)if(!Number.isFinite(a[i+d]))bad.add(b.id+' 부재 변환 '+mesh.name)
           }
        }else{
           if(panel)for(let i=0;i<t.count;i+=3){
              const a=skin.get(t.array[i]),v=skin.get(t.array[i+1]),c=skin.get(t.array[i+2])
              if(a&&v&&c)triangles.push([a,v,c])
           }
           for(let i=0;i<n;i++){
              const y=p.getY(i)
              minY=Math.min(minY,y);maxY=Math.max(maxY,y)
           }
        }
        count+=t.count/3*(mesh.isInstancedMesh?mesh.count:1)
        sums.vertices+=n
     }
     if(b.survey?.valley){
        if(!channels.has(b.id))channels.set(b.id,[])
        const [other,through]=b.survey.valley
        const [axis]=local(b,...byId.get(other).center)
        // The actual roof edges must follow two 45° valleys. Keep
        // only one copy of the common apex for this test.
        const profile=valley.filter(([x,y,z])=>{
           const [u,v]=local(b,x,z)
           return Math.abs(Math.abs(u-axis)-Math.abs(v))<.00001&&
             (through?v<.00001:(u-axis)*Math.sign(axis)<.00001)
        }).filter((pt,i,a)=>!a.slice(0,i).some(v=>dist(v,pt)<1e-5))
        check(profile.length===11,b,'양쪽 지붕골과 교차부 '+level+' '+profile.length)
        channels.get(b.id).push(profile)
     }
     if(turn)for(const [, ,left,right] of sections.values()){
        sides[0].push(left);sides[1].push(right)
     }
     if(seam||turn){
        const positions=sides.map(side=>side.filter((pt,i)=>!side.slice(0,i).some(v=>dist(v,pt)<1e-5)))
        for(const j of [0,1])if(drops[j]>0){
           for(const [x,y,z] of positions[j])for(const h of [y,y-drops[j]]){
              check(closures[j].some(p=>dist(p,[x,h,z])<.0001),b,'단차 박공 누락 '+j+' '+level)
           }
           if(!level)stepFaces++
        }
        if(!joints.has(b.id))joints.set(b.id,[])
        joints.get(b.id).push(positions)
     }
     if(panel)for(const child of panel)for(const [x,z] of child.footprint){
        const hit=triangles.some(([a,v,c])=>below(x,z,a,v,c))
        check(hit,child,'공유 지붕 범위 '+level+' '+x+' '+z)
        if(hit)coveredCorners++
     }
     if(b.survey?.pierSpan){
        check(piles.length===2*(b.bays[1]-1),b,'교각 열 수 '+piles.length)
        const v=piles.sort((a,b)=>a[2]-b[2]||a[0]-b[0])
        for(let j=0;j+1<v.length;j+=2){
           const a=v[j],c=v[j+1],depth=a[2]+b.depth*.5
           check(Math.abs(dist(a,c)-b.survey.pierSpan)<.001&&a[2]===c[2],b,'교각 적심 폭 '+j)
           check(Math.abs(depth-b.grid[1].slice(0,j/2+1).reduce((u,v)=>u+v))<.001,b,'교각 경간 '+j)
           if(level===2)footings.push({id:b.id,fromNorth:cap(depth),width:cap(dist(a,c))})
        }
     }
     if(level===2&&b.survey?.buyeon)check(rafters===b.survey.buyeon.count*6,b,'부연 수 '+rafters)
     if(level&&(b.form==='wing'||b.form==='geon'||b.form==='cross'&&b.survey?.verses)){
       const s=b.survey??{},east=s.eastName
       const runs=s.verses??[]
       if(b.form!=='cross')check(home.length===(east?8:4),b,'현판 수')
       check(lines.length===4*runs.length,b,'주련 수')
       for(const [j,[,words,w,h]] of runs.entries()){
          const [a,p,c]=lines.slice(j*4,j*4+3)
          check(words.length===7&&a&&Math.abs(dist(a,p)-w)<1e-6&&Math.abs(dist(p,c)-h)<1e-6,b,'일곱 자 주련 '+(j+1))
       }
       if(east){
         const t=plaque(east[1])
         const side=home.filter(([v])=>local(b,v[0],v[2])[0]>b.width/2)
         check(side.length===4&&side.every(([,k,u,v])=>t&&k===t.tex&&u>=t.u0-1e-5&&u<=t.u0+t.u+1e-5&&v>=t.v0-1e-5&&v<=t.v0+t.v+1e-5),b,'동면 현판 '+east[0])
       }
       const axes=[],xs=span(b.grid[0])
       if(s.openBays){
          const [j,n]=s.openBays
          check((b.id==='장안당'?j===3&&n===3:j===1&&n===2),b,'원도 대청 위치')
          const xm=(xs[j]+xs[j+n])*.5
          const boardX=home.reduce((sum,[[x,,z]])=>sum+local(b,x,z)[0],0)/4
          check(Math.abs(boardX-xm)<.002,b,'대청과 현판 중심')
          if(b.id==='장안당')for(const [k,r] of stepsById.get(b.id).slice(0,n).entries()){
            const x=local(b,r.x,r.z)[0]
            check(Math.abs(x-.5*(xs[j+k]+xs[j+k+1]))<.001&&r.n===5,b,'전면 세 섬돌 중 '+(k+1))
            axes.push(cap(x))
          }
       }
       if(level===2)residence.push({id:b.id,tablets:b.form==='cross'?tableau.length/4:home.length/4,verses:runs.length,stairCenters:axes})
     }
     if(level&&b.survey?.ganpo){
       const runs=[b.survey.ganpo,b.survey.upperGanpo].filter(Boolean)
       const expected=runs.map(([front,end])=>{
          if(b.form==='library'){
             check(front.length===b.bays[0]&&end.length===0,b,'전면 5칸 맞배 박공')
             return front.reduce((a,n)=>a+n,0)+front.length+1
          }
          check(front.length===b.bays[0]&&end.length===b.bays[1],b,'주간포 칸수')
          // Two runs of each direction, two additional end sets per
          // axis, and a third set projecting diagonally at each corner.
          if(b.form==='hex')return 6*front[0]
          // The two-post canopy has six clusters per long edge, one
          // at each end and four diagonal corners (survey p.310).
          if(b.form==='canopyGate')return 2*(front[0]+2+end[0])+4
          return 2*[...front,...end].reduce((a,n)=>a+n+1,0)+8
       })
       if(b.survey?.innerDapo)check(inside===2*runs[0][0].reduce((a,n)=>a+n,0),b,'안쪽 주간포 '+inside)
       for(const [i,n] of expected.entries())check(n===arms[i],b,'주간포 및 주심·귀포 '+(i+1)+'층 '+n+' / '+arms[i])
       if(level===2)brackets.push({id:b.id,ganpo:runs,instances:arms.slice(0,runs.length),...inside?{inside}:{} })
     }
     if(level&&b.survey?.tablet){
        const {field,frame,outline}=b.survey.tablet
        check(tableau.length===4*(1+(b.survey.boards?.length??0)),b,'현판 표시 '+level)
        for(let j=0;j<tableau.length;j+=4)for(let k=0;k<2;k++){
           const panel=b.survey.boards?.[j/4-1]?.[2]??b.survey.tablet
           const span=dist(tableau[j+k],tableau[j+k+1])
           check(Math.abs(panel.field[k]-span)<.001&&panel.field[k]<panel.frame[k]&&panel.frame[k]<=panel.outline[k],b,'알판 치수 '+k)
        }
        if(level===2)tablets.push({id:b.id,boards:tableau.length/4,field,frame,outline})
     }
     check(count>0,b,'빈 모델 '+level)
     sums.faces+=count;sums.buildings++
     if(board)sums.panels++
     if(roof)sums.roofs++
     if(!roof&&!['watch','barrack'].includes(b.form)&&(buk||['matbae','paljak','ujingak','palmo','yukmo','samo'].includes(b.roof))&&['gate','hall','pavilion','corridor','tower','service'].includes(role)&&!['clock','wing','moon','postern','libraryLink'].includes(b.form)&&!b.survey?.sharedRoof)notes.push([b.id,level,'기와 외피 생략'])
     // At the coarsest level a flat filler continues 162 mm into
     // the roof in place of the supporting members (timber.frame).
     const overlap=level===0&&b.form!=='wing'?.162:0
     const top=base+land.roofLift(b)+(b.survey?.sharedRoof?b.survey.eave+overlap:b.height+(b.survey?.spire||0))
     if(b.survey?.sharedRoof||b.survey?.spire||b.survey?.stack)check(Math.abs(top-maxY)<.002,b,'처마·굴뚝 또는 첨탑 끝 높이 '+level+' '+cap(maxY))
     if(level===2&&(buk||role!=='wall')&&Number.isFinite(maxY)&&Math.abs(top-maxY)>1.64)notes.push([b.id,level,'지정 높이와 외피 상단',top,cap(maxY)])
     checked++
     disposeGroup(out)
   }
   totals.push(sums)
 }
 let checks=0,worst=0,seams=0,turns=0
 for(const [id,profiles] of channels){
    const p=byId.get(id),[other,through]=p.survey.valley
    if(!through)continue
    assert.deepEqual(byId.get(other).survey.valley,[id,false])
    for(const a of profiles)for(const b of channels.get(other)){
       const err=Math.max(...a.map(pt=>Math.min(...b.map(v=>dist(pt,v)))))
       check(err<.003,p,'지붕골 빗물받이 '+other+' '+cap(err)+'m')
       checks++;worst=Math.max(worst,err)
    }
    seams++
 }
 for(const [id,profiles] of joints){
    const p=byId.get(id)
    for(const side of [0,1]){
       const kind=p.survey.roofTurns?.[side]?'roofTurns':'roofJoints',key=p.survey[kind]?.[side]
       if(!key)continue
       const q=byId.get(key),other=joints.get(key)
       // At the south corners of the imperial court both wings
       // can start (or end) on the same physical diagonal.
       const corner=!buk&&kind==='roofTurns'
       const across=corner?q?.survey?.roofTurns?.indexOf(id):1-side
       assert.equal(q?.survey[kind]?.[across],id,id+' 옆 구간 불일치 '+key)
       if(corner?id<key:side===0)continue
       if(kind==='roofTurns')turns++
       seams++
       // Any of the three distance levels may be active on either side.
       for(const profile of profiles)for(const next of other){
          const a=profile[side],b=next[across]
          check(a.length>=3&&b.length===a.length,p,'지붕 단면 '+key+' '+a.length+' / '+b.length)
          // A deliberate change in level must have an actual closed
          // gable. Check the lower edge against the neighbouring roof.
          const drop=land.roofStep(p,side?1:-1)
          check(Math.abs(drop+land.roofStep(q,across?1:-1))<.00001,p,'높이 단차 대칭')
          const err=Math.max(...a.map(([x,y,z])=>Math.min(...b.map(v=>dist([x,y-drop,z],v)))))
          check(err<.003,p,'지붕 이음 '+key+' '+cap(err)+'m')
          checks++;worst=Math.max(worst,err)
       }
    }
 }
 // Count the instances actually emitted for the two sides of Gwanghwamun.
 const railings=[],stonework=[]
 if(buk){
 for(const rail of rails.filter(r=>r.z>0)){
   const g=new Brush(true),counts={}
   const stamp=g.stamp.bind(g)
   g.stamp=(shape,...args)=>{
      counts[shape]=(counts[shape]??0)+1
      if(shape==='stonePost'){
        assert.equal(args[1][0],.65)
        assert.equal(args[2][1],1.52)
      }
      stamp(shape,...args)
   }
   gateRail(g,rail,2)
   assert.equal(counts.stonePost,20)
   assert.equal(counts.woldaeSupport,19)
   assert.equal(counts.oct,19)
   railings.push({side:rail.x>0?'동':'서',posts:counts.stonePost,supports:counts.woldaeSupport,bars:counts.oct})
 }
 assert.equal(railings.length,2)
 // Compare the carved crowns and placement to the paired plinths.
 assert.equal(guardians.length,2)
 const drives=platforms.flatMap(p=>p.ramps).filter(r=>r.kind==='drive')
 assert.equal(drives.length,1)
 for(const near of [false,true]){
   const height=(g,target,slack,prototype)=>{
      const source=prototype?g.finish(material,'검사').children.find(m=>m.name==='검사 · '+prototype):null
      if(prototype)assert.equal(source?.count,2,prototype)
      const mesh=source?.geometry??g.geometry()
      const {position:p,normal:n}=mesh.attributes
      for(let i=0;i<p.count;i++){
         assert.ok(Number.isFinite(p.getX(i)+p.getY(i)+p.getZ(i)))
         assert.ok(Math.abs(1-Math.hypot(n.getX(i),n.getY(i),n.getZ(i)))<.014)
      }
      for(const id of mesh.index.array)assert.ok(id<p.count)
      mesh.computeBoundingBox()
      let top=mesh.boundingBox.max.y
      if(source){
         const m=new Matrix4(),pt=new Vector3()
         for(let i=0;i<source.count;i++){
            source.getMatrixAt(i,m)
            top=pt.set(0,mesh.boundingBox.max.y,0).applyMatrix4(m).y
            assert.ok(Math.abs(target-top)<slack,prototype+' '+i+' 높이 '+top)
         }
      }
      assert.ok(Math.abs(target-top)<slack)
      mesh.dispose()
      return cap(top)
   }
   const haetae=new Brush(),slope=new Brush()
   guardian(haetae,near)
   drive(slope,drives[0],near?2:1)
   stonework.push({near,haetaeHeight:height(haetae,3.6,.05),carvedCurbHeight:height(slope,.85,.05,'광화문 어도 서수'+(near?'':' 원경'))})
 }
 }
 const courses=[]
 for(const g of plan.findGround('stream').filter(q=>q.flow)){
    assert.equal(g.flow.length,g.points.length,g.name+' 측점 수')
    let samples=0,low=Infinity,high=-Infinity,last=Infinity
    for(const q of sections.streams.filter(s=>s.g===g)){
       const u=Math.sin(q.angle),v=Math.cos(q.angle),n=Math.ceil(q.length/.216)
       for(let j=0;j<=n;j++){
          const t=q.length*(j/n-.5),x=q.x+t*u,z=q.z+t*v,h=sections.courseLevel(x,z)
          assert(Number.isFinite(h)&&h<last+.003,g.name+' 수면 역경사 '+[q.i,j,x,z,h,last])
          last=h;samples++
          for(const k of [-.5,.5]){
             const a=x+v*k*q.width,b=z-u*k*q.width,bank=land.land(a,b)-sections.courseLevel(a,b)
             assert(bank>.012,g.name+' 호안 범람 '+[q.i,j,a,b,bank])
             high=Math.max(high,bank);low=Math.min(low,bank)
          }
       }
    }
    courses.push({name:g.name,samples,low:cap(low),high:cap(high)})
 }
 // Check the actual water vertices produced by the grade tessellator.
 // The broad base of a distant mountain patch can also occupy this space.
 const water={samples:0,clearance:Infinity,lowest:Infinity}
 if(!buk){
   const {underlay}=await v.ssrLoadModule('/src/render/terrain.ts')
   const {shore,surface,waterBody}=await v.ssrLoadModule('/src/render/site.ts')
   for(const polygon of shore){
      const g=new Brush()
      surface(g,polygon,waterBody(polygon),0xffffff,Tex.White,1)
      const {position}=g.pack()
      for(let i=1;i<position.length;i+=3){
         const h=position[i]
         assert(h>underlay+.01,'물 아래 원경 지형 '+position.slice(i-1,i+2))
         water.samples++
         water.lowest=Math.min(water.lowest,h)
      }
   }
   water.clearance=cap(water.lowest-underlay)
   water.lowest=cap(water.lowest)
 }
 const report={railings,stonework,buildings:buildings.length,checked,totals,joinedRows:joints.size,throughGates:buildings.filter(b=>b.form==='inset'||(b.structure==='gate'&&b.survey?.sharedRoof)).length,sharedRoofs:shares.size,coveredCorners,seams,turns,checks,...(buk?{}:{stepFaces,courses,water,trusses,valleys:channels.size}),maxSeamErrorMM:cap(1000*worst),failures:Array.from(bad),notes,brackets,tablets,footings,residence}
 console.log(JSON.stringify({...report,brackets:brackets.length,tablets:tablets.length},null,2))
 mkdirSync(artifacts,{recursive:true})
 writeFileSync(artifacts+'geometry.json',JSON.stringify(report,null,2)+'\n')
 assert.equal(checked,buildings.length*3)
 assert.equal(bad.size,0,'형상 오류')
}finally{material.dispose();await v.close()}
