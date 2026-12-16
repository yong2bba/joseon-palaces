import type {V3} from '../../plan'
import {Stone} from '../sculpt'
import type {Surface} from '../surface'
import {carving,curl,frame,ridge,finishBlock,type Local} from './chisel'

const {abs,PI,cos,sin}=Math
// Squared upper lip, shallow sockets at the top of the head and
// high-set brows distinguish the bridge carving from the terrace dragon.
function bridgeMask(h:Local,fine:boolean){
   const {oval:e,pen}=h
   e(0,0,-.034,.258,.226,.248,.052)
   e(0,.042,.131,.216,.133,.164,.051)
   e(0,-.159,.212,.171,.101,.181,.034)
   e(0,.012,.281,.177,.079,.176,.021)
   e(0,.052,.273,.087,.097,.089,.022)
   for(const d of [-1,1]){
      e(.063*d,.052,.321,.073,.061,.097,.015)
      e(.055*d,.042,.41,.019,.017,.018,-.006)
      e(.146*d,.121,.134,.092,.071,.096,-.014,d*.59)
      e(.151*d,.119,.153,.071,.059,.084,.006,d*.673)
      pen(.016,[d*.045,.166,.171,.032],[d*.102,.218,.126,.056],[d*.195,.204,.041,.05],
          [d*.232,.147,-.009,.034],[d*.232,.08,-.129,.021])
      pen(.014,[0,.009,.429,.029],[d*.096,.014,.394,.029],[d*.171,.017,.274,.031],
          [d*.221,.022,.176,.035],[d*.253,-.02,.105,.036],[d*.223,-.085,.04,.014])
      pen(.012,[d*.051,-.019,.404,.021],[d*.14,-.014,.321,.02],[d*.202,.016,.241,.025],
          [d*.232,.04,.197,.022],[d*.245,.009,.128,.015])
      pen(.016,[0,-.129,.377,.018],[d*.091,-.125,.36,.022],[d*.167,-.099,.256,.026],
          [d*.194,-.111,.196,.029],[d*.185,-.172,.174,.019])
      e(d*.246,.041,-.068,.047,.091,.097,.019,-d*.231,.627)
      e(d*.293,.035,-.061,.034,.064,.061,-.013,-d*.23,.647)
   }
   e(0,-.069,.322,.233,.044,.188,-.009)
   for(const d of [-1,1]){
      // The side teeth fill the shallow cut along the jaw. Long upright
      // fangs at the corner contrast with the small central incisors.
      pen(.012,[.163*d,.001,.264,.046],[.168*d,-.066,.268,.034],[.174*d,-.153,.238,.012])
      pen(.015,[.186*d,-.098,.203,.032],[.188*d,-.081,.146,.021],[.19*d,-.025,.127,.018])
      if(fine)for(let k=0;k<3;k++){
         const z=.295-.039*k
         pen(.004,[.132*d,-.007,z,.026],[.133*d,-.078,z,.024])
         pen(.004,[.128*d,-.119,z,.026],[.123*d,-.094,z,.021])
      }
      pen(.013,[d*.138,-.013,.345,.036],[d*.131,-.071,.344,.026],[d*.114,-.128,.341,.012])
      if(fine)for(let i=0;i<3;i++){
         const x=d*(.017+.036*i)
         pen(.004,[x,-.009,.367-.008*i,.024],[x,-.067,.357-.008*i,.021])
         pen(.004,[x,-.126,.36-.008*i,.024],[x,-.089,.35-.008*i,.021])
      }
   }
}
function bridgeLines(g:Surface,s:Stone,h:Local){
   for(const d of [-1,1]){
      for(let i=0;i<3;i++){
         ridge(g,s,t=>h.front(d*(.031+.182*t),.173+.023*i+.039*sin(4.44*t),.303,.376),.013,13,.926,.316)
         ridge(g,s,t=>h.side(d,.03+.029*i+.033*sin(4.96*t),.273-.217*t,.329,.245),.013,12,.889,.36)
      }
      ridge(g,s,t=>h.front(d*(.131+.058*cos(t*PI)),.119-.056*sin(t*PI),.31,.189),.014,13,.881,.14)
      ridge(g,s,t=>{
         const [u,v]=curl(t,.344,1.362)
         return h.side(d,.027+.074*u,-.072+.081*v,.368,.181)
      },.016,18,.883,.439)
      ridge(g,s,t=>h.side(d,-.095+.131*sin(2.853*t),.06+.115*t,.311,.244),.015,12,.893,.346)
      ridge(g,s,t=>h.side(d,-.036+.044*sin(4.09*t),.138+.209*t,.359,.254),.017,14,.912,.261)
      ridge(g,s,t=>h.front(d*(.03+.129*t),-.12+.021*t,.47,.264),.008,11,.844,.21)
      ridge(g,s,t=>h.side(d,-.064+.015*sin(5*t),.408-.156*t,.323,.271),.009,11,.812,.326)
   }
}
// NRICH 1078 and the surviving Yeongjegyo finials. The thick scaly
// neck sweeps across the breast, returning to the block under the head.
function coil(u:number):V3{
   const a=PI*(.739+1.721*u)
   return [-.008+.362*cos(a),.174+.204*u+.053*sin(a*2),-.016+.344*sin(a)]
}
export const bridgeDragon=carving('영제교 좌룡',(g,fine)=>{
   const s=new Stone([-.738,-.128,-.741],[1.57,1.509,1.514],fine?.0168:.069)
   const b=frame(s)
   const h=frame(s,[.089,.808,.045],1.119,-.201,1.016)
   b.oval(-.019,.328,.008,.419,.361,.384,.064)
   b.oval(.033,.486,-.112,.387,.275,.336,.049,0,-.368)
   b.oval(-.073,.283,.169,.326,.256,.284,.039)
   b.pen(.081,[-.22,.389,-.191,.274],[-.109,.582,-.139,.238],[.055,.722,-.031,.236])
   for(let j=0;j<29;j++)s.stroke(coil(j/29),coil((j+1)/29),.169,.169,.019)
   // Scrolls beneath the front coil. Flatten the turned ends like clouds.
   b.pen(.038,[-.354,.071,.12,.112],[-.342,.074,.34,.102],[-.19,.066,.38,.102],[.107,.072,.365,.103])
   b.oval(-.071,.075,.399,.12,.119,.111,.027)
   b.oval(.071,.073,.39,.11,.107,.106,.024)
   // Left shoulder above the tucked leg, and long curved upper arm
   // resting on the coil. The paw closes around a small stone pearl.
   b.oval(.211,.089,.117,.201,.152,.174,.034)
   b.oval(.146,.128,.204,.161,.198,.124,.014)
   b.oval(.196,.379,-.242,.212,.195,.191,.052)
   b.oval(.244,.102,-.24,.201,.144,.183,.04)
   b.oval(.361,.281,.161,.128,.137,.116,.028)
   b.pen(.021,[.217,.537,-.122,.094],[.315,.441,.017,.082],[.369,.356,.077,.065])
   b.oval(.467,.26,.158,.092,.097,.092,.003)
   b.pen(.025,[-.167,.574,.117,.138],[-.029,.482,.295,.119],[.143,.403,.311,.088],[.215,.282,.303,.075])
   for(let j=0;j<4;j++){
      const z=-.33+.074*j
      b.pen(.009,[.304,.134,z,.057],[.391,.071,z+.044,.051],[.412,-.016,z+.053,.037])
      b.pen(.008,[.289,.369,.045+.043*j,.033],[.486,.358,.069+.046*j,.032],
         [.543,.318,.087+.046*j,.027])
      b.pen(.006,[.139+j*.045,.29,.331,.032],[.124+j*.045,.199,.35,.029],[.116+j*.045,.159,.362,.012])
   }
   // Pendant fin and tasselled tip beneath the left ear.
   b.pen(.016,[.084,.732,.258,.071],[.026,.577,.364,.073],[.013,.416,.418,.098],
      [.028,.312,.425,.068],[.035,.217,.401,.028])
   b.oval(.028,.487,.478,.048,.124,.055,-.009,0,-.251)
   for(let j=0;j<4;j++){
      b.pen(.007,[.038,.25,.409,.032],[.059+j*.031,.172,.422,.042],[.061+j*.036,.115,.406,.026])
   }
   // Two short horns follow the crown back. A beard lies on the
   // diagonal rise of the neck and closes the hollow beneath the jaw.
   for(const d of [-1,1]){
      h.pen(.019,[d*.104,.129,.064,.062],[d*.153,.221,-.042,.044],
         [d*.131,.248,-.146,.036],[d*.091,.202,-.207,.021])
      h.pen(.018,[d*.164,.207,-.066,.026],[d*.183,.237,-.092,.019],[d*.197,.219,-.146,.012])
      h.pen(.021,[d*.183,-.061,.113,.072],[d*.192,-.125,.054,.057],
         [d*.174,-.154,-.109,.051],[d*.189,-.255,-.193,.024])
   }
   h.pen(.038,[0,-.145,.144,.133],[0,-.291,.178,.093],[0,-.401,.154,.081],[.021,-.47,.067,.036])
   bridgeMask(h,fine)
   if(fine)s.reduction=(x,y,z)=>y>.677&&x>.133||y>.391&&z>.353||x>.315?1:2
   finishBlock(g,s,fine,g=>{
      bridgeLines(g,s,h)
      for(let j=-3;j<=3;j++){
         ridge(g,s,t=>h.front(.024*j+.014*sin(5.32*t),-.241-.213*t,.37,.314),.0125,13,.915,.34)
      }
      for(const d of [-1,1]){
         for(let i=0;i<5;i++){
            ridge(g,s,t=>h.side(d,-.058-.037*i+.053*sin(4.771*t)-.154*t,
                .062-.336*t,.427,.354),.017,14,.933,.279)
         }
         ridge(g,s,t=>h.front(d*(.098+.059*sin(t*3.5)),.133+.116*t,.336,.525),.015,11,.91,.24)
         ridge(g,s,t=>{
            const [u,v]=curl(t,-1.784,d*1.37)
            return b.front(d*.077+u*.091,.091+v*.091)
         },.016,17,.836,.382)
      }
      for(let j=0;j<29;j++)for(let k=0;k<6;k++){
         ridge(g,s,t=>{
            const u=(j+.864*sin(PI*t))/29,a=PI*(.739+1.721*u)
            const ang=(k+t-2.91+.5*(j%2))*.409
            const [x,y,z]=coil(u),w=.221
            const dir:V3=[cos(a)*cos(ang),sin(ang),sin(a)*cos(ang)]
            const pt:V3=[x+w*dir[0],y+w*dir[1],z+w*dir[2]]
            if(pt[2]>.286&&pt[0]>-.088)return
            if(pt[0]>.285&&pt[1]>.211&&pt[2]>.033)return
            return s.surface(pt,dir,.156)
         },.016,7,.89,.202)
      }
      // Follow the neck towards the ear, then wrap the ball under
      // the claw. Leave the groove down the centre of the fin clear.
      for(let j=0;j<9;j++)for(let i=0;i<6;i++){
         ridge(g,s,t=>{
            const a=.067+(j+t+.39*(i%2))*.145
            const dir:V3=[sin(a),0,cos(a)]
            const y=.231+.057*i-.045*sin(t*PI)
            const pt=s.surface([.703*dir[0],y,.703*dir[2]],dir,.513)
            if(!pt||pt[0]<.103||pt[0]>.377&&y<.36)return
            const [u,v]=h.inverse(pt)
            if(Math.abs(u)<.115&&v>-.491)return
            return pt
         },.013,8,.917,.193)
      }
      for(let j=0;j<3;j++)ridge(g,s,t=>b.side(1,.371+.067*sin(t*3.147),.079+.039*j+.079*t),.015,12,.862,.367)
      for(let i=0;i<4;i++){
         ridge(g,s,t=>b.side(-1,.16+.087*i+.08*sin(t*5.036),-.289+.601*t),.018,13,.865,.136)
         ridge(g,s,t=>b.front(-.299+.341*t,.08+i*.026-.057*sin(4.82*t)),.013,11,.894,.318)
      }
      ridge(g,s,t=>b.front(.029+.066*sin(PI*2*t),.494+.147*cos(PI*2*t)),.014,22,.917,.046)
      for(let j=0;j<5;j++)ridge(g,s,t=>b.front(-.038+j*.033,.626-.229*t+.062*sin(t*3.094)),.012,9,.697,.52)
   },p=>{
      const [x,y,z]=h.inverse(p)
      if(abs(x)>.082&&y>.067&&y<.18&&z>.09&&z<.235)
          return abs(abs(x)-.176)<.034&&abs(y-.121)<.027&&z>.163?.612:z<.169?.674:1
      if(abs(x)<.163&&y<-.048&&y>-.099&&z>.226)return abs(y+.077)<.01?.397:.815
      if(z>.343&&y>.029&&y<.071&&abs(abs(x)-.06)<.017)return .581
      return 1
   })
},9)
