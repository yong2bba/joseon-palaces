import {hash,random,type Building} from '../plan'
import {onggi} from './carvings/onggi'
import type {Brush} from './brush'
import {Tex,paint as p,tint} from './paint'
import type {Level} from './roofs'
import {wallPanel} from './stores'

const cream=0xfff2d8,anise=0x447661,clay=0xb64c3b,wood=0x844135,earth=0x926741
const iron=0x393a3a

// Serving tools are behind the column line. Open bays still end at
// the platform: there is no doorway into the working rooms.
function smallTable(g:Brush,x:number,y:number,z:number,width:number,color:number,lod:Level){
   g.pin(x,y+.292,z,width,.057,.548,color,Tex.Wood)
   for(const dx of [-1,1]){
      for(const dz of [-1,1])g.pin(x+dx*(width*.5-.083),y+.142,z+dz*.195,.049,.269,.058,color,Tex.Wood)
      if(lod===2)g.pin(x,y+.235,z+dx*.213,width-.169,.087,.063,color,Tex.Wood)
   }
   if(lod===2)for(const dz of [-1,1])g.pin(x,y+.346,z+dz*.261,width,.054,.027,color,Tex.Wood)
}
function bowls(g:Brush,x:number,y:number,z:number,n:number,k:number,lod:Level){
   const pale=0xf3f3de,bronze=0xd2b172
   for(let j=0;j<n;j++){
      const u=x+(j-(n-1)*.5)*.203
      const color=j%3===1?bronze:pale
      g.lathe(u,y,z,[[.042,0],[.046,.014],[.075,.054],[.086,.084],[.077,.091],[.022,.034],[0,.033]],9,color,Tex.Glaze)
      if(lod===2){
         if(k%2===j%2)g.lathe(u,y,z,[[.084,.088],[.075,.109],[.019,.119],[.017,.121],[.018,.134],[0,.134]],11,color,Tex.Glaze)
         else g.ball(u,y+.078,z,.134,.053,.134,k%2?0xf9eccf:0x8a642c)
      }
   }
}
function pot(g:Brush,x:number,y:number,z:number,r:number,lod:Level){
  const n=lod===2?16:9
  g.lathe(x,y,z,[[r*.932,-.04],[r,.025],[r,.104],[r*.89,.113],[r*.884,.167],[r*.64,.179],[0,.179]],n,iron,Tex.Granite)
  g.lathe(x,y,z,[[r*.979,.142],[r,.184],[r*.48,.245],[r*.17,.251],[r*.12,.286],[r*.13,.321],[0,.321]],n,0x494b49,Tex.Granite)
  if(lod===2)for(const dir of [-1,1])g.pin(x+r*.98*dir,y+.079,z,.124,.044,.205,0x333537)
}
function hearth(g:Brush,x:number,y:number,w:number,seed:number,lod:Level){
  const depth=-1.013
  g.box(x,y+.339,depth,w-.17,.686,.817,0xdbc7b4,Tex.Blocks,w/2,.71,.668,.93)
  g.pin(x,y+.661,depth,w-.119,.074,.886,0x84776b,Tex.Granite,1,.5)
  for(const s of [-1,1]){
    const a=x+s*w*.215
    wallPanel(g,a-.212,a+.212,y+.093,y+.443,-.601,0x211a19)
    pot(g,a,y+.702,depth,.288+((s+seed)%2?.047:-.02),lod)
    if(lod===2){
      for(const m of [-1,1])g.pin(a+m*.241,y+.268,-.578,.069,.39,.111,p.umber,Tex.Blocks)
      g.pin(a,y+.452,-.55,.553,.076,.151,0x866047,Tex.Blocks)
      for(let j=0;j<3;j++)g.beam([a-.11+.108*j,y+.165,-.654],[a-.13+.13*j,y+.112,-.34-.064*j],.094,.103,j===1?earth:0x755039,'wood',Tex.Wood)
    }
  }
  g.pin(x,y+1.574,-1.801,w-.291,.079,.324,earth,Tex.Wood)
  if(lod===2){
    bowls(g,x-.37,y+1.616,-1.789,3,seed,lod)
    onggi(g,x+.427,y+1.614,-1.778,.253,.338,0x74422c,true)
    for(const k of [-1,1])g.pin(x+k*.321*w,y+1.464,-1.807,.089,.143,.213,p.darkwood)
  }
}

function furnished(g:Brush,b:Building,x:number,y:number,w:number,j:number,seed:number,lod:Level){
  const main=b.form==='kitchen',sweets=b.id==='복회당'
  const dice=random((seed+257*j)>>>0)
  const active=main||dice()<.4
  if(lod===2&&active){
    g.pin(x,y+.019,-1.221,w*.807,.034,1.55,0xe4bc7d,Tex.Straw,1.87,1.77)
  }
  if(!active)return
  const set=j%2===0||!main
  if(set){
    const z=-.854
    smallTable(g,x,y+.03,z,w*.515,j%4===0?0x822c27:0x634029,lod)
    bowls(g,x,y+.352,z+.109,4,j,lod)
    if(lod===2)bowls(g,x+.104,y+.352,z-.101,3,j+1,lod)
    return
  }
  if(sweets&&lod===2){
     for(let k=-1;k<=1;k++){
       const u=x+k*.509
       g.pin(u,y+.075,-.941,.455,.078,.624,0x7a271f,Tex.Wood)
       for(let a=0;a<4;a++)for(let c=0;c<3;c++)
         g.ball(u+(c-1)*.133,y+.141,-.941+(a-1.5)*.141,.127,.117,.134,k===1?0xd5ae54:k===-1?0xced3a7:0xfff4ec)
     }
  }else{
     for(let k=0;k<3;k++){
       const size=.344+dice()*.272
       onggi(g,x-.57+k*.538,y+.034,-1.276+dice()*.593,size*.76,size,tint(0x85503c,.63+dice()*.647),lod===2)
     }
     if(lod===2){
       g.lathe(x+.513,y+.035,-.453,[[0,0],[.12,0],[.239,.129],[.229,.146],[.103,.024],[0,.021]],14,0xf7d785,Tex.Straw)
       for(let j=0;j<6;j++)g.ball(x+.513+Math.cos(j*1.047)*.103,y+.136,-.455+Math.sin(j*1.047)*.091,.111,.103,.094,j%2?0xf1c15e:0xb64834)
     }
  }
}

// 北闕圖形 marks the room uses in the three permanent kitchens. The
// banquet sheds have unmarked grids. Their uses and all fittings are
// conjectural, informed by the two sets of 2015 restoration photos.
export function kitchenFront(g:Brush,b:Building,xs:number[],side:number,y:number,top:number,lod:Level){
   const rooms=b.survey!.rooms!,n=xs.length-1
   const main=b.form==='kitchen',front=side===0,back=side===2
   const primary=b.survey?.cookhouse
   const seed=hash(b.id)
   const tip=y+.238,high=top-.334,h=top-y
   const z=-Math.min(b.depth-.224,main?3.47:2.17)
   for(let j=0;j<n;j++){
      const left=xs[j],right=xs[j+1],w=right-left,x=(right+left)*.5
      const room=rooms[j],open=front&&(room==='청'||room==='주')&&(!main||j>0&&j<n-1)
      if(!front){
         const sill=y+h*.483
         const k=w*.263
         const pl=y+h*.348
         wallPanel(g,left,right,y,pl,.059,0xdacbb9,Tex.Blocks,w/3.238,.658)
         wallPanel(g,left,right,pl,sill,.059,0xd1c1ad,Tex.Brick,w/1.937,.471)
         wallPanel(g,left,right,sill,top,-.039,clay,Tex.Wood,w/1.218)
         if(back||!primary){
            wallPanel(g,x-k,x+k,sill+.07,high-.026,-.015,cream,Tex.Lattice,1.01)
            if(lod)for(const u of [-k,0,k])g.pin(x+u,(sill+high)*.5,.019,.063,high-sill,.074,anise,Tex.Wood)
         }
         if(lod)for(const u of [sill,high])g.pin(x,u,.042,w,.099,.164,p.red2,Tex.Wood)
         if(lod===2)for(const s of [-1,1]){
            const u=left+w*.145*(s===1?5.91:1),ww=w*.141
            for(const v of [-.5,.5])g.pin(u+v*ww,(sill+high)*.5,-.026,.021,high-sill-.143,.05,cream)
            for(const v of [sill+.077,high-.077])g.pin(u,v,-.026,ww,.018,.051,cream)
         }
         continue
      }
      const cook=room==='주'
      if(open){
         const floor=cook?y+.018:tip
         const screen=cook?0xd2b696:0xc8c4ab
         wallPanel(g,left,right,floor,top,z,screen,cook?Tex.Plaster:Tex.ShrineLeaf,cook?1:4,1,.587)
         g.box(x,y+(floor-y)*.5,z*.5,w,floor-y,-z,cook?0x918579:earth,cook?Tex.Paving:Tex.Wood,w/1.456)
         g.box(x,(high+top)*.5,z*.5,w,top-high,-z+.034,wood,Tex.Wood,w*.629,1,.644,.828)
         for(const k of [j,j+1])if(k===0||k===n||rooms[k-1]!==rooms[k]||main&&(k===1||k===n-1)){
            const a=xs[k]
            g.box(a,y+h*.5,z*.5,.122,h,-z+.113,0xe1c4a0,Tex.Plaster,1,1,.69,.736)
            if(lod)for(const v of [high-.04,floor+.147])g.pin(a,v,z*.5,.176,.147,-z+.141,p.red2,Tex.Wood)
         }
         if(lod){
            for(const u of [left,right])g.pin(u,y+h*.5,z+.029,.174,h,.173,p.red2)
            if(cook)hearth(g,x,floor,w,seed+j,lod)
            else if(!primary||main||lod===2)furnished(g,b,x,floor,w,j,seed,lod)
            if(!cook){
               g.pin(x,floor-.09,.068,w,.186,.132,p.red2,Tex.Wood)
               g.pin(x,floor-.008,.103,w,.048,.177,earth,Tex.Wood)
            }
            if(lod===2){
               for(const v of [z+.25,-.759])g.pin(x,high-.019,v,w,.138,.119,p.deep,Tex.Wood)
               if(!cook)for(const s of [-1,1]){
                  g.pin(x+s*w*.212,high-.072,-.598,w*.408,.076,1.603,0xf7ead1,Tex.ShrineLeaf,2)
                  g.pin(x+s*w*.212,high-.077,.21,w*.417,.102,.075,p.green,Tex.Wood)
                  g.pin(x+s*w*.276,high+.127,.218,.021,.475,.028,p.gold)
               }
            }
         }
      }else{
         const offset=main&&j>0&&j<n-1?(b.id==='난지당'?-1.214:-.472):-.067
         const store=room==='고'||cook
         const k=store?.144:main?.12:.218
         wallPanel(g,left,right,y,tip,offset-.062,p.granite,Tex.Blocks,w,.42)
         wallPanel(g,left,right,tip,top,offset-.032,store?0xa74434:0xa14c3f,Tex.Wood,w*.976)
         wallPanel(g,left+k,right-k,store?tip:tip+.087,high,offset,store?0x90b286:0xf9f2d7,store?Tex.Door:Tex.Screen,store?1:2)
         if(main&&offset<-.186){
            g.pin(x,tip-.089,(offset+.103)*.5,w,.187,.154-offset,wood,Tex.Wood)
            g.floor(x,tip+.017,(offset+.103)*.5,w,.154-offset,0xad7f58,Tex.Wood,2.3)
            for(const v of [left,right]){
               g.box(v,y+h*.5,offset*.5,.129,h,-offset+.03,0xb8614f,Tex.Wood)
               if(lod)g.pin(v,y+h*.5,offset,.185,h,.231,p.red2)
            }
         }
         if(lod){
            for(const u of [left+k,x,right-k])g.pin(u,(tip+high)*.5,offset+.019,.069,high-tip,.091,anise,Tex.Wood)
            for(const v of [tip,high])g.pin(x,v,offset+.052,w,.103,.147,p.red2,Tex.Wood)
            if(lod===2)for(const s of [-1,1])g.ball(x+s*.082,tip+.754,offset+.111,.074,.103,.037,iron)
         }
      }
      if(lod)g.pin(x,high+.129,.021,w,.191,.186,p.red2,Tex.Wood,w*.517)
   }
}

// Plan 16 of the excavation report. The 1.20 m inner diameter and
// 0.60 m rim are distinct from the full 4 m diameter of the drain.
export function kitchenWell(g:Brush,r:number,h:number,extent:number){
  const d=extent/2,seed=random(1912)
  type Point=[number,number,number]
  const at=(theta:number,k:number,y:number):Point=>[Math.sin(theta)*k,y,Math.cos(theta)*k]
  const ring=(a:number,b:number,bottom:number,top:number,n:number,offset:number,color:number)=>{
    for(let j=0;j<n;j++){
      const l=offset+j*Math.PI*2/n+.005,r=offset+(j+1)*Math.PI*2/n-.005
      const h=top-.006*seed(),tone=tint(color,.89+.194*seed())
      const profile=[[b,bottom],[b,h-.018],[b-.018,h],[a+.015,h],[a,h-.015],[a,bottom]]
      for(let i=0;i<profile.length-1;i++){
        const [d,y]=profile[i],[f,w]=profile[i+1]
        const p=at(l,d,y),q=at(r,d,y),u=at(r,f,w),v=at(l,f,w)
        const cut=i===1||i===3
        g.quad(p,q,u,v,cut?tint(tone,1.08):tone,Tex.Granite,.653,.71,cut?.941:i===0?.763:1,i===4?.645:1)
      }
    }
  }
  g.lathe(0,0,0,[[0,.011],[d-.04,.011],[d-.04,.023],[0,.023]],32,0x483f2e,Tex.Granite)
  ring(d-.263,d,0,.071,27,.1,0xb8ab97)
  ring(r+.342,d-.728,.003,.098,17,.3,0xbfb095)
  g.lathe(0,0,0,[[r+.262,.016],[r+.262,h-.023],[r+.024,h-.023],[r+.024,.01]],32,0x5d5447,Tex.Granite)
  ring(r,r+.373,.018,h/2,8,.014,0xb9b19c)
  ring(r,r+.375,h/2-.007,h,8,.404,0xd5ccba)
  g.lathe(0,0,0,[[r+.011,.059],[0,.059]],16,0x122c2a,Tex.Glaze)
  g.lathe(0,0,0,[[d-.255,.034],[d-.74,.034]],32,0x93836d,Tex.Earth)
}
