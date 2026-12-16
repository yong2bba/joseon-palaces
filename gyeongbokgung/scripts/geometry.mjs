// Probe every parcel at every distance independently of the WebGL culler.
// Compare vertices on both sides of a connected roof rather than assuming
// that equal elevations in the inventory imply a seamless rendered roof.
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {createServer} from 'vite'
import {MeshBasicMaterial,Matrix4,Vector3} from 'three'

const v=await createServer({appType:'custom',server:{middlewareMode:true,watch:null,hmr:false,preTransformRequests:false}})
const material=new MeshBasicMaterial()
try{
 const {guardian}=await v.ssrLoadModule('/src/render/guardians.ts')
 const {gateRail,drive}=await v.ssrLoadModule('/src/render/woldae.ts')
 const {rails,stepsById,platforms,guardians}=await v.ssrLoadModule('/src/sections.ts')
 const {buildings,byId,local,span}=await v.ssrLoadModule('/src/plan.ts')
 const {Brush,disposeGroup}=await v.ssrLoadModule('/src/render/brush.ts')
 const {build}=await v.ssrLoadModule('/src/render/architecture.ts')
 const {Tex,plaque}=await v.ssrLoadModule('/src/render/paint.ts')
 const joints=new Map(),shares=new Map()
 for(const b of buildings){
   const owner=b.survey?.sharedRoof
   if(!owner)continue
   const p=byId.get(owner)
   assert.ok(p&&(p.survey?.roofAcross||p.survey?.roofExtension||p.survey?.roofTurns),b.id+' 지붕을 올릴 건물')
   assert.equal(p.height,b.height,b.id+' 공유 용마루 높이')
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
 const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
 let checked=0
 for(const level of [0,1,2]){
   const sums={level,buildings:0,faces:0,instances:0,vertices:0,roofs:0,panels:0}
   for(const b of buildings){
     const role=b.structure
     const seam=b.survey?.roofJoints,turn=b.survey?.roofTurns
     // Extremes of the actual tile vertices in each transverse section
     // describe the diagonal cut, without repeating renderer formulas.
     const sections=new Map()
     if(b.form==='inset')check(!!seam,b,'행각 안 문 지붕')
     const sides=[[],[]],panel=shares.get(b.id),skin=new Map()
     const triangles=[]
     let minY=Infinity,maxY=-Infinity,roof=0,board=0
     const arms=[0,0],tableau=[],home=[],lines=[]
     let rafters=0
     const piles=[]
     class Inspect extends Brush{
        stamp(shape,pos,ax,ay,az,...rest){
          if(/^현판 알판( 원경)?$/.test(shape.name??shape)){
             const [ink,tex,u,v]=rest
             const t=[plaque(b.hanja),b.survey?.eastName&&plaque(b.survey.eastName[1])].find(q=>q&&q.tex===tex&&q.u0===u&&q.v0===v)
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
             check(t&&rest[1]===t.tex&&rest[2]===t.u0&&rest[3]===t.v0&&t.v===((shape.name??shape).startsWith('일반')?.489:.239),b,'현판 글씨 배열')
             board++
          }
          if(shape==='doubleRafter')rafters++
          if(b.survey?.pierSpan&&shape==='wood'&&pos[1]+ay[1]*.5< -1.5&&pos[1]-ay[1]*.5>0){
             piles.push(pos.map((v,i)=>v+ay[i]*.5))
          }
          if(/^(dapo[123]|향원정 주간포)( 원경)?$/.test(shape.name??shape)){
            const storey=b.survey?.upperGanpo&&this.place(pos)[1]>b.survey.upperBase?1:0
            arms[storey]++
          }
          super.stamp(shape,pos,ax,ay,az,...rest)
        }
        vertex(pt,n,c,tex,u,w,ao=1){
          const placed=this.place(pt)
          if(!Number.isFinite(placed[0]+placed[1]+placed[2]+n[0]+n[1]+n[2]+u+w+c+tex+ao))bad.add(b.id+' 유효하지 않은 꼭짓점')
          if(tex===Tex.Roof){
             roof++
             if(panel)skin.set(this.count,placed)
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
     const out=g.finish(material,b.id)
     let count=0
     for(const mesh of out.children){
        const geom=mesh.geometry
        const p=geom.getAttribute('position'),n=p.count,t=geom.getIndex()
        const bounds=mesh.isInstancedMesh?mesh.boundingSphere:geom.boundingSphere
        check(bounds?.radius>0&&Number.isFinite(bounds.radius),b,'공간 경계 '+mesh.name)
        check(t&&t.count>0&&t.count%3===0,b,'삼각형 지수 '+mesh.name)
        for(const i of t.array)if(i>=n){bad.add(b.id+' 꼭짓점 범위');break}
        if(mesh.isInstancedMesh){
           sums.instances+=mesh.count
           const a=mesh.instanceMatrix.array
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
     if(turn)for(const [, ,left,right] of sections.values()){
        sides[0].push(left);sides[1].push(right)
     }
     if(seam||turn){
        const positions=sides.map(side=>side.filter((pt,i)=>!side.slice(0,i).some(v=>dist(v,pt)<1e-5)))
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
     if(level&&(b.form==='wing'||b.form==='geon')){
       const s=b.survey??{},east=s.eastName
       const runs=s.verses??[]
       check(home.length===(east?8:4),b,'현판 수')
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
       if(level===2)residence.push({id:b.id,tablets:home.length/4,verses:runs.length,stairCenters:axes})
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
          return 2*[...front,...end].reduce((a,n)=>a+n+1,0)+8
       })
       for(const [i,n] of expected.entries())check(n===arms[i],b,'주간포 및 주심·귀포 '+(i+1)+'층 '+n+' / '+arms[i])
       if(level===2)brackets.push({id:b.id,ganpo:runs,instances:arms.slice(0,runs.length)})
     }
     if(level&&b.survey?.tablet){
        const {field,frame,outline}=b.survey.tablet
        check(tableau.length===4,b,'현판 표시 '+level)
        for(let j=0;j<tableau.length;j+=4)for(let k=0;k<2;k++){
           const span=dist(tableau[j+k],tableau[j+k+1])
           check(Math.abs(field[k]-span)<.001&&field[k]<frame[k]&&frame[k]<=outline[k],b,'알판 치수 '+k)
        }
        if(level===2)tablets.push({id:b.id,boards:tableau.length/4,field,frame,outline})
     }
     check(count>0,b,'빈 모델 '+level)
     sums.faces+=count;sums.buildings++
     if(board)sums.panels++
     if(roof)sums.roofs++
     if(!roof&&['gate','hall','pavilion','corridor','tower','service'].includes(role)&&!['clock','wing','moon','postern','libraryLink'].includes(b.form)&&!b.survey?.sharedRoof)notes.push([b.id,level,'기와 외피 생략'])
     // At the coarsest level a flat filler continues 162 mm into
     // the roof in place of the supporting members (timber.frame).
     const overlap=level===0&&b.form!=='wing'?.162:0
     const top=b.survey?.sharedRoof?b.survey.eave+overlap:b.height+(b.survey?.spire||0)
     if(b.survey?.sharedRoof||b.survey?.spire)check(Math.abs(top-maxY)<.002,b,'처마 또는 첨탑 끝 높이 '+level+' '+cap(maxY))
     if(level===2&&Number.isFinite(maxY)&&Math.abs(top-maxY)>1.64)notes.push([b.id,level,'지정 높이와 외피 상단',top,cap(maxY)])
     checked++
     disposeGroup(out)
   }
   totals.push(sums)
 }
 let checks=0,worst=0,seams=0,turns=0
 for(const [id,profiles] of joints){
    const p=byId.get(id)
    for(const side of [0,1]){
       const kind=p.survey.roofTurns?.[side]?'roofTurns':'roofJoints',key=p.survey[kind]?.[side]
       if(!key)continue
       const q=byId.get(key),other=joints.get(key)
       assert.equal(q?.survey[kind]?.[1-side],id,id+' 옆 구간 불일치 '+key)
       if(side===0)continue
       if(kind==='roofTurns')turns++
       seams++
       // Any of the three distance levels may be active on either side.
       for(const profile of profiles)for(const next of other){
          const a=profile[side],b=next[1-side]
          check(a.length>=3&&b.length===a.length,p,'지붕 단면 '+key+' '+a.length+' / '+b.length)
          const err=Math.max(...a.map(x=>Math.min(...b.map(y=>dist(x,y)))))
          check(err<.003,p,'지붕 이음 '+key+' '+cap(err)+'m')
          checks++;worst=Math.max(worst,err)
       }
    }
 }
 // Count the instances actually emitted for the two sides of Gwanghwamun.
 const railings=[]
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
 const stonework=[]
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
 const report={railings,stonework,buildings:buildings.length,checked,totals,joinedRows:joints.size,throughGates:buildings.filter(b=>b.form==='inset'||(b.structure==='gate'&&b.survey?.sharedRoof)).length,sharedRoofs:shares.size,coveredCorners,seams,turns,checks,maxSeamErrorMM:cap(1000*worst),failures:Array.from(bad),notes,brackets,tablets,footings,residence}
 console.log(JSON.stringify({...report,brackets:brackets.length,tablets:tablets.length},null,2))
 mkdirSync('artifacts',{recursive:true})
 writeFileSync('artifacts/geometry.json',JSON.stringify(report,null,2)+'\n')
 assert.equal(checked,buildings.length*3)
 assert.equal(bad.size,0,'형상 오류')
}finally{material.dispose();await v.close()}
