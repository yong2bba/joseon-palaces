// Read between the stiles in plate 017743. Each stroke runs from one
// joint to the next. The same cutting list supplies the actual wood
// and the distant diffuse map. The narrow central bays are left open.
type Line=(x:number,y:number,u:number,v:number)=>void
export function bedchamber(line:Line){
   const add:Line=(x,y,u,v)=>line(x/12,y/30,u/12,v/30)
   for(const k of [0,1]){
      const run:Line=(x,y,u,v)=>add(x,k?30-y:y,u,k?30-v:v)
      for(const y of [3,6])run(0,y,12,y)
      for(const x of [5,6,7])run(x,0,x,2)
      run(4,2,8,2)
      run(4,4,8,4)
      run(4,5,8,5)
      for(const s of [0,1]){
         const bar:Line=(x,y,u,v)=>run(s?12-x:x,y,s?12-u:u,v)
         bar(1,0,1,2);bar(0,2,2,2)
         bar(2,1,2,4);bar(2,1,5,1)
         bar(3,1,3,3);bar(4,1,4,5)
         bar(0,4,2,4);bar(1,4,1,6)
         bar(2,5,5,5);bar(3,4,3,6)
         bar(5,4,5,6)
         bar(4,6,4,15)
      }
   }
   for(const y of [6,12,18,24]){
      if(y!==6&&y!==24)add(0,y,12,y)
   }
   for(const y of [6,12,18]){
      for(const j of [y+1,y+5])add(4,j,8,j)
      for(const s of [0,1]){
         const bar:Line=(x,a,u,b)=>add(s?12-x:x,y+a,s?12-u:u,y+b)
         bar(0,3,4,3)
         for(const k of [0,1]){
            const key:Line=(x,a,u,b)=>bar(x,k?6-a:a,u,k?6-b:b)
            key(1,0,1,2);key(0,2,2,2)
            key(2,1,2,3);key(2,1,4,1)
            key(3,1,3,2);key(3,2,4,2)
         }
      }
   }
}
