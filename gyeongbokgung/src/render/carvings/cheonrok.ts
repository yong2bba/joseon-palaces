import type {V3} from '../../plan'
import type {Surface} from '../surface'
import {Stone,stampStone} from '../sculpt'
import {carving,curl,frame,ridge,type Local} from './chisel'

const {abs,cos,sin,PI,hypot,max}=Math
type Corner='북서'|'북동'|'남서'|'남동'

// The bank is the y=0 plane. Positive Z points over the water. Turn
// the muzzle down without stretching the eyes or shortening the brow.
function visage(h:Local,id:Corner){
   const {oval:e,pen}=h
   const late=id==='북서',teeth=id==='남동',thin=id==='남서'
   const R=thin?.148:late?.162:.178
   e(0,.02,0,R,.181,.157,.038)
   e(0,-.024,.049,R,.147,.154,.024)
   e(0,-.093,.095,.121,.083,.113,.025)
   e(0,-.03,.159,.094,.069,.064,.021)
   for(const d of [-1,1]){
      // Plump cheeks, rounded nostrils and a small lobe of the upper lip.
      e(.099*d,-.033,.091,late?.058:.068,.089,.091,.018,d*.329)
      e(.038*d,-.032,.189,.054,.035,.04,.015,d*.401)
      e(.018*d,.022,.184,.036,.029,.043,.013)
      e(.019*d,.016,.219,.011,.009,.011,-.003)
      // Two lips rise towards a deep dimple at each corner.
      pen(.009,[.012*d,-.091,.192,.028],[.061*d,-.102,.172,.029],
         [.099*d,-.087,.157,.028],[.112*d,-.061,.138,.02])
      pen(-.003,[0,-.073,.213,.009],[.067*d,-.068,.196,.011],
         [.103*d,-.053,.169,.009],[.108*d,-.061,.158,.006])
      if(teeth)pen(.005,[d*.042,-.041,.217,.018],[d*.046,-.085,.217,.014],[d*.057,-.103,.205,.008])
      // Recessed seat around the globular eye, with the pupil cut later.
      const x=(thin?.057:.063)*d
      e(x,.051,.169,.049,.049,.048,-.008,d*.416)
      e(x,.053,.163,.041,.038,.043,.006,d*.416)
      pen(.014,[.013*d,.079,.181,.029],[.042*d,.099,.169,.037],
         [.067*d,.098,.16,.035],[.098*d,.128,.115,.025],[.116*d,.166,.036,.013])
      e(.127*d,.066,.101,.035,.044,.039,.013)
      // Tripartite end of the horn above the two coiled brows.
      pen(.01,[0,.133,.133,.024],[.038*d,.173,.087,.02],[.073*d,.184,.063,.008])
   }
   pen(.016,[0,.08,.159,.026],[0,.16,.098,.026],[0,.221,.039,.019],[.004,.246,-.014,.012])
   if(late){
      e(0,-.052,.221,.036,.022,.021,-.004)
      pen(.006,[0,-.073,.208,.031],[0,-.105,.212,.033],[0,-.138,.202,.027])
      e(0,-.123,.213,.044,.041,.027,.009)
   }
}
function brows(g:Surface,s:Stone,h:Local,id:Corner){
   const thin=id==='남서',late=id==='북서'
   for(const d of [-1,1]){
      const x=(thin?.057:.063)*d
      for(const r of [.013,.033]){
         ridge(g,s,t=>h.front(x+.01*d+r*cos(t*2*PI),.052+r*sin(t*2*PI),.24,.108),r*.108+.001,13,.736,.08)
      }
      for(let j=0;j<3;j++){
         ridge(g,s,t=>{
            const [a,b]=curl(t,.712,1.08)
            return h.front(d*(.045+a*(.04-j*.005)),.095+b*(.031-j*.004)+j*.005,.251,.175)
         },.006,16,.836,.29)
         ridge(g,s,t=>h.front(d*(.071+j*.008+.036*t),.111+.074*t+.01*sin(4*t),.253,.287),.006,11,.842,.177)
         ridge(g,s,t=>h.front(d*(.007+.089*t),-.123-j*.014+.032*t-.009*sin(t*4.356),.265,.16),.007,12,.901,.279)
      }
      ridge(g,s,t=>{
         const [a,b]=curl(t,.432,1.56)
         return h.front(d*(.127+a*.025),.064+.035*b,.198,.131)
      },.008,17,.917,.36)
      ridge(g,s,t=>h.front(d*(.016+.034*t),.049-.048*t+.008*sin(PI*t),.258,.127),.006,8,.814,.213)
      ridge(g,s,t=>h.front(.012*d,.107+.107*t,.211,.28),.0061,14,.858,.34)
      if(!late)ridge(g,s,t=>h.front(d*(.023+.087*t),-.047+.021*t-.012*sin(t*PI),.249,.154),.006,11,.861,.212)
   }
   if(late)ridge(g,s,t=>h.front(.003,-.084-.069*t,.283,.096),.006,10,.733,.251)
}

// Paired forked flames. The tips turn back along the legs, in the
// opposite direction to the shallow bands across each paw.
function flame(g:Surface,s:Stone,b:Local,x:number,y:number,k:number,d:number){
   for(let j=0;j<3;j++){
      ridge(g,s,t=>b.front(x+d*k*(.021*j-.124*t-.041*sin(PI*t)),
          y+k*(.026*j+.151*t+.023*sin(4*PI*t)),.583,.625),.012*k,16,1.025,.312)
   }
   ridge(g,s,t=>{
      const [u,v]=curl(t,-.517,1.21)
      return b.front(x+d*k*(u*.04-.117),y+k*(v*.051+.108),.642,.701)
   },.012*k,17,.911,.42)
}

function animal(g:Surface,fine:boolean,id:Corner){
   const nw=id==='북서',se=id==='남동',ne=id==='북동',sw=id==='남서'
   const lean=nw?.269:sw?.388:ne?.2:.294
   const cx=sw?.297:ne?.339:nw?.366:.342
   const s=new Stone([-.893,-.384,-.592],[1.782,1.057,1.462],fine?.0118:.045)
   const b=frame(s),h=frame(s,[cx,nw?.069:se?.079:.064,.467],nw?.361:se?.219:sw?-.151:.014,lean)
   const {oval:e,pen}=b
   // Curved bridge of the back. A long hind leg extends along the
   // wall and the other one folds under the belly almost out of sight.
   const slender=nw?.794:ne?.944:1
   const belly=ne?.313:sw?.319:.298
   e(-.066,belly,-.049,.397,nw?.17:.169,.244,.07,0,.039)
   e(.133,nw?.298:.277,.013,.277,.154,.248,.046)
   e(-.294,nw?.265:.229,-.069,.217,nw?.182:.179,.218,.048,-.161)
   e(-.183,nw?.384:.373,-.121,.144,.073,.137,.031)
   e(-.149,.445,-.078,.102,.027,.113,.011)
   pen(.047,[-.247,.281,-.063,.143],[nw?-.363:-.391,nw?.201:.156,-.003,.142*slender],
      [nw?-.445:-.516,.089,.053,.094*slender],[-.67,.048,.069,.061])
   e(-.674,.029,.088,.094,.054,.134,.012,.223)
   // The uncut stone under the belly holds the weight of the head.
   e(-.137,.024,-.052,nw?.206:.271,.189,.187,.071)
   e(.109,.037,.082,.149,.158,.146,.045)
   for(let j=-1;j<=1;j++){
      pen(.007,[-.646,.052,.079+.063*j,.044],[-.723,.031,.086+.063*j,.039],
         [-.743,.003,.089+.063*j,.026])
   }
   pen(.032,[-.304,.246,-.207,.117],[-.251,.112,-.236,.093],[-.162,.053,-.037,.068])
   e(-.138,.031,.033,.093,.052,.137,.024)
   for(let j=-1;j<=1;j++)e(-.127+.054*j,.023,.14,.036,.049,.066,.007)
   // Short raised tail, folded along the back of the haunch.
   pen(.025,[-.171,.417,-.11,.039],[-.308,.351,-.238,.054],[-.451,.237,-.186,.042],
      [-.507,.139,-.15,.044],[-.61,.067,-.119,.035],[-.672,.043,-.076,.012])
   e(.174,nw?.308:.263,-.028,.206,.166,.225,.061)
   pen(.06,[.16,.278,.064,.184],[cx-.061,.244,.181,.19],[cx,.157,.317,.171])
   // The nearer forepaw wraps below the coping. Flush the palm into
   // the ledge, while keeping the toes below the edge.
   const foot=(d:number)=>cx+d*(d>0?(se?.223:.239):(sw?.228:.243))
   for(const d of [-1,1]){
      const X=foot(d),a=cx+d*(d<0?.235:.131)
      const z=d<0?.482:.458,drop=d<0?(nw?.211:sw?.179:.143):outerDrop(id)
      const k=d===1?(nw?.817:.891):slender
      e(a,d<0?.262:.246,.051,.128*k,.156,.181,.043)
      pen(.031,[a,.251,.119,.131*k],[X-d*.04,.186,.213,.099*k],
         [X-.012*d,.095,.323,.088*k],[X,.053,.416,.087*k],[X,.012,z,.087*k])
      e(X,.025,z,.103*k,.086,.095,.021)
      // Projecting flame on the outside of the elbow.
      pen(.014,[a+d*.06,.21,.162,.077],[a+d*.102,.159,.181,.042],
         [a+d*.108,.21,.107,.026],[a+d*.11,.234,.058,.009])
      for(let j=-1;j<=1;j++){
         const x=X+.064*j*k,r=.034*k
         pen(.005,[x,.064,z-.032,r*1.16],[x,.019,z+.027,r*1.22],
            [x,-drop*.38,z+.045,r*1.17],[x+.009*j,-drop*.82+.012*abs(j),z+.044,r])
         e(x+.007*j,-drop*.819+.014*abs(j),z+.031,r,r*1.151,r*1.277,.005)
         if(j<1&&fine)pen(-.002,[x+.033*k,.037,z+.082*k,.006],
            [x+.033*k,-drop*.46,z+.062*k,.009],[x+.033*k,-drop*.887,z+.052*k,.011])
      }
   }
   // Plane the heels but leave the two front paws suspended over the water.
   s.tool([-.81,-.267,-.49],[.779,0,.403],-.002,(_x,y,z)=>max(y,z-.401))
   s.support=(_x,z)=>-max(0,z-.356)*4.6
   visage(h,id)
   if(fine)s.reduction=(x,y,z)=>abs(x-cx)<.194&&z>.48&&y<.243||z>.481&&y<.039?1:z>.314||x<-.575?2:3
   stampStone(g,s.mesh(p=>{
      const [u,y,z]=h.inverse(p)
      if(y<-.061&&y>-.079&&z>.139&&z<.204&&abs(u)<.093)return .541
      if(z>.201&&abs(y-.014)<.014&&abs(abs(u)-.019)<.012)return .52
      if(z>.116&&y>.018&&y<.086&&abs(u)<.101){
         const d=hypot(abs(u)-(sw?.064:.07),y-.051)
         return d<.014?.787:d>.029?.877:.989
      }
      return 1
   }),1,0xffffff)
   if(!fine)return
   brows(g,s,h,id)
   // Draw the mane over the curved transition from crown to shoulder.
   // Use vertical rays to follow the animal, stopping at the horn.
   for(let j=-10;j<=10;j++){
      ridge(g,s,t=>{
          const z=.034+.451*t,x=cx-.105*(1-t)**2+.0155*j+.008*sin(14*t+.34*j)
          if(z>.388&&abs(j)<3)return
          return b.top(x,z,.6,.483)
      },.0082,22,.916,.351)
   }
   for(const d of [-1,1]){
      const x=foot(d),z=d<0?.482:.458
      const drop=d<0?(nw?.211:sw?.179:.143):outerDrop(id)
      for(let j=0;j<4;j++){
         const a=.063+.033*j
         ridge(g,s,t=>b.front(x-.084+.168*t-.026*j*d,a-.017*sin(PI*t),.635,.487),.009,9,.891,.189)
      }
      for(let k=-1;k<=1;k++){
         const S=d===1?(nw?.817:.891):slender
         const bands=nw&&d<0?6:3
         for(let j=0;j<bands;j++){
            ridge(g,s,t=>b.front(x+(.064*k-.034+.068*t)*S,.011-drop*j/bands-.011*sin(PI*t),z+.131,.195),.0052,8,.694,.16)
         }
      }
      const X=d<0?x-.023:cx+.199
      flame(g,s,b,X,.235,d<0?.981:.827,d<0?1:-1)
   }
   flame(g,s,b,nw?-.398:-.376,.134,1.093,-1)
   for(let j=0;j<5;j++)for(let i=0;i<4;i++){
      ridge(g,s,t=>b.front((nw?-.458:-.488)+i*.061+.064*t+.027*(j%2),
         .309-.049*j-.037*sin(PI*t),.431,.547),nw?.0085:.011,8,nw?.926:1,.114)
   }
   // Scale the shoulders, leaving the flowing mane clear.
   for(const d of [-1,1])for(let i=0;i<(d<0?4:3);i++)for(let j=0;j<5;j++){
      ridge(g,s,t=>{
         const x=d<0?-.046+.061*(i+t+.46*(j%2)):.496+.052*(i+t+.46*(j%2))
         const z=-.169+.075*j+.055*sin(PI*t)**.68
         if(x>cx-.161&&d<0||x>cx+.248&&d>0)return
         return b.top(x,z,.632,.535)
      },nw?.007:.011,7,nw?.784:.938,.067)
   }
   // Hair down the hock and the short rounded toes next to the belly.
   for(let j=0;j<7;j++){
      ridge(g,s,t=>b.top(-.732+.205*t,-.022+.034*j+.017*sin(8*t),.471,.475),.0052,12,.862,.33)
      ridge(g,s,t=>b.front(-.209+.165*t,.048+.015*j-.02*sin(PI*3*t),.3,.187),.0054,9,.87,.2)
   }
   // Scallops run right over the top of the stone and down its back.
   // On the north-west block they are incised more shallowly.
   for(let side=-1;side<=1;side+=2)for(let j=0;j<4;j++)for(let i=0;i<8;i++){
      ridge(g,s,t=>{
         const x=-.455+.085*(i+t+.46*(j%2)),y=.403-.07*j-.058*sin(PI*t)
         if(side>0&&x>.036||x<-.276&&side>0&&j>1)return
         const a=.488+j*.34,u=sin(a),v=cos(a)
         const z=-.053+side*u*.426
         return s.surface([x,.275+.409*v+.277*(y-.398)+.077*(.46-sin(PI*t)),z],[0,v,side*u],.489)
      },nw?.009:.013,8,nw?.896:1.032,.125)
   }
   for(let i=0;i<5;i++)for(let j=0;j<4;j++){
      ridge(g,s,t=>{
         const x=-.279-.073*i-.051*sin(PI*t)
         return b.top(x,-.067+.057*(j+t+.461*(i%2)),.562,.548)
      },nw?.008:.011,7,.837,.272)
   }
   for(let j=0;j<3;j++){
      ridge(g,s,t=>b.top(-.639+.387*t,-.093-.149*t-.026*j,.593,.587),.011,14,.891,.23)
      ridge(g,s,t=>b.top(-.063+.056*cos(PI*t*2),-.089+.064*sin(PI*t*2)+.023*j,.561,.246),.008,13,.877,.37)
   }
}
const outerDrop=(id:Corner)=>id==='남서'?.118:id==='북서'?.066:.09
const figure=(id:Corner)=>carving('천록 '+id,(g,fine)=>animal(g,fine,id),14)
export const bankFigures={북서:figure('북서'),북동:figure('북동'),남서:figure('남서'),남동:figure('남동')}
