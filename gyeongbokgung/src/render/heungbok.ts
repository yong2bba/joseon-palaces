import {span,type Building,type V3} from '../plan'
import {chamberFloor,facade,stepsById} from '../sections'
import type {Brush} from './brush'
import type {Level} from './roofs'
import {stair,wh} from './masonry'
import {paint as p,Tex,tint} from './paint'
import {wallPanel} from './stores'

const heartwood=0x965932,pine=0xb07443,honey=0xc7874d,deep=0x75442c,iron=0x3d3124
export const raisedRoom=(b:Building)=>b.form==='rearHall'||b.form==='rearWing'||b.form==='highLink'

// The stone footings under the two end maru and the elevated four-bay
// passage are visible all the way to the ground in KHS pictures 5763–7.
function post(g:Brush,x:number,z:number,bottom:number,top:number,w:number){
  const pt=(i:number,y:number,d:number):V3=>[x+[1,1,-1,-1][i]*d,y,z+[1,-1,-1,1][i]*d]
  for(let i=0;i<4;i++){
    const n=(i+1)%4
    g.quad(pt(i,bottom,w*.62),pt(n,bottom,w*.62),pt(n,top,w*.5),pt(i,top,w*.5),0xe2d7c6,Tex.Granite,.56,1.41,.792,1)
  }
  g.floor(x,top,z,w,w,p.stone,Tex.Granite,.61,.61)
}
export function rearBase(g:Brush,b:Building,lod:Level){
  const {bw,bd,r}=facade(b)
  if(b.form==='highLink'){
    for(const x of span(b.grid[0])){
       for(const s of [-1,1])post(g,x,s*b.depth*.5,0,r-.127,.367)
       if(lod)g.pin(x,r-.209,0,.24,.297,b.depth+.226,deep,Tex.Wood)
    }
    g.box(0,r-.132,0,bw,.268,bd,heartwood,Tex.Wood,bw*.521)
    if(lod){
      for(const s of [-1,1]){
         const z=s*b.depth*.5
         for(const y of [.113,.637])g.pin(0,y,z,b.width,.075,.109,deep,Tex.Wood)
         const n=Math.round(b.width/.236)
         for(let j=1;j<n;j++)g.pin(b.width*(j/n-.5),.376,z,.046,.514,.056,pine,Tex.Wood)
      }
    }
    return
  }
  const {width,low}=chamberFloor(b),main=b.form==='rearHall'
  if(main){
     g.box(0,low*.5,0,bw,low,bd,0xc8b9a5,Tex.Granite,bw/2.59)
     g.floor(0,low+.002,0,bw-.074,bd-.083,0xe0d2c4,Tex.BlackBrick,bw/3,bd/3)
     for(const s of [-1,1]){
        const x=b.width*.5*s,a=b.grid[0][0]
        for(const z of span(b.grid[1]))post(g,x,z,low,r+.425,.492)
        for(const z of [-b.depth*.5,b.depth*.5]){
           const l=x-s*a*.5-a/2
           g.box(l+a*.5,(low+r+.421)*.5,z,a,r+.421-low,.154,heartwood,Tex.Wood,2.75,1,.787,.937)
           if(!lod)continue
           for(let j=1;j<8;j++)g.pin(l+a*j/8,(low+r+.383)*.5,z+Math.sign(z)*.078,.018,r+.383-low,.017,deep)
           for(const y of [low+.293,r+.116])g.pin(l+a*.5,y,z,a,.102,.21,pine,Tex.Wood)
           for(const t of [-1,1])g.pin(l+a*.5+t*.086,r-.188,z+Math.sign(z)*.116,.112,.169,.053,iron)
        }
        const zs=span(b.grid[1])
        for(let j=1;j<zs.length;j++){
           const m=(zs[j]+zs[j-1])*.5,w=zs[j]-zs[j-1]
           g.box(x,(low+r+.407)*.5,m,.132,r+.407-low,w,0x9c5f38,Tex.Wood,.25,1,.754,.921)
           if(lod){
              for(const y of [low+.283,r+.127])g.pin(x+s*.09,y,m,.065,.083,w,pine,Tex.Wood)
              for(const t of [-1,1])g.pin(x+s*.123,r-.19,m+t*.092,.038,.136,.092,iron)
           }
        }
     }
  }
  const courses=lod?3:1
  for(let i=0;i<courses;i++){
     const h=(r-low)/courses
     g.box(0,low+(i+.5)*h,0,width,h-.003,bd,i===0?0xd0c2ad:0xe0d3bf,Tex.Granite,width*.431,h,.881,1,3)
  }
  g.floor(0,r,0,width,bd,p.slab,Tex.Granite,width*.392,bd*.63)
  g.floor(0,r+.007,0,width-.179,bd-.226,0xf4e6cd,Tex.BlackBrick,width/3,bd/3)
  if(lod)for(const flight of stepsById.get(b.id)!)stair(g,flight,lod)
  g.origin(b)
}

// Choeikgong (first-order wing bracket) in unpainted timber. The ends
// of the bo project above the curved arms at the column lines only.
export function woodenBrackets(g:Brush,b:Building,xs:number[],w:number,y:number,eave:number,c:number,lod:Level,skipEnds:boolean){
  const h=eave-y
  g.box(0,y-.067,0,w+c,.207,c+.045,heartwood,Tex.Wood,w*.579)
  g.box(0,y+h*.5,-.097,w+c,h,.22,deep,Tex.Wood,w*.498,1,.84,.772,3)
  if(!lod)return
  g.pin(0,y+h*.135,.117,w+c,.197,.218,pine,Tex.Wood,w*.724)
  g.pin(0,y+h*.635,.352,w+.618,.229,.317,pine,Tex.Wood,w*.426)
  g.pin(0,eave-.17,.568,w+.489,.19,.285,heartwood,Tex.Wood,w*.618)
  for(let i=0;i<xs.length;i++){
     if(skipEnds&&(i===0||i===xs.length-1))continue
     const x=xs[i]
     g.pin(x,y+h*.272,.188,.513,.291,.638,honey,Tex.Wood)
     g.pin(x,y+h*.519,.354,.352,.308,1.093,heartwood,Tex.Wood)
     if(lod===1)continue
     const side=b.form==='rearHall'?.997:.872
     const pts:V3[]=[[x,y+.107,.127],[x,y+.143,.503],[x,y+.241,side*.764],[x,y+.415,side]]
     for(let j=1;j<pts.length;j++)g.beam(pts[j-1],pts[j],.201,.146,pine,'cube',Tex.Wood)
     g.pin(x,y+h*.524,.912,.349,.271,.075,honey,Tex.Wood)
     g.pin(x,y+h*.676,.483,.839,.197,.493,honey,Tex.Wood)
     for(const s of [-1,1]){
        g.pin(x+.351*s,y+h*.746,.542,.225,.176,.242,heartwood,Tex.Wood)
        g.beam([x,y+h*.309,.225],[x+s*.458,y+h*.46,.246],.127,.132,pine,'cube',Tex.Wood)
     }
  }
}

function windowLeaf(g:Brush,l:number,r:number,y:number,hi:number,n:number,lod:Level,room=false){
  const width=r-l,x=(l+r)*.5,h=hi-y
  wallPanel(g,l,r,y,hi,-.077,pine,Tex.Wood,width*.763)
  const toe=y+(room?.326:.095)
  wallPanel(g,l+.105,r-.105,toe,hi-.058,-.052,0xffebc9,Tex.WarmScreen,n,1,.912)
  if(!lod)return
  for(const level of [y+.036,toe-.019,hi-.04])g.pin(x,level,.014,width,.097,.172,heartwood,Tex.Wood,width*.673)
  for(let j=1;j<n;j++)g.pin(l+width*j/n,(toe+hi)*.5,.01,.063,hi-toe,.123,honey,Tex.Wood)
  if(lod===2){
     for(let j=0;j<n;j++){
        const left=l+width*j/n,right=l+width*(j+1)/n
        if(room)g.pin((left+right)*.5,y+.169,-.002,right-left-.091,.142,.032,0xd9a46d,Tex.Wood)
        for(const k of [.169,.535,.84]){
           const t=toe+(hi-toe)*k
           g.pin((left+right)*.5,t,.025,right-left,.048,.086,heartwood,Tex.Wood)
           if(k!==.535)g.pin((left+right)*.5,t+.067,.021,right-left,.019,.077,heartwood)
        }
     }
     for(const s of [-1,1]){
        g.pin(x+s*.062,y+h*.579,.068,.062,.128,.046,iron)
        if(n>2)g.pin(x+s*width*.233,y+h*.294,.067,.037,.133,.021,iron)
     }
  }
}
export function rearFace(g:Brush,b:Building,xs:number[],side:number,base:number,crown:number,lod:Level){
  const range=b.form==='rearRange',main=b.form==='rearHall',link=b.form==='highLink'
  const n=xs.length-1,front=side===0
  const y=base+(link?.174:range?.209:.409),hi=crown-.189
  for(let i=0;i<n;i++){
     const l=xs[i],r=xs[i+1],w=r-l,mid=(l+r)*.5
     const left=main&&(side%2||i===0||i===n-1)
     if(range&&!front){
       const a=base+.829
       wallPanel(g,l,r,base,a,.054,0xd1c5af,Tex.Blocks,w*.342,.629)
       wallPanel(g,l,r,a,crown,.019,0xe1d4b9,Tex.Plaster,w*.892)
       if(lod)for(const t of [a,crown-.284])g.pin(mid,t,.072,w,.122,.094,deep,Tex.Wood)
       continue
     }
     wallPanel(g,l,r,base,y,-.03,left?pine:0xe3d8c4,left?Tex.Wood:Tex.Granite)
     wallPanel(g,l,r,hi,crown,.009,pine,Tex.Wood,w*.613)
     const room=b.survey?.rooms?.[i]
     if(range&&(room==='고'||room==='주')){
        wallPanel(g,l,r,y,hi,-.042,heartwood,Tex.Wood,w*1.615)
        if(lod){
           for(const h of [y+.33,hi-.328])g.pin(mid,h,.025,w,.091,.094,pine,Tex.Wood)
           for(const s of [-1,1])g.pin(mid+s*.079,(y+hi)*.5,.062,.068,.126,.046,iron)
        }
     }else if((main&&front&&i>=3&&i<=5)||(range&&room==='청')){
        const z=main?-4.01:-1.624
        g.box(mid,y-.073,z*.5,w,.147,-z,heartwood,Tex.Wood,1.4)
        g.floor(mid,y+.007,z*.5,w,-z,0xca955f,Tex.Maru,1.66,1.667)
        wallPanel(g,l,r,y,crown,z,0x775542,Tex.WarmScreen,4,1,.519)
        for(const k of [i,i+1])if(k===0||k===n||main&&(k===3||k===6)||range&&b.survey!.rooms![k===i?i-1:k]!=='청'){
           g.box(xs[k],(y+hi)*.5,z*.5,.089,hi-y,-z,deep,Tex.Wood)
        }
        if(lod){
           g.pin(mid,y-.047,.015,w,.131,.173,pine,Tex.Wood)
           for(const a of [l,r])g.pin(a,(y+hi)*.5,z+.186,.217,hi-y,.236,deep,Tex.Wood)
           if(lod===2){
             g.pin(mid,hi-.065,-.571,w-.057,.086,1.838,tint(honey,1.082),Tex.WarmScreen,4)
             for(const s of [-1,1])g.pin(mid+w*.279*s,hi+.098,.294,.019,.326,.026,iron)
           }
        }
     }else windowLeaf(g,l,r,y,hi,w>2.1?4:3,lod,!range)
  }
}
