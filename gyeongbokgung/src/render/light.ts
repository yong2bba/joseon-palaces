import {scene} from '../edition'
import {land} from '../land'
import * as THREE from 'three'
import {bakeGroundAO,outerShade,aoUV,outerUV} from './occlusion'
import {backdropTrees,type Planting} from '../garden'
import {stones} from './flagstones'
import {Tex,makePaint} from './paint'
import {Pixels} from './pixels'
import {reliefs,reliefDepth,dragonDepth,libraryDepth} from './carvings/relief'

export const sun=new THREE.Vector3(-.53,.87,.59).normalize()
// Sample the very same height in the colour and shadow passes.
const carvedLetter=(key:string)=>`${key}==${Tex.Verse}||${key}==${Tex.ChamberVerse}||${key}==${Tex.LoftVerse}||${key}==${Tex.HamhwaScroll}||${key}==${Tex.ScrollLeft}||${key}==${Tex.ScrollRight}||(${key}>=${Tex.Sign}&&${key}<${Tex.Dapdo})`
const displacement=/* glsl */`
 precision highp sampler2DArray;
 uniform sampler2DArray cut;
 uniform sampler2DArray atlas;
 #ifdef USE_INSTANCING
 // Cofactor columns are det(m) * inverse-transpose(m), including shear
 // along the fall of each tile. Only direction matters. Cancel the sign
 // for displacement, but retain it for double-sided lighting.
 vec3 instanceNormal(mat3 m,vec3 n,out float winding){
    vec3 x=cross(m[1],m[2]);
    winding=dot(m[0],x)<0.?-1.:1.;
    return winding*(mat3(x,cross(m[2],m[0]),cross(m[0],m[1]))*n);
 }
 #endif
 bool inscription(int layer){
    return ${carvedLetter('layer')};
 }
 vec2 layoutUV(vec2 uv,vec2 span,int layer){
    return layer>=${Tex.Rank}||inscription(layer)?uv+span:uv*span;
 }
 vec3 raised(vec3 p,vec3 n,int layer,vec2 uv,float sizeY){
    if(layer>=${Tex.Dapdo}){
       vec3 q=vec3(uv.x,1.-uv.y,float(layer-${Tex.Dapdo}));
       bool small=layer==${Tex.ScrollStone};
       float h=textureLod(cut,q,small?2.:1.).a;
       if(layer==${Tex.LibraryBand})return p+normalize(n)*((h-204./255.)*${libraryDepth});
       if(layer==${Tex.DapdoDragon})return p+normalize(n)*((h-214./255.)*${dragonDepth});
       if(layer>=${Tex.GardenTile}&&layer<=${Tex.GardenTile5})return p+normalize(n)*((h-.208)*.025);
       if(layer==${Tex.WallTile}||layer==${Tex.WallSeal}||(layer>=${Tex.FlowerTree}&&layer<=${Tex.MoonTile}))return p+normalize(n)*((h-.228)*.022);
       if(layer>=${Tex.Life1}&&layer<=${Tex.Life3})return p+normalize(n)*((h-.22)*.024);
       if(layer==${Tex.GardenStone}){
          bool letters=uv.y<.21||(uv.y>.395&&uv.y<.586);
          return p+normalize(n)*(letters?(h-.839)*.0078:(h-.439)*.028);
       }
       if(layer>=${Tex.RollEnd})return p+normalize(n)*((h-.688)*.0051);
       if(layer==${Tex.Rank})return p+normalize(n)*((h-214./255.)*.0058);
       return p+normalize(n)*((h-.84)*${reliefDepth}*(small?.59:1.));
    }
    if(inscription(layer)){
       float h=textureLod(atlas,vec3(uv.x,-uv.y,float(layer)),0.).a;
       float height=layer<${Tex.Sign}?.0041:clamp(.012*sizeY,.002,.015);
       p+=normalize(n)*(h*255.-132.)*(height/122.);
    }
    return p;
 }
`
export const lightVertex=/* glsl */`
 ${displacement}
 attribute vec4 ink;
 #ifndef USE_INSTANCING
 attribute float lift;
 #endif
 #ifdef USE_INSTANCING
 attribute vec4 iInk;
 attribute vec2 iUv;
 #endif
 varying vec3 vWorld, vNormal, vColor;
 varying vec2 vUv;
 flat varying int surface;
 void main(){
   vec4 p=vec4(position,1.);
   vec3 n=normal;
   float winding=1.;
   float sizeY=0.;
   vec4 paint=ink;
   vUv=uv;
   #ifdef USE_INSTANCING
    p=instanceMatrix*p;
    mat3 m=mat3(instanceMatrix);
    n=instanceNormal(m,n,winding);
    // Only the stiles and rails are painted. A coloured sash still
    // admits white light through the paper behind the wooden bars.
    paint.rgb*=int(paint.a*255.+.5)==${Tex.Hanji}?vec3(max(iInk.r,max(iInk.g,iInk.b))):iInk.rgb;
    paint.a=max(paint.a,iInk.a);
    // Several stamps share a grid. These two values select the
    // lower-left corner of a cell instead of a repetition count.
    vUv=layoutUV(vUv,iUv,int(paint.a*255.+.5));
    sizeY=length(m[1]);
   #endif
   vNormal=normalize(mat3(modelMatrix)*n)*winding;
   vColor=paint.rgb;
   surface=int(paint.a*255.+.5);
   #ifdef USE_INSTANCING
   p.xyz=raised(p.xyz,n,surface,vUv,sizeY);
   #endif
   vec4 world=modelMatrix*p;
   vWorld=world.xyz;
   #ifndef USE_INSTANCING
   // Blend the actual roll profile into its filtered surface as it
   // becomes too shallow to resolve. Do this in world units for everyone.
   if(lift>0.){
      vec3 ray=cameraPosition-vWorld;
      float d=length(ray);
      float facing=abs(dot(vNormal,ray))/max(.01,d);
      float raise=lift*.1*smoothstep(.18,.53,facing)*(1.-smoothstep(21.,46.,d));
      p.y+=raise;
      vWorld.y+=raise;
   }
   #endif
   // Project after the long translation into eye space. Combining the
   // matrices first loses depth precision on small reliefs near Sinmumun.
   gl_Position=projectionMatrix*(modelViewMatrix*p);
 }
`
export const skyFn=/* glsl */`
  vec3 skyBase(vec3 ray){
    float f=max(0.,ray.y);
    float gl=pow(max(0.,dot(ray,lightDir)),7.);
    vec3 haze=vec3(.935,.916,.843);
    vec3 low=mix(haze,vec3(.578,.748,.875),smoothstep(.0,.243,f));
    return mix(low,vec3(.187,.451,.727),sqrt(f)) + vec3(.29,.218,.125)*gl;
  }`
const frag=/* glsl */`
 precision highp sampler2DArray;
 precision highp sampler2DShadow;
 uniform sampler2DArray atlas,stoneMap,cut;
 uniform sampler2D ao,fringe;
 uniform sampler2DShadow shade;
 uniform sampler2DShadow figure;
 uniform mat4 walkerVP;
 uniform mat4 sunVP;
 uniform vec3 lightDir;
 uniform vec3 actor;
 uniform vec3 soles[4];
 uniform float highView;
 uniform vec2 inverseSize;
 uniform sampler2DShadow detailMap;
 uniform mat4 detailVP;
 varying vec3 vWorld,vNormal,vColor;
 varying vec2 vUv;
 flat varying int surface;
 ${skyFn}
 float filterShadow(sampler2DShadow source,vec3 q,float spacing){
    vec2 stepSize=vec2(.65,.325)*spacing;
    vec3 a=vec3(stepSize,0.),b=vec3(-stepSize.y,stepSize.x,0.);
    return .25*(texture(source,q+a)+texture(source,q+b)+texture(source,q-a)+texture(source,q-b));
 }
 // Ambient contact along the support line of each shoe. Height above
 // the actual tread fades it independently during the swing phase.
 float footShade(vec3 heel,vec3 ball){
    vec3 seg=ball-heel,d=vWorld-heel;
    d-=seg*clamp(dot(d,seg)/dot(seg,seg),0.,1.);
    d.y*=1.56;
    float r=dot(d,d);
    return .43*exp(-324.*r)+.28*exp(-128.*r);
 }
 float shadowAt(vec3 w,vec3 n,float lambert){
    float key=1.,crossFade=1.;
    if(highView<.5){
       vec3 p=(detailVP*vec4(w+n*(.013+.026*(1.-lambert)),1.)).xyz*.5+.5;
       float fade=max(abs(p.x-.5),abs(p.y-.5))*2.;
       if(fade<1.&&p.z>0.&&p.z<1.){
         p.z-=.000059;
         key=filterShadow(detailMap,p,inverseSize.y);
         if(fade<=.68)return key;
         crossFade=smoothstep(.68,1.,fade);
       }
    }
    vec3 q=(sunVP*vec4(w+n*(.033+.052*(1.-lambert)),1.)).xyz*.5+.5;
    float edge=max(abs(q.x-.5),abs(q.y-.5))*2.;
    if(edge>=1.||q.z>=1.||q.z<=0.)return 1.;
    q.z-=.000104+highView*.000074;
    float broad=filterShadow(shade,q,inverseSize.x);
    return mix(mix(key,broad,crossFade),1.,smoothstep(.72,1.,edge)*(1.-highView));
 }
 void main(){
    vec3 normal=normalize(vNormal);
    if(!gl_FrontFacing)normal=-normal;
    vec3 viewDir=normalize(cameraPosition-vWorld);
    float dist=length(cameraPosition-vWorld);
    vec2 uv=vec2(vUv.x,-vUv.y);
    bool relief=surface>=${Tex.Dapdo};
    bool cutStone=surface==${Tex.Blocks}||surface==${Tex.Granite}||relief;
    vec3 surfaceTint=vec3(0.);
    if(cutStone){
      // Project uninterrupted weathering across per-block UVs. The
      // courtyard floor and the vertical facades use different grain.
      vec2 p=abs(normal.y)>.66?vWorld.xz:
        vec2(dot(vWorld.xz,vec2(.92,.827)),vWorld.y);
      vec3 c=texture(atlas,vec3(p*.212,${Tex.Patina}.0)).rgb-.5;
      vec3 s=texture(atlas,vec3(p*1.237,${Tex.Patina}.0)).rgb-.5;
      float k=surface==${Tex.Blocks}?1.:.72;
      float edge=(1.-smoothstep(.07,.891,vWorld.y+c.g*.383))*k;
      float runoff=max(0.,.041-c.b)*k;
      float lichen=max(0.,-c.g-.119);
      float speck=s.r*.286+s.g*.087+c.r*.105;
      surfaceTint=vec3(speck+c.g*.116*k)-runoff*vec3(.132,.169,.184)
             -edge*vec3(.135,.121,.129)-lichen*vec3(.087,.112,.152)*k;
      if(surface==${Tex.Blocks})uv+=.0028*c.rg+.00115*s.bg;
    }
    vec3 albedo=vColor*(1.+surfaceTint);
    // The library bed's pitch almost cancels the oblique wall projection.
    // Use metres along the stone so granite speckles stay isotropic.
    vec2 grainUV=surface==${Tex.DapdoDragon}?vUv*vec2(.557,.72):
       vec2(vWorld.x+.813*vWorld.z,vWorld.y-.72*vWorld.x);
    vec4 tex=relief?texture(atlas,vec3(grainUV*1.69,${Tex.Granite}.)):
       texture(atlas,vec3(uv,float(surface)));
    bool leaf=surface>=${Tex.Leaves}&&surface<=${Tex.Grass};
    if(tex.a<(leaf?.337:.38))discard;
    if(leaf){
      tex.rgb/=max(.39,tex.a);
      normal=normalize(vNormal);
    }
    albedo*=tex.rgb;
    float groundOcc=1.;
    float spec=0.;
    vec3 roughNormal=normal;
    if(relief){
      vec4 cutout=texture(cut,vec3(vUv.x,1.-vUv.y,float(surface-${Tex.Dapdo})));
      // Recover the tangent in the *undisplaced* bed plane. This avoids
      // counting the broad slopes twice, even on a steeply pitched stone.
      vec3 dx=dFdx(vWorld),dy=dFdy(vWorld);
      vec2 a=dFdx(vUv),b=dFdy(vUv);
      vec3 t=(dx*b.y-dy*a.y)*sign(a.x*b.y-a.y*b.x);
      t=normalize(t-dot(t,normal)*normal);
      vec2 f=(cutout.rg*255.-128.)/127.;
      float nz=sqrt(max(.001,1.-dot(f,f)));
      vec3 bt=cross(normal,t);
      roughNormal=normalize(normal*nz+t*f.x+bt*f.y*sign(dot(bt,dy*a.x-dx*b.x)*(a.x*b.y-a.y*b.x)));
      if(surface==${Tex.StoneDoor}&&vUv.y<.5){
         float m=smoothstep(.39,.61,cutout.a);
         albedo*=vUv.x<.5?mix(vec3(1.14,1.14,1.09),vec3(.733,.403,.296),m):
               mix(vec3(.339,.346,.396),vec3(1.14,1.15,1.11),m);
      }
      if(surface>=${Tex.FlowerTree}&&surface<=${Tex.FlowerTree3}){
         albedo*=mix(vec3(1.071),vec3(.451,.39,.351),smoothstep(.409,.687,cutout.a));
      }
      if(surface==${Tex.WallTile}||surface==${Tex.WallSeal}||surface==${Tex.WallScript}||surface==${Tex.WallScript2}){
         albedo*=mix(vec3(1.115,1.086,1.072),vec3(.881,.52,.35),smoothstep(.34,.56,cutout.a));
      }
      if(surface>=${Tex.GardenTile}&&surface<=${Tex.GardenTile5}){
         if(vUv.y>.34375||surface==${Tex.GardenTile5}){
            vec3 clay=surface==${Tex.GardenTile5}&&vUv.y<.34375?vec3(.832,.454,.309):vec3(.637,.556,.492);
            albedo*=mix(vec3(1.111),clay,smoothstep(.234,.468,cutout.a));
         }else albedo*=.958+.236*cutout.a;
      }
      if(surface==${Tex.Rank}||(surface==${Tex.GardenStone}&&(vUv.y<.21||(vUv.y>.395&&vUv.y<.586)))){
         float groove=clamp((.8392-cutout.a)*1.467,0.,1.);
         albedo*=surface==${Tex.Rank}?(1.-.228*groove)*mix(1.,cutout.b,.69):
               (1.-.13*groove)*mix(1.,cutout.b,.32);
      }else if(surface>=${Tex.Life1}&&surface<=${Tex.Life3}){
         float colour=(cutout.b-.502)*2.;
         vec3 earth=colour>0.?vec3(.874,.564,.424):vec3(.459,.479,.508);
         albedo*=mix(vec3(1.02),earth,min(1.,.884*abs(colour)))*(.929+.076*cutout.a);
      }else albedo*=cutout.b;
    }else if(${carvedLetter('surface')}){
       // Short bevel cut around each stroke. Resolve the pen pressure in
       // atlas space, including the narrow counters inside the lettering.
       vec2 ex=vec2(.00390625,0.),ey=ex.yx;
       vec2 slope=vec2(texture(atlas,vec3(uv-ex,float(surface))).a-texture(atlas,vec3(uv+ex,float(surface))).a,
         texture(atlas,vec3(uv+ey,float(surface))).a-texture(atlas,vec3(uv-ey,float(surface))).a);
       vec3 ltr=vec3(normal.z,0.,-normal.x);
       float edge=1.-smoothstep(6.,24.,dist);
       roughNormal=normalize(normal+1.137*edge*(slope.x*ltr+slope.y*vec3(0.,1.,0.)));
       float metal=smoothstep(.846,1.,tex.a)*smoothstep(.18,.48,tex.r-tex.b);
       spec=metal*pow(max(0.,dot(reflect(-viewDir,roughNormal),lightDir)),24.)*.276;
       albedo*=1.+.641*edge*(slope.y-.59*slope.x);
    }else if(surface==${Tex.Earth}||surface==${Tex.Meadow}||surface==${Tex.Moss}||surface==${Tex.Paving}||surface==${Tex.Avenue}||surface==${Tex.Flags}){
      float stain=texture(atlas,vec3(vWorld.xz*.0333,${Tex.Moss}.0)).g;
      float fine=texture(atlas,vec3(vWorld.xz*.73,${Tex.Granite}.0)).r;
      albedo*=.60+.37*stain+.126*fine;
      vec2 garden=texture(ao,${aoUV}).rg;
      if(surface==${Tex.Flags}||surface==${Tex.Avenue}||surface==${Tex.Paving}){
        vec2 p=vWorld.xz;
        if(abs(normal.y)<.6)p=vec2(dot(p,vec2(.863,.761)),vWorld.y);
        bool road=surface==${Tex.Avenue};
        bool slab=surface==${Tex.Flags};
        vec3 grit=texture(atlas,vec3(p*.868,${Tex.Patina}.0)).rgb-.5;
        vec3 mottled=texture(atlas,vec3(p*.136,${Tex.Patina}.0)).rgb-.5;
        // Keep the raised centre strip straighter than the courtyard.
        vec2 k=slab?p*vec2(.145,.136):road?p*vec2(.15873,.146):p*vec2(.122,.167);
        k+=.00183*grit.rg+.0052*mottled.gb;
        vec2 block=texture(stoneMap,vec3(k,road?1.:0.)).rg;
        float close=1.-smoothstep(8.,54.,dist);
        float seam=1.-block.g;
        float moss=clamp((grit.g+2.*mottled.g+.091+stain-.824)*1.524,0.,1.);
        moss*=smoothstep(.24,.808,seam)*(slab?.924:road?.827:.33);
        float weather=.976+grit.r*.222+grit.g*.121+grit.b*.069+
           mottled.g*.094+(.82-stain)*.173;
        vec3 stone=vColor*block.r*weather*vec3(1.009,1.002,1.023);
        stone+=mottled.b*vec3(.054,.017,-.033);
        stone=mix(stone,vec3(.292,.318,.121)*(.79+grit.g),moss*close);
        albedo=mix(albedo,stone,slab||road?.941:.856);
      }
      float a=garden.r;
      groundOcc=pow(a,mix(.79,.365,smoothstep(.07,.54,vWorld.y)));
      if(surface==${Tex.Meadow}){
        vec2 p=vWorld.xz;
        float openSouth=abs(p.x)-max(19.,46.-max(0.,p.y)*.177);
        float openSides=abs(p.y+(p.x>0.?238.:253.))-14.;
        float gate=min(max(openSouth,-p.y),max(openSides,188.-abs(p.x)));
        float patches=texture(atlas,vec3(p*.0137,${Tex.Moss}.0)).r;
        float rough=texture(atlas,vec3(p*.177,${Tex.Moss}.0)).g;
        float grass=smoothstep(.03,17.7,gate+31.*(patches-.846)+17.*(stain-.804)+9.*(rough-.84));
        grass=max(grass,smoothstep(138.,320.,max(p.y,abs(p.x)-169.)));
        // Leave the north and west wall margins in meadow all the way to
        // the foothills. The site AO texture covers the palace itself.
        float tint=clamp((rough-.691)*3.9+.85*(patches-.94),0.,1.);
        albedo=mix(albedo,albedo*mix(vec3(.351,.479,.223),vec3(.722,.793,.428),tint),grass);
        float woodShade=texture(fringe,${outerUV}).r;
        groundOcc=mix(a,1.,smoothstep(86.,92.,max(max(p.y,-p.y-802.),abs(p.x)-220.)))*woodShade;
      }else if(surface==${Tex.Earth}){
        float b=texture(atlas,vec3(vWorld.xz*.17,${Tex.Moss}.0)).b;
        float growth=garden.g*1.33+(.737-b)*1.29+(.82-stain)*1.73;
        float grass=max(smoothstep(.18,.729,growth),.45*smoothstep(.22,.54,(1.-a)*1.31+(.83-b)*1.34));
        albedo=mix(albedo,albedo*vec3(.565,.717,.363)*(.85+.34*fine),grass);
      }
    }else if(surface==${Tex.Roof}){
      // Raised convex rolls over a shallow concave bed. Recover the
      // transverse axis in world space from this particular roof plane,
      // including the six facets of Hyangwonjeong and the returns at hips.
      vec3 dx=dFdx(vWorld),dy=dFdy(vWorld);
      vec2 a=dFdx(vUv),b=dFdy(vUv);
      vec3 across=dx*b.y-dy*a.y;
      across*=sign(a.x*b.y-a.y*b.x)*inversesqrt(max(1e-16,dot(across,across)));
      float u=fract(vUv.x*4.)-.5;
      float slope=sin(6.2831853*u);
      float crest=cos(6.2831853*u);
      float visible=1.-smoothstep(.164,.615,4.*length(vec2(a.x,b.x)));
      roughNormal=normalize(normal+across*(slope*(1.12+.59*crest)*visible));
      float channel=smoothstep(.24,.991,crest);
      vec3 grain=texture(atlas,vec3((vWorld.xz+vWorld.y*.37)*.089,${Tex.Patina}.0)).rgb-.5;
      float worn=grain.g*.181+grain.r*.113;
      // Non-repeating changes in clay and kiln temperature. Suppress
      // the variation between courses as the foreshortened rows merge.
      float nearRows=1.-smoothstep(.16,.55,5.*length(vec2(a.y,b.y)));
      ivec2 index=ivec2(floor(vUv*vec2(4.,-5.)+vec2(0.,channel*.35)));
      vec3 fired=texelFetch(atlas,ivec3(index&ivec2(255),${Tex.Patina}),0).rgb-.5;
      float band=1.+visible*(.283*crest+.101*channel-.049);
      float salt=visible*nearRows*(fired.r*.305+fired.g*.162);
      albedo*=band*(vec3(1.16,1.129,1.042)+vec3(worn+salt)+grain.b*vec3(.065,.008,-.067));
      vec3 halfWay=normalize(lightDir+viewDir);
      float glint=max(0.,dot(roughNormal,halfWay));
      spec=pow(glint,24.)*.095*tex.r+pow(glint,7.)*.026;
      float sky=smoothstep(-.16,.57,reflect(-viewDir,roughNormal).y);
      albedo+=vec3(.028,.034,.047)*sky*(.277+channel*visible);
      ${scene==='donggwol'?`
      // Blue-green glazed rolls. Small differences from firing follow
      // the same tile boundaries as the overlaps in the clay beneath.
      if(vColor.r*1.8<vColor.b){
         float grazing=pow(1.-abs(dot(roughNormal,viewDir)),3.);
         albedo*=vec3(.781,.884+.283*salt,1.067-.089*salt);
         albedo+=vec3(.047,.086,.128)*sky*(.36+grazing+.574*visible*channel);
         spec+=pow(glint,86.)*.441+pow(glint,18.)*.113;
      }`:''}
    }else if(surface==${Tex.Glaze}){
      float edge=1.-abs(dot(normal,viewDir));
      float sky=smoothstep(.22,.52,reflect(-viewDir,normal).y);
      float shine=max(0.,dot(normal,normalize(viewDir+lightDir)));
      vec3 clay=texture(atlas,vec3((vWorld.xz+vWorld.y*.41)*.421,${Tex.Patina}.0)).rgb;
      float ash=clamp((clay.b-.417)*.83+(tex.r-.79)*1.51,0.,1.);
      albedo*=vec3(.91,.961,1.016)*(.902+.177*ash);
      albedo+=vec3(.145,.159,.181)*sky*(.46+edge*edge)*tex.g*(.768+.425*ash);
      spec=pow(shine,108.)*.514+pow(shine,19.)*.079;
    }
    float lambert=max(0.,dot(roughNormal,lightDir));
    float flatLight=max(0.,dot(normal,lightDir));
    float visibility=lambert>.005?shadowAt(vWorld,normal,flatLight):0.;
    vec3 ambient=mix(vec3(.285,.237,.204),vec3(.448,.524,.63),normal.y*.5+.5);
    // Sky and courtyard light reflected back onto the shaded faces. On
    // a cylinder this keeps the modelling visible even under a deep eave.
    float side=dot(normal.xz,lightDir.xz);
    float indirect=1.-.81*visibility;
    ambient+=indirect*side*vec3(.118,.109,.091);
    if(surface==${Tex.Bronze}){
       vec3 p=vWorld*3.812;
       vec3 w=normal*normal;
       vec3 wear=texture(atlas,vec3(p.yz,${Tex.Patina}.0)).rgb*w.x+
         texture(atlas,vec3(p.xz,${Tex.Patina}.0)).rgb*w.y+
         texture(atlas,vec3(p.xy,${Tex.Patina}.0)).rgb*w.z-.5;
       vec3 fleck=texture(atlas,vec3(vec2(p.x-p.z,p.y+.34*p.z)*.266,${Tex.Patina}.0)).rgb-.5;
       vec3 ray=reflect(-viewDir,normal);
       float sky=smoothstep(-.048,.685,ray.y+.391*wear.r+.367*fleck.b);
       float rim=1.-abs(dot(normal,viewDir));
       albedo+=vec3(.134,.145,.18)*(sky+.82*rim*rim)+.098*wear.r+.051*fleck.b;
       ambient+=vec3(.127,.133,.145);
       float highlight=dot(normal,normalize(lightDir+viewDir));
       spec=pow(max(0.,highlight),41.)*.394;
    }
    ${scene==='deoksugung'?`
    // Oxidised cauldrons use the noise layer directly. Keep the brown
    // granular deposits on both the shell and its separately cast relief.
    if(surface==${Tex.Patina}){
       vec2 m=vec2(vWorld.x+.713*vWorld.z,vWorld.y+.413*vWorld.z);
       vec3 pit=texture(atlas,vec3(m*2.157,${Tex.Patina}.0)).rgb-.5;
       vec3 wear=texture(atlas,vec3(m*.719,${Tex.Patina}.0)).rgb-.5;
       vec3 ray=reflect(-viewDir,normal);
       float sky=smoothstep(-.36,.826,ray.y+.77*pit.r+.303*wear.b);
       albedo=vColor*(1.+surfaceTint)+vec3(.081,.117,.146)*sky;
       albedo+=.197*pit.r+.095*wear.g+vec3(.121,.028,-.042)*(pit.g+wear.r);
       spec=pow(max(0.,dot(normal,normalize(lightDir+viewDir))),24.)*.187;
    }`:''}
    if(surface==${Tex.Iron}){
       // Broad, broken sky reflections keep the curved black iron
       // readable in the deep shade between two open door leaves.
       vec3 ray=reflect(-viewDir,normal);
       vec3 wear=texture(atlas,vec3(3.7*(vWorld.xz+.75*vWorld.y),${Tex.Patina}.0)).rgb-.5;
       float sky=smoothstep(-.28,.831,ray.y+wear.g*.291);
       float rim=1.-abs(dot(normal,viewDir));
       albedo+=vec3(.104,.133,.17)*(sky+.97*rim*rim)+.068*wear.r;
       spec=pow(max(0.,dot(normal,normalize(lightDir+viewDir))),38.)*.28;
    }
    if(surface==${Tex.Cloth}){
       // Broad highlights across curved silk and a fine sheen towards
       // the folded edges. Leave the hair and dark footwear matte.
       float silk=smoothstep(.52,.83,vColor.g);
       float glint=max(0.,dot(normal,normalize(lightDir+viewDir)));
       float rim=1.-abs(dot(viewDir,normal));
       ambient+=silk*(vec3(.041,.053,.061)+rim*rim*vec3(.142,.181,.197));
       spec=silk*(pow(glint,16.)*.112+.048*pow(glint,5.));
    }
    bool post=surface==${Tex.Post};
    if(post||surface==${Tex.Wood}){
       float red=smoothstep(.063,.348,vColor.r-vColor.g);
       vec2 grain=vec2(dot(vWorld.xz,vec2(.819,.952)),vWorld.y);
       vec3 streaks=texture(atlas,vec3(grain*vec2(.489,.319),${Tex.Patina}.0)).rgb-.5;
       float wear=.18*streaks.b+.115*streaks.g+.101*streaks.r;
       albedo*=vec3(1.077+wear)+red*vec3(-.026,.064,.099);
       albedo+=red*vec3(.011,.016,.029)*(.55+streaks.b+streaks.g);
       float reflected=post?.091+.212*side:.102+.042*side;
       ambient+=indirect*reflected*vec3(1.,.927,.88);
       if(post){
          float gleam=1.-abs(dot(normal,viewDir));
          albedo+=vec3(.031,.037,.045)*gleam*gleam;
          spec=pow(max(0.,dot(normal,normalize(viewDir+lightDir))),24.)*.112;
       }
    }
    if(surface==${Tex.Hanji}||surface==${Tex.LakeLattice}||surface==${Tex.Screen}||surface==${Tex.Gallery}||surface==${Tex.Paper}||
       surface==${Tex.LiftingDoor}||surface==${Tex.WarmScreen}||surface==${Tex.JadeWindow}||surface==${Tex.GoldLattice}||
       (surface>=${Tex.CourtScreen}&&surface<=${Tex.Sill})||
       (surface>=${Tex.ThroneLattice}&&surface<=${Tex.FlowerShadow})||
       (surface>=${Tex.GreenLeaf}&&surface<=${Tex.ShrineLeaf})||
       surface==${Tex.LongLattice}||surface==${Tex.ShortLattice}){
       // Hanji is translucent. Recover the diffuse portion of the light
       // behind the lattice with a much smaller boost for the wood itself.
       float paper=smoothstep(.533,.95,tex.r);
       ambient+=vec3(.211,.216,.237)*indirect*(.791+paper*.809);
       albedo*=vec3(1.073,1.093,1.078)-paper*.081;
       float edge=min(vUv.y,1.-vUv.y);
       albedo*=.789+.211*smoothstep(.0,.084,edge);
    }
    if(surface==${Tex.LotusLeaf}){
       ambient+=vec3(.119,.136,.084);
       spec=pow(max(0.,dot(normal,normalize(viewDir+lightDir))),58.)*.38;
    }
    if(surface>=${Tex.Phoenix}&&surface<=${Tex.Qilin})ambient+=vec3(.237,.256,.282);
    if(surface==${Tex.Coffer}||surface==${Tex.CofferHigh})ambient+=vec3(.217,.229,.24);
    // Bounced light on painted timber under the deep eaves.
    if((surface>=${Tex.SquareEnd}&&surface<=${Tex.CloudArm})||
       (surface>=${Tex.HeadBeam}&&surface<=${Tex.ScrollEnd})||
       (surface>=${Tex.Beam}&&surface<=${Tex.Lotus}))ambient+=vec3(.186,.214,.193);
    if(surface>=${Tex.BeamMiddle}&&surface<=${Tex.Cheomcha}){
       float exposed=surface==${Tex.ArmTip}?.551:surface==${Tex.BluePanel}?.115:.311;
       ambient+=vec3(.896,1.,1.053)*exposed;
       albedo*=vec3(.934,1.02,1.094);
    }
    if(surface==${Tex.Basin}){
       vec3 ray=reflect(-viewDir,normal);
       vec3 eddy=texture(atlas,vec3(vWorld.xz*.73,${Tex.Patina}.0)).rgb-.5;
       float sky=smoothstep(.32,.852,ray.y+.15*eddy.r+.09*ray.x);
       float edge=1.-abs(dot(normal,viewDir));
       float f=.119+.79*pow(edge,3.);
       albedo=mix(albedo+.092*eddy.b,skyBase(ray)*(.334+.693*sky),f+.083*sky);
       spec=pow(max(0.,dot(ray,lightDir)),206.)*.913;
       ambient+=vec3(.182,.232,.245);
    }else if(surface==${Tex.Pane}){
       // Dark interiors, a distant bright horizon and reflections that
       // shift across the glazing as the visitor moves.
       vec3 ray=reflect(-viewDir,normal);
       float glass=1.-smoothstep(.017,.126,tex.g-tex.r);
       vec3 pattern=texture(atlas,vec3((ray.xz+ray.y*.67)*1.84,${Tex.Patina}.0)).rgb-.5;
       float horizon=ray.y-.065*ray.x-.04*ray.z+.24*pattern.g+.11*pattern.b;
       float light=smoothstep(-.18,.075,horizon)*(1.-smoothstep(.05,.183,horizon));
       albedo+=glass*(light*vec3(.494,.457,.391)+vec3(.078,.122,.139)*(1.-abs(dot(viewDir,normal))));
       ambient+=vec3(.143,.178,.185);
    }
    else if(surface>=${Tex.ArmEdge}&&surface<=${Tex.GreenBud})ambient+=vec3(.152,.146,.142);
    else if(!relief&&surface!=${Tex.Bronze}&&surface>=${Tex.TabletRed})ambient+=vec3(.244,.218,.222);
    float foot=length((vWorld.xz-actor.xz)*vec2(1.,.85));
    if(foot<3.1&&visibility>.02){
      vec3 p=(walkerVP*vec4(vWorld+normal*.004,1.)).xyz*.5+.5;
      if(p.z>0.&&p.z<1.&&max(abs(p.x-.5),abs(p.y-.5))<.496){
        p.z-=.00043;
        float k=(.55+smoothstep(.24,1.62,foot)*1.34)/384.;
        vec3 dx=vec3(.67*k,.38*k,0.),dy=vec3(-.38*k,.67*k,0.);
        float occ=texture(figure,p)*.2+(texture(figure,p+dx)+texture(figure,p+dy)+texture(figure,p-dx)+texture(figure,p-dy))*.2;
        visibility=min(visibility,occ);
      }
    }
    vec3 light=ambient+vec3(.866,.766,.607)*lambert*visibility;
    if(leaf)light=vec3(.448,.492,.446)+vec3(.83,.772,.618)*(.27+.87*abs(dot(normal,lightDir)))*(.12+.88*visibility);
    float contact=1.-.43*exp(-5.4*foot*foot)*(1.-smoothstep(.0,.13,abs(vWorld.y-actor.y)));
    if(foot<.94&&abs(vWorld.y-actor.y)<.61&&normal.y>.28){
       float nearFoot=max(footShade(soles[0],soles[1]),footShade(soles[2],soles[3]));
       contact*=1.-nearFoot*smoothstep(.28,.9,normal.y);
    }
    vec3 col=albedo*sqrt(light)*groundOcc*contact+spec*visibility;
    col=pow(max(col,vec3(0.)),vec3(1.065,1.052,1.035));
    float haze=1.-exp(-pow(dist*.00128,1.31));
    vec3 air=mix(vec3(.83,.851,.84),skyBase(-viewDir),.32);
    col=mix(col,air,haze*(1.-highView*.92));
    gl_FragColor=vec4(col,1.);
 }
`
export const depthVertex=/* glsl */`
 ${displacement}
 attribute vec4 ink;
 #ifdef USE_INSTANCING
 attribute vec4 iInk;
 attribute vec2 iUv;
 #endif
 varying vec2 vUv;
 flat varying int surface;
 void main(){
   vec4 p=vec4(position,1.);
   vUv=uv;
   #ifdef USE_INSTANCING
     p=instanceMatrix*p;
     surface=int(max(ink.a,iInk.a)*255.+.5);
     float winding;
     vec3 n=instanceNormal(mat3(instanceMatrix),normal,winding);
     p.xyz=raised(p.xyz,n,surface,layoutUV(uv,iUv,surface),length(instanceMatrix[1].xyz));
   #else
     surface=int(ink.a*255.+.5);
   #endif
   gl_Position=projectionMatrix*modelViewMatrix*p;
 }
`
const depthFragment=/* glsl */`
 precision highp sampler2DArray;
 uniform sampler2DArray atlas;
 varying vec2 vUv;
 flat varying int surface;
 void main(){
   if(((surface>=${Tex.Leaves}&&surface<=${Tex.Grass})||surface==${Tex.Perforated})&&texture(atlas,vec3(vUv.x,-vUv.y,float(surface))).a<.47)discard;
   gl_FragColor=vec4(1.);
 }
`
function shadowMap(n:number){
   const depth=new THREE.DepthTexture(n,n,THREE.UnsignedIntType)
   depth.compareFunction=THREE.LessEqualCompare
   depth.minFilter=depth.magFilter=THREE.LinearFilter
   return new THREE.WebGLRenderTarget(n,n,{depthTexture:depth,stencilBuffer:false,format:THREE.RedFormat})
}

// Snap the focus of each static shadow camera to whole texels. Changing
// the centre of a cached patch must not offset the shadows on every joint.
const lightX=new THREE.Vector3(sun.z,0,-sun.x).normalize()
const lightY=new THREE.Vector3().crossVectors(sun,lightX)
class SunPatch {
  readonly map:THREE.WebGLRenderTarget
  readonly vp=new THREE.Matrix4()
  private eye=new THREE.OrthographicCamera()
  private x=Infinity
  private z=Infinity
  private span=0
  constructor(size:number){this.map=shadowMap(size)}
  invalidate(){this.span=0}
  update(r:THREE.WebGLRenderer,scene:THREE.Scene,x:number,z:number,w:number,d:number,threshold:number){
    if(w===this.span&&Math.abs(x-this.x)<threshold&&Math.abs(z-this.z)<threshold)return
    this.x=x;this.z=z;this.span=w
    const cam=this.eye
    cam.left=-w;cam.right=w;cam.top=w;cam.bottom=-w;cam.near=.5;cam.far=d*2
    cam.position.copy(sun).multiplyScalar(d);cam.position.x+=x;cam.position.z+=z
    const y=land(x,z)
    cam.position.y+=y
    cam.lookAt(x,y,z)
    const pitch=w*2/this.map.width
    for(const axis of [lightX,lightY]){
       const t=cam.position.dot(axis)
       cam.position.addScaledVector(axis,pitch*Math.round(t/pitch)-t)
    }
    cam.updateProjectionMatrix();cam.updateMatrixWorld()
    this.vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
    r.setRenderTarget(this.map)
    cam.layers.set(1)
    r.render(scene,cam)
  }
}

export class Daylight {
  readonly woodland=backdropTrees()
  readonly actor=new THREE.Vector3(0,0,0)
  readonly soles=Array.from({length:4},()=>new THREE.Vector3())
  readonly material:THREE.ShaderMaterial
  readonly pixels=new Pixels()
  readonly atlas:THREE.DataArrayTexture
  readonly ao:THREE.DataTexture
  private depthPass:THREE.ShaderMaterial
  private broad=new SunPatch(2048)
  private detail=new SunPatch(1408)
  private walkerMap=shadowMap(384)
  private walkerVP=new THREE.Matrix4()
  private walkerEye=new THREE.OrthographicCamera(-1.38,1.38,1.38,-1.38,.04,7)
  constructor(planting:Planting,prepared?:{atlas:THREE.DataArrayTexture;ao:THREE.DataTexture;stoneMap:THREE.DataArrayTexture;reliefMap:THREE.DataArrayTexture}){
    this.atlas=this.pixels.bake(makePaint,prepared?.atlas)
    this.ao=this.pixels.bake(()=>bakeGroundAO(planting),prepared?.ao)
    const uniforms={walkerVP:{value:this.walkerVP},figure:{value:this.walkerMap.depthTexture},
      cut:{value:this.pixels.bake(reliefs,prepared?.reliefMap)},
      atlas:{value:this.atlas},stoneMap:{value:this.pixels.bake(stones,prepared?.stoneMap)},ao:{value:this.ao},
      fringe:{value:this.pixels.bake(()=>outerShade(this.woodland))},
      shade:{value:this.broad.map.depthTexture},sunVP:{value:this.broad.vp},
      detailMap:{value:this.detail.map.depthTexture},detailVP:{value:this.detail.vp},
      inverseSize:{value:new THREE.Vector2(1/this.broad.map.width,1/this.detail.map.width)},
      actor:{value:this.actor},soles:{value:this.soles},lightDir:{value:sun},highView:{value:0}}
    this.material=new THREE.ShaderMaterial({uniforms,vertexShader:lightVertex,fragmentShader:frag,side:THREE.DoubleSide})
    Object.assign(this.material.defaultAttributeValues,{lift:[0]})
    this.depthPass=new THREE.ShaderMaterial({uniforms:{atlas:uniforms.atlas,cut:uniforms.cut},vertexShader:depthVertex,fragmentShader:depthFragment,side:THREE.DoubleSide,colorWrite:false})
  }
  portrait(r:THREE.WebGLRenderer,scene:THREE.Scene){
    const cam=this.walkerEye,a=this.actor
    cam.position.copy(sun).multiplyScalar(3.1).add(a)
    cam.position.y+=.894
    cam.lookAt(a.x,a.y+.894,a.z)
    cam.updateMatrixWorld()
    this.walkerVP.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
    const old=r.getRenderTarget()
    r.setRenderTarget(this.walkerMap)
    scene.overrideMaterial=this.depthPass
    cam.layers.set(2)
    r.render(scene,cam)
    scene.overrideMaterial=null
    r.setRenderTarget(old)
  }
  releasePass(){
    this.pixels.release()
    this.depthPass.dispose()
    this.broad.map.dispose();this.detail.map.dispose();this.walkerMap.dispose()
  }
  invalidate(){this.broad.invalidate();this.detail.invalidate()}
  shadows(r:THREE.WebGLRenderer,scene:THREE.Scene,x:number,z:number,overview=false){
    this.material.uniforms.highView.value=overview?1:0
    const old=r.getRenderTarget()
    scene.overrideMaterial=this.depthPass
    this.broad.update(r,scene,x,z,overview?651:91,overview?1250:190,19)
    if(!overview)this.detail.update(r,scene,x,z,24.7,80,6.6)
    scene.overrideMaterial=null
    if(r.getRenderTarget()!==old)r.setRenderTarget(old)
  }
}
export function casts(g:THREE.Object3D){
 g.traverse(mesh=>mesh.layers.enable(1))
}
