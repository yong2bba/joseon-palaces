// Offline real-time replay. Motion comes from key events sent to the game
// and its normal collision and gait solvers, independent of capture speed.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {once} from 'node:events'
import {execFileSync,spawn} from 'node:child_process'
import {app,at,desktop,launch,server,step} from './browser.mjs'

const fps=24
const proof=process.argv.includes('--proof')
const base='.work/reel'
const shots=[
 // Location, time, initial position, seconds at rest on each side.
 ['광화문 월대',6,{x:-3.14,z:49.82,yaw:.061,tilt:-.033,zoom:5.2},1,.37],
 ['광화문 홍예',12,{x:.37,z:10.47,yaw:-.019,tilt:-.068,zoom:4.68},0,.08,[3.65,10,0,88,true]],
 ['흥례문 답도',7,{x:-2.73,z:-101.64,yaw:.002,tilt:.11,zoom:3.25},.18,2.5,[3.89,6.49,-116,-94]],
 ['영제교',7,{x:5.583,z:-140.87,yaw:-.016,tilt:.089,zoom:4.48},.12,.4,[2.16,6.29,-35,15]],
 ['근정전 마당',6,{x:4.82,z:-223.4,yaw:-.083,tilt:-.03,zoom:5.16},.27,.52],
 ['근정전 월대',10,{x:2.25,z:-248.2,yaw:0,tilt:-.159,zoom:4.96},0,.46],
 ['강녕전',8,{x:5.87,z:-391.52,yaw:-2.1,tilt:.026,zoom:3.63},.16,4.031,[4.08,7.31,-457,38]],
 ['경회지',9,{x:-148.21,z:-363.41,yaw:1.487,tilt:.036,zoom:3.951},.16,5.09,[4.02,7.09,173,6]],
 ['건청궁',6,{x:-.13,z:-787.1,yaw:-.307,tilt:-.114,zoom:3.91},.12,1.47],
 ['취향교',11,{x:-.88,z:-756.35,yaw:Math.PI-.007,tilt:.063,zoom:4.47},.39,1.14],
 ['신무문',8,{x:-129.33,z:-832.84,yaw:-.088,tilt:-.063,zoom:5.27},0,1.39]
]
const frames=shots.reduce((n,row)=>n+row[1]*fps,0)
assert.ok(frames>=30*fps&&frames<=90*fps)
fs.mkdirSync(base,{recursive:true})
function encoder(){
  const child=spawn('ffmpeg',['-nostdin','-hide_banner','-loglevel','error','-y',
     '-framerate',String(fps),'-f','image2pipe','-vcodec','mjpeg','-i','pipe:0',
     '-an','-vf','scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p',
     '-c:v','libvpx-vp9','-b:v','0','-crf','24','-row-mt','1','-cpu-used','4','-threads','4',
     '-g',String(fps*4),'-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',base+'/walk.webm'
  ],{stdio:['pipe','inherit','inherit']})
  const exited=once(child,'close')
  let error=null
  child.stdin.on('error',e=>error=e)
  return {
     async frame(bytes){
        if(error)throw error
        if(!child.stdin.write(bytes))await once(child.stdin,'drain')
     },
     async finish(){
        child.stdin.end()
        const [code]=await exited
        assert.equal(code,0,'동영상 인코딩')
     }
  }
}
async function play(url){
   const browser=await launch()
   let movie
   const journal=[]
   try{
      const viewport=proof?{width:880,height:495}:{width:1280,height:720}
      const {page,check}=await app(browser,url,{...desktop,viewport})
      if(!proof)movie=encoder()
      let offset=0
      for(const [i,[name,time,start,lead,tail,drag]] of shots.entries()){
         if(proof&&process.env.SHOTS&&!process.env.SHOTS.split(',').includes(String(i)))continue
         const a=await at(page,start,true),n=time*fps
         let atEnd=a,lowest=Infinity,cut=0,paused=0,visible=0,holding=false
         const labels=new Set()
         const spots=[0,1,2,3,4].map(j=>Math.floor((n-1)*j*.25))
         for(let f=0;f<n;f++){
            if(f===Math.round(lead*fps)){await page.keyboard.down('ArrowUp');holding=true}
            if(f===n-Math.round(tail*fps)){await page.keyboard.up('ArrowUp');holding=false}
            if(drag){
               const [begin,stop,dx,dy,back]=drag,first=Math.round(begin*fps),last=Math.round(stop*fps)
               const x=(viewport.width-dx)*.5,y=viewport.height*.4
               if(f===first){
                  await page.mouse.move(x,y)
                  await page.mouse.down()
               }
               if(f>=first&&f<=last){
                  const t=(f-first)/(last-first)
                  const eased=.5-.5*Math.cos(t*Math.PI*(back?2:1))
                  await page.mouse.move(x+eased*dx,y+eased*dy)
               }
               if(f===last)await page.mouse.up()
            }
            const draw=!proof||spots.includes(f)
            const prev=atEnd
            atEnd=await step(page,1/fps,draw)
            labels.add(atEnd.name)
            lowest=Math.min(lowest,atEnd.range)
            if(atEnd.cut)cut++
            if(holding&&atEnd.distance-prev.distance<.0003)paused++
            if(draw){
               const bytes=await page.screenshot({type:'jpeg',quality:95,timeout:45000})
               if(proof)fs.writeFileSync(base+'/'+i+'-'+(visible++)+'.jpg',bytes)
               else{
                  await movie.frame(bytes)
                  if((f+1)%(fps*4)===0)console.log(name,offset+f+1,'/',frames)
               }
            }
         }
         await page.keyboard.up('ArrowUp')
         const row={name,start:offset/fps,time,metres:+(atEnd.distance-a.distance).toFixed(2),
            end:atEnd.pos.map(v=>+v.toFixed(3)),minRange:+lowest.toFixed(2),hiddenFrames:cut,stalledFrames:paused,labels:[...labels]}
         console.log(JSON.stringify(row))
         if(!proof){
           assert.ok(row.metres>2&&!cut&&paused<fps,name+' 동선 재확인')
         }
         journal.push(row)
         offset+=n
         check()
      }
   }finally{
      await browser.close()
      if(movie)await movie.finish()
   }
   if(proof)return
   const m=JSON.parse(execFileSync('ffprobe',['-v','error','-count_frames','-show_entries',
     'stream=codec_name,width,height,nb_read_frames,r_frame_rate:format=duration','-of','json',base+'/walk.webm']))
   const v=m.streams[0]
   assert.equal(v.codec_name,'vp9')
   assert.equal(+v.nb_read_frames,frames)
   assert.ok(Math.abs(+m.format.duration-frames/fps)<.05)
   fs.renameSync(base+'/walk.webm','artifacts/walk.webm')
   fs.writeFileSync('artifacts/walk.json',JSON.stringify({fps,frames,video:m,shots:journal,source:'문화재청 북궐도형 모사도 · 공공누리 제1유형. 산봉우리 위치 및 높이 © OpenStreetMap 기여자 · ODbL 1.0 · https://www.openstreetmap.org/copyright'},null,2)+'\n')
   console.log('artifacts/walk.webm',frames/fps+'초',v.width+'×'+v.height,frames+'프레임')
}
const s=await server(process.argv.includes('--built'))
try{await play(s.url)}finally{await s.close()}
