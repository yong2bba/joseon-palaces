// Canvas grey levels as chisel heights, in a 512-unit square.
const {sin,cos,PI}=Math
type Ctx=CanvasRenderingContext2D
export class Cut{
  constructor(readonly g:Ctx){
    g.lineCap='round'
    g.lineJoin='round'
  }
  ink(z:number){return 'rgb('+z+','+z+','+z+')'}
  line(code:string|Path2D,z:number,width:number){
    const g=this.g
    g.lineWidth=width
    g.strokeStyle=this.ink(z)
    g.stroke(typeof code==='string'?new Path2D(code):code)
  }
  plate(code:string|Path2D,z:number,root=0,groove=102){
    const g=this.g,d=typeof code==='string'?new Path2D(code):code
    if(root)this.line(d,groove,root*2)
    g.fillStyle=this.ink(z)
    g.fill(d)
  }
  oval(x:number,y:number,w:number,h:number,z:number,a=0,rim=0,low=99){
    const d=new Path2D()
    d.ellipse(x,y,w,h,a,0,PI*2)
    this.plate(d,z,rim,low)
  }
  flower(x:number,y:number,r:number,n:number){
    for(let i=0;i<n;i++){
       const a=i*2*PI/n
       this.oval(x+.593*r*cos(a),y+.593*r*sin(a),r*.45,r*.312,207,a,1.88)
    }
    this.oval(x,y,.313*r,.313*r,231,0,2.6)
  }
  scroll(x:number,y:number,r:number,start=0,angle=6.77,width=r*.26,level=167){
    const d=new Path2D()
    for(let i=0;i<=30;i++){
       const a=start+i*angle/30,t=r*(1-i*.0296)
       d.lineTo(x+t*cos(a),y+t*sin(a))
    }
    this.line(d,92,width+4)
    this.line(d,level,width)
  }
}
