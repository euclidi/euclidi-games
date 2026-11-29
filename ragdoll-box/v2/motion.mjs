import * as THREE from 'three';
export function bonesOf(root){const map=new Map();root.traverse(o=>{if(o.isBone)map.set(o.name,o)});return map;}
const clean=n=>n.replace(/^.*[:|]/,'').replace(/[^a-zA-Z0-9]/g,'').toLowerCase();
export function retargetClip(clip,source,destination){
 const src=new Map([...bonesOf(source)].map(([n,b])=>[clean(n),b])),dst=new Map([...bonesOf(destination)].map(([n,b])=>[clean(n),b]));
 const tracks=[];for(const t of clip.tracks){const i=t.name.lastIndexOf('.'),prop=t.name.slice(i+1),name=t.name.slice(0,i).replace(/^.*\[([^\]]+)\]$/,'$1');const a=src.get(clean(name)),b=dst.get(clean(name));if(!a||!b||prop!=='quaternion')continue;
 const values=new Float32Array(t.values.length),q=new THREE.Quaternion(),inv=a.quaternion.clone().invert();for(let k=0;k<t.values.length;k+=4){q.fromArray(t.values,k);q.premultiply(inv).premultiply(b.quaternion).normalize().toArray(values,k);}tracks.push(new THREE.QuaternionKeyframeTrack(b.name+'.quaternion',t.times,values));}
 if(!tracks.length)throw Error('No matching rotation tracks for '+clip.name);return new THREE.AnimationClip(clip.name,clip.duration,tracks);
}
export function motionController(root,clips){const mixer=new THREE.AnimationMixer(root),actions=new Map(Object.entries(clips).map(([k,c])=>[k,mixer.clipAction(c)]));let current=null;return {get state(){return current},set(name,fade=.22,once=false){if(name===current)return;const next=actions.get(name);if(!next)return;const old=actions.get(current);next.reset().setEffectiveTimeScale(1).setEffectiveWeight(1);next.setLoop(once?THREE.LoopOnce:THREE.LoopRepeat,once?1:Infinity);next.clampWhenFinished=once;next.play();if(old)old.crossFadeTo(next,fade,false);current=name;},update(dt){mixer.update(dt);root.updateMatrixWorld(true)},duration(name){return actions.get(name)?.getClip().duration||0}};}
