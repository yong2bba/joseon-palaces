import {beastHead} from './stair-beast'
import {scroll} from './side-cheek'
import {fluting} from './stone-bands'
import {carving,curl,finishBlock,frame,ridge} from './chisel'
import {Stone} from '../sculpt'
import type {Surface} from '../surface'
import type {Brush} from '../brush'
import {Tex,paint as p} from '../palette'

const {PI,cos,sin,abs,max,min}=Math
// NRICH 1107. The four masks stand on the first long tread. The
// stone running from each forehead to the coping is nearly straight,
// with steps cut into the belly. Length 1.17–1.19 m, width 300 mm.
const animal=carving('명정전 눈썹과 갈기 석수',(g,fine)=>{
 const s=new Stone([-.238,-.096,-.047],[.476,1.007,1.342],fine?.0061:.026)
 if(fine)s.reduction=(_x,_y,z)=>z<.559?3:z<.819?2:1
 const f=frame(s)
 s.tool([-.157,-.013,-.012],[.157,.827,1.02],.003,(x,y,z)=>{
    const fall=.819-.164*z-.047*z*z
    const height=z>.869?.231:fall-(z>.706?(z-.706)*1.275:0)
    const cut=z<.281?.593:z<.552?.394:z<.888?.184:0
    const a=abs(x)-.134,b=y-height+.057
    return max(Math.hypot(max(0,a),max(0,b))+min(max(a,b),0)-.026,-z,z-.942,cut-y)
 })
 beastHead(s,fine)
 // The low backward sweep and the high outer arc of the eyebrows.
 f.oval(0,.478,.817,.167,.174,.113,.019,0,-.435)
 // In profile the muzzle turns UP. The jaws are joined by a
 // solid panel, just a shallow crease cut behind the raised lip.
 f.oval(0,.256,.999,.186,.129,.162,.023,0,-.358)
 f.oval(0,.341,1.035,.188,.091,.172,.029,0,-.417)
 f.oval(0,.337,1.124,.156,.092,.087,.022,0,-.238)
 f.oval(0,.216,1.075,.149,.079,.082,.018,0,-.13)
 for(const k of [-1,1]){
    f.pen(.013,[.121*k,.317,.688,.035],[.153*k,.413,.678,.04],[.158*k,.483,.699,.041],
       [.157*k,.471,.76,.035],[.127*k,.417,.822,.037])
    f.pen(.013,[.127*k,.451,.945,.034],[.142*k,.483,.917,.029],[.122*k,.535,.865,.034],
       [.094*k,.565,.812,.023])
    f.oval(k*.047,.429,1.142,.068,.052,.048,.017)
    f.oval(k*.044,.415,1.184,.025,.026,.031,-.006)
    f.oval(k*.131,.417,1.003,.035,.046,.047,-.008)
    f.oval(k*.13,.41,1.011,.037,.027,.038,.008)
    f.oval(k*.138,.211,.992,.044,.05,.079,.011,0,-.37)
    f.pen(.01,[k*.156,.306,.937,.053],[k*.181,.287,.989,.031],
       [k*.124,.327,1.146,.028],[k*.04,.366,1.166,.043])
    f.pen(-.003,[k*.189,.247,.975,.027],[k*.185,.267,.996,.013],
       [k*.163,.281,1.059,.011],[k*.135,.298,1.127,.011],
       [k*.077,.301,1.177,.012],[0,.316,1.21,.015])
    f.pen(.004,[k*.076,.308,1.167,.024],[k*.094,.272,1.145,.019],[k*.082,.241,1.138,.012])
    f.pen(.013,[k*.128,.165,1.018,.046],[k*.121,.118,1.06,.046],[k*.128,.061,1.117,.052])
    if(fine)for(let i=0;i<4;i++){
       const u=k*(.031+i*.042)
       f.pen(.007,[u,.161,1.097,.019],[u,.081,1.133,.023],[u,.024,1.167,.024])
       f.oval(u,.167,1.116,.022,.031,.042,.006)
    }
 }
 finishBlock(g,s,fine,()=>{
    for(const k of [-1,1]){
       for(const [z,y,r,d] of [[.869,.408,.079,-1],[.81,.323,.055,1],[.787,.514,.059,-1]]){
          ridge(g,s,t=>{
             const [u,v]=curl(t,1.43,d*1.41)
             return f.side(k,y+r*v,z+r*u,.228,.191)
          },.014,34,.918,.445)
       }
       for(let i=0;i<3;i++)ridge(g,s,t=>f.side(k,.422+.118*sin(PI*t)-.011*cos(7*t),.67+.177*t+.015*i,.239,.149),.007,19,.94,.165)
       for(let i=0;i<5;i++){
          const u=(i+1)*.021
          ridge(g,s,t=>f.top(k*(u+.005*sin(PI*1.436*t)),.793-.366*t,1.036,.681),.007,19,.914,.297)
          ridge(g,s,t=>f.front(k*(.003+.12*t),.571-.021*i+.027*sin(PI*t),1.205,.492),.0085,14,.926,.271)
       }
       for(let i=0;i<9;i++)ridge(g,s,t=>f.front(k*(i*.012+.009*t),.594-.117*t,1.201,.626),.0036,13,.881,.059)
       ridge(g,s,t=>f.front(k*(.038+.084*t),.243-.021*t+.005*sin(4*t),1.232,.189),.0078,22,.862,.161)
    }
 },([x,y,z])=>z>1.053&&abs(y-.311+.048*abs(x)/.181)<.012?.61:y>.39&&y<.44&&abs(x)>.12&&z>.975?.757:1)
},13)

// High: a trailing cloud, two inset rectangles and the coil at its end
// (NRICH 1176). Low: plate 3-46 and the remains of the chased taeguk.
function form(high:boolean){
 function incise(g:Surface,d:number,w:number){
    const trace=(path:(t:number)=>[number,number],r=.013,n=19)=>{
       fluting(g,t=>{
          const [z,y]=path(t)
          return [-d*z,y]
       },r,n,.102,.818)
    }
    trace(t=>{
       const [z,y]=curl(t,-PI*.91,1.575)
       return [1.207+.151*z,.162+.147*y]
    },.012,34)
    if(!high){
       for(const z of [.308,.387])trace(t=>[z+.123*cos(PI*2*t),.454+.118*sin(PI*2*t)],.01)
       trace(t=>[.218+.251*t,.457+.054*sin(PI*2*t)],.012)
    }else{
       for(const [z,y,r] of [[.287,.433,.094],[.194,.388,.061],[.401,.437,.053],[.267,.339,.056],[.467,.397,.05]]){
          trace(t=>{
             const [x,u]=curl(t,2.923,1.16)
             return [z+r*x,y+r*u]
          },.015)
       }
       trace(t=>[.077+.13*t,.579-.137*t-.042*sin(t*5.88)],.014)
       trace(t=>[.076+.171*t,.291+.068*t+.044*sin(t*4.446)],.013)
       trace(t=>[.347+.264*t,.476-.103*t+.031*sin(t*8.398)],.013)
       trace(t=>[.397+.21*t,.344+.046*t+.019*sin(t*7.854)],.012)
    }
    g.set((w+.005)*d,0,0,d*PI/2)
    for(const x of [.291,.762]){
       for(const sign of [-1,1]){
          trace(t=>[x-.151+.302*t,.124+sign*.059],.008,5)
          trace(t=>[x+sign*.153,.072+.107*t],.008,4)
       }
    }
    g.set(w*d,0,0,d*PI/2)
 }
 return carving('명정전 '+(high?'상월대 권운':'하월대 태극')+' 소맷돌',(g,fine)=>scroll(g,'myeong',fine,incise),11)
}
const upper=form(true),lower=form(false)
export function mjSide(g:Brush,outer:boolean,x:number,y:number,w:number,h:number,high:boolean,fine:boolean){
 const piece=outer?high?upper:lower:animal
 const l=outer?high?1.48:x<0?1.47:1.495:high?1.216:1.17
 const rise=outer?high?1.12:x<0?1.05:1.055:high?.806:.79
 const z=outer?-.016:.063
 const foot=outer?y+h+.026-rise:y+.207
 g.pin(x,y+(foot-y)/2-.005,l*.5,w+.021,foot-y+.015,l+.023,p.slab,Tex.Granite)
 g.part(fine?piece.near:piece.far,x,foot,z+l*.5,w,rise,l,outer?p.stone:0xd4cabe)
}
