import {span,type Building} from '../../plan'
import type {Ramp} from '../../sections'
import type {Brush} from '../brush'
import {court} from '../courts'
import {cap,stair} from '../masonry'
import {supports,frame,column,type Frame} from '../timber'
import {roof,type Level} from '../roofs'
import {ridgeWires} from '../carvings/yongdu'
import {chwidu} from '../carvings/chwidu'
import {tabletLayout} from '../tablet'
import {eight,nine,ten,transom} from '../carvings/western-gates'
import {samtaegeuk} from '../carvings/samtaegeuk'
import {Tex,paint as p,tint} from '../palette'

const {sin,PI}=Math,white=0xffffff,iron=0x433d3a
const pair=[-1,1]

// A smooth strip of packed earth in the middle, low stone treads to
// either side in the view from Yajugae. Ground is local to this gate.
export function approach(g:Brush,s:Ramp,lod:Level){
 if(s.kind!=='incline')return stair(g,s,lod)
 const {x,z,w,angle,length:l,top:h,bottom:y}=s
 g.set(x,0,z,angle)
 g.quad([-w/2,y+.011,l],[w/2,y+.011,l],[w/2,h+.013,0],[-w/2,h+.013,0],0xd3bda1,Tex.Earth,2.113,1.625)
 for(const k of pair){
    const u=k*w/2
    g.tri([u,y-.024,0],[u,y-.024,l],[u,h,0],p.slab,Tex.Granite,1.5,.18)
    const n=lod?4:1
    for(let j=0;j<n;j++){
       const a=l/n*(j+.5),t=h+(y-h)*a/l
       g.stamp('cube',[u-.122*k,t-.079,a],[.244,0,0],[0,.216,0],[0,(y-h)/n,l/n-.009],
           p.stone,Tex.Granite,.146,l/n*.43)
    }
 }
}

const ends:NonNullable<Frame['face']>=(g,b,f,xs,j,lod)=>{
 if(!(j%2))return
 const h=b.columnHeight,y=b.platform
 for(let i=1;i<xs.length;i++){
    const l=xs[i-1],r=xs[i],u=(l+r)/2,w=r-l
    g.box(u,y+h*.253,0,w,h*.506,.142,0x953d31,Tex.Wood,1.05,1.717)
    g.box(u,y+h*.751,0,w,h*.493,.132,0xc16f58,Tex.Plaster,1.14,1.06)
    if(!lod)continue
    for(let k=1;k<9;k++)g.pin(l+w*k/9,y+h*.25,0,.014,h*.49,.15,0x793227)
    for(const v of [.143,h*.497,h-.146])g.pin(u,y+v,0,w,.28,.262,p.red2,Tex.Wood)
    for(const s of pair){
       g.pin(u,y+h*.527,.129*s,w,.049,.032,0xcd6447,Tex.Wood)
       g.pin(u,y+h*.538,.072*s,w,.043,.038,0xf4a789)
    }
 }
}

export function door(g:Brush,b:Building,xs:number[],lod:Level){
 const eastern=b.id==='흥화문',plate=eastern?ten:b.id==='자정문'?eight:nine
 const B=b.platform+(eastern?.086:.064),top=b.platform+b.columnHeight
 for(const [i,[w,h,n]] of b.survey!.leaves!.entries()){
    const x=(xs[i]+xs[i+1])/2,L=w/2,A=B+h
    // Arrow lattice left open above the lintel, including on the rear.
    g.pin(x,A+.089,0,w+.269,.194,.376,p.red2,Tex.Wood)
    g.pin(x,top-.063,0,w+.174,.15,.32,0x943429,Tex.Wood)
    if(lod&&eastern){
       g.pin(x,A+.384,0,w+.04,.056,.142,0xb24833,Tex.Wood)
       for(let j=-10;j<=10;j++)g.pin(x+j*w/21,(top+A+.095)/2,0,.047,top-A-.322,.068,0xac3e30,Tex.Wood)
    }else if(lod){
       const count=2*Math.round(w/.368)+1,strap=w/6
       const high=Math.min(b.survey!.eave!-.121,A+1.886)
       g.pin(x,A+.509,0,w+.019,.082,.144,0xb24e3c,Tex.Wood)
       g.pin(x,A+1.021,0,w+.019,.077,.114,0xae4130,Tex.Wood)
       for(let j=0;j<=6;j++)g.pin(x+(j-3)*strap,A+.309,0,.068,.304,.133,0x8e3421,Tex.Wood)
       for(let j=0;j<count;j++){
          const a=x+(j+.5-count/2)*w/count
          g.pin(a,(A+.492+high)/2,0,.026,high-A-.492,.027,0x98412f,Tex.Wood)
          if(lod===2){
             g.pin(a,A+.751,0,.045,.465,.052,0xb74732,Tex.Wood)
             const len=.172
             g.tri([a-.038,high-len,0],[a,high,0],[a+.038,high-len,0],0x774638,Tex.Iron)
             g.tri([a,high-len,-.03],[a,high,0],[a,high-len,.03],iron,Tex.Iron)
          }
       }
       for(let j=0;j<6;j++){
          const a=x+(j-2.5)*strap
          g.part(lod===2?transom.near:transom.far,a,A+.337,0,strap-.064,1,1,white)
       }
       for(const k of pair){
          if(lod===2)g.pin(x,A+.041,k*.183,w+.134,.081,.053,p.red2,Tex.Wood)
          if(i===1&&b.id==='숭정문')g.part(samtaegeuk,x,high-.273,k*.022,.103,.103,1,white,Tex.White,1,1,k>0?0:PI)
       }
    }
    for(const k of pair){
       const a=x+k*(L+.043),z=-L/2-.018
       g.pin(a+.093*k,B+h/2,0,.195,h,.444,p.red2,Tex.Wood)
       g.pin(a,B+h/2,z,.093,h,L,0x7b3026,Tex.Wood)
       if(!lod)continue
       for(let j=0;j<5;j++)g.pin(a,B+h/2,z+(j-2)*L/5,.108,h,L/5-.007,j%2?0x983b2e:0x9e4236,Tex.Wood,.372,1.804)
       // Stud spacing follows 2018 photographs 101, 105 and 17.
       for(let j=0;j<n;j++){
          const Y=B+h*(.081+j*.837/(n-1))
          g.pin(a+.106*k,Y,z,.107,.144,L-.035,0x773227,Tex.Wood)
          g.part(lod===2?plate.near:plate.far,a-.055*k,Y,z,L/2,1,1,white,Tex.White,1,1,-k*PI/2)
       }
       const v=-L+.111
       if(eastern)g.pin(a,B+h*.5,v-.115,.213,h,.116,p.red2,Tex.Wood)
       if(lod<2)continue
       if(!eastern){
          for(const H of [.099,h-.092]){
             g.pin(a-.064*k,B+H,-.298,.022,.149,.605,iron,Tex.Iron)
             for(let j=0;j<5;j++)g.beam([a-.071*k,B+H,-.074-.112*j],[a-.098*k,B+H,-.074-.112*j],.043,.045,0x53493c,'roll',Tex.Iron)
          }
          g.pin(a,B+.075,-L+.109,.144,.158,.107,0x803021,Tex.Wood)
          continue
       }
       g.pin(a+.157*k,B+1.062,v,.112,1.168,.102,0x833629,Tex.Wood)
       for(const y of [.727,1.532]){
          g.pin(a-.064*k,B+y,v,.029,.418,.259,iron,Tex.Iron)
          for(const s of pair){
             g.pin(a-.078*k,B+y,v+.117*s,.011,.369,.023,0x373331,Tex.Iron)
             g.pin(a-.079*k,B+y+s*.187,v,.017,.031,.233,0x373331,Tex.Iron)
             for(let l=-2;l<=2;l++)g.beam([a-.074*k,B+y+.077*l,v+s*.081],[a-.094*k,B+y+.077*l,v+s*.081],.027,.027,iron,'roll',Tex.Iron)
          }
       }
       g.pin(a-.112*k,B+1.507,v-.117,.161,.057,.113,0x57302a,Tex.Iron)
       for(const [u,len] of [[v,.27],[-.258,.497]]){
          g.pin(a-.063*k,B+.118,u,.028,.205,len,iron,Tex.Iron)
          g.pin(a,B+.025,u,.129,.054,len,iron,Tex.Iron)
          for(let j=-1;j<=1;j++)g.pin(a-.085*k,B+.156,u+j*len*.322,.021,.022,.022,0x4c433a,Tex.Iron)
       }
    }
 }
}

function beams(g:Brush,b:Building,xs:number[],lod:Level){
 const c=b.platform+b.columnHeight,r=8.418,e=b.survey!.eave!,D=b.depth/2
 for(const u of xs){
    const low=c+.311
    g.pin(u,low,0,.389,.448,2*D+.857,white,Tex.HeadBeam,1.15,2)
    g.pin(u,low-.277,0,.341,.125,2*D+.719,white,Tex.Cheomcha,1,9)
    g.pin(u,c+.964,0,.396,1.287,.419,white,Tex.Meoricho)
    g.pin(u,c+1.504,0,.357,.391,3.732,white,Tex.BeamMiddle,1,1.6)
    if(Math.abs(u)<3)g.pin(u,r-.905,0,.321,1.289,.348,white,Tex.Meoricho)
    for(const k of pair){
       g.pin(u,c+1.021,k*1.578,.41,.871,.434,white,Tex.ArmSide)
       if(Math.abs(u)<3)g.pin(u,r-.469,k*.324,.316,.303,1.052,white,Tex.Cheomcha)
    }
 }
 const beam=b.width+2*b.survey!.overhang!-(b.depth+2*b.survey!.overhang!)*b.survey!.inset!
 g.pin(0,r-.124,0,beam,.373,.403,white,Tex.HeadBeam,3,1)
 for(const k of pair){
    const C=k*D,Y=e-.031
    g.pin(0,Y-.133,C-.174*k,b.width,.246,.355,white,Tex.BeamMiddle,4,1)
    g.pin(0,Y+.489,C*.498,b.width-.132,.326,.332,white,Tex.BeamMiddle,4,1)
    // The roof can be seen between the tall centre posts.
    const w=xs[2]+.19
    g.quad([-w,Y,C],[w,Y,C],[w,r,0],[-w,r,0],0xd5c8ae,Tex.Plaster,2.165,1.56)
    const n=lod===2?21:12
    for(let j=0;j<n;j++){
       const a=w*((j+.5)/n*2-1)
       g.beam([a,Y-.098,C],[a,r-.05,0],.137,.145,0x538d74,'roll')
       if(lod===2)g.beam([a,Y-.105,C],[a,Y+.221,C*.823],.15,.155,white,'roll',Tex.Meoricho)
    }
    // Floral ceiling recessed into a narrow perimeter of exposed rafters.
    const x=2*k*xs[2],d=2.182,h=c+1.527,l=x-xs[2],R=x+xs[2]
    g.quad([l,h,-d],[R,h,-d],[R,h,d],[l,h,d],white,Tex.Coffer,3.5,3.5)
    for(const s of pair){
       g.pin(x,h-.061,d*s,xs[2]*2,.215,.196,white,Tex.HeadBeam)
       g.pin(x+xs[2]*s,h-.068,0,.212,.21,d*2,white,Tex.HeadBeam)
       if(lod===2)for(let j=0;j<19;j++){
          const a=l+xs[2]*2*(j+.5)/19
          g.beam([a,h+.066,d*s],[a,h-.118,s*D],.14,.16,0x509174,'roll')
          g.beam([a,h-.024,d*s],[a,h-.101,s*D],.153,.134,white,'roll',Tex.Meoricho)
       }
    }
    if(lod===2)for(let j=1;j<7;j++){
       g.pin(l+xs[2]*2*j/7,h-.021,0,.064,.069,d*2,p.green,Tex.Wood)
       g.pin(x,h-.019,d*(2*j/7-1),xs[2]*2,.062,.058,0x933c30,Tex.Wood)
    }
 }
}

const spiked:typeof chwidu=(g,b,p,side,ridge,fine)=>{
 chwidu(g,b,p,side,ridge,fine)
 if(fine)g.part(ridgeWires.near,p[0]-.093*side,b.survey!.ridgeSection![1]-.351,p[2],2.21,1.749,1.62,white,Tex.White,1,1,PI/2)
}

export function* heunghwa(g:Brush,b:Building,lod:Level){
 const s=b.survey!,x=span(b.grid[0]),z=span(b.grid[1])
 const base=b.platform,crown=base+b.columnHeight,eave=s.eave!
 court(g,b,lod,approach)
 g.floor(0,base+.044,0,b.width+.461,b.depth+.78,0xe0cbb3,Tex.Earth,4.27,2.68)
 yield
 frame(g,b,{x,z,base,crown,eave,mode:'passage',customPosts:true,sign:true,face:ends,support:polychrome},lod)
 for(const u of x)for(const v of z)column(g,u,v,base,b.columnHeight,s.postWidth!,false,lod,false,true,false,s.postBase)
 door(g,b,x,lod)
 if(lod===2){
    const {y,outset}=tabletLayout(b,x,crown,eave,s.postWidth!),k=b.depth/2+outset
    for(const t of pair){
       const a=t*1.108
       g.beam([a,y+.439,k-.065],[a+.086*t,eave-.19,k-.281],.087,.104,white,'cube',Tex.Meoricho)
       g.pin(a,y-.512,k-.098,.104,.177,.181,p.red,Tex.Wood)
       g.beam([a,y-.469,k-.009],[a+.051*t,y-.608,k+.015],.068,.067,0xb24636)
       g.beam([a+.051*t,y-.608,k+.015],[a+.081*t,y-.588,k+.031],.04,.043,0xe8784c)
    }
 }
 if(lod)beams(g,b,x,lod)
 yield
 roof(g,b,{w:b.width,d:b.depth,e:s.overhang!,y:eave,top:s.ridgeSection![0]-.497,inset:s.inset,guard:spiked},lod)
}

// The old photograph shows a rendered band above the irregular stones,
// dark uprights and a pitched cap. Keep the rubble courses staggered.
export function curtain(g:Brush,b:Building,lod:Level){
 const {width:w,depth:d,height:h}=b,t=h-.454,r=2.113
 g.box(0,r/2-.023,0,w,r+.069,d-.033,lod===2?0xccc2af:0x998b7b,lod===2?Tex.Plaster:Tex.Blocks,w*.662,2)
 g.box(0,(r+t)/2,0,w,t-r,d-.166,0xc89b7e,Tex.Plaster,w*.586,.93)
 g.pin(0,r-.012,0,w+.076,.185,d+.122,0xb3a994,Tex.Granite,w*.716,.141)
 if(lod){
    const n=Math.round(w/3.14)
    for(let i=0;i<=n;i++)g.pin(w*(i/n-.5),.5*(r+t),0,.178,t-r+.073,d-.088,0x6f3929,Tex.Wood)
    g.pin(0,t-.16,0,w+.045,.335,d+.045,0x63382c,Tex.Wood)
    g.pin(0,t-.295,0,w+.075,.072,d+.147,0x4c4232,Tex.Wood)
    if(lod===2)for(let i=0;i<w/.285;i++){
       g.beam([i*.285-w/2,t-.077,-d*.607],[i*.285-w/2,t-.077,d*.607],.109,.115,0x634331,'roll',Tex.Wood)
    }
 }
 if(lod===2){
    const N=8
    for(let j=0;j<N;j++){
       const m=(j%4)+Math.round(w/.392)
       const edge=(i:number)=>w*((i&&i<m?i+.146*sin(i*2-j*7.64)+.187*sin(1.82*j):i)/m-.5)
       const y=(u:number,q:number)=>q*(r-.097)/N+(q&&q<N?.054*sin(u*6.983-1.936*q):0)
       for(let i=0;i<m;i++){
          const a=edge(i),b=edge(i+1),x=(a+b)/2
          for(const k of pair){
             const z=d*.5*k,colour=tint(0x8f8578,.87+.162*sin(j*514+i*.424))
             const p=(l:number,v:number):[number,number,number]=>{
                const x=a+.013+(b-a-.026)*l,t=y(x,j),u=y(x,j+1)
                return [x,t+.013+v*(u-t-.026),z]
             }
             const rim=[p(0,.3),p(.22+.131*sin(i*2),0),p(.73+.165*sin(i+j),.003),p(1,.224+.138*sin(j-i)),p(1,.724+.153*sin(i+3*j)),p(.751+.132*sin(j*5+i),1),p(.231+.138*sin(j*3+i),1),p(0,.723+.129*sin(i*2+j))]
             for(let l=0;l<8;l++)g.tri(rim[l],rim[(l+1)%8],[x,(y(x,j)+y(x,j+1))/2,z+.047*k],colour,Tex.Granite,.224,.163)
          }
       }
    }
 }
 cap(g,w,d,t,lod,p.tile,true)
}

// Both faces are visible in a passage. In particular the rear of the
// front architrave is seen from right under the inner door lintel.
const polychrome:typeof supports=(g,b,xs,w,hi,eave,c,lod,plain,lateral)=>{
 supports(g,b,xs,w,hi,eave,c,lod,plain,lateral)
 if(lod<1)return
 const t=Math.min(.309*Math.min(1.184,Math.max(.732,c/.559)),.196*(eave-hi)),y=hi-.754*t
 for(let j=1;j<xs.length;j++){
    const l=xs[j-1]+c*.351,r=xs[j]-c*.351,d=(r-l)*.319
    for(const face of [-1,1]){
       const z=c*(face>0?.599:-.581)
       for(const k of [0,1]){
          const Y=y+1.137*k*t,h=t*(k?.785:1.112),Z=z+k*.042*face
          const area=(a:number,b:number,tex:number,n:number)=>{
             g.quad([a,Y,Z],[b,Y,Z],[b,Y+h,Z],[a,Y+h,Z],0xffffff,tex,n,1,.906)
          }
          area(l,l+d,Tex.WestLotus,1);area(l+d,r-d,Tex.WestSilk,Math.round((r-l-2*d)/h))
          area(r,r-d,Tex.WestLotus,1)
       }
    }
 }
}
