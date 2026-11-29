import * as T from 'three';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const norm=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
const aliases=(n)=>[norm(n),norm('mixamorig'+n),norm('bip01'+n)];
const specs=[
 ['neck',['neck_01','neck'],.030,.045],['waist',['spine_01','spine','spine1'],.080,.095],
 ...['l','r'].flatMap(s=>{const side=s==='l'?'Left':'Right';return [
 ['shoulder '+s,['upperarm_'+s,side+'Arm'],.039,.060],
 ['elbow '+s,['lowerarm_'+s,side+'ForeArm'],.032,.046],
 ['wrist '+s,['hand_'+s,side+'Hand'],.023,.034],
 ['hip '+s,['thigh_'+s,side+'UpLeg'],.053,.073],
 ['knee '+s,['calf_'+s,side+'Leg'],.036,.052],
 ['ankle '+s,['foot_'+s,side+'Foot'],.026,.040]
 ];})
];
function firstBone(b){return b.children.find(c=>c.isBone&&!/leaf|end$/i.test(c.name));}
function pointsFor(b){const p=b.parent?.isBone?b.parent:null,c=firstBone(b);if(!p||!c)return null;const j=b.getWorldPosition(V()),a=p.getWorldPosition(V()),d=c.getWorldPosition(V());if(a.distanceTo(j)<1e-5||d.distanceTo(j)<1e-5)return null;return {j,a,d};}
function quantile(xs,p){if(!xs.length)return null;xs.sort((a,b)=>a-b);return xs[Math.min(xs.length-1,Math.floor(p*(xs.length-1)))];}
function samples(root){const out=[];root.traverse(o=>{if(!o.isSkinnedMesh)return;const a=o.geometry.attributes.position;for(let i=0;i<a.count;i++){const p=o.getVertexPosition(i,V()).applyMatrix4(o.matrixWorld);if(Number.isFinite(p.x+p.y+p.z))out.push(p);}});return out;}
export function seamProfile(t,bend){const envelope=Math.sin(Math.PI*t);return (.68+.32*envelope)*(1+.12*bend*envelope);}
export function makeSeams(root,scene,material,height){
 root.updateMatrixWorld(true);const bones=[];root.traverse(o=>{if(o.isBone)bones.push(o);});const cloud=samples(root),map=new Map(bones.map(b=>[norm(b.name),b])),seams=[],missing=[];
 const ringCount=11,sides=20;
 for(const [name,keys,defaultR,defaultSpan] of specs){
  const b=keys.flatMap(aliases).map(k=>map.get(k)).find(Boolean),pose=b&&pointsFor(b);if(!pose){missing.push(name);continue;}
  const {j,a,d}=pose,up=j.clone().sub(a).normalize(),down=d.clone().sub(j).normalize(),axis=up.clone().add(down).normalize();if(axis.lengthSq()<.01)axis.copy(down);
  const R=defaultR*height,span=defaultSpan*height,values=[];
  for(const p of cloud){const q=p.clone().sub(j),along=q.dot(axis);if(Math.abs(along)>span*.65)continue;const r=q.addScaledVector(axis,-along).length();if(r>R*.40&&r<R*1.55)values.push(r);}
  const radius=clamp((quantile(values,.48)??R)*.88,R*.70,R*1.13),half=Math.min(span,a.distanceTo(j)*.48,d.distanceTo(j)*.48);
  const geo=new T.BufferGeometry(),positions=new Float32Array(ringCount*sides*3),idx=[];
  for(let r=0;r<ringCount-1;r++)for(let k=0;k<sides;k++){const a=r*sides+k,b=r*sides+(k+1)%sides,c=a+sides,d=b+sides;idx.push(a,b,c,b,d,c);}
  for(let k=1;k<sides-1;k++){idx.push(0,k+1,k);const z=(ringCount-1)*sides;idx.push(z,z+k,z+k+1);}
  geo.setAttribute('position',new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage));geo.setIndex(idx);
  const mesh=new T.Mesh(geo,material);mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;scene.add(mesh);
  seams.push({name,b,mesh,radius,half,fitSamples:values.length});
 }
 function update(){for(const seam of seams){const pose=pointsFor(seam.b);if(!pose){seam.mesh.visible=false;continue;}const {j,a,d}=pose,up=j.clone().sub(a).normalize(),down=d.clone().sub(j).normalize(),bend=clamp((1-up.dot(down))*.5,0,1),start=j.clone().addScaledVector(up,-seam.half),end=j.clone().addScaledVector(down,seam.half);
  const normal=up.clone().cross(down);if(normal.lengthSq()<.00001){const axis=Math.abs(up.z)<.85?V(0,0,1):V(1,0,0);normal.copy(up).cross(axis);}normal.normalize();
  const arr=seam.mesh.geometry.attributes.position.array;let index=0;
  for(let i=0;i<ringCount;i++){const t=i/(ringCount-1),u=1-t,center=start.clone().multiplyScalar(u*u).addScaledVector(j,2*u*t).addScaledVector(end,t*t),tangent=j.clone().sub(start).multiplyScalar(u).addScaledVector(end.clone().sub(j),t).normalize();if(tangent.lengthSq()<.01)tangent.copy(up);
   const side=normal.clone().cross(tangent).normalize(),ortho=tangent.clone().cross(side).normalize(),rad=seam.radius*seamProfile(t,bend);
   for(let k=0;k<sides;k++){const theta=k/sides*Math.PI*2,cs=Math.cos(theta),sn=Math.sin(theta),compress=1-.16*bend*Math.sin(Math.PI*t)*Math.max(0,cs);const p=center.clone().addScaledVector(side,cs*rad*compress).addScaledVector(ortho,sn*rad);arr[index++]=p.x;arr[index++]=p.y;arr[index++]=p.z;}
  }
  seam.mesh.geometry.attributes.position.needsUpdate=true;seam.mesh.geometry.computeVertexNormals();
 }}
 update();return {seams,missing,update,setVisible(v){for(const s of seams)s.mesh.visible=v;},dispose(){for(const s of seams){scene.remove(s.mesh);s.mesh.geometry.dispose();}}};
}
