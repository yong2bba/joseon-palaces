// Sections read in the local post grid. Keep the attribution of the grid
// separate from the (usually weaker) evidence for a vertical profile.
export function detail(e,id,{note,source={},survey,...props}){
  const b=e.get(id)
  if(!note)throw Error('입면 근거 '+id)
  Object.assign(b,{tier:'A',rank:3},props)
  b.survey={...b.survey,...survey}
  const {court,ganpo,upperGanpo,upper,upperCrown,upperEave,eave,tablet}=b.survey
  const {platform,columnHeight,height}=b
  const test=(ok,key)=>{if(!ok)throw Error(id+' '+key)}
  if(court){
    for(const [x,z,w,d,h,n] of court.beds)test(w>0&&d>0&&n>0&&n%1===0&&h>0,'기단')
    for(const [x,z,a,w,l,n,lo,hi,design] of court.flights){
      test(w>0&&l>0&&n>0&&n%1===0&&hi>lo&&(hi-lo)/n<(design?.style==='juham'||design?.style==='flight'||design?.style==='roll'||design?.section?.edges?.length===n+1?.275:.23),'층계')
      test(court.beds.some(([u,v,r,t,h,_,drop=0])=>Math.abs(x-u)<=r/2+.01&&Math.abs(z-v)<=t/2+.01&&Math.abs(hi-h+drop*((z-v)/t+.5))<.002),'층계 참')
      if(design?.section){
        const {edges,rise}=design.section
        const above=hi-lo-(n-1)*rise
        test(edges.length===n+1&&edges[0]===0&&Math.abs(edges.at(-1)-l)<.001&&edges.slice(1).every((v,j)=>v>edges[j]),'디딤선')
        test(above>0&&above<=.275&&rise>0&&rise<=.275,'디딤높이')
      }
      if(design?.panel){
        const [,width,length,count]=design.panel
        const projection=Math.sqrt(length**2-(count*(hi-lo)/n)**2)
        test(width<w&&count>=1&&count<n&&projection<l,'답도')
      }
    }
    test(court.beds.some(q=>q[4]===platform),'초석 높이')
  }
  for(const po of [ganpo,upperGanpo])if(po)test(po.every((arr,i)=>arr.length===b.grid[i].length),'간포 수')
  if(eave)test(eave>platform+columnHeight&&height>eave,'주심도리')
  if(upper)test(upperCrown<upperEave&&upperEave<height&&upperCrown>b.survey.upperBase&&b.survey.upperBase>eave,'상층')
  if(b.survey.figures)test(b.survey.figures.length===b.survey.figurines,'잡상 도상')
  if(tablet)test(tablet.field.every((q,i)=>q>0&&q<tablet.frame[i]&&tablet.frame[i]<=tablet.outline[i]),'현판')
  b.source={...b.source,...source,notes:b.source.notes+' / '+note}
  return b
}
export const board=(w,h,r=.098,tail=0,drop=0,color='white')=>{
  const mm=x=>+x.toFixed(3)
  return {frame:[w,h],field:[mm(w-2*r),mm(h-2*r)],outline:[mm(w+tail*2),mm(h+drop)],color}
}
