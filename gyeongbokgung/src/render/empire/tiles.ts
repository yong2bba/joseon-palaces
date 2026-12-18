// Deoksugung uses the two otherwise vacant atlas cells of the clock
// and banquet ceiling. A unit covers 4 by 4 square stone pavers.
export function paving(g:CanvasRenderingContext2D,ceiling=false){
 const n=g.canvas.width
 let rand=6829
 function r(){rand=Math.imul(rand,1664525)+1013904223|0;return (rand>>>0)/4294967296}
 const N=n/4,m=ceiling?1.5:1.19
 g.save()
 g.resetTransform()
 g.globalAlpha=1
 g.fillStyle=ceiling?'#beb9af':'#887f75'
 g.fillRect(0,0,n,n)
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    const x=i*N,y=j*N,c=ceiling?234+r()*8:208+r()*22
    g.fillStyle='rgb('+c+','+(c-2)+','+(c-5)+')'
    g.fillRect(x+m*.5,y+m*.5,N-m,N-m)
    g.fillStyle='rgba(255,255,255,0.7)'
    g.fillRect(x,y+m,N,m)
    if(ceiling)for(const k of [-1,1])for(let h=0;h<5;h++){
       g.fillStyle='#c9c3bc'
       g.fillRect(x+(h+.5)*N/5,y+(.5+k*.423)*N,1.53,1.62)
       g.fillRect(x+(.5+k*.423)*N,y+(h+.5)*N/5,1.53,1.62)
    }
 }
 if(!ceiling){
    const data=g.getImageData(0,0,n,n),a=data.data
    for(let i=0;i<a.length;i+=4){
       const q=(r()-.5)*41-(r()<.038?57:0)
       a[i]+=q;a[i+1]+=q;a[i+2]+=q
    }
    g.putImageData(data,0,0)
 }
 g.restore()
}

// Woven curtains behind the glass doors. A slight green cast damps the
// bright horizon response of the shared reflective glass material.
export function curtains(g:CanvasRenderingContext2D){
 const n=g.canvas.width
 g.save()
 g.resetTransform()
 const data=g.getImageData(0,0,n,n),a=data.data
 let seed=3793
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const u=i/n,v=j/n,t=u*51.3+.077*Math.cos(v*15+u*2)
    const f=13*Math.cos(t+1.43*Math.cos(t*.4))+4*Math.sin(2.16*t)
    seed=(Math.imul(seed,1664525)+1013904223)|0
    const light=145+f+seed*3.e-9+v*12
    const k=(i+j*n)*4
    a[k]=light-21;a[k+1]=light+1;a[k+2]=light+3;a[k+3]=255
 }
 g.putImageData(data,0,0)
 g.restore()
}

// Two colours of inlaid tile at the veranda entrances. Eight rhombs
// turn around a single joint. The half-diamonds meet across the repeat.
export function starFloor(g:CanvasRenderingContext2D){
 const n=g.canvas.width
 g.save()
 g.resetTransform()
 g.fillStyle='#e1d9cc'
 g.fillRect(0,0,n,n)
 for(const x of [0,1])for(const y of [0,1]){
    g.fillStyle='#899ca1'
    g.beginPath()
    g.moveTo(x*n,(y+.214)*n)
    g.lineTo((x+.214)*n,y*n)
    g.lineTo(x*n,(y-.214)*n)
    g.lineTo((x-.214)*n,y*n)
    g.fill()
 }
 g.translate(n/2,n/2)
 g.save()
 g.rotate(-Math.PI/8)
 for(let j=0;j<8;j++){
    g.rotate(Math.PI/4)
    g.fillStyle=j%2?'#ede7dd':'#7c959f'
    g.beginPath()
    g.moveTo(0,0)
    g.lineTo(n*.22,0)
    g.lineTo(n*.389,n*.159)
    g.lineTo(n*.159,n*.159)
    g.fill()
    g.fillStyle=j%2?'#d4cfc5':'#9bb0b9'
    g.beginPath()
    g.moveTo(0,0)
    g.lineTo(n*.389,n*.159)
    g.lineTo(n*.159,n*.159)
    g.fill()
 }
 g.restore()
 g.fillStyle='#907864'
 for(const v of [-.5,0,.5]){
    g.fillRect(n*v-1,-n*.5,2,n)
    g.fillRect(-n*.5,n*v-1,n,2)
 }
 g.restore()
 grain(g)
}
function grain(g:CanvasRenderingContext2D){
 let seed=3181
 const n=g.canvas.width,a=g.getImageData(0,0,n,n)
 for(let i=0;i<a.data.length;i+=4){
    seed=Math.imul(seed,1664525)+1013904223|0
    const q=seed*7.4e-9
    for(let j=0;j<3;j++)a.data[i+j]+=q
 }
 g.putImageData(a,0,0)
}

// Tight, light-coloured mortar beds with alternate headers, as seen on
// the surviving brick walls of the western buildings. 1.26 by 0.66 m.
export function empireBrick(g:CanvasRenderingContext2D,gray=false){
 const n=g.canvas.width
 g.save()
 g.resetTransform()
 g.fillStyle=gray?'#aca390':'#d4c5ae'
 g.fillRect(0,0,n,n)
 let seed=19
 function random(){seed=Math.imul(seed,1664525)+1013904223|0;return (seed>>>0)/4294967296}
 for(let j=0;j<8;j++){
    const m=j%2?10:5,w=n/m,h=n/8
    for(let i=0;i<=m;i++){
       const x=w*(i-.25),y=j*h,f=random()-.5
       const c=gray?121+38*f:174+f*63
       g.fillStyle=gray?'rgb('+c+','+(c-1)+','+(c-3)+')':
         'rgb('+c+','+(c*.581+random()*21-12)+','+(c*.427+random()*16)+')'
       g.fillRect(x,y+.57,w-1.36,h-2.09)
       g.fillStyle='#48291648'
       g.fillRect(x,y+.49,w-1.366,1.1)
       g.fillStyle='#eff3ee47'
       g.fillRect(x,y+h-2.049,w-1.361,1)
    }
 }
 g.restore()
 grain(g)
}


// One 250 mm encaustic tile. Eight leaves meet at a small pale star.
// Pale diagonal half-squares on adjoining tiles form a single diamond.
function inlay(g:CanvasRenderingContext2D){
 const n=g.canvas.width
 g.save()
 g.setTransform(n,0,0,n,0,0)
 g.globalAlpha=1
 g.fillStyle='#e2d9c5'
 g.fillRect(0,0,1,1)
}
export function encaustic(g:CanvasRenderingContext2D){
 inlay(g)
 const c='#40464a'
 g.fillStyle=c
 for(const x of [0,1])for(const y of [0,1]){
    g.beginPath()
    g.moveTo(x-.29,y)
    g.lineTo(x,y-.29)
    g.lineTo(x+.29,y)
    g.lineTo(x,y+.29)
    g.fill()
 }
 g.translate(.5,.5)
 for(let j=0;j<8;j++){
    g.rotate(Math.PI/4)
    g.fillStyle=j%2?c:'#515a5d'
    g.beginPath()
    g.moveTo(.017,.038);g.lineTo(.017,.306);g.lineTo(.188,.481);g.lineTo(.188,.209)
    g.fill()
 }
 g.restore()
 grain(g)
}
export function meander(g:CanvasRenderingContext2D){
 inlay(g)
 g.fillStyle='#434441'
 g.fillRect(0,0,1,.188);g.fillRect(0,.812,1,.188)
 g.beginPath()
 g.moveTo(-.01,.251);g.lineTo(.129,.251);g.lineTo(.129,.613)
 g.lineTo(.784,.613);g.lineTo(.784,.394);g.lineTo(.423,.394)
 g.lineTo(.423,.471);g.lineTo(.701,.471);g.lineTo(.701,.555)
 g.lineTo(.314,.555);g.lineTo(.314,.324);g.lineTo(.864,.324)
 g.lineTo(.864,.747);g.lineTo(-.01,.747)
 g.fill()
 g.restore()
 grain(g)
}

// A copper sheet courses across a hipped roof on the diagonal.
// The upper fold is lighter than the return under its neighbour.
export function lozenges(g:CanvasRenderingContext2D){
 const n=g.canvas.width
 g.save()
 g.resetTransform()
 g.globalAlpha=1
 g.fillStyle='#37463f'
 g.fillRect(0,0,n,n)
 const l=n/8
 for(let i=-1;i<=8;i++)for(let j=0;j<=16;j++){
    const x=(i+.5*(j%2))*l,y=j*l*.5
    g.save()
    g.translate(x,y);g.scale(l/2,l/2)
    g.beginPath();g.moveTo(0,-1);g.lineTo(1,0);g.lineTo(0,1);g.lineTo(-1,0);g.closePath()
    const c=119+Math.round(7*Math.sin(i*55+j*27))
    g.fillStyle='rgb('+(c-16)+','+c+','+(c+3)+')'
    g.fill()
    g.strokeStyle='#384840'
    g.lineWidth=.044
    g.stroke()
    g.beginPath();g.moveTo(-.94,0);g.lineTo(0,.94);g.lineTo(.94,0)
    g.lineWidth=.038
    g.strokeStyle='#b2b09f';g.stroke()
    g.restore()
 }
 g.restore()
 grain(g)
}
