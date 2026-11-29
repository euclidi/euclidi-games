// Build-time only: source models rendered to a consistent native-resolution
// orthographic bitmap library. The shipped game remains Phaser 2D.
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {SHOPS,RESIDENTS} from '../content.js';
import {STREET,streetSurface,streetPlan,shopDoor,roomPlan} from '../layout.js';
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
 if(uniform==='exact'){o.scale.multiply(new THREE.Vector3(w/sz.x,height/sz.y,d/sz.z))}
 else if(uniform){const k=Math.min(w/sz.x,d/sz.z,height/sz.y);o.scale.multiplyScalar(k)}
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
 const a=canvas(1152,672),c=a.getContext('2d'),plan=streetPlan(SHOPS),vertical=STREET.vertical,horizontal=STREET.horizontal;
 const near=(n,arr)=>arr.some(v=>n===v-1||n===v+3);
 for(let y=0;y<42;y++)for(let x=0;x<72;x++){
  const X=x*16,Y=y*16,road=streetSurface(x,y);
  const lot=plan.parking.find(p=>x>=p.x&&x<p.x+p.w&&y>=p.y&&y<p.y+p.h);
  const plot=plan.plots.find(p=>x>=p.x&&x<p.x+p.w&&y>=p.y&&y<p.y+p.h);
  const pave=!road&&(near(x,vertical)||near(y,horizontal)||plot&&(y===plot.y||Math.abs(x-plot.door)<=1||y===plot.y+plot.h-1||plan.props.some(p=>x>=p.x&&x<p.x+p.w&&y>=p.y&&y<p.y+p.h)));
  const n=hash(x,y);
  rect(c,X,Y,16,16,road||lot?(n>.83?'#4a4e51':'#45494d'):pave?'#ada89b':(n>.6?'#77896a':'#708264'));
  if(pave&&!lot){rect(c,X,Y,16,1,'#8d8c83');rect(c,X+(y%2?8:0),Y,1,16,'#8d8c83');}
  for(let i=0;i<4;i++)rect(c,X+Math.floor(hash(x,y,i)*15),Y+Math.floor(hash(x,y,i+11)*15),1,1,road||lot?'#55585b':pave?'#b9b4a7':'#63765b');
 }
 for(let y=0;y<42;y++)for(let x=0;x<72;x++){
  if(streetSurface(x,y))continue;const X=x*16,Y=y*16;
  const driveway=plan.parking.some(p=>x>=p.x&&x<p.x+p.w&&y===p.roadY-1);
  if(x>0&&streetSurface(x-1,y))rect(c,X,Y,2,16,'#d5cbb5');
  if(x<71&&streetSurface(x+1,y))rect(c,X+14,Y,2,16,'#d5cbb5');
  if(y>0&&streetSurface(x,y-1))rect(c,X,Y,16,2,'#d5cbb5');
  if(y<41&&streetSurface(x,y+1)&&!driveway)rect(c,X,Y+14,16,2,'#d5cbb5');
 }
 for(const row of horizontal){const y=row*16;
  for(let x=8;x<1152;x+=32)if(!vertical.some(v=>x+12>=v*16-12&&x<=v*16+60))rect(c,x,y+23,12,2,'#d8c89c');
 }
 for(const col of vertical){const x=col*16;
  for(let y=8;y<672;y+=32)if(!horizontal.some(v=>y+12>=v*16-12&&y<=v*16+60))rect(c,x+23,y,2,12,'#d8c89c');
 }
 // Each zebra stripe lies entirely on a road approach, never on the sidewalk.
 for(const col of vertical)for(const row of horizontal){
  const x=col*16,y=row*16;
  for(let k=0;k<6;k++){const s=3+k*7;rect(c,x+s,y-9,4,8,'#e0dbca');rect(c,x+s,y+49,4,8,'#e0dbca');rect(c,x-9,y+s,8,4,'#e0dbca');rect(c,x+49,y+s,8,4,'#e0dbca')}
  rect(c,x,y-12,48,2,'#b9b6a8');rect(c,x,y+59,48,2,'#b9b6a8');
 }
 for(const p of plan.parking){const x=p.x*16,y=p.y*16,w=p.w*16,h=p.h*16;
  rect(c,x,y,2,h-3,'#e1d7b8');rect(c,x+w-2,y,2,h-3,'#e1d7b8');rect(c,x,y,w,2,'#e1d7b8');rect(c,x+4,y+3,w-8,3,'#aaa99b');
 }
 for(const p of plan.plots){const X=p.x*16,Y=p.y*16,W=p.w*16;rect(c,X,Y,W,3,'#c5bcab');rect(c,p.door*16,Y,16,Math.min(16,p.h*16),'#c5bcab')}
 return a
}
async function world(){
 const w=1152,h=672,sc=scene(w,h,0x899781);floor(sc,ground());
 for(const b of SHOPS){
  const x=b.x*P,y=b.y*P,W=b.w*P,H=b.h*P,front=y+H-2;
  const height=Math.min(3.2,(H-30)/(P*C)),d=H-height*P*C-4;
  await place(sc,'city-kit-commercial',cityNames[b.id],x+W/2,front-d/2,W-4,d,height,0,'exact');
  const center=(shopDoor(b).x+.5)*P,Y=front+.1;
  const wallColor=[0xb66a51,0x6d8d9a,0xd0a779,0x78a3a1,0xaa7e4e,0x7ea5b5,0xb9a08c,0x9b6a83][b.id];
  geometryBox(sc,x+2,Y,W-4,2,height,wallColor);
  geometryBox(sc,x+1,Y-1,W-2,3,.13,0x353c3d,height);
  geometryBox(sc,x+2,Y+1,W-4,2,.18,0x6d6c63);
  for(let xx=x+14;xx<x+W-18;xx+=26){if(Math.abs(xx+9-center)<22)continue;
   const [X,Z]=groundPos(xx+9,Y+2);
   box(sc,X,Z,1.18,.13,1.12,0x433e35,.46);box(sc,X,Z+.09,1.04,.035,.97,0x64858d,.53);box(sc,X,Z+.12,.055,.035,.97,0xbcc0ac,.53);box(sc,X,Z+.12,1.04,.035,.05,0xbcc0ac,1.00)
  }
  const [DX,DZ]=groundPos(center,Y+2);
  box(sc,DX,DZ,1.08,.14,1.63,0x3b4140,0);box(sc,DX,DZ+.095,.92,.055,1.46,0x597279,.09);
  box(sc,DX,DZ+.13,.88,.045,.60,0x364b55,.91);box(sc,DX+.32,DZ+.15,.06,.035,.12,0xecd099,.62);
  geometryBox(sc,center-11,front+1,22,5,.07,0x9d9583);
  geometryBox(sc,x+4,Y+1,W-8,4,.11,colors[b.id],2.18);
 }
 for(const p of streetPlan(SHOPS).props){
  const cx=(p.x+p.w/2)*P,cy=(p.y+p.h/2)*P;
  if(p.pack==='nature-kit'){geometryBox(sc,p.x*P,p.y*P,p.w*P,p.h*P,.12,0x8e8978);geometryBox(sc,p.x*P+2,p.y*P+2,p.w*P-4,p.h*P-4,.13,0x657951,.12)}
  await place(sc,p.pack,p.model,cx,cy,p.w*P-3,p.h*P-3,p.height,p.rotation,p.uniform||false,p.pack==='nature-kit'?.25:0)
 }
 await output('town.png',render(sc,camera(w,h),w,h));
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
async function fixture(sc,i,p){
 const x=p.x*16,y=p.y*16,w=p.w*16,h=p.h*16,cx=x+w/2,cy=y+h/2;
 const o=await place(sc,p.pack,p.model,cx,cy,w-3,h-3,p.height,p.rotation,p.modular?'exact':true);
 const b=bounds(o),top=b.max.y;
 if(p.stock==='register'){await place(sc,'furniture-kit','computerscreen',cx-22,cy,15,9,.46,0,true,top);return}
 if(p.stock){
  const names=p.stock==='meat'?['meat-raw','meat-ribs','meat-sausage','meat-patty','bacon-raw']:p.stock==='drinks'?['lemon','soda-glass','lemon','soda-glass']:['cardboardboxclosed','cardboardboxopen'];
  const pack=p.stock==='boxes'?'furniture-kit':'food-kit',count=Math.max(2,Math.floor(w/15));
  for(let j=0;j<count;j++)await place(sc,pack,names[j%names.length],x+(j+.5)*w/count,cy,10,10,.24,0,true,top);
 }
 if(p.gym){
  geometryBox(sc,cx-18,cy-4,36,3,.12,0x343c40,top+.16);
  for(const off of [-18,14])geometryBox(sc,cx+off,cy-7,4,9,.36,0x252a2d,top)
 }
}
async function room(i){
 const w=416,h=304,sc=scene(w,h,0x232a31);floor(sc,roomFloor(i));
 const wall=[0xb6b29f,0x677c84,0xc0ab87,0x8fa8a6,0xaa8963,0x72969c,0xb6b29f,0x794a60,0xc6b69a][i];
 geometryBox(sc,0,0,416,32,1.3,wall);geometryBox(sc,0,32,16,256,.40,wall);geometryBox(sc,400,32,16,256,.40,wall);
 geometryBox(sc,0,288,192,16,.20,0x6e746d);geometryBox(sc,240,288,176,16,.20,0x6e746d);
 geometryBox(sc,16,31,384,2,.14,0x625d50);
 for(const x of [132,284]){const [X,Z]=groundPos(x,31.5);box(sc,X,Z,1.12,.08,.64,0x354b53,.5);box(sc,X,Z+.06,.98,.025,.51,0x98b6b9,.56);box(sc,X,Z+.08,.05,.025,.51,0x44585c,.56)}
 for(const p of roomPlan(i))await fixture(sc,i,p);
 if(i===6){for(let j=0;j<3;j++){const [X,Z]=groundPos(162+j*46,32);box(sc,X,Z,1.8,.07,.68,0x8d6842,.58);box(sc,X,Z+.05,1.59,.03,.48,[0x437b82,0xb16d50,0x919663][j],.68)}}
 await output('room-'+i+'.png',render(sc,camera(w,h),w,h));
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
 await window.writeBakedFile('manifest.json',JSON.stringify({version:'0100',projectionDegrees:40,modelSources:Object.keys(sourceLog).sort(),actors:clipLog,traffic:carNames,source:'assets/resource-library/foundations-3d/kenney-full/manifest.json'},null,2)+'\n');
};
