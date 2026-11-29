import * as T from 'three';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion();
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const norm=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
const aliases=n=>{
const k=norm(n),m={neck01:'neck',neck:'neck',head:'head',spine01:'spine001',spine02:'spine002'};
let d=m[k];
const limb=k.match(/^(upperarm|lowerarm|hand|thigh|calf|foot|ball)([lr])$/);
if(limb)d=({upperarm:'upper_arm',lowerarm:'forearm',hand:'hand',thigh:'thigh',calf:'shin',foot:'foot',ball:'toe'})[limb[1]]+limb[2];
const finger=k.match(/^(thumb|index|middle|ring|pinky)(0[123])([lr])$/);
if(finger)d=(finger[1]==='thumb'?'':'f_')+finger[1]+finger[2]+finger[3];
return [k,norm('mixamorig'+n),norm('bip01'+n),...(d?[norm('DEF-'+d)]:[])];
};
const keys=(...s)=>s.flatMap(aliases);
export const specs=[
 ['neck',keys('neck_01','neck'),keys('Head','head'),.030,.045],
 ['waist',keys('spine_01','spine','spine1'),keys('spine_02','spine1','spine2'),.080,.095],
 ...['l','r'].flatMap(s=>{const side=s==='l'?'Left':'Right';return [
 ['shoulder '+s,keys('upperarm_'+s,side+'Arm'),keys('lowerarm_'+s,side+'ForeArm'),.039,.060],
 ['elbow '+s,keys('lowerarm_'+s,side+'ForeArm'),keys('hand_'+s,side+'Hand'),.032,.046],
 ['wrist '+s,keys('hand_'+s,side+'Hand'),keys('middle_01_'+s,side+'HandMiddle1','index_01_'+s,side+'HandIndex1'),.023,.034],
 ['hip '+s,keys('thigh_'+s,side+'UpLeg'),keys('calf_'+s,side+'Leg'),.053,.073],
 ['knee '+s,keys('calf_'+s,side+'Leg'),keys('foot_'+s,side+'Foot'),.036,.052],
 ['ankle '+s,keys('foot_'+s,side+'Foot'),keys('ball_'+s,side+'ToeBase'),.026,.040],
 ...['thumb','index','middle','ring','pinky'].flatMap(f=>[2,3].map(i=>{const title=f==='pinky'?'Pinky':f[0].toUpperCase()+f.slice(1);return [f+' '+i+' '+s,keys(f+'_0'+i+'_'+s,side+'Hand'+title+i),keys(f+'_0'+(i+1)+'_'+s,f+'_04_leaf_'+s,side+'Hand'+title+(i+1)),.0065,.011];}))
 ];})
];
function descendant(b,c){for(let p=c?.parent;p;p=p.parent)if(p===b)return true;return false;}
export function resolve(map,jointKeys,tipKeys){const b=jointKeys.map(k=>map.get(k)).find(Boolean);if(!b)return null;const c=tipKeys.map(k=>map.get(k)).find(c=>c&&descendant(b,c));let p=b.parent;while(p&&!p.isBone)p=p.parent;return p&&c?{b,p,c}:null;}
function pointsFor(anchor){const {b,p,c}=anchor,j=b.getWorldPosition(V()),a=p.getWorldPosition(V()),d=c.getWorldPosition(V());if(a.distanceTo(j)<1e-5||d.distanceTo(j)<1e-5)return null;return {j,a,d};}
function quantile(xs,p){if(!xs.length)return null;xs.sort((a,b)=>a-b);return xs[Math.min(xs.length-1,Math.floor(p*(xs.length-1)))];}
function samples(root){const out=[];root.traverse(o=>{if(!o.isSkinnedMesh)return;const a=o.geometry.attributes.position;for(let i=0;i<a.count;i++){const p=o.getVertexPosition(i,V()).applyMatrix4(o.matrixWorld);if(Number.isFinite(p.x+p.y+p.z))out.push(p);}});return out;}
export function seamProfile(t,bend){const envelope=Math.sin(Math.PI*t);return (.68+.32*envelope)*(1+.12*bend*envelope);}
export function makeSeams(root,scene,material,height){
 root.updateMatrixWorld(true);const bones=[];root.traverse(o=>{if(o.isBone)bones.push(o);});const cloud=samples(root),map=new Map(bones.map(b=>[norm(b.name),b])),seams=[],missing=[];
 const ringCount=11,sides=20;
 for(const [name,jointKeys,tipKeys,defaultR,defaultSpan] of specs){
  const anchor=resolve(map,jointKeys,tipKeys),pose=anchor&&pointsFor(anchor);if(!pose){missing.push(name);continue;}
  const {j,a,d}=pose,up=j.clone().sub(a).normalize(),down=d.clone().sub(j).normalize(),axis=up.clone().add(down).normalize();if(axis.lengthSq()<.01)axis.copy(down);
  const R=defaultR*height,span=defaultSpan*height,values=[],before=[],after=[];
  for(const p of cloud){const q=p.clone().sub(j),along=q.dot(axis);if(Math.abs(along)>span)continue;const r=q.addScaledVector(axis,-along).length();if(r>R*.40&&r<R*1.55){values.push(r);if(along<0)before.push(r);else after.push(r);}}
  const radius=clamp((quantile(values,.48)??R)*.88,R*.70,R*1.13);
  const r0=clamp((quantile(before,.48)??radius)*.88,radius*.70,radius*1.18),r1=clamp((quantile(after,.48)??radius)*.88,radius*.70,radius*1.18);
  const half=Math.min(span,a.distanceTo(j)*.48,d.distanceTo(j)*.48);
  // Use a rest-frame axis in the joint's own coordinates: unlike a cross product
  // of nearly parallel limb axes this cannot randomly flip on a straight pose.
  const ref=Math.abs(axis.z)<.85?V(0,0,1):V(1,0,0);
  const side=ref.addScaledVector(axis,-ref.dot(axis)).normalize();
  const localSide=side.applyQuaternion(anchor.b.getWorldQuaternion(Q()).invert());
  const geo=new T.BufferGeometry(),positions=new Float32Array(ringCount*sides*3),idx=[];
  for(let r=0;r<ringCount-1;r++)for(let k=0;k<sides;k++){const a=r*sides+k,b=r*sides+(k+1)%sides,c=a+sides,d=b+sides;idx.push(a,b,c,b,d,c);}
  for(let k=1;k<sides-1;k++){idx.push(0,k+1,k);const z=(ringCount-1)*sides;idx.push(z,z+k,z+k+1);}
  geo.setAttribute('position',new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage));geo.setIndex(idx);
  const mesh=new T.Mesh(geo,material);mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;scene.add(mesh);
  seams.push({name,anchor,mesh,radius,r0,r1,half,localSide,fitSamples:values.length,valid:true});
 }
 let enabled=true;
 function update(){for(const seam of seams){const pose=pointsFor(seam.anchor);seam.valid=!!pose;seam.mesh.visible=enabled&&!!pose;if(!pose)continue;
  const {j,a,d}=pose,up=j.clone().sub(a).normalize(),down=d.clone().sub(j).normalize(),bend=clamp((1-up.dot(down))*.5,0,1),start=j.clone().addScaledVector(up,-seam.half),end=j.clone().addScaledVector(down,seam.half);
  const ref=seam.localSide.clone().applyQuaternion(seam.anchor.b.getWorldQuaternion(Q()));
  const arr=seam.mesh.geometry.attributes.position.array;let index=0,previous=null;
  for(let i=0;i<ringCount;i++){const t=i/(ringCount-1),u=1-t,center=start.clone().multiplyScalar(u*u).addScaledVector(j,2*u*t).addScaledVector(end,t*t),tangent=up.clone().multiplyScalar(u).addScaledVector(down,t);if(tangent.lengthSq()<.00001)tangent.copy(previous?down:up);tangent.normalize();
   const side=(previous??ref).clone().addScaledVector(tangent,-(previous??ref).dot(tangent));if(side.lengthSq()<.00001){side.copy(ref).addScaledVector(tangent,-ref.dot(tangent));if(side.lengthSq()<.00001){side.copy(Math.abs(tangent.z)<.85?V(0,0,1):V(1,0,0));side.addScaledVector(tangent,-side.dot(tangent));}}side.normalize();if(previous&&side.dot(previous)<0)side.negate();previous=side.clone();
   const ortho=tangent.clone().cross(side).normalize(),rad=(seam.r0*(1-t)+seam.r1*t)*seamProfile(t,bend);
   const inner=down.clone().sub(up);inner.addScaledVector(tangent,-inner.dot(tangent));if(inner.lengthSq()>1e-6)inner.normalize();
   for(let k=0;k<sides;k++){const theta=k/sides*Math.PI*2,cs=Math.cos(theta),sn=Math.sin(theta),radial=side.clone().multiplyScalar(cs).addScaledVector(ortho,sn),compress=1-.16*bend*Math.sin(Math.PI*t)*Math.max(0,radial.dot(inner));const p=center.clone().addScaledVector(radial,rad*compress);arr[index++]=p.x;arr[index++]=p.y;arr[index++]=p.z;}
  }
  seam.valid=arr.every(Number.isFinite);seam.mesh.visible=enabled&&seam.valid;seam.mesh.geometry.attributes.position.needsUpdate=true;seam.mesh.geometry.computeVertexNormals();
 }}
 update();return {seams,missing,bones:bones.map(b=>b.name),update,setVisible(v){enabled=v;for(const s of seams)s.mesh.visible=v&&s.valid;},dispose(){for(const s of seams){scene.remove(s.mesh);s.mesh.geometry.dispose();}}};
}
