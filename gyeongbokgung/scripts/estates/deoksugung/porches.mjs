// Local metres. Slabs and walls give left, rear, right and front bounds.
// Posts are centres and widths, rails join two points. Stairs start from
// the top nosing and carry turn, clear width, run and riser count.
// These sections feed both the scene and the pedestrian/camera index.
const mm=x=>Math.round(x*1000)/1000
export function porches(e){
 function portico(id,head){
   const b=e.get(id)
   const value={slabs:[],rooms:[],posts:[],rails:[],head,stairs:[]}
   b.survey={...b.survey,portico:value}
   b.bracket='plain'
   const record=k=>(...values)=>value[k].push(values.map(mm))
   const post=(x,z,w,d=w)=>record('posts')(x,z,w,d)
   return {b,slab:record('slabs'),room:record('rooms'),rail:record('rails'),post,stair:record('stairs')}
 }
 {
   // 2014 준공도 394,396,397. The 12.950 dimension on the north wall
   // belongs to the central room. Six shafts project in front of it.
   const {b,slab,room,rail,stair,post}=portico('석조전',7.411)
   const dx=47.55/17,front=dx*2.5
   // The rusticated piers frame an open lower gallery, separate from
   // the upper walk at +2.876 m. Landings and entrance cheeks close its ends.
   const blocks=[],enclosed=[]
   b.survey.portico.arcade={soffit:2.394,pier:1.249,blocks,enclosed}
   slab(-24.334,-10.475,24.334,13.128)
   slab(-7.56,13.128,7.56,15.876)
   slab(-7.003,-15.82,7.003,-10.475)
   room(-20.844,-10.475,20.844,9.386)
   room(-6.597,-15.5,6.597,-10.475)
   room(-4.165,9.386,4.165,12.039)
   for(const s of [-1,1]){
     const l=s===1?12.89:-24.334,r=s===1?24.334:-12.89
     slab(l,-15.82,r,-10.475)
     room(s===1?12.89:-20.844,-15.5,s===1?20.844:-12.89,-10.475)
     room(s===1?20.844:-23.412,-5.068,s===1?23.412:-20.844,-.46)
     enclosed.push(s===1?[20.844,-7.5,27.078,1.97]:[-27.078,-7.5,-20.844,1.97])
     enclosed.push(s===1?[20.844,-15.512,23.775,-15.213]:[-23.775,-15.512,-20.844,-15.213])
     rail(s*20.844,-15.433,s*23.775,-15.433)
     // Separate the stairwell from the lower porch. The four small
     // side cheek walls and two large plinths at the foot of the flights follow both projection lines.
     blocks.push([s*6.992,18.315,.979,5.464,2.876],[s*6.992,21.89,1.881,1.875,2.906])
     blocks.push([s*26.711,4.754,.771,5.634,2.94],[s*26.711,-10.284,.771,5.634,2.941])
     slab(s===1?24.334:-27.078,-7.5,s===1?27.078:-24.334,1.97)
     for(let j=0;j<3;j++)post(s*dx*(j+.5),15.275,1.061)
     for(let j=0;j<7;j++)post(s*(front+j*dx),12.565,1.046)
     for(let j=1;j<=10;j++)if(j!==5&&j!==6)post(s*23.775,12.565-j*2.784,1.051)
     for(let j=0;j<4;j++)post(s*26.52,1.429-j*2.784,1.03)
     stair(s*25.147,1.97,0,2.145,5.569,16)
     stair(s*25.147,-7.5,180,2.145,5.569,16)
     rail(s*front,12.565,s*23.775,12.565)
     rail(s*front,12.565,s*front,15.275)
     rail(s*23.775,12.565,s*23.775,1.429)
     rail(s*23.775,-6.923,s*23.775,-15.275)
     rail(s*26.52,-6.923,s*26.52,1.429)
   }
   stair(0,15.876,0,12.949,6.039,17)
   enclosed.push([-7.56,14.927,7.56,15.876])
 }
 {
   // 2009 복원도 257, 273. Side galleries return by different amounts.
   const {slab,room,rail,stair,post}=portico('중명전',4.625)
   const xs=[-10.3175,-7.5175,-4.5475,-1.5775,1.4725,4.4825,7.4725,10.3175]
   slab(-10.626,-5.805,10.626,11.046)
   slab(-5.253,-11.048,10.626,-5.805)
   slab(-1.891,11.046,1.794,12.561)
   room(-8.326,-5.805,8.346,7.902)
   room(-5.253,-11.038,8.346,-5.805)
   room(-1.649,7.902,1.546,9.188)
   // A full-height masonry stack interrupts the west gallery.
   room(-11.177,1.884,-10.212,3.124)
   for(const x of xs)post(x,10.735,.65,.61)
   for(const x of [xs[3],xs[4]])post(x,12.265,.501)
   for(const s of [-1,1]){
      const x=10.3175*s,n=s===1?8:6
      for(let j=1;j<=n;j++)post(x,10.735-j*(s===1?21.47/8:16.24/6),.591)
      rail(x,10.735,x,s===1?-10.735:-5.505)
      rail(x,10.735,s===1?xs[4]:xs[3],10.735)
      rail(s===1?xs[4]:xs[3],10.735,s===1?xs[4]:xs[3],12.265)
   }
   rail(8.346,-10.735,10.3175,-10.735)
   stair(-.0525,12.561,0,2.679,1.957,6)
   stair(-9.184,-5.805,180,1.479,1.327,4)
 }
 {
   // 정관헌 보수도면. Three public stairs and the back door of the
   // enclosed room. Two corner posts belong to both elevations.
   const {b,slab,room,rail,stair,post}=portico('정관헌',4.12)
   slab(-9.754,-6.902,9.754,6.886)
   room(-7.629,-6.902,7.582,4.369)
   for(let j=0;j<8;j++){
      const x=b.grid[0].slice(0,j).reduce((a,v)=>a+v,-b.width*.5)
      post(x,6.689,.271)
   }
   for(const s of [-1,1]){
      const x=s*9.5615
      for(let j=0;j<5;j++){
         const z=b.grid[1].slice(0,j).reduce((a,v)=>a+v,-b.depth*.5)
         post(x,z,.272)
      }
      stair(s*9.754,.01,90*s,2.086,1.617,5)
      rail(x,-6.689,x,-1.121);rail(x,1.141,x,6.689)
      rail(x,6.689,b.grid[0].slice(0,s<0?3:4).reduce((a,v)=>a+v,-b.width*.5),6.689)
   }
   stair(-.056,6.886,0,2.214,1.637,5)
   slab(-1.289,-7.172,.058,-6.902)
   stair(-.616,-7.172,180,1.254,1.129,4)
   b.survey.portico.plinths=[[-6.573,-8.189,-3.247,-6.902,.274]]
 }

 {
   // 돈덕전 간가도, 재현설계도, 정면 사진. 2017년 발굴 평면과 대조한 계단.
   // The order of these posts is shared with empire/hotel.ts. North
   // and west meet at the outer corner of the dining room.
   const {b,slab,room,rail,stair,post}=portico('돈덕전',4.248)
   slab(-15.92,-19.51,5.49,-15.54)
   slab(-15.92,-15.54,13.69,-7.34)
   slab(-15.92,-7.34,15.92,4.65)
   slab(-15.92,4.65,15.92,9.32)
   slab(-15.92,9.32,15.92,17.52)
   slab(-3.795,17.52,3.795,19.51)
   room(-15.92,-17.29,5.49,-15.54)
   room(-15.92,-15.54,13.69,-7.34)
   room(-13.61,-7.34,13.69,4.65)
   room(-13.61,4.65,15.92,9.32)
   room(-15.92,9.32,15.92,15.399)
   room(13.69,-13.355,17.43,-7.451)
   room(17.43,-12.563,18.69,-8.251)
   room(-17.647,9.618,-15.92,15.191)
   room(-18.703,10.448,-17.647,14.261)
   room(15.92,7.161,17.669,14.432)
   room(17.669,8.399,18.8,13.217)
   const total=b.grid[0].reduce((a,d)=>a+d)
   for(let j=0;j<=11;j++){
      const sum=b.grid[0].slice(0,j).reduce((a,d)=>a+d,0)
      post(-15.496+30.992*sum/total,17.122,.688,.698)
   }
   const west=[-7.002,-3.911,-.558,3.08,6.33,9.336]
   const east=[4.522,1.856,.451,-2.961,-4.98,-7.247]
   for(const z of west)post(-15.501,z,.677)
   for(const z of east)post(15.501,z,.677)
   for(let j=0;j<=6;j++)post(5.097-20.598*j/6,-19.086,.677)
   for(const x of [-3.448,-1.83,1.83,3.448])post(x,19.156,.646,.647)
   // The edges inside each pair of pillars remain open for pedestrians.
   for(const k of [-1,1]){
      rail(k*15.496,17.122,k*3.448,17.122)
      rail(k*3.448,17.122,k*3.448,19.156)
      rail(k*3.448,19.156,k*1.83,19.156)
      rail(k*15.496,17.122,k*15.496,15.399)
      const row=k>0?east:west
      for(const i of [0,3])rail(k*15.501,row[i],k*15.501,row[i+2])
   }
   rail(1.664,-19.086,-15.501,-19.086)
   rail(-15.501,-19.086,-15.501,-17.29)
   rail(5.097,-19.086,5.097,-15.54)
   // Seven exposed stone risers. The ends return right and left to the
   // face of the masonry, becoming shorter at every step.
   stair(0,19.51,0,2.984,2.524,7)
   b.survey.portico.plinths=Array.from({length:7},(_,j)=>{
      const w=mm(1.492+j*.349)
      return [-w,19.51,w,mm(19.51+(j+1)*2.524/7),mm(b.platform*(7-j)/7)]
   })
   stair(-15.92,1.261,-90,4.684,2.294,7)
   stair(15.92,-1.255,90,3.641,2.172,7)
   stair(3.381,-19.51,180,1.746,1.875,7)
 }
 {
   // 구성헌 전면의 좁은 네 번째 아치. 내부 경계는 사진으로 추정.
   const {b,slab,room,rail,stair,post}=portico('구성헌',3.116)
   slab(-5.63,-5.079,5.63,5.079);room(-4.243,-5.012,4.283,3.463)
   const xs=[-b.width*.5]
   for(const w of b.grid[0])xs.push(xs.at(-1)+w)
   for(const x of xs)post(x,4.86,.382)
   for(const s of [-1,1]){
      for(let j=0;j<5;j++)post(s*5.405,-4.86+j*1.944,.381)
      rail(s*5.407,-4.86,s*5.407,4.86)
      rail(s*5.407,4.86,s<0?xs[2]:xs[3],4.86)
   }
   stair((xs[2]+xs[3])*.5,5.079,0,1.551,1.157,5)
 }
 {
   const {slab,room,stair}=portico('환벽정',4.514)
   for(const r of [[-4.82,-5.229,4.82,5.229],[-6.16,-2.13,-4.82,1.99],[4.82,-2.13,6.16,1.99]]){slab(...r);room(...r)}
   slab(-1.707,5.229,1.707,6.172)
   stair(0,6.172,0,2.872,1.722,6)
 }
}
