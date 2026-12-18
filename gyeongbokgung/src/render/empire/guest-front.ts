import type {Building,Rect,V3} from '../../plan'
import type {Brush} from '../brush'
import type {Level} from '../roofs'
import {Tex} from '../palette'
import {stair} from '../masonry'
import {stepsById} from '../../sections'
import {edge,glass,plane,block} from './joinery'
import {bricks} from './balcony'
import {plumScreen,brickKey,brickLozenge} from '../carvings/guest-house'
import {tablet} from './rounded'

const {PI,max,sin,cos,round}=Math
const white=0xf2e3cf,shadow=0xae856d,iron=0x458877,frame=0x28756d,shade=0x244743
const red=0xff916b,black=0x999da1,brick=0xa85742,base=0xe9deca

export function stoneSteps(g:Brush,b:Building,lod:Level){
 const s=b.survey!.portico!,y=b.platform
 for(const rect of s.slabs){
    block(g,rect,-.334,y-.148,base,Tex.Blocks)
    block(g,rect,y-.148,y-.014,white,Tex.Granite,.046)
    const [l,t,r,f]=rect
    g.floor((l+r)*.5,y,(t+f)*.5,r-l,f-t,0xf4e7d3,Tex.SquarePaver,(r-l)*.676,(f-t)*.676)
 }
 for(const [x,t,r,z,h] of s.plinths!){
    g.box(0,h-.107,(t+z)/2,r*2,.214,z-t+.002,white,Tex.Granite,(r-x)*.51,.17,.893)
    if(lod){
       g.pin(0,h-.031,z,r*2+.041,.062,.034,0xfff2dc,Tex.Granite)
       for(const k of [-1,1])g.pin(k*r,h-.031,(t+z)/2,.034,.062,z-t,0xfff2dc,Tex.Granite)
    }
 }
 for(const q of stepsById.get(b.id)!.slice(1))stair(g,q,lod)
 g.origin(b)
}

// Two rings of masonry beneath each casement. The arch of the fanlight
// follows the outer arcade but is deeper in the reveal. Colour is inferred.
export function tallLight(g:Brush,lod:Level,x:number,y:number,w:number,entry=false,h=3.213,outer=false){
 const sill=entry?.021:outer?.872:.113
 const n=w<1.612?2:4,d=lod===2?16:8
 const pane=w/n,arch=w*.136,high=y+h,r=high+arch,cross=high-(outer?.197:.341)
 const p=(i:number,u:number,z:number):V3=>{
    const t=2*i/d-1
    return [x+t*(w*.5+u*.37),r+u-(arch+u*.327)*t*t,z]
 }
 const bottom=y+sill
 g.pin(x,(high+bottom)/2,.014,w,high-bottom,.053,shade,Tex.Wood)
 glass(g,x,bottom,.046,w,high-bottom,entry?0xa3a39b:0xd3cebe)
 for(let i=0;i<d;i++){
    const a=p(i,0,.048),b=p(i+1,0,.048)
    g.quad([a[0],high-.002,.048],[b[0],high-.002,.048],b,a,0xbdc7b4,Tex.Pane,.73/d,.092,1,1,.131+.73*i/d,.469)
    g.quad(p(i,0,.12),p(i+1,0,.12),p(i+1,.118,.12),p(i,.118,.12),frame,Tex.Wood,.13,.114)
    if(lod)g.quad(a,b,p(i+1,0,.12),p(i,0,.12),shade,Tex.Wood)
    if(outer){
       const c=i===d/2||i===d/2-1?white:brick
       g.quad(p(i,.118,.138),p(i+1,.118,.138),p(i+1,.345,.138),p(i,.345,.138),c,Tex.Granite,.128,.24)
       if(lod===2)g.beam(p(i,.12,.138),p(i,.345,.138),.014,.014,0xe3c29d)
    }
 }
 g.pin(x,cross,.092,w,.119,.117,frame,Tex.Wood)
 g.pin(x,bottom-.014,.106,w+.166,.125,.217,outer?white:frame,Tex.Wood)
 for(let i=0;i<=n;i++){
    const u=x+pane*(i-n/2),top=r-arch*(2*i/n-1)**2+.036
    g.pin(u,(top+bottom)*.5,.098,i===0||i===n?.124:.079,top-bottom,.113,frame,Tex.Wood)
    if(lod===2){
       g.pin(u,(bottom+cross)*.5,.161,.027,cross-bottom,.023,0x44867a,Tex.Post)
       if(i===0||i===n)g.pin(u+(i?.101:-.101),(bottom+top)*.5,.053,.094,top-bottom,.154,shade,Tex.Post)
    }
    if(i===n)break
    const panel=entry||!outer
    if(panel)g.pin(u+pane*.5,bottom+.354,.086,pane,.703,.083,frame,Tex.Wood)
    if(lod&&panel){
       const a=u+pane*.5
       g.pin(a,bottom+.333,.119,pane-.123,.495,.043,shade,Tex.Wood)
       g.pin(a,bottom+.333,.136,pane-.187,.428,.03,frame,Tex.Post)
       g.pin(a,bottom+.682,.132,pane,.062,.081,0x438a7a,Tex.Wood)
    }
 }
 if(entry&&lod)for(const k of [-1,1]){
    g.pin(x+k*.089,bottom+1.08,.16,.059,.286,.051,0xa5803b,Tex.Bronze)
    g.ball(x+k*.089,bottom+1.13,.231,.047,.054,.068,0xdeac4d,Tex.Bronze)
    g.pin(x+k*.082,bottom+.963,.174,.021,.067,.026,0x473728)
 }
}

export function lozenge(g:Brush,lod:Level,x:number,y:number,z:number,onDark:boolean,size=1,angle=0){
 if(lod)g.part(lod===2?brickLozenge.near:brickLozenge.far,x,y,z,size,size,1,onDark?red:black,Tex.White,1,1,angle)
}

function pier(g:Brush,q:Rect,low:number,h:number,lod:Level,short=false){
 const [x,z,w,d]=q
 const plan:Rect=[x-w*.5,z-d*.5,x+w*.5,z+d*.5]
 bricks(g,plan,low,.943,true,.043)
 g.pin(x,low+.041,z,w+.167,.081,d+.167,base,Tex.Granite)
 g.pin(x,low+.932,z,w+.145,.088,d+.145,shadow,Tex.Granite)
 if(!short){
    bricks(g,plan,low+.943,h-1.866)
    bricks(g,plan,low+h-.959,.952,true)
    bricks(g,plan,low+1.003,.117,false,.026)
    bricks(g,plan,low+h-1.31,.189,false,.029)
    bricks(g,plan,low+h-1.121,.127,false,.057)
    g.pin(x,low+h-.952,z,w+.203,.136,d+.203,white,Tex.Granite)
 }else g.pin(x,low+.989,z,w+.168,.129,d+.168,white,Tex.Granite)
 if(!lod)return
 g.pin(x,low+.988,z,w+.124,.027,d+.124,0xb49f84,Tex.Granite)
 for(let i=0;i<4;i++){
    const angle=PI*i/2
    const a=sin(angle)*(w/2+.009),b=cos(angle)*(d/2+.009)
    lozenge(g,lod,x+a+sin(angle)*.043,low+.477,z+b+cos(angle)*.043,true,1,angle)
    if(short)continue
    for(let j=0;j<3;j++)lozenge(g,lod,x+a,low+1.422+j*.658,z+b,false,.862,angle)
    lozenge(g,lod,x+a,low+h-.412,z+b,true,.832,angle)
 }
}

function screen(g:Brush,lod:Level,x:number,low:number,w:number,wide=false){
 g.pin(x,low+.968,0,w,.063,.093,iron,Tex.Iron)
 g.pin(x,low+.094,0,w,.061,.061,iron,Tex.Iron)
 if(!lod)return
 const n=wide?3:max(1,round(w/.795)),a=wide?(w-.557)/3:w/n
 g.pin(x,low+.999,0,w,.029,.111,0x6b9b83,Tex.Bronze)
 for(let j=0;j<n;j++){
    const k=x+(a+(wide?.2785:0))*(j+.5-n*.5)
    g.part(lod===2?plumScreen.near:plumScreen.far,k,low+.521,0,a/.92,.944,1,0xffffff)
    if(wide&&j){
       const u=k-(a+.2785)/2
       g.pin(u,low+.523,0,.03,.864,.046,iron,Tex.Iron)
       g.pin(u,low+.519,0,.304,.032,.036,iron,Tex.Iron)
       for(const d of [-1,1])for(const i of [-1,1]){
          g.beam([u+.142*d,low+.519,.005],[u-.142*d,low+.519+.419*i,.005],.019,.022,0x7fb399,'cube',Tex.Iron)
       }
    }
 }
}

export function guestArcade(g:Brush,b:Building,lod:Level,i:number){
 const s=b.survey!.portico!,p=s.posts,h=b.columnHeight,y=b.platform+i*h
 const front=p.slice(0,12),west=p.slice(12,18),east=p.slice(18,24),north=p.slice(24,31),porch=p.slice(31)
 g.origin(b)
 for(let j=0;j<p.length;j++){
    if(i&&j>=27&&j<31)continue
    pier(g,p[j],y,h,lod,i===1&&j>=31)
 }
 const row=(section:Rect[],gap:number[]=[],short=false,vents=true)=>{
    for(let j=1;j<section.length;j++){
       const [x,z,w]=section[j-1],[u,v,d]=section[j]
       const full=edge(g,b,[x,z,u,v]),span=full-(d+w)/2,middle=(w-d)*.25
       if(!short){
          const scale=Math.min(1,span*.502)
          if(!lod)g.pin(middle,y+h-.361,0,span,.723,.679,0x775041,Tex.Granite)
          else{
             g.part(lod===2?brickKey.near:brickKey.far,middle,y+h-.944,0,span/2.31,scale,.993,0xffffff)
             if(scale<1){
                const ht=.944*(1-scale)
                g.box(middle,y+h-.5*ht,0,span,ht,.684,0xfff4e8,Tex.EmpireHeader,span/1.26,ht/.66)
             }
          }
       }
       if(gap.includes(j-1))continue
       screen(g,lod,middle,y,span,section===porch&&j===2)
       if(vents&&!i&&lod){
          g.pin(0,.568,.409,.321,.291,.027,0x272424)
          if(lod===2)for(const u of [-1,0,1])g.pin(.086*u,.568,.426,.022,.283,.019,0x655e58,Tex.Iron)
       }
    }
 }
 row(front,[4,5,6])
 for(const k of [-1,1]){
    const v=k<0?porch[0]:porch[3]
    const a=k<0?front[4]:front[7]
    const x=a[0]+k*a[2]*-.5
    const length=edge(g,b,[x,a[1],v[0],a[1]])
    screen(g,lod,0,y,length)
    row([[v[0],a[1],v[2],v[3]],v],[],!!i,false)
    const end=k<0?front[0]:front[11]
    row([end,[end[0],15.121,.557,.558]],[],false,false)
 }
 row(porch,i?[]:[1],!!i,false)
 row(west,i?[]:[2])
 row(east,i?[]:[2])
 row(i?north.slice(0,3):north,i?[]:[0])
 if(!i)row([north[6],[north[6][0],-16.948,.659,.659]],[],false,false)
 row([north[0],[north[0][0],-15.317,.688,.688]],[],false,false)

 plane(g,b,0,15.399)
 for(let j=1;j<front.length;j++){
    const [x]=front[j-1],w=front[j][0]-x,door=!i&&j===6
    tallLight(g,lod,x+w*.5,y,w-.628,door,3.213,door)
 }
 if(!i)tablet(g,b,lod,0,y+3.266,.242,0x836956)
 g.origin(b)
}

