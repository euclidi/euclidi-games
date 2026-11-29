import {Engine,Scene,Vector3,Color3,Color4,ArcRotateCamera,HemisphericLight,DirectionalLight,MeshBuilder,PhysicsAggregate,PhysicsShapeType,HavokPlugin,ImportMeshAsync} from '@babylonjs/core';
import '@babylonjs/loaders/glTF';
import {createSession} from '../src/session.mjs';
import {saveSession,loadSession,deleteSession} from '../src/storage.mjs';
import HavokPhysics from '@babylonjs/havok';
const status=document.querySelector('#status'), canvas=document.querySelector('#view');
const report={phase:'boot',assets:[],errors:[],physics:false};window.kineticQA=report;
const lib='/assets/resource-library/foundations-3d/';
async function run(){
  const engine=new Engine(canvas,true,{preserveDrawingBuffer:true,stencil:true,disableWebGL2Support:false});
  const scene=new Scene(engine);scene.clearColor=new Color4(.14,.16,.17,1);
  const camera=new ArcRotateCamera('review',-Math.PI/2,Math.PI/3,7,new Vector3(0,1,0),scene);camera.attachControl(canvas,true);
  new HemisphericLight('sky',new Vector3(0,1,0),scene).intensity=1;
  const sun=new DirectionalLight('sun',new Vector3(-1,-2,1),scene);sun.intensity=2;
  const hk=await HavokPhysics({locateFile:()=>new URL('./generated/HavokPhysics.wasm',import.meta.url).href});
  scene.enablePhysics(new Vector3(0,-9.81,0),new HavokPlugin(false,hk));scene.getPhysicsEngine().setTimeStep(1/60);
  // Diagnostic colliders only; no primitive placeholder is intended for game assets.
  const floor=MeshBuilder.CreateGround('QA ground',{width:16,height:16},scene);
  const slab=MeshBuilder.CreateBox('QA solid floor',{width:16,depth:16,height:.5},scene);slab.position.y=-.25;slab.isVisible=false;slab.computeWorldMatrix(true);
  new PhysicsAggregate(slab,PhysicsShapeType.BOX,{mass:0},scene);
  const ball=MeshBuilder.CreateSphere('QA physics probe',{diameter:.4},scene);ball.position.set(0,3,-2);
  new PhysicsAggregate(ball,PhysicsShapeType.SPHERE,{mass:1,restitution:.1},scene);
  const list=[
    ['ranger','fps-and-archery/kaykit/Characters/gltf/Ranger.glb',-1.8],
    ['bow','fps-and-archery/kaykit/Assets/gltf/bow_withString.gltf',0],
    ['crossbow','fps-and-archery/kaykit/Assets/gltf/crossbow_2handed.gltf',1.5],
    ['deer','quaternius/ultimate-animated-animals/Deer.gltf',3],
    ['wall','@qa/castle-kit/wall.glb',-4],
    ['tree','@qa/nature-kit/tree-default.glb',5],
    ['barrel','@qa/food-kit/barrel.glb',1]
  ];
  addEventListener('resize',()=>engine.resize());
  for(const [id,url,x] of list){
    const imported=await ImportMeshAsync(url.startsWith('@qa/')?new URL('./generated/models/'+url.slice(4),import.meta.url).href:lib+url,scene);
    const visible=imported.meshes.filter(m=>m.getTotalVertices()>0);
    if(!visible.length)throw Error(id+' has no geometry');
    const root=imported.meshes[0];root.position.x=x;
    const groups=imported.animationGroups||[];
    const data={id,meshes:visible.length,vertices:visible.reduce((a,m)=>a+m.getTotalVertices(),0),animations:groups.map(a=>a.name),skeletons:imported.skeletons.length};
    report.assets.push(data);if(groups.length)groups[0].start(true);
  }
  // Advance a fixed number of simulation frames, independent of asset-load or GPU wall time.
  const samples=[];for(let i=0;i<180;i++){scene.render();if(i>=150)samples.push(ball.position.y);}
  report.ballY=ball.position.y;report.settledRange=[Math.min(...samples),Math.max(...samples)];report.physics=samples.every(y=>Number.isFinite(y)&&Math.abs(y-.2)<.08)&&report.settledRange[1]-report.settledRange[0]<.03;
  report.engine=engine.webGLVersion;engine.runRenderLoop(()=>scene.render());
  // Browser exercise of the same character session, including actual IndexedDB persistence.
  const session=createSession();session.begin('hunter');session.aimShot({uid:'origin-0',position:[0,1,0],velocity:[10,3,0]});
  const field={ground:-100,targets:[{id:'qa-target',center:[5,1.3,0],radius:1,score:true}]};
  for(let i=0;i<200&&session.liveShots().length;i++)session.update(1/60,field);
  const before=session.view();await saveSession('qa',session);const restored=createSession();const saved=await loadSession('qa',restored);await deleteSession('qa');
  report.session=!!saved&&saved.character.skills.shortbow?.xp>0&&saved.world.items.arrow===7&&saved.character.coins===saved.world.coins&&saved.lastReplay.id===before.lastReplay.id;
  if(!report.session)throw Error('Browser session save/restore failed');
  report.phase='ready';
  status.textContent=JSON.stringify(report);
  if(!report.physics)throw Error('Havok probe did not settle near ground');
}
run().catch(e=>{report.phase='failed';report.errors.push(String(e.stack||e));status.textContent=String(e);console.error(e)});
