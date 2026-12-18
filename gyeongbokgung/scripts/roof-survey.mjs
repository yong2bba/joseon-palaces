// Read the output vertices of the same architecture generator as the game.
// Run in Vite SSR, without WebGL. No new footprint is fitted to the OSM outline.
import {select} from './palace.mjs'
import {createServer} from 'vite'
import assert from 'node:assert/strict'

function hull(pts){
 const points=pts.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1])
 const scan=p=>{
   const out=[]
   for(const [x,y] of p){
     while(out.length>1){
       const [u,v]=out.at(-2),[a,b]=out.at(-1)
       if((x-u)*(b-v)<(y-v)*(a-u)-1e-9)break
       out.pop()
     }
     out.push([x,y])
   }
   out.pop()
   return out
 }
 return [...scan(points),...scan(points.reverse())]
}

export async function measureRoofs(surveys){
 const server=await createServer({appType:'custom',server:{middlewareMode:true,watch:null,hmr:false,ws:false,preTransformRequests:false}})
 try{
    await select(server)
    const {known,local,buildings}=await server.ssrLoadModule('/src/plan.ts')
    const {Tex}=await server.ssrLoadModule('/src/render/paint.ts')
    const {Brush}=await server.ssrLoadModule('/src/render/brush.ts')
    const {build}=await server.ssrLoadModule('/src/render/architecture.ts')
    // A few named OSM ways wrap an entire compound or an L-shaped group.
    // Publish the grouping as well as the individual measurements.
    const groups={
      자경전:['자경전','복안당','협경당','청연루'],
      장안당:['장안당','정화당','추수부용루'],
      곤녕합:['곤녕합','정시합','옥호루','곤녕합 서복도'],
      집옥재:['팔우정','집옥재','협길당','협길당 동익'],
      흥복전:['흥복전','흥복전 침방'],
      함화당:['함화당','함화당 서익','함화당 동익'],
      집경당:['집경당','집경당 서익','집경당 북익']
    }
    for(const q of buildings){
       const main=['hall','gate','service','tower','pavilion','corridor'].includes(q.structure)
       if(!main||q.form==='arch'||q.survey?.shaftRadius)continue
       const dim=q.form==='corner'?q.survey.upper:[q.width,q.depth]
       for(const [i,arr] of q.grid.entries()){
         const len=arr.reduce((a,b)=>a+b,0)
         assert(arr.every(a=>a>0)&&Math.abs(len-dim[i])<=.00051*arr.length+.001,q.id+' 주열 길이 '+len+' / '+dim[i])
         assert.equal(arr.length,Math.ceil(q.bays[i]),q.id+' 기둥 간격 개수')
       }
    }
    return surveys.map(({n,b,outline,selected})=>{
       const group=selected||groups[n]||[n]
       const target=known(b.id)
       const profiles=[],colLines=[]
       let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity
       class Tape extends Brush{
         points=[]
         vertex(point,normal,col,material,...rest){
            if(material===Tex.Roof){
              const [x,,z]=this.place(point)
              const [u,v]=local(target,x,z)
              this.points.push([u,v])
              x0=Math.min(x0,u);x1=Math.max(x1,u)
              z0=Math.min(z0,v);z1=Math.max(z1,v)
            }
            return super.vertex(point,normal,col,material,...rest)
         }
       }
       for(const id of group){
          const q=known(id),tape=new Tape()
          colLines.push(q.footprint.map(([x,z])=>local(target,x,z)))
          build(tape,q,2)
          if(tape.points.length)profiles.push(hull(tape.points))
       }
       const size=[x1-x0,z1-z0]
       assert(size.every(q=>q>0&&q<110),n+' 지붕 꼭짓점')
       return {n,group,size,outline,profiles,colLines,middle:[(x0+x1)*.5,(z0+z1)*.5],err:size.map((a,i)=>(a/outline[i]-1)*100)}
    })
 }finally{await server.close()}
}
