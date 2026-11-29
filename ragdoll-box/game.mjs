import {limbs,plant} from './limb-motion.mjs?v=0.8';
import {layers,step as gaitStep,approach,recovery as recoveryPose} from './motion.mjs?v=0.7';

const stage=document.querySelector('#stage'), status=document.querySelector('#status');
let W=5.4,H=3.2;const D=1.44,DT=1/120;
let simAge=0,damageWindow=0,roomObjects=[];
let interaction='hand', autonomous=true, fragile=false, gravityScale=1, paused=false, loopStopped=false; const pointerFields=new Map();
let actor=null,knockUntil=0,walkGoal=null,hitCount=0,impactAt=-1,noiseBuffer=null;
const activeDamage=()=>fragile&&simAge>1.5&&damageWindow>0;
function chamberDimensions(){const a=stage.clientWidth/Math.max(1,stage.clientHeight);return a<.93?[2.45,Math.min(4.9,2.45/Math.max(.50,a))]:[Math.min(8.4,Math.max(5.4,3.2*a)),3.2];}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
let THREE,R,renderer,scene,camera,world,events,skin,geo,fluidMesh,boneMat,parts=[],joints=[],grabs=new Map(),drops=[],reserve=0,acc=0,last=0,ac=null,frameCount=0,breaks=0;
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const Q=()=>new THREE.Quaternion();
const cv=(v)=>V(v.x,v.y,v.z);
const tmp={};
let env;
function data(){
 const p=(n,a,b,rx,rz,m,parent=null,hinge=null)=>({n,a,b,rx,rz,m,parent,hinge});
 return [
 p('pelvis',[0,1.03,0],[0,1.13,0],.167,.105,11),
 p('abdomen',[0,1.13,0],[0,1.31,0],.134,.093,9,'pelvis'),
 p('chest',[0,1.31,0],[0,1.53,0],.182,.105,15,'abdomen'),
 p('neck',[0,1.53,0],[0,1.62,0],.058,.06,2,'chest'),
 p('head',[0,1.62,0],[0,1.775,0],.092,.083,5,'neck'),
 ...[-1,1].flatMap(s=>[
 p('upper'+s,[s*.175,1.49,0],[s*.236,1.25,0],.057,.057,2.1,'chest'),
 p('lower'+s,[s*.236,1.25,0],[s*.272,1.045,.018],.045,.044,1.4,'upper'+s,[-2.2,2.2]),
 p('hand'+s,[s*.272,1.045,.018],[s*.29,.94,.021],.039,.026,.55,'lower'+s),
 p('thigh'+s,[s*.084,1.075,0],[s*.107,.655,0],.085,.087,8,'pelvis'),
 p('shin'+s,[s*.107,.655,0],[s*.112,.235,0],.058,.059,3.7,'thigh'+s,[-2.2,2.2]),
 p('foot'+s,[s*.112,.235,0],[s*.112,.16,.103],.056,.056,1,'shin'+s)
 ])];
}
function sound(energy,metal=false,wet=false){
 if(!ac||energy<.9)return;
 const t=ac.currentTime,g=ac.createGain(),o=ac.createOscillator();
 o.type=metal?'triangle':'sine';o.frequency.setValueAtTime(metal?650+Math.random()*370:wet?165:105,t);o.frequency.exponentialRampToValueAtTime(metal?390:42,t+.12);g.gain.setValueAtTime(Math.min(.11,energy*.0018),t);g.gain.exponentialRampToValueAtTime(.001,t+.16);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.18);
 if(!noiseBuffer){noiseBuffer=ac.createBuffer(1,Math.floor(ac.sampleRate*.18),ac.sampleRate);const b=noiseBuffer.getChannelData(0);for(let i=0;i<b.length;i++)b[i]=Math.random()*2-1;}
 const n=ac.createBufferSource(),filter=ac.createBiquadFilter(),ng=ac.createGain();n.buffer=noiseBuffer;filter.type='lowpass';filter.frequency.value=metal?3200:wet?1350:460;ng.gain.setValueAtTime(Math.min(.075,energy*.0012),t);ng.gain.exponentialRampToValueAtTime(.0001,t+.13);n.connect(filter).connect(ng).connect(ac.destination);n.start(t);
}
function lightAndRoom(){
 scene=new THREE.Scene();scene.background=new THREE.Color(0x171718);
 camera=new THREE.OrthographicCamera(-W/2,W/2,H/2,-H/2,.1,30);camera.position.set(0,H/2,8);camera.lookAt(0,H/2,0);
 renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(2.25,Math.max(1,window.devicePixelRatio*.94)));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.14;stage.prepend(renderer.domElement);
 const key=new THREE.DirectionalLight(0xfff7ed,3.0);key.position.set(-2,5,3);key.target.position.set(0,1,0);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-3,right:3,top:3,bottom:-3,near:.1,far:13});key.shadow.normalBias=.012;key.shadow.bias=-.00025;key.shadow.radius=3;scene.add(key,key.target,new THREE.HemisphereLight(0xb9c3cb,0x343235,.95));const rim=new THREE.DirectionalLight(0xdfe7ee,1.35);rim.position.set(2,3,-3);scene.add(rim);
 const es=new THREE.Scene();es.background=new THREE.Color(0x353536);for(const [x,y,z,sx,sy] of [[-3,3,0,3,3],[2,2,3,2,4],[0,5,-2,5,1]]){const o=new THREE.Mesh(new THREE.PlaneGeometry(sx,sy),new THREE.MeshBasicMaterial({color:0xffffff}));o.position.set(x,y,z);o.lookAt(0,1,0);es.add(o);}
 const pm=new THREE.PMREMGenerator(renderer);env=pm.fromScene(es,.06);scene.environment=env.texture;pm.dispose();
 boneMat=new THREE.MeshStandardMaterial({color:0xd8dce1,metalness:1,roughness:.2,envMapIntensity:1.2});
 buildRoom();
}
function buildRoom(){
 for(const o of roomObjects){scene.remove(o);o.geometry.dispose();}for(const m of new Set(roomObjects.map(o=>o.material)))m.dispose();roomObjects=[];
 camera.left=-W/2;camera.right=W/2;camera.top=H/2;camera.bottom=-H/2;camera.position.set(0,H/2,8);camera.lookAt(0,H/2,0);camera.updateProjectionMatrix();
 const wall=new THREE.MeshStandardMaterial({color:0x252628,roughness:.89,metalness:.03});
 const floor=new THREE.MeshStandardMaterial({color:0x303033,roughness:.73,metalness:.09});
 const box=(x,y,z,sx,sy,sz,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),m);o.position.set(x,y,z);o.receiveShadow=true;scene.add(o);roomObjects.push(o);return o;};
 box(0,H/2,-D/2-.06,W,H,.12,wall);box(0,-.035,0,W,.07,D,floor);box(0,H+.04,0,W,.08,D,wall);box(-W/2-.035,H/2,0,.07,H,D,wall);box(W/2+.035,H/2,0,.07,H,D,wall);
}
function resize(){
 const w=stage.clientWidth-2,h=stage.clientHeight-2;if(w<1||h<1)return;
 const cw=Math.floor(Math.min(w,h*W/H)),ch=Math.floor(cw*H/W);renderer.setPixelRatio(Math.min(2.25,Math.max(1,window.devicePixelRatio*.94)));renderer.setSize(cw,ch,true);
}

let rest=[],bindings=[],originalIndex=[],triOwners=[],mannequinAsset=null;
async function loadMannequin(){
 const response=await fetch(new URL('./mannequin-hm08.json?v=0.5',import.meta.url));if(!response.ok)throw Error('MakeHuman mesh unavailable: '+response.status);
 const a=await response.json();
 if(a.source!=='MakeHuman hm08'||a.positions.length!==13380*3||a.indices.length!==26756*3||a.influences.length!==13380*8)throw Error('Invalid MakeHuman asset');
 mannequinAsset=a;
}
function buildSkin(){
 const asset=mannequinAsset;if(!asset)throw Error('Authored mesh not loaded');
 const verts=[];for(let i=0;i<asset.positions.length;i+=3)verts.push(V(asset.positions[i],asset.positions[i+1],asset.positions[i+2]));
 rest=verts;originalIndex=asset.indices.slice();
 bindings=verts.map((v,i)=>{
  const list=[];for(let k=0;k<4;k++){const j=asset.influences[i*8+k*2],w=asset.influences[i*8+k*2+1];if(w>0)list.push({j,w,local:v.clone().sub(parts[j].center).applyQuaternion(parts[j].inv)});}
  return {a:list[0].j,list};
 });
 triOwners=[];for(let i=0;i<originalIndex.length;i+=3){const counts={};for(let j=0;j<3;j++){const a=bindings[originalIndex[i+j]].a;counts[a]=(counts[a]||0)+1;}triOwners.push(+Object.keys(counts).sort((a,b)=>counts[b]-counts[a])[0]);}
 geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(asset.positions),3).setUsage(THREE.DynamicDrawUsage));geo.setIndex(originalIndex);geo.computeVertexNormals();geo.boundingSphere=new THREE.Sphere(V(0,H/2,0),Math.hypot(W/2,H/2,D/2)+.5);
 skin=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:0x939393,roughness:.58,metalness:0,side:THREE.DoubleSide,envMapIntensity:.43}));skin.castShadow=true;skin.receiveShadow=true;skin.frustumCulled=false;scene.add(skin);
}
const dirs=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
function makePart(p,i){
 p.av=V(...p.a);p.bv=V(...p.b);p.center=p.av.clone().lerp(p.bv,.5);p.axis=p.bv.clone().sub(p.av).normalize();p.len=p.av.distanceTo(p.bv);p.rot=Q().setFromUnitVectors(V(0,1,0),p.axis);p.inv=p.rot.clone().invert();p.index=i;p.stress=0;p.leak=0;p.comp=0;
 const desc=R.RigidBodyDesc.dynamic().setTranslation(p.center.x,p.center.y-.115,p.center.z).setRotation(p.rot).setLinearDamping(.52).setAngularDamping(1.65).setCcdEnabled(true);
 p.body=world.createRigidBody(desc);
 const torso=/^(pelvis|abdomen|chest)$/.test(p.n),radius=Math.min(p.rx,p.rz)*(p.n.startsWith('foot')?.74:.87);p.collisionRadius=radius;p.collisionHalf= Math.max(.006,p.len*.38);p.torsoCollider=torso;
 const shape=torso?R.ColliderDesc.roundCuboid(p.rx*.82,p.len*.39,p.rz*.78,.018):R.ColliderDesc.capsule(p.collisionHalf,radius);
 const co=shape.setMass(p.m).setFriction(.86).setRestitution(0).setActiveEvents(R.ActiveEvents.CONTACT_FORCE_EVENTS).setContactForceEventThreshold(70);
 p.collider=world.createCollider(co,p.body);
 p.bone=new THREE.Group();const shaft=new THREE.Mesh(new THREE.CylinderGeometry(p.rx*.29,p.rx*.34,p.len,10),boneMat);shaft.castShadow=true;p.bone.add(shaft);
 for(const s of [-1,1]){const end=new THREE.Mesh(new THREE.SphereGeometry(p.rx*.39,12,8),boneMat);end.position.y=s*p.len/2;p.bone.add(end);}
 scene.add(p.bone);p.bone.visible=false;
 p.caps=[];for(const s of [-1,1]){const cap=new THREE.Mesh(new THREE.SphereGeometry(1,16,10),new THREE.MeshStandardMaterial({color:0x838383,roughness:.7}));cap.scale.set(p.rx,p.rx*.44,p.rz);cap.position.y=s*p.len*.5;cap.visible=false;p.bone.add(cap);p.caps.push(cap);}
 p.rad=[p.rx,p.len*.5+p.rx*.55,p.rz];
 p.nodes=dirs.map(d=>{const local=V(d[0]*p.rad[0],d[1]*p.rad[1],d[2]*p.rad[2]);const x=local.clone().applyQuaternion(p.rot).add(cv(p.body.translation()));return {local,x,old:x.clone(),target:x.clone(),off:V()};});
 const center=p.pos||cv(p.body.translation());
 p.nodes.push({local:V(),x:center.clone(),old:center.clone(),target:center.clone(),off:V(),weight:.22});
 for(let a=0;a<6;a++)p.nodes[a].weight=1;
 p.edges=[];for(let a=0;a<7;a++)for(let b=a+1;b<7;b++){if(a<6&&b===a+1&&a%2===0)continue;p.edges.push({a,b,l:p.nodes[a].local.distanceTo(p.nodes[b].local),lambda:0});}
 p.tets=[];for(const a of [0,1])for(const b of [2,3])for(const c of [4,5]){const ids=[6,a,b,c],v=signedVolume(...ids.map(i=>p.nodes[i].local));p.tets.push({ids,v,lambda:0});}
 p.volumeRatio=1;
 p.pos=cv(p.body.translation());p.q=Q().copy(p.body.rotation());
}
function boundary(x,y,z,sx,sy,sz){world.createCollider(R.ColliderDesc.cuboid(sx,sy,sz).setTranslation(x,y,z).setFriction(.9).setRestitution(0));}
function reset(){
 grabs.clear();pointerFields.clear();acc=0;last=0;simAge=0;damageWindow=0;breaks=0;drops=[];reserve=480;knockUntil=0;walkGoal=null;hitCount=0;actor={mode:'standing',blend:1,x:0,z:0,yaw:0,dir:1,phase:0,timer:1.4,walk:false,lastGround:0,speed:0,gait:0,weight:0,recovery:null,recoveries:0,feet:{},footSlip:0,footSlipSamples:0,peakJointError:0,contactCount:0,settled:0,passiveRebound:0,landedY:null};impactAt=-1;
 const [nw,nh]=chamberDimensions();if(nw!==W||nh!==H){W=nw;H=nh;buildRoom();resize();}
 if(skin){scene.remove(skin);geo.dispose();skin.material.dispose();}
 for(const p of parts){scene.remove(p.bone);p.bone.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&o.material!==boneMat)o.material.dispose();});}
 if(fluidMesh){scene.remove(fluidMesh);fluidMesh.geometry.dispose();fluidMesh.material.dispose();}
 if(events)events.free();if(world)world.free();
 world=new R.World({x:0,y:-9.81*gravityScale,z:0});world.timestep=DT;world.numSolverIterations=8;events=new R.EventQueue(true);
 boundary(0,-.1,0,W/2+.1,.1,D/2+.1);boundary(0,H+.1,0,W/2+.1,.1,D/2+.1);boundary(-W/2-.1,H/2,0,.1,H/2,D/2);boundary(W/2+.1,H/2,0,.1,H/2,D/2);boundary(0,H/2,-D/2-.1,W/2,H/2,.1);boundary(0,H/2,D/2+.1,W/2,H/2,.1);
 parts=data();parts.forEach(makePart);joints=[];
 for(const p of parts){if(!p.parent)continue;const parent=parts.find(a=>a.n===p.parent),anchor=p.av.clone();const a=anchor.clone().sub(parent.center).applyQuaternion(parent.inv),b=anchor.clone().sub(p.center).applyQuaternion(p.inv);
  const j=world.createImpulseJoint(R.JointData.spherical(a,b),parent.body,p.body,true);j.setContactsEnabled(false);
  joints.push({j,a:parent.index,b:p.index,la:a,lb:b,stress:0,broken:false,limit:p.hinge?2.18:p.n==='neck'?.95:2.5,base:parent.rot.clone().invert().multiply(p.rot)});
 }
 buildSkin();
 fluidMesh=new THREE.InstancedMesh(new THREE.SphereGeometry(1,9,6),new THREE.MeshStandardMaterial({color:0xff00a8,roughness:.26,metalness:.05,envMapIntensity:.7}),480);fluidMesh.count=0;fluidMesh.frustumCulled=false;scene.add(fluidMesh);
 // Start in a supported standing pose; no initial drop or artificial kick.
}
function splatter(p,n=10,vel=V()){
 n=Math.min(n,reserve,480-drops.length);reserve-=n;
 for(let i=0;i<n;i++){const dir=V(Math.random()-.5,Math.random()-.25,Math.random()-.5).normalize(),r=.017+Math.random()*.01;const x=p.pos.clone().addScaledVector(dir,p.rx*1.1);
 drops.push({x,v:vel.clone().multiplyScalar(.55).addScaledVector(dir,.5+Math.random()*2.2),r,wall:null,attached:null,lambda:0});}
}
function components(){
 for(const p of parts)p.comp=p.index;
 for(let i=0;i<parts.length;i++)for(const j of joints)if(!j.broken){const a=parts[j.a],b=parts[j.b],c=Math.min(a.comp,b.comp);a.comp=b.comp=c;}
 const out=[];for(let i=0;i<originalIndex.length;i+=3){const owner=triOwners[i/3],comp=parts[owner].comp;let ok=true;for(let k=0;k<3;k++)if(parts[bindings[originalIndex[i+k]].a].comp!==comp)ok=false;if(ok)out.push(originalIndex[i],originalIndex[i+1],originalIndex[i+2]);}geo.setIndex(out);
}
function breakJoint(j){
 if(j.broken)return;j.broken=true;breaks++;world.removeImpulseJoint(j.j,true);
 const a=parts[j.a],b=parts[j.b];a.bone.visible=b.bone.visible=true;
 // Reveal rounded synthetic cut surfaces and metallic internal ends.
 const pa=j.la.y<0?0:1,pb=j.lb.y<0?0:1;a.caps[pa].visible=true;b.caps[pb].visible=true;
 a.leak+=20;b.leak+=24;splatter(b,34,cv(b.body.linvel()));sound(55,true);components();
}
function updateJoints(){
 for(const j of joints){if(j.broken)continue;
 const a=parts[j.a],b=parts[j.b],qa=Q().copy(a.body.rotation()),qb=Q().copy(b.body.rotation());
 const rel=qa.clone().invert().multiply(qb).multiply(j.base.clone().invert());if(rel.w<0){rel.x*=-1;rel.y*=-1;rel.z*=-1;rel.w*=-1;}
 const angle=2*Math.acos(clamp(rel.w,-1,1)),axis=V(rel.x,rel.y,rel.z);
 if(angle>j.limit&&axis.lengthSq()>.00001){axis.normalize().applyQuaternion(qa);const t=axis.multiplyScalar(clamp((angle-j.limit)*.035,0,Math.min(.04,b.m*.012)));a.body.applyTorqueImpulse(t,true);b.body.applyTorqueImpulse(t.clone().negate(),true);}
 const av=cv(a.body.linvel()),bv=cv(b.body.linvel()),diff=av.distanceTo(bv);
 j.stress=activeDamage()?Math.max(0,j.stress-DT*8)+DT*Math.max(0,diff-8)*3+DT*Math.max(0,angle-j.limit)*1.5:0;
 if(activeDamage()&&((j.stress>22&&diff>7)||a.stress+b.stress>160))breakJoint(j);
 }
}
function signedVolume(a,b,c,d){return b.clone().sub(a).dot(c.clone().sub(a).cross(d.clone().sub(a)))/6;}
function solveVolume(nodes,t,alpha){
 const [a,b,c,d]=t.ids.map(i=>nodes[i]),ab=b.x.clone().sub(a.x),ac=c.x.clone().sub(a.x),ad=d.x.clone().sub(a.x);
 const gb=ac.clone().cross(ad).multiplyScalar(1/6),gc=ad.clone().cross(ab).multiplyScalar(1/6),gd=ab.clone().cross(ac).multiplyScalar(1/6),ga=gb.clone().add(gc).add(gd).negate();
 const ns=[a,b,c,d],gs=[ga,gb,gc,gd],C=ab.dot(ac.cross(ad))/6-t.v;
 let den=alpha;for(let i=0;i<4;i++)den+=ns[i].weight*gs[i].lengthSq();
 if(den<1e-14)return;
 const dl=(-C-alpha*t.lambda)/den;t.lambda+=dl;
 for(let i=0;i<4;i++)ns[i].x.addScaledVector(gs[i],ns[i].weight*dl);
}
function solveEdge(nodes,e,alpha){
 const a=nodes[e.a],b=nodes[e.b],d=b.x.clone().sub(a.x),l=d.length();
 if(l<1e-8)return;
 const dl=(-(l-e.l)-alpha*e.lambda)/(a.weight+b.weight+alpha);e.lambda+=dl;
 d.multiplyScalar(dl/l);a.x.addScaledVector(d,-a.weight);b.x.addScaledVector(d,b.weight);
}
function projectRoom(n){n.x.x=clamp(n.x.x,-W/2+.007,W/2-.007);n.x.y=clamp(n.x.y,.007,H-.007);n.x.z=clamp(n.x.z,-D/2+.007,D/2-.007);}
function stepSoft(p){
 p.pos.copy(p.body.translation());p.q.copy(p.body.rotation());
 const inv=p.q.clone().invert(),edgeAlpha=(p.n==='abdomen'?1.6e-4:6e-5)/(DT*DT),volAlpha=2e-11/(DT*DT);
 for(const n of p.nodes){n.target.copy(n.local).applyQuaternion(p.q).add(p.pos);const vel=n.x.clone().sub(n.old).multiplyScalar(.81);n.old.copy(n.x);n.x.add(vel).addScaledVector(n.target.clone().sub(n.x),n.weight<.5?.62:.13);n.x.y-=.00032;}
 for(const e of p.edges)e.lambda=0;for(const t of p.tets)t.lambda=0;
 for(let iter=0;iter<5;iter++){
  for(const e of p.edges)solveEdge(p.nodes,e,edgeAlpha);
  for(const t of p.tets)solveVolume(p.nodes,t,volAlpha);
  for(const g of grabs.values())if(g.part===p&&g.active){
   const grip=g.local.clone().applyQuaternion(p.q).add(p.pos);
   for(let i=0;i<6;i++){const n=p.nodes[i],d=n.x.distanceTo(grip);if(d<p.rx*1.6){const inward=p.pos.clone().sub(n.x);n.x.addScaledVector(inward,.045*(1-d/(p.rx*1.6)));}}
  }
  for(let i=0;i<7;i++){
   const n=p.nodes[i],before=n.x.clone();projectRoom(n);
   // XPBD surface projection is visual only for intact bodies: no repeated upward kick against rigid contacts.
   if(iter===0&&i<6&&fragile){const c=n.x.clone().sub(before);if(c.lengthSq()>1e-8){c.multiplyScalar(p.m*.15);if(c.length()>.015)c.setLength(.015);p.body.applyImpulseAtPoint(c,n.x,true);}}
  }
 }
 let v=0,rv=0;for(const t of p.tets){v+=Math.abs(signedVolume(...t.ids.map(i=>p.nodes[i].x)));rv+=Math.abs(t.v);}p.volumeRatio=v/rv;
 for(const n of p.nodes)n.off.copy(n.x).sub(n.target).applyQuaternion(inv);
 if(p.leak>0&&reserve>0&&Math.random()<.18){splatter(p,1,cv(p.body.linvel()));p.leak--;}
 p.stress=Math.max(0,p.stress-DT*6);
}
function deform(p,l,out){
 const w0=Math.abs(l.x)/p.rad[0],w1=Math.abs(l.y)/p.rad[1],w2=Math.abs(l.z)/p.rad[2],sum=Math.max(1,w0+w1+w2);
 out.copy(l).addScaledVector(p.nodes[6].off,Math.max(0,1-(w0+w1+w2)/sum)).addScaledVector(p.nodes[l.x>=0?0:1].off,w0/sum).addScaledVector(p.nodes[l.y>=0?2:3].off,w1/sum).addScaledVector(p.nodes[l.z>=0?4:5].off,w2/sum).applyQuaternion(p.q).add(p.pos);return out;
}
function updateSkin(){
 const a=geo.attributes.position.array,u=V(),v=V();
 for(let i=0;i<bindings.length;i++){const b=bindings[i],comp=parts[b.a].comp;let weight=0;u.set(0,0,0);for(const f of b.list){const p=parts[f.j];if(p.comp!==comp)continue;deform(p,f.local,v);u.addScaledVector(v,f.w);weight+=f.w;}u.multiplyScalar(1/Math.max(1e-6,weight));a[i*3]=u.x;a[i*3+1]=u.y;a[i*3+2]=u.z;}
 geo.attributes.position.needsUpdate=true;geo.computeVertexNormals();
 for(const p of parts){p.bone.position.copy(p.pos);p.bone.quaternion.copy(p.q);}
}
// Dimensionless compact density kernel and its gradient; fixed support radius in 3D.
const FH=.075, FRHO=2.85;
function fluidKernel(r){if(r>=FH)return 0;const q=1-(r/FH)**2;return q*q*q;}
function fluidGradient(d,r){if(r>=FH||r<1e-7)return V();const q=1-(r/FH)**2;return d.clone().multiplyScalar(-6*q*q/(FH*FH*FRHO));}
function fluidNeighbors(){
 const hash=new Map(),key=(x,y,z)=>x+','+y+','+z,ci=x=>Math.floor(x/FH);
 for(const d of drops){const k=key(ci(d.x.x),ci(d.x.y),ci(d.x.z));if(!hash.has(k))hash.set(k,[]);hash.get(k).push(d);}
 for(const d of drops){const ix=ci(d.x.x),iy=ci(d.x.y),iz=ci(d.x.z);d.near=[];for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(let c=-1;c<=1;c++)for(const e of hash.get(key(ix+a,iy+b,iz+c))||[])if(e!==d&&d.x.distanceToSquared(e.x)<FH*FH)d.near.push(e);}
}
function fluidContact(d){
 const floor=d.r*.34;if(d.x.y<floor){d.x.y=floor;d.wall='floor';}
 for(const k of ['x','z']){const lim=(k==='x'?W:D)/2-d.r;if(Math.abs(d.x[k])>lim){d.x[k]=Math.sign(d.x[k])*lim;d.wall=k;}}
 if(d.x.y>H-d.r){d.x.y=H-d.r;d.wall=null;}
 for(const p of parts){
  if(d.x.distanceToSquared(p.pos)>(p.len*.62+p.rx+.1)**2)continue;
  const local=d.x.clone().sub(p.pos).applyQuaternion(p.q.clone().invert()),cy=clamp(local.y,-p.len*.5,p.len*.5),rad=V(local.x,local.y-cy,local.z);
  const rx=Math.max(.016,p.rx+d.r),rz=Math.max(.016,p.rz+d.r),ry=Math.min(rx,rz);
  const n=Math.sqrt((rad.x/rx)**2+(rad.y/ry)**2+(rad.z/rz)**2);
  if(n>1e-6&&n<1){
   rad.multiplyScalar(1/n);rad.y+=cy;const contact=rad.applyQuaternion(p.q).add(p.pos);
   d.x.copy(contact);d.hit=p;d.wall=null;
  }
 }
}
function stepFluid(){
 for(const d of drops){
  d.old=d.x.clone();d.hit=null;
  if(d.attached){const p=d.attached;d.x.copy(d.local).applyQuaternion(p.q).add(p.pos);d.v.copy(p.body.linvel());if(d.v.length()>2.4||Math.random()<.002){d.attached=null;d.wall=null;}else continue;}
  d.v.y-=9.81*gravityScale*DT;d.v.multiplyScalar(.995);d.x.addScaledVector(d.v,DT);d.wall=null;
 }
 fluidNeighbors();
 for(let iter=0;iter<3;iter++){
  for(const d of drops){if(d.attached){d.lambda=0;continue;}let density=1,den=0;const g=V();
   for(const e of d.near){const diff=d.x.clone().sub(e.x),r=diff.length();density+=fluidKernel(r);const grad=fluidGradient(diff,r);g.add(grad);if(!e.attached)den+=grad.lengthSq();}
   const C=Math.max(0,density/FRHO-1);d.lambda=-C/(den+g.lengthSq()+55);
  }
  for(const d of drops){d.dp=V();if(d.attached)continue;for(const e of d.near){const diff=d.x.clone().sub(e.x),r=diff.length(),grad=fluidGradient(diff,r),repulse=-.00012*(fluidKernel(r)/.72)**4;d.dp.addScaledVector(grad,d.lambda+(e.lambda||0)+repulse);}
   if(d.dp.length()>.012)d.dp.setLength(.012);
  }
  for(const d of drops){if(d.attached)continue;d.x.add(d.dp);fluidContact(d);}
 }
 for(const d of drops){
  if(d.attached)continue;
  d.v.copy(d.x).sub(d.old).multiplyScalar(1/DT);
  if(d.wall==='floor'){d.v.y=Math.max(0,d.v.y)*.12;d.v.x*=.82;d.v.z*=.82;}else if(d.wall){d.v[d.wall]*=.15;d.v.y*=.91;}
  if(d.hit){const p=d.hit,bv=cv(p.body.linvel());d.v.lerp(bv,.46);if(d.v.clone().sub(bv).length()<.95&&Math.random()<.045){d.attached=p;d.local=d.x.clone().sub(p.pos).applyQuaternion(p.q.clone().invert());}}
  if(d.v.length()>13)d.v.setLength(13);
 }
 // XSPH-style viscosity with a separate velocity buffer.
 for(const d of drops){d.dv=V();if(d.attached)continue;for(const e of d.near)d.dv.addScaledVector(e.v.clone().sub(d.v),.036*fluidKernel(d.x.distanceTo(e.x))/FRHO);}
 for(const d of drops)if(!d.attached)d.v.add(d.dv);
}
function renderFluid(){const obj=new THREE.Object3D();fluidMesh.count=drops.length;for(let i=0;i<drops.length;i++){const d=drops[i];obj.position.copy(d.x);const r=d.r;obj.scale.set(d.wall==='x'?r*.4:d.wall==='floor'?r*1.35:r,d.wall==='floor'?r*.25:r,d.wall==='z'?r*.4:d.wall==='floor'?r*1.35:r);obj.updateMatrix();fluidMesh.setMatrixAt(i,obj.matrix);}fluidMesh.instanceMatrix.needsUpdate=true;}
// Active ragdoll: the pose is a force target, never a rigid-body teleport.
function wrap(a){return Math.atan2(Math.sin(a),Math.cos(a));}
function legIK(hip,ankle,l1,l2,bend){
 const delta=ankle.clone().sub(hip),d=clamp(delta.length(),.04,l1+l2-.002),axis=delta.normalize();
 const x=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-x*x));
 const side=bend.clone().addScaledVector(axis,-bend.dot(axis)).normalize();
 return hip.clone().addScaledVector(axis,x).addScaledVector(side,h);
}
function poseTargets(a){
 const yaw=Q().setFromAxisAngle(V(0,1,0),a.yaw),forward=V(0,0,1).applyQuaternion(yaw),sideAxis=V(1,0,0).applyQuaternion(yaw),targets=new Map();
 const w=a.weight||0,clip=layers(simAge,a.gait||0,w),rec=a.recovery?recoveryPose(a.recovery.elapsed/1.55,a.recovery.back):null;
 const crouch=rec?.crouch||0,root=V(a.x,-.115-.37*crouch-.016*w*Math.cos((a.gait||0)*4*Math.PI)+clip.idle[0]*.08,a.z).addScaledVector(sideAxis,Math.sin((a.gait||0)*2*Math.PI)*.023*w);
 const tx=v=>V(...v).applyQuaternion(yaw).add(root);
 const put=(p,u,v)=>{targets.set(p.n,{pos:u.clone().lerp(v,.5),rot:Q().setFromUnitVectors(V(0,1,0),v.clone().sub(u).normalize())});};
 for(const p of parts){targets.set(p.n,{pos:tx(p.a).lerp(tx(p.b),.5),rot:yaw.clone().multiply(p.rot)});}
 // Secondary motion channels sampled from actual CC0 animation data; base
 // gait is a contact-timed authored trajectory for the existing 17-body rig.
 const layer=(name,pitch,twist=0)=>{const t=targets.get(name);if(t)t.rot.premultiply(Q().setFromAxisAngle(sideAxis,pitch)).premultiply(Q().setFromAxisAngle(V(0,1,0),twist));};
 layer('pelvis',clip.idle[0],clip.travel[0]);layer('abdomen',clip.idle[1]*.5+(rec?.pitch||0)*.5,clip.travel[1]*.5);layer('chest',clip.idle[1]+(rec?.pitch||0),clip.travel[1]);layer('head',clip.idle[2]-(rec?.pitch||0)*.45,clip.travel[2]);
 for(const side of [-1,1]){
  const thigh=parts.find(p=>p.n==='thigh'+side),shin=parts.find(p=>p.n==='shin'+side),foot=parts.find(p=>p.n==='foot'+side),upper=parts.find(p=>p.n==='upper'+side),lower=parts.find(p=>p.n==='lower'+side),hand=parts.find(p=>p.n==='hand'+side);
  const phase=(a.gait||0)+(side===1?.5:0),stride=(a.speed||0)/Math.max(.65,a.frequency||.85),gait=gaitStep(phase,stride);
  const hip=tx(thigh.a),ankle=tx(shin.b).addScaledVector(forward,gait.z*w+(.10*side)*crouch);const lm=limbs(simAge,a.gait||0,w,side);ankle.y=.106+gait.lift*w*(.82+.3*lm.knee);
  const planted=!a.recovery&&gait.contact&&w>.15&&a.mode==='walking';a.feet[side]=plant(a.feet[side],{x:ankle.x,y:.106,z:ankle.z},planted,hip,thigh.len+shin.len-.02);if(a.feet[side]){ankle.copy(a.feet[side]);const actual=cv(foot.body.linvel());if(foot.body.translation().y<.16){a.footSlip+=Math.hypot(actual.x,actual.z)*DT;a.footSlipSamples++;}}
  // Clamp to reachable distance before solving IK, avoiding a stretched shin.
  const delta=ankle.clone().sub(hip),reach=thigh.len+shin.len-.002;if(delta.length()>reach)ankle.copy(hip).add(delta.setLength(reach));
  const knee=legIK(hip,ankle,thigh.len,shin.len,forward);
  put(thigh,hip,knee);put(shin,knee,ankle);
  const toe=ankle.clone().add(V(foot.b[0]-foot.a[0],foot.b[1]-foot.a[1],foot.b[2]-foot.a[2]).applyQuaternion(yaw));put(foot,ankle,toe);
  const breath=clip.idle[side===1?3:4]*.22,sh=tx(upper.a);
  // Use bone directions instead of independently displaced endpoints, so
  // elbow and wrist targets retain anatomical segment lengths.
  const angle=lm.upper+breath+crouch*.40,foreAngle=lm.fore+angle*.45+.12+crouch*.48;
  const upperDir=V(0,-Math.cos(angle),Math.sin(angle)).addScaledVector(V(1,0,0),side*.22).normalize().applyQuaternion(yaw),foreDir=V(0,-Math.cos(foreAngle),Math.sin(foreAngle)).addScaledVector(V(1,0,0),side*.10).normalize().applyQuaternion(yaw);
  const el=sh.clone().addScaledVector(upperDir,upper.len),wr=el.clone().addScaledVector(foreDir,lower.len),ha=wr.clone().addScaledVector(foreDir,hand.len);
  put(upper,sh,el);put(lower,el,wr);put(hand,wr,ha);
 }
 return targets;
}
function angularServo(p,target,strength){
 const q=Q().copy(p.body.rotation()),err=target.clone().multiply(q.invert());if(err.w<0){err.x*=-1;err.y*=-1;err.z*=-1;err.w*=-1;}
 const axis=V(err.x,err.y,err.z),angle=2*Math.atan2(axis.length(),clamp(err.w,0,1));if(axis.lengthSq()>1e-10)axis.normalize().multiplyScalar(angle);else axis.set(0,0,0);
 const inertia=p.m*(p.len*p.len+p.rx*p.rx)/12,omega=cv(p.body.angvel());
 const torque=axis.multiplyScalar(58).addScaledVector(omega,-11).multiplyScalar(inertia*DT*strength);
 const cap=Math.max(.005,inertia*DT*70);if(torque.length()>cap)torque.setLength(cap);p.body.applyTorqueImpulse(torque,true);
}
function updateActor(){
 const a=actor;if(!a)return;const pelvis=parts[0],chest=parts.find(p=>p.n==='chest'),pos=cv(pelvis.body.translation()),vel=cv(pelvis.body.linvel()),rot=Q().copy(chest.body.rotation()),up=V(0,1,0).applyQuaternion(rot),facing=V(0,0,1).applyQuaternion(rot);
 const legsIntact=joints.every(j=>!j.broken||!(/thigh|shin|foot|pelvis|abdomen|chest/.test(parts[j.b].n)));
 const held=[...grabs.values()].some(g=>g.active)||pointerFields.size>0;
 const touching=p=>{const t=p.body.translation(),q=Q().copy(p.body.rotation()),axis=V(0,1,0).applyQuaternion(q);const extent=p.torsoCollider?Math.abs(axis.y)*p.len*.39+Math.sqrt(Math.max(0,1-axis.y*axis.y))*Math.max(p.rx*.82,p.rz*.78)+.018:Math.abs(axis.y)*p.collisionHalf+p.collisionRadius;return t.y-extent<.045;};
 const grounded=parts.some(touching),feetGround=parts.some(p=>p.n.startsWith('foot')&&touching(p));if(grounded)a.lastGround=simAge;a.contactCount=parts.filter(touching).length;
 const down=pos.y<.69||up.y<.52,speed=vel.length(),bodySpeed=Math.sqrt(parts.reduce((s,p)=>s+p.m*cv(p.body.linvel()).lengthSq(),0)/parts.reduce((s,p)=>s+p.m,0));
 if(a.mode==='ragdoll'&&grounded){if(a.landedY===null)a.landedY=pos.y;else a.passiveRebound=Math.max(a.passiveRebound,pos.y-a.landedY);}
 const release=mode=>{a.mode=mode;a.blend=0;a.walk=false;a.weight=0;a.speed=0;a.recovery=null;a.feet={};for(const p of parts)p.lastTarget=null;a.x=pos.x;a.z=pos.z;};
 if(held){a.settled=0;a.landedY=null;release('held');knockUntil=Math.max(knockUntil,simAge+.32);return;}
 if(!legsIntact||!autonomous||gravityScale!==1){a.settled=0;release('ragdoll');return;}
 if(simAge<knockUntil||(!grounded&&!a.recovery&&(simAge-a.lastGround>.16||down||speed>1.4))){a.settled=0;release('ragdoll');return;}
 if(!a.recovery&&(down||a.mode==='ragdoll'||a.mode==='held')){
  a.settled=grounded&&bodySpeed<.40?a.settled+DT:0;
  if(a.settled<.85){release('ragdoll');return;}
  a.settled=0;a.landedY=null;a.feet={};a.recovery={elapsed:0,back:facing.y>.25,start:new Map(parts.map(p=>[p.n,{pos:cv(p.body.translation()),rot:Q().copy(p.body.rotation())}]))};a.x=clamp(pos.x,-W/2+.42,W/2-.42);a.z=clamp(pos.z,-.22,.22);a.yaw=Math.abs(facing.x)+Math.abs(facing.z)>.15?Math.atan2(facing.x,facing.z):a.yaw;
 }
 if(a.recovery){
  a.mode=a.recovery.back?'recovering-back':'recovering-front';a.walk=false;a.speed=0;a.weight=0;a.recovery.elapsed+=DT;a.blend=Math.min(.9,a.blend+DT*.55);
  if(a.recovery.elapsed>3.0&&pos.y>.75&&up.y>.72&&feetGround&&bodySpeed<.6){a.recovery=null;a.recoveries++;a.timer=1.1;}
  else if(a.recovery.elapsed>5.5){a.settled=0;release('ragdoll');knockUntil=simAge+.8;return;}
 }else{
  if(a.blend<.5){a.x=pos.x;a.z=pos.z;}
  a.timer-=DT;
  if(walkGoal!==null){a.dir=Math.sign(walkGoal-a.x)||a.dir;a.walk=Math.abs(walkGoal-a.x)>.17;if(!a.walk){walkGoal=null;a.timer=1.7;}}
  else if(a.timer<=0){a.walk=!a.walk;a.timer=a.walk?2.8+Math.random()*2:1.8+Math.random()*3;if(a.walk&&Math.random()<.4)a.dir*=-1;}
  if(a.x>W/2-.5)a.dir=-1;if(a.x< -W/2+.5)a.dir=1;
  const targetYaw=a.walk?a.dir*Math.PI/2:0,turn=wrap(targetYaw-a.yaw);a.yaw+=clamp(turn,-DT*2.8,DT*2.8);
  if(Math.abs(turn)>.45)a.feet={};const desired=a.walk&&Math.abs(turn)<.55?.62:0;a.speed=approach(a.speed||0,desired,desired?3.4:5.5,DT);a.weight=approach(a.weight||0,Math.min(1,a.speed/.62),5,DT);a.frequency=.72+a.speed*.30;
  // Advance the gait by distance; no cycling at a stationary idle.
  if(a.speed>.015){a.gait+=DT*a.frequency;a.x=clamp(a.x+Math.sin(a.yaw)*a.speed*DT,-W/2+.42,W/2-.42);}
  // Do not let an obstructed target run away from the physical body.
  a.x=clamp(a.x,pos.x-.22,pos.x+.22);a.mode=a.speed>.06?'walking':Math.abs(turn)>.15?'turning':'standing';a.blend=Math.min(1,a.blend+DT*1.4);
 }
 const targets=poseTargets(a),strength=a.blend;
 if(a.recovery){const x=clamp(a.recovery.elapsed/3,0,1),t=x*x*(3-2*x);for(const [name,target] of targets){const from=a.recovery.start.get(name);target.pos.copy(from.pos.clone().lerp(target.pos,t));target.rot.copy(from.rot.clone().slerp(target.rot,t));}}
 for(const p of parts){
  if(p.comp!==pelvis.comp)continue;const t=targets.get(p.n),b=p.body,here=cv(b.translation()),v=cv(b.linvel()),recovering=!!a.recovery;
  const targetVel=t.pos.clone().sub(p.lastTarget||t.pos).multiplyScalar(1/DT);p.lastTarget=t.pos.clone();if(targetVel.length()>1.3)targetVel.setLength(1.3);
  const accel=t.pos.clone().sub(here).multiplyScalar(recovering?16:36).addScaledVector(v.sub(targetVel),-(recovering?10:12));
  // Gravity assistance is ground-gated; a failed contact releases the actor.
  accel.y+=recovering?9.81*clamp(a.recovery.elapsed/2.5,0,1):feetGround?9.81:0;if(accel.length()>(recovering?15:26))accel.setLength(recovering?15:26);
  b.applyImpulse(accel.multiplyScalar(p.m*DT*strength),true);angularServo(p,t.rot,strength);
 }
}
function rayXY(e){const r=renderer.domElement.getBoundingClientRect();return V((e.clientX-r.left)/r.width*W-W/2,H-(e.clientY-r.top)/r.height*H,0);}
function pick(e){
 const r=renderer.domElement.getBoundingClientRect(),ray=new THREE.Raycaster();ray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:1-(e.clientY-r.top)/r.height*2},camera);
 const hit=ray.intersectObject(skin,false)[0];if(hit){const face=hit.face,rank=[face.a,face.b,face.c].map(i=>bindings[i].a),i=rank.find(n=>rank.filter(x=>x===n).length>1)??rank[0];return {p:parts[i],point:hit.point};}
 const pos=rayXY(e);let best=null,dist=.15;for(const p of parts){const axis=V(0,1,0).applyQuaternion(p.q).multiplyScalar(p.len*.5),a=p.pos.clone().sub(axis),b=p.pos.clone().add(axis),dx=b.x-a.x,dy=b.y-a.y,t=clamp(((pos.x-a.x)*dx+(pos.y-a.y)*dy)/Math.max(1e-8,dx*dx+dy*dy),0,1),d=Math.max(0,Math.hypot(a.x+t*dx-pos.x,a.y+t*dy-pos.y)-p.rx);if(d<dist){dist=d;best=p;}}return best?{p:best,point:V(pos.x,pos.y,best.pos.z)}:null;
}
function installControls(){
 const bar=document.createElement('section');bar.className='buddy-tools';bar.hidden=true;bar.setAttribute('aria-label','Sandbox tools');
 const add=(label,fn,pressed)=>{const b=document.createElement('button');b.type='button';b.textContent=label;if(pressed!==undefined)b.setAttribute('aria-pressed',String(pressed));b.onclick=()=>{fn(b);};bar.append(b);return b;};
 const modeButtons=[];for(const [id,label] of [['hand','Hand'],['push','Push'],['pull','Pull']]){const b=add(label,()=>{interaction=id;grabs.clear();pointerFields.clear();modeButtons.forEach(([k,o])=>o.setAttribute('aria-pressed',String(k===id)));},id===interaction);modeButtons.push([id,b]);}
 add('Active',b=>{autonomous=!autonomous;b.setAttribute('aria-pressed',String(autonomous));walkGoal=null;},true);
 add('Gravity: normal',b=>{gravityScale=gravityScale===1?.25:gravityScale===.25?0:1;world.gravity={x:0,y:-9.81*gravityScale,z:0};b.textContent='Gravity: '+(gravityScale===1?'normal':gravityScale===0?'off':'low');});
 add('Breakable',b=>{fragile=!fragile;damageWindow=0;b.setAttribute('aria-pressed',String(fragile));},false);
 const pauseButton=add('Pause',b=>{paused=!paused;grabs.clear();pointerFields.clear();acc=0;last=0;b.textContent=paused?'Resume':'Pause';b.setAttribute('aria-pressed',String(paused));},false);
 pauseButton.id='buddy-pause';const menu=document.createElement('button');menu.type='button';menu.id='buddy-menu';menu.textContent='Tools';menu.setAttribute('aria-expanded','false');menu.onclick=()=>{bar.hidden=!bar.hidden;menu.setAttribute('aria-expanded',String(!bar.hidden));resize();};document.querySelector('header nav').prepend(menu);document.body.append(bar);
}
function pointer(){
 const c=renderer.domElement;
 c.addEventListener('pointerdown',e=>{e.preventDefault();try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume();}catch(_){}if(paused)return;if(interaction!=='hand'){c.setPointerCapture(e.pointerId);pointerFields.set(e.pointerId,{position:rayXY(e),mode:interaction});knockUntil=simAge+.5;return;}const hit=pick(e);if(!hit){if(autonomous&&gravityScale===1)walkGoal=clamp(rayXY(e).x,-W/2+.4,W/2-.4);return;}walkGoal=null;c.setPointerCapture(e.pointerId);const {p,point}=hit,t=rayXY(e);t.z=point.z;grabs.set(e.pointerId,{part:p,local:point.clone().sub(p.pos).applyQuaternion(p.q.clone().invert()),target:t,last:t.clone(),velocity:V(),time:performance.now(),active:false,moved:0});});
 c.addEventListener('pointermove',e=>{const field=pointerFields.get(e.pointerId);if(field){field.position.copy(rayXY(e));return;}const g=grabs.get(e.pointerId);if(!g)return;e.preventDefault();const p=rayXY(e);p.z=g.target.z;const now=performance.now(),dt=Math.max(.012,(now-(g.moveTime||g.time))/1000);g.moveTime=now;g.moved=Math.max(g.moved,p.distanceTo(g.start||g.last));g.velocity.lerp(p.clone().sub(g.target).multiplyScalar(1/dt),.6);g.target.copy(p);if(g.moved>.035)g.active=true;});
 const end=(e,cancel=false)=>{pointerFields.delete(e.pointerId);const g=grabs.get(e.pointerId);if(!g)return;grabs.delete(e.pointerId);if(cancel)return;const p=g.part,pt=g.local.clone().applyQuaternion(p.q).add(p.pos);if(!g.active&&performance.now()-g.time<220){const dir=V(p.pos.x-pt.x,(p.pos.y-pt.y)*.65,0);if(dir.lengthSq()<.0025)dir.set(pt.x<=parts[0].pos.x?1:-1,.18,0);const impulse=dir.normalize().multiplyScalar(Math.min(20,4+p.m*.85));knockUntil=simAge+.65;hitCount++;p.body.applyImpulseAtPoint(impulse,pt,true);for(const n of p.nodes)n.x.addScaledVector(impulse,-.002);damageWindow=Math.max(damageWindow,.45);p.stress+=activeDamage()?1:0;sound(13);}else if(performance.now()-(g.moveTime||g.time)<100){const v=g.velocity.clone();if(v.length()>9)v.setLength(9);if(v.length()>5){damageWindow=2.5;knockUntil=simAge+1.1;}const impulse=v.multiplyScalar(Math.min(4,1+p.m*.2));if(impulse.length()>25)impulse.setLength(25);p.body.applyImpulseAtPoint(impulse,pt,true);}};
 c.addEventListener('pointerup',e=>end(e));c.addEventListener('pointercancel',e=>end(e,true));c.addEventListener('lostpointercapture',e=>end(e,true));
 document.querySelector('#reset').onclick=()=>{reset();paused=false;const b=document.querySelector('#buddy-pause');if(b){b.textContent='Pause';b.setAttribute('aria-pressed','false');}status.hidden=true;if(loopStopped){loopStopped=false;requestAnimationFrame(loop);}};document.querySelector('#full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch(e){status.textContent='Fullscreen unavailable in this browser.';status.hidden=false;setTimeout(()=>status.hidden=true,1800);}};
 window.addEventListener('keydown',e=>{if(e.key.toLowerCase()==='r'&&!e.repeat)document.querySelector('#reset').click();});const release=()=>{grabs.clear();pointerFields.clear();acc=0;last=0;};window.addEventListener('blur',release);document.addEventListener('visibilitychange',release);new ResizeObserver(resize).observe(stage);installControls();
}
function tick(){
 simAge+=DT;damageWindow=Math.max(0,damageWindow-DT);
 for(const field of pointerFields.values()){for(const p of parts){const d=cv(p.body.translation()).sub(field.position);d.z=0;const distance=d.length();if(distance>1.25)continue;if(distance<.015)d.set(0,1,0);const a=(1-distance/1.25)*28*(field.mode==='pull'?-1:1);p.body.applyImpulse(d.normalize().multiplyScalar(p.m*DT*a),true);}knockUntil=simAge+.35;}
 for(const g of grabs.values()){if(performance.now()-g.time>135)g.active=true;if(!g.active)continue;
 const p=g.part,q=Q().copy(p.body.rotation()),offset=g.local.clone().applyQuaternion(q),pt=offset.clone().add(cv(p.body.translation())),pointVel=cv(p.body.linvel()).add(cv(p.body.angvel()).cross(offset));const stiffness=clamp(p.m*85,160,1200),damping=2*Math.sqrt(stiffness*p.m)*.85;const force=g.target.clone().sub(pt).multiplyScalar(stiffness).addScaledVector(pointVel,-damping);const limit=clamp(p.m*100,180,1200)/Math.sqrt(Math.max(1,grabs.size));if(force.length()>limit)force.setLength(limit);p.body.applyImpulseAtPoint(force.multiplyScalar(DT),pt,true);
 if((performance.now()-(g.moveTime||g.time)<130&&g.velocity.length()>5)||g.target.distanceTo(pt)>.4)damageWindow=2.5;
 if(activeDamage())p.stress+=Math.max(0,g.target.distanceTo(pt)-.3)*DT*5;
 }
 updateActor();
 // Soft depth restraint, not a 2D body lock.
 for(const p of parts){const z=p.body.translation().z;p.body.applyImpulse({x:0,y:0,z:-z*p.m*DT*3.5},true);}
 world.step(events);
 events.drainContactForceEvents(e=>{const f=e.totalForceMagnitude(),p=parts.find(p=>p.collider.handle===e.collider1()||p.collider.handle===e.collider2());if(!p||!Number.isFinite(f))return;const impulse=f*DT;if(impulse>5){if(impulse>8&&simAge-impactAt>.085){sound(impulse,p.bone.visible);impactAt=simAge;}if(impulse>24&&damageWindow>0)knockUntil=Math.max(knockUntil,simAge+.75);if(activeDamage()&&impulse>18){p.stress+=Math.min(10,(impulse-18)*.16);if(p.stress>55&&p.leak===0){p.leak=16;splatter(p,12,cv(p.body.linvel()));}}}});
 updateJoints();for(const j of joints){if(j.broken)continue;const a=parts[j.a],b=parts[j.b],x=j.la.clone().applyQuaternion(Q().copy(a.body.rotation())).add(cv(a.body.translation())),y=j.lb.clone().applyQuaternion(Q().copy(b.body.rotation())).add(cv(b.body.translation()));actor.peakJointError=Math.max(actor.peakJointError,x.distanceTo(y));}for(const p of parts)stepSoft(p);if(drops.length)stepFluid();
}
function loop(t){if(!last)last=t;acc+=paused?0:Math.min(.05,(t-last)/1000);last=t;let count=0;try{while(acc>=DT&&count<6){tick();acc-=DT;count++;}if(count===6)acc=Math.min(acc,DT);updateSkin();renderFluid();renderer.render(scene,camera);frameCount++;}catch(e){console.error(e);paused=true;loopStopped=true;grabs.clear();pointerFields.clear();status.textContent='Simulation stopped. Reset chamber to recover.';status.hidden=false;return;}requestAnimationFrame(loop);}
async function boot(){
 try{[THREE,R]=await Promise.all([import('https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js'),import('https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm')]);R=R.default||R;await Promise.all([R.init(),loadMannequin()]);lightAndRoom();reset();pointer();resize();status.hidden=true;requestAnimationFrame(loop);window.ragdollBox={get metrics(){return{parts:parts.length,vertices:rest.length,meshSource:mannequinAsset.source,triangles:originalIndex.length/3,joints:joints.length,breaks,droplets:drops.length,reserve,frames:frameCount,simAge,damageWindow,chamber:[W,H,D],pixelRatio:renderer.getPixelRatio(),tetrahedra:parts.reduce((n,p)=>n+p.tets.length,0),interaction,autonomous,fragile,gravityScale,paused,activeGrips:grabs.size,activeFields:pointerFields.size,footSlip:actor?.footSlip,footSlipSamples:actor?.footSlipSamples,peakJointError:actor?.peakJointError,contactCount:actor?.contactCount,pelvis:parts[0]?.body.translation(),gaitWeight:actor?.weight,walkSpeed:actor?.speed,recoveries:actor?.recoveries,actorMode:actor?.mode,actorBlend:actor?.blend,settled:actor?.settled,passiveRebound:actor?.passiveRebound,hitCount,mass:parts.reduce((n,p)=>n+p.m,0),meanVolumeRatio:parts.reduce((n,p)=>n+p.volumeRatio,0)/parts.length}},reset};}
 catch(e){console.error(e);status.textContent='Simulation failed to initialize. Check WebGL and your connection, then reload.';status.hidden=false;}
}
boot();
