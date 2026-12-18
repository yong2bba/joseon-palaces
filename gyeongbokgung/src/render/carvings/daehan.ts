import {Stone} from '../sculpt'
import {studRow} from './hardware'
import {carving,frame,finishBlock,curl,ridge} from './chisel'

const {max,abs,sin,PI}=Math

// No. 34-1 in the Deoksugung ledger. The carved part occupies 800 of
// the 1540 mm terminal, on a 170 mm slab, with a separate tail stone.
// 2005 survey photos 3-278–280. Unlike the dragon by the throne steps,
// the upper jaw is very wide and flat. Both rows of teeth are exposed.
export const sleeveDragon=carving('대한문 용두 조각석',(g,fine)=>{
 const s=new Stone([-.302,-.049,-.069],[.604,.748,.962],fine?.0075:.027)
 if(fine)s.reduction=(x,y,z)=>y<.151||z<.04?3:(y<.284&&z>.661||z>.567&&y>.291||Math.abs(x)>.156&&y>.404)?1:2
 const h=frame(s),{oval,pen}=h
 s.tool([-.23,-.02,0],[.23,.17,.8],.004,(x,y,z)=>max(abs(x)-.228,-y-.012,y-.17,-z,z-.8))
 s.tool([-.22,.137,0],[.22,.555,.392],.015,(x,y,z)=>
    max(abs(x)-.194,.147-y,y-.546,-z,z-.32+.17*(y-.357))-.008)
 // The broad cheeks and almost rectangular projecting upper muzzle.
 oval(0,.394,.371,.208,.198,.276,.045)
 oval(0,.429,.537,.197,.186,.19,.046)
 oval(0,.472,.601,.174,.072,.122,.014)
 oval(0,.387,.637,.205,.077,.139,.013)
 oval(0,.306,.594,.184,.05,.181,.009)
 oval(0,.338,.657,.208,.021,.139,-.007)
 // The two ribbed forepaws frame a short grooved beard.
 for(const k of [-1,1]){
   pen(.013,[.178*k,.241,.16,.063],[.151*k,.221,.532,.055],[.146*k,.208,.677,.068])
   pen(.012,[.193*k,.443,.186,.039],[.201*k,.338,.213,.044],[.195*k,.267,.205,.04],
       [.194*k,.244,.381,.046],[.193*k,.239,.524,.043],[.177*k,.229,.664,.054])
   pen(-.006,[.227*k,.238,.346,.009],[.228*k,.198,.514,.018],[.218*k,.194,.603,.013])
   oval(.143*k,.221,.585,.069,.069,.14,.021)
   for(let j=0;j<4;j++){
      const x=k*(.063+.042*j),z=.775-.014*abs(j-1.25)
      pen(.003,[x,.225,.646,.028],[x,.247,z-.069,.026],[x,.224,z-.019,.019],[x,.177,z,.011])
   }
   pen(.022,[.065*k,.492,.701,.059],[.145*k,.51,.61,.041],[.189*k,.566,.509,.039],
      [.198*k,.56,.423,.029],[.158*k,.541,.36,.027])
   oval(.173*k,.457,.568,.066,.074,.074,.005)
   oval(.234*k,.448,.563,.044,.052,.052,-.006)
   oval(.206*k,.449,.565,.034,.033,.033,.002)
   pen(.012,[.191*k,.42,.621,.02],[.213*k,.392,.521,.024],[.209*k,.416,.435,.019])
   // Forward-looking drilled nostrils and slightly flared alae.
   oval(.083*k,.454,.713,.087,.056,.081,.009)
   oval(.059*k,.445,.761,.023,.023,.057,-.006)
   pen(.012,[.116*k,.414,.756,.026],[.16*k,.442,.681,.021],[.196*k,.406,.623,.029],[.206*k,.377,.492,.019])
   pen(-.004,[.149*k,.429,.771,.013],[.195*k,.423,.694,.013],[.204*k,.393,.643,.011],[.221*k,.369,.5,.011])
   // A looped ear beside the eye, and the flat strap across the poll.
   oval(.17*k,.384,.391,.052,.086,.095,.021)
   oval(.211*k,.378,.384,.028,.064,.059,-.01)
   pen(.006,[.173*k,.498,.443,.038],[.168*k,.538,.369,.046],
      [.123*k,.561,.264,.049],[.084*k,.546,.169,.027],[.041*k,.541,.134,.019])
   pen(.006,[.018*k,.584,.503,.027],[.039*k,.606,.433,.037],
      [.076*k,.602,.36,.041],[.121*k,.581,.326,.026])
   oval(.196*k,.362,.077,.034,.119,.065,.007)
   pen(.008,[.198*k,.388,.113,.017],[.219*k,.312,.141,.032],[.213*k,.24,.201,.018])
   if(fine){
      for(let j=1;j<4;j++){
         const x=k*(.043+.042*j)
         pen(-.003,[x,.259,.701,.006],[x,.23,.759,.008],[x,.183,.777,.009])
      }
      for(let j=0;j<4;j++){
         const x=k*(.022+.042*j)
         oval(x,.336,.754-1.54*x*x,.022,.027,.028,.002)
         oval(x,.311,.748-1.54*x*x,.021,.014,.023,.002)
      }
      for(let j=0;j<3;j++)oval(k*(.047+.04*j),.61-.01*j,.53-j*.037,.024,.024,.025,.005)
   }else oval(0,.337,.689,.168,.032,.078,.008)
 }
 pen(.013,[0,.543,.405,.047],[0,.55,.215,.054],[0,.563,.04,.033])
 for(let i=-2;i<=2;i++)pen(.002,[i*.017,.164,.701,.012],[i*.018,.225,.694,.012],[i*.018,.266,.654,.01])
 finishBlock(g,s,fine,g=>{
   for(const k of [-1,1]){
      const trace=(y:number,z:number)=>h.side(k,y,z,.316,.223)
      // The cloud arms embossed into the shoulder return into a scroll.
      for(const [a,b,r,t] of [[.305,.127,.063,.88],[.454,.107,.049,.73],[.377,.394,.057,1.68]]){
         ridge(g,s,u=>{
            const [x,y]=curl(u,t,-1.18)
            return trace(a+r*y,b+r*x)
         },.011,23,.81,.28)
      }
      ridge(g,s,t=>trace(.47-.194*sin(PI*t*.54),.063+.133*t),.018,22,.88)
      ridge(g,s,t=>trace(.284+.021*sin(t*PI)+.125*t*t,.128+.14*t),.01)
      for(let j=0;j<5;j++)ridge(g,s,t=>trace(.319+j*.014+.071*t*t,.33+t*.223),.005,16,.712,.28)
      ridge(g,s,t=>trace(.414+.072*sin(t*PI),.537+t*.174),.008)
      for(let i=0;i<4;i++)ridge(g,s,t=>h.top(k*(.04+.036*i),.08+t*.143,.701,.214),.005,12,.695,.13)
      for(const z of [.316,.431])ridge(g,s,t=>{
          const [x,y]=curl(t,-.91,1.4)
          return h.top(k*.06+x*.051,z+y*.052,.71,.254)
      },.009,19,.696)
   }
 },([x,y,z])=>y>.413&&y<.481&&z>.684&&z<.75&&abs(abs(x)-.066)<.024?.275:
      abs(abs(x)-.212)<.034&&Math.hypot(y-.449,z-.563)<.036?.62:
      z>.726&&y>.304&&y<.358?.891:.99)
},11)

// Read the two halves separately. Eleven studs per row on the side
// doors, thirteen on the larger leaves of the middle opening.
export const middleRow=studRow('대한문',13),flankRow=studRow('대한문',11)
