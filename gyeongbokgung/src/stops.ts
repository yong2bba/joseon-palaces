import {entrance} from './edition'
import {known,type V2} from './plan'
import {stores} from './jars'
import {start,type Visit} from './walk'

export type Stop=Visit&{id:string;title:string;hanja:string;pin:V2}
function stop(id:string,x:number,z:number,tilt=0,zoom=4.86,title?:string,hanja?:string):Stop{
 const b=known(id),[u,v]=b.center
 return {id,title:title||b.name,hanja:hanja||b.hanja,yaw:Math.atan2(u-x,z-v),tilt,zoom,x,z,pin:b.center}
}
const westStore=stores.find(s=>s.name==='서장고 북단')!
export const visits:Stop[]=entrance.visits??[
  {...stop('광화문',start.x,start.z),...start},
  stop('흥례문',2,-81,-.038),
  stop('영제교',10.56,-145.418,.209,3.744),
  stop('근정문',-4,-174,-.047),
  stop('근정전',2.22,-224,-.019),
  stop('사정전',.18,-333.645,-.188,3.88),
  stop('강녕전',-6.2,-380.25,-.043),
  stop('교태전',.25,-426.84,-.069),
  {...stop('자경전',78.44,-474.91,-.077,4.521),yaw:.764},
  stop('자선당',93.419,-333.209,-.054,4.726,'동궁 자선당'),
  {...stop('내소주방',78.67,-396.6,-.071,4.72),yaw:-.47},
  {...stop('약방',-162.5,-298,-.036,4.86,'궐내각사 약방'),yaw:-.3573},
  stop('수정전',-92.8,-306,-.016),
  stop('경회루',-141.77,-363.95,.016,3.78),
  stop('선원전',171.28,-678.41,-.027,4.91),
  stop('향원정',-8.36,-665.27,.032),
  stop('장안당',1.9,-790.9,-.097,4.41,'건청궁 장안당'),
  stop('집옥재',-83.83,-825.89,-.078),
  {...stop('태원전',-245.046,-756.069,-.108,4.332),yaw:.758},
  stop('신무문',-129.33,-832.84,-.06),
  stop('건춘문',224.63,-239.51,-.063),
  stop('영추문',-268.32,-255.84,-.042),
  stop('내사복',-184.801,-74.645,-.034,4.78),
  {id:westStore.place.id,title:'예성문 서장고',hanja:'醬庫',pin:[westStore.x,westStore.z],x:-79.66,z:-658.218,yaw:-1.205,tilt:.151,zoom:3.695},
  {...stop('흥복전',-16.813,-507.172,.05,4.83),yaw:.378},
]
