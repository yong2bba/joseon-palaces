import {Tex} from '../palette'
import type {Surface} from '../surface'
import type {V3} from '../../plan'
import {unit} from '../surface'
import {carving} from './chisel'
import {fluting} from './stone-bands'
import {ribbon,line,cabochon,ease,type Knot} from './ironwork'

export const jade=0x3d746c,hue=0x456949,leaf=0x187369,lip=0xd85c39,pond=0x2e5145,
    beryl=0x327e6a,mint=0x75ad80,flesh=0xeba199,pearl=0xffe3be,yolk=0xe79528,
    blue=0x304f8f,seal=0x844233,rose=0xd07b74
const {PI,sin,cos}=Math
const wood=Tex.Wood
function mote(g:Surface,c:number,x:number,y:number,z:number,w:number,h:number,d:number,a=0){
 cabochon(g,c,x,y,z,w,h,d,8,a,wood)
}
function flower(g:Surface,x:number,y:number,z:number,r:number,c:number,fine:boolean){
 for(let j=0;j<5;j++){
    const a=PI*(.4*j+.1)
    mote(g,j===2&&c===pearl?0xf9c4a7:c,x+r*.524*cos(a),y+r*.524*sin(a),z,r*.576,r*.398,r*.301,a)
 }
 mote(g,seal,x,y,z+r*.097,r*.34,r*.323,r*.27)
 if(!fine)return
 for(let j=0;j<6;j++){
    const a=PI*j/3
    mote(g,yolk,x+r*.213*cos(a),y+r*.217*sin(a),z+r*.309,r*.087,r*.081,r*.079)
 }
}

// Eight stopped grooves. Keep a little undisturbed wood under the
// mouldings. A full-height square stock is left between the iron screens.
export const porchPost=carving('정관헌 외진주와 꽃 주두',(g,fine)=>{
 g.box(0,.477,0,.241,.954,.241,jade,Tex.Post,1,2.12,.84,1,1)
 g.box(0,.955,0,.256,.039,.256,jade,wood)
 g.lathe(0,0,0,[[.143,.972],[.11,.992],[.11,1.017],[.124,1.039],[.12,1.053],[.101,1.085],
    [.098,1.125],[.101,1.177]],fine?24:12,jade,wood)
 const ends=[[1.12,0],[1.18,0],[1.211,.41],[1.226,1],[1.929,1],[1.949,.48],[1.974,0],[2.012,0]]
 const n=fine?64:16
 for(let j=0;j<ends.length;j++){
    const [y,f]=ends[j]
    for(let i=0;i<=n;i++){
       const t=i*PI*2/n
       const q=fine?f*Math.max(0,cos(t*8)*1.469-.466):0
       const r=.102-.012*q,turn=q===0?0:.636*sin(t*8)
       const id=g.vertex([r*sin(t),y,r*cos(t)],unit([sin(t-turn),0,cos(t-turn)]),
          jade,Tex.Post,2*i/n,y*.71,.961-q*.427)
       if(i&&j)g.face(id-n-2,id-n-1,id,id-1)
    }
 }
 g.lathe(0,0,0,[[.102,2.008],[.121,2.053],[.137,2.064],[.139,2.091],[.146,2.097],[.147,2.128],
    [.107,2.154]],fine?24:12,0x598273,wood)
 g.lathe(0,0,0,[[.109,2.151],[.121,2.177],[.144,2.273],[.173,2.347],[.173,2.384]],fine?28:14,0x20423c,wood)
 g.box(0,2.433,0,.339,.121,.329,hue,wood,.55,.24)
 g.box(0,2.521,0,.39,.058,.39,hue,wood)
 if(!fine){
    g.lathe(0,0,0,[[.124,2.148],[.167,2.26],[.183,2.341]],12,beryl,wood)
    return
 }
 for(let j=0;j<12;j++){
    const a=PI*j/6
    g.set(0,0,0,a)
    // Cupped leaves with a small folded tip and gold-edged inner lobe.
    for(const k of [-1,1]){
       ribbon(g,leaf,ease([[.002,2.159,.012],[.024*k,2.19,.019],[.039*k,2.269,.012],
          [.031*k,2.298,.01],[.057*k,2.334,.001]]),.026,.14,wood)
       flutingAt(g,0,2.149,.168,t=>[k*.036*sin(t*PI*.898),.138*t],.004,0x84ad82)
    }
    g.set(0,0,0,a)
    ribbon(g,beryl,[[0,2.191,.002],[0,2.254,.011],[0,2.307,.026],[0,2.363,.017],
       [0,2.386,.023]],.019,.164,wood)
    mote(g,blue,0,2.366,.166,.033,.044,.031)
    mote(g,pearl,0,2.359,.192,.012,.016,.017)
 }
 for(let j=0;j<4;j++){
    const a=PI*j/2
    g.set(0,0,0,a)
    flower(g,0,2.452,.181,.051,pearl,true)
    for(const k of [-1,1]){
       flutingAt(g,k*.119,2.445,.177,t=>{
          const u=PI*(.785+2.83*t),r=.079-.067*t
          return [k*r*cos(u),r*sin(u)]
       },.027,0x769263)
    }
 }
 function flutingAt(g:Surface,x:number,y:number,z:number,path:(t:number)=>[number,number],w:number,c:number){
    // Offset the relief in the current radial plane, then restore it.
    const a=g.vector([0,0,1]),rot=Math.atan2(a[0],a[2])
    const p=g.place([x,y,z])
    g.set(...p,rot)
    fluting(g,path,w,14,.178,1.129,wood,4,c)
    g.set(0,0,0,rot)
 }
},9)


// The narrow apron above each porch column. Each face differs slightly.
// The upright panels are about 0.13 by 0.59 m between the orange edges.
function wire(g:Surface,c:number,z:number,t:number,q:Knot[],fine=true){
 ribbon(g,c,fine?ease(q):q,t,z,wood)
}
function twig(g:Surface,c:number,r:number,z:number,...points:number[][]){
 line(g,c,points,r,.014,z,wood)
}
function vase(index:number){
 return carving('정관헌 꽃병 '+(index+1),(g,fine)=>{
    const pale=0x59bcad
    const r:Knot[]=[[0,-.286,.046],[0,-.271,.03],[0,-.241,.023],[0,-.177,.051],[0,-.127,.057],
       [0,-.107,.033],[0,-.068,.016],[0,-.062,.034],[0,-.055,.036]]
    wire(g,pale,0,.027,r,fine)
    const sway=index%2?-1:1
    const points:Knot[]=[]
    for(let i=0;i<=7;i++){
       const y=-.063+i*.047
       const x=.019*sin(i*1.282)*sway
       points.push([x,y,.007])
       if(i<1)continue
       const k=(i%2?1:-1)*sway
       twig(g,beryl,.005,.004,[x,y-.022],[k*.042,y+.024])
       if(i%2||!fine)continue
       mote(g,leaf,k*.039,y+.019,.01,.029,.012,.019,k*.911)
       mote(g,index===2?flesh:mint,-k*.048,y-.026,.01,.01,.022,.015,k*.573)
    }
    wire(g,beryl,.012,.016,points,fine)
    if(!fine)return
    flower(g,0,.111,.022,.042,index===1?yolk:pearl,true)
    if(index===2)flower(g,-.009,.239,.017,.024,rose,false)
    for(const s of [-1,1]){
       wire(g,lip,.007,.011,[[s*.036,-.242,.005],[s*.068,-.199,.005],[s*.058,-.139,.005],
          [s*.061,-.071,.005],[s*.043,-.05,.006],[s*.067,-.037,.003]])
       twig(g,pond,.003,.024,[s*.018,-.091],[s*.026,-.063])
       for(let i=2;i<7;i++){
          const [x,y]=points[i]
          mote(g,i%2===0?leaf:index===2?pearl:mint,x+.019*s,y,.017,.018,.009,.014,.733*s)
       }
    }
    g.set(0,0,.031)
    fluting(g,t=>{
       const r=.036-.032*t,a=t*PI*4.021
       return [r*sin(a),-.166+r*cos(a)]
    },.004,18,0,1,wood,3,leaf)
    for(const y of [-.246,-.1,-.078]){
       g.box(0,y,.021,.05,.006,.022,leaf,wood)
    }
 },7)
}
export const vases=[vase(0),vase(1),vase(2),vase(3)]

// The central square holds a bat, flanked by rectangular floral panels.
function blossoms(title:string,c:number,n:number){
 return carving('정관헌 낙양 '+title,(g,fine)=>{
    const stem:Knot[]=[]
    for(let j=0;j<=8;j++){
       const x=(j-4)*.059,y=.031*sin(j*PI*.607)
       stem.push([x,y,.008])
       if(fine)for(const s of [-1,1]){
          const v=s*(j%2?1:-1)
          twig(g,beryl,.004,-.004,[x,y],[x+.018,y+.041*v])
          mote(g,s>0?leaf:beryl,x+.009,.027*v+.327*y,.004,.046,.019,.018,1.073*v)
          twig(g,pond,.0026,.017,[x-.013,.018*v],[x+.025,.052*v])
       }
    }
    wire(g,leaf,.007,.02,stem,fine)
    for(let i=0;i<n;i++){
       const x=(i+.5-n/2)*(.393/n),y=i%2?.016:-.009
       if(!fine){
          mote(g,c,x,y,.024,.041,.041,.022)
          continue
       }
       flower(g,x,y,.034,.046,c,false)
       if(c===yolk)for(let j=0;j<10;j++){
          const a=PI*.2*j
          mote(g,0xd8872c,x+.033*cos(a),y+.033*sin(a),.044,.019,.006,.006,a)
       }
    }
    mote(g,seal,-.051,-.049,.017,.071,.01,.027)
 },8)
}
export const peony=blossoms('모란',flesh,2)
export const mum=blossoms('국화',yolk,3)

export const porchBat=carving('정관헌 낙양 박쥐',(g,fine)=>{
 const c=0x907777
 mote(g,c,0,.003,0,.018,.041,.027)
 mote(g,0x78615c,0,-.031,.02,.02,.018,.018)
 for(const s of [-1,1]){
    wire(g,c,0,.019,[[s*.006,.01,.012],[s*.033,.031,.016],[s*.062,.033,.018],[s*.09,.012,.006]])
    wire(g,0x73615b,.012,.013,[[0,-.009,.011],[s*.049,.003,.016],[s*.064,-.02,.012],[s*.043,-.027,.007]])
    if(fine){
       wire(g,pearl,.025,.003,[[0,.004,.003],[s*.038,.026,.004],[s*.067,.028,.002]])
       mote(g,pearl,s*.01,-.033,.036,.004,.003,.004)
       twig(g,seal,.004,.014,[s*.008,-.021],[s*.026,-.043])
    }
 }
},9)

function wisp(g:Surface,x:number,y:number,r:number,c:number,fine:boolean){
 mote(g,c,x,y,0,r*.799,r*.448,.016)
 mote(g,c,x+r*.512,y+r*.206,0,r*.589,r*.351,.019)
 mote(g,c,x-r*.461,y+r*.31,0,r*.513,r*.384,.02)
 if(fine){
    const q:Knot[]=[]
    for(let j=0;j<=10;j++){
       const a=PI*.242*j,d=(1-j*.089)*r
       q.push([x+d*cos(a),y+d*.606*sin(a),.003])
    }
    ribbon(g,pearl,q,.003,.019,wood)
 }
}

// In the triangular spandrels the bird and clouds sit above an arc.
export const wing=carving('정관헌 활낙양 오색구름',(g,fine)=>{
 for(const [x,y,r,c] of [[.042,-.036,.036,blue],[.197,-.033,.055,lip],[.267,-.029,.042,blue],
    [.067,-.197,.042,yolk],[.077,-.252,.029,leaf],[.113,-.171,.027,rose],[.148,-.036,.042,rose]]){
    wisp(g,x,y,r,c,fine)
 }
 const plum=0xaa9087
 mote(g,plum,.112,-.105,.01,.065,.035,.021,.426)
 wire(g,plum,.011,.017,[[.092,-.128,.012],[.063,-.094,.021],[.071,-.058,.034],[.105,-.02,.004]])
 wire(g,plum,.012,.013,[[.095,-.103,.017],[.121,-.135,.018],[.183,-.122,.003]])
 if(!fine)return
 mote(g,pearl,.161,-.081,.027,.017,.012,.02)
 mote(g,seal,.165,-.078,.041,.004,.004,.005)
 twig(g,beryl,.005,.022,[.18,-.076],[.19,-.092],[.207,-.071])
 for(let j=0;j<4;j++){
    const z=j*.008
    wire(g,0x78626b,.033,.003,[[.09+z,-.093,.003],[.062+z,-.066,.004],[.083+z,-.033,.002]])
 }
},10)


function scroll(g:Surface,fine:boolean){
 for(const s of [-1,1]){
    for(const [x,y,r,c] of [[.116,-.034,.045,blue],[.151,.029,.039,lip],[.294,.026,.055,blue],
       [.347,-.022,.048,rose],[.407,.008,.047,beryl],[.464,.026,.046,yolk],[.479,-.032,.039,blue]]){
       wisp(g,x*s,y,r,c,fine)
    }
    twig(g,beryl,.012,-.014,[.5*s,0],[.288*s,-.032],[.224*s,.044],[.167*s,0],[0,-.039])
 }
}

export const porcelain=carving('정관헌 양 측면 보문',(g,fine)=>{
 scroll(g,fine)
 for(const s of [-1,1]){
    const t=s*.192
    mote(g,s>0?0x485e96:mint,t,0,.017,.053,.046,.025)
    twig(g,pearl,.006,.039,[t-.024,-.036],[t+.041,-.024],[t+.029,.041],[t-.028,.033],[t-.024,-.036])
    wire(g,lip,.029,.014,[[t,0,.013],[t-.072,.036,.011],[t-.09,-.038,.01],[t-.156,-.003,.012]])
 }
},11)

export const twoDragons=carving('정관헌 정면 어칸 쌍룡과 염화보주',(g,fine)=>{
 scroll(g,fine)
 const orange=0xe29941
 for(const s of [-1,1]){
    const q:Knot[]=[]
    for(let j=0;j<=29;j++){
       const f=j/29,x=s*(.087+f*.399),y=.038*sin((f-.01)*PI*4.334)
       q.push([x,y,.022-.017*f*f])
       if(!fine)continue
       if(!(j%2))mote(g,0xf4c658,x,y,.047,.009,.012,.007,x*4)
       if(j<19&&j%2===0)mote(g,pearl,x,y+.015,.037,.004,.011,.008,-s*.627)
    }
    ribbon(g,orange,q,.015,.03,wood)
    mote(g,orange,.078*s,.012,.046,.036,.022,.016)
    wire(g,orange,.048,.011,[[.092*s,.01,.013],[.064*s,-.014,.01],[.028*s,-.018,.007]])
    mote(g,yolk,.041*s,.007,.041,.027,.011,.018)
    if(fine){
       mote(g,pearl,.064*s,.019,.063,.009,.01,.006)
       mote(g,pond,.061*s,.021,.068,.004,.005,.004)
       for(const k of [-1,1]){
          const x=(k===1?.321:.17)*s
          wire(g,orange,.048,.007,[[x,.012,.007],[x+.023*s,-.013,.006],[x+.008*s,-.023,.006],[x+.023*s,-.043,.005]])
          for(let j=-1;j<=1;j++)wire(g,pearl,.054,.003,[[x+.021*s,-.042,.004],[x+(.033+.01*j)*s,-.057,.002],[x+(.034+.01*j)*s,-.05,.001]])
       }
       wire(g,pearl,.067,.005,[[.067*s,.026,.005],[.09*s,.042,.006],[.128*s,.052,.003]])
       wire(g,seal,.059,.004,[[.043*s,-.003,.005],[.06*s,-.005,.004],[.094*s,-.017,.009]])
       wire(g,mint,.041,.011,[[.086*s,.018,.018],[.127*s,.026,.012],[.14*s,.006,.004]])
       wire(g,pearl,.066,.005,[[.04*s,.001,.003],[.029*s,-.027,.003],[.055*s,-.036,.003],[.105*s,-.017,.002]])
       for(let i=0;i<4;i++){
          twig(g,i%2?yolk:pearl,.004,.046,[.08*s,.015],[s*(.09+.014*i),.061])
          mote(g,lip,s*(.018*i+.076),.054,.032,.014,.011,.013)
       }
    }
 }
 mote(g,lip,0,0,.019,.033,.036,.022)
 mote(g,pearl,0,-.003,.041,.02,.019,.015)
 for(const s of [0,-1,1])twig(g,yolk,.006,.02,[.014*s,.004],[.029*s,.031],[.019*s,.071])
},18)


export const vent=carving('정관헌 기단 풍혈',(g,fine)=>{
 g.box(0,0,0,.441,.318,.012,0x201b1b)
 const c=0x656d60
 g.box(0,0,.024,.012,.314,.022,c,Tex.Iron)
 g.box(0,0,.024,.431,.012,.022,c,Tex.Iron)
 for(const s of [-1,1])for(const k of [-1,1]){
    const x=.108*s,y=.079*k
    for(const a of [-1,1]){
       const pts:Knot[]=[]
       for(let j=0;j<=12;j++){
          const t=j*PI/6
          pts.push([x+.019*cos(t),y+.019*sin(t),.0056])
       }
       if(a===1)ribbon(g,c,pts,.011,.027,Tex.Iron)
       if(!fine)continue
       for(const b of [-1,1]){
          const body:Knot[]=[]
          for(let i=0;i<=13;i++){
             const t=i/13,r=.039-.034*t,u=(2.464*t+.593)*PI
             body.push([x+b*(.026+r*cos(u)),y+a*(.036+r*sin(u)),.006])
          }
          ribbon(g,c,body,.009,.029,Tex.Iron)
          wire(g,c,.022,.011,[[x+b*.048,y+.046*a,.006],[x+b*.073,y+.05*a,.006],
             [x+b*.101,y+.029*a,.006],[x+b*.09,y+.003*a,.006],[x+b*.061,y+.005*a,.006],[x+b*.061,y+.016*a,.005]])
       }
    }
 }
},7)

export const listeningLamp=carving('정관헌 회랑 한 등 샹들리에',(g,fine)=>{
 const c=0x4c3f36
 g.lathe(0,0,0,[[.067,0],[.082,-.029],[.051,-.048],[.023,-.06],[.01,-.104],[.01,-.372],
    [.063,-.432],[.062,-.45],[.026,-.473],[.064,-.535],[.039,-.567],[.074,-.607],[.087,-.661]],10,c,Tex.Bronze)
 g.lathe(0,0,0,[[.008,-.763],[.056,-.719],[.057,-.671],[.029,-.622]],10,0xffe5b6)
 if(!fine)return
 for(let j=0;j<4;j++){
    g.set(0,0,0,j*PI/2)
    wire(g,c,0,.012,[[0,-.355,.014],[.053,-.46,.012],[.14,-.445,.009],
       [.107,-.525,.008],[.061,-.527,.008],[.038,-.56,.009],[.109,-.633,.008]])
    wire(g,c,0,.013,[[0,-.105,.011],[.079,-.118,.011],[.119,-.09,.009],[.092,-.045,.009],[.059,-.063,.006]])
    mote(g,c,.062,-.659,0,.042,.019,.021)
 }
},9)

