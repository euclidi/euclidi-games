const core=(function makeCore(){
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,angle=a=>Math.atan2(Math.sin(a),Math.cos(a)),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),toward=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
 const biomes={
 plains:{label:"Golden Plains",color:[.49,.40,.24],grass:[.73,.58,.29],relief:.7,traction:1,grassDensity:1,water:false},
 green:{label:"Green Season",color:[.26,.32,.16],grass:[.36,.49,.22],relief:1.6,traction:.94,grassDensity:1.3,water:false},
 rocks:{label:"Rocklands",color:[.43,.32,.23],grass:[.65,.49,.27],relief:3.5,traction:.86,grassDensity:.65,water:false},
 flood:{label:"Floodplains",color:[.30,.32,.23],grass:[.46,.53,.29],relief:.35,traction:.78,grassDensity:1.1,water:true}};
 const modes={quick:{label:"Quick Hunt",goal:1,limit:105},circuit:{label:"Hunt Circuit",goal:5,limit:420},time:{label:"Time Attack",goal:1,limit:120},endurance:{label:"Endurance",goal:8,limit:480},free:{label:"Free Roam",goal:Infinity,limit:Infinity}};
 function rng(seed){let s=seed>>>0;return()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)}
 function height(x,z,b){return b.relief*(Math.sin(x*.037)*.55+Math.sin(z*.026+x*.018)*.45+Math.sin(z*.009)*.35)}
 function create({mode="quick",biome="plains",seed=4821}={}){
  if(!modes[mode]||!biomes[biome])throw Error("Unknown hunt or environment");
  const random=rng(seed),b=biomes[biome],p={x:0,z:0,yaw:0,speed:0,stamina:1,phase:0,lean:0,pounce:0,cooldown:0,vertical:0,exhausted:false,recovery:0};
  const s={mode,biome,b,random,p,prey:null,elapsed:0,captures:0,score:0,stage:1,status:"running",events:[],obstacles:[],targetTime:0,escape:0,split:0,combo:0};
  for(let i=0;i<64;i++){const x=(random()-.5)*380,z=(random()-.5)*380;if(Math.hypot(x,z)>22)s.obstacles.push({x,z,r:mix(.9,2.6,random()),yaw:random()*6.28,kind:"rock"})}
  const treeCount=biome==="green"?32:biome==="rocks"?16:24;for(let i=0;i<treeCount;i++){const a=random()*6.283,d=i<5?24+random()*35:55+random()*120,x=Math.sin(a)*d,z=Math.cos(a)*d;if(s.obstacles.every(o=>Math.hypot(o.x-x,o.z-z)>o.r+2))s.obstacles.push({x,z,r:.7+random()*.35,yaw:random()*6.283,kind:"tree",size:.26+random()*.18})}
  spawn(s);return s
 }
 function spawn(s){let a=s.p.yaw+(s.random()-.5)*1.1,d=18+s.stage*2.2;if(Math.max(Math.abs(s.p.x+Math.sin(a)*d),Math.abs(s.p.z+Math.cos(a)*d))>170)a=toward(s.p,{x:0,z:0});s.prey={x:s.p.x+Math.sin(a)*d,z:s.p.z+Math.cos(a)*d,yaw:a,speed:6.5,stamina:1,juke:0,turn:0,phase:0,vertical:0,leap:0,lean:0};s.targetTime=s.elapsed;s.escape=0;s.split=0}
 function emit(s,type,data={}){s.events.push({type,...data,time:s.elapsed})}
 function traction(s,a){return s.b.traction*(s.b.water&&Math.sin(a.x*.043+a.z*.021)>.72?.67:1)}
 function avoid(s,a,yaw,radius){let turn=0;for(const o of s.obstacles){const dx=o.x-a.x,dz=o.z-a.z,d=Math.hypot(dx,dz);if(d>radius+o.r||d<.001)continue;const theta=angle(Math.atan2(dx,dz)-yaw);if(Math.abs(theta)<1.1)turn-=Math.sign(theta||1)*(1-d/(radius+o.r))*.8}return turn}
 function move(s,a,dt){a.x+=Math.sin(a.yaw)*a.speed*dt;a.z+=Math.cos(a.yaw)*a.speed*dt;for(const o of s.obstacles){const dx=a.x-o.x,dz=a.z-o.z,d=Math.hypot(dx,dz),r=o.r+.38;if(d<r){const u=d||.01;a.x=o.x+(d?dx/u:1)*r;a.z=o.z+dz/u*r;a.speed*=.36;if(a===s.p){emit(s,"collision");s.combo=0}}}const bound=190;if(Math.abs(a.x)>bound||Math.abs(a.z)>bound){a.x=clamp(a.x,-bound,bound);a.z=clamp(a.z,-bound,bound);a.yaw=angle(toward(a,{x:0,z:0}));a.speed*=.5}}
 function step(s,input={},dt=1/60){
  if(s.status!=="running")return s;dt=clamp(dt,0,.05);s.elapsed+=dt;let p=s.p,q=s.prey;
  const steer=clamp(input.steer||0,-1,1),throttle=clamp(input.throttle??.8,0,1),sprinting=!!input.sprint&&!p.exhausted&&p.stamina>.025&&throttle>.1&&!input.brake&&p.pounce<=0&&p.recovery<=0;
  const tr=traction(s,p),target=input.brake?0:throttle*(sprinting?28:14)*tr;
  p.speed=mix(p.speed,target,1-Math.exp(-dt*(input.brake?6:sprinting?1.6:2.1)));
  p.stamina=clamp(p.stamina+dt*(sprinting?-.085:(p.speed<8?.16:.09)),0,1);if(p.stamina<.035)p.exhausted=true;else if(p.stamina>.29)p.exhausted=false;p.recovery=Math.max(0,p.recovery-dt);
  p.cooldown=Math.max(0,p.cooldown-dt);
  p.yaw=angle(p.yaw+steer*dt*mix(3.1,1.55,p.speed/28)*tr*(p.pounce>0?.3:1));
  p.lean=mix(p.lean,-steer*clamp(p.speed/15,0,1),1-Math.exp(-8*dt));
  p.phase=(p.phase+dt*clamp(.55+p.speed*.105,.55,3.45))%1;
  if(input.pounce&&p.cooldown<=0&&p.speed>6&&p.stamina>.07){p.pounce=.62;p.cooldown=1.35;p.stamina-=.07;emit(s,"pounce")}
  if(p.pounce>0){p.pounce=Math.max(0,p.pounce-dt);p.vertical=Math.sin(Math.PI*p.pounce/.62)*.65;p.speed=Math.max(p.speed,15)}else p.vertical=0;
  move(s,p,dt);
  const d=dist(p,q),away=toward(p,q);
  q.juke-=dt;q.leap=Math.max(0,q.leap-dt);q.vertical=q.leap>0?Math.sin(Math.PI*q.leap/.46)*.36:0;
  if(q.juke<=0){q.turn=(s.random()<.5?-1:1)*mix(.12,d<12?.72:.36,s.random());q.juke=mix(.6,1.6,s.random());if(d<11&&s.random()<.35)q.leap=.46}
  const bias=avoid(s,q,q.yaw,9),edge=Math.max(Math.abs(q.x),Math.abs(q.z))>162,desired=edge?toward(q,{x:0,z:0}):angle(away+q.turn*(d<30?1:.3)+bias);
  const steerDelta=clamp(angle(desired-q.yaw),-2.6*dt,2.6*dt);q.yaw=angle(q.yaw+steerDelta);q.lean=mix(q.lean,-steerDelta/Math.max(dt,.001)*.28,1-Math.exp(-6*dt));q.speed=mix(q.speed,(d<55?13.3+Math.min(4.2,s.stage*.55):8.5)*traction(s,q)*(q.stamina>.08?1:.78),1-Math.exp(-dt*2.1));
  q.stamina=clamp(q.stamina+dt*(d<32?-.048:.062),0,1);q.phase=(q.phase+dt*clamp(.6+q.speed*.13,.6,3.3))%1;move(s,q,dt);
  const gap=dist(p,q),aligned=Math.abs(angle(toward(p,q)-p.yaw))<.9;
  if(p.pounce>0&&gap<2.95&&aligned){s.captures++;s.split=s.elapsed-s.targetTime;s.score+=Math.max(100,Math.round(2000-s.split*15));emit(s,"capture",{split:s.split,captures:s.captures,x:q.x,z:q.z});p.pounce=0;p.speed*=.45;p.vertical=0;p.recovery=.5;
   if(s.captures>=modes[s.mode].goal){s.status="won";emit(s,"finish")}else{s.stage=s.mode==="free"?1:s.stage+1;if(s.mode!=="endurance")p.stamina=clamp(p.stamina+.52,0,1);else p.stamina=clamp(p.stamina+.15,0,1);spawn(s)}}
  else if(gap>95){s.escape+=dt;if(s.escape>6){if(s.mode==="free"){emit(s,"escaped");spawn(s)}else{s.status="lost";emit(s,"escaped")}}}else s.escape=0;
  if(s.elapsed>=modes[s.mode].limit&&s.status==="running"){s.status="lost";emit(s,"timeout")}
  return s
 }
 function gait(speed,sprint=false,pounce=false){if(pounce)return {idle:0,walk:0,trot:0,run:0,jump:1,rate:1};const w=clamp(speed/3,0,1),t=clamp((speed-3)/5,0,1),r=clamp((speed-8)/6,0,1);return {idle:1-w,walk:w*(1-t),trot:w*t*(1-r),run:w*t*r,jump:0,rate:clamp(speed/12,.6,sprint?1.75:1.35)}}
 return {clamp,mix,angle,dist,toward,biomes,modes,rng,height,create,step,gait};
})();
export const {clamp,mix,angle,dist,toward,biomes,modes,rng,height,create,step,gait}=core;
