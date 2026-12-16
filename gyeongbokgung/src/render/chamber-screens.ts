import {bedchamber} from './carvings/lattice'

// One leaf per repeat, with a separate band above the lintel. The rectangles
// are joinery, not text. A small shadow and an offset face keep the edge of
// each strip legible as the image is minified on the long flanking bays.
export function chamberScreens(g:CanvasRenderingContext2D,finish:()=>void){
 const fill=(c:string,x=0,y=0,w=256,h=256)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 const stroke=(c:string,t:number,x:number,y:number,w:number,h:number)=>{
    g.strokeStyle=c;g.lineWidth=t;g.strokeRect(x,y,w,h)
 }
 function rule(c:string,w:number,x:number,y:number,u:number,v:number){
    g.lineWidth=w;g.strokeStyle=c;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
 }
 const paper=()=>{
   const f=g.createLinearGradient(0,0,20,256)
   f.addColorStop(0,'#bcb4a0');f.addColorStop(.36,'#fff5db')
   f.addColorStop(.81,'#f7f1d9');f.addColorStop(1,'#dbd5ba')
   g.fillStyle=f;g.fillRect(0,0,256,256)
 }
 // Three aligned lights, each four units wide.
 paper()
 for(const [color,t,k] of [['#56422d',6.1,1],['#aa986f',4.57,0],['#e9d6a9',1.37,-1]] as const){
   g.save()
   g.translate(15+k*2,250+k)
   g.scale(1,-.43)
   bedchamber((x,y,u,v)=>rule(color,t,x*226,y*568,u*226,v*568))
   g.restore()
 }
 stroke('#70593c',19,8,4,240,248)
 stroke('#c4ae80',12,9,5,238,246)
 stroke('#e0cc99',2,13,7,230,242)
 stroke('#58341c',3,1,1,254,254)
 finish()
 // Side rooms and Sujeongjeon. A fine screen over a paper field, paired
 // bronze fastenings and close-set horizontal rails at the ends.
 paper()
 for(let x=25;x<248;x+=17.2){
    fill('#453b2f',x-3,5,6.9,246)
    fill('#809071',x-2.4,5,4,245)
 }
 for(const y of [11,15,19,24,29,34,39,44,49,123,127,131,135,139,209,214,219,224,229,234,239,244]){
    fill('#59442e',9,y,238,2.94)
    fill('#92a07f',9,y,237,1.73)
 }
 stroke('#2e4a3c',21,9,3,238,250)
 stroke('#95a082',15,9,3,238,250)
 stroke('#dcc394',2,16,9,224,238)
 stroke('#30241d',4,2,1,252,254)
 for(const x of [6,227])for(const y of [38,201]){
    fill('#211e19',x,y,24,5);fill('#ae8a55',x+16,y+1,3,2.3)
 }
 finish()
 // A transom spans half a bay. Square mesh crossed by oblique tracery.
 fill('#463725')
 const diamond=(x:number,y:number,t:number,color:string)=>{
   g.lineWidth=t;g.strokeStyle=color
   g.beginPath();g.moveTo(x,y-49);g.lineTo(x+16,y);g.lineTo(x,y+49);g.lineTo(x-16,y);g.closePath();g.stroke()
 }
 for(let i=0;i<=8;i++)for(let j=0;j<5;j++){
    const x=i*32+(j%2)*16,y=j*49+33
    diamond(x,y,5,'#c7b382')
    diamond(x,y,1.67,'#fbebbb')
    if(i%2===j%2){
       fill('#ecd7a2',x-4,y-13,8,26)
       fill('#f9ebcd',x-8,y-5,16,11)
    }
 }
 stroke('#b09866',10,4,8,248,241)
 stroke('#e6d294',3,8,18,240,220)
 stroke('#5c4430',4,2,2,252,252)
 finish()
 // The red panels below the leaves carry light square insets.
 fill('#843127')
 for(let x=0;x<256;x+=64){
    fill('#622720',x+7,33,52,185)
    fill('#baad91',x+10,40,46,174)
    fill('#efe5c9',x+12,48,42,160)
    fill('#f4edda',x+12,57,40,147)
    fill('#ac5540',x+2,13,4,229)
 }
 finish()
 // Dense square brick paving below the raised wooden end rooms.
 fill('#aca48f')
 for(let i=0;i<8;i++)for(let j=0;j<8;j++){
    const t=67+((i*5+j*13+i*j)%17)
    fill('rgb('+t+','+(t+1)+','+(t+2)+')',i*32+1,j*32+1,30.7,30.7)
    fill('#696664',i*32+1,j*32+1,30.7,.94)
 }
 finish()
}
