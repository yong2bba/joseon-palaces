export const rad=Math.PI/180, tau=Math.PI*2
export function clamp(x:number,a=0,b=1){return Math.min(Math.max(x,a),b)}
export function smoothstep(a:number,b:number,x:number){const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
export function mix(a:number,b:number,t:number){return a+(b-a)*t}
