export const approach=(a,b,rate,dt)=>a+(b-a)*(1-Math.exp(-rate*dt));
export function aimWeights(pitch){const n=Math.max(-1,Math.min(1,pitch));return [Math.max(0,-n),1-Math.abs(n),Math.max(0,n)]}
export function wrapAngle(a){return Math.atan2(Math.sin(a),Math.cos(a))}
export function locomotionWeights(speed,crouch){const s=Math.max(0,speed);if(crouch)return {Crouch_Idle_Loop:1-Math.min(1,s/1.3),Crouch_Fwd_Loop:Math.min(1,s/1.3)};if(s<1.7)return {Idle_Loop:1-s/1.7,Walk_Loop:s/1.7};if(s<3.4)return {Walk_Loop:1-(s-1.7)/1.7,Jog_Fwd_Loop:(s-1.7)/1.7};const t=Math.min(1,(s-3.4)/2.2);return {Jog_Fwd_Loop:1-t,Sprint_Loop:t}}
export const normalizeBone=n=>n.toLowerCase().replace(/^.*[:|/]/,'').replace(/[^a-z0-9]/g,'');