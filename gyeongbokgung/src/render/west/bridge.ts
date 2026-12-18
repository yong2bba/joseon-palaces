import {type Building} from '../../plan'
import {bridge} from '../../sections'
import {Tex,paint as p,tint} from '../palette'
import {westLion,orb,fret,crossbeam} from '../carvings/west-bridge'
import {pedestal,shaft,goblin} from '../carvings/watergate'
import type {Brush} from '../brush'
import {vaults} from '../yeongje'
import {slabs} from '../bridge-deck'
import type {Level} from '../roofs'

const {PI,sin}=Math
const white=0xe2dbcf,grey=0xccc2af

function rail(g:Brush,b:Building,lod:Level,s:number){
 const {surface,length,width}=bridge(b),n=b.survey!.panels!
 const q=b.survey!.deck!,v=length/2-.213
 const x=s*(width-q.rail!)*.5,cut=lod===2?'near':'far'
 const at=(i:number)=>v*(2*i/n-1),post=(i:number)=>i===0||i===n?.431:.391
 const sill=(z:number)=>surface(z)+.012
 for(let i=0;i<=n;i++){
    const z=at(i),y=sill(z),w=post(i),end=!i?-1:i===n?1:0
    const h=end?.762:.79
    if(lod){
       g.part(shaft[cut],x,y,z,w,h,w,white)
       if(end){
          g.part(pedestal[cut],x,y+h-.003,z,.464,.302,.465,white)
          g.part(westLion[cut],x,y+h+.294,z,.247,.258,.368,white,Tex.White,1,1,end===1?.041:PI-.049)
       }else{
          g.part(orb[cut],x,y+h-.004,z,.431,.37,.432,white)
          g.part(crossbeam[cut],s*(width*.5+.104),y-.469,z,.474,.415,.583,
            tint(0x968065,1.02+.117*sin(i*7.168+s)),Tex.White,1,1,s*PI*.5)
       }
    }else g.pin(x,y+.502,z,w,1.004,w,white,Tex.Granite)
    if(i===n)continue
    const l=z+w*.5-.018,r=at(i+1)-post(i+1)*.5+.018,t=sill(r),u=sill(l)
    // Origin at deck level. The long axis of the pierced slab runs
    // along the handrail so both openings follow the same shallow camber.
    if(!lod)g.pin(x,(t+u)*.5+.39,(r+l)*.5,.221,.78,r-l,white,Tex.Granite)
    else g.stamp(fret[cut],[x,(t+u)/2,(r+l)/2],[0,t-u,r-l],[0,.782,0],[-1.844,0,0],white)
 }
}

export function* westernBridge(g:Brush,b:Building,lod:Level){
 const q=b.survey!.deck!,[diameter]=q.span!,r=diameter*.5,bottom=-q.waterDepth!-.279
 // The seven broad blocks turn around the opening. The sides below
 // the springing stay vertical. Keep the base beneath the water plane.
 const centre=r+.359
 vaults(g,b.width,-.226,lod,centre,q.spring!,r,b.depth*.497,true,
    {stones:7,overrun:0,thickness:.386,bottom})
 for(const s of [-1,1]){
    const v=s*b.width/2
    g.pin(v-s*.048,-.361,0,.096,.181,9.968,grey,Tex.Granite,.098,3.847)
    g.pin(v-s*.018,-.423,0,.077,.038,10.095,p.granite,Tex.Granite,.086,3.628)
    const X=v-.021*s
    g.quad([X,-1.524,-.157],[X,-1.524,.157],[X,-.462,.814],[X,-.462,-.814],grey,Tex.Granite,.68,.51)
    if(lod)g.part(lod===2?goblin.near:goblin.far,v-.013*s,-1.436,0,.753,.873,.153,0xd6cbbc,Tex.White,1,1,s*PI*.5)
    const t=q.spring!-.105
    g.pin(0,(bottom+t)/2,s*(centre-r)*.5,b.width+.004,t-bottom,centre-r,grey,Tex.Granite)
    g.pin(0,(bottom+t)/2,s*(centre+r+.172),b.width-.044,t-bottom,.344,grey,Tex.Granite)
 }
 slabs(g,b,lod)
 yield
 for(const k of [-1,1])rail(g,b,lod,k)
}
