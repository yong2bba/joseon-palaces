// Optional high-resolution walk with the HUD hidden. As for --window in
// measure.mjs, a one-use loopback URL allows a normal browser with GPU
// acceleration to run a fixed-size frame. No remote debugging is needed.
import {createServer} from 'node:http'
import {randomBytes} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {extname,join} from 'node:path'
import assert from 'node:assert/strict'
import {build} from 'vite'
import {entry,palace} from './palace.mjs'

async function film(settings,replay){
   const status=document.getElementById('status')
   const send=async(path,body)=>{
      const r=await fetch(path,{method:'POST',body})
      if(!r.ok)throw Error(await r.text())
   }
   try{
      const frame=document.querySelector('iframe')
      const scale=Math.min(devicePixelRatio,2)
      const width=frame.width=1920/scale,height=frame.height=1080/scale
      const fit=Math.min(1,innerWidth/width,(innerHeight-60)/height)
      frame.style.transform='translateX('+Math.max(0,(innerWidth-width*fit)/2)+'px) scale('+fit+')'
      frame.src='./'+settings.entry+'?test'
      const win=frame.contentWindow
      while(!win.document.documentElement?.dataset.ready)await new Promise(requestAnimationFrame)
      const game=win.palaceTest
      const device=game.device()
      if(device.width!==1920||device.height!==1080)throw Error('브라우저 배율을 100%로 맞춰 주세요')
      game.hud(false)
      const canvas=win.document.querySelector('#palace')
      let previous=Promise.resolve()
      const journal=await replay(settings,{
         width,height,
         visit:start=>game.visit(start,true),
         key:down=>win.dispatchEvent(new win.KeyboardEvent(down?'keydown':'keyup',
            {key:'ArrowUp',code:'ArrowUp',bubbles:true,cancelable:true})),
         mouse:(event,x,y)=>canvas.dispatchEvent(new win.PointerEvent('pointer'+event,
            {clientX:x,clientY:y,pointerType:'mouse',pointerId:79,bubbles:true})),
         advance:(dt,draw)=>game.advance(dt,draw),
         async capture(i,no,f){
            if(f%12===0)status.textContent=settings.shots[i][0]+' · '+(f+1)+' / '+settings.frames
            const image=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.969))
            if(!image)throw Error('그림을 저장할 수 없습니다')
            await previous
            previous=send('frame/'+i+'/'+no+'/'+f,image)
         },
         shot:()=>previous
      })
      await send('end',JSON.stringify({journal,device}))
      status.textContent='촬영 완료 · 결과를 저장했습니다'
   }catch(e){
      status.textContent='촬영 실패 · '+e
      await send('error',String(e)).catch(()=>{})
   }
}

export async function recordWindow(options,replay,save){
   await build({mode:'test',logLevel:'warn'})
   const files='.work/dist-test'
   const mime={'.woff2':'font/woff2','.js':'text/javascript','.css':'text/css','.txt':'text/plain'}
   const prefix='/'+randomBytes(16).toString('hex')+'/'
   const {shots,fps,proof,selection}=options
   const frames=shots.reduce((n,s)=>n+s[1]*fps,0)
   const settings={...options,entry:'scene/'+entry,frames}
   const page='<!doctype html><html lang="ko"><meta charset="utf-8"><title>'+palace+' · 로컬 촬영</title>'+
     '<style>body{margin:0;background:#16332d;color:white;font:15px system-ui;overflow:hidden;text-align:center}iframe{display:block;border:0;transform-origin:top left;pointer-events:none}</style>'+
     '<p id="status">산책 영상을 준비하고 있습니다</p><iframe tabindex="-1"></iframe>'+
     '<script>('+film.toString()+')('+JSON.stringify(settings)+','+replay.toString()+')</script></html>'
   let count=0
   const expected=proof?5*shots.filter((_,i)=>!selection||selection.includes(String(i))).length:frames
   const {promise,resolve,reject}=Promise.withResolvers()
   const server=createServer(async(req,res)=>{
      const reply=(status,body='',type='text/plain')=>{
         res.writeHead(status,{'content-type':type,'cache-control':'no-store','referrer-policy':'no-referrer'})
         res.end(body)
      }
      try{
         if(req.headers.host!==host||!req.url.startsWith(prefix))return reply(404)
         const path=new URL(req.url,origin).pathname.slice(prefix.length)
         if(req.method==='GET'){
            if(path==='')return reply(200,page,'text/html; charset=utf-8')
            if(path===settings.entry)return reply(200,readFileSync(join(files,entry,'index.html')),'text/html; charset=utf-8')
            const asset=/^scene\/((?:assets|fonts)\/[a-zA-Z0-9._-]+)$/.exec(path)?.[1]
            if(asset&&mime[extname(asset)])return reply(200,readFileSync(join(files,asset)),mime[extname(asset)])
            return reply(404)
         }
         if(req.method!=='POST'||req.headers.origin!==origin)return reply(404)
         let n=0
         const parts=[]
         for await(const part of req){n+=part.length;assert(n<5000000);parts.push(part)}
         const bytes=Buffer.concat(parts)
         if(path==='error')throw Error(bytes.toString())
         if(path==='end'){
            assert.equal(count,expected)
            const msg=JSON.parse(bytes)
            assert.equal(msg.device.width,1920)
            assert.equal(msg.device.height,1080)
            reply(200)
            resolve(msg)
            return
         }
         const frame=/^frame\/(\d+)\/(\d+)\/(\d+)$/.exec(path)
         if(!frame)return reply(404)
         const [i,no,f]=frame.slice(1).map(Number)
         assert(shots[i]&&no>=0&&no<(proof?5:shots[i][1]*fps))
         assert(count<expected&&(proof||f===count))
         assert.equal(bytes.readUInt16BE(0),0xffd8)
         assert.equal(bytes.readUInt16BE(n-2),0xffd9)
         await save(i,no,f,bytes)
         count++
         reply(200)
      }catch(e){reply(400,e.message);reject(e)}
   })
   await new Promise(done=>server.listen(0,'127.0.0.1',done))
   const host='127.0.0.1:'+server.address().port,origin='http://'+host
   const timer=setTimeout(()=>reject(Error('촬영 시간 초과')),1800000)
   try{
      console.log('이 컴퓨터의 브라우저에서 열기',origin+prefix)
      return await promise
   }finally{clearTimeout(timer);server.close()}
}
