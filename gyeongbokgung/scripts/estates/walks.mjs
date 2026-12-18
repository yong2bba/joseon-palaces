// Offline itineraries for the keyboard, GPU and replay checks. The points
// are in the same post-grid frame as the buildings. Ordinary users choose
// either a shortcut or the connected, surveyed path on the map.
import {at} from './kit.mjs'
import {pair,rad,offset} from './survey.mjs'

export function itineraries(e){
 const spot=(id,u=0,v=0,tilt=-.072,yaw=0,zoom=4.76)=>{
   const b=e.get(id),[x,z]=pair(at(b,u,v))
   return {x,z,yaw:yaw-b.orientation*rad,tilt,zoom}
 }
 const pin=id=>{
   const stop=e.stops[id]
   if(!stop)throw Error('안내 지점 누락 '+id)
   const {x,z,yaw,tilt,zoom}=stop
   return {x,z,yaw,tilt,zoom}
 }
 const journey=(start,stations,minimum)=>{
   const labels={}
   const stops=stations.map(point=>{
     if(typeof point==='string'){
       labels[point]=point
       return [point,...e.get(point).center]
     }
     const [name,target,u=0,v=0,id]=point
     if(id)labels[name]=id
     return typeof target==='string'?[name,...pair(at(e.get(target),u,v))]:point
   })
   return {start,stops,labels,minimum}
 }
 const shot=(id,time=6,pose=pin(id),lead=.43,tail=.59,drag)=>[id,time,pose,lead,tail,...(drag?[drag]:[])]
 const pan=(id,drag=-127,time=6,back=0)=>{
   const p=pin(id)
   p.x-=back*Math.sin(p.yaw)
   p.z+=back*Math.cos(p.yaw)
   return shot(id,time,p,.26,time-2.37,[1.82,time-.69,drag,18])
 }
 function enter(palace,hall,wall,samples,jumps,axis,minimum,film,routes={}){
   const {gate,start}=e.visits[palace]
   const {x,z}=spot(gate,1.13,-11.68)
   const views=[gate,hall,...samples].map((name,i)=>[name,['move','move','pan','idle','pan'][i]])
   for(const id of [...views.map(v=>v[0]),...jumps])pin(id)
   const collisions=[[hall],wall]
   e.walks[palace]={gate,hall,pad:{x,z,yaw:0},collisions,routes:{axis:journey(start,[gate,...axis],minimum),...routes},samples:views,jumps,film}
 }
 if(e.scene==='donggwol'){
   enter('changdeokgung','인정전',['돈화문-남궁장-001'],
     ['부용정','희정당','청의정'],['인정전','주합루','홍화문','이문원','존덕정','명정전','금천교','청의정','대조전','돈화문'],
     ['금천교','진선문','인정문',['인정전 마당','인정전',0,36],['인정전 월대','인정전',0,11.01,'인정전']],205,
     [shot('돈화문'),shot('돈화문 통로',10,spot('돈화문',.16,9.4,-.092)),shot('진선문'),
       shot('인정문'),shot('인정전',8),pan('선정전',155),pan('부용정',-202,8,2.46),shot('청의정',6,spot('청의정',.06,-8.078,.032,Math.PI,4.12),.38,3.82,[2.45,5.6,102,-12])],
     {east:journey(pin('인정전'),['숙장문',['동궁 북쪽',173.64,.22],'영안문','주작문',['장고 앞',211.77,7.58],
         ['창경궁 조정','명정전',0,33],['창경궁 명정전','명정전',0,16,'명정전']],310),
      garden:journey(spot('영안문',0,7.85),['서화문-2','취미문','광선문-2','영화문-2',
          ['부용지 동쪽','부용정',19,-16],'어수문',['주합루 앞','주합루',0,7.13,'주합루']],248)})
   enter('changgyeonggung','명정전',['홍화문과 옥천교-홍화문북익장-001'],
     ['숭문당','춘당대','관풍각'],['명정전','춘당대','인정전','통명전 터','주합루','영안문','관덕정','문정전','청의정','홍화문'],
     ['옥천교','명정문',['명정전 조정','명정전',0,29],['명정전 월대','명정전',0,7.74,'명정전']],138,
     [shot('홍화문'),shot('홍화문 통로',10,spot('홍화문',.15,9.42,-.092)),shot('옥천교',7,spot('옥천교',1.73,13,.08)),
        shot('명정문'),shot('명정전',7),pan('문정전',157),pan('통명전 터',-134),pan('관풍각',-188)],
      {toChangdeok:journey(pin('명정전'),[['주작문 길',211.77,7.58],'주작문','영안문',['동궁 북쪽',173.64,.22],'숙장문','인정문',['창덕궁 인정전','인정전',0,32,'인정전']],342)})
 }
 if(e.scene==='deoksugung'){
   enter('deoksugung','중화전',['대한문과 조원문-궁장-001',-1],
     ['석조전','정관헌','중명전'],['중화전','석조전','선원전','함녕전','중명전','돈덕전','환벽정','정관헌','의효전','대한문'],
     ['금천교','조원문',['중화문 앞',1.46,83.502],'중화문',['중화전 조정','중화전',0,32],['중화전 월대','중화전',0,10.42,'중화전']],269,
     [shot('대한문'),shot('대한문 통로',10,spot('대한문',.15,9.7,-.081)),shot('중화문'),shot('중화전',8),
       pan('석어당',91),shot('석조전',7),pan('정관헌',154),pan('돈덕전'),pan('중명전',98)])
 }
 if(e.scene==='gyeonghuigung'){
   const road=(name,x,z)=>[name,...pair(offset([0,0],-30.79,x,z))]
   enter('gyeonghuigung','숭정전',['흥원문과 남쪽 궁장-담장-022',-1],
     ['경현당','자정전','융무당'],['숭정전','경현당','광명전','자정전','영취정','흥정당','양덕당','존현각','회상전','흥화문'],
     ['금천교','건명문',road('건명문 안 어도',184.938,126.921),road('어도 꺾임',75.068,123.852),['외행각 안쪽',1,124],
       '숭정문',['숭정전 조정','숭정전',0,27],['숭정전 월대','숭정전',0,8.12,'숭정전'],'자정문',['자정전 앞','자정전',0,6.32,'자정전']],441,
     [shot('흥화문'),shot('흥화문 통로',10,spot('흥화문',.15,9.7,-.088)),shot('금천교',7,spot('금천교',2.2,14.37,.076)),
       shot('건명문'),shot('숭정문'),shot('숭정전',8),pan('자정전',-91),pan('경현당',132),pan('영취정',39)],
     {prince:journey(spot('영상문',0,3.21),['영상문','삼선문',['양덕당 뒤','양덕당',0,-6.23],'계명문','광지문','병례문',['병례문 안','병례문',0,-4.17]],110)})
 }
 return e
}
