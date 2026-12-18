import type {Building} from '../../plan'
import {bridge,raisedSpan} from '../../sections'
import type {Brush} from '../brush'
import {paint as p,tint,Tex} from '../palette'
import type {Level} from '../roofs'
import {vaults} from '../yeongje'
import {octagonal} from '../carvings/bridge-rail'
import {jewelKnob,waist} from '../carvings/pearl'

const {sin,PI}=Math

// The width on the old plan is divided into two outer files and a
// raised centre. Two long flags side-by-side within a pair of kerbs.
function deck(g:Brush,b:Building,lod:Level){
 const {surface,length:d,lift}=bridge(b),w=b.width/2,a=raisedSpan(b)/2
 const rail=b.survey!.deck!.rail!
 const curb=.323,n=lod===2?14:lod?8:4
 const strip=(x:number,width:number,z:number,t:number,off:number,h:number,c:number)=>{
    const u=surface(z),v=surface(t)
    g.stamp('cube',[x,(u+v-h)*.5+off,(z+t)*.5],[width,0,0],[0,h,0],[0,v-u,t-z],c,Tex.Granite,width*.489,(t-z)*.446)
 }
 for(let i=0;i<n;i++){
    const l=d*(i/n-.5),r=l+d/n
    strip(0,2*(w-rail)+.041,l,r,-.017,.368,0x958b77)
    for(const s of [-1,1]){
       const v=w-a-rail
       strip((a+v/2)*s,v-.014,l+.004,r-.004,.002,.241,tint(0xd7ccbb,.951+.038*sin(i*3.261+s)))
       strip(s*(a-curb)/2,a-curb-.011,l+.006,r-.006,lift,.27,tint(0xe2d9ca,.959+.035*sin(i*4.524-s)))
       strip(s*(a-curb/2),curb-.012,l+.003,r-.003,lift+.002,.285,0xddcfb3)
    }
 }
 for(const side of [-1,1]){
    const n=lod?6:2
    for(let i=0;i<n;i++){
       const l=d*(i/n-.5)
       strip(side*(w-rail/2),rail+.016,l+.005,l+d/n-.005,.124,.396,tint(p.stone,.951+.037*sin(i*7.25)))
    }
 }
}

function railing(g:Brush,b:Building,side:number,lod:Level){
 const {length:d,width:w,surface}=bridge(b)
 const end=d/2-.208,range=lod===2?'near':'far'
 const x=side*(w-b.survey!.deck!.rail!)/2
 const foot=(z:number)=>surface(z)+.119
 for(const sign of [-1,1]){
    const v=sign*end
    g.part(jewelKnob[range],x,foot(v),v,.463,1.457,.458,p.stone)
 }
 for(let j=0;j<=8;j++){
    const z=(j-4)*end/4,k=j===0?1:j===8?-1:0
    const h=.574
    // Two partial supports abut the newels, with seven full blocks.
    g.part(waist[range],x,foot(z)-.003,z+k*.192,k?.322:.585,h,.298,
       tint(0xd4cbb9,.937+.052*sin(5.72*j-side)),Tex.White,1,1,PI*.5)
    if(j===8||j%2)continue
    const u=z+(k?.15:0),v=z+end/2-(j===6?.15:0)-.009
    g.beam([x,foot(u)+.651,u],[x,foot(v)+.651,v],.179,.179,p.stone,octagonal,Tex.Granite,.154,.973)
 }
}

export function* deoksuBridge(g:Brush,b:Building,lod:Level){
 const q=b.survey!.deck!,[span,rise]=q.span!
 // Table 06 of Okcheongyo, citing the 1993 study. Circular segment
 // through two springing points and a crown 450 mm above the chord.
 const radius=(span**2*.25+rise**2)/(2*rise)
 const y=q.spring!+rise-radius
 vaults(g,b.width,-.241,lod,1.311,y,radius,3.574,true,
     {stones:5,overrun:Math.asin((rise-radius)/radius),thickness:.393})
 deck(g,b,lod)
 yield
 for(const side of [-1,1])railing(g,b,side,lod)
}
