// Repeating decoration for individual parts of a bracket set. The curled
// ends run perpendicular to the painted span. Split the long changbang at
// the ends so the floral paintings retain their resolution on a wide bay.
export function bracketArt(g:CanvasRenderingContext2D,finish:()=>void){
  const ink='#19252b',pine='#185744',jade='#51a78a',blue='#206294',verm='#b53927'
  const ivory='#fff2c1',gold='#e59638'
  const fill=(c:string,x=0,y=0,w=256,h=256)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  function stroke(c:string,t:number,d:string){
    g.strokeStyle=c;g.lineWidth=t;g.stroke(new Path2D(d))
  }
  function dot(x:number,y:number,r:number,c:string){
    g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fillStyle=c;g.fill()
  }
  function pair(draw:()=>void){
    g.save();draw();g.translate(0,256);g.scale(1,-1);draw();g.restore()
  }
  function bands(){
    pair(()=>{
      fill('#2f1917',0,0,256,18)
      fill('#d74a2b',0,5,256,9)
      fill('#f5be74',0,16,256,4)
      fill(ink,0,20,256,13)
      fill('#427b8e',0,28,256,11)
      fill('#08785c',0,43,256,6)
    })
  }
  // A washed aquamarine field and two mirror-image meoricho.
  for(const end of [false,true]){
    fill('#56977c')
    for(let i=0;i<256;i+=8)fill('#152f2415',0,i,256,1.5)
    if(end){
      const stripes=[ink,pine,ivory,jade,ink,verm,gold,'#23569a',ivory,ink,verm,'#ea7532',ivory,pine]
      for(let i=0;i<stripes.length;i++){
        const x=223-i*5.3
        stroke(stripes[i],6.84,`M${x-15} 16 L${x} 49 L${x-12} 91 L${x+4} 129 L${x-12} 165 L${x} 207 L${x-15} 240`)
      }
      fill(blue,0,0,138,256)
      pair(()=>{
        for(const [t,c] of [[59,ink],[54,pine],[44,ivory],[41,verm],[34,'#dd6e32'],[28,blue],[22,ink],[19,jade],[8,pine]] as const){
          stroke(c,t,'M0 76 Q31 139 68 71 C103 14 146 65 130 114 Q112 122 102 97')
        }
        for(const [t,c] of [[33,ink],[28,ivory],[25,pine],[17,jade],[12,blue]] as const)
          stroke(c,t,'M28 127 Q51 150 85 85 C96 62 115 64 115 92')
      })
      g.save();g.translate(28,128);g.scale(.437,1)
      for(let i=0;i<9;i++){
        g.rotate(Math.PI*2/9)
        for(const [r,c] of [[24,ink],[21,ivory],[17,verm],[11,'#f07833']] as const){
          g.fillStyle=c;g.beginPath();g.ellipse(0,49,r,1.463*r,0,0,2*Math.PI);g.fill()
        }
      }
      dot(0,0,36,ink);dot(0,0,27,blue);dot(0,0,16,ivory);dot(0,0,10,verm)
      g.restore()
      for(const [x,c,w] of [[0,verm,6],[6,ink,4],[10,ivory,3],[13,pine,4]] as const)fill(c,x,0,w,256)
    }
    bands();finish()
  }
  // Cloud scroll on the end and the contrasting bottom edge of each
  // projecting beam. The middle is picked out at walking distance.
  fill(pine)
  pair(()=>{
    fill(ink,0,0,256,29);fill(verm,0,6,256,16);fill(ivory,0,21,256,4)
    fill(jade,0,33,256,12)
    for(const [weight,c] of [[30,ink],[24,jade],[18,ivory],[13,pine],[8,jade]] as const)
      stroke(c,weight,'M-8 83 C41 109 31 55 78 71 C154 92 133 36 190 68 Q229 83 215 113')
  })
  for(const [r,c] of [[42,ink],[35,ivory],[29,verm],[18,gold],[10,ivory]] as const)
    dot(130,128,r,c)
  finish()
  // Visible vertical face of a carved tip. Thin dark keyline and two
  // crossed petals, repeated separately on each end.
  fill('#14322c')
  for(const [w,col,k] of [[21,verm,12],[11,gold,28],[7,ink,37],[5,ivory,47]] as const){
    g.strokeStyle=col;g.lineWidth=w;g.strokeRect(k,k,256-2*k,256-2*k)
  }
  for(const k of [0,1]){
    g.save()
    if(k){g.translate(256,0);g.scale(-1,1)}
    for(const [w,c] of [[36,ink],[30,ivory],[22,jade],[8,blue]] as const)
      stroke(c,w,'M69 54 C74 124 183 134 181 200')
    g.restore()
  }
  dot(128,128,22,'#edc876');dot(128,128,12,verm)
  finish()
  // Deep blue panel between blocks. It receives very little reflected light.
  fill('#214b67')
  pair(()=>{
     fill('#11252e',0,0,256,26)
     fill('#28605a',0,11,256,8)
     fill('#882d22',0,32,256,7)
     for(const [w,c] of [[14,ink],[11,jade],[6,pine]] as const)
       stroke(c,w,'M-14 48 H34 L57 75 L84 55 L128 100 L172 55 L199 75 L222 48 H266')
  })
  finish()
  // Veneer on the lateral arm seen from in front. Light ridges pick up
  // ground bounce. Shadowed lower edges separate the stacked members.
  fill(pine)
  pair(()=>{
    fill(ink,0,0,256,44);fill(verm,0,9,256,20);fill('#ffe5bb',0,26,256,6)
    fill(jade,0,40,256,29);fill('#6baf7c',0,77,256,7)
  })
  for(const x of [33,223]){
    for(const [r,c] of [[26,ink],[22,'#9cc697'],[18,pine],[9,'#92b893']] as const)
      dot(x,126,r,c)
  }
  finish()
}
