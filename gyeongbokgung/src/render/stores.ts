import {hash,random,type Building} from '../plan'
import type {Brush} from './brush'
import {paint as p,Tex,tint} from './paint'
import type {Level} from './roofs'

// All coordinates are relative to the face in question. The large
// carriage doors face the yard. Only the other three sides have vents.
const pine=0x946345,light=0xb38157,walnut=0x68442e,dark=0x493020,iron=0x39352d
export function wallPanel(g:Brush,l:number,r:number,y:number,h:number,z:number,c:number,t=Tex.Wood,u=1,v=1,ao=.883){
  if(r>l&&h>y)g.quad([l,y,z],[r,y,z],[r,h,z],[l,h,z],c,t,u,v,1,ao)
}
function plankDoors(g:Brush,l:number,r:number,y:number,top:number,lod:Level,seed:number){
  const w=r-l,h=top-y,mid=(l+r)*.5
  wallPanel(g,l,r,y,top,-.077,walnut,Tex.Wood,w*1.43)
  if(!lod)return
  const gap=.084,pair=(w-gap*2)*.5,n=Math.max(3,Math.ceil(pair/.29))
  const u=pair/n
  for(const s of [-1,1]){
     const x=mid+pair*.5*s
     if(lod===2){
       const dice=random((seed+s*8237)>>>0)
       for(let j=0;j<n;j++){
          const a=mid+s*j*u
          g.pin(a+s*u*.5,y+h*.494,-.031,u-.017,h-.142,.077,tint(pine,.868+.235*dice()),Tex.Wood,.833,1.51)
       }
     }else wallPanel(g,x-pair/2,x+pair/2,y+.068,top-.114,-.026,pine,Tex.Wood,n)
     g.pin(mid+s*.045,y+h*.5,.046,.079,h-.093,.097,dark,Tex.Wood)
     g.pin(x,top-.149,.036,pair-.047,.129,.114,walnut,Tex.Wood)
     for(const yy of [y+.223,y+.514*h,top-.379]){
        g.pin(x,yy,.022,pair-.049,.104,.109,walnut,Tex.Wood)
        if(lod===2){
           const k=mid+s*(pair-.228)
           g.pin(k,yy,.091,.511,.072,.036,iron)
           for(let j=1;j<4;j++)g.ball(k+s*(.275-j*.128),yy,.115,.033,.033,.021,0x776a54)
        }
     }
     if(lod===2){
        const v=y+.415*h,k=mid+s*.161
        g.pin(k,v,.058,.114,.193,.049,iron)
        g.ball(k,v,.159,.1,.096,.102,0x705b36)
        for(const a of [-1,1])g.pin(k+a*.074,v-.05,.121,.016,.16,.024,iron)
        g.pin(k,v-.129,.121,.156,.021,.028,iron)
     }
  }
}
export function storeFace(g:Brush,b:Building,xs:number[],side:number,y:number,top:number,lod:Level){
  const high=top-.241,mid=y+(top-y)*.519
  const seed=hash(b.id)*73
  for(let j=0;j<xs.length-1;j++){
    const l=xs[j],r=xs[j+1],x=(l+r)/2,w=r-l
    const door=side===0&&(b.form==='carriage'||b.form==='store'||b.form==='keeper'&&j===0&&xs.length>2)
    if(door)plankDoors(g,l,r,y,top,lod,seed+j)
    else{
       const office=b.form==='keeper'&&side===0
       const a=office?.147:side===2?.302:w*.258
       wallPanel(g,l,r,y,mid,-.074,b.form==='stable'?0xaf855a:0xd3bda0,Tex.Plaster,w*.473)
       wallPanel(g,l,r,mid,top,-.07,walnut,Tex.Wood)
       wallPanel(g,l,r,y,y+.219,-.063,p.shadeStone,Tex.Blocks,w*.343,.246)
       if(office){
          wallPanel(g,l+a,r-a,y+.294,high,-.032,0xffecc9,Tex.WarmScreen,2)
       }else{
          wallPanel(g,l+.107,r-.107,mid,top-.113,-.04,0xd4b692,Tex.Plaster,w*.38)
          const L=l+a,R=r-a
          wallPanel(g,L,R,mid,high,-.022,dark)
          if(lod===2){
             const n=Math.max(3,Math.round((R-L)/.131))
             for(let i=0;i<=n;i++)g.pin(L+i*(R-L)/n,(mid+high)*.5,.021,.043,high-mid,.087,light,Tex.Wood)
          }else wallPanel(g,L,R,mid,high,.004,0x876648,Tex.Lattice,1)
          if(lod)g.pin(x,mid,.034,w,.083,.163,walnut,Tex.Wood)
       }
    }
    if(lod){
       g.pin(x,y+.096,.002,w,.16,.178,walnut,Tex.Wood)
       g.pin(x,high+.028,.018,w,.121,.175,pine,Tex.Wood)
    }
  }
}

// Marang have an open front. The timber mangers, low partitions, hay
// and hitching rings are conjectural, recessed behind the post line.
export function stalls(g:Brush,b:Building,xs:number[],y:number,top:number,lod:Level){
   const w=b.width,d=b.depth,h=top-y
   const seed=hash(b.id)
   if(!lod){
      wallPanel(g,-w/2,w/2,y,top,-.52,0x49372a,Tex.Wood,w*.41)
      for(const x of xs)g.pin(x,y+h*.5,0,.271,h,.271,pine)
      return
   }
   const floor=y+.016
   g.floor(0,floor,-d*.5,w,d,0xab8961,Tex.Earth,w*.651,d*.714)
   g.pin(0,top-.059,-d*.441,w,.163,.206,walnut,Tex.Wood)
   for(const x of xs){
     g.pin(x,top-.109,-d*.5,.174,.183,d+.084,pine,Tex.Wood)
     g.pin(x,y+h*.5,-d*.637,.213,h,.213,walnut,Tex.Wood)
     for(const v of [.339,.777,1.213])g.pin(x,y+v,-d*.382,.11,.165,d*.737,pine,Tex.Wood)
     g.pin(x,y+.653,-d*.836,.115,1.31,d*.327,walnut,Tex.Wood)
     if(lod===2){
        g.pin(x,y+1.185,-.042,.323,.085,.348,iron)
        g.ball(x,y+1.193,.157,.095,.093,.076,0xa98a4a)
        g.beam([x,y+1.344,-.224],[x,y+.289,-d*.523],.074,.098,walnut)
     }
   }
   for(let j=0;j<xs.length-1;j++){
      const l=xs[j],r=xs[j+1],span=r-l,x=(l+r)*.5
      const rand=random((seed^j*995207)>>>0)
      const trough=span*.576,u=x+(rand()-.5)*span*.196,z=-.541
      g.pin(u,y+.625,z,trough,.16,.586,walnut,Tex.Wood)
      for(const s of [-1,1]){
         g.pin(u,y+.806,z+s*.288,trough+.053,.252,.071,light,Tex.Wood)
         g.pin(u+s*.491*trough,y+.788,z,.093,.287,.539,pine,Tex.Wood)
         g.pin(u+s*.338*trough,y+.332,z,.178,.663,.218,pine,Tex.Wood)
      }
      if(lod===2){
         if(rand()>.235){
            g.pin(u,y+.809,z,trough-.114,.188,.486,0xffefb9,Tex.Straw,4,1)
            for(let i=0;i<12;i++){
               const x0=u+(rand()-.5)*(trough-.19),z0=z+(rand()-.5)*.481
               g.beam([x0,y+.835,z0],[x0+(rand()-.5)*.28,y+.923+.121*rand(),z0+(rand()-.5)*.29],
                    .026,.031,rand()>.5?0xae8543:0xe6b97b)
            }
         }
         for(let n=1;n<10;n++){
            const u=l+span*n/10
            g.pin(u,top+.056,-d*.5,.087,.123,d+.115,pine,Tex.Wood)
         }
         g.pin(x,y+.046,-d*.633,span-.356,.051,d*.536,0xead9bc,Tex.Straw,2,3)
         g.pin(x,top-.191,-d+.521,span,.152,.256,walnut,Tex.Wood)
      }
   }
}

// Room, hall and loft labels on the plan are read from left to right
// on the south face. The front post line remains closed to walkers.
export function officeFace(g:Brush,b:Building,xs:number[],side:number,y:number,top:number,lod:Level,plain:boolean){
  const [first,count]=b.survey!.openBays!
  const head=side===0,back=side===2,end=side%2===1,n=xs.length-1,h=top-y
  const step=y+.257,high=top-h*.182
  const exposed=plain?pine:p.red,wood=plain?walnut:p.red2
  const inner=b.id==='내사복'||b.id==='당후'||b.id==='선전관청'
  const dx=head?-Math.min(b.depth-.394,3.616):-.081
  if(head)for(const i of [first,first+count]){
     g.box(xs[i],(y+top)*.5,dx/2,.119,h,-dx+.064,0xc3af92,Tex.Plaster,1,1,.748,.523)
     if(lod)g.pin(xs[i],step+.414,dx*.5,.174,.644,-dx,wood,Tex.Wood,2)
  }
  for(let j=0;j<n;j++){
     const l=xs[j],r=xs[j+1],x=(l+r)*.5,w=r-l
     const open=head&&j>=first&&j<first+count
     const raised=inner&&(head&&j===0||back&&j===n-1||side===3)
     const deep=head?-.671:-.09,z=raised&&head?-.876:deep
     const base=raised?y+.735:step
     if(open){
        const full=Math.round(w/1.118)
        wallPanel(g,l,r,step,high,dx,0xb4a18a,Tex.WarmScreen,full,1,.539)
        g.box(x,step*.5+y*.5,dx*.5,w,step-y,.062-dx,0x885331,Tex.Wood,2,1,.637,.736)
        g.box(x,(top+high)*.5,dx*.5,w,top-high,.021-dx,wood,Tex.Wood,w*.51,1,.682,.86)
        if(lod){
           for(const k of [l,r]){
              g.pin(k,(step+high)*.5,dx+.078,.207,high-step,.212,dark,Tex.Wood)
              g.pin(k,high-.11,dx*.5,.142,.217,-dx,wood,Tex.Wood)
           }
           g.pin(x,step-.038,.047,w,.109,.184,wood,Tex.Wood)
           const n=Math.max(3,Math.ceil(w/.282))
           for(let i=0;i<n;i++)g.floor(l+(i+.5)*w/n,step+.011,dx*.5,w/n-.014,-dx,light,Tex.Wood,.512,2)
           if(lod===2){
              for(const s of [-1,1]){
                 g.pin(x+s*w*.236,high-.054,-.509,w*.452,.073,1.623,0xfdebcb,Tex.WarmScreen,1)
                 g.pin(x+s*w*.236,high-.083,.267,w*.472,.068,.079,pine,Tex.Wood)
                 g.pin(x+s*w*.361,high+.176,.244,.024,.514,.027,0x977349)
              }
              for(const v of [.362,.782])g.pin(x,high-.026,dx*v,w,.218,.167,dark,Tex.Wood)
           }
        }
     }else{
        const inset=end?Math.min(.487,w*.237):back?w*.15:.113
        const lightwell=end||back
        const sill=base+(lightwell?.524:.183),width=w-2*inset
        // Limewashed returns at both ends of the front gallery.
        if(head){
           if(j===0||j===n-1)g.box(j===0?l:r,(y+top)*.5,z*.5,.141,h,-z+.16,0xe3c6a5,Tex.Plaster)
           if(lod)for(const u of [l,r])g.pin(u,(base+high)*.5,z+.035,.108,high-base,.146,wood,Tex.Wood)
        }
        wallPanel(g,l,r,y,base,z-.048,raised?dark:p.shadeStone,raised?Tex.Wood:Tex.Blocks,w*.49,.29)
        wallPanel(g,l,r,base,top,z-.038,0xf2e1c4,Tex.Plaster,w*.311)
        wallPanel(g,l+inset,r-inset,base,high,z,wood,Tex.Wood,2)
        if(width>.41)wallPanel(g,l+inset+.056,r-inset-.056,sill,high-.122,z+.027,0xfff7e5,
           plain?Tex.WarmScreen:Tex.JadeWindow,width>1.563?2:1)
        if(head||raised){
           g.pin(x,base-.073,z*.5+.081,w+.014,.167,-z+.256,wood,Tex.Wood)
           if(lod)g.floor(x,base+.024,z*.5+.069,w,-z+.242,light,Tex.Wood,2.63)
        }
        if(lod){
           g.pin(x,base+.021,z+.046,w,.114,.159,wood,Tex.Wood)
           g.pin(x,sill-.023,z+.056,width,.09,.137,exposed,Tex.Wood)
           if(raised){
              // Tapered stone posts under the elevated western bay.
              for(const u of [l,r])g.part('pillar',u,(y+base)*.5,0,.347,base-y,.349,p.slab,Tex.Granite)
              const a=base+.52
              for(let k=0;k<=10;k++)g.pin(l+w*k/10,a-.242,.178,.042,.489,.061,pine)
              for(const v of [a-.401,a])g.pin(x,v,.179,w+.172,.081,.136,pine,Tex.Wood)
           }
           if(lod===2&&width>1.23)for(const s of [-1,1]){
              const yy=(sill+high)*.45+sill*.1
              g.pin(x+s*.056,yy,z+.078,.055,.108,.047,iron)
              g.ball(x+s*.056,yy,z+.109,.048,.051,.033,0x978158)
           }
        }
     }
     wallPanel(g,l,r,high,top,-.075,wood,Tex.Wood,w*.418)
     if(!plain)wallPanel(g,l+.118,r-.118,high+.093,top-.11,-.041,0xd2cab0,Tex.Diamond,Math.round(w/.524))
     if(lod){
        g.pin(x,high,.015,w,.127,.192,exposed,Tex.Wood)
        if(lod===2)g.pin(x,top-.207,.043,w,.103,.115,wood,Tex.Wood)
     }
  }
}
