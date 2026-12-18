import type {Building,Rect} from '../../plan'
import {facade} from '../../sections'
import type {Brush} from '../brush'
import {Tex,paint as p} from '../palette'
import {platform,frontage} from '../timber'
import {overhang,roof,type Level} from '../roofs'
import {ashlar,block,casement,cornice,iron,light,limestone,oak,red,sash,slate,windows,zinc} from './joinery'
import {flue,hip} from './zinc'

// No inscription, crest or individual date is inferred for these gates.
export function ironGate(g:Brush,b:Building,lod:Level){
 const {width:w,platform:y}=b
 platform(g,b,lod)
 for(const side of [-1,1]){
    const u=side*w/2
    g.box(u,y+1.339,0,.512,2.678,.544,red,Tex.BrickRed,.516,3.613)
    g.pin(u,y+.27,0,.578,.54,.59,ashlar,Tex.Blocks)
    for(const t of [2.23,2.602,2.737])g.pin(u,y+t,0,.633,.112,.635,limestone,Tex.Granite)
    g.lathe(u,2.897,0,[[.348,0],[.234,.161],[.136,.188],[.127,.297],[.225,.348],[.121,.49],[.001,.522]],lod?12:6,light,Tex.Granite)
    const d=w*.5-.272,x=side*(w*.5-.276)
    for(const k of [.162,.383,1.729,1.958])g.pin(x,y+k,-.14,.087,.069,d,iron,Tex.Iron)
    for(let j=0,n=Math.round(d/.129);j<=n;j++){
       const v=j/n,l=d*(v-.5)-.14,h=2.086+.088*Math.cos(Math.PI*v)
       g.pin(x,y+h*.5,l,.037,h,.037,iron,Tex.Iron)
       if(lod)g.lathe(x,y+h,l,[[.024,-.047],[.052,.024],[.002,.16]],4,iron,Tex.Iron)
    }
 }
}

// Architects 529, fig. 9 and fig. 13. The former Marshal's office
// faces the gate across a strip of stone. Two narrow lower windows
// between each pair of upstairs lights. The entrance is inside.
function barracks(g:Brush,b:Building,lod:Level){
 const {platform:y,columnHeight:h,width:w,depth:d,height:t}=b
 const top=y+2*h,finish=0xd2c0a2,wood=0x4f4337
 const rect:Rect=[-w/2,-d/2,w/2,d/2]
 platform(g,b,lod)
 block(g,rect,y,top,finish,Tex.Plaster)
 g.pin(0,y+h,0,w+.128,.139,d+.127,ashlar,Tex.Granite)
 g.pin(0,top-.101,0,w+.113,.202,d+.116,wood,Tex.Wood)
 for(const j of [0,2]){
   frontage(g,b,w,d,j)
   for(let i=0;i<4;i++){
      const x=(i-1.5)*w/4
      casement(g,x,.01,y+h+1.109,.921,1.69,lod,wood,false,2,2,finish)
      for(const k of [-1,1]){
        const door=j===2&&k<0&&(i===1||i===3)
        casement(g,x+k*.965,.01,y+(door?.018:.907),door?1.437:1.04,door?2.558:1.612,lod,wood,door,2,2,finish)
      }
   }
   for(const x of [-.493,.493])g.pin(w*x,(top+y)/2,.028,.163,top-y,.086,ashlar,Tex.Granite)
   if(lod)for(const x of [-.241,.263])g.part('roll',w*x,(top+y)/2,.121,.109,top-y,.109,0x6f695c,Tex.Iron)
 }
 for(const j of [1,3]){
    frontage(g,b,w,d,j)
    g.tri([-d*.5,top-.02,0],[d*.5,top-.02,0],[0,t,.001],finish,Tex.Plaster)
    for(const k of [-1,1]){
       if(lod)g.beam([0,t,.027],[k*d/2,top,.027],.134,.113,wood,'cube',Tex.Wood)
       if(j===3)for(const level of [0,1])casement(g,k*1.453,.01,y+1.002+level*h,.938,1.59,lod,wood,false,2,3,finish)
    }
 }
 g.origin(b)
 hip(g,w+.66,d+.598,top,t,lod,slate,w+.66)
 for(const x of [-.482,-.219,.219,.482])flue(g,w*x,0,t-.649,t+1.108,.65,lod,0xc6a586)
}

// Tin and plank roofs of utility buildings, the glass link, two brick
// military offices left standing after 1904, and the square watch post.
export function office(g:Brush,b:Building,lod:Level){
 if(b.form==='barrack')return barracks(g,b,lod)
 const watch=b.form==='watch'
 const link=b.form==='glazed',wood=b.roof==='board',metal=b.roof==='metal'
 const tile=!metal&&!wood&&!watch
 const {width:w,depth:d,platform:y,stories:n}=b
 const q:Rect=[-w*.5,-d*.5,w*.5,d*.5]
 const {eave:e,lift}=facade(b)
 const top=watch?y+n*b.columnHeight:tile?e:b.height-Math.min(.813,.352*d)
 const h=(top-y)/n,brick=b.form==='brick'||b.form==='brickStore'
 const col=brick?red:watch?0xe6daca:link?oak:0xc5ad8a
 const tex=brick?Tex.BrickRed:link||wood?Tex.Wood:Tex.Plaster
 platform(g,b,lod)
 block(g,q,y,top,col,tex)
 if(watch)for(let i=1;i<=n;i++)cornice(g,q,y+h*i,.202,.21,ashlar,lod)
 for(let side=0;side<4;side++){
    const width=side%2?d:w
    const count=watch?2:Math.ceil(b.bays[side%2])
    frontage(g,b,w,d,side)
    for(let j=0;j<n;j++){
       if(lod||watch)windows(g,width,count,y+h*j,h,lod,brick||watch?sash:oak,
         side===0&&!j?Math.floor((count-1)/2):-1,brick||watch?limestone:0xab875f)
       if(lod&&!brick&&!watch){
          for(let i=0;i<=count;i++)g.pin((i/count-.5)*width,y+h*.5,0,.143,h,.141,p.darkwood,Tex.Wood)
          g.pin(0,top-.087,0,width+.185,.172,.184,p.darkwood,Tex.Wood)
       }
    }
 }
 g.origin(b)
 if(tile){
    const joined=b.survey?.roofJoints
    const e=joined?overhang(b):b.structure==='corridor'?.741:.763
    roof(g,b,{w,d,y:top,top:b.height+lift,e,natural:true,up:joined?0:.038},lod)
 }else{
    const e=watch?.574:.233
    hip(g,w+2*e,d+2*e,top,b.height,lod,wood?p.darkwood:watch?slate:zinc,watch?0:Math.max(w-d*.829,0),0,0,wood?.18:.416,wood)
    if(watch)flue(g,-w*.358,-d*.393,top,b.height-.219,.471,lod,ashlar)
 }
}
