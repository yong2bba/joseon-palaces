import {get} from './input'
import type {Walk} from './walk'
import {normalize,searchPlaces} from './destinations'
import {visits,type Stop} from './stops'

export const num=(n:number)=>String(n+1).padStart(2,'0')
export class Directory{
  private list=get('visits')
  private query=get<HTMLInputElement>('find')
  private erase=get('clear-find')
  places:Stop[]=visits
  highlighted:Stop[]=[]
  walking=false
  get searching(){return this.places!==visits}
  constructor(private walk:Walk,private changed:()=>void,private choose:(stop:Stop)=>void){
     const {query,erase}=this
     const setMode=(walk:boolean)=>{
       this.walking=walk
       get('jump-mode').setAttribute('aria-pressed',String(!walk))
       get('walk-mode').setAttribute('aria-pressed',String(walk))
     }
     get('jump-mode').onclick=()=>setMode(false)
     get('walk-mode').onclick=()=>setMode(true)
     erase.onclick=()=>{this.reset();this.changed()}
     query.addEventListener('input',()=>{this.filter();this.changed()})
     query.addEventListener('keydown',ev=>{
       if(ev.isComposing||ev.keyCode===229)return
       if(ev.key==='Escape'&&query.value){
          ev.preventDefault()
          this.reset();this.changed()
       }
       if(ev.key==='Enter'&&this.searching&&this.places.length){
          ev.preventDefault()
          query.blur()
          this.choose(this.places[0])
       }
     })
     this.filter()
  }
  reset(){
    this.query.value=''
    this.filter()
  }
  private filter(){
     const q=this.query.value.trim()
     this.places=q?searchPlaces(q,[this.walk.x,this.walk.z]):visits
     this.highlighted=this.places.filter(v=>q&&[v.title,v.hanja,'name' in v?String(v.name):''].some(s=>normalize(s)===normalize(q)))
     this.erase.hidden=!q
     const fragment=document.createDocumentFragment()
     for(const [j,v] of this.places.entries()){
       const button=document.createElement('button')
       button.dataset.id=v.id
       const index=document.createElement('span')
       index.className='index';index.textContent=num(j)
       const name=document.createElement('span')
       name.className='caption';name.textContent=v.title
       if('area' in v&&v.area!==v.title){
          const area=document.createElement('small')
          area.className='vicinity'
          area.textContent=String(v.area)
          name.append(area)
       }
       const hanja=document.createElement('span')
       hanja.className='reading';hanja.textContent=v.hanja
       button.append(index,name,hanja)
       button.addEventListener('click',()=>this.choose(v))
       fragment.append(button)
     }
     if(!this.places.length){
        const n=document.createElement('p')
        n.className='empty';n.setAttribute('role','status')
        n.textContent='일치하는 지명이 없습니다.'
        fragment.append(n)
     }
     this.list.replaceChildren(fragment)
     this.list.scrollTop=0
  }
}
