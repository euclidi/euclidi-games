// Native skinning: only the pelvis can translate relative to its imported parent.
export function captureBindOffsets(bones){
 return new Map([...bones].map(([name,bone])=>[name,bone.position.clone()]));
}
export function localOffsetError(bones,offsets){
 let max=0;for(const [name,bone] of bones)if(name!=='pelvis'&&offsets.has(name))max=Math.max(max,bone.position.distanceTo(offsets.get(name)));return max;
}
export function applyNativePose({model,bones,refBones,bindOffsets,physicalByName,THREE,followAnimation}){
 const q=new THREE.Quaternion(),p=new THREE.Vector3(),worldQ=new THREE.Quaternion();
 // The GLTF hierarchy is authoritative. Physics supplies world rotations, not
 // independent world positions for limb joints, which would stretch the skin.
 model.updateMatrixWorld(true);
 model.traverse(bone=>{
  if(!bone.isBone)return;
  const name=bone.name,entry=physicalByName.get(name),rest=bindOffsets.get(name);
  if(rest&&name!=='pelvis')bone.position.copy(rest);
  if(entry){
   if(name==='pelvis'){
    const t=entry.body.translation();p.set(t.x,t.y,t.z);
    bone.position.copy(bone.parent.worldToLocal(p));
   }
   q.copy(entry.body.rotation());bone.quaternion.copy(bone.parent.getWorldQuaternion(worldQ).invert().multiply(q)).normalize();
  }else if(followAnimation&&name!=='root'&&refBones.has(name)){
   bone.quaternion.slerp(refBones.get(name).quaternion,.24);
  }
  bone.updateWorldMatrix(false,false);
 });
 model.updateMatrixWorld(true);
}
