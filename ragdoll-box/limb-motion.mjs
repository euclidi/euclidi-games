// Retargeted limb-direction samples from monogon Free Essential Animation CC0.
// Extracted from 25-bone FBX hierarchy using local translations, Euler XYZ
// rotations, pre/post rotations and parent forward kinematics; hips yaw removed.
// 13 samples including endpoints; radians, sagittal direction from vertical down.
// Order: left upper arm, forearm, thigh, shin, right upper arm, forearm, thigh, shin.
// Not a complete 3D skeleton retarget. Source run is adapted, not labeled a walk.
const idle=[[.243,1.576,.566,-.302,-.543,1.079,-.192,-.54],[.271,1.511,.548,-.29,-.425,1.047,-.226,-.504],[.298,1.453,.532,-.279,-.326,1.005,-.265,-.464],[.307,1.443,.528,-.276,-.303,.996,-.275,-.453],[.282,1.513,.546,-.288,-.404,1.051,-.23,-.5],[.252,1.568,.562,-.299,-.516,1.078,-.198,-.533],[.24,1.581,.568,-.303,-.554,1.08,-.19,-.542],[.265,1.515,.55,-.292,-.44,1.048,-.222,-.508],[.295,1.456,.533,-.28,-.335,1.007,-.261,-.467],[.309,1.436,.526,-.276,-.296,.99,-.279,-.448],[.338,1.549,.519,-.296,-.343,1.08,-.225,-.466],[.355,1.647,.514,-.317,-.404,1.148,-.177,-.478],[.239,1.588,.569,-.304,-.563,1.083,-.187,-.545]];
const run=[[-.943,.256,.808,-1.601,.583,1.127,.014,-.989],[-1.36,-.069,1.241,-.704,.521,1.104,-.335,-.681],[-1.24,-.112,.989,-.175,.493,1.102,-.419,-1.121],[-1.027,.009,.669,.139,.423,1.053,-.499,-1.432],[-.638,.481,.65,-.466,.16,.932,-.047,-1.742],[-.243,.843,.328,-.82,-.203,.812,.375,-1.815],[.143,1.072,-.042,-.859,-.538,.73,.955,-1.301],[.509,1.202,-.384,-.766,-.651,.79,1.088,-.497],[.464,1.322,-.535,-1.839,-.477,.968,.839,.051],[.293,1.062,-.577,-2.055,-.297,1.055,.749,-.002],[-.119,.726,-.176,-2.117,-.029,1.053,.671,-.483],[-.611,.453,.278,-1.981,.282,1.079,.398,-.821],[-.943,.256,.808,-1.601,.583,1.127,.014,-.989]];
const clip=(c,p)=>{p=((p%1)+1)%1*(c.length-1);const i=Math.floor(p),f=p-i;return c[i].map((a,j)=>a+(c[i+1][j]-a)*f);};
const mean=c=>c[0].map((_,j)=>c.slice(0,-1).reduce((a,row)=>a+row[j],0)/(c.length-1));
const im=mean(idle),rm=mean(run),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function limbs(t,phase,w,side){
 const i=side===1?0:4,a=clip(idle,t/1.9666666667),b=clip(run,phase+.25),d=j=>(a[j]-im[j])*(1-w)*.32+(b[j]-rm[j])*w*.34;
 return {upper:clamp(d(i),-.5,.5),fore:clamp(d(i+1),-.52,.55),knee:clamp(Math.abs(b[i+2]-b[i+3])/2,0,1)};
}
// Hold a foot in world coordinates during stance, unless the target is
// geometrically unreachable. Never teleport any physics body.
export function plant(previous,desired,contact,hip,maxReach){
 if(!contact)return null;
 const target=previous||desired;
 const d=Math.hypot(target.x-hip.x,target.y-hip.y,target.z-hip.z);
 return d<=maxReach?{...target}: {...desired};
}
export function runLimbTests(){let n=0;const ok=(v,m)=>{if(!v)throw Error(m);n++;};for(let i=0;i<=120;i++)for(const side of [-1,1]){const a=limbs(i/60,i/120,.8,side);ok(Object.values(a).every(Number.isFinite),'finite clip');ok(Math.abs(a.upper)<=.5&&Math.abs(a.fore)<=.55&&a.knee>=0&&a.knee<=1,'limited clip');}const a={x:0,y:.1,z:0},b={x:.2,y:.1,z:0},h={x:0,y:.7,z:0};ok(plant(a,b,true,h,.84).x===0,'stance locked');ok(plant(a,b,false,h,.84)===null,'swing released');ok(plant(a,b,true,{x:2,y:.7,z:0},.84).x===.2,'unreachable anchor released');ok(Math.abs(limbs(0,0,1,1).upper-limbs(0,1,1,1).upper)<1e-9,'cycle seamless');return n;}
