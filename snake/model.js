function rockField(r,x,y,pad=0){const rx=r.w*.5,ry=r.h*.5,dx=(x-r.x-rx)/(rx+pad),dy=(y-r.y-ry)/(ry+pad),a=Math.atan2(dy,dx),seed=r.x*.071+r.y*.113;return Math.hypot(dx,dy)/(1+.08*Math.sin(a*3+seed)+.045*Math.cos(a*5-seed))}
function bendGrass(plants,body,food,dt){
 let contact=0;const blend=1-Math.exp(-dt*19),recover=Math.exp(-dt*3.7);
 const points=body.concat(food.filter(p=>p.type!=="pellet"));
 for(const p of plants){let bx=p.bx||0,by=p.by||0,nearest=null,d2=196;
 for(const q of points){const dx=p.x-q.x,dy=p.y-q.y,dist=dx*dx+dy*dy;if(dist<d2){nearest={dx,dy};d2=dist}}
 if(nearest){const d=Math.sqrt(d2),a=d>.01?Math.atan2(nearest.dy,nearest.dx):(p.v||0)*1.57,force=1-d/14;bx+=(Math.cos(a)*force*8-bx)*blend;by+=(Math.sin(a)*force*8-by)*blend;contact+=force}
 else{bx*=recover;by*=recover}p.bx=bx;p.by=by;
 }return Math.min(1,contact/4);
}
/* SNAKE LCD Organic v0.1 — deterministic simulation, no browser dependencies. */
function createGame(cfg, seed=123456, saved=null) {
  const W=480,H=320,C=16, TAU=Math.PI*2, clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  let s=saved?JSON.parse(JSON.stringify(saved)):{seed:seed>>>0,mode:cfg.mode,head:{x:168,y:168,a:0},dir:{x:1,y:0},queue:[],target:0,cells:[{x:10,y:10},{x:9,y:10},{x:8,y:10},{x:7,y:10},{x:6,y:10}],trail:[],body:[],length:80,goal:80,pending:0,food:[],rocks:[],plants:[],score:0,hunger:100,health:100,age:0,acc:0,bolus:[],event:"",dead:"",caught:0,prevCells:[]};
  const classic=cfg.mode==="classic"||(cfg.mode==="custom"&&cfg.movement==="grid");
  const rand=()=>{s.seed=(Math.imul(1664525,s.seed)+1013904223)>>>0;return s.seed/4294967296};
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const solid=(x,y,pad=0)=>s.rocks.some(r=>classic?x>r.x-pad&&x<r.x+r.w+pad&&y>r.y-pad&&y<r.y+r.h+pad:rockField(r,x,y,pad)<1);
  const wrap=(x,max)=>(x%max+max)%max;
  const delta=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
  function position(){for(let i=0;i<600;i++){let x=(Math.floor(rand()*28)+1)*C+8,y=(Math.floor(rand()*18)+1)*C+8;if(!solid(x,y,10)&&distance({x,y},s.head)>54&&!s.food.some(f=>distance(f,{x,y})<18)&&!s.body.some(p=>distance(p,{x,y})<13)&&!s.cells.some(p=>distance({x:p.x*C+8,y:p.y*C+8},{x,y})<14))return{x,y};}return null}
  function newFood(){let p=position();if(!p)return;let type=cfg.food==="pellets"?"pellet":cfg.food==="prey"?(cfg.habitat==="wetlands"?"frog":cfg.habitat==="desert"?"lizard":"mouse"):rand()<.42?"pellet":cfg.habitat==="wetlands"?"frog":cfg.habitat==="desert"?"lizard":"mouse";s.food.push({...p,type,a:rand()*TAU,t:rand()*2,panic:0,frame:0})}
  function seedWorld(){
    let n=cfg.habitat==="arcade"?Number(cfg.obstacles):Number(cfg.obstacles)+5;
    for(let i=0;i<n*5&&s.rocks.length<n;i++){let x=(2+Math.floor(rand()*26))*C,y=(2+Math.floor(rand()*16))*C,w=(1+Math.floor(rand()*2))*C,h=C;if(x<255&&x+w>55&&y<210&&y+h>110)continue;if(s.rocks.some(r=>x<r.x+r.w+16&&x+w+16>r.x&&y<r.y+r.h+16&&y+h+16>r.y))continue;s.rocks.push({x,y,w,h})}
    if(cfg.habitat!=="arcade")for(let i=0;i<110;i++){let x=8+rand()*464,y=8+rand()*304;if(!solid(x,y,5))s.plants.push({x,y,v:Math.floor(rand()*4),size:3+rand()*8})}
    for(let i=0;i<260;i++)s.trail.push({x:cfg.boundary==="wrap"?wrap(s.head.x-i*2,W):s.head.x-i*2,y:s.head.y,a:0});
    for(let i=0;i<17;i++)s.body.push({x:s.head.x-i*5,y:s.head.y});
    s.prevCells=s.cells.map(p=>({...p}));
    for(let i=0;i<(classic&&cfg.food==="pellets"?1:classic?3:7);i++)newFood();
  }
  if(!saved)seedWorld();
  // Backward-compatible transient animation state; saved games retain world and score.
  for(const f of s.food){f.phase=f.phase||0;f.z=f.z||0;f.motion=f.motion||0;f.v=f.v||0;}
  s.capture=s.capture||null;s.marks=Array.isArray(s.marks)?s.marks.filter(p=>p&&Number.isFinite(p.born)):[];s.markClock=Number(s.markClock)||0;
  // Populate local grass clusters without changing existing rock or prey spawn decisions.
  if(!saved&&cfg.habitat==="grassland"){const origins=s.plants.slice();for(let i=0;i<origins.length;i+=2){let p=origins[i];for(let k=0;k<3;k++){let a=rand()*TAU,d=5+rand()*15,x=p.x+Math.cos(a)*d,y=p.y+Math.sin(a)*d;if(x>4&&x<W-4&&y>4&&y<H-4&&!solid(x,y,4))s.plants.push({x,y,v:Math.floor(rand()*4),size:4+rand()*9,bx:0,by:0})}}}
  let grassClock=0;
  function mark(x,y,a,type){if(cfg.habitat==="arcade"||solid(x,y,0))return;s.marks.push({x,y,a,type,born:s.age});if(s.marks.length>580)s.marks.splice(0,s.marks.length-580)}
  function emit(e){s.event=e}
  function die(reason){s.dead=reason;emit("death")}
  function eat(i){let f=s.food[i];if(!f)return;s.food.splice(i,1);s.capture={x:f.x,y:f.y,type:f.type,age:0,a:f.a||0};const prey=f.type!=="pellet",amount=prey?2:1;s.score+=prey?25:10;s.caught++;s.hunger=clamp(s.hunger+(prey?30:12),0,100);s.bolus.push({age:0,size:prey?1:.35});if(classic)s.pending+=amount;else s.goal+=amount*12;if(cfg.growth==="instant"&&!classic)s.length=s.goal;emit(prey?"prey":"eat");newFood()}
  function steer(x,y){if(Math.hypot(x,y)<.15)return;if(classic){let d=Math.abs(x)>Math.abs(y)?{x:Math.sign(x),y:0}:{x:0,y:Math.sign(y)},last=s.queue.at(-1)||s.dir;if(d.x===-last.x&&d.y===-last.y||d.x===last.x&&d.y===last.y)return;if(s.queue.length<2)s.queue.push(d)}else{s.target=Math.atan2(y,x)}}
  function preyStep(dt){
    const difficulty=cfg.difficulty==="easy"?.75:cfg.difficulty==="hard"?1.25:1;
    for(const f of s.food){
      if(f.type==="pellet")continue;
      f.t-=dt;const d=distance(f,s.head),fear=d<(cfg.difficulty==="hard"?120:cfg.difficulty==="easy"?55:85);
      f.panic=fear?1:Math.max(0,(f.panic||0)-dt*1.6);
      let desired=f.a;
      if(fear){
        const away=Math.atan2(f.y-s.head.y,f.x-s.head.x);
        let best=null,bestScore=0;
        for(const p of s.plants){const pd=distance(p,f);if(pd>45||pd<8||distance(p,s.head)<d+10)continue;const a=Math.atan2(p.y-f.y,p.x-f.x),score=(45-pd)*Math.max(0,Math.cos(delta(a,away)));if(score>bestScore){best=p;bestScore=score}}
        desired=best?away+delta(Math.atan2(best.y-f.y,best.x-f.x),away)*.32:away;
      }else if(f.t<=0){desired=f.a+(rand()-.5)*2.8;f.t=.8+rand()*2.4}
      if(classic){
        f.a+=delta(desired,f.a)*Math.min(1,dt*8);
        f.frame+=dt;if(f.frame<(fear?.22:.65))continue;f.frame=0;
        let x=f.x+(Math.abs(Math.cos(f.a))>Math.abs(Math.sin(f.a))?Math.sign(Math.cos(f.a))*C:0),y=f.y+(Math.abs(Math.cos(f.a))<=Math.abs(Math.sin(f.a))?Math.sign(Math.sin(f.a))*C:0);
        if(x>=8&&x<W&&y>=8&&y<H&&!solid(x,y,4)&&!s.food.some(q=>q!==f&&q.x===x&&q.y===y)){f.x=x;f.y=y}else f.a+=Math.PI*.7;continue
      }
      const frog=f.type==="frog",lizard=f.type==="lizard";
      f.idleLeft=Math.max(0,(f.idleLeft||0)-dt);
      f.idleWait=(f.idleWait??(2+(f.x%7)*.45))-dt;
      if(fear){f.idleLeft=0;f.activity="escape";f.idleWait=2}
      else if(f.idleLeft<=0&&f.idleWait<=0){f.activity=frog?"rest":lizard?"bask":rand()<.52?"groom":"sniff";f.idleLeft=.65+rand()*1.5;f.idleWait=3+rand()*4}
      else if(f.idleLeft<=0)f.activity="wander";
      const resting=!fear&&f.idleLeft>0;
      f.phase=(f.phase||0)+dt;
      if(frog){
        const cycle=fear?.49:1.65;
        if(f.phase>=cycle)f.phase=0;
        const hop=clamp((f.phase-.08)/.29,0,1);
        f.z=Math.sin(hop*Math.PI)*8;
        f.motion=hop>0&&hop<1?1:0;
      }else{f.z=0;f.motion=fear?1:(lizard?(Math.sin(f.phase*3.4)>.18?1:.10):(Math.sin(f.phase*2.8)>.05?.75:.12))}
      if(resting){f.z=0;f.motion=0;}
      const speed=(frog?(fear?76:39):lizard?(fear?68:20):(fear?62:23))*difficulty*f.motion;
      const turn=frog&&f.z>1?1.2:lizard?9:12;
      // Probe the next position, steering along an escape heading rather than bouncing in place.
      if(resting)desired=f.a;
      let chosen=desired,best=-Infinity;
      for(const offset of [0,.55,-.55,1.1,-1.1,1.8,-1.8,Math.PI]){
        const a=desired+offset,x=f.x+Math.cos(a)*12,y=f.y+Math.sin(a)*12;
        if(x<8||x>W-8||y<8||y>H-8||solid(x,y,4))continue;
        const merit=-Math.abs(offset)+(fear?Math.cos(delta(a,Math.atan2(f.y-s.head.y,f.x-s.head.x)))*.75:0);
        if(merit>best){best=merit;chosen=a}
      }
      f.a+=clamp(delta(chosen,f.a),-turn*dt,turn*dt);
      f.v=(f.v||0)+(speed-(f.v||0))*Math.min(1,dt*18);
      let x=f.x+Math.cos(f.a)*f.v*dt,y=f.y+Math.sin(f.a)*f.v*dt;
      if(x<8||x>W-8||y<8||y>H-8||solid(x,y,4)){f.v=0;f.a+=clamp(delta(chosen,f.a),-dt*10,dt*10);continue}
      const oldFrame=f.frame||0;f.x=x;f.y=y;f.frame=oldFrame+dt*f.v/3.8;
      if(!resting&&f.v>8&&Math.floor(f.frame/2)!==Math.floor(oldFrame/2)){
        const side=Math.floor(f.frame/2)%2?1:-1,off=frog?4:lizard?3:2.5;
        if(!frog||f.z<2){mark(x-Math.sin(f.a)*side*off,y+Math.cos(f.a)*side*off,f.a,f.type);if(frog)mark(x+Math.sin(f.a)*side*off,y-Math.cos(f.a)*side*off,f.a,f.type)}
      }
    }
  }
  function gridStep(){
    s.prevCells=s.cells.map(p=>({...p}));if(s.queue.length)s.dir=s.queue.shift();let x=s.cells[0].x+s.dir.x,y=s.cells[0].y+s.dir.y;
    if(cfg.boundary==="wrap"){x=wrap(x,W/C);y=wrap(y,H/C)}else if(x<0||x>=W/C||y<0||y>=H/C){die("Boundary collision");return}
    if(solid(x*C+8,y*C+8,1)){die("Obstacle collision");return}
    const fi=s.food.findIndex(f=>Math.floor(f.x/C)===x&&Math.floor(f.y/C)===y),grow=s.pending>0||fi>=0;
    if(s.cells.slice(0,grow?undefined:-1).some(p=>p.x===x&&p.y===y)){die("Self collision");return}
    s.cells.unshift({x,y});s.head={x:x*C+8,y:y*C+8,a:Math.atan2(s.dir.y,s.dir.x)};if(fi>=0)eat(fi);if(s.pending>0)s.pending--;else s.cells.pop();
    if(s.cells.length>=W*H/(C*C)-s.rocks.length*2)die("Arena complete");
  }
  function organicStep(dt){
    const speed=Number(cfg.speed)*(s.hunger<15?.65:1),h=s.head,turn=(cfg.species==="viper"?4.7:cfg.species==="python"?2.9:3.8)*Number(cfg.sensitivity);
    h.a+=clamp(delta(s.target,h.a),-turn*dt,turn*dt);
    const wave=cfg.reduced?0:Math.sin(s.age*7)*.10;
    let nx=h.x+Math.cos(h.a+wave)*speed*dt,ny=h.y+Math.sin(h.a+wave)*speed*dt;
    if(cfg.boundary==="wrap"){nx=wrap(nx,W);ny=wrap(ny,H)}else if(nx<6||ny<6||nx>W-6||ny>H-6){die("Boundary collision");return}
    if(solid(nx,ny,5)){die("Obstacle collision");return}
    h.x=nx;h.y=ny;
    let first=s.trail[0],dist=distance(h,first);if(dist>150){s.trail.unshift({x:h.x,y:h.y,a:h.a,break:true})}else if(dist>=1.6)s.trail.unshift({x:h.x,y:h.y,a:h.a});
    while(s.trail.length>Math.ceil(s.goal/1.5)+160)s.trail.pop();
    if(cfg.growth==="biological")s.length=Math.min(s.goal,s.length+dt*4.5);
    const count=Math.min(150,Math.floor(s.length/5)+1),body=[{x:h.x,y:h.y}];let along=0,last={x:h.x,y:h.y},want=5;
    const axis=(d,m)=>cfg.boundary==="wrap"?(d>m/2?d-m:d< -m/2?d+m:d):d;
    const place=(x,y)=>cfg.boundary==="wrap"?{x:wrap(x,W),y:wrap(y,H)}:{x,y};
    for(let i=0;i<s.trail.length&&body.length<count;i++){
      let p=s.trail[i],dx=axis(p.x-last.x,W),dy=axis(p.y-last.y,H),d=Math.hypot(dx,dy);
      if(d>150){last=p;continue}
      while(d>0&&along+d>=want&&body.length<count){
        let t=(want-along)/d,px=last.x+dx*t,py=last.y+dy*t;
        const w=cfg.reduced?0:Math.sin(s.age*8-body.length*.52)*Math.min(2.8,body.length*.29),a=Math.atan2(dy,dx);
        body.push(place(px+Math.sin(a)*w,py-Math.cos(a)*w));want+=5;
      }
      along+=d;last=p;
    }
    for(let iter=0;iter<3;iter++)for(let i=1;i<body.length;i++){let a=body[i-1],b=body[i],dx=axis(b.x-a.x,W),dy=axis(b.y-a.y,H),d=Math.hypot(dx,dy);if(d>.01&&d<20){let q=(d-5)/d*.72;body[i]=place(b.x-dx*q,b.y-dy*q)}}
    s.body=body;
    s.markClock+=dt;
    if(s.markClock>=.075){s.markClock=0;const p=body.at(-1),q=body.at(-2);if(p&&q)mark(p.x,p.y,Math.atan2(axis(q.y-p.y,H),axis(q.x-p.x,W)),"snake")}
    if(body.slice(7).some(p=>Math.hypot(axis(p.x-h.x,W),axis(p.y-h.y,H))<9)){die("Self collision");return}
    if(body.slice(2).some(p=>solid(p.x,p.y,2))){s.health-=dt*14;if(s.health<=0){die("Body injury");return}}
    const fi=s.food.findIndex(f=>distance(f,h)<(f.type==="pellet"?8:10));if(fi>=0)eat(fi);
    if(cfg.mode!=="classic"){s.hunger=Math.max(0,s.hunger-dt*(cfg.difficulty==="hard"?2.1:cfg.difficulty==="easy"?.65:1.15));if(s.hunger===0){s.health-=dt*5;if(s.health<=0)die("Starvation")}}
  }
  function step(dt){if(s.dead)return;s.age+=dt;if(s.marks.length&&s.age-s.marks[0].born>10)s.marks=s.marks.filter(p=>s.age-p.born<=10);if(s.capture){s.capture.age+=dt;if(s.capture.age>.48)s.capture=null;}s.bolus=s.bolus.filter(b=>(b.age+=dt)<15);preyStep(dt);if(classic){s.acc+=dt;let period=gridPeriod();while(s.acc>=period&&!s.dead){s.acc-=period;gridStep()}if(!s.dead){let fi=s.food.findIndex(f=>Math.floor(f.x/C)===s.cells[0].x&&Math.floor(f.y/C)===s.cells[0].y);if(fi>=0)eat(fi)}}else{organicStep(dt);grassClock+=dt;if(grassClock>=1/30){if(cfg.habitat==="grassland"||cfg.habitat==="wetlands")s.grassContact=bendGrass(s.plants,s.body,s.food,grassClock);grassClock=0}}}
  function gridPeriod(){return Math.max(.065,16/(Number(cfg.speed)+Math.min(85,s.score*.11)))}
  function visualBody(){if(!classic)return s.body;let t=clamp(s.acc/gridPeriod(),0,1);return s.cells.map((p,i)=>{let old=s.prevCells[i]||p,dx=p.x-old.x,dy=p.y-old.y;if(Math.abs(dx)>1||Math.abs(dy)>1)return{x:p.x*C+8,y:p.y*C+8};return{x:(old.x+dx*t)*C+8,y:(old.y+dy*t)*C+8}})}
  return {s,cfg,classic,step,steer,visualBody,gridPeriod,solid,consume:()=>{let e=s.event;s.event="";return e},serialize:()=>JSON.parse(JSON.stringify(s))};
}
