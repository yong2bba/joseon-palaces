// The central sight line alone can be clear through a narrow gate while
// its post fills half the frame. Probe a shallow rectangle of directions
// within the landscape camera. Count nearby obstructions, not background.
export function framing(estate,eye,yaw,tilt,parent,range){
  const sn=Math.sin(yaw),cs=Math.cos(yaw),sy=Math.sin(tilt),cy=Math.cos(tilt)
  const [x,y,z]=eye
  const depth=Math.min(3.82,range+.12)
  let blocked=0,loss=0
  for(const v of [-.232,-.037,.177,.378]){
    const ahead=(cy+v*sy)*depth,height=y+(v*cy-sy)*depth
    for(const u of [-.573,-.37,-.185,0,.185,.37,.573]){
       const point=[x+sn*ahead+cs*u*depth,height,z-cs*ahead+sn*u*depth]
       const t=estate.eye(eye,point,.045,parent)
       if(t>=.997)continue
       const cost=Math.pow(1-.815*t,1.35)
       loss+=cost*(Math.abs(u)<.28?1.57:.87)*(v<-.07?.65:1.22)
       blocked++
    }
  }
  return {blocked,loss}
}
