export const stages=[
['Nexus','The Nexus','Choose a sector portal or open the sector selector.',0xadb3b6,0x565b60,0xe0d8c3,0x84a9b3],
['Ballistics','Target Gallery','Hit the moving virtual targets. Aim with the camera and use Action.',0x858c91,0x4b5153,0xb4b3a8,0xd5a65e],
['Parkour','Skyline','Reach the elevated checkpoints. Jump, climb and roll.',0xb7d7eb,0xd6d6cd,0xf3f3eb,0xbf3439],
['Stealth','Night Shift','Reach the exit without entering a guard’s vision. Crouch to reduce detection range.',0x232b34,0x303840,0x505960,0xcea65e],
['Puzzle','Mechanical Chambers','Move all three crates onto their pressure plates.',0xb9c0c5,0x747e83,0xd9dcd9,0xd48c39],
['Combat','The Dojo','Spar with the training partner. Use Action and evade.',0xc6b59c,0x7b553b,0xb79871,0x573c2e],
['Physics','The Foundry','Carry, throw and stack dynamic objects. Reset at any time.',0x7d8388,0x575c5c,0x92938a,0xd6b44b],
['Wilderness','The Grove','Plant and harvest garden plots; gather from marked trees.',0xa9c6ce,0x637b4b,0x867252,0xc9ac67],
['Social','The Plaza','Talk to residents and sit at a bench.',0xc6d8d6,0xbca78e,0xc38770,0x65958f],
['Aquatic','The Reservoir','Swim through the submerged markers. Jump rises; crouch descends.',0x4c91ab,0x2d6278,0x85bdc4,0xe0f4ec],
['Freeform','The Playground','Spawn physical crates and try the shared moves.',0x9c9fa2,0x676b6d,0xb6b7b4,0xdf934c],
['Arcane','The Sanctum','Activate the three floating crystals with magic.',0x424156,0x504b5b,0x888195,0x9c8bde]];
export const damp=(a,b,r,dt)=>a+(b-a)*(1-Math.exp(-r*dt));
export const angle=(a)=>Math.atan2(Math.sin(a),Math.cos(a));
export const normal=n=>n.toLowerCase().replace(/^.*[:|/]/,'').replace(/[^a-z0-9]/g,'');
export function blend(s,c=false){s=Math.max(0,s);let names=c?['Crouch_Idle_Loop','Crouch_Fwd_Loop']:['Idle_Loop','Walk_Loop','Jog_Fwd_Loop','Sprint_Loop'],a=c?[0,1.3]:[0,1.65,3.3,5.6];s=Math.min(s,a.at(-1));let w={};for(let i=0;i<a.length;i++){let v=s===a[i]?1:i&&s>a[i-1]&&s<a[i]?(s-a[i-1])/(a[i]-a[i-1]):i<a.length-1&&s>a[i]&&s<a[i+1]?(a[i+1]-s)/(a[i+1]-a[i]):0;if(v)w[names[i]]=v}return w}
export function detected(distance,dot,crouched){return distance<(crouched?3.2:7)&&dot>.65}
export const distance2=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function loadProgress(storage){try{let p=JSON.parse(storage.getItem('kinematica-records')||'{}');return p&&typeof p==='object'&&!Array.isArray(p)?p:{}}catch{return {}}}