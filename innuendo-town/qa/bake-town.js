// Build-time only: source models rendered to a consistent native-resolution
// orthographic bitmap library. The shipped game remains Phaser 2D.
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {SHOPS,RESIDENTS} from '../content.js';
import {INTERIORS} from '../world-art.js';
const P=16,E=40*Math.PI/180,S=Math.sin(E),C=Math.cos(E);
const R=new THREE.WebGLRenderer({antialias:false,alpha:true,preserveDrawingBuffer:true});
R.setPixelRatio(1);R.outputColorSpace=THREE.SRGBColorSpace;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.05;
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
const loader=new GLTFLoader(),cache=new Map(),sourceLog={},clipLog={};
const carNames=['sedan','taxi','hatchback-sports','suv','sedan-sports','van'];
const carLabels=['sedan','taxi','hatch','wagon','coupe','van'];
const cityNames=['building-a','building-c','building-e','building-g','building-i','building-k','building-m','building-n'];
const people=['character-male-a','character-male-b','character-female-a','character-female-b','character-male-c','character-female-c','character-male-d','character-female-d','character-female-e','character-male-e','character-male-f','character-female-f','character-male-b','character-female-a','character-female-c','character-male-d'];
const avatar=[0,2,4,5,8,10];
const colors=[0x963d31,0x254c65,0x73533b,0x276a68,0x835830,0x356a8a,0x805165,0x82435c];
const floors=['#d2c4a9','#58656c','#a98a65','#8c999c','#aa9273','#748e97','#d6c8af','#513f51','#c2a47f'];
const shopFixtures=[
 ['kitchencabinet','kitchenfridgelarge','kitchenbar','kitchencabinetdrawer','cardboardboxclosed'],
 ['benchcushionlow','benchcushion','benchcushionlow','benchcushion','cabinetbed'],
 ['bookcaseopen','bookcaseopenlow','bookcaseclosedwide','bookcaseopen','bookcaseopenlow','bookcaseclosedwide','loungechair','desk'],
 ['kitchensink','kitchencabinetdrawer','bathroomsinksquare','cabinetbed','cardboardboxclosed'],
 ['cardboardboxclosed','bookcaseopenlow','cardboardboxopen','desk'],
 ['car','car','kitchensink','dryer'],
 ['gallery','gallery','gallery','gallery','benchcushionlow'],
 ['loungesofa','loungesofa','kitchenbar','kitchenbar','loungechair','loungechair'],
 ['beddouble','loungesofa','bookcaseclosedwide']
];
function canvas(w,h){let a=document.createElement('canvas');a.width=w;a.height=h;return a}
function rect(ctx,x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function hash(x,y,k=0){let z=Math.imul(x+11,374761393)^Math.imul(y+13,668265263)^Math.imul(k+19,1274126177);z=Math.imul(z^(z>>>13),1274126177);return ((z^(z>>>16))>>>0)/4294967296}
function mat(c){return new THREE.MeshStandardMaterial({color:c,roughness:.88})}
function box(scene,x,z,w,d,h,color,base=0){
 const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(color));m.position.set(x,base+h/2,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m
}
function groundPos(x,y){return [x/P,y/P/S]}
function geometryBox(scene,x,y,w,h,high,color,base=0){const [X,Z]=groundPos(x+w/2,y+h/2);return box(scene,X,Z,w/P,h/P/S,high,color,base)}
async function model(pack,name){
 const key=pack+'/'+name;
 if(!cache.has(key)){const g=await loader.loadAsync('./bake-input/'+key+'.glb');cache.set(key,g);sourceLog[key]=true;}
 return cache.get(key)
}
function configure(m){m.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;const list=Array.isArray(o.material)?o.material:[o.material];for(const p of list){if(p.map){p.map.magFilter=THREE.NearestFilter;p.map.minFilter=THREE.NearestFilter;p.map.needsUpdate=true;}p.roughness=.85;p.metalness=0;}}});return m}
function bounds(o){o.updateMatrixWorld(true);return new THREE.Box3().setFromObject(o)}
function fit(o,w,d,height,uniform=false){
 const bb=bounds(o),sz=bb.getSize(new THREE.Vector3());if(Math.min(sz.x,sz.y,sz.z)<=0)throw Error('Degenerate source mesh');
 if(uniform){const k=Math.min(w/sz.x,d/sz.z,height/sz.y);o.scale.multiplyScalar(k)}
 else o.scale.multiply(new THREE.Vector3(w/sz.x,Math.min(height/sz.y,Math.max(w/sz.x,d/sz.z)*1.25),d/sz.z));
 const b=bounds(o),mid=b.getCenter(new THREE.Vector3());o.position.x-=mid.x;o.position.y-=b.min.y;o.position.z-=mid.z;return o
}
async function place(scene,pack,name,x,y,w,d,height,rotation=0,uniform=false,base=0){
 const g=await model(pack,name),obj=configure(clone(g.scene));const p=new THREE.Group();p.add(obj);obj.rotation.y=rotation;
 fit(p,w/P,d/P/S,height,uniform);const [X,Z]=groundPos(x,y);p.position.x+=X;p.position.y+=base;p.position.z+=Z;scene.add(p);return p
}
function scene(w,h,background=null,shadows=true){
 const sc=new THREE.Scene();if(background!==null)sc.background=new THREE.Color(background);
 sc.add(new THREE.HemisphereLight(0xfff4df,0x677c91,1.45));
 const sun=new THREE.DirectionalLight(0xffe0b1,2.15);sun.position.set(w/P*.2-12,28,h/P/S*.3+8);
 sun.target.position.set(w/P/2,0,h/P/S/2);sun.castShadow=shadows;sun.shadow.mapSize.set(2048,2048);
 const span=Math.max(w/P,h/P/S)*.72+8;Object.assign(sun.shadow.camera,{left:-span,right:span,top:span,bottom:-span,near:1,far:150});
 sun.shadow.normalBias=.025;sun.shadow.bias=-.0001;sun.shadow.radius=2;
 sc.add(sun,sun.target);return sc
}
function camera(w,h,cx=w/2,cy=h/2){
 const [X,Z]=groundPos(cx,cy),cam=new THREE.OrthographicCamera(-w/P/2,w/P/2,h/P/2,-h/P/2,.01,300);
 cam.position.set(X,100*S,Z+100*C);cam.lookAt(X,0,Z);cam.updateProjectionMatrix();return cam
}
function render(sc,cam,w,h){R.setSize(w,h,false);R.setClearColor(0x000000,0);R.render(sc,cam);return R.domElement}
function floor(scene,tex){
 const t=new THREE.CanvasTexture(tex);t.colorSpace=THREE.SRGBColorSpace;t.magFilter=THREE.NearestFilter;t.minFilter=THREE.NearestFilter;
 const m=new THREE.Mesh(new THREE.PlaneGeometry(tex.width/P,tex.height/P/S),new THREE.MeshStandardMaterial({map:t,roughness:1}));
 m.rotation.x=-Math.PI/2;m.position.set(tex.width/P/2,0,tex.height/P/S/2);m.receiveShadow=true;scene.add(m)
}
function ground(){
 const a=canvas(1152,672),c=a.getContext('2d');
 for(let y=0;y<42;y++)for(let x=0;x<72;x++){
  const X=x*16,Y=y*16,v=[17,18,19,35,36,37,53,54,55].includes(x),h=[16,17,18,36,37,38].includes(y),
  curb=[16,20,34,38,52,56].includes(x)||[15,19,35,39].includes(y),walk=(y>=11&&y<=15)||(y>=19&&y<=23)||(y>=32&&y<=35)||y>=39||curb;
  const n=hash(x,y);
  rect(c,X,Y,16,16,v||h?(n>.65?'#4d5157':'#484c53'):walk?(n>.7?'#c3b8a5':'#b4ac9d'):(n>.5?'#81966e':'#758965'));
  if(walk&&!v&&!h){rect(c,X,Y,16,1,'#938e83');rect(c,X+(y%2?8:0),Y,1,16,'#a09b8d');if(curb){rect(c,X,Y+13,16,2,'#ded5bf');rect(c,X,Y+15,16,1,'#8c8a80')}}
  for(let i=0;i<(walk?3:6);i++){const k=hash(x,y,i);rect(c,X+Math.floor(k*15),Y+Math.floor(hash(x,y,i+11)*15),1,1,v||h?'#5a5d60':walk?'#c7bdaa':'#6b805f')}
  if((y===17||y===37)&&!v&&x%3===0)rect(c,X+2,Y+7,12,2,'#d5c498');
  if([18,36,54].includes(x)&&!h&&y%3===0)rect(c,X+7,Y+2,2,12,'#d5c498')
 }
 for(const cx of [18,36,54])for(const cy of [17,37]){let X=cx*16,Y=cy*16;for(let i=0;i<6;i++){rect(c,X-23+i*8,Y-31,5,9,'#e0d8c4');rect(c,X-23+i*8,Y+31,5,9,'#e0d8c4');rect(c,X-39,Y-23+i*8,9,5,'#e0d8c4');rect(c,X+39,Y-23+i*8,9,5,'#e0d8c4')}}
 // Parking bays, planted property strips and service paths break the tiled grid.
 for(const b of SHOPS){let x=b.x*16,y=(b.y+b.h)*16,w=b.w*16;
 rect(c,x+7,y+2,w-14,5,'#d8cbb4');
 if([0,3,4,5].includes(b.id)){for(let i=0;i<3;i++){rect(c,x+8+i*27,y+34,1,19,'#e8dcc0');rect(c,x+8+i*27,y+34,25,1,'#e8dcc0')}}
 else{rect(c,x+8,y+23,36,13,'#667b55');rect(c,x+w-44,y+23,36,13,'#667b55')}
 }
 return a
}
function sign(sc,name,x,y,w,color,height){
 const a=canvas(256,48),c=a.getContext('2d');rect(c,0,0,256,48,'#222c2f');rect(c,2,2,252,44,'#'+color.toString(16).padStart(6,'0'));rect(c,4,4,248,1,'#e8d4ae');c.fillStyle='#fff3d8';c.textAlign='center';c.textBaseline='middle';c.font='bold 25px sans-serif';c.fillText(name,128,24,244);
 const t=new THREE.CanvasTexture(a);t.colorSpace=THREE.SRGBColorSpace;t.magFilter=THREE.NearestFilter;
 const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w/P,.63),new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide}));const [X,Z]=groundPos(x,y);mesh.position.set(X,height,Z+.025);sc.add(mesh)
}
function bitmapSign(ctx,label,x,y,w,color){
 const left=Math.round(x-w/2),top=Math.round(y);rect(ctx,left-1,top-1,w+2,13,'#37302b');
 rect(ctx,left,top,w,11,'#'+color.toString(16).padStart(6,'0'));rect(ctx,left+1,top+1,w-2,1,'#d5b889');
 ctx.font='bold 9px monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff0c7';ctx.fillText(label,Math.round(x),top+6,w-4);
}
async function world(){
 const w=1152,h=672,sc=scene(w,h,0x9eab94);floor(sc,ground());
 for(const b of SHOPS){
  const x=b.x*16,y=b.y*16,W=b.w*16,H=b.h*16,front=y+H-3;
  const d=H*.62,height=(H-d)/(P*C)*.95;
  await place(sc,'city-kit-commercial',cityNames[b.id],x+W/2,front-d/2,W-5,d,height);
  // A raised threshold and mounted sign establish the real interaction entrance.
  geometryBox(sc,x+W/2-12,front-1,24,5,.08,0xa9a69c);
  // Source building geometry is retained behind a purpose-built street-level shop facade.
  const Y=front-1,facadeH=Math.min(1.85,height*.85),wallColor=[0xb66a51,0x6d8d9a,0xd0a779,0x78a3a1,0xaa7e4e,0x7ea5b5,0xb9a08c,0x9b6a83][b.id];
  geometryBox(sc,x+3,Y,W-6,2,facadeH,wallColor);
  const center=(b.x+Math.floor(b.w/2)+.5)*P;
  for(let xx=x+14;xx<x+W-14;xx+=28){if(Math.abs(xx+9-center)<20)continue;
   const [X,Z]=groundPos(xx+9,Y+2);box(sc,X,Z,1.14,.09,.82,0x263f4c,.30);box(sc,X,Z+.06,1.02,.035,.70,0x8aafbd,.36);box(sc,X,Z+.09,.045,.035,.70,0x334d55,.36)
  }
  const [DX,DZ]=groundPos(center,Y+2);box(sc,DX,DZ,.95,.12,1.42,0x383f3f,0);box(sc,DX,DZ+.075,.75,.06,1.18,0x56737d,.10);box(sc,DX+.26,DZ+.13,.055,.035,.10,0xf3ce84,.57);
  // Licensed canopy geometry and physical window frames give the storefront a silhouette.
  if([0,2,6,7].includes(b.id))await place(sc,'city-kit-commercial','detail-awning-wide',x+W/2,Y+2,W-15,8,.45,0,false,facadeH+.02);
  else geometryBox(sc,x+4,Y-1,W-8,6,.14,colors[b.id],facadeH);
  for(const [xx,yy] of [[x+9,front+24],[x+W-15,front+24]]){
   await place(sc,'furniture-kit','pottedplant',xx,yy,12,11,.75,0,true);
  }
  if(b.id%2===0)await place(sc,'furniture-kit','bench',x+25,front+24,28,10,.65);
  else await place(sc,'furniture-kit','benchcushionlow',x+W-30,front+27,27,12,.65);
 }
 // Actual source models in the town's landscaped edges, away from the walking axis.
 for(const x of [24,227,526,813,1110])for(const y of [22,204,380,540,643]){
  await place(sc,'furniture-kit','pottedplant',x,y,16,16,1.2,0,true)
 }
 for(const x of [120,442,750,1040])for(const y of [236,562]){
  geometryBox(sc,x-3,y-3,6,6,.1,0x898c87);
  geometryBox(sc,x-1,y-1,2,2,1.6,0x3e4c50);
  geometryBox(sc,x-3,y-3,6,5,.16,0xe3d6b1,1.6)
 }
 const im=canvas(w,h),ctx=im.getContext('2d');ctx.drawImage(render(sc,camera(w,h),w,h),0,0);
 for(const b of SHOPS){const W=b.w*P,x=b.x*P,y=(b.y+b.h)*P-31;bitmapSign(ctx,b.sign,x+W/2,y,Math.min(W-18,b.sign.length*7+12),colors[b.id]);}
 await output('town.png',im);
}
function roomFloor(i){
 const a=canvas(416,304),c=a.getContext('2d'),wood=[2,4,8].includes(i),base=floors[i];rect(c,0,0,416,304,base);
 for(let y=0;y<304;y+=wood?8:16){for(let x=0;x<416;x+=wood?40:16){
  if(wood){let xx=x+(y%16?20:-10);rect(c,xx,y,40,1,'#786b57');rect(c,xx,y+1,1,7,'#826d50');rect(c,xx+2,y+2,18,1,'#c0a280')}
  else{rect(c,x,y,16,1,i===7?'#665260':i===1?'#46545c':'#9ba29b');rect(c,x,y,1,16,i===7?'#665260':i===1?'#46545c':'#9ba29b')}
  if(hash(x,y,i)>.82)rect(c,x+4,y+4,2,1,wood?'#c2a785':'#b6b5a7');
 }}
 // Area patterns physically integrated with floor, not blank sprite rectangles.
 const rug=(x,y,w,h,base,edge)=>{rect(c,x,y,w,h,edge);rect(c,x+2,y+2,w-4,h-4,base);rect(c,x+5,y+5,w-10,1,edge);rect(c,x+5,y+h-6,w-10,1,edge);for(let yy=y+10;yy<y+h-7;yy+=8)for(let xx=x+8;xx<x+w-6;xx+=8)if((xx+yy)%16===0)rect(c,xx,yy,2,2,edge)};
 if([2,6,7,8].includes(i))rug(138,142,140,102,i===7?'#79485b':'#8b8d72',i===7?'#b57d78':'#d0b891');
 if(i===1){for(const x of [39,309])for(const y of [45,110,189])rug(x,y,70,39,'#48545c','#697982')}
 if(i===5){for(const x of [43,307]){rect(c,x,50,66,111,'#657d86');for(let y=54;y<161;y+=12)rect(c,x+1,y,64,1,'#90a8ad');rect(c,x,50,2,111,'#d5c293');rect(c,x+64,50,2,111,'#d5c293')}}
 if(i===4){for(let x=38;x<120;x+=8)rect(c,x,208,3,36,'#bfa36c');for(let x=320;x<368;x+=8)rect(c,x,210,3,36,'#bfa36c')}
 return a
}
async function fixture(sc,i,index,x,y,w,h){
 const name=shopFixtures[i][index%shopFixtures[i].length],cx=x+w/2,cy=y+h/2;
 if(name==='car'){await place(sc,'car-kit',index===0?'sedan':'hatchback-sports',cx,cy,w-1,h-1,.8,0,true);return}
 if(name==='gallery'){
  geometryBox(sc,x,y,w,h,.12,0x73614c);geometryBox(sc,x+2,y+2,w-4,h-4,.10,0xbca079,.12);
  geometryBox(sc,x+w*.18,y+h*.23,w*.64,h*.54,.10,index%2?0x487e85:0xb46b4b,.22);return
 }
 const repeats=w>=47&&i!==8&&name!=='desk'?2:1;
 for(let q=0;q<repeats;q++)await place(sc,'furniture-kit',name,x+w*(q+.5)/repeats,cy,w/repeats-2,h-2,i===2?1.05:i===0?.75:.75,0,false);
 if(i===0){
  const foods=['meat-raw','meat-ribs','meat-sausage','meat-patty','bacon-raw'];
  for(let q=0;q<Math.max(1,Math.floor(w/10));q++)await place(sc,'food-kit',foods[(index+q)%foods.length],x+5+q*10,cy,8,7,.20,0,true,.70);
 }
 if(i===4||i===3){
  // Separate visible goods on counters using real source boxes/containers.
  for(let q=0;q<Math.floor(w/17);q++)await place(sc,'furniture-kit',i===0?'cardboardboxopen':'cardboardboxclosed',x+8+q*17,y+h/2,10,9,.30,0,true,.73)
 }
 if(i===7&&index>=2&&index<4){await place(sc,'furniture-kit','kitchencoffeemachine',cx,cy,10,8,.35,0,true,.65);for(let q=0;q<3;q++)await place(sc,'food-kit',q===2?'lemon':'soda-glass',x+6+q*9,cy,7,7,.30,0,true,.73)}
}
async function room(i){
 const w=416,h=304,sc=scene(w,h,0x232a31);floor(sc,roomFloor(i));
 // Cutaway walls. Their visible faces and shadows use the same projection as people and props.
 const wall= i===7?0x794a60:i===1?0x677c84:i===5?0x72969c:i===2?0xc0ab87:i===4?0xaa8963:0xb6b29f;
 geometryBox(sc,0,0,416,17,1.25,wall);geometryBox(sc,0,17,13,269,.42,wall);geometryBox(sc,403,17,13,269,.42,wall);
 geometryBox(sc,0,286,193,18,.15,0x7c817c);geometryBox(sc,239,286,177,18,.15,0x7c817c);
 geometryBox(sc,15,29,386,2,.13,0x655f52);geometryBox(sc,14,30,2,256,.15,0x655f52);geometryBox(sc,400,30,2,256,.15,0x655f52);
 for(const x of [43,117,286,359]){
  // Inset warm/cool glazing on cutaway back wall, actual geometry.
  const [X,Z]=groundPos(x,17.8);
  box(sc,X,Z,.95,.07,.54,0x304854,.43);
  box(sc,X,Z+.055,.84,.025,.42,0x95b6b9,.49);
  box(sc,X,Z+.08,.045,.025,.42,0x44585c,.49)
 }
 // Continuous rear cabinetry and stock at wall edges, plus recognizable equipment.
 for(const x of [42,116,302,374]){
  await place(sc,'furniture-kit',i===2?'bookcaseopen':i===7?'bookcaseclosed':i===8?'bookcaseclosedwide':i===0?'kitchenfridgelarge':'kitchencabinet',x,30,32,12,1.12,0,false)
 }
 const layout=INTERIORS[i]||INTERIORS[8];for(let j=0;j<layout.length;j++){const [x,y,, ,ww,hh]=layout[j];await fixture(sc,i,j,x*16,y*16,ww*16,hh*16)}
 if(i<8){
  await place(sc,'furniture-kit','kitchenbar',208,72,96,16,.76);
  await place(sc,'furniture-kit','computerscreen',173,71,14,8,.44,0,true,.76);
  await place(sc,'furniture-kit','cardboardboxclosed',240,72,11,9,.24,0,true,.76);
  // Sign is rasterized after the scene render to preserve exact lettering.
 }
 // Full-height room accents along walls, clear of central navigation and job bay.
 for(const x of [24,392]){await place(sc,'furniture-kit','pottedplant',x,48,12,12,.9,0,true);await place(sc,'furniture-kit','lampsquarefloor',x,170,11,11,1.1,0,true)}
 if(i===8){await place(sc,'furniture-kit','cabinettelevision',216,49,52,14,.9);await place(sc,'furniture-kit','rugrectangle',208,191,78,40,.03,0,false)}
 if(i===1){for(const x of [59,347]){geometryBox(sc,x-14,203,28,2,.24,0x383f45,.32);for(const dx of [-14,14])geometryBox(sc,x+dx-3,198,6,12,.65,0x333c42);geometryBox(sc,x-10,222,20,4,.09,0x252c31);geometryBox(sc,x-2,212,4,23,.4,0x4d5860)}}
 if(i===5){for(const x of [59,347]){geometryBox(sc,x-19,184,38,2,.85,0x456b7b);geometryBox(sc,x-19,184,2,30,.8,0xabc2c1)}}
 const im=canvas(w,h),ctx=im.getContext('2d');ctx.drawImage(render(sc,camera(w,h),w,h),0,0);
 if(i<8)bitmapSign(ctx,SHOPS[i].sign,208,35,Math.min(166,SHOPS[i].sign.length*7+14),colors[i]);
 await output('room-'+i+'.png',im)
}
async function actor(name,idx,filename,variant=0){
 const g=await model('mini-characters',name);
 const idle=g.animations.find(a=>/^idle$/i.test(a.name))||g.animations.find(a=>/idle/i.test(a.name));
 const walk=g.animations.find(a=>/^walk$/i.test(a.name))||g.animations.find(a=>/walk/i.test(a.name)&&!/back|left|right|strafe/i.test(a.name))||g.animations.find(a=>/walk/i.test(a.name));
 if(!walk)throw Error(name+' missing actual walk animation: '+g.animations.map(a=>a.name).join(','));
 clipLog[filename]={model:name,idle:idle?.name??null,walk:walk.name,walkDuration:walk.duration};
 const a=canvas(32*4,40*9),c=a.getContext('2d');c.imageSmoothingEnabled=false;
 for(let row=0;row<9;row++)for(let col=0;col<4;col++){
  const sc=scene(32,40,null,false),obj=configure(clone(g.scene)),root=new THREE.Group();root.add(obj);
  // Height-normalize the rig, not the wide unanimated bind-pose arms.
  const initial=bounds(root),height=initial.max.y-initial.min.y,k=1.70/height;
  root.scale.set(k*(variant===1?1.13:variant===2?.91:1),k*(variant===2?1.06:variant===1?.96:1),k);
  root.rotation.y=[-Math.PI/2,0,Math.PI,Math.PI/2][col];sc.add(root);
  const clip=row===0?idle:walk;
  if(clip){const mix=new THREE.AnimationMixer(obj),act=mix.clipAction(clip);act.play();mix.setTime(clip.duration*(row===0?.1:(row-1)/8));root.updateMatrixWorld(true)}
  root.traverse(o=>{if(o.isSkinnedMesh)o.computeBoundingBox()});
  const pose=bounds(root),mid=pose.getCenter(new THREE.Vector3());
  root.position.x-=mid.x;root.position.z-=mid.z;root.position.y-=pose.min.y;
  // Eight actual walk poses at equal clip intervals; fixed foot baseline.
  const img=render(sc,camera(32,40,0,-13),32,40);c.drawImage(img,col*32,row*40);
 }
 await output(filename,a)
}
async function cars(){
 const a=canvas(48*6,28*2),c=a.getContext('2d');c.imageSmoothingEnabled=false;
 for(let i=0;i<6;i++)for(let j=0;j<2;j++){
  const g=await model('car-kit',carNames[i]),sc=scene(48,28,null,false),obj=configure(clone(g.scene)),p=new THREE.Group();p.add(obj);obj.rotation.y=j?-Math.PI/2:Math.PI/2;
  fit(p,2.65,1.45,1.12,true);sc.add(p);
  c.drawImage(render(sc,camera(48,28,0,-5),48,28),i*48,j*28)
 }
 await output('traffic.png',a)
}
async function crate(){
 const sc=scene(16,16,null,false);await place(sc,'furniture-kit','cardboardboxclosed',0,0,12,10,.52,0,false);
 await output('crate.png',render(sc,camera(16,16,0,-3),16,16))
}
async function output(name,c){await window.writeBakedFile(name,c.toDataURL('image/png'));console.log('wrote',name)}
window.bakeTown=async()=>{
 await world();
 for(let i=0;i<9;i++)await room(i);
 for(let i=0;i<16;i++)await actor(people[i],i,'npc-'+i+'.png',i>=12?(i%2?1:2):0);
 for(let i=0;i<6;i++)await actor(people[avatar[i]],i,'player-'+i+'.png');
 await cars();await crate();
 await window.writeBakedFile('manifest.json',JSON.stringify({version:'090',projectionDegrees:40,modelSources:Object.keys(sourceLog).sort(),actors:clipLog,traffic:carNames,source:'assets/resource-library/foundations-3d/kenney-full/manifest.json'},null,2)+'\n');
};
