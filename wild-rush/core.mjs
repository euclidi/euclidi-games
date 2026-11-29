const core=(function makeCore(){
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,angle=a=>Math.atan2(Math.sin(a),Math.cos(a)),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),toward=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
 const biomes={
 plains:{label:"Golden Plains",color:[.49,.40,.24],grass:[.65,.53,.25],relief:.7,traction:1,grassDensity:1,water:false},
 green:{label:"Green Season",color:[.26,.32,.16],grass:[.42,.52,.21],relief:1.6,traction:.94,grassDensity:1.3,water:false},
 rocks:{label:"Rocklands",color:[.43,.32,.23],grass:[.54,.46,.25],relief:3.5,traction:.86,grassDensity:.65,water:false},
 flood:{label:"Floodplains",color:[.30,.32,.23],grass:[.48,.48,.23],relief:.35,traction:.78,grassDensity:1.1,water:true}};
 const modes={quick:{label:"Quick Hunt",goal:1,limit:105},circuit:{label:"Hunt Circuit",goal:5,limit:420},time:{label:"Time Attack",goal:1,limit:120},endurance:{label:"Endurance",goal:8,limit:480},free:{label:"Free Roam",goal:Infinity,limit:Infinity}};
 function rng(seed){let s=seed>>>0;return()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)}
 function height(x,z,b){return b.relief*(Math.sin(x*.037)*.55+Math.sin(z*.026+x*.018)*.45+Math.sin(z*.009)*.35)}
 function create({mode="quick",biome="plains",seed=4821}={}){
  if(!modes[mode]||!biomes[biome])throw Error("Unknown hunt or environment");
  const random=rng(seed),b=biomes[biome],p={x:0,z:0,yaw:0,speed:0,stamina:1,phase:0,lean:0,pounce:0,cooldown:0,vertical:0};
  const s={mode,biome,b,random,p,prey:null,elapsed:0,captures:0,score:0,stage:1,status:"running",events:[],obstacles:[],targetTime:0,escape:0,split:0,combo:0};
  for(let i=0;i<64;i++){const x=(random()-.5)*380,z=(random()-.5)*380;if(Math.hypot(x,z)>30)s.obstacles.push({x,z,r:mix(.9,2.6,random()),yaw:random()*6.28})}
  spawn(s);return s
 }
 function spawn(s){let a=s.p.yaw+(s.random()-.5)*1.1,d=27+s.stage*3;if(Math.max(Math.abs(s.p.x+Math.sin(a)*d),Math.abs(s.p.z+Math.cos(a)*d))>170)a=toward(s.p,{x:0,z:0});s.prey={x:s.p.x+Math.sin(a)*d,z:s.p.z+Math.cos(a)*d,yaw:a,speed:9,stamina:1,juke:0,turn:0,phase:0,vertical:0,leap:0,lean:0};s.targetTime=s.elapsed;s.escape=0;s.split=0}
 function emit(s,type,data={}){s.events.push({type,...data,time:s.elapsed})}
 function traction(s,a){return s.b.traction*(s.b.water&&Math.sin(a.x*.043+a.z*.021)>.72?.67:1)}
 function avoid(s,a,yaw,radius){let turn=0;for(const o of s.obstacles){const dx=o.x-a.x,dz=o.z-a.z,d=Math.hypot(dx,dz);if(d>radius+o.r||d<.001)continue;const theta=angle(Math.atan2(dx,dz)-yaw);if(Math.abs(theta)<1.1)turn-=Math.sign(theta||1)*(1-d/(radius+o.r))*.8}return turn}
 function move(s,a,dt){a.x+=Math.sin(a.yaw)*a.speed*dt;a.z+=Math.cos(a.yaw)*a.speed*dt;for(const o of s.obstacles){const dx=a.x-o.x,dz=a.z-o.z,d=Math.hypot(dx,dz),r=o.r+.38;if(d<r){const u=d||.01;a.x=o.x+(d?dx/u:1)*r;a.z=o.z+dz/u*r;a.speed*=.36;if(a===s.p){emit(s,"collision");s.combo=0}}}const bound=190;if(Math.abs(a.x)>bound||Math.abs(a.z)>bound){a.x=clamp(a.x,-bound,bound);a.z=clamp(a.z,-bound,bound);a.yaw=angle(toward(a,{x:0,z:0}));a.speed*=.5}}
 function step(s,input={},dt=1/60){
  if(s.status!=="running")return s;dt=clamp(dt,0,.05);s.elapsed+=dt;let p=s.p,q=s.prey;
  const steer=clamp(input.steer||0,-1,1),throttle=clamp(input.throttle??.8,0,1),sprinting=!!input.sprint&&p.stamina>.025&&throttle>.1&&!input.brake&&p.pounce<=0;
  const tr=traction(s,p),target=input.brake?0:throttle*(sprinting?28:14)*tr;
  p.speed=mix(p.speed,target,1-Math.exp(-dt*(input.brake?6:sprinting?1.6:2.1)));
  p.stamina=clamp(p.stamina+dt*(sprinting?-.11:(p.speed<8?.14:.058)),0,1);
  p.cooldown=Math.max(0,p.cooldown-dt);
  p.yaw=angle(p.yaw+steer*dt*mix(3.3,1.15,p.speed/28)*tr*(p.pounce>0?.3:1));
  p.lean=mix(p.lean,-steer*clamp(p.speed/15,0,1),1-Math.exp(-8*dt));
  p.phase=(p.phase+dt*(.65+p.speed*.12))%1;
  if(input.pounce&&p.cooldown<=0&&p.speed>6&&p.stamina>.07){p.pounce=.62;p.cooldown=1.35;p.stamina-=.07;emit(s,"pounce")}
  if(p.pounce>0){p.pounce=Math.max(0,p.pounce-dt);p.vertical=Math.sin(Math.PI*p.pounce/.62)*.65;p.speed=Math.max(p.speed,15)}else p.vertical=0;
  move(s,p,dt);
  const d=dist(p,q),away=toward(p,q);
  q.juke-=dt;q.leap=Math.max(0,q.leap-dt);q.vertical=q.leap>0?Math.sin(Math.PI*q.leap/.46)*.36:0;
  if(q.juke<=0){q.turn=(s.random()<.5?-1:1)*mix(.15,.95,s.random());q.juke=mix(.4,1.25,s.random());if(d<15&&s.random()<.4)q.leap=.46}
  const bias=avoid(s,q,q.yaw,9),edge=Math.max(Math.abs(q.x),Math.abs(q.z))>162,desired=edge?toward(q,{x:0,z:0}):angle(away+q.turn*(d<30?1:.3)+bias);
  const steerDelta=clamp(angle(desired-q.yaw),-2.6*dt,2.6*dt);q.yaw=angle(q.yaw+steerDelta);q.lean=mix(q.lean,-steerDelta/Math.max(dt,.001)*.28,1-Math.exp(-6*dt));q.speed=mix(q.speed,(d<55?15.5+s.stage*.58:9)*traction(s,q)*(q.stamina>.08?1:.78),1-Math.exp(-dt*2.1));
  q.stamina=clamp(q.stamina+dt*(d<38?-.021:.038),0,1);q.phase=(q.phase+dt*(.7+q.speed*.18))%1;move(s,q,dt);
  const gap=dist(p,q),aligned=Math.abs(angle(toward(p,q)-p.yaw))<.75;
  if(p.pounce>0&&gap<2.7&&aligned){s.captures++;s.split=s.elapsed-s.targetTime;s.score+=Math.max(100,Math.round(2000-s.split*15));emit(s,"capture",{split:s.split,captures:s.captures,x:q.x,z:q.z});p.pounce=0;p.speed*=.4;p.vertical=0;
   if(s.captures>=modes[s.mode].goal){s.status="won";emit(s,"finish")}else{s.stage=s.mode==="free"?1:s.stage+1;if(s.mode!=="endurance")p.stamina=clamp(p.stamina+.4,0,1);spawn(s)}}
  else if(gap>95){s.escape+=dt;if(s.escape>6){if(s.mode==="free"){emit(s,"escaped");spawn(s)}else{s.status="lost";emit(s,"escaped")}}}else s.escape=0;
  if(s.elapsed>=modes[s.mode].limit&&s.status==="running"){s.status="lost";emit(s,"timeout")}
  return s
 }
 function gait(speed,sprint=false,pounce=false){if(pounce)return {idle:0,walk:0,trot:0,run:0,jump:1,rate:1};const w=clamp(speed/3,0,1),t=clamp((speed-3)/5,0,1),r=clamp((speed-8)/6,0,1);return {idle:1-w,walk:w*(1-t),trot:w*t*(1-r),run:w*t*r,jump:0,rate:clamp(speed/12,.6,sprint?1.75:1.35)}}
 return {clamp,mix,angle,dist,toward,biomes,modes,rng,height,create,step,gait};
})();
export const {clamp,mix,angle,dist,toward,biomes,modes,rng,height,create,step,gait}=core;
