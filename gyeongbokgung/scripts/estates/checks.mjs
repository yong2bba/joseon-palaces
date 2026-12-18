// These comparisons use *another transcription* of published totals,
// of sums in cheok, or the original OSM outlines. They detect regressions.
// Control points used to place a building are explicitly identified.
export function controls(e,page){
 const buildings=[],distances=[],osmFiles=e.map.osmFiles
 const record=(id,surface,size,role,source,overrides={})=>{
   const b=e.get(id),osm=overrides.osm??b.source.osm
   const swap=osm&&!size&&e.control(osm,b.orientation).size[1]>e.control(osm,b.orientation).size[0]
   if(!size&&!osm)throw new Error('확인 치수 없음 '+id)
   buildings.push({id,role,surface,source,...(osm?{osm}:{}),...(swap?{swap:true}:{}),...(size?{size}:{}),...overrides})
 }
 const published=(id,w,d,source,surface='grid')=>record(id,surface,[w,d],'보정',source)
 const text=(id,w,d,p)=>record(id,'grid',[w*.31,d*.31],'문헌 환산','고종 연간 궁궐지 전자 '+p+'쪽 간살 합 '+w+'×'+d+'자, 1자 0.31 m 가정')
 const outline=(id,role,source,overrides)=>record(id,'roof',undefined,role,source,overrides)
 const span=(a,b,role='보정',source='OSM 외곽 중심을 배치에 참조',metres)=>distances.push({ids:[a,b],role,source,...(metres?{metres}:{})})
 e.checks[page]={osmFiles,buildings,distances}
 return {record,published,text,outline,span}
}
