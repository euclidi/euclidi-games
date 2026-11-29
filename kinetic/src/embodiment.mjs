import {solveTwoBone} from './shared-ik.mjs';
import {Vector3,Quaternion,MeshBuilder} from '@babylonjs/core';
const norm=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
function joint(nodes,part,side){
 const words=part==='hand'?['hand','wrist']:part==='forearm'?['forearm','lowerarm','elbow']:['upperarm','arm'];
 const suffix=side==='left'?'l':'r';
 return nodes.find(n=>{const k=norm(n.name||'').replace(/^mixamorig/,'');return words.some(w=>[w+suffix,suffix+w,side+w,w+side].includes(k));});
}
const pos=n=>{n.computeWorldMatrix(true);return n.getAbsolutePosition().clone()};
function rotationBetween(a,b){
 const dot=Math.max(-1,Math.min(1,Vector3.Dot(a,b)));if(dot>.99999)return Quaternion.Identity();
 let axis=Vector3.Cross(a,b);if(axis.lengthSquared()<1e-8)axis=Vector3.Cross(a,Math.abs(a.x)<.8?Vector3.Right():Vector3.Up());
 return Quaternion.RotationAxis(axis.normalize(),Math.acos(dot));
}
function turn(node,hand,goal,maxAngle){
 const from=pos(hand).subtract(pos(node)),to=goal.subtract(pos(node));if(from.lengthSquared()<1e-8||to.lengthSquared()<1e-8)return;
 from.normalize();to.normalize();const delta=rotationBetween(from,to),angle=2*Math.acos(Math.min(1,Math.abs(delta.w)));
 const limited=Quaternion.Slerp(Quaternion.Identity(),delta,Math.min(1,maxAngle/Math.max(angle,1e-5)));
 const parentRotation=new Quaternion();if(node.parent)node.parent.computeWorldMatrix(true).decompose(undefined,parentRotation,undefined);else parentRotation.copyFrom(Quaternion.Identity());
 const local=parentRotation.conjugate().multiply(limited).multiply(parentRotation);
 const original=node.rotationQuaternion||Quaternion.FromEulerVector(node.rotation);
 node.rotationQuaternion=local.multiply(original).normalize();node.computeWorldMatrix(true);hand.computeWorldMatrix(true);
}
export function createEmbodiment(body,scene){
 const nodes=body.nodes.filter(n=>typeof n.getAbsolutePosition==='function');
 const arms={};for(const s of ['left','right']){
 const hand=joint(nodes,'hand',s),forearm=joint(nodes,'forearm',s),upper=joint(nodes,'upperarm',s);
 if(hand&&forearm&&upper&&new Set([hand,forearm,upper]).size===3)arms[s]={hand,forearm,upper};
 }
 if(!arms.left||!arms.right)throw Error('Missing mannequin arm chain: '+nodes.map(n=>n.name).join(','));
 function solve(arm,goal,strength){
  // Bound the CCD goal to measured limb reach; retain existing mixer and correction.
  const a=pos(arm.upper),b=pos(arm.forearm),c=pos(arm.hand);
  let bounded=goal;
  if(Vector3.Distance(a,b)>1e-7&&Vector3.Distance(b,c)>1e-7){
   const solution=solveTwoBone(a.asArray(),b.asArray(),c.asArray(),goal.asArray(),b.asArray());
   bounded=Vector3.FromArray(solution.end);
  }
  for(let i=0;i<4;i++){turn(arm.forearm,arm.hand,bounded,.34*strength);turn(arm.upper,arm.hand,bounded,.34*strength);}
  return Vector3.Distance(pos(arm.hand),goal);
 }
 // Small overlapping joint sleeves, not a replacement character. Use the mannequin's own material.
 const sleeves=[];const material=body.mesh.find(m=>m.material)?.material;
 if(material)for(const arm of Object.values(arms)){
  const r=Math.min(.055,Vector3.Distance(pos(arm.forearm),pos(arm.hand))*.16);
  if(r<.012)continue;
  const m=MeshBuilder.CreateSphere('joint-sleeve',{diameter:r*2,segments:12},scene);m.material=material;m.isPickable=false;sleeves.push({m,joint:arm.forearm});
 }
 return {rig:Object.fromEntries(Object.entries(arms).map(([s,a])=>[s,Object.values(a).map(n=>n.name)])),update({active,aim,leftGoal,rightGoal,visible}){
  let error=null;if(active&&aim){error={left:solve(arms.left,leftGoal,1),right:solve(arms.right,rightGoal,1)};}
  for(const s of sleeves){s.m.position.copyFrom(pos(s.joint));s.m.setEnabled(visible)}
  return {left:pos(arms.left.hand),right:pos(arms.right.hand),error,sleeves:sleeves.length};
 }};
}
