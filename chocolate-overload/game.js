'use strict';
(async function(){
const $=id=>document.getElementById(id), B=window.BABYLON, canvas=$('stage');
const fail=e=>{$('intro').textContent='Factory offline: '+e.message;$('message').textContent='3D initialization failed';console.error(e)};
try{
if(!B||!window.HavokPhysics)throw Error('Babylon or Havok failed to load');
const engine=new B.Engine(canvas,true,{preserveDrawingBuffer:true,stencil:true,adaptToDeviceRatio:true});
engine.setHardwareScalingLevel(Math.max(1,devicePixelRatio/1.1,Math.max(canvas.clientWidth,canvas.clientHeight)/1050));
const scene=new B.Scene(engine);scene.clearColor=new B.Color4(.27,.16,.21,1);
const V=(x,y,z)=>new B.Vector3(x,y,z), C=h=>B.Color3.FromHexString(h);
const hk=await HavokPhysics({locateFile:f=>'https://cdn.babylonjs.com/havok/'+f});
scene.enablePhysics(V(0,-9.81,0),new B.HavokPlugin(true,hk));
const cam=new B.ArcRotateCamera('camera',-Math.PI/2+.23,1.02,25,V(0,1.8,0),scene);
cam.fov=.66;cam.minZ=.1;cam.maxZ=90;
const hemi=new B.HemisphericLight('fill',V(0,1,0),scene);hemi.intensity=.95;hemi.groundColor=C('#69464b');
const key=new B.DirectionalLight('key',V(-.55,-1,.6),scene);key.position=V(7,12,-9);key.intensity=2.3;
const shadows=new B.ShadowGenerator(512,key);shadows.usePercentageCloserFiltering=true;shadows.filteringQuality=B.ShadowGenerator.QUALITY_LOW;
scene.imageProcessingConfiguration.toneMappingEnabled=true;scene.imageProcessingConfiguration.exposure=.85;scene.imageProcessingConfiguration.contrast=1.22;
function mat(name,col,metal=0,rough=.48){let m=new B.PBRMaterial(name,scene);m.albedoColor=C(col).toLinearSpace();m.metallic=metal;m.roughness=rough;return m}
const M={floor:mat('ceramic','#e0b9a1',0,.44),tile:mat('rose ceramic','#b96e77'),metal:mat('cream enamel','#e2b68a',.35,.34),brass:mat('brass','#b88a42',.78,.27),pink:mat('raspberry','#b84d70',.19,.3),mint:mat('mint','#63aaa0',.1,.4),dark:mat('iron','#44343c',.45,.5),choc:mat('tempered chocolate','#65301e',0,.23),milk:mat('milk chocolate','#905333',0,.28),cream:mat('vanilla','#fff0cf',0,.34),skin:mat('skin','#efb08d',0,.64),hair:mat('platinum','#fff1cb',0,.43),eye:mat('eye white','#fffbf0'),iris:mat('iris','#3a7890'),black:mat('pupil','#241820'),lip:mat('rose lips','#a84059'),dress:mat('uniform','#cf557a',0,.72),apron:mat('apron','#fff1d7',0,.72),shoe:mat('boot','#78405a',0,.45),hazard:mat('warning','#e9a648',.2,.45)};
function mesh(type,name,opts,m,p,parent){let o=B.MeshBuilder[type](name,opts,scene);o.material=m;if(parent)o.parent=parent;if(p)o.position.copyFrom(p);o.receiveShadows=true;return o}
function box(n,x,y,z,w,h,d,m,parent){return mesh('CreateBox',n,{width:w,height:h,depth:d},m,V(x,y,z),parent)}
function ell(n,x,y,z,w,h,d,m,parent){let o=mesh('CreateSphere',n,{diameter:1,segments:n.startsWith('frost')?8:16},m,V(x,y,z),parent);o.scaling.set(w,h,d);return o}
function cyl(n,x,y,z,r,h,m,parent,top=r){return mesh('CreateCylinder',n,{diameterTop:top*2,diameterBottom:r*2,height:h,tessellation:32},m,V(x,y,z),parent)}
function tor(n,x,y,z,d,t,m,parent){return mesh('CreateTorus',n,{diameter:d,thickness:t,tessellation:32},m,V(x,y,z),parent)}
function shadow(o){shadows.addShadowCaster(o,true);return o}
function physical(o,mass,friction=.65,restitution=.12){return new B.PhysicsAggregate(o,B.PhysicsShapeType.BOX,{mass,friction,restitution},scene)}
const floor=box('factory floor',0,-.2,0,18,.4,14,M.floor);physical(floor,0);
for(let x=-8;x<=8;x+=2)for(let z=-6;z<=6;z+=2){let t=box('tile',x,.012,z,1.96,.026,1.96,((x+z)%4===0)?M.tile:M.floor);t.receiveShadows=true}
box('back wall',0,3.2,6.8,18,6.4,.4,M.mint);
for(let x=-8;x<=4;x+=4){box('wall rib',x,3.1,6.53,.22,6.2,.28,M.brass);box('window',x+1.4,4.35,6.52,2.5,2.1,.15,M.dark);box('window glass',x+1.4,4.35,6.4,2.22,1.8,.06,M.cream)}
const rollers=[],gauges=[],nozzles=[],vats=[],lamps=[],warnings=[],streams=[];const lampMat=mat('machine amber','#ff9b28');lampMat.emissiveColor=C('#ff7610').scale(.4);const stationMat=mat('station identification','#e5af66');
for(let i=0;i<3;i++){let x=-5.6+i*5.6;
shadow(box('machine pedestal',x,.7,4.5,4.5,1.4,2.9,M.pink));
shadow(box('belt',x,1.52,3.4,4.3,.35,3.7,M.dark));
for(let z=1.8;z<5.1;z+=.42){let r=cyl('roller',x,1.73,z,.13,4.15,M.brass);r.rotation.z=Math.PI/2;rollers.push(r)}
for(let s of [-1,1]){shadow(box('rail',x+s*2.1,1.9,3.4,.12,.3,3.8,M.metal));cyl('stanchion',x+s*1.8,3.1,5.25,.17,3.7,M.brass)}
shadow(cyl('hopper',x,4.1,4.9,1.2,1.6,M.metal,null,.6));
tor('hopper band',x,4.4,4.9,1.9,.12,M.brass);
const nozzle=cyl('nozzle',x,3.5,2.5,.3,1.2,M.brass);nozzles.push(nozzle);
let tube=cyl('feed pipe',x,4.1,3.65,.25,2.5,M.brass);tube.rotation.x=Math.PI/2;
let dial=cyl('gauge',x,2.8,4.05,.39,.12,M.cream);dial.rotation.x=Math.PI/2;
let needle=box('needle',x,2.8,3.96,.04,.31,.04,M.dark);gauges.push(needle);const l=ell('alarm lamp'+i,x,3.9,3.35,.24,.36,.24,lampMat);lamps.push(l);const warning=tor('pressure warning'+i,x,.08,1.35,2.1,.08,stationMat);warning.setEnabled(false);warnings.push(warning);for(let s of [-1,1]){const bolt=cyl('belt bolt',x+s*1.95,1.97,1.75,.095,.08,M.brass);box('machine panel',x+s*1.65,.9,3.02,.44,.58,.06,M.metal)}
}
for(let side of [-1,1]){let x=side*7.15;shadow(cyl('vat',x,.85,-.2,1.1,1.7,M.metal));cyl('melt',x,1.73,-.2,1.01,.04,M.choc);tor('rim',x,1.74,-.2,2.14,.12,M.brass);vats.push(cyl('mixer',x,2.3,-.2,.12,1.2,M.brass));}
const stationX=[-5,0,5];const tables=stationX.map(x=>{shadow(box('worktop',x,.83,-4.4,2.9,.25,1.9,M.mint));for(let dx of [-1.1,1.1])for(let dz of [-.6,.6])box('leg',x+dx,.38,-4.4+dz,.16,.76,.16,M.brass);const plate=box('plate',x,1,-4.4,2.1,.1,1.5,M.cream);physical(plate,0);return plate});
// MilkAndBanana CC0 bowl: lathe reconstructed from the actual GLB's 22 radial profile samples.
const bowlProfile=[[0,-.6122],[.2057,-.599],[.4048,-.5548],[.5908,-.4732],[.7545,-.3501],[.8879,-.1884],[.9863,-.004],[1.0468,.1959],[1.0655,.3885],[1.1101,.5137],[1.1477,.5777],[1.0886,.6122],[1.0482,.5431],[.9988,.4038],[.9796,.209],[.9228,.0216],[.8305,-.1511],[.7063,-.3015],[.5549,-.4149],[.3822,-.4902],[.1949,-.5314],[0,-.5437]];
const bowl=B.MeshBuilder.CreateLathe('CC0 mixing bowl',{shape:bowlProfile.map(([x,y])=>V(x,y,0)),tessellation:32,sideOrientation:B.Mesh.DOUBLESIDE},scene);bowl.material=M.metal;bowl.scaling.setAll(.55);bowl.position=V(0,1.43,-4.4);shadow(bowl);
const mixerFill=cyl('bowl filling',0,1.59,-4.4,.48,.04,M.cream);
const sign=box('warning strip',0,.03,-2.8,14,.035,.12,M.hazard);
const stations=stationX.map((x,i)=>{let t=new B.DynamicTexture('station label'+i,{width:512,height:128},scene,false);t.drawText(['CATCH / SORT','WHIP / MIX','STACK / PACK'][i],null,85,'bold 54px Arial','#fff4dc','#442632',true);let material=new B.StandardMaterial('label'+i,scene);material.diffuseTexture=t;material.emissiveColor=new B.Color3(.35,.35,.35);let panel=box('station placard',x,.95,-3.39,2.3,.28,.05,material);return panel});

const root=new B.TransformNode('worker',scene);root.position=V(0,0,.4);root.scaling.setAll(1.22);
const body=new B.TransformNode('torso pivot',scene);body.parent=root;body.position.y=1.16;
shadow(ell('dress torso',0,.32,0,.79,1.0,.48,M.dress,body));shadow(ell('skirt',0,-.13,0,1.0,.65,.73,M.dress,body));
ell('apron bib',0,.15,-.245,.56,.74,.1,M.apron,body);ell('apron skirt',0,-.15,-.35,.79,.44,.1,M.apron,body);
tor('collar',0,.82,0,.41,.055,M.apron,body);
const head=new B.TransformNode('head pivot',scene);head.parent=body;head.position.y=.99;
ell('neck',0,-.1,0,.25,.35,.24,M.skin,head);
shadow(ell('face',0,.28,0,.73,.83,.63,M.skin,head));
shadow(ell('hair cap',0,.48,.09,.82,.82,.74,M.hair,head));
// One continuous face surface; no overlapping face-front sphere.
const bangs=[];for(let i=0;i<6;i++){let b=ell('bang'+i,-.29+i*.105,.58,-.28,.19,.3,.16,M.hair,head);b.rotation.z=-.4+i*.1;bangs.push(b)}
const pony=ell('ponytail',.23,.34,.36,.35,.83,.35,M.hair,head);pony.rotation.z=-.3;
const eyes=[],brows=[],pupils=[];
for(let s of [-1,1]){let x=s*.16;eyes.push(ell('white'+s,x,.32,-.365,.22,.19,.075,M.eye,head));ell('iris'+s,x,.32,-.405,.105,.12,.035,M.iris,head);pupils.push(ell('pupil'+s,x,.32,-.426,.051,.066,.02,M.black,head));let b=ell('brow'+s,x,.46,-.36,.21,.045,.035,M.hair,head);brows.push(b)}
ell('nose',0,.22,-.39,.10,.13,.13,M.skin,head);
const mouth=ell('mouth',0,.12,-.322,.23,.075,.06,M.lip,head);
const mouthMorph=new B.MorphTargetManager(scene);mouth.morphTargetManager=mouthMorph;const mouthBase=mouth.getVerticesData(B.VertexBuffer.PositionKind);const gasp=new B.MorphTarget('gasp',0,scene);gasp.setPositions(mouthBase.map((v,i)=>i%3===0?v*.58:i%3===1?v*2.3:v));mouthMorph.addTarget(gasp);
const bow=ell('hair ribbon',.24,.62,.35,.37,.15,.22,M.pink,head);
const collarBadge=ell('uniform badge',.2,.51,-.258,.15,.15,.07,M.brass,body);
const trim=tor('skirt trim',0,-.25,0,.87,.055,M.apron,body);trim.scaling.z=.76;
const outfitDetails=[[],[],[],[]];for(let i=0;i<9;i++){const q=ell('sprinkle'+i,Math.sin(i*2.4)*.29,-.11+Math.cos(i*2.4)*.14,-.387,.07,.025,.035,[M.mint,M.brass,M.pink][i%3],body);q.rotation.z=i;outfitDetails[3].push(q)}
outfitDetails[1].push(ell('chocolatier medallion',0,.48,-.27,.22,.18,.065,M.brass,body));
outfitDetails[2].push(ell('vanilla bow',0,.68,-.25,.37,.14,.12,M.mint,body));

const arms=[],legs=[];
for(let s of [-1,1]){let a=new B.TransformNode('shoulder'+s,scene);a.parent=body;a.position=V(s*.39,.57,0);ell('puff'+s,0,-.05,0,.32,.31,.33,M.dress,a);ell('upper arm'+s,0,-.28,0,.19,.46,.2,M.skin,a);let fore=new B.TransformNode('elbow'+s,scene);fore.parent=a;fore.position.y=-.47;ell('forearm'+s,0,-.17,0,.16,.37,.17,M.skin,fore);ell('mitt'+s,0,-.36,0,.23,.22,.22,M.apron,fore);arms.push({a,fore,s});let l=new B.TransformNode('hip'+s,scene);l.parent=root;l.position=V(s*.24,.94,0);ell('leg'+s,0,-.27,0,.25,.6,.26,M.skin,l);ell('boot'+s,0,-.69,-.07,.3,.42,.44,M.shoe,l);legs.push(l)}
// Child mesh shadows added explicitly below
for(const m of root.getChildMeshes())shadows.addShadowCaster(m);
const carry=new B.TransformNode('carried tray',scene);carry.parent=root;carry.position=V(0,1.4,-.65);
let held=box('held chocolate',0,0,0,.85,.18,.52,M.choc,carry);held.setEnabled(false);
let rig=null,rigError='';const oldCharacter=root.getChildMeshes().filter(m=>m!==held);
const state={ready:true,running:false,paused:false,mode:'challenge',score:0,combo:1,phase:0,progress:0,stock:0,time:150,caught:0,hit:0,delivered:0,spawned:0,actionCount:0};
const names=['BIG BAR BONANZA','UNDER PRESSURE','STACK SATISFACTION','TOTAL MELTDOWN'],targets=[5,4,5,6];
const keys=new Set(),parts=[],drops=[],puddles=[],stack=[],landing=[];let nextBurst=0,workCooldown=0,catchPose=0;let timer=0,spawnClock=0,burstClock=0,react=0,expression='idle',workQueued=false,velocity=V(0,0,0),lastPad=false,lastTime=0,blink=0,mode='challenge',best=0;
try{best=Number(localStorage.getItem('chocolate-overload-best')||0)||0}catch{}
$('record').textContent='BEST '+best;
const palette=['#cf557a','#53342d','#75b9b4','#a274cc'];
function wardrobe(){for(let i=1;i<4;i++)$('outfit').options[i].disabled=best<[0,500,1200,2200][i];if($('outfit').selectedOptions[0].disabled)$('outfit').value='0';const chosen=Number($('outfit').value);M.dress.albedoColor=C(palette[chosen]).toLinearSpace();outfitDetails.forEach((items,i)=>items.forEach(m=>m.setEnabled(!rig?.ready&&i===chosen)));rig?.setUniform(chosen);try{localStorage.setItem('chocolate-overload-outfit',String(chosen))}catch{}}
try{$('outfit').value=localStorage.getItem('chocolate-overload-outfit')||'0'}catch{};if(!$('outfit').selectedOptions.length)$('outfit').value='0';wardrobe();$('outfit').onchange=wardrobe;
let audio;function sound(f,d=.12,type='sine'){try{if(!audio)return;let o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.setValueAtTime(f,audio.currentTime);o.frequency.exponentialRampToValueAtTime(f*.58,audio.currentTime+d);g.gain.setValueAtTime(.09,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+d);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+d)}catch{}}
function say(s){$('message').textContent=s}
function reaction(kind){expression=kind;react=.68}
function points(n){state.score+=n*state.combo;state.combo=Math.min(8,state.combo+1);if(state.score>best){best=state.score;try{localStorage.setItem('chocolate-overload-best',String(best))}catch{};wardrobe()}}
function destroy(p){p.marker?.dispose();p.agg?.dispose();p.mesh.dispose(false,false)}
function chocolate(x,z,y=5.8,size=1){let b=box('chocolate body',x,y,z,1.12*size,.25*size,.65*size,M.choc);shadow(b);for(let ix=0;ix<4;ix++)for(let iz=0;iz<2;iz++){let chunk=box('chocolate square',(-.42+ix*.28)*size,.145*size,(-.16+iz*.32)*size,.249*size,.10*size,.275*size,M.milk,b);chunk.isPickable=false}let agg=physical(b,.8*size,.78,.12);agg.body.setAngularVelocity(V(.3+Math.random(),.3,Math.random()-.5));agg.body.setLinearVelocity(V((Math.random()-.5)*.35,0,(Math.random()-.5)*.28));const marker=tor('landing target',x,.055,z,1.35*size,.055,M.brass);parts.push({mesh:b,agg,age:0,size,marker});state.spawned++}
const dropletSource=ell('frost source',0,-100,0,.13,.16,.13,M.cream);dropletSource.isVisible=false;dropletSource.isPickable=false;const dropPool=[];
function getDrop(x,y,z){let p=dropPool.pop()||dropletSource.createInstance('frost droplet');p.setEnabled(true);p.isVisible=true;p.isPickable=false;p.position.set(x,y,z);p.scaling.set(.12,.18,.12);return p}
function releaseDrop(p){p.setEnabled(false);if(dropPool.length<100)dropPool.push(p);else p.dispose()}
function spray(x,z){let path=Array.from({length:9},(_,i)=>V(x+.065*Math.sin(i*.7),3.2-i*.17,z+.06*i));let stream=B.MeshBuilder.CreateTube('vanilla jet',{path,radiusFunction:i=>.11+.013*i,tessellation:8,updatable:true},scene);stream.material=M.cream;streams.push({mesh:stream,age:0,x,z});for(let j=0;j<22;j++){let p=getDrop(x+(Math.random()-.5)*.18,3.2,z);drops.push({mesh:p,v:V((Math.random()-.5)*3,-1.3-Math.random()*3,(Math.random()-.5)*3),age:0})}}
function puddle(x,z){const old=puddles.find(p=>Math.hypot(p.mesh.position.x-x,p.mesh.position.z-z)<.42);if(old){old.scale=Math.min(1.15,old.scale+.13);old.age=0;return}let p=ell('puddle'+Math.random(),x,.045,z,.33,.05,.33,M.cream);puddles.push({mesh:p,age:0,scale:.33});if(puddles.length>48)puddles.shift().mesh.dispose()}
function advance(){state.phase++;state.progress=0;held.setEnabled(state.stock>0);stack.splice(0).forEach(p=>destroy(p));if(state.phase>=4){if(state.mode==='challenge'){finish('SHIFT COMPLETE — MASTER CHOCOLATIER');return}state.phase=0}say(names[state.phase]+' — '+['Catch the big ones!','Work the center dispenser.','Build at the right-hand counter.','Keep every machine under control.'][state.phase]);sound(700,.32)}
function count(){state.progress++;if(state.progress>=targets[state.phase])advance()}
function finish(msg){scene.physicsEnabled=false;state.running=false;state.paused=false;$('pause').disabled=true;$('menu').hidden=false;$('intro').textContent=msg+' · SCORE '+state.score;$('record').textContent='BEST '+best;$('start').textContent='NEW SHIFT'}
function start(){scene.physicsEnabled=true;for(const p of streams)p.mesh.dispose();streams.length=0;warnings.forEach(w=>w.setEnabled(false));workCooldown=0;catchPose=0;nextBurst=0;for(const p of parts)destroy(p);parts.length=0;for(const p of drops)releaseDrop(p.mesh);for(const p of puddles)p.mesh.dispose();drops.length=0;puddles.length=0;stack.splice(0).forEach(p=>destroy(p));Object.assign(state,{running:true,paused:false,mode,score:0,combo:1,phase:0,progress:0,stock:0,time:150,caught:0,hit:0,delivered:0,spawned:0,actionCount:0});root.position.set(0,0,.4);root.rotation.y=0;velocity.set(0,0,0);held.setEnabled(false);timer=0;spawnClock=.3;burstClock=3.8;react=0;keys.clear();try{audio??=new AudioContext();audio.resume()}catch{};$('menu').hidden=true;$('pause').disabled=false;$('pause').textContent='PAUSE';say('Big Bar Bonanza — catch 5 bars!');chocolate(0,.4,4.5,1)}
function work(){if(!state.running||state.paused)return;state.actionCount++;if(workCooldown>0)return;workCooldown=.38;const x=root.position.x,z=root.position.z,i=Math.abs(x+5)<Math.abs(x)?0:Math.abs(x-5)<Math.abs(x)?2:1;if(z>-2.7||Math.abs(x-stationX[i])>1.65){say('Move to a work counter, then WORK.');return}
if(state.phase===1&&i===1&&state.stock>0){state.stock--;held.setEnabled(state.stock>0);points(75);say('Whipped into shape!');count();mixerFill.scaling.y=1+state.progress*.3;reaction('happy')}
else if(state.phase===2&&i===2&&state.stock>0){state.stock--;held.setEnabled(state.stock>0);let h=box('dessert layer',5,1.15+stack.length*.18,-4.4,1.5-stack.length*.08,.17,1.05,stack.length%2?M.cream:M.choc);const agg=physical(h,.7,.85,.02);stack.push({mesh:h,agg});shadow(h);points(110);say('Nice stack!');count();reaction('happy')}
else if(state.phase===3&&state.stock>0){state.stock--;held.setEnabled(state.stock>0);points(135);state.delivered++;say('Order filled. No more pressure!');count();reaction('happy')}
else{say(state.phase===2?'Catch chocolate, then use the right counter.':state.phase===3?'Catch chocolate and deliver at a counter.':'Keep catching bars!');return}sound(520,.14)}
$('challenge').onclick=()=>{mode='challenge';$('challenge').setAttribute('aria-pressed','true');$('endless').setAttribute('aria-pressed','false')};$('endless').onclick=()=>{mode='endless';$('challenge').setAttribute('aria-pressed','false');$('endless').setAttribute('aria-pressed','true')};
$('start').onclick=start;$('pause').onclick=()=>{if(!state.running)return;state.paused=!state.paused;scene.physicsEnabled=!state.paused;$('pause').textContent=state.paused?'RESUME':'PAUSE';say(state.paused?'SHIFT PAUSED':'Back to work!')};
document.addEventListener('keydown',e=>{let k=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowleft','arrowdown','arrowright',' '].includes(k)){if(e.target.tagName==='SELECT')return;e.preventDefault();keys.add(k);if(k===' '&&!e.repeat)workQueued=true}if(k==='escape'&&state.running)$('pause').click()});document.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>keys.clear());
document.querySelectorAll('[data-key]').forEach(el=>{el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);keys.add(el.dataset.key)};const up=()=>keys.delete(el.dataset.key);el.onpointerup=up;el.onpointercancel=up;el.onlostpointercapture=up});$('action').onclick=()=>workQueued=true;
let pointer=null;canvas.onpointerdown=e=>{if(!state.running||state.paused)return;let hit=scene.pick(e.offsetX,e.offsetY,m=>m===floor);if(hit.hit)pointer=hit.pickedPoint;canvas.setPointerCapture(e.pointerId)};canvas.onpointermove=e=>{if(e.buttons&&pointer){let h=scene.pick(e.offsetX,e.offsetY,m=>m===floor);if(h.hit)pointer=h.pickedPoint}};canvas.onpointerup=()=>pointer=null;canvas.onpointercancel=()=>pointer=null;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function update(dt){timer+=dt;workCooldown=Math.max(0,workCooldown-dt);catchPose=Math.max(0,catchPose-dt);state.time=state.mode==='challenge'?Math.max(0,150-timer):timer;if(state.mode==='challenge'&&state.time<=0){finish('TIME IS UP');return}
let x=Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft')),z=Number(keys.has('w')||keys.has('arrowup'))-Number(keys.has('s')||keys.has('arrowdown'));let pad=navigator.getGamepads?.()[0];if(pad?.connected){if(Math.abs(pad.axes[0])>.18)x+=pad.axes[0];if(Math.abs(pad.axes[1])>.18)z-=pad.axes[1];let press=!!pad.buttons[0]?.pressed;if(press&&!lastPad)workQueued=true;lastPad=press}if(pointer){x=clamp((pointer.x-root.position.x)*2,-1,1);z=clamp((pointer.z-root.position.z)*2,-1,1)}
let magnitude=Math.hypot(x,z);if(magnitude>1){x/=magnitude;z/=magnitude}let slippery=puddles.some(p=>B.Vector3.DistanceSquared(root.position,p.mesh.position)<.55);let gain=slippery?2.4:10;velocity.x+=(x*5.7-velocity.x)*Math.min(1,gain*dt);velocity.z+=(z*5.7-velocity.z)*Math.min(1,gain*dt);root.position.x=clamp(root.position.x+velocity.x*dt,-6.3,6.3);root.position.z=clamp(root.position.z+velocity.z*dt,-4.0,2.1);
if(magnitude>.1){let target=Math.atan2(-x,-z);let delta=Math.atan2(Math.sin(target-root.rotation.y),Math.cos(target-root.rotation.y));root.rotation.y+=delta*Math.min(1,12*dt)}let walk=Math.min(1,velocity.length()/5);body.position.y=1.16+Math.abs(Math.sin(timer*11))*walk*.065;body.rotation.z=slippery?Math.sin(timer*12)*.15:-velocity.x*.018;legs.forEach((l,i)=>l.rotation.x=Math.sin(timer*11+i*Math.PI)*walk*.55);arms.forEach(({a,fore,s})=>{a.rotation.x=catchPose>0?-1.65:state.stock>0?-1.05:Math.sin(timer*11+(s===1?0:Math.PI))*walk*.35;a.rotation.z=s*(.16+(react>0&&expression==='shock'?.65:0));fore.rotation.x=state.stock>0?-1.05:-.24});head.rotation.z=Math.sin(timer*2.4)*.045;pony.rotation.x=velocity.z*.035;react=Math.max(0,react-dt);blink=Math.max(0,blink-dt);if(blink===0&&Math.random()<dt*.27)blink=.14;eyes.forEach(e=>e.scaling.y=blink>0?.025:react>0&&expression==='shock'?.23:.19);pupils.forEach(p=>p.setEnabled(blink===0));gasp.influence+=(Number(react>0&&expression==='shock')-gasp.influence)*Math.min(1,dt*14);mouth.scaling.y=react>0&&expression==='happy'?.10:.065;brows.forEach((b,i)=>{b.position.y=react>0?.50:.46;b.rotation.z=(i?1:-1)*(react>0&&expression==='shock'?.23:.06)});
if(workQueued){workQueued=false;work()}
spawnClock-=dt;if(spawnClock<=0){spawnClock=Math.max(.46,1.65-state.phase*.24-timer*.006);let xs=[-5.6,0,5.6];let xx=xs[state.phase===0&&state.caught<3?1:Math.floor(Math.random()*3)]+(Math.random()-.5)*1.4;chocolate(xx,.7+Math.random(),5.5,.75+Math.random()*.8)}
burstClock-=dt;warnings.forEach((w,i)=>w.setEnabled(burstClock<.65&&i===nextBurst));if(burstClock<=0){burstClock=Math.max(.85,3.2-state.phase*.55-timer*.007);let i=nextBurst;spray([-5.6,0,5.6][i],1.35);if(state.phase===3)spray([-5.6,0,5.6][(i+1)%3],-1);nextBurst=Math.floor(Math.random()*3);sound(150,.23,'triangle')}for(let i=streams.length-1;i>=0;i--){let s=streams[i];s.age+=dt;const path=Array.from({length:9},(_,k)=>V(s.x+.10*Math.sin(k*.8+s.age*12),3.2-k*.17-s.age*1.6,s.z+.08*k));B.MeshBuilder.CreateTube('vanilla jet',{path,radiusFunction:k=>Math.max(.025,(.10+k*.013)*(1-s.age/.5)),tessellation:8,instance:s.mesh},scene);if(s.age>=.35){s.mesh.dispose();streams.splice(i,1)}}
for(let i=parts.length-1;i>=0;i--){let p=parts[i];p.age+=dt;let q=p.mesh.position;const prev=p.lastY??q.y;p.lastY=q.y;if(p.marker){p.marker.position.x=q.x;p.marker.position.z=q.z;p.marker.setEnabled(q.y>1.1)}if(q.y<2.3&&(q.y>.6||prev>=.6)&&Math.hypot(q.x-root.position.x,q.z-root.position.z)<.77+p.size*.18){destroy(p);parts.splice(i,1);state.caught++;state.stock++;held.setEnabled(true);points(Math.round(50*p.size));reaction('happy');catchPose=.45;sound(480,.14);say('Got a big one! ×'+state.combo);if(state.phase===0)count()}else if(p.age>12||q.y<-5){destroy(p);parts.splice(i,1)}}
for(let i=drops.length-1;i>=0;i--){let p=drops[i];p.age+=dt;p.v.y-=8*dt;p.mesh.position.addInPlace(p.v.scale(dt));let q=p.mesh.position;if(q.y<1.9&&q.y>.3&&Math.hypot(q.x-root.position.x,q.z-root.position.z)<.51){if(react<=0||expression!=='shock'){state.hit++;state.combo=1;state.score=Math.max(0,state.score-20);reaction('shock');sound(100,.22,'triangle');say('That was a sticky situation!')}releaseDrop(p.mesh);drops.splice(i,1)}else if(q.y<.1||p.age>2){if(q.y<.1&&i%3===0)puddle(q.x,q.z);releaseDrop(p.mesh);drops.splice(i,1)}}
for(let i=puddles.length-1;i>=0;i--){let p=puddles[i];p.age+=dt;p.scale=Math.min(.92,p.scale+dt*.22);p.mesh.scaling.x=p.mesh.scaling.z=p.scale;if(p.age>12){p.mesh.dispose();puddles.splice(i,1)}}
rig?.pose(dt,velocity.length(),state.stock,react>0?expression:'',catchPose>0,workCooldown>.15,blink>0);rollers.forEach((r,i)=>r.rotation.y+=dt*(1+state.phase*.4));gauges.forEach((g,i)=>g.rotation.z=Math.sin(timer*(2+i))*1.1);vats.forEach(v=>v.rotation.y+=dt*2);nozzles.forEach((n,i)=>n.scaling.y=1+.09*Math.sin(timer*5+i));
}
function hud(){$('score').textContent=String(state.score).padStart(6,'0');$('combo').textContent='×'+state.combo;$('department').textContent=names[Math.min(3,state.phase)];$('order').textContent=state.progress+' / '+targets[Math.min(3,state.phase)]+' · '+state.stock+' STOCK';$('time').textContent=Math.ceil(state.time)}
const staticNames=new Set(['tile','wall rib','window','window glass','machine pedestal','belt','rail','stanchion','hopper band','feed pipe','gauge','belt bolt','machine panel','worktop','leg','warning strip']);const groups=new Map();for(const m of scene.meshes.slice()){if(!staticNames.has(m.name)||m.parent||!m.material||m.physicsBody)continue;if(!groups.has(m.material))groups.set(m.material,[]);groups.get(m.material).push(m)}for(const [material,meshes] of groups){if(meshes.length<2)continue;for(const m of meshes)shadows.removeShadowCaster(m);let merged=B.Mesh.MergeMeshes(meshes,true,true);if(merged){merged.name='factory batch '+material.name;merged.receiveShadows=true;merged.isPickable=false;merged.freezeWorldMatrix();if(material!==M.floor&&material!==M.tile)shadow(merged)}}
const beforeRig=new Set(scene.meshes);try{rig=await window.loadChocolateChef(B,scene,root,carry,shadow,palette);oldCharacter.forEach(m=>{m.setEnabled(false);shadows.removeShadowCaster(m)});wardrobe()}catch(e){rigError=String(e.message||e);for(const m of scene.meshes.slice())if(!beforeRig.has(m)){shadows.removeShadowCaster(m);m.setEnabled(false)}console.warn('Chef rig fallback:',rigError)}
window.chocolateAudit=Object.freeze({snapshot:()=>({...state,x:root.position.x,z:root.position.z,physics:'Havok',pieces:parts.length,puddles:puddles.length,expression,best,workCooldown,streams:streams.length,stackHeight:stack.length,asset:'CC0 bowl radial derivative',morph:gasp.influence,rig:rig?.snapshot()||null,rigError,drawMeshes:scene.meshes.length,targets:parts.filter(p=>p.mesh.position.y>1).map(p=>({x:p.mesh.position.x,z:p.mesh.position.z,y:p.mesh.position.y}))})});
engine.runRenderLoop(()=>{let dt=Math.min(.075,engine.getDeltaTime()/1000);if(state.running&&!state.paused){update(dt);hud()}scene.render()});
function resize(){engine.resize();const aspect=engine.getRenderWidth()/engine.getRenderHeight();cam.radius=aspect<.9?35:aspect<1.3?29:23.5;cam.target.y=aspect<.9?1.2:1.5}window.addEventListener('resize',resize);resize();$('start').disabled=false;say(rig?.ready?'Factory ready':'Factory ready — fallback character');
}catch(e){fail(e)}
})();