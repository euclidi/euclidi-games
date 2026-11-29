import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {makeSeams} from './seams.mjs';
const stage=document.querySelector('#stage'),status=document.querySelector('#status');
const asset='../../assets/resource-library/foundations-3d/humanoids/animated-mannequin/mannequin.glb';
async function boot(){
 const scene=new T.Scene();scene.background=new T.Color(0x242424);
 const camera=new T.OrthographicCamera(-2,2,1.6,-1.6,.01,30);
 const renderer=new T.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(2,devicePixelRatio));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;stage.prepend(renderer.domElement);
 const controls=new OrbitControls(camera,renderer.domElement);camera.position.set(3,1.8,6);controls.target.set(0,1,0);controls.enablePan=false;controls.enableDamping=true;controls.minZoom=.7;controls.maxZoom=2.8;controls.update();
 function resize(){const w=Math.max(1,stage.clientWidth),h=Math.max(1,stage.clientHeight),a=w/h,v=Math.max(2.35,1.5/a);camera.left=-v*a/2;camera.right=v*a/2;camera.top=v/2;camera.bottom=-v/2;camera.updateProjectionMatrix();renderer.setSize(w,h,false);}new ResizeObserver(resize).observe(stage);resize();
 scene.add(new T.HemisphereLight(0xf1f1f1,0x444444,1.9));const key=new T.DirectionalLight(0xffffff,2.8);key.position.set(-3,5,4);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-2,right:2,top:3,bottom:-2,near:.1,far:15});key.shadow.normalBias=.008;scene.add(key);const rim=new T.DirectionalLight(0xffffff,1.4);rim.position.set(3,2,-4);scene.add(rim);
 const floor=new T.Mesh(new T.PlaneGeometry(30,30),new T.MeshStandardMaterial({color:0x333333,roughness:.93}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
 const result=await new GLTFLoader().loadAsync(asset);const model=result.scene;scene.add(model);model.updateMatrixWorld(true);const bounds=new T.Box3().setFromObject(model),height=bounds.max.y-bounds.min.y;if(height<.01||!Number.isFinite(height))throw Error('Invalid native model bounds');model.scale.multiplyScalar(1.854/height);model.updateMatrixWorld(true);const box=new T.Box3().setFromObject(model);model.position.y-=box.min.y;model.updateMatrixWorld(true);
 const silicone=new T.MeshStandardMaterial({color:0x999999,roughness:.65,metalness:0,side:T.DoubleSide});const originals=new Map();model.traverse(o=>{if(o.isMesh){originals.set(o,o.material);o.castShadow=o.receiveShadow=true;}});
 const seams=makeSeams(model,scene,silicone,1.854);
 const mixer=new T.AnimationMixer(model),select=document.querySelector('#clip');let active=null,filled=true,paused=false;
 for(const c of result.animations){const op=document.createElement('option');op.value=c.name;op.textContent=c.name.replaceAll('_',' ');select.append(op);}
 function play(name){const clip=result.animations.find(c=>c.name===name);if(!clip)return;const next=mixer.clipAction(clip);if(next===active)return;next.reset().setEffectiveWeight(1).setEffectiveTimeScale(1).play();if(active)active.crossFadeTo(next,.55,true);active=next;select.value=name;}
 function appearance(){for(const [mesh,original] of originals)mesh.material=filled?silicone:original;seams.setVisible(filled);document.querySelector('#seams').textContent=filled?'Silicone':'Original';document.querySelector('#seams').setAttribute('aria-pressed',String(filled));}
 appearance();select.onchange=()=>play(select.value);document.querySelector('#seams').onclick=()=>{filled=!filled;appearance();};document.querySelector('#pause').onclick=e=>{paused=!paused;e.currentTarget.textContent=paused?'Play':'Pause';};document.querySelector('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{});
 play(result.animations.find(c=>c.name==='Idle_Loop')?.name||result.animations[0]?.name);
 document.querySelector('#detail').textContent=seams.seams.length+' joint fillers · '+result.animations.length+' native clips'+(seams.missing.length?' · '+seams.missing.length+' unmatched joints':'');
 status.hidden=true;let last=0;
 function snapshot(){let invalidBones=[];model.traverse(o=>{if(o.isBone&&!o.matrixWorld.elements.every(Number.isFinite))invalidBones.push(o.name);});return {invalidBones,invalidFillers:seams.seams.filter(s=>!s.valid).map(s=>s.name),resolved:seams.seams.length};}
 function seek(name,fraction=.5){const clip=result.animations.find(c=>c.name===name);if(!clip)throw Error('Unknown native clip '+name);mixer.stopAllAction();active=mixer.clipAction(clip);active.reset().setLoop(T.LoopOnce,1).setEffectiveWeight(1).setEffectiveTimeScale(1);active.clampWhenFinished=true;active.play();active.time=clip.duration*Math.max(0,Math.min(.999,fraction));mixer.update(0);model.updateMatrixWorld(true);seams.update();select.value=name;renderer.render(scene,camera);return snapshot();}
 window.ragdollSeams={
  get metrics(){return {clips:result.animations.length,clipNames:result.animations.map(c=>c.name),active:select.value,bones:seams.bones,fillers:seams.seams.length,missing:seams.missing,fitSamples:seams.seams.map(s=>({joint:s.name,samples:s.fitSamples,radius:s.radius,startRadius:s.r0,endRadius:s.r1})),finite:seams.seams.every(s=>s.valid),filled};},
  inspect(name,fraction=.5,withFillers=true){paused=true;filled=withFillers;appearance();return seek(name,fraction);},
  sweep(){const original=select.value,wasPaused=paused,rows=[];paused=true;for(const clip of result.animations)for(const t of [0,.25,.5,.75,.99])rows.push({clip:clip.name,t,...seek(clip.name,t)});seek(original,0);paused=wasPaused;return {rows,missing:seams.missing,bones:seams.bones};}
 };
 function loop(now){requestAnimationFrame(loop);const dt=last?Math.min(.05,(now-last)/1000):0;last=now;if(!paused)mixer.update(dt);model.updateMatrixWorld(true);if(filled)seams.update();controls.update();renderer.render(scene,camera);}requestAnimationFrame(loop);
}
boot().catch(e=>{console.error(e);status.textContent='Unable to load native mannequin: '+e.message;});
