import {Cut} from './cut'
import {scaledCoil,foot} from './twin-dragons'

type Ctx=CanvasRenderingContext2D
const {cos,sin,PI}=Math

// Junghwajeon, 2001 survey: 용판석 상세도 상월대 752 × 763,
// 하월대 881 × 1161 mm. The gate has a similar pointed border
// and a surviving forked flame. Its central field is very worn.
// Vitreous-black ink here means a hollow in the stone.
function paired(g:Ctx,w:number,carve:(side:number)=>void){
   for(const s of [1,-1]){
      g.save()
      if(s<0){g.translate(w,0);g.scale(-1,1)}
      carve(s)
      g.restore()
   }
}

function rosette(p:Cut,x:number,y:number,r:number,w:number,h:number,high:boolean){
   const {g}=p
   g.save();g.translate(x,y);g.scale(r/53,r/53)
   // Each of the five petals is lobed, with a crease around the seed.
   const vine='M-29 -24C-81 0 -60 41 -30 31C-18 24 -28 7 -42 21 M25 -30C55 -53 91 -13 60 19Q49 28 35 8'
   p.line(vine,96,18);p.line(vine,183,11)
   p.scroll(-36,-45,21,.21,-5.76,11)
   p.scroll(29,49,24,-2.71,-7.3,9)
   g.save();g.rotate(.117*x)
   for(let j=0;j<5;j++){
      const petal='M-11 9Q-46 2 -49 -23Q-55 -44 -37 -49Q-17 -64 -2 -39L10 -17Z'
      p.plate(petal,195,3.6,90)
      p.line('M-39 -35Q-36 -18 -14 -8',214,5)
      p.line('M-22 -19L-8 -13',143,3)
      g.rotate(2*PI/5)
   }
   p.oval(0,0,18,18,226,0,3.4,87)
   p.oval(-1,-2,11,11,211)
   g.restore();g.restore()
   for(const s of [0,1]){
      g.save();g.translate(x,y)
      if(s)g.transform(0,1,1,0,0,0)
      const l=(s?h:w)*(high?.328:.374)-(s?y:x)
      g.scale(l/220,s&&high?.75:1)
      p.plate('M47 -11C117 -37 141 -72 218 -36C167 -32 163 -20 115 -24Q72 -27 42 9Z',175,4)
      p.line('M84 -22Q137 -53 186 -37',210,6)
      p.scroll(92,7,27,-.83,7.07,10,195)
      p.scroll(128,-45,19,.72,5.35,10,173)
      p.line('M67 2Q43 -17 69 -38Q92 -62 123 -53M108 -26Q127 -28 161 -13',106,10)
      p.line('M67 2Q43 -17 69 -38Q92 -62 123 -53M108 -26Q127 -28 161 -13',194,5)
      g.restore()
   }
}

function field(p:Cut,w:number,h:number,high:boolean){
   const {g}=p
   g.fillStyle=p.ink(214);g.fillRect(0,0,w,h)
   p.line('M7 7H'+(w-7)+'V'+(h-7)+'H7Z',138,2.5)
   paired(g,w,s=>{
      for(const v of [1,-1]){
         g.save()
         if(v<0){g.translate(0,h);g.scale(1,-1)}
         rosette(p,high?83-s*3:103+v*4,high?84+v*2:101+s*4,high?40:50,w,h,high)
         g.restore()
      }
   })
   const x=w/2,y=h/2
   const d=new Path2D()
   // Four peaks tied by a sequence of arches, with smaller shoulders
   // and a second cusp on either side of the shorter panel.
   d.moveTo(x,86)
   for(const [sx,sy,dir] of [[-1,-1,1],[-1,1,-1],[1,1,1],[1,-1,-1]]){
      const X=(u:number)=>x+sx*(x-u),Y=(v:number)=>y+sy*(y-v)
      const a=high?[[x,86],[341,118,307,103,274,146],[219,146,173,178,170,212],
        [133,221,118,253,112,285],[113,333,99,326,78,y]]:
        [[x,106],[358,178,266,173,221,285],[160,294,169,338,138,412],[122,469,130,532,91,y]]
      if(dir>0){
         for(const [l,t,m,z,u,v] of a.slice(1))d.bezierCurveTo(X(l),Y(t),X(m),Y(z),X(u),Y(v))
      }else for(let i=a.length-1;i>0;i--){
         const [l,t,m,z]=a[i],b=a[i-1]
         d.bezierCurveTo(X(m),Y(z),X(l),Y(t),X(b.at(-2)!),Y(b.at(-1)!))
      }
   }
   d.closePath()
   for(const [stroke,c] of [[103,96],[93,213],[80,195],[41,119],[36,208],[27,154]])p.line(d,c,stroke)
   p.plate(d,84,4,53)
   g.clip(d)
}

function cloudlet(p:Cut,x:number,y:number,scale:number,a:number){
   const {g}=p
   g.save();g.translate(x,y);g.rotate(a);g.scale(scale,scale)
   p.plate('M-51 -1Q-71 -22 -36 -24C-33 -43 -1 -54 20 -34Q43 -39 57 -12Q69 9 38 21L-47 25Q-67 15 -51 -1Z',158,4.5,72)
   p.scroll(11,-9,30,1.64,-5.6,10,198)
   p.scroll(-34,-4,16,1.42,5.51,7,181)
   p.line('M-42 16Q-20 10 25 17Q51 19 50 1',212,6)
   g.restore()
}

function pearl(p:Cut,x:number,y:number,scale:number){
   const {g}=p
   g.save();g.translate(x,y);g.scale(scale,scale)
   for(const [r,h] of [[44,148],[35,205],[24,182]])p.oval(0,0,r,r,h,0,3,95)
   p.plate('M-9 12Q-30 -6 -17 -27Q-13 -43 -40 -71Q-26 -72 -15 -65Q-23 -91 0 -132Q24 -100 10 -66Q25 -84 43 -83Q17 -52 21 -34Q35 -7 7 12Z',209,4,87)
   p.line('M-4 -13L2 -41L-4 -91 M-9 -47L-16 -56 M9 -52L20 -67',136,4)
   p.oval(-2,1,10,10,225)
   g.restore()
}

// Profile turned towards the other dragon. The ridge of the muzzle
// stretches up under the horn, while the long whisker bends down
// towards the pearl. The dragons in the small field lift their faces.
function mask(p:Cut,x:number,y:number,scale:number,angle:number,high:boolean){
   const {g}=p
   g.save();g.translate(x,y);g.rotate(angle);g.scale(scale,scale)
   const strand='M-44 15Q-57 39 -111 48Q-159 56 -164 102Q-138 84 -86 96Q-23 103 9 69L-4 56Q-55 87 -109 72Q-40 59 -20 21Z'
   p.plate(strand,183,5,60)
   for(let i=0;i<4;i++)p.line('M-20 '+(33+10*i)+'Q-40 '+(64+9*i)+' -98 '+(60+i*8)+'Q-135 '+(60+8*i)+' -149 84',i%2?147:207,4)
   const horn='M-38 0C-89 -56 -39 -72 13 -99C55 -121 97 -83 85 -44C77 -69 52 -88 27 -74Q-53 -44 -38 0'
   p.plate(horn,170,4,80)
   p.line('M-55 -38Q-46 -72 18 -95Q49 -106 69 -86',211,8)
   p.plate('M-65 -3Q-130 6 -116 -31Q-97 -13 -65 -42Q-14 -81 12 -45Q15 -74 48 -50Q76 -25 36 -8Q45 -5 24 21L-34 54L-112 43Q-81 27 -72 11Q-118 21 -127 3Z',186,5,78)
   p.line('M-106 -14Q-89 2 -48 -32M-96 34Q-94 28 -70 18Q-31 8 -37 -12',211,8)
   // Open lower jaw with a line of blunt teeth and a large last fang.
   p.plate('M-16 16Q39 7 102 52Q70 93 27 80Q-31 68 -54 39Z',57,4)
   for(let j=0;j<7;j++){
      g.save();g.translate(12+10*j,36+3.7*j);g.rotate(.42-j*.063)
      p.plate('M-5 -7H6L7 9Q5 21 -5 17Z',220,1.94,100)
      g.restore()
   }
   p.plate('M-36 39Q-18 59 26 59Q60 69 97 49L89 73Q26 111 -14 77L-38 84L-37 72Q-71 72 -80 44Z',187,4,68)
   p.line('M-41 54Q18 93 89 67',221,7)
   p.plate('M11 -12Q45 -28 66 1Q89 29 100 21Q107 3 106 55Q84 64 68 45C39 23 31 47 7 28Q-11 16 11 -12Z',193,5,90)
   p.plate('M71 35L83 35Q89 60 81 71Q72 66 71 35',226,2,81)
   p.plate('M26 13Q57 -17 40 -37Q23 -61 42 -78Q52 -64 77 -53C113 -42 103 9 73 17Q46 23 26 13Z',198,4,93)
   p.scroll(65,-25,27,1.94,-6.88,12,221)
   p.plate('M-27 -15Q-12 -33 7 -13Q30 6 34 12Q11 16 -23 10Z',142,3)
   for(const [r,c] of [[16,220],[10,114],[6,224]])p.oval(0,0,r,r,c,0,3,96)
   for(let i=0;i<5;i++){
      const a=PI*(1.1+i*.17)
      p.line('M'+(16*cos(a))+' '+(17*sin(a))+'L'+(28*cos(a))+' '+(30*sin(a)),high?139:108,3)
   }
   const moustache='M-33 39Q-99 62 -126 99C-146 127 -143 149 -118 165Q-126 131 -92 116Q-34 97 -8 58Z'
   p.plate(moustache,188,4)
   p.line('M-113 116Q-93 88 -23 63',214,7)
   p.line('M-112 116Q-91 93 -25 68 M-88 89Q-54 73 -22 53',121,4.1)
   p.oval(-86,103,11,6,152,-.58,3,104)
   const barb='M37 17Q61 62 95 48C117 39 122 43 141 73'
   p.line(barb,76,14);p.line(barb,212,6)
   p.plate('M-4 80Q19 110 7 129Q35 121 43 88Q44 115 68 116Q58 98 73 83Z',208,4)
   g.restore()
}

function forelimb(p:Cut,x:number,y:number,t:number,k:number,bent=false){
   const {g}=p
   g.save();g.translate(x,y);g.rotate(t);g.scale(k,bent?-k:k)
   const arm='M109 47Q86 78 57 64L34 30Q25 20 4 21L17 -8Q48 -12 65 20Q75 46 119 21Z'
   p.plate(arm,173,5.3,74)
   p.line('M32 13Q58 14 62 44Q66 61 93 52',208,7)
   p.line('M50 48L79 27M61 59L82 39M79 64L91 42',122,4)
   p.plate('M80 27Q57 18 61 -1Q65 -43 100 -48Q85 -33 90 -14Q108 3 98 23Z',201,4)
   p.line('M75 3Q66 -14 78 -24',148,4)
   foot(p,6,5,0,1.2)
   g.restore()
}

function pointed(p:Cut,gate:boolean){
   const {g}=p,w=881,h=1161
   field(p,w,h,false)
   const c=w/2
   cloudlet(p,c,206,1.3,0)
   cloudlet(p,c,581,1.106,PI/2)
   cloudlet(p,c,734,.999,PI/2)
   cloudlet(p,c,h-139,1.1,0)
   paired(g,w,side=>{
      p.plate('M421 577Q382 574 368 517Q359 465 414 465Q399 478 399 493Q403 542 421 577 M425 817Q445 902 367 961Q418 878 378 847Q402 849 425 817',163,4,80)
      p.line('M412 558Q359 486 399 479 M404 854Q422 878 397 916',204,6)
      for(const [x,y,z,t] of [[341,216,1.19,-.2],[306,416,.926,1.04],[142,583,1.523,1.62],
         [185,735,1.17,2.627],[231,853,1.01,2.7],[385,866,.87,-1.72]]){
         cloudlet(p,x,y,z,t)
      }
      // Two high waves in the back. The crest and its split forks are
      // visible between the nearer coils. A tail sweeps out at the foot.
      const crest='M217 274C72 500 357 530 327 625S90 732 231 866C296 933 435 1017 332 1023'
      p.line(crest,70,62);p.line(crest,154,54)
      for(const [x,y,a] of [[161,439,-1.2],[202,491,-.764],[261,539,-.542],
            [281,620,.919],[187,745,.1],[173,810,-.29],[225,854,-.707],[286,908,-.764]]){
         g.save();g.translate(x,y);g.rotate(a)
         p.plate('M8 -25Q-23 -14 -14 -41Q-45 8 -23 32L-35 9Q-30 45 1 61L11 29Z',185,4,72)
         g.restore()
      }
      const kink=gate?8:-4
      scaledCoil(p,[
         [347,985,17],[379,998,21],[410,968,25],[382,901,29],[257,829,34],[219,769,38],
         [261,681,41],[342+kink,586,41],[321,523,45],[229,472,47],[168,411,41],[181,364,39],[235,343,39]
      ])
      p.line('M209 457C249 524 385 522 348 602Q305 674 248 725Q217 761 259 815',221,6)
      const stream='M330 632C241 659 263 521 142 562Q184 565 203 601L169 593Q194 615 244 614L235 633Q310 674 330 632Z'
      p.plate(stream,197,4,69)
      p.line('M167 561Q214 566 253 617Q286 655 312 636',143,5)
      p.plate('M366 998Q307 1007 254 949L302 968L240 900Q301 910 337 968Q339 930 354 920Q345 965 366 998Z',194,5)
      p.line('M281 935Q321 949 323 976 M360 964C358 977 367 988 378 976Q386 957 378 942',133,6)
      // Deliberate differences in the raised paws and the outer claw.
      forelimb(p,355,462+side*8,2.318,1.068,true)
      forelimb(p,370,632,-2.022,1.203,side>0)
      forelimb(p,368,770+side*11,2.715,1.12)
      forelimb(p,264,782,.216,1.074,true)
      mask(p,292,332+side*3,1.039,side<0?.092:-.037,false)
   })
   pearl(p,c,426,.858)
}

function rounded(p:Cut){
   const {g}=p,w=752,h=763
   field(p,w,h,true)
   for(const [y,k] of [[142,1.132],[426,1.402],[482,1.154],[526,1.15],[593,.804],[635,.863]]){
      cloudlet(p,w/2,y,k,0)
   }
   paired(g,w,side=>{
      cloudlet(p,172,350,1.3,-.914)
      cloudlet(p,296,194,1.15,-.354)
      cloudlet(p,151,296,.8,1.617)
      scaledCoil(p,[[333,600,18],[297,527,34],[204,492,46],[146,405,36],[151,364,38],[204,343,33],[246,313,32]])
      p.plate('M343 630L313 602Q305 619 271 604Q282 573 311 574C320 553 357 589 346 654Z',175,5)
      p.line('M328 613L318 586 M309 582L286 597',115,5)
      forelimb(p,293,382,-2.932,.997,true)
      forelimb(p,317,495,-2.801,.932)
      forelimb(p,149,392,.474,.843)
      forelimb(p,210,552,-1.373,.759,true)
      p.plate('M113 467Q183 326 259 396L290 385Q267 452 234 475L210 473Q201 450 218 412Q196 419 194 440Q159 473 113 467',208,4)
      p.line('M134 453Q168 450 189 404Q183 446 180 466 M233 406Q206 430 226 466',138,5)
      p.scroll(239,442,19,2.26,7,7,190)
      mask(p,240,251+side*4,.896,-.41+side*.045,true)
   })
   pearl(p,w/2,357,.947)
}

// Wear in the middle and along the upper field. Rather than replacing
// the design, lower the ridges and fill the hollows towards a common
// level. Compare the surviving lower petals in 6579 with the upper ones.
function draw(g:Ctx,high:boolean,gate=false){
   const p=new Cut(g)
   g.save()
   if(high){g.scale(512/752,512/763);rounded(p)}
   else{g.scale(512/881,512/1161);pointed(p,gate)}
   g.restore()
   if(gate){
      const fog=g.createRadialGradient(256,113,28,256,150,399)
      fog.addColorStop(0,'rgba(207,207,207,.76)')
      fog.addColorStop(.626,'rgba(213,213,213,.518)')
      fog.addColorStop(1,'rgba(212,212,212,.225)')
      g.fillStyle=fog;g.fillRect(0,0,512,512)
   }
}
export const gateDragons=(g:Ctx)=>draw(g,false,true)
export const lowerDragons=(g:Ctx)=>draw(g,false)
export const upperDragons=(g:Ctx)=>draw(g,true)
