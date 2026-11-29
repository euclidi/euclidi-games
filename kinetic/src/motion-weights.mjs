export const loopClips={idle:'Idle_Loop',walk:'Walk_Loop',jog:'Jog_Fwd_Loop',sprint:'Sprint_Loop',crouchIdle:'Crouch_Idle_Loop',crouchWalk:'Crouch_Fwd_Loop'};
export function desiredWeights(speed,crouch=false){
 const s=Math.max(0,Number.isFinite(speed)?speed:0),w={idle:0,walk:0,jog:0,sprint:0,crouchIdle:0,crouchWalk:0};
 const lerp=(a,b,t)=>{w[a]=1-t;w[b]=t};
 if(crouch)lerp('crouchIdle','crouchWalk',Math.min(1,s/1.6));
 else if(s<2)lerp('idle','walk',s/2);
 else if(s<3.4)lerp('walk','jog',(s-2)/1.4);
 else lerp('jog','sprint',Math.min(1,(s-3.4)/2));
 return w;
}
export function smoothWeights(current,desired,dt){
 const a=1-Math.exp(-Math.max(0,Math.min(.1,dt))*12);
 return Object.fromEntries(Object.keys(desired).map(k=>[k,(current[k]||0)+(desired[k]-(current[k]||0))*a]));
}
