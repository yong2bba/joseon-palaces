import {mkdirSync} from 'node:fs'
import sharp from 'sharp'

// Diagnostic drawing only. The saved OSM polygons never enter the renderer.
export async function drawComparisons(surveys,roofs){
 const cols=6,w=358,h=302,top=152,margin=36,bottom=111
 const W=cols*w+2*margin,H=top+Math.ceil(surveys.length/cols)*h+bottom
 const blue='#2b6591',red='#a04b35',ink='#223633',green='#196552',soft='#5f7069'
 const items=['<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" font-family="Apple SD Gothic Neo, NanumGothic, Noto Sans CJK KR, sans-serif"><rect width="100%" height="100%" fill="#f5f2e9"/>']
 const add=s=>items.push(s)
 const text=(x,y,s,pt=18,c=ink,bold='',anchor='start')=>add('<text x="'+x+'" y="'+y+'" fill="'+c+'" font-size="'+pt+'" font-weight="'+(bold||400)+'" text-anchor="'+anchor+'">'+s+'</text>')
 text(53,65,'북궐도형과 현대 건물 외곽',40,ink,750)
 text(54,110,'경복궁  ·  '+surveys.length+'곳의 너비와 깊이 비교     /     단위  m     /     각 칸의 눈금  5 m',21,soft)
 for(const [j,[label,color]] of [['모델 주열·육축 등',green],['기와 면 볼록 외곽',red],['현대 OSM',blue]].entries()){
   const x=W-892+281*j
   add('<rect x="'+x+'" y="52" width="34" height="24" rx="1" stroke="'+color+'" stroke-width="2.5" fill="'+color+'" fill-opacity=".11"/>')
   text(x+48,73,label,23,color,650)
 }
 for(let i=0;i<surveys.length;i++){
   const q=surveys[i],r=roofs[i],left=i%cols*w+margin,y=top+Math.floor(i/cols)*h,cx=left+w/2,cy=y+141
   const factor=Math.min((w-43)/Math.max(q.outline[0],r.size[0]+.64),(h-107)/Math.max(q.outline[1],r.size[1]+.5))
   const point=(p,model)=>[cx+(p[0]-(model?r.middle[0]:0))*factor,cy+(p[1]-(model?r.middle[1]:0))*factor]
   const polygon=(v,model,col,fill,dash='')=>add('<polygon points="'+v.map(a=>point(a,model).map(k=>k.toFixed(2)).join(',')).join(' ')+'" fill="'+col+'" fill-opacity="'+fill+'" stroke-width="2.38" stroke="'+col+'" stroke-linejoin="round" stroke-dasharray="'+dash+'"/>')
   add('<rect x="'+(left+4)+'" y="'+y+'" width="'+(w-9)+'" height="'+(h-10)+'" fill="#fffef9" stroke="#d9d8ce" />')
   for(const side of [-1,1])for(let a=0;a<.5*Math.max(w,h);a+=factor*5){
     if(a===0&&side<0)continue
     const u=cx+a*side,v=cy+a*side
     if(a<(w-27)/2)add('<path d="M'+u+' '+(y+40)+'v203" stroke="#dde2da" stroke-width="'+(a===0?2:1)+'"/>')
     if(a<99)add('<path d="M'+(left+14)+' '+v+'h'+(w-28)+'" stroke="#dde2da" stroke-width="'+(a===0?2:1)+'"/>')
   }
   text(left+18,y+28,q.n+(r.group.length>1?' 일원':''),21,ink,700)
   text(left+w-16,y+26,'way '+q.s.id,15,soft,400,'end')
   for(const v of r.profiles)polygon(v,true,red,.077)
   for(const v of r.colLines)polygon(v,true,green,.111)
   polygon(q.trace,false,blue,.064,'8 4')
   const pair=xs=>xs.map(x=>x.toFixed(1)).join(' × ')
   text(left+18,y+274,pair(r.size),18,red,600)
   text(left+w-19,y+274,pair(q.outline),18,blue,600,'end')
 }
 text(54,H-65,'치수 차이를 보기 위해 각 모델의 처마 범위와 현대 사각형의 중심·축을 맞췄다.  묶은 별동과 실제 중심 간격은 data/scale.md에 표시했다.',20,ink)
 text(54,H-27,'대조 자료   북궐도형 CAD  ·  문화재청  /  © OpenStreetMap contributors, ODbL 1.0  ·  https://www.openstreetmap.org/copyright',18,soft)
 add('</svg>')
 mkdirSync('artifacts',{recursive:true})
 await sharp(Buffer.from(items.join(''))).png().toFile('artifacts/footprint-check.png')
}
