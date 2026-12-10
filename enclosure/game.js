import * as T from 'three';
import {OBJLoader} from './vendor/loaders/OBJLoader.js';
import {GLTFLoader} from './vendor/loaders/GLTFLoader.js';
const $=s=>document.querySelector(s), C=$('#scene'), V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const scene=new T.Scene(), renderer=new T.WebGLRenderer({canvas:C,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.17;renderer.outputColorSpace=T.SRGBColorSpace;
const ortho=new T.OrthographicCamera(-20,20,20,-20,.05,140),fp=new T.PerspectiveCamera(72,1,.055,100);
const house=new T.Group(),garden=new T.Group(),roof=new T.Group(),dome=new T.Group();scene.add(house,garden,roof,dome);
const HEIGHT=3.1,WIDTH=14,DEPTH=12,RADIUS=18,DOME_HEIGHT=16.5,BASE=1.35,baseY=i=>(i-2)*HEIGHT;
const floorNames=['B2 / mechanical plant','B1 / laundry & workshop','1F / living quarters','2F / bedrooms','3F / studio & guest room','ATTIC / storage'];
const level=[], coll=[], doors=[],lights=[],propCache=new Map(),materials=new Map();let pack={}, mode='section',current=2, yaw=37,pitch=20,roll=0,zoom=1,hour=17.2,cycle=false,showDome=true;
let pos=V(0,0,4.5),lookYaw=0,lookPitch=0,stair=null,frameCount=0,noticeUntil=0,flash=0;
let seed=8123;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function tex(kind,a,b){let key=kind+a+b;if(materials.has(key))return materials.get(key);
 let c=document.createElement('canvas');c.width=c.height=256;let x=c.getContext('2d');x.fillStyle=a;x.fillRect(0,0,256,256);
 if(kind==='wood'){for(let j=0;j<8;j++){let y=j*32;x.fillStyle=b;x.globalAlpha=.11+rand()*.22;x.fillRect(0,y,256,31);x.globalAlpha=.5;x.fillStyle='#251e18';x.fillRect(0,y,256,1);x.fillRect((j*67)%256,y,1,32);for(let k=0;k<16;k++){x.globalAlpha=.035+rand()*.08;x.beginPath();let p=y+rand()*32;x.moveTo(0,p);x.bezierCurveTo(70,p+rand()*5,190,p-rand()*5,256,p);x.strokeStyle='#241b12';x.stroke()}}}
 if(kind==='tile'||kind==='brick'){let n=kind==='tile'?8:5,s=256/n;for(let j=0;j<n;j++)for(let i=-1;i<n+1;i++){x.globalAlpha=.12+rand()*.17;x.fillStyle=b;let xx=i*s+(kind==='brick'&&j%2?s/2:0);x.fillRect(xx+1,j*s+1,s-2,s-2);x.globalAlpha=.65;x.strokeStyle='#302d28';x.strokeRect(xx,j*s,s,s)}}
 if(kind==='stripe'){for(let i=0;i<16;i++){x.globalAlpha=.15;x.fillStyle=b;x.fillRect(i*16,0,4,256);x.globalAlpha=.45;x.fillRect(i*16+5,0,1,256)}}
 if(kind==='floral'){for(let j=0;j<7;j++)for(let i=0;i<7;i++){let X=i*39+(j%2)*14,Y=j*39;x.globalAlpha=.28;x.strokeStyle=b;x.lineWidth=.8;x.beginPath();x.moveTo(X,Y+10);x.quadraticCurveTo(X+5,Y-7,X-4,Y-13);x.stroke();for(let k=0;k<5;k++){x.beginPath();x.ellipse(X+Math.cos(k*1.257)*3,Y+Math.sin(k*1.257)*3,2.4,1.5,k*1.257,0,Math.PI*2);x.fillStyle=b;x.fill()}}}
 if(kind==='carpet'){for(let i=0;i<256;i+=3){x.globalAlpha=.22;x.fillStyle=b;x.fillRect(i,0,1,256)}}
 x.globalAlpha=1;let im=x.getImageData(0,0,256,256);for(let i=0;i<im.data.length;i+=4){let n=(rand()-.5)*(kind==='concrete'?22:10);for(let k=0;k<3;k++)im.data[i+k]+=n}x.putImageData(im,0,0);
 let map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());materials.set(key,map);return map;
}
function mat(color,rough=.75,metal=0,map=null){return new T.MeshStandardMaterial({color,roughness:rough,metalness:metal,map})}
function finish(kind,a,b,repeatX=1,repeatY=1){let t=tex(kind,a,b).clone();t.repeat.set(repeatX,repeatY);t.needsUpdate=true;return mat(0xffffff,kind==='tile'?.37:.88,0,t)}
const trim=mat(0x64523c),wood=mat(0x785138,.75),brass=mat(0xaa8b54,.34,.63),iron=mat(0x323a3a,.46,.6),white=mat(0xdedbd0,.38),roofMat=finish('tile','#4b3733','#a07b67',5,3),stoneMat=finish('brick','#777770','#b2a89a',4,1);
const roomsByLevel=[
[{name:'Water treatment',kind:'concrete',floor:'#676c68',wall:'#a4aaa1',x:-4.2,z:-3},{name:'Backup power',kind:'concrete',floor:'#6c6f6a',wall:'#8c9390',x:4.2,z:-3},{name:'Parts store',kind:'concrete',floor:'#666763',wall:'#a1a096',x:-4.2,z:3},{name:'Security archive',kind:'tile',floor:'#5e666b',wall:'#8b9697',x:4.2,z:3}],
[{name:'Laundry',kind:'tile',floor:'#a0a59b',wall:'#c4c8b9',x:-4.2,z:-3},{name:'Workshop',kind:'concrete',floor:'#7f7970',wall:'#aca598',x:4.2,z:-3},{name:'Pantry',kind:'wood',floor:'#93826a',wall:'#b5a88b',x:-4.2,z:3},{name:'Maintenance',kind:'concrete',floor:'#777971',wall:'#b2b4a7',x:4.2,z:3}],
[{name:'Kitchen',kind:'tile',floor:'#af7658',wall:'#d9d4bf',x:-4.2,z:-3},{name:'Dining room',kind:'wood',floor:'#986d45',wall:'#8b9782',x:4.2,z:-3},{name:'Living room',kind:'wood',floor:'#a67d53',wall:'#c4b59a',x:-4.2,z:3},{name:'Reading room',kind:'wood',floor:'#876342',wall:'#968b6d',x:4.2,z:3}],
[{name:'Main bedroom',kind:'carpet',floor:'#9b887b',wall:'#c2a397',x:-4.2,z:-3},{name:'Bedroom',kind:'wood',floor:'#af9472',wall:'#9faeab',x:4.2,z:-3},{name:'Dressing room',kind:'wood',floor:'#997a61',wall:'#d0c5b0',x:-4.2,z:3},{name:'Bathroom',kind:'tile',floor:'#8d9fa4',wall:'#b8d3d2',x:4.2,z:3}],
[{name:'Library',kind:'wood',floor:'#77583c',wall:'#687568',x:-4.2,z:-3},{name:'Art studio',kind:'wood',floor:'#bbac91',wall:'#d0c8b7',x:4.2,z:-3},{name:'Guest bedroom',kind:'carpet',floor:'#a69e88',wall:'#b5b1a1',x:-4.2,z:3},{name:'Music room',kind:'wood',floor:'#91714d',wall:'#a39a87',x:4.2,z:3}],
[{name:'Attic west',kind:'wood',floor:'#76624c',wall:'#9b876c',x:-4.2,z:-3},{name:'Attic east',kind:'wood',floor:'#76624c',wall:'#9b876c',x:4.2,z:-3},{name:'Stored belongings',kind:'wood',floor:'#76624c',wall:'#9b876c',x:-4.2,z:3},{name:'Old workshop',kind:'wood',floor:'#76624c',wall:'#9b876c',x:4.2,z:3}]
];
function mesh(g,geo,m,x=0,y=0,z=0,shadow=true){let o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=shadow;o.receiveShadow=true;g.add(o);return o}
function box(g,x,y,z,w,h,d,m,solid=false,i=current){let o=mesh(g,new T.BoxGeometry(w,h,d),m,x,y+h/2,z);if(solid)coll[i].push({x1:x-w/2,x2:x+w/2,z1:z-d/2,z2:z+d/2});return o}
function pipe(g,a,b,r,m){let delta=b.clone().sub(a),o=mesh(g,new T.CylinderGeometry(r,r,delta.length(),12),m);o.position.copy(a).add(b).multiplyScalar(.5);o.quaternion.setFromUnitVectors(V(0,1,0),delta.normalize());return o}
function cylinder(g,x,y,z,r,h,m){return mesh(g,new T.CylinderGeometry(r,r,h,24),m,x,y+h/2,z)}
function plate(g,x,y,z,r=.16){let o=mesh(g,new T.TorusGeometry(r,.022,8,36),white,x,y+.022,z);o.rotation.x=Math.PI/2;cylinder(g,x,y,z,r-.018,.025,white)}
function mug(g,x,y,z){let body=mesh(g,new T.CylinderGeometry(.045,.042,.09,20,1,true),mat(0x927a64,.3),x,y+.045,z);cylinder(g,x,y,z,.042,.012,wood);let o=mesh(g,new T.TorusGeometry(.028,.009,8,18),body.material,x+.052,y+.05,z)}
function paper(g,x,y,z,w=.22,d=.29,color=0xd6cbb2,angle=0){let o=box(g,x,y,z,w,.006,d,mat(color,.95));o.rotation.y=angle;for(let k=0;k<5;k++){let l=box(g,x,y+.007,z+(k-2)*d/7,w*.65,.001,.004,mat(0x57544c));l.rotation.y=angle}return o}
function book(g,x,y,z,col=0x735047,angle=0){let gr=new T.Group();g.add(gr);gr.position.set(x,y,z);gr.rotation.y=angle;box(gr,0,0,0,.23,.052,.32,mat(col));box(gr,.014,.007,0,.206,.036,.29,mat(0xc8c0a4));box(gr,0,.046,0,.23,.008,.32,mat(col));return gr}
function cloth(g,x,y,z,w,d,col,rot=0){let geo=new T.PlaneGeometry(w,d,24,20);geo.rotateX(-Math.PI/2);let p=geo.attributes.position;for(let i=0;i<p.count;i++){let X=p.getX(i),Z=p.getZ(i);p.setY(i,.018+.03*Math.sin(X*22+Z*11)+.025*Math.cos(Z*30-X*8)+.06*Math.exp(-((X*4)**2+(Z*5)**2)))}geo.computeVertexNormals();let m=mat(col,.96);m.side=T.DoubleSide;let o=mesh(g,geo,m,x,y+.06,z);o.rotation.y=rot;return o}
function shelf(g,x,y,z,w=2){box(g,x-w/2,y,z,.075,2,.4,wood);box(g,x+w/2,y,z,.075,2,.4,wood);box(g,x,y,z-.18,w,2,.065,wood);for(let j=0;j<5;j++){box(g,x,y+j*.47,z,w,.065,.4,wood);if(j<4)for(let k=0;k<Math.floor(w/.15);k++){let b=box(g,x-w/2+.13+k*.15,y+.07+j*.47,z+.015,.1+rand()*.035,.25+rand()*.12,.26,mat([0x7b5149,0x64736d,0x92815b,0x514c46][k%4]));if(k%7===0)b.rotation.z=.12}}}
function crate(g,x,y,z,s=.6){box(g,x,y,z,s,s*.7,s,finish('wood','#a78a61','#68513d',1,1));for(let a of[-1,1]){box(g,x+a*s*.34,y+s*.7,z,.08,.035,s,wood);box(g,x,y+s*.08,z+a*s*.501,s,.06,.035,wood)}}
async function unpack(name){let v=pack[name];if(!v)throw new Error('Missing model '+name);let b=Uint8Array.from(atob(v.data),c=>c.charCodeAt(0));if(v.method===8)b=new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());return new TextDecoder().decode(b)}
function mtl(text){let result={},key;for(let l of text.split(/\r?\n/)){let s=l.trim().split(/\s+/);if(s[0]==='newmtl')key=s.slice(1).join(' ');if(s[0]==='Kd'&&key)result[key]=s.slice(1).map(Number)}return result}
async function preload(){pack=await (await fetch('./assets/house-models.json')).json();let names=Object.keys(pack).filter(n=>n.endsWith('.obj'));await Promise.all(names.map(async name=>{let [obj,mt]=await Promise.all([unpack(name),unpack(name.replace('.obj','.mtl'))]);let colors=mtl(mt),o=new OBJLoader().parse(obj);o.traverse(m=>{if(m.isMesh){let remap=old=>{let rgb=colors[old.name]||[.65,.63,.57],isMetal=/silver|metal|chrome/i.test(old.name),isGlass=/glass/i.test(old.name);return new T.MeshStandardMaterial({name:old.name,color:new T.Color().setRGB(...rgb,T.SRGBColorSpace),roughness:isMetal?.3:isGlass?.17:.78,metalness:isMetal?.64:0,transparent:isGlass,opacity:isGlass?.33:1,side:T.DoubleSide})};m.material=Array.isArray(m.material)?m.material.map(remap):remap(m.material);m.castShadow=true;m.receiveShadow=true}});propCache.set(name.slice(0,-4),o)}));}
function prop(g,name,x,y,z,angle=0,s=1,solid=false,i=current,tint=null){let src=propCache.get(name);if(!src)throw new Error('Asset not loaded: '+name);let o=src.clone(true);o.position.set(x,y,z);o.rotation.y=angle;o.scale.setScalar(s);if(tint)o.traverse(m=>{if(m.isMesh){let t=old=>{let a=old.clone();if(/fabric|wood|cushion/i.test(a.name))a.color.multiply(new T.Color(tint));return a};m.material=Array.isArray(m.material)?m.material.map(t):t(m.material)}});g.add(o);if(solid){o.updateMatrixWorld(true);let b=new T.Box3().setFromObject(o);coll[i].push({x1:b.min.x,x2:b.max.x,z1:b.min.z,z2:b.max.z})}return o}
function surface(g,x,z,w,d,kind,a,b){let o=mesh(g,new T.PlaneGeometry(w,d),finish(kind,a,b,w/2,d/2),x,.012,z,false);o.rotation.x=-Math.PI/2;return o}
function wall(g,i,x,z,w,d,h,m,solid=true,sectionEdge=null){let o=box(g,x,0,z,w,h,d,m,solid,i);if(sectionEdge)o.userData.edge=sectionEdge;let t=box(g,x,.02,z,w+.025,.13,d+.025,trim);if(sectionEdge)t.userData.edge=sectionEdge;return o}
function door(g,i,x,z,axis=0,external=false){let pivot=new T.Group();pivot.position.set(x,0,z);pivot.rotation.y=axis;g.add(pivot);
 let o=prop(pivot,external?'Structure_Exterior_Door':'Structure_Wall_Door',.42,0,.5,0,1.12);o.position.z=.55;
 let frame=mat(0x816b50);for(let dx of[-.055,.94])box(pivot,dx,0,0,.075,2.2,.17,frame);box(pivot,.45,2.12,0,1.06,.1,.17,frame);
 let leaf=new T.Group();pivot.remove(o);leaf.add(o);pivot.add(leaf);doors.push({i,x,z,axis,pivot:leaf,open:false,external});return pivot}
function partition(g,i,x,z0,z1,doorAt,wallMat){let w=.14,segments=[[z0,doorAt-.55],[doorAt+.55,z1]];for(let [a,b] of segments)if(b>a)wall(g,i,x,(a+b)/2,w,b-a,2.82,wallMat);box(g,x,2.18,doorAt,w,.64,1.1,wallMat);door(g,i,x,doorAt+.5,Math.PI/2)}
function outer(g,i){
 let m=finish('brick',i<2?'#88877e':'#c8b7a0',i<2?'#555952':'#9a7860',4,2);
 for(let [edge,z]of [['north',-6],['south',6]])for(let k=0;k<4;k++){
 let x=-5.25+3.5*k;if(i===2&&edge==='south'&&(k===1||k===2)){let a=k===1?-2.625:2.625;wall(g,i,a,z,1.75,.24,2.82,m,true,edge);continue}
 if(i<2){wall(g,i,x,z,3.5,.24,2.82,m,true,edge);continue}
 wall(g,i,x-1.27,z,.94,.24,2.82,m,true,edge);wall(g,i,x+1.27,z,.94,.24,2.82,m,true,edge);
 let lo=box(g,x,0,z,1.6,.79,.24,m,true,i),hi=box(g,x,2.26,z,1.6,.56,.24,m);lo.userData.edge=hi.userData.edge=edge;
 let win=prop(g,'Structure_Exterior_Window_Single',x,.75,z+(z<0?.52:-.52),z<0?0:Math.PI,1.5);win.scale.y=.76;win.userData.edge=edge;
 let glass=mesh(g,new T.BoxGeometry(1.49,1.38,.028),new T.MeshStandardMaterial({color:0xa5c4c6,transparent:true,opacity:.16,roughness:.12,metalness:.1}),x,1.52,z,false);glass.userData.edge=edge;
 }
 if(i===2){let d=door(g,i,-.55,6,0,true);d.userData.edge='south';box(g,0,2.2,6,1.1,.62,.24,m).userData.edge='south';wall(g,i,-1.4,6,1.7,.24,2.82,m,true,'south');wall(g,i,1.4,6,1.7,.24,2.82,m,true,'south')}
 for(let [edge,x]of [['west',-7],['east',7]])for(let k=0;k<3;k++){
 let z=-4+4*k;if(i<2){wall(g,i,x,z,.24,4,2.82,m,true,edge);continue}
 for(let off of[-1.35,1.35])wall(g,i,x,z+off,.24,1.3,2.82,m,true,edge);
 let lo=box(g,x,0,z,.24,.8,1.4,m,true,i),hi=box(g,x,2.25,z,.24,.57,1.4,m);lo.userData.edge=hi.userData.edge=edge;
 let w=prop(g,'Structure_Exterior_Window_Single',x+(x<0?.52:-.52),.76,z,x<0?Math.PI/2:-Math.PI/2,1.34);w.scale.y=.76;w.userData.edge=edge;
 }
}
function floorSlab(g,i){let m=mat(i<2?0x77746b:0xa18a6b);for(let [x,z,w,d] of [[-4.25,0,5.5,12],[4.25,0,5.5,12],[0,2.65,3,6.7],[0,-5.5,3,1]])box(g,x,-.25,z,w,.25,d,m);
 if(i===0)box(g,0,-.25,-2.15,3,.25,5.7,m);
 surface(g,0,2.65,3,6.7,'wood','#9c805c','#4c382c');surface(g,0,-5.5,3,1,'wood','#9c805c','#4c382c');
}
function stairwell(g,i){if(i===5)return;let stairMat=finish('wood','#9f805e','#624c38',1,1);for(let k=0;k<9;k++){let h=(k+1)*HEIGHT/18;box(g,-.77,0,-.9-(k+.5)*.44,1.4,h,.44,stairMat);let hh=HEIGHT/2+(k+1)*HEIGHT/18;box(g,.77,0,-4.86+(k+.5)*.44,1.4,hh,.44,stairMat)}box(g,0,HEIGHT/2-.15,-5.26,2.94,.15,.8,stairMat);
 for(let k=0;k<9;k++){let z=-.9-k*.44,h=k*HEIGHT/18;pipe(g,V(-1.45,h,z),V(-1.45,h+.86,z),.022,iron);pipe(g,V(.08,h,z),V(.08,h+.86,z),.022,iron)}
 pipe(g,V(-1.45,.86,-.9),V(-1.45,HEIGHT/2+.86,-4.86),.04,wood);pipe(g,V(.08,.86,-.9),V(.08,HEIGHT/2+.86,-4.86),.04,wood);
 for(let k=0;k<9;k++){let z=-4.86+k*.44,h=HEIGHT/2+k*HEIGHT/18;pipe(g,V(1.45,h,z),V(1.45,h+.86,z),.024,iron)}pipe(g,V(1.45,HEIGHT/2+.86,-4.86),V(1.45,HEIGHT+.86,-.9),.04,wood)
}
function makeRoom(g,i,r,idx){
 let x=r.x,z=r.z,wallType=i<2?'concrete':r.kind==='tile'?'tile':i===3&&idx===0?'floral':i===4&&idx===0?'stripe':'plaster';
 surface(g,x,z,5.36,5.86,r.kind,r.floor,i<2?'#595d58':r.kind==='tile'?'#e3d1b8':'#4d4035');
 let wm=finish(wallType,r.wall,'#777365',2,2),wallX=x<0?-1.51:1.51;
 partition(g,i,wallX,z-3,z+3,z+(z<0?1.4:-1.4),wm);
 if(idx===0||idx===1){wall(g,i,x,0,5.36,.15,2.82,wm)}
 let wallFace=box(g,x,0,z<0?-5.865:5.865,5.35,.02,.015,wm);wallFace.visible=false;
 let l=new T.PointLight(i<2?0xd9e5e4:0xffd4a0,i<2?22:30,8,2);l.position.set(x,2.56,z);g.add(l);lights.push({i,r,light:l,on:true,base:l.intensity});
 if(i<5)prop(g,'Prop_Misc_Ceiling_Light_3',x,2.78,z,0,.9);
 // Wall finish is room-specific, not shared across the entire home.
 for(let side of[-1,1]){let s=x+side*2.66;if(Math.abs(s)<2)continue;let strip=box(g,s,.14,z,.022,2.54,5.72,wm);strip.userData.edge=s<0?'west':'east'}
}
const P=(g,i,n,x,z,a=0,s=1,y=0,solid=true,tint=null)=>prop(g,n,x,y,z,a,s,solid,i,tint);
function furnishings(g,i){
 if(i===2){
 // Kitchen work triangle: refrigerator, sink, stove; separate dining room.
 for(let k=0;k<4;k++){P(g,i,k===1?'Structure_Kitchen_Cabinet_Base_Sink':'Structure_Kitchen_Cabinet_Base_Full',-6+k*.97,-5.38,0,.98);if(k!==1)P(g,i,'Structure_Kitchen_Cabinet_Wall_Full',-6+k*.97,-5.38,0,.98,0,false)}
 P(g,i,'Prop_Kitchen_Refrigerator',-6.42,-1.25,Math.PI/2,.92);P(g,i,'Prop_Kitchen_Oven',-2.39,-5.35,0,.85);P(g,i,'Prop_Kitchen_Microwave',-4.1,-5.25,0,.83,1.12,false);
 plate(g,-5.03,1.15,-5.16);mug(g,-5.3,1.15,-5.12);paper(g,-3.65,1.15,-5.05,.2,.23,0xe3d7bb,.2);P(g,i,'Prop_Kitchen_Trashcan',-2.05,-.65,0,.85);
 P(g,i,'Prop_Dining_Room_Table_Rectangle',4.2,-3.1,0,.88);for(let j=0;j<3;j++)for(let s of[-1,1])P(g,i,'Prop_Dining_Room_Chair',3.25+j*.94,-3.1+s*1.22,s>0?Math.PI:0,.83,0,false);
 for(let j=0;j<3;j++)plate(g,3.4+j*.8,.86,-2.72,.13);mug(g,3.65,.86,-3.25);book(g,4.77,.86,-3.4,0x5b6452,.15);P(g,i,'Prop_Misc_Picture_Landscape',4.2,-5.42,0,1,1.35,false);
 // Living room: couch faces TV, reachable from the hall.
 P(g,i,'Prop_Misc_Rug_Rectangle',-4.7,3,0,1.7,.012,false);
 for(let j=0;j<3;j++)P(g,i,'Prop_Living_Room_Modular_Couch_Center',-5.35+j,4.75,Math.PI,1,0,true,0xd9ccba);
 P(g,i,'Prop_Living_Room_Modular_Couch_End',-6.35,4.75,0,1,0,false);P(g,i,'Prop_Living_Room_Coffee_Table',-4.35,2.87,0,1);P(g,i,'Prop_Living_Room_TV_Stand',-4.3,.68,0,1.25);P(g,i,'Prop_Living_Room_TV',-4.3,.8,0,1.2,.875,false);P(g,i,'Prop_Living_Room_Side_Table',-6.33,4.5);P(g,i,'Prop_Misc_Lamp',-6.33,4.5,0,.83,.7,false);mug(g,-4.72,.43,2.92);book(g,-4.03,.43,2.95,0x607167,.3);cloth(g,-5.35,.39,4.55,.63,.8,0xb6a086,.1);paper(g,-4.3,.44,2.69,.22,.25,0xc5baa0,-.4);
 shelf(g,4.4,0,5.65,3.2);for(let j=0;j<2;j++)P(g,i,'Prop_Living_Room_Modular_Couch_Center',3.15+j,2.7,0,1,0,true,0xb8b0a6);P(g,i,'Prop_Living_Room_Coffee_Table',4.2,4,0,.9);P(g,i,'Prop_Fireplace',6.46,3.5,-Math.PI/2,.8);book(g,4.1,.36,4,0x7b5546);paper(g,4.55,.37,4.12,.23,.3,0xc8c1a7,.18);
 }else if(i===3||i===4){
 let bed=(x,z,queen,tint)=>{P(g,i,queen?'Prop_Bedroom_Bed_Queen':'Prop_Bedroom_Bed_Single',x,z,0,.92,0,true,tint);P(g,i,'Prop_Bedroom_Dresser_Single',x+1.65,z-1.1,0,.8);P(g,i,'Prop_Misc_Lamp',x+1.65,z-1.1,0,.66,.75,false);cloth(g,x+.24,.59,z+.36,.9,1.1,queen?0x8a6c65:0x7b8793,.22);cloth(g,x-1.2,.015,z+1.55,.52,.64,0x514f52,-.7)};
 if(i===3){bed(-4.55,-3.5,true,0xc6a497);bed(4.0,-3.5,false,0xbaccc8);P(g,i,'Prop_Bedroom_Dresser_Double',-5.8,5.28,Math.PI,.95);P(g,i,'Prop_Bedroom_Dresser_Single_Tall',-6.38,2.1,Math.PI/2,.95);cloth(g,-4.8,.018,3.3,.6,.55,0x686c74,-.2);cloth(g,-4.3,.02,3.5,.48,.7,0xb5a08b,.35);
 P(g,i,'Prop_Bathroom_Shower',5.95,4.35,Math.PI,.95);P(g,i,'Prop_Bathroom_Shower_Curtain',5.0,3.5,Math.PI/2,.84,0,false);P(g,i,'Prop_Bathroom_Toilet',5.85,1.0,0,.9);P(g,i,'Structure_Bathroom_Cabinet_Sink',3.2,5.4,Math.PI,.95);P(g,i,'Prop_Bathroom_Towel_Rack_Stocked',3.25,5.6,Math.PI,.95,1.12,false);P(g,i,'Prop_Bathroom_Toilet_Paper_Dispenser',6.7,1.1,-Math.PI/2,1,0,false);cloth(g,3.7,.018,4.3,.59,.4,0xb6b9ac,.1);
 let mirror=box(g,3.2,1.32,5.85,.75,.68,.025,mat(0xcad3d5,.12,.92));}
 else{ shelf(g,-4.35,0,-5.5,4.4);P(g,i,'Prop_Dining_Room_Table_Square',-4.2,-2.8,0,.8);P(g,i,'Prop_Dining_Room_Chair',-4.2,-1.52,Math.PI,.9,0,false);for(let k=0;k<4;k++)book(g,-4.45+k*.16,.76,-2.8,0x8d7757,k*.15);paper(g,-3.9,.79,-2.35,.3,.36,0xd9cfb9,.25);
 P(g,i,'Prop_Dining_Room_Table_Rectangle',4.4,-3.7,0,.88);P(g,i,'Prop_Dining_Room_Chair',4.2,-2.3,Math.PI,.9,0,false);for(let k=0;k<5;k++)paper(g,3.7+k*.27,.85,-3.5,.21,.3,0xc8bda6,k*.13);mug(g,5.1,.85,-3.45);
 let easel=new T.Group();g.add(easel);easel.position.set(5.8,0,-1.4);for(let s of[-1,1])pipe(easel,V(s*.34,0,.23),V(s*.1,1.75,0),.045,wood);pipe(easel,V(0,0,-.45),V(0,1.65,0),.045,wood);let canvas=box(easel,0,.84,.03,.72,.8,.035,mat(0xc9bd9f));canvas.rotation.x=-.10;box(easel,0,.9,.08,.7,.025,.14,wood);cloth(g,5.1,.016,-1.3,.55,.6,0x9a806b,.33);
 bed(-4.5,3.7,false,0xb9aa97);shelf(g,4.5,0,5.5,3.6);for(let j=0;j<2;j++)P(g,i,'Prop_Living_Room_Modular_Couch_Center',3.5+j,1.8,0,1,0,true,0xb7ac8e);P(g,i,'Prop_Living_Room_Coffee_Table',4.1,3.4,0,.9)}
 }else if(i===1){
 for(let j=0;j<2;j++){let x=-5.8+j*1.2;box(g,x,0,-5.28,1.06,1.0,.85,white,true,i);let ring=mesh(g,new T.TorusGeometry(.31,.065,12,36),iron,x,.53,-4.82);mesh(g,new T.CircleGeometry(.28,36),mat(0x637d81,.2,.4),x,.53,-4.755);box(g,x,.87,-4.81,.82,.09,.04,iron);cylinder(g,x+.28,.9,-4.73,.04,.02,brass)}
 P(g,i,'Structure_Kitchen_Cabinet_Base_Sink',-2.9,-5.35,0,1);cloth(g,-4.3,.017,-2.2,.67,.9,0x848b95,.4);cloth(g,-3.9,.02,-2,.48,.68,0x9c7469,.8);for(let k=0;k<3;k++)crate(g,-5.7+k*.65,.02,-.8,.56);
 P(g,i,'Prop_Dining_Room_Table_Rectangle',4.2,-4.0,0,.9);for(let j=0;j<5;j++){book(g,3.2+j*.38,.86,-4,0x657269,.25);pipe(g,V(3.3+j*.3,.88,-3.6),V(3.45+j*.3,.88,-3.46),.018,iron)}shelf(g,4.2,0,-5.6,3.8);
 for(let j=0;j<5;j++){crate(g,-5.75+(j%3)*1.1,0,4.7-Math.floor(j/3)*1.1,.9);crate(g,3+(j%3)*1.0,0,4.5-Math.floor(j/3)*1.15,.8)}shelf(g,-4.5,0,.65,3.8);shelf(g,4.5,0,.65,3.8);
 }else if(i===0){
 let steel=mat(0x7d9394,.36,.68);for(let j=0;j<2;j++){let x=-5.4+j*2.15;cylinder(g,x,0,-3.8,.75,2.0,steel);mesh(g,new T.SphereGeometry(.75,24,12,0,Math.PI*2,0,Math.PI/2),steel,x,2,-3.8);for(let y of[.35,1.45]){let t=mesh(g,new T.TorusGeometry(.76,.055,12,32),iron,x,y,-3.8);t.rotation.x=Math.PI/2}pipe(g,V(x,2.5,-3.8),V(x,2.5,-5.6),.12,brass);coll[i].push({x1:x-.78,x2:x+.78,z1:-4.58,z2:-3.02})}
 for(let j=0;j<3;j++){let x=3+j*1.15;box(g,x,0,-5.25,.95,2.25,.8,iron,true,i);for(let k=0;k<6;k++){box(g,x,.2+k*.31,-4.83,.75,.16,.035,mat(0x444e4d));let m=new T.MeshStandardMaterial({color:0x91c69e,emissive:0x58ba77,emissiveIntensity:1});box(g,x+.26,.23+k*.31,-4.8,.045,.035,.02,m)}}for(let j=0;j<4;j++)crate(g,-5.6+(j%2)*1.35,0,4.5-Math.floor(j/2)*1.2,1);
 P(g,i,'Prop_Dining_Room_Table_Rectangle',4.4,3.9,0,.9);paper(g,4.1,.86,3.8,.28,.35,0xccc2a6,.1);book(g,4.8,.86,4,0x7c5045);shelf(g,4.2,0,5.7,3.8);
 }else{for(let j=0;j<10;j++)crate(g,-5.9+(j%4)*1.0,0,-4.7+Math.floor(j/4)*1.1,.75+(j%3)*.1);shelf(g,4.3,0,-5.5,3.7);P(g,i,'Prop_Dining_Room_Table_Rectangle',4.4,3.4,0,.8);P(g,i,'Prop_Misc_Lamp',4.6,3.4,0,.65,.76,false);for(let j=0;j<4;j++)book(g,3.8+j*.24,.78,3.5,0x746250,j*.17);cloth(g,-4.5,.02,3.3,1.1,.7,0xa2937b,.4)}
}
function buildHouse(){for(let i=0;i<6;i++){coll[i]=[];let g=new T.Group();g.position.y=baseY(i);house.add(g);level.push(g);floorSlab(g,i);if(i<5)outer(g,i);for(let [j,r]of roomsByLevel[i].entries())makeRoom(g,i,r,j);stairwell(g,i);furnishings(g,i)}
 let y=baseY(5),peak=4.1;for(let s of[-1,1]){let gr=new T.Group();roof.add(gr);gr.userData.roofSide=s;let panel=box(gr,0,y+2.1,s*3.05,14.7,.19,Math.hypot(6.3,peak),roofMat);panel.rotation.x=s*Math.atan2(peak,6.3);for(let k=0;k<10;k++){let zz=s*(k+.5)*.63,yy=y+peak-(k+.5)*.41;pipe(gr,V(-7.35,yy,zz),V(7.35,yy,zz),.037,wood)}}
 for(let k=0;k<7;k++){let x=-6.7+k*2.2;pipe(roof,V(x,y, -6.2),V(x,y+peak,0),.085,wood);pipe(roof,V(x,y+peak,0),V(x,y,6.2),.085,wood)}
 box(roof,5.35,y+1.9,-2.1,.8,2.6,.7,stoneMat);box(roof,5.35,y+4.5,-2.1,.98,.17,.9,stoneMat);
}
const grass=finish('concrete','#566b45','#81906b',12,12),pathMat=finish('tile','#9d9583','#676d62',6,4);
function ringGround(){let s=new T.Shape();s.absarc(0,0,RADIUS,0,Math.PI*2,false);let hole=new T.Path();hole.moveTo(-7,-6);hole.lineTo(-7,6);hole.lineTo(7,6);hole.lineTo(7,-6);hole.closePath();s.holes.push(hole);let gr=mesh(garden,new T.ShapeGeometry(s,96),grass,0,-.02,0,false);gr.rotation.x=-Math.PI/2;gr.userData.ground=true;box(garden,0,-.09,12,2.6,.1,11.5,pathMat);for(let s of[-1,1])box(garden,s*9.2,-.08,6.4,4.2,.08,1.4,pathMat)}
let scannerMat=new T.MeshStandardMaterial({color:0x8cdbbc,emissive:0x55cfa1,emissiveIntensity:1.1,roughness:.24});let gateLamp;
function buildGrounds(){ringGround();let base=mat(0x96958b),frame=mat(0x343d3e,.45,.7);
 for(let j=0;j<112;j++){let a=(j+.5)*Math.PI*2/112;if(Math.abs(a-Math.PI/2)<.10)continue;let x=Math.cos(a)*RADIUS,z=Math.sin(a)*RADIUS;for(let k=0;k<3;k++){let o=box(garden,x,k*.41,z,.99,.39,.42,stoneMat);o.rotation.y=-a+Math.PI/2}let c=box(garden,x,1.23,z,1.03,.12,.5,base);c.rotation.y=-a+Math.PI/2;if(j%8===0){box(garden,x,0,z,.58,1.62,.58,stoneMat);box(garden,x,1.62,z,.68,.12,.68,base);let shade=new T.MeshStandardMaterial({color:0xe0b779,emissive:0xe5a354,emissiveIntensity:.65});box(garden,x,1.75,z,.23,.32,.23,shade)}}
 for(let x of[-1.7,1.7]){box(garden,x,0,17.8,.52,2.2,.65,stoneMat);box(garden,x,2.2,17.8,.65,.16,.78,base)}for(let j=0;j<17;j++){let x=-1.39+j*.174;pipe(garden,V(x,.15,17.83),V(x,1.91,17.83),.026,frame)}for(let y of[.38,1.39])pipe(garden,V(-1.4,y,17.83),V(1.4,y,17.83),.055,frame);
 box(garden,1.85,0,16.5,.35,1.1,.4,iron);box(garden,1.85,1.1,16.5,.48,.13,.46,iron);box(garden,1.85,1.23,16.5,.34,.022,.32,scannerMat);gateLamp=new T.PointLight(0x72dcb0,7,5);gateLamp.position.set(1.85,1.42,16.5);garden.add(gateLamp);
 let shell=new T.SphereGeometry(1,64,32,0,Math.PI*2,0,Math.PI/2),glass=new T.MeshPhysicalMaterial({color:0x86b2bb,transparent:true,opacity:.065,roughness:.15,metalness:.12,side:T.DoubleSide,depthWrite:false});let shellM=mesh(dome,shell,glass,0,BASE,0,false);shellM.scale.set(RADIUS,DOME_HEIGHT,RADIUS);shellM.renderOrder=4;
 let rib=mat(0x708e94,.36,.4);for(let j=0;j<12;j++){let a=j*Math.PI/6,pts=[];for(let k=0;k<=40;k++){let t=k*Math.PI/80;pts.push(V(Math.cos(a)*RADIUS*Math.cos(t),BASE+DOME_HEIGHT*Math.sin(t),Math.sin(a)*RADIUS*Math.cos(t)))}mesh(dome,new T.TubeGeometry(new T.CatmullRomCurve3(pts),40,.027,6,false),rib,0,0,0,false)}
}
async function trees(){let model=(await new GLTFLoader().loadAsync('./assets/nature/CommonTree_1.gltf')).scene;model.updateMatrixWorld(true);let b=new T.Box3().setFromObject(model),h=b.max.y-b.min.y;for(let k=0;k<11;k++){let a=k*Math.PI*2/11+.13;if(Math.abs(a-Math.PI/2)<.25)continue;let o=model.clone(true);let scale=(3.6+(k%3)*.75)/h;o.scale.setScalar(scale);o.rotation.y=k*1.7;o.position.set(14.2*Math.cos(a),-b.min.y*scale,14.2*Math.sin(a));o.traverse(n=>{if(n.isMesh){n.castShadow=true;n.receiveShadow=true}});garden.add(o)}}
const ambient=new T.HemisphereLight(0xb8d0ea,0x69523e,1.05);scene.add(ambient);
const sun=new T.DirectionalLight(0xffe1aa,3.0);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-22;sun.shadow.camera.right=22;sun.shadow.camera.top=22;sun.shadow.camera.bottom=-22;sun.shadow.camera.near=1;sun.shadow.camera.far=100;sun.shadow.normalBias=.035;sun.shadow.bias=-.0002;scene.add(sun,sun.target);
const nearSpot=new T.SpotLight(0xffd8b1,42,12,Math.PI/2.4,.8,2);nearSpot.castShadow=true;nearSpot.shadow.mapSize.set(1024,1024);nearSpot.shadow.normalBias=.02;scene.add(nearSpot,nearSpot.target);
function lighting(){let a=(hour-6)*Math.PI/12,day=Math.max(0,Math.sin(a)),warm=1-Math.min(1,day*2);let night=day<.02;sun.position.set(Math.cos(a)*32,Math.max(4,day*40),-20);sun.color.set(night?0x91b4f5:0xffe3bd).lerp(new T.Color(0xff9c5f),night?0:warm*.55);sun.intensity=night?.32:1.5+day*2.5;ambient.intensity=night?.45:.65+day*.66;ambient.color.set(night?0x7e9bca:0xb9d0e6);scene.background=new T.Color(night?0x101b29:0x85939b).lerp(new T.Color(0x252a31),mode==='walk'?.35:.62);for(let l of lights)l.light.intensity=l.on?l.base*(.52+.65*(1-day)):0;let active=lights.find(l=>l.i===current&&Math.sign(l.r.x)===Math.sign(pos.x)&&Math.sign(l.r.z)===Math.sign(pos.z));nearSpot.visible=mode==='walk'&&!!active&&active.on;if(active){nearSpot.position.set(active.r.x,baseY(current)+2.55,active.r.z);nearSpot.target.position.set(active.r.x,baseY(current),active.r.z);nearSpot.intensity=active.on?36:0}}
function camera(){let a=yaw*Math.PI/180,b=pitch*Math.PI/180,r=roll*Math.PI/180;let target=mode==='floor'||mode==='plan'?V(0,baseY(current)+.6,0):V(0,3.3,0),distance=55;if(mode==='plan'){a=0;b=Math.PI/2-.0001;r=0}let dir=V(Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b)),right=V(Math.cos(a),0,-Math.sin(a)),up=dir.clone().cross(right).normalize();ortho.position.copy(target).addScaledVector(dir,distance);ortho.up.copy(up).applyAxisAngle(dir,r);ortho.lookAt(target);let w=C.clientWidth,h=C.clientHeight,aspect=w/h;let span=mode==='floor'||mode==='plan'?17:mode==='exterior'?39:37;let vertical=span/zoom/Math.min(1,aspect);ortho.left=-vertical*aspect/2;ortho.right=vertical*aspect/2;ortho.top=vertical/2;ortho.bottom=-vertical/2;ortho.updateProjectionMatrix();fp.aspect=aspect;fp.updateProjectionMatrix();fp.position.copy(pos).add(V(0,1.65,0));fp.rotation.order='YXZ';fp.rotation.set(lookPitch,lookYaw,0);return mode==='walk'?fp:ortho}
function visibility(){let sx=Math.sin(yaw*Math.PI/180)*Math.cos(pitch*Math.PI/180)>0,sz=Math.cos(yaw*Math.PI/180)*Math.cos(pitch*Math.PI/180)>0;
 for(let i=0;i<level.length;i++){let g=level[i];g.visible=mode==='section'||mode==='exterior'?mode!=='exterior'||i>=2:mode==='walk'?i===current||stair&&Math.abs(i-current)<=1:i===current;
 for(let o of g.children){let e=o.userData.edge;o.visible=!e||mode==='walk'||mode==='exterior'||(mode!=='plan'&&!(e==='east'&&sx||e==='west'&&!sx||e==='south'&&sz||e==='north'&&!sz))}}
 roof.visible=mode==='exterior'||mode==='section';for(let o of roof.children)if(o.userData.roofSide)o.visible=mode==='exterior'||(o.userData.roofSide>0)!==sz;
 garden.visible=mode==='exterior'||mode==='section'||mode==='walk'&&current===2||mode==='floor'&&current===2;
 for(let o of garden.children)if(o.userData.ground)o.visible=mode!=='section';
 dome.visible=showDome&&(mode==='section'||mode==='exterior'||(mode==='walk'&&current===2));
}
function say(s,err=false){let n=$('#notice');n.textContent=s;n.classList.toggle('error',err);noticeUntil=performance.now()+4200}
function room(){if(current===2&&(Math.abs(pos.x)>7||Math.abs(pos.z)>6))return 'Garden / sealed perimeter';if(Math.abs(pos.x)<1.6)return 'Central hall';let n=(pos.x>0?1:0)+(pos.z>0?2:0);return roomsByLevel[current][n].name}
function updateLabel(){let el=$('#location');el.querySelector('b').textContent=mode==='walk'?room():mode==='section'?'THE ENCLOSURE':mode==='exterior'?'THE ESTATE':floorNames[current];el.querySelector('span').textContent=mode==='walk'?floorNames[current]+' · E interact · Q / R stairs':mode==='section'?'Six floors · permanent dome · drag to orbit':mode==='plan'?'Orthographic floor plan':mode==='floor'?'Inspect this floor · drag to rotate':'Fixed perimeter · complete exterior'}
function setMode(m){mode=m;document.body.classList.toggle('fps',m==='walk');document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===m)));if(m==='walk'&&!stair){pos.y=baseY(current);if(!valid(pos.x,pos.z))pos.set(0,baseY(current),4.5)}visibility();updateLabel()}
function setFloor(i){current=i;pos.set(0,baseY(i),4.6);stair=null;$('#floor').value=i;visibility();updateLabel()}
function valid(x,z){if(current===2){if(Math.hypot(x,z)>RADIUS-.55)return false;let nearX=Math.abs(Math.abs(x)-7)<.25&&Math.abs(z)<6.15,nearZ=Math.abs(Math.abs(z)-6)<.25&&Math.abs(x)<7.15;if((nearX||nearZ)&&!(z>0&&Math.abs(x)<.52&&doors.some(d=>d.i===2&&d.external&&d.open)))return false}else if(Math.abs(x)>6.76||Math.abs(z)>5.76)return false;
 if(Math.abs(x)<1.48&&z<-.72&&z>-5.5)return false;
 if(coll[current].some(b=>x>b.x1-.19&&x<b.x2+.19&&z>b.z1-.19&&z<b.z2+.19))return false;
 for(let d of doors)if(d.i===current&&!d.open&&!d.external){let cx=d.x+(d.axis===0?.47:0),cz=d.z-(d.axis===0?0:.47);if(Math.abs(x-cx)<(d.axis===0?.54:.23)&&Math.abs(z-cz)<(d.axis===0?.23:.54))return false}
 return true}
function step(dx,dz){if(valid(pos.x+dx,pos.z))pos.x+=dx;if(valid(pos.x,pos.z+dz))pos.z+=dz;else if(current===2&&pos.z>16.9&&Math.abs(pos.x)<2.2)say('E403 · EXIT RESTRICTED',true)}
function use(){if(mode!=='walk'){setMode('walk');return}if(current===2&&pos.z>15&&Math.abs(pos.x)<3.4){say('Reading biometric signature…');flash=performance.now()+3200;setTimeout(()=>say('E403 · BIOMETRIC AUTHORIZATION DENIED',true),700);return}
 let nearest=doors.filter(d=>d.i===current).sort((a,b)=>Math.hypot(a.x-pos.x,a.z-pos.z)-Math.hypot(b.x-pos.x,b.z-pos.z))[0];if(nearest&&Math.hypot(nearest.x-pos.x,nearest.z-pos.z)<1.7){nearest.open=!nearest.open;say(nearest.open?'Door opened':'Door closed');return}
 if(Math.abs(pos.x)<1.5&&pos.z<.7){say('Stairwell · choose ↑ or ↓');return}let l=lights.find(l=>l.i===current&&Math.sign(l.r.x)===Math.sign(pos.x)&&Math.sign(l.r.z)===Math.sign(pos.z));if(l&&Math.abs(pos.x)>1.6){l.on=!l.on;say(l.on?'Room light on':'Room light off')}else say('No device within reach')}
function stairs(dir){if(mode!=='walk'){setMode('walk');return}if(stair)return;if(current+dir<0||current+dir>5){say('No floor in that direction');return}if(Math.abs(pos.x)>1.4||pos.z>1.2||pos.z<-.72){say('Approach the central stairwell landing.');return}
 let low=dir>0?current:current-1,y=baseY(low),path=[V(-.77,y,-.72),V(-.77,y+HEIGHT/2,-4.9),V(-.77,y+HEIGHT/2,-5.25),V(.77,y+HEIGHT/2,-5.25),V(.77,y+HEIGHT/2,-4.9),V(.77,y+HEIGHT,-.72),V(.77,y+HEIGHT,.25)];if(dir<0)path.reverse();path.unshift(pos.clone());let points=[0];for(let k=1;k<path.length;k++)points[k]=points[k-1]+path[k].distanceTo(path[k-1]);stair={path,points,total:points.at(-1),travel:0,dest:current+dir};visibility()}
let keys={},touch={},drag=null;function resize(){let w=C.clientWidth,h=C.clientHeight;renderer.setSize(w,h,false)}
window.addEventListener('resize',resize);resize();document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>setMode(b.dataset.mode));$('#floor').onchange=e=>setFloor(+e.target.value);$('#time').oninput=e=>hour=+e.target.value;$('#yaw').oninput=e=>{yaw=+e.target.value;visibility()};$('#pitch').oninput=e=>{pitch=+e.target.value;visibility()};$('#roll').oninput=e=>roll=+e.target.value;$('#zoom').oninput=e=>zoom=+e.target.value;$('#dome').onclick=e=>{showDome=!showDome;e.target.setAttribute('aria-pressed',showDome);e.target.textContent=showDome?'Dome visible':'Dome hidden';visibility()};$('#cycle').onclick=e=>{cycle=!cycle;e.target.textContent=cycle?'Time advancing':'Time paused'};$('#reset').onclick=()=>{yaw=37;pitch=20;roll=0;zoom=1;for(let [id,v]of[['yaw',yaw],['pitch',pitch],['roll',roll],['zoom',zoom]])$('#'+id).value=v;visibility()};$('#hide').onclick=()=>document.body.classList.add('clean');$('#restore').onclick=()=>document.body.classList.remove('clean');$('#use').onclick=use;$('#up').onclick=()=>stairs(1);$('#down').onclick=()=>stairs(-1);
document.addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'||e.target.tagName==='SELECT')return;let k=e.key.toLowerCase();keys[k]=true;if(!e.repeat){if(k==='e')use();if(k==='r')stairs(1);if(k==='q')stairs(-1);if(k==='h')document.body.classList.toggle('clean')}if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault()});document.addEventListener('keyup',e=>delete keys[e.key.toLowerCase()]);window.addEventListener('blur',()=>keys={});
document.querySelectorAll('[data-key]').forEach(b=>{b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);touch[b.dataset.key]=true};b.onpointerup=b.onpointercancel=()=>delete touch[b.dataset.key]});
C.onpointerdown=e=>{C.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY}};C.onpointermove=e=>{if(!drag)return;let dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(mode==='walk'){lookYaw-=dx*.004;lookPitch=T.MathUtils.clamp(lookPitch-dy*.004,-1.38,1.38)}else{yaw=((yaw-dx*.4+540)%360)-180;pitch=((pitch+dy*.35+540)%360)-180;$('#yaw').value=yaw;$('#pitch').value=pitch;visibility()}drag={x:e.clientX,y:e.clientY}};C.onpointerup=C.onpointercancel=()=>drag=null;C.addEventListener('wheel',e=>{if(mode!=='walk'){e.preventDefault();zoom=T.MathUtils.clamp(zoom*Math.exp(-e.deltaY*.001),.6,3);$('#zoom').value=zoom}},{passive:false});
let last=performance.now(),previousA=false;function tick(t){let dt=Math.min(.055,(t-last)/1000);last=t;if(cycle){hour=(hour+dt*.025)%24;$('#time').value=hour}
 if(mode==='walk'){if(stair){stair.travel+=dt*1.8;let s=stair;if(s.travel>=s.total){current=s.dest;pos.copy(s.path.at(-1));pos.y=baseY(current);pos.z=.28;stair=null;$('#floor').value=current;visibility();say(floorNames[current])}else{let k=1;while(s.points[k]<s.travel)k++;pos.copy(s.path[k-1]).lerp(s.path[k],(s.travel-s.points[k-1])/(s.points[k]-s.points[k-1]))}}
 else{let x=(keys.d||keys.arrowright||touch.d?1:0)-(keys.a||keys.arrowleft||touch.a?1:0),z=(keys.s||keys.arrowdown||touch.s?1:0)-(keys.w||keys.arrowup||touch.w?1:0);let gp=navigator.getGamepads?.()[0];if(gp){x+=Math.abs(gp.axes[0])>.16?gp.axes[0]:0;z+=Math.abs(gp.axes[1])>.16?gp.axes[1]:0;lookYaw-=(Math.abs(gp.axes[2])>.16?gp.axes[2]:0)*dt*2;lookPitch=T.MathUtils.clamp(lookPitch-(Math.abs(gp.axes[3])>.16?gp.axes[3]:0)*dt*1.5,-1.38,1.38);if(gp.buttons[0]?.pressed&&!previousA)use();previousA=!!gp.buttons[0]?.pressed}let len=Math.max(1,Math.hypot(x,z));step((x*Math.cos(lookYaw)+z*Math.sin(lookYaw))/len*dt*2.5,(-x*Math.sin(lookYaw)+z*Math.cos(lookYaw))/len*dt*2.5)}}
 for(let d of doors)d.pivot.rotation.y=T.MathUtils.lerp(d.pivot.rotation.y,d.open?-Math.PI*.48:0,1-Math.exp(-dt*9));
 scannerMat.color.set(flash>t?0xe1614e:0x8cdbbc);scannerMat.emissive.set(flash>t?0xe04635:0x55cfa1);gateLamp.color.copy(scannerMat.emissive);if(t>noticeUntil)$('#notice').textContent='';
 lighting();renderer.render(scene,camera());if(++frameCount%15===0)updateLabel();requestAnimationFrame(tick)}
async function start(){try{await preload();$('#loading').textContent='Building six aligned floors…';buildHouse();buildGrounds();await trees();setMode('section');$('#load').hidden=true;window.__enclosure={ready:true,modelCount:propCache.size,domeRadius:RADIUS,domeHeight:DOME_HEIGHT,levelCount:level.length,setMode,setFloor,scene,renderer,doors,lights};requestAnimationFrame(tick)}catch(e){console.error(e);$('#loading').textContent='Initialization failed: '+e.message;window.__enclosure={ready:false,error:e.message}}}start();
