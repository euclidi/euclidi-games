// In-place Quaternius clips: the gameplay collision hull owns world displacement.
import {AnimationGroup,ImportMeshAsync} from '@babylonjs/core';
import {loopClips,desiredWeights,smoothWeights} from './motion-weights.mjs';
export async function createMotion(scene,body,base){
 const targets=new Map(),ambiguous=new Set();
 for(const node of body.nodes){if(!node?.name)continue;if(targets.has(node.name)&&targets.get(node.name)!==node)ambiguous.add(node.name);else targets.set(node.name,node);}
 for(const name of ambiguous)targets.delete(name);
 const groups={},audit={};const requested=new Set([...Object.values(loopClips),'OverhandThrow']);
 for(const file of ['v1/UAL1_Standard.glb','v2/UAL2_Standard.glb']){
  const lib=await ImportMeshAsync(base+file,scene);
  for(const group of lib.animationGroups){
   group.stop();if(!requested.has(group.name)||groups[group.name])continue;
   const copy=new AnimationGroup('kinetic:'+group.name,scene);let matched=0;
   for(const channel of group.targetedAnimations){
    const target=targets.get(channel.target?.name);
    if(!target||target===body.root||target===body.pivot)continue;
    copy.addTargetedAnimation(channel.animation.clone(),target);matched++;
   }
   audit[group.name]={matched,total:group.targetedAnimations.length};
   if(matched<8||matched/group.targetedAnimations.length<.65){copy.dispose();continue;}
   groups[group.name]=copy;
  }
  // Source rigs are never rendered or animated; cloned channels reference only mannequin nodes.
  for(const g of lib.animationGroups)g.dispose();
  for(const m of lib.meshes)m.setEnabled(false);
 }
 for(const name of requested)if(!groups[name])throw Error('Quaternius retarget missing '+name+' '+JSON.stringify(audit));
 let weights=desiredWeights(0),throwClock=0;
 const animatedNodes=[...new Set(groups.Walk_Loop.targetedAnimations.map(a=>a.target))].filter(n=>n.rotationQuaternion||n.rotation);
 for(const [key,name] of Object.entries(loopClips)){const g=groups[name];g.start(true);g.setWeightForAllAnimatables(weights[key]);}
 const throwing=groups.OverhandThrow;
 return {audit,pose(){return animatedNodes.flatMap(n=>{const q=n.rotationQuaternion;return q?[q.x,q.y,q.z,q.w]:[n.rotation.x,n.rotation.y,n.rotation.z]})},update(speed,crouch,dt){
  weights=smoothWeights(weights,desiredWeights(speed,crouch),dt);
  throwClock=Math.max(0,throwClock-dt);const action=throwClock>0?Math.min(1,throwClock/.18):0;
  for(const [key,name] of Object.entries(loopClips))groups[name].setWeightForAllAnimatables(weights[key]*(1-action));
  if(throwing.isPlaying)throwing.setWeightForAllAnimatables(action);
  return {...weights,throw:action};
 },throw(){throwing.stop();throwing.start(false);throwing.setWeightForAllAnimatables(1);throwClock=Math.max(.2,(throwing.to-throwing.from)/(throwing.targetedAnimations[0].animation.framePerSecond||30));}};
}
