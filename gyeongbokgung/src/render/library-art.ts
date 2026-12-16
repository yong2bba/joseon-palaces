// Repeating leaves and transoms read from the courtyard photographs.
// Author at the same aspect ratio as the finished leaf, then pack to 256².
type Ctx=CanvasRenderingContext2D
function stroke(g:Ctx,color:string,w:number,...p:number[]){
  g.strokeStyle=color;g.lineWidth=w
  g.beginPath();g.moveTo(p[0],p[1])
  for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
  g.stroke()
}
function edge(g:Ctx,c:string,w:number,x:number,y:number,dx:number,dy:number){
  g.strokeStyle=c;g.lineWidth=w;g.strokeRect(x,y,dx,dy)
}
export function jadeLeaf(g:Ctx){
  g.save();g.scale(2,1)
  g.fillStyle='#2d6760';g.fillRect(0,0,128,256)
  for(const y of [64,192]){
    g.save();g.translate(64,y)
    g.fillStyle='#e7e8db';g.fillRect(-56,-56,112,112)
    g.beginPath();g.rect(-56,-56,112,112);g.clip()
    for(const i of [-1,1])for(const j of [-1,1]){
       g.save();g.scale(i,j)
       // Three diagonal members, with counter-diagonals at the corners.
       for(const t of [56,67,78,89,100])stroke(g,'#164340',4,0,t,t,0)
       for(let s=-33;s<34;s+=11){
          const t=(s+56)*.5
          stroke(g,'#194541',3.25,t-.37,56-t-.37,t+54,110-t)
       }
       g.restore()
    }
    edge(g,'#244b45',3.1,-22,-25,44,50)
    stroke(g,'#19413e',3.5,-56,-25,56,-25)
    stroke(g,'#19413e',3.5,-56,25,56,25)
    edge(g,'#0f3734',4,-54,-54,108,108)
    g.restore()
    edge(g,'#469284',1.61,3,y-61,122,122)
  }
  g.restore()
}
export function goldTransom(g:Ctx){
  g.save();g.scale(1,2)
  g.fillStyle='#f6e3a7';g.fillRect(0,0,256,128)
  const ink='#3c4932',t=256/6
  for(let u=-4;u<11;u++)for(let j=-1;j<=4;j++){
     g.save();g.translate((u+.5)*t,(j+.5)*t)
     for(let k=0;k<4;k++){
        stroke(g,ink,2.4,-t/2,-t/2+1,t/2-1,t/2)
        stroke(g,ink,2.6,-t/2,-t/2+10,t/2-10,t/2)
        stroke(g,ink,2.6,-t/2,-t/2+19,t/2-19,t/2)
        g.rotate(Math.PI/2)
     }
     // Larger alternating open lozenges.
     if((j+u)%2===0){
       g.beginPath();g.moveTo(0,-10.6);g.lineTo(10.6,0);g.lineTo(0,10.6);g.lineTo(-10.6,0)
       g.closePath();g.fill();g.stroke()
     }
     g.restore()
  }
  edge(g,'#284f42',10,2,2,252,124)
  edge(g,'#588477',1.5,2,2,252,124)
  g.restore()
}
// A single sash with a lower timber apron and two rows of glass lights.
export function clearSash(g:Ctx){
  g.save();g.scale(2,1)
  const gradient=g.createLinearGradient(0,26,0,199)
  gradient.addColorStop(0,'#122329');gradient.addColorStop(.58,'#4f6a6a')
  gradient.addColorStop(.73,'#766f50');gradient.addColorStop(.81,'#92a687')
  gradient.addColorStop(1,'#6f7960')
  g.fillStyle='#35685b';g.fillRect(0,0,128,256)
  for(const y of [13,112]){
     g.fillStyle=gradient;g.fillRect(11,y,106,82)
     edge(g,'#18352e',5,11,y,106,82)
     edge(g,'#579187',2.1,7,y-5,114,92)
     stroke(g,'#c6c6ac',1.75,12,y+80,115,y+80)
  }
  edge(g,'#204b46',4,11,211,106,33)
  edge(g,'#53908a',1.8,14,214,100,27)
  edge(g,'#244840',4,1,1,126,254)
  stroke(g,'#7fa485',2.12,5,3,5,252)
  g.restore()
}
