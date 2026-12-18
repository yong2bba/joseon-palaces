// Resolve the page before building any spatial index. SSR tools can choose
// the same entry before loading plan.ts, without a browser global or a URL.
export const palaces=['gyeongbokgung','changdeokgung','changgyeonggung','deoksugung','gyeonghuigung'] as const
export type PalaceId=typeof palaces[number]
export let page:PalaceId='gyeongbokgung'
export function selectPalace(slug:string){
  if(!palaces.includes(slug as PalaceId))throw Error('알 수 없는 궁궐 '+slug)
  page=slug as PalaceId
}
if(!import.meta.env.SSR)selectPalace(document.documentElement.dataset.palace||page)
