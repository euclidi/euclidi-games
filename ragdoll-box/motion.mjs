// CC0 source: monogon, Free Essential Animation pack (Idle.fbx and Run.fbx).
// Resampled at 13 normalized times from 60/22 source rotation keys; centered
// Euler radians. Only selected scalar channels used; not a full rig retarget.
// Columns: hips pitch, chest pitch, head pitch, left/right arm pitch.
const idle=[[.018,.028,-.014,-.026,-.055],[.003,.002,-.001,.001,-.005],[-.013,-.021,.011,.026,.043],[-.019,-.026,.013,.031,.054],[-.007,-.001,0,.004,0],[.012,.023,-.012,-.021,-.046],[.02,.03,-.015,-.029,-.059],[.008,.005,-.002,-.002,-.011],[-.01,-.019,.01,.024,.039],[-.02,-.029,.015,.034,.059],[-.013,-.018,.009,.007,.033],[.002,-.006,.003,-.019,.009],[.02,.032,-.016,-.031,-.063]];
// Hips and chest yaw, head yaw: moderated when used for slow locomotion.
const travel=[[-.107,.011,.019],[-.1,.101,-.101],[-.12,.177,-.202],[-.09,.204,-.242],[-.004,.113,-.148],[.099,.023,-.056],[.158,-.057,.032],[.134,-.115,.114],[.089,-.165,.185],[.041,-.155,.181],[.022,-.101,.127],[-.015,-.046,.073],[-.107,.011,.019]];
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const smooth=v=>{v=clamp(v,0,1);return v*v*(3-2*v);};
export const approach=(v,t,rate,dt)=>v+(t-v)*Math.min(1,rate*dt);
export function sample(clip,phase){let x=((phase%1+1)%1)*(clip.length-1),i=Math.floor(x),f=x-i;return clip[i].map((a,j)=>a+(clip[i+1][j]-a)*f);}
export function layers(t,phase,weight){return {idle:sample(idle,t/1.9666667).map(v=>v*(1-weight)),travel:sample(travel,phase).map(v=>v*weight*.35)};}
// Contact-based gait. Stance is 62% of cycle. During stance the foot
// moves backwards in root space exactly as the root travels forward.
export function step(phase,stride){const p=((phase%1)+1)%1,duty=.62,half=stride*duty/2;if(p<duty)return {z:half-stride*p,lift:0,contact:true};const q=(p-duty)/(1-duty);return {z:-half+2*half*smooth(q),lift:Math.sin(Math.PI*q)**2*.095,contact:false};}
export function recovery(t,back){const q=clamp(t,0,1);return {crouch:q<.45?1-.35*smooth(q/.45):.65*(1-smooth((q-.45)/.55)),pitch:(back?-1:1)*.32*(1-smooth(q/.5)),blend:smooth(q)};}
export function runTests(){let n=0;const check=(x,m)=>{if(!x)throw Error(m);n++};for(let i=0;i<=100;i++){const p=i/100,s=step(p,.5);check(Number.isFinite(s.z)&&s.lift>=0,'finite gait');if(s.contact)check(s.lift===0,'stance flat');}check(Math.abs(step(0,.5).z-step(1,.5).z)<1e-8,'loop');check(Math.abs(step(.2,.5).z-step(.1,.5).z+.05)<1e-8,'stance speed');check(Math.abs(step(.62-.000001,.5).z-step(.62,.5).z)<1e-5,'contact continuity');check(layers(0,0,1).idle.every(x=>x===0),'masked idle');check(layers(0,0,0).travel.every(x=>x===0),'masked motion');check(recovery(1,false).crouch===0,'recovery end');return n;}
