// 북궐도형 CAD의 좌표를 편집하기 쉽게 정규화. 축척 막대 끝 중앙 y=2350,2940.
export const rasterScale=2730/1400, skew=0.0103, ox=700, oy=1000
const c=Math.cos(skew),s=Math.sin(skew)
export function sheet(i,j) {
  const a=i/rasterScale-ox,b=j/rasterScale-oy
  return [ox+a*c-b*s,oy+b*c+a*s]
}
export function source(x,y) {
  const a=x-ox,b=y-oy
  return [(ox+a*c+b*s)*rasterScale,(oy+b*c-a*s)*rasterScale]
}
export const barScale=150/(2940-2350)*rasterScale
export const centre=[709.8,1895.0]
export const m=0.475
export function metres(x,y){return [(x-centre[0])*m,(y-centre[1])*m]}
export function mapCoords(x,z){return [x/m+centre[0],z/m+centre[1]]}
