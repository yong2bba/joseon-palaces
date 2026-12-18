import type {Brush} from '../brush'
import type {Level} from '../roofs'
import type {Building,Rect,V3} from '../../plan'
import {Tex} from '../palette'
import {wing,porchPost,vases,peony,mum,porchBat,twoDragons,porcelain,hue,lip,jade,pond} from '../carvings/green-porch'
import {plane} from './joinery'
const {PI,sin}=Math
const white=0xffffff,wood=Tex.Wood

function rail(g:Brush,x:number,y:number,w:number,h:number,d:number,c=hue,z=0){
 g.pin(x,y,z,w,h,d,c,wood,2*w,2*h)
}
function edging(g:Brush,x:number,y:number,w:number,h:number,r:number,c=lip){
 for(const k of [-1,1]){
    rail(g,x+k*(w-r)*.5,y,r,h,.074,c)
    rail(g,x,y+k*(h-r)*.5,w,r,.074,c)
 }
}
type Cut=typeof porchPost
function ornament(g:Brush,key:Cut,x:number,y:number,w:number,h:number,lod:Level){
 if(lod)g.part(lod===2?key.near:key.far,x,y,0,w,h,1,white)
}

function interval(g:Brush,w:number,y:number,main:boolean,side:boolean,lod:Level){
 const r=w*.5,over=y+3.035,join=main?w*.242:w*.228
 const along=r-join-.109
 rail(g,0,over+.153,w,.094,.183)
 rail(g,0,over-.12,w,.061,.125)
 if(!lod){
    rail(g,0,over,w,.182,.089,pond)
    for(const k of [-1,1])g.beam([k*(r-.082),y+2.536,0],[k*join,over-.114,0],.122,.093,hue)
    return
 }
 for(const s of [-1,1]){
    rail(g,s*join,over-.013,.043,.263,.114)
    const outer=s*(join+.5*along)
    edging(g,outer,over,along-.027,.192,.018)
    ornament(g,peony,outer,over,(along-.063)/.49,1.238,lod)
    const x=s*(r-.121)
    const curve=(t:number):V3=>[x+(s*join-x)*t,y+2.512+.416*t+.084*sin(PI*t),0]
    const m=lod===2?9:4
    for(let i=0;i<m;i++){
       const a=curve(i/m),b=curve((i+1)/m)
       g.beam(a,b,.111,.054,hue,'cube',wood)
       if(lod===2){
          g.beam([a[0],a[1]+.032,0],[b[0],b[1]+.032,0],.09,.013,lip,'cube',wood)
          g.beam([a[0],a[1]-.028,.043],[b[0],b[1]-.028,.043],.018,.015,jade,'wood')
       }
    }
    const wt=over-.155
    rail(g,x,wt-.152,.032,.365,.084,lip)
    rail(g,(x+s*join)*.5,wt,along-.022,.019,.081,lip)
    ornament(g,wing,x,wt,-s*along/.431,.978,lod)
    // A small turned drop below the mitre, with a separate return.
    const u=s*join
    g.lathe(u,over-.126,0,[[.003,-.161],[.019,-.142],[.009,-.121],[.042,-.104],[.045,-.076],[.03,-.055],
       [.048,-.05],[.048,-.022],[.029,-.01],[.031,.004]],lod===2?10:6,hue,wood)
    if(lod===2){
       const a=u-.19*s
       rail(g,a,wt-.032,.238,.039,.044,lip)
       g.ball(a,wt-.051,0,.064,.071,.071,0xf7cab0)
       for(const t of [-1,1])for(let j=0;j<3;j++){
          g.ball(a+t*(.024+.023*j),wt-.043+.011*j,.019,.033,.035,.057,j===2?pond:jade)
       }
       g.ball(a,wt-.047,.039,.046,.053,.026,0xffddcc)
       for(const t of [-1,1])g.beam([a+t*.013,wt-.044,0],[a+t*.101,wt-.024,0],.042,.026,jade,'wood')
    }
    if(main)continue
    rail(g,s*.136,over,.028,.226,.112)
    const center=(join+.132)*.5*s,dx=join-.169
    edging(g,center,over,dx,.192,.014)
    ornament(g,mum,center,over,(dx-.028)/.49,1.103,lod)
 }
 if(!main){
    edging(g,0,over,.237,.184,.016)
    ornament(g,porchBat,0,over+.012,1.039,1.228,lod)
 }else{
    edging(g,0,over,join*2-.033,.188,.014)
    ornament(g,side?porcelain:twoDragons,0,over,(join*2-.074),1.072,lod)
 }
}

export function apron(g:Brush,b:Building,lod:Level){
 const {posts}=b.survey!.portico!,y=b.platform
 g.origin(b)
 for(const [x,z] of posts){
    if(lod)g.part(lod===2?porchPost.near:porchPost.far,x,y,z,1,1,1,white)
    else {
       g.pin(x,y+.481,z,.243,.969,.243,jade)
       g.part('wood',x,y+1.72,z,.208,1.581,.208,jade)
       g.pin(x,y+2.39,z,.367,.242,.361,hue)
    }
 }
 const face=(line:Rect[],sign:number)=>{
    const last=line.length-1
    for(let i=0;i<=last;i++){
       const [x,z]=line[i]
       plane(g,b,x,z,sign*PI/2)
       const mid=y+2.864
       if(i&&i<last)rail(g,0,mid,.192,.673,.209,hue,-.024)
       else rail(g,0,mid,.195,.673,.195,hue)
       if(i&&i<last&&lod){
          for(const s of [-1,1]){
             rail(g,s*.083,mid,.018,.677,.021,0xe3a457,.083)
             rail(g,0,mid+s*.328,.18,.017,.022,0xe3a457,.083)
          }
          rail(g,0,mid,.146,.627,.036,0x382320,.072)
          g.part(lod===2?vases[(i+sign+4)%4].near:vases[(i+sign+4)%4].far,0,mid,.107,1.03,1.074,1,white)
       }
       if(i===last)continue
       const [r,t]=line[i+1]
       plane(g,b,(x+r)*.5,(z+t)*.5,sign*PI/2)
       interval(g,Math.hypot(r-x,t-z),y,i===(last-1)/2,!!sign,lod)
    }
 }
 face(posts.slice(0,8),0)
 face([...posts.slice(8,13),posts[0]],-1)
 face([...posts.slice(13),posts[7]],1)
 g.origin(b)
}

