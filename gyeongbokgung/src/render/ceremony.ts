import type {Ramp} from '../sections'
import type {Brush} from './brush'
import {paint as p,Tex} from './palette'
import type {Level} from './roofs'
import {stair} from './masonry'
import {treads} from './treads'
import {plainCheek} from './carvings/side-cheek'
import {mjSide} from './carvings/myeong-steps'
import {jaw} from './carvings/threshold'
import {bookScroll} from './carvings/library-stone'
import {sides} from './carvings/donggwol-stairs'

// Setting-out is shared with the swept walker. Heights are relative to
// the hall's approach. One flight is not necessarily at ground level.
export function ceremonialStair(g:Brush,s:Ramp,lod:Level){
 if(!s.stone||!lod)return stair(g,s,lod)
 const {top,bottom,n,inner,border,panel,style,edge,h,posts,near,myeong,lane}=treads(g,s,lod)
 for(const {x,w:span} of posts){
    if(style==='munjeong'){
       const d=s.length-.091
       g.pin(x,bottom+h*.5,d*.5,span+.032,h,d+.064,p.slab,Tex.Granite)
       g.part(near?plainCheek.near:plainCheek.far,x,bottom+h-.015,d*.5,span,top-bottom-h+.037,d,p.stone)
       continue
    }
    if(style==='juham'){
       const hand=Math.sign(x)
       g.part(near?bookScroll.near:bookScroll.far,x,bottom+h,0,hand*span/.345,(top-bottom-h)/1.208,1,p.stone)
       continue
    }
    const outer=inner?Math.abs(x)>inner[0]+inner[1]*.5:Math.abs(x)>lane+border*.6
    if(myeong){
       mjSide(g,outer,x,bottom,span,top-bottom,panel![0]==='upper',near)
       continue
    }
    const entrance=style==='head',rolled=style==='roll'
    const seat=entrance?4:rolled?3:outer&&panel?1:2,y=bottom+seat*h
    const foot=edge(n-seat+1),l=edge(n-seat)+.053
    for(let j=0;j<seat;j++){
       const length=edge(n-j)
       g.pin(x,bottom+(j+.5)*h-.004,length*.5,span+.009,h-.004,length,p.slab,Tex.Granite,.637,.489)
    }
    const piece=sides[style==='injeong'?'slope':style==='arc'||entrance||rolled?'arc':Math.sin(s.angle)<0?'ribbon':'lotus']
    const length=panel?Math.max(.71,foot-.249):entrance||rolled?l+.052:l+.228
    g.part(near?piece.near:piece.far,x,y-.008,length*.5-.003,span,top-y+.029,length,p.stone)
    if(entrance){
       g.part(near?jaw.near:jaw.far,x,y-.123,length+.035,.521,.47,.398,0xddd2bd)
    }else if(rolled){
       // The flank stones end in a volute, distinct from the paired
       // masks facing the south court. Cut the returning lip on both faces.
       const z=length-.014,level=y+.084
       g.beam([x-span*.54,level,z],[x+span*.54,level,z],.331,.331,p.stone,'roll',Tex.Granite)
       for(const k of [-1,1]){
          const u=x+k*span*.549
          const trace=(t:number):[number,number,number]=>{
             const a=Math.PI*(.74-t*2.779),r=.199-.165*t
             return [u,level+r*Math.sin(a),z+r*Math.cos(a)]
          }
          const n=near?31:15
          for(let j=0;j<n;j++)g.beam(trace(j/n),trace((j+1)/n),.044,.047,0xb8ab93,'roll',Tex.Granite)
       }
    }else if(panel){
       const depth=outer?.381:.354
       g.part(near?jaw.near:jaw.far,x,y-.005,foot-.478*depth,span+.029,outer?.346:.311,depth,0xded2bd)
    }
 }
}
