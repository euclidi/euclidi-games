(()=>{'use strict';
const asset=window.DOLL_ASSET, canvas=document.querySelector('#view'), status=document.querySelector('#status'), gl=canvas.getContext('webgl2',{antialias:true,alpha:false,preserveDrawingBuffer:true});if(!gl){status.textContent='WebGL2 unavailable';return;}
const v=(x=0,y=0,z=0)=>[x,y,z], add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,s)=>a.map(x=>x*s),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(...a),unit=a=>mul(a,1/Math.max(1e-9,len(a))),clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>add(a,mul(sub(b,a),t)),I=[0,0,0,1],qa=(axis,a)=>[...mul(unit(axis),Math.sin(a/2)),Math.cos(a/2)],qm=(a,b)=>{let x=a.slice(0,3),y=b.slice(0,3);return [...add(add(mul(x,b[3]),mul(y,a[3])),cross(x,y)),a[3]*b[3]-dot(x,y)]},qr=(q,p)=>{const u=q.slice(0,3),t=mul(cross(u,p),2);return add(p,add(mul(t,q[3]),cross(u,t)))},qbetween=(a,b)=>{a=unit(a);b=unit(b);const d=dot(a,b);if(d<-.9999)return qa(Math.abs(a[0])<.8?cross(a,[1,0,0]):cross(a,[0,1,0]),Math.PI);const q=[...cross(a,b),1+d],l=Math.hypot(...q);return q.map(x=>x/l)};
const parts=asset.parts, center=k=>parts[k].center.slice(), points=[], links=[], braces=[], partMap=new Map();
function pt(name,rest,mass,radius){const p={name,rest:rest.slice(),p:rest.slice(),prev:rest.slice(),inv:1/mass,r:radius,mass,target:rest.slice(),i:points.length};points.push(p);return p;}
function link(name,a,b,meshes,parent=null){const l={name,a,b,rest:sub(b.rest,a.rest),length:len(sub(b.rest,a.rest)),meshes,parent,q:I.slice(),pivot:a.rest.slice()};links.push(l);for(const m of meshes){if(!parts[m])throw Error('Missing mesh '+m);if(partMap.has(m))throw Error('Duplicate '+m);partMap.set(m,l);}return l;}
function brace(a,b,soft=.0){braces.push({a,b,length:len(sub(b.rest,a.rest)),soft});}
const pelvis=pt('pelvis',[0,1.015,.025],9,.14),waist=pt('waist',[0,1.13,.044],6,.11),chest=pt('chest',[0,1.31,.01],10,.13),neck=pt('neck',[0,1.48,.01],3,.07),head=pt('head',[0,1.65,0],4,.055);
const hipLink=link('pelvis',pelvis,waist,['hip']),waistLink=link('waist',waist,chest,['waist'],hipLink),chestLink=link('chest',chest,neck,['chest'],waistLink),headLink=link('head',neck,head,['head'],chestLink);brace(pelvis,chest,.00005);brace(waist,neck,.00005);
const limbs={};for(const s of ['L','R']){const k=s==='L'?-1:1, suf='_'+s, h=pt('hip'+s,[k*.105,.997,.02],3,.075),kn=pt('knee'+s,center('knee'+suf),3,.044),an=pt('ankle'+s,[k*.066,.125,-.027],1.3,.085),toe=pt('toe'+s,[k*.060,.048,.091],.8,.048),sh=pt('shoulder'+s,center('shoulder'+suf),2,.055),el=pt('elbow'+s,center('elbow'+suf),1.5,.042),wr=pt('wrist'+s,center('forearmKnot'+suf),.6,.024),ha=pt('hand'+s,[k*.236,.809,-.126],.5,.036);
const hipSide=link('hipAnchor'+s,pelvis,h,[],hipLink),th=link('thigh'+s,h,kn,['tight'+suf],hipSide),ca=link('calf'+s,kn,an,['knee'+suf,'calf'+suf],th),fo=link('foot'+s,an,toe,['foot'+suf],ca),cl=link('clavicle'+s,chest,sh,['clavicleKnot'+suf],chestLink),up=link('upperArm'+s,sh,el,['shoulder'+suf,'upperArm'+suf],cl),fr=link('foreArm'+s,el,wr,['elbow'+suf,'foreArm'+suf],up),pa=link('palm'+s,wr,ha,['forearmKnot'+suf,'palm'+suf],fr);
brace(h,waist);brace(sh,neck);brace(sh,waist);brace(h,chest,.0001);
const fingers=[];for(const f of ['thumb','index','middle','ring','pinky']){const knot=f==='thumb'?'thunbKnot':f+'Knot',mid=f==='index'?'inderMid':f+'Mid',root=center(f+'Root'+suf),middle=center(mid+suf),tip=center(f+'Tip'+suf),base=pt(f+'Base'+s,center(knot+suf),.09,.005),j1=pt(f+'J1'+s,mix(root,middle,.55),.055,.0045),j2=pt(f+'J2'+s,mix(middle,tip,.52),.04,.004),end=pt(f+'End'+s,add(tip,mul(unit(sub(tip,middle)),.009)),.035,.004);
const a=link(f+'Anchor'+s,ha,base,[],pa);brace(wr,base);const b=link(f+'1'+s,base,j1,[knot+suf,f+'Root'+suf],a),c=link(f+'2'+s,j1,j2,[mid+suf],b),d=link(f+'3'+s,j2,end,[f+'Tip'+suf],c);fingers.push({base,j1,j2,end,b,c,d});}
limbs[s]={h,kn,an,toe,sh,el,wr,ha,th,ca,fo,up,fr,pa,fingers};}
brace(limbs.L.h,limbs.R.h);brace(limbs.L.sh,limbs.R.sh);brace(limbs.L.h,limbs.R.sh);brace(limbs.R.h,limbs.L.sh);if(partMap.size!==Object.keys(parts).length)throw Error('Unmapped source meshes');
// All rigid links have one exact length constraint. Additional cross braces stabilize torso and palm.
// Scale the authored point masses to a 68 kg (150 lb) humanoid without changing their ratios.
const totalAuthoredMass=points.reduce((sum,p)=>sum+p.mass,0);
for(const p of points){p.mass*=68/totalAuthoredMass;p.inv=1/p.mass;}
// Relative axial rotation adds a physical inertia degree of freedom to major shells.
// Endpoint masses still supply bending inertia. This is a reduced articulated model,
// not a replacement six-DOF rigid-body engine.
const axial=links.filter(l=>l.meshes.length&&/^(head|thigh|calf|foot|upperArm|foreArm|palm)/.test(l.name));
for(const l of axial){
 const axis=unit(l.rest);let radius2=0;for(const name of l.meshes){const m=parts[name];const h=mul(sub(m.max,m.min),.5);radius2=Math.max(radius2,h.reduce((a,x,i)=>a+x*x*(1-axis[i]*axis[i]),0));}
 l.inertia=Math.max(.001,.25*(l.a.mass+l.b.mass)*radius2);l.roll=0;l.prevRoll=0;
 l.rollLimit=/^(foot|palm)/.test(l.name)?.42:/^head/.test(l.name)?.60:.85;
}
const constraints=links.map(l=>({a:l.a,b:l.b,length:l.length,soft:0})).concat(braces),adj=new Set(constraints.map(c=>[Math.min(c.a.i,c.b.i),Math.max(c.a.i,c.b.i)].join(':')));
let active=true,paused=false,gravity=9.81,phase=0,heading=0,rootX=0,goal=null,walkSpeed=0,stun=0,simTime=0,grabs=new Map(),last=0,acc=0,steps=0,taps=0,walkRequests=0,releaseCount=0,mode='idle',camX=0,frameCount=0,autoAt=4,autoDir=1,settled=0,assist=1,recoverTime=0,fallTime=0,peakRebound=0,landedY=null,recoveryStage='none',stageAge=0,recoveryAttempts=0,proxyPenetration=0,unsupportedRise=0,recoveryForward=null,retryRecovery=false,stance={},gaitSlip=0,stanceSamples=0;const DT=1/120;let viewW=3,viewH=2.25;const pitch=.12;
function baseTransform(p){return add(qr(qa([0,1,0],heading),p),[rootX,0,0]);}
function reset(){for(const l of axial){l.roll=l.prevRoll=0;}for(const p of points){p.p=p.rest.slice();p.prev=p.rest.slice();p.target=p.rest.slice();}active=true;paused=false;phase=0;heading=0;rootX=0;goal=null;walkSpeed=0;stun=0;simTime=0;steps=0;taps=0;walkRequests=0;releaseCount=0;mode='idle';autoAt=4;autoDir=1;settled=0;assist=1;recoverTime=0;fallTime=0;peakRebound=0;landedY=null;recoveryStage='none';stageAge=0;recoveryAttempts=0;proxyPenetration=0;surfaceDepth=0;maxSurfaceDepth=0;sweptHits=0;unsupportedRise=0;recoveryForward=null;retryRecovery=false;stance={};gaitSlip=0;stanceSamples=0;grabs.clear();camX=0;updateButtons();}
function updateButtons(){document.querySelector('#active').setAttribute('aria-pressed',String(active));document.querySelector('#active').textContent=active?'Active':'Limp';document.querySelector('#pause').setAttribute('aria-pressed',String(paused));document.querySelector('#pause').textContent=paused?'Resume':'Pause';}
function ik(a,b,l1,l2,forward){const delta=sub(b,a),d=clamp(len(delta),.015,l1+l2-.0005),u=unit(delta),along=(l1*l1-l2*l2+d*d)/(2*d),off=Math.sqrt(Math.max(0,l1*l1-along*along)),bend=unit(sub(forward,mul(u,dot(forward,u))));return add(a,add(mul(u,along),mul(bend,off)));}
function targets(dt){
 const moving=goal!==null&&Math.abs(goal-rootX)>.055;
 const desiredHeading=moving?(goal>rootX?Math.PI/2:-Math.PI/2):heading;
 const turn=Math.atan2(Math.sin(desiredHeading-heading),Math.cos(desiredHeading-heading));
 heading+=clamp(turn,-dt*1.65,dt*1.65);
 const desired=moving&&Math.abs(turn)<.40?Math.sign(goal-rootX)*Math.min(.40,Math.abs(goal-rootX)*1.8):0;
 walkSpeed+=(desired-walkSpeed)*Math.min(1,dt*3.5);
 rootX=clamp(clamp(rootX+walkSpeed*dt,pelvis.p[0]-.11,pelvis.p[0]+.11),-1.8,1.8);
 if(!moving&&Math.abs(walkSpeed)<.025){goal=null;walkSpeed=0;}
 const movingWeight=clamp(Math.abs(walkSpeed)/.40,0,1),turnWeight=clamp(Math.abs(turn)*.8,0,1),blend=Math.max(movingWeight,turnWeight*.6);
 if(blend>.04)phase=(phase+dt*(.76+.10*movingWeight))%1;
 const yaw=qa([0,1,0],heading),fwd=qr(yaw,[0,0,1]),side=qr(yaw,[1,0,0]),bob=-.024*blend*(.5+.5*Math.cos(phase*4*Math.PI));
 for(const p of points)p.target=add(baseTransform(p.rest),add([0,bob,0],mul(side,.025*blend*Math.sin(phase*2*Math.PI))));
 for(const [s,L] of Object.entries(limbs)){
  const ph=(phase+(s==='L'?0:.5))%1,duty=.64,sign=s==='L'?-1:1,planted=ph<duty,st=stance[s]||(stance[s]={plant:null,swing:null,was:null});
  const stepLen=Math.abs(walkSpeed)/.86,nominal=baseTransform(L.an.rest),next=add(nominal,mul(fwd,stepLen*.35));
  next[1]=L.an.rest[1];
  if(blend<.04){st.plant=null;st.swing=null;st.was=null;L.an.target=nominal;}
  else if(planted){
   if(!st.plant||st.was!==true)st.plant=[L.an.p[0],L.an.rest[1],L.an.p[2]];
   L.an.target=st.plant.slice();gaitSlip+=Math.hypot(L.an.p[0]-L.an.prev[0],L.an.p[2]-L.an.prev[2]);stanceSamples++;
  }else{
   if(!st.swing||st.was!==false)st.swing=L.an.p.slice();
   const u=clamp((ph-duty)/(1-duty),0,1),e=u*u*(3-2*u);
   L.an.target=mix(st.swing,next,e);L.an.target[1]=L.an.rest[1]+.085*Math.sin(Math.PI*u)*blend;
  }
  st.was=planted;
  const delta=sub(L.an.target,L.h.target),reach=L.th.length+L.ca.length-.004;
  if(len(delta)>reach)L.an.target=add(L.h.target,mul(unit(delta),reach));
  L.toe.target=add(L.an.target,qr(yaw,sub(L.toe.rest,L.an.rest)));
  L.kn.target=blend>.02?ik(L.h.target,L.an.target,L.th.length,L.ca.length,fwd):baseTransform(L.kn.rest);
  const swing=qa([1,0,0],Math.sin(ph*Math.PI*2)*.20*movingWeight),armQ=qm(yaw,swing);
  L.el.target=add(L.sh.target,qr(armQ,sub(L.el.rest,L.sh.rest)));L.wr.target=add(L.el.target,qr(armQ,sub(L.wr.rest,L.el.rest)));L.ha.target=add(L.wr.target,qr(armQ,sub(L.ha.rest,L.wr.rest)));
  for(const F of L.fingers)for(const p of [F.base,F.j1,F.j2,F.end])p.target=add(L.wr.target,qr(armQ,sub(p.rest,L.wr.rest)));
 }
}
function solve(c){const d=sub(c.b.p,c.a.p),l=len(d);if(l<1e-8)return;const w=c.a.inv+c.b.inv,alpha=c.soft/(DT*DT),r=(l-c.length)/(w+alpha);const a=mul(d,r/l);c.a.p=add(c.a.p,mul(a,c.a.inv));c.b.p=sub(c.b.p,mul(a,c.b.inv));}
function angleLimit(a,b,c,max){const x=sub(a.p,b.p),y=sub(c.p,b.p),lx=len(x),ly=len(y);if(lx<1e-6||ly<1e-6)return;const angle=Math.acos(clamp(dot(x,y)/(lx*ly),-1,1)),min=Math.PI-max;if(angle>=min)return;const axis=unit(cross(x,y));if(len(axis)<.1)return;const desired=qr(qa(axis,min-angle),y),delta=sub(desired,y);const w=a.inv+c.inv,correction=mul(delta,.45/w);c.p=add(c.p,mul(correction,c.inv));a.p=sub(a.p,mul(correction,a.inv));}
function collision(p){const y=clamp(p.p[1],p.r,2.5-p.r);if(y!==p.p[1]){if(y===p.r)p.contact=true;else p.ceilingContact=true;p.p[1]=y;}for(const [i,limit] of [[0,2.4],[2,.82]]){const x=clamp(p.p[i],-limit+p.r,limit-p.r);if(x!==p.p[i]){p.p[i]=x;p.wallContact[i]=Math.sign(x);}}}
// Project contacts during constraint iterations, then remove the artificial velocity ONCE.
function finishContact(p){
 const vel=sub(p.p,p.prev);
 // Projection must not become an artificial separating impulse. Preserve only
 // genuine pre-projection outward motion; clamp inward motion to zero.
 if(p.contact){const incoming=p.predictedVelocity||v();vel[1]=clamp(vel[1],0,Math.max(0,incoming[1]));
  const tangent=Math.hypot(vel[0],vel[2]),budget=.72*(Math.max(0,-incoming[1])+gravity*DT*DT);
  const friction=Math.max(0,1-budget/Math.max(1e-8,tangent));vel[0]*=friction;vel[2]*=friction;}
 if(p.ceilingContact)vel[1]=clamp(vel[1],Math.min(0,(p.predictedVelocity||v())[1]),0);
 for(const i of [0,2])if(p.wallContact[i]){const sign=p.wallContact[i],pre=(p.predictedVelocity||v())[i];vel[i]=sign*clamp(sign*vel[i],Math.min(0,sign*pre),0);}
 p.prev=sub(p.p,vel);
}
const major=points.filter(p=>p.mass>.25);
// Rest-space fitted samples cover the actual shell rather than just joint centers.
// Connected/rest-overlapping shapes are excluded; nonadjacent shells collide.
const proxies=[];
for(const l of links){if(!l.meshes.length||l.a.mass<.25)continue;
 for(const name of l.meshes){const m=parts[name];if(!m.min||!m.max)continue;
 const half=mul(sub(m.max,m.min),.5),mid=mix(m.min,m.max,.5),axis=half.indexOf(Math.max(...half)),other=half.filter((_,i)=>i!==axis),r=Math.max(.009,Math.min(...other)*.88);
 const count=clamp(Math.ceil(half[axis]/r)+1,1,6);
 for(let j=0;j<count;j++){const rest=mid.slice();rest[axis]+=(count===1?0:(j/(count-1)*2-1)*Math.max(0,half[axis]-r));const t=clamp(dot(sub(rest,l.a.rest),l.rest)/Math.max(1e-8,l.length*l.length),0,1);proxies.push({l,rest,t,r,world:rest.slice()});}
 }}
const proxyPairs=[];for(let i=0;i<proxies.length;i++)for(let j=i+1;j<proxies.length;j++){const a=proxies[i],b=proxies[j];if(a.l===b.l||a.l.a===b.l.a||a.l.a===b.l.b||a.l.b===b.l.a||a.l.b===b.l.b)continue;if(len(sub(a.rest,b.rest))<(a.r+b.r)*1.10)continue;proxyPairs.push([a,b]);}
function proxyWorld(p){return add(p.l.a.p,qr(p.l.q,sub(p.rest,p.l.pivot)));}
function angularGradient(p,n){const l=p.l;if(!l.inertia)return 0;return dot(n,cross(unit(sub(l.b.p,l.a.p)),sub(proxyWorld(p),l.a.p)));}
function proxyWeight(p,n){const g=n?angularGradient(p,n):0;return p.l.a.inv*(1-p.t)**2+p.l.b.inv*p.t**2+(p.l.inertia?g*g/p.l.inertia:0);}
function proxyMove(p,d){const l=p.l;l.a.p=add(l.a.p,mul(d,l.a.inv*(1-p.t)));l.b.p=add(l.b.p,mul(d,l.b.inv*p.t));
 if(l.inertia){const torque=angularGradient(p,d)/l.inertia;l.roll=clamp(l.roll+clamp(torque,-.035,.035),-l.rollLimit,l.rollLimit);}
}
// Real authored vertex extrema sampled once in 26 local directions; shell
// contacts use these alongside spheres. No box is drawn over the original art.
const dirs=[];for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++)if(x||y||z)dirs.push([x,y,z]);
const surfaces=[];
for(const l of links){if(!l.meshes.length)continue;const sample=new Map();for(const name of l.meshes){
 const m=parts[name],a=decode(m.v,Float32Array),best=dirs.map(()=>({score:-Infinity,p:null}));
 for(let i=0;i<a.length;i+=6){const x=a[i],y=a[i+1],z=a[i+2];for(let j=0;j<dirs.length;j++){const d=dirs[j],score=x*d[0]+y*d[1]+z*d[2];if(score>best[j].score)best[j]={score,p:[x,y,z]};}}
 for(const b of best)if(b.p){const rest=b.p,key=rest.map(x=>x.toFixed(5)).join(',');sample.set(key,{l,rest,t:clamp(dot(sub(rest,l.a.rest),l.rest)/Math.max(1e-8,l.length*l.length),0,1)});}
 }const samples=[...sample.values()];surfaces.push({l,samples,radius:Math.max(...samples.map(p=>len(sub(p.rest,l.a.rest))))});}
let surfaceDepth=0,sweptHits=0,maxSurfaceDepth=0;
function surfaceContacts(measure=false){let peak=0;for(const group of surfaces){const a=group.l.a.p,r=group.radius;if(a[1]>r&&a[1]<2.5-r&&Math.abs(a[0])<2.4-r&&Math.abs(a[2])<.82-r)continue;const limits=[[-2.4,2.4],[0,2.5],[-.82,.82]],deep=Array.from({length:6},()=>({depth:0}));
 for(const p of group.samples){const q=proxyWorld(p);for(let i=0;i<3;i++){const lo=limits[i][0]-q[i],hi=q[i]-limits[i][1];if(lo>deep[2*i].depth)deep[2*i]={depth:lo,p,i,sign:1};if(hi>deep[2*i+1].depth)deep[2*i+1]={depth:hi,p,i,sign:-1};}}
 for(const h of deep){if(h.depth<=0)continue;peak=Math.max(peak,h.depth);if(measure)continue;const n=v();n[h.i]=h.sign;const weight=proxyWeight(h.p,n);if(weight<1e-9)continue;proxyMove(h.p,mul(n,Math.min(h.depth,.045)/weight));for(const node of [group.l.a,group.l.b]){if(h.i===1){if(h.sign>0)node.contact=true;else node.ceilingContact=true;}else node.wallContact[h.i]=-h.sign;}}
 }if(measure){surfaceDepth=peak;maxSurfaceDepth=Math.max(maxSurfaceDepth,peak);}}

function shellCollision(sweep=false){
 orientations();for(const p of proxies)p.world=proxyWorld(p);
 for(const p of proxies){
  
  const low=[-2.4+p.r,p.r,-.82+p.r],high=[2.4-p.r,2.5-p.r,.82-p.r];
  for(let i=0;i<3;i++){const x=p.world[i],next=clamp(x,low[i],high[i]),delta=next-x;if(!delta)continue;
   const n=v();n[i]=Math.sign(delta);const w=proxyWeight(p,n);if(w<1e-9)continue;const correction=mul(n,Math.min(Math.abs(delta),.06)/w);proxyMove(p,correction);
   for(const n of [p.l.a,p.l.b]){if(i===1){if(delta>0)n.contact=true;else n.ceilingContact=true;}else n.wallContact[i]=-Math.sign(delta);}
  }
 }
 for(const [a,b] of proxyPairs){
  const dx=b.world[0]-a.world[0],dy=b.world[1]-a.world[1],dz=b.world[2]-a.world[2],radius=a.r+b.r;
  const dist2=dx*dx+dy*dy+dz*dz;
  if(dist2>=radius*radius){
   if(!sweep||!a.oldWorld||!b.oldWorld)continue;
   // Cheap relative swept AABB rejection avoids quadratic work on far pairs.
   const ox=b.oldWorld[0]-a.oldWorld[0],oy=b.oldWorld[1]-a.oldWorld[1],oz=b.oldWorld[2]-a.oldWorld[2];
   if((ox>radius&&dx>radius)||(ox<-radius&&dx<-radius)||(oy>radius&&dy>radius)||(oy<-radius&&dy<-radius)||(oz>radius&&dz>radius)||(oz<-radius&&dz<-radius))continue;
  }
  const d=[dx,dy,dz],dist=Math.sqrt(dist2);let depth=radius-dist,normal=dist>1e-7?mul(d,1/dist):unit(sub(b.rest,a.rest));
  // Swept relative sphere collision. A separated pair that crosses during
  // this substep is restored to the entry side instead of the exit side.
  if(sweep&&a.oldWorld&&b.oldWorld){const old=sub(b.oldWorld,a.oldWorld),vel=sub(d,old),A=dot(vel,vel),B=dot(old,vel),C=dot(old,old)-radius*radius;
   if(C>0&&A>1e-10&&B<0&&B*B-A*C>=0){const t=(-B-Math.sqrt(B*B-A*C))/A;if(t>=0&&t<=1){const n=unit(add(old,mul(vel,t))),crossing=radius-dot(d,n);if(crossing>depth+.0001){normal=n;depth=crossing;sweptHits++;}}}}
  if(depth<=0)continue;const weight=proxyWeight(a,normal)+proxyWeight(b,normal);if(weight<1e-9)continue;
  const f=mul(normal,Math.min(depth,.05)/weight);proxyMove(a,mul(f,-1));proxyMove(b,f);
 }
 orientations();surfaceContacts();
}
function measureShell(){orientations();for(const p of proxies)p.world=proxyWorld(p);let depth=0;for(const p of proxies)depth=Math.max(depth,p.r-p.world[1],p.world[1]+p.r-2.5,Math.abs(p.world[0])+p.r-2.4,Math.abs(p.world[2])+p.r-.82);for(const [a,b] of proxyPairs)depth=Math.max(depth,a.r+b.r-len(sub(a.world,b.world)));proxyPenetration=Math.max(0,depth);surfaceContacts(true);}
const floorTouch=p=>p.contact||p.p[1]<p.r+.025;
const supports=()=>Object.values(limbs).flatMap(L=>[L.ha,L.wr,L.kn,L.toe,L.an]).filter(floorTouch);
const massCenter=()=>{let sum=v(),m=0;for(const p of points){sum=add(sum,mul(p.p,p.mass));m+=p.mass;}return mul(sum,1/m);};
// Internal actuator distances. Each correction is an equal/opposite central
// impulse analogue, so it cannot directly translate the center of mass.
const motors=[];function motor(a,b,goal,force){const d=sub(b.p,a.p),l=len(d);if(l<1e-7)return;const w=a.inv+b.inv,dl=clamp((l-goal)/w,-force*DT*DT,force*DT*DT),f=mul(d,dl/l);a.p=add(a.p,mul(f,a.inv));b.p=sub(b.p,mul(f,b.inv));}
// A contact-conditioned internal drive acts on two masses equally and oppositely.
// It is a reduced point-mass approximation of a muscle/joint reaction, not a world-space pose spring.
function drivePair(a,b,delta,force){const err=sub(delta,sub(b.p,a.p)),w=a.inv+b.inv,n=len(err);if(n<1e-6)return;const f=mul(err,Math.min(.055/w,force*DT*DT/n));a.p=sub(a.p,mul(f,a.inv));b.p=add(b.p,mul(f,b.inv));}
function recoveryMotors(){
 const s=Object.values(limbs),up=unit(sub(chest.p,pelvis.p)),com=massCenter(),support=supports();
 // First flex elbows/knees and bring feet beneath the hips. Then extend
 // against existing floor contact; no absolute position or height targets.
 for(const L of s){
 const kneeRest=len(sub(L.h.rest,L.an.rest)),elbowRest=len(sub(L.sh.rest,L.wr.rest)),arm=L.up.length+L.fr.length,leg=L.th.length+L.ca.length;
 const tuck=recoveryStage==='tuck'||recoveryStage==='sit',bracePhase=recoveryStage==='brace',rise=recoveryStage==='rise';
 motor(L.h,L.an,tuck?leg*.57:bracePhase?leg*.64:rise?leg*.93:kneeRest,220);
 motor(L.sh,L.wr,tuck?arm*.60:bracePhase?arm*.91:elbowRest,95);
 motor(pelvis,L.wr,tuck?.34:bracePhase?.41:len(sub(pelvis.rest,L.wr.rest)),110);
 motor(chest,L.kn,tuck?.49:bracePhase?.61:len(sub(chest.rest,L.kn.rest)),135);
 motor(L.h,L.toe,tuck?leg*.58:bracePhase?leg*.68:len(sub(L.h.rest,L.toe.rest)),170);
 // Cross-body constraints resist limb crossing while keeping a free root.
 const O=L===s[0]?s[1]:s[0];motor(O.h,L.an,Math.hypot(tuck?leg*.57:bracePhase?leg*.64:leg*.95,.20),85);
 }
 const horizontal=unit([up[0],0,up[2]]),forward=recoveryForward||(len(horizontal)>.1?mul(horizontal,-1):[Math.sin(heading),0,Math.cos(heading)]);
 const side=unit(cross([0,1,0],forward)),feet=s.filter(L=>floorTouch(L.toe)||floorTouch(L.an));
 // Sit up from the fallen orientation by flexing at the supported hip.
 if((recoveryStage==='tuck'||recoveryStage==='sit')&&floorTouch(pelvis)){
   drivePair(pelvis,chest,add(mul(forward,-.08),[0,.28,0]),420);
   drivePair(chest,neck,[0,.16,0],85);
   if(recoveryForward&&recoveryStage==='sit'){for(const [i,L] of s.entries())drivePair(pelvis,L.an,add(add(mul(side,i===0?-.12:.12),mul(forward,.28)),[0,-.08,0]),100);}
 }
 if(recoveryStage==='brace'||recoveryStage==='rise'||recoveryStage==='balance'){
   for(const [i,L] of s.entries()){
     const sign=i===0?-1:1,ankle=L.an;
     // Draw the feet under the hips by internal hip/knee effort, not by a floor anchor.
     if(recoveryStage==='brace')drivePair(pelvis,ankle,add(add(mul(side,sign*.12),mul(forward,.11)),[0,-.30,0]),125);
     if(feet.includes(L)){
       const crouch=recoveryStage==='brace',desired=add(add(mul(side,-sign*.12),mul(forward,-.07)),[0,crouch?.36:.88,0]);
       drivePair(ankle,pelvis,desired,crouch?230:450);
     }
     if(floorTouch(L.ha)&&recoveryStage==='brace')drivePair(L.ha,L.sh,[0,.32,0],125);
   }
   drivePair(pelvis,chest,[0,.29,0],210);
   drivePair(chest,neck,[0,.16,0],80);
 }
 if(recoveryStage==='rise'||recoveryStage==='balance'){for(const L of s){motor(L.sh,L.an,len(sub(L.sh.rest,L.an.rest)),175);motor(pelvis,L.sh,len(sub(pelvis.rest,L.sh.rest)),130);}}
}
function recoveryDecision(dt,upright,speed){
 stageAge+=dt;const support=supports(),feet=Object.values(limbs).filter(L=>floorTouch(L.toe)||floorTouch(L.an)),hands=Object.values(limbs).filter(L=>floorTouch(L.ha)||floorTouch(L.wr)),knees=Object.values(limbs).filter(L=>floorTouch(L.kn)),com=massCenter();
 if(recoveryStage==='tuck'&&stageAge>.75){recoveryStage='sit';stageAge=0;}
 else if(recoveryStage==='sit'&&stageAge>.35&&chest.p[1]>pelvis.p[1]+.14){recoveryStage='brace';stageAge=0;}
 else if(recoveryStage==='brace'&&stageAge>.55&&feet.length&&pelvis.p[1]>.30&&chest.p[1]>pelvis.p[1]+.12){recoveryStage='rise';stageAge=0;}
 else if(recoveryStage==='rise'&&upright&&feet.length&&speed<.55){recoveryStage='balance';stageAge=0;}
 else if(recoveryStage==='balance'&&stageAge>.40&&upright&&feet.length&&speed<.45){mode='idle';assist=0;rootX=clamp(pelvis.p[0],-1.8,1.8);autoAt=simTime+2;recoveryStage='none';retryRecovery=false;stance={};orientations();const front=qr(chestLink.q,[0,0,1]);if(Math.hypot(front[0],front[2])>.2)heading=Math.atan2(front[0],front[2]);}
 if(mode==='recover'&&(stageAge>4.5||recoverTime>14)){mode='limp';assist=0;settled=0;stun=simTime+1;recoveryStage='none';retryRecovery=!retryRecovery;}
}
function selfCollision(){for(let i=0;i<major.length;i++)for(let j=i+1;j<major.length;j++){const a=major[i],b=major[j];if(adj.has([Math.min(a.i,b.i),Math.max(a.i,b.i)].join(':')))continue;if(len(sub(a.rest,b.rest))<(a.r+b.r)*1.05)continue;const d=sub(b.p,a.p),l=len(d),r=(a.r+b.r)*.87;if(l<r&&l>1e-6){const f=mul(d,(r-l)/(l*(a.inv+b.inv)));a.p=sub(a.p,mul(f,a.inv));b.p=add(b.p,mul(f,b.inv));}}}
function step(){
 simTime+=DT;steps++;orientations();for(const p of proxies)p.oldWorld=proxyWorld(p);
 const held=grabs.size>0,enabled=active&&!held&&simTime>=stun&&gravity>5;
 const upright=unit(sub(chest.p,pelvis.p))[1]>.62&&pelvis.p[1]>.72;
 const speed=Math.sqrt(major.reduce((sum,p)=>sum+p.mass*(len(sub(p.p,p.prev))/DT)**2,0)/major.reduce((sum,p)=>sum+p.mass,0));
 const grounded=major.some(p=>p.contact||p.p[1]<=p.r+.012),footed=[limbs.L,limbs.R].some(L=>L.toe.contact||L.an.contact||L.toe.p[1]<=L.toe.r+.012);
 if(!enabled||(!upright&&mode!=='recover')||(!grounded&&!footed&&mode!=='recover')||speed>2.5&&mode!=='recover'){
  if(mode!=='limp'&&mode!=='held'){fallTime=simTime;landedY=null;}
  if(mode!=='limp'||!enabled)settled=0;stance={};mode=held?'held':'limp';assist=0;recoverTime=0;goal=null;walkSpeed=0;
 }
 if(mode==='held'&&!held){mode='limp';settled=0;}
 if(mode==='limp'&&grounded){if(landedY===null)landedY=pelvis.p[1];else peakRebound=Math.max(peakRebound,pelvis.p[1]-landedY);}
 if(mode==='limp'&&enabled){settled=grounded&&speed<.32?settled+DT:0;if(settled>.85){rootX=clamp(pelvis.p[0],-1.8,1.8);mode='recover';recoverTime=0;assist=0;landedY=null;recoveryStage='tuck';stageAge=0;recoveryAttempts++;orientations();const front=qr(chestLink.q,[0,0,1]),horizontal=[front[0],0,front[2]],axis=unit(sub(chest.p,pelvis.p));recoveryForward=retryRecovery?(len(horizontal)>.45?unit(horizontal):unit([-axis[0],0,-axis[2]])):null;if(recoveryForward&&len(recoveryForward)<.1)recoveryForward=[0,0,1];}}
 const recovering=mode==='recover';
 const powered=enabled&&(recovering||mode!=='limp'&&mode!=='held');
 if(powered){
  if(recovering){recoverTime+=DT;assist=0;recoveryDecision(DT,upright,speed);}
  else{assist=Math.min(1,assist+DT);if(goal===null&&simTime>autoAt){goal=clamp(rootX+autoDir*.65,-1.65,1.65);if(Math.abs(goal-rootX)<.2){autoDir*=-1;goal=clamp(rootX+autoDir*.65,-1.65,1.65);}autoAt=simTime+6;}targets(DT);mode=Math.abs(walkSpeed)>.05?'walk':'idle';}
 }
 for(const l of axial){const velocity=(l.roll-l.prevRoll)*Math.exp(-(powered?9:2.2)*DT);l.prevRoll=l.roll;l.roll=clamp(l.roll+velocity-(powered?l.roll*DT*2:0),-l.rollLimit,l.rollLimit);}
 for(const p of points){
  p.contact=false;p.ceilingContact=false;p.wallContact={};
  const d=mul(sub(p.p,p.prev),Math.exp(-(powered?5.5:1.1)*DT));
  p.prev=p.p.slice();p.predictedVelocity=add(d,[0,-gravity*DT*DT,0]);p.p=add(p.p,p.predictedVelocity);
  // Grounded-only balance assist; never hold a detached body in midair.
  if(powered&&!recovering&&assist>0&&footed){const err=sub(p.target,p.p),max=p.mass<.1?.0035:.005;
   p.p=add(p.p,mul(err,assist*Math.min(.065,max/Math.max(.00001,len(err)))));}
 }
 // The pointer applies a finite damped force once per timestep, not a position
 // teleport repeated on every solver iteration. Multiple grips share the budget.
 orientations();
 for(const g of grabs.values()){const a=g.anchor,pos=proxyWorld(a),err=sub(g.target,pos);
  const vel=g.lastAnchor?mul(sub(pos,g.lastAnchor),1/DT):v();g.lastAnchor=pos;
  const targetVelocity=performance.now()-g.lastMove<95?g.velocity:v();
  const force=mul(add(mul(err,140),mul(sub(targetVelocity,vel),15)),Math.max(2.8,(a.l.a.mass+a.l.b.mass)*.5));
  const limit=950/Math.max(1,grabs.size),f=mul(force,Math.min(1,limit/Math.max(1e-8,len(force))));
  proxyMove(a,mul(f,DT*DT));
 }
 for(let n=0;n<18;n++){for(const c of constraints)solve(c);for(const L of Object.values(limbs)){angleLimit(L.h,L.kn,L.an,2.40);angleLimit(L.sh,L.el,L.wr,2.50);for(const F of L.fingers){angleLimit(F.base,F.j1,F.j2,1.65);angleLimit(F.j1,F.j2,F.end,1.40);}}if(recovering&&mode==='recover'&&n%3===0)recoveryMotors();if(n%2===0||n===17){selfCollision();shellCollision(n===0);}for(const p of points)collision(p);}
 for(const p of points)finishContact(p);for(const l of axial){if(Math.abs(l.roll)>=l.rollLimit-1e-6)l.prevRoll=l.roll;else l.prevRoll=l.roll-clamp(l.roll-l.prevRoll,-.045,.045);}if(steps%12===0)measureShell();
}
function frameQ(restUp,restSide,up,side){const q=qbetween(restUp,up),axis=unit(up),a=qr(q,restSide),x=unit(sub(a,mul(axis,dot(a,axis)))),y=unit(sub(side,mul(axis,dot(side,axis))));if(len(x)<.5||len(y)<.5)return q;return qm(qa(axis,Math.atan2(dot(axis,cross(x,y)),dot(x,y))),q);}
function orientations(){for(const l of links){const parent=l.parent?.q||I,expected=qr(parent,l.rest),now=sub(l.b.p,l.a.p);if(l===hipLink||l===waistLink||l===chestLink){const a=l===hipLink?limbs.L.h:limbs.L.sh,b=l===hipLink?limbs.R.h:limbs.R.sh;l.q=frameQ(l.rest,sub(b.rest,a.rest),now,sub(b.p,a.p));}else{l.q=qm(qbetween(expected,now),parent);if(l.inertia)l.q=qm(qa(unit(now),l.roll),l.q);}}}
function decode(s,T){const a=atob(s),b=new Uint8Array(a.length);for(let i=0;i<a.length;i++)b[i]=a.charCodeAt(i);return new T(b.buffer);}
const vs=`#version 300 es
precision highp float;in vec3 aPos;in vec3 aNormal;uniform vec4 uQ;uniform vec3 uPivot,uAnchor;uniform vec4 uCam;uniform float uPitch,uShadow;out vec3 n;out vec3 w;vec3 rot(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}void main(){w=rot(uQ,aPos-uPivot)+uAnchor;n=rot(uQ,aNormal);if(uShadow>0.5){w.x+=w.y*.42;w.z-=w.y*.52;w.y=.003;}float c=cos(uPitch),s=sin(uPitch);vec3 p=w-vec3(uCam.z,uCam.w,0.);gl_Position=vec4(2.*p.x/uCam.x,2.*(p.y*c-p.z*s)/uCam.y,-(p.z*c+p.y*s)/10.,1.);}`;
const fs=`#version 300 es
precision highp float;in vec3 n;in vec3 w;uniform vec3 uColor;uniform float uShadow;out vec4 outColor;void main(){if(uShadow>.5){outColor=vec4(.09,.09,.09,.095);return;}vec3 N=normalize(n),L=normalize(vec3(-.55,.85,.72));float d=max(0.,dot(N,L)),rim=max(0.,dot(N,normalize(vec3(.5,.1,-1.))));float sp=pow(max(0.,dot(N,normalize(L+vec3(0.,.12,1.)))),35.);vec3 rgb=uColor*(.42+.67*d+.13*rim)+.09*sp;outColor=vec4(rgb,1.);}`;
function shader(type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}const prog=gl.createProgram();gl.attachShader(prog,shader(gl.VERTEX_SHADER,vs));gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);const loc=Object.fromEntries(['uQ','uPivot','uAnchor','uCam','uPitch','uColor','uShadow'].map(x=>[x,gl.getUniformLocation(prog,x)])),ap=gl.getAttribLocation(prog,'aPos'),an=gl.getAttribLocation(prog,'aNormal');
function mesh(vert,idx){const vao=gl.createVertexArray();gl.bindVertexArray(vao);const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,vert,gl.STATIC_DRAW);gl.enableVertexAttribArray(ap);gl.vertexAttribPointer(ap,3,gl.FLOAT,false,24,0);gl.enableVertexAttribArray(an);gl.vertexAttribPointer(an,3,gl.FLOAT,false,24,12);const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx,gl.STATIC_DRAW);return {vao,count:idx.length};}
const drawParts=Object.entries(parts).map(([key,p])=>({key,l:partMap.get(key),mesh:mesh(decode(p.v,Float32Array),decode(p.i,Uint16Array))}));const quad=(a,b,c,d,n)=>mesh(new Float32Array([a,b,c,d].flatMap(p=>[...p,...n])),new Uint16Array([0,1,2,0,2,3]));const floor=quad([-2.4,0,-.9],[2.4,0,-.9],[2.4,0,.9],[-2.4,0,.9],[0,1,0]),wall=quad([-2.4,0,-.9],[2.4,0,-.9],[2.4,2.5,-.9],[-2.4,2.5,-.9],[0,0,1]);
function draw(m,q,p,a,color,shadow=0){gl.uniform4fv(loc.uQ,q);gl.uniform3fv(loc.uPivot,p);gl.uniform3fv(loc.uAnchor,a);gl.uniform3fv(loc.uColor,color);gl.uniform1f(loc.uShadow,shadow);gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,m.count,gl.UNSIGNED_SHORT,0);}
function resize(){const r=canvas.getBoundingClientRect(),d=Math.min(2,devicePixelRatio);canvas.width=Math.max(1,Math.round(r.width*d));canvas.height=Math.max(1,Math.round(r.height*d));viewH=Math.max(2.12,1.15/Math.max(.1,r.width/r.height));viewW=viewH*r.width/r.height;gl.viewport(0,0,canvas.width,canvas.height);}
new ResizeObserver(resize).observe(canvas);resize();gl.enable(gl.DEPTH_TEST);gl.clearColor(.12,.12,.12,1);function render(){orientations();camX=clamp(pelvis.p[0],-Math.max(0,2.35-viewW/2),Math.max(0,2.35-viewW/2));gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform4fv(loc.uCam,[viewW,viewH,camX,.97]);gl.uniform1f(loc.uPitch,pitch);draw(wall,I,v(),v(),[.24,.24,.24]);draw(floor,I,v(),v(),[.31,.31,.31]);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);for(const x of drawParts)draw(x.mesh,x.l.q,x.l.pivot,x.l.a.p,[.1,.1,.1],1);gl.depthMask(true);gl.disable(gl.BLEND);for(const x of drawParts)draw(x.mesh,x.l.q,x.l.pivot,x.l.a.p,[.65,.65,.64]);frameCount++;}
function project(p){return [(p[0]-camX)/viewW+.5,.5-((p[1]-.97)*Math.cos(pitch)-p[2]*Math.sin(pitch))/viewH];}
function unproject(e,z){const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;return [camX+(x-.5)*viewW,.97+((.5-y)*viewH+z*Math.sin(pitch))/Math.cos(pitch),z];}
function pick(e){let best=null,score=Infinity;for(const l of links){if(!l.meshes.length)continue;const p=unproject(e,l.a.p[2]),a=l.a.p,b=l.b.p,d=sub(b,a),t=clamp(dot(sub(p,a),d)/Math.max(.0001,dot(d,d)),0,1),h=mix(a,b,t),dist=Math.hypot(p[0]-h[0],p[1]-h[1]),radius=l.name==='head'?.12:l.name==='chest'||l.name==='pelvis'?.16:l.name.includes('thigh')?.09:l.a.mass<.1?.026:.065;if(dist<radius&&dist/radius<score){score=dist/radius;const offset=sub(p,h),q=l.q,inv=[-q[0],-q[1],-q[2],q[3]],world=add(h,mul(offset,Math.min(1,radius/Math.max(.0001,len(offset)))));best={node:t<.5?l.a:l.b,anchor:{l,t,rest:add(l.a.rest,qr(inv,sub(world,l.a.p)))}};}}return best;}
canvas.addEventListener('pointerdown',e=>{e.preventDefault();if(paused)return;const hit=pick(e);if(!hit){goal=clamp(unproject(e,0)[0],-1.8,1.8);walkRequests++;autoAt=simTime+7;return;}canvas.setPointerCapture(e.pointerId);const {node,anchor}=hit,pos=proxyWorld(anchor),target=unproject(e,pos[2]);grabs.set(e.pointerId,{node,anchor,target:pos.slice(),offset:sub(pos,target),lastAnchor:pos.slice(),velocity:v(),start:performance.now(),lastMove:performance.now()});});
canvas.addEventListener('pointermove',e=>{const g=grabs.get(e.pointerId);if(!g)return;const pos=unproject(e,g.target[2]),target=add(pos,g.offset);const now=performance.now(),dt=clamp((now-g.lastMove)/1000,.008,.10),raw=mul(sub(target,g.target),1/dt);g.velocity=mix(g.velocity,mul(raw,Math.min(1,7/Math.max(.001,len(raw)))),.55);g.target=target;g.lastMove=now;});function release(e,cancel=false){const g=grabs.get(e.pointerId);if(!g)return;grabs.delete(e.pointerId);if(!cancel){// Release keeps the simulated body's momentum. A short tap delivers
 // a bounded impulse; a fling is driven by the preceding grab force.
 if(performance.now()-g.start<140&&len(g.velocity)<.45){const p=g.node,impulse=[.8,-.3,-1.2];p.prev=sub(p.prev,mul(impulse,p.inv*DT));}
 stun=simTime+1.25;settled=0;releaseCount++;taps++;}}canvas.addEventListener('pointerup',e=>release(e));canvas.addEventListener('pointercancel',e=>release(e,true));canvas.addEventListener('lostpointercapture',e=>release(e,true));window.addEventListener('blur',()=>grabs.clear());document.querySelector('#reset').onclick=reset;document.querySelector('#active').onclick=()=>{active=!active;goal=null;walkSpeed=0;stun=0;updateButtons();};document.querySelector('#pause').onclick=()=>{paused=!paused;grabs.clear();updateButtons();};document.querySelector('#gravity').onchange=e=>gravity=+e.target.value;document.querySelector('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{});
function loop(t){if(last&&!paused){acc+=Math.min(.045,(t-last)/1000);let n=0;while(acc>=DT&&n++<6){step();acc-=DT;}if(n>=6)acc=Math.min(acc,DT);}last=t;render();status.textContent=mode.toUpperCase()+' · '+drawParts.length+' AUTHORED PARTS';requestAnimationFrame(loop);}window.dollQA={get metrics(){return {steps,frames:frameCount,mode,settled,assist,recoverTime,recoveryStage,recoveryAttempts,proxyPenetration,proxyCount:proxies.length,axialLinks:axial.length,surfaceSampleCount:surfaces.reduce((s,g)=>s+g.samples.length,0),surfaceDepth,maxSurfaceDepth,sweptHits,peakAxialAngle:Math.max(...axial.map(l=>Math.abs(l.roll))),gaitSlip,stanceSamples,peakRebound,parts:drawParts.length,links:links.filter(l=>l.meshes.length).length,points:points.length,massKg:points.reduce((sum,p)=>sum+p.mass,0),constraints:constraints.length,rootX:pelvis.p[0],rootY:pelvis.p[1],finite:points.every(p=>p.p.every(Number.isFinite)),maxLinkError:Math.max(...links.map(l=>Math.abs(len(sub(l.a.p,l.b.p))-l.length))),grabs:grabs.size,walkRequests,releaseCount,points2D:Object.fromEntries(points.map(p=>[p.name,project(p.p)])),triangles:Object.values(parts).reduce((s,p)=>s+p.triangles,0)}}};reset();requestAnimationFrame(loop);
})();
