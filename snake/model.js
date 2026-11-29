function snakeModeConfig(cfg,mode){
  if(mode==="classic")return {...cfg,mode,movement:"grid",food:"pellets",habitat:"arcade",growth:"instant"};
  if(mode==="organic")return {...cfg,mode,movement:"organic",food:"prey",habitat:cfg.habitat==="arcade"?"grassland":cfg.habitat,growth:"biological"};
  return {...cfg,mode:"custom"};
}
function snakeDimensions(species){
  const width=species==="python"?9.4:species==="viper"?7.2:5.8;
  return {width,hl:width*(species==="viper"?1.55:species==="python"?1.58:1.74),hw:width*(species==="viper"?1.27:species==="python"?1.02:.89)};
}
function snakeRadius(species,z,total,bolus=[]){
  const {width,hl,hw}=snakeDimensions(species),viper=species==="viper",skull=hw*(viper?.97:.90),neck=width*.58;
  if(z<0){
    const t=Math.max(0,Math.min(1,-z/hl));
    if(viper)return Math.max(.7,skull*(1-.76*Math.pow(t,1.12))); // broad rear jaw, narrowed snout
    return Math.max(.65,t<.32?skull+(hw-skull)*Math.sin(t/.32*Math.PI/2):hw*Math.pow(Math.max(0,1-((t-.32)/.68)**2),.66));
  }
  const t=Math.max(0,Math.min(1,z/Math.max(total,1))),blend=Math.max(0,Math.min(1,z/(width*1.8))),smooth=blend*blend*(3-2*blend);
  let r=(skull+(neck-skull)*Math.sin(blend*Math.PI))*(1-smooth)+width*smooth;
  r*=Math.min(1,.10+Math.pow((1-t)*3.5,.85));
  for(const b of bolus){r+=b.size*3.3*Math.exp(-(((z-13-b.age*5.2)/9)**2))*(1-b.age/15)*Math.min(1,z/7)}
  return Math.max(.65,r);
}
function obstacleKind(r,habitat){
  if(r.kind)return r.kind;
  const n=((r.x*13+r.y*7+r.w*3)>>>4)%4;
  return habitat==="grassland"&&n===0?"log":habitat==="wetlands"&&n===0?"root":"rock";
}
function rockField(r,x,y,pad=0){
  const rx=r.w*.5,ry=r.h*.5,dx=(x-r.x-rx)/(rx+pad),dy=(y-r.y-ry)/(ry+pad),a=Math.atan2(dy,dx),seed=r.x*.071+r.y*.113;
  if(r.kind==="log"||r.kind==="root"){
    const bend=r.kind==="root"?.18*Math.sin(dx*3):0,ex=Math.max(0,Math.abs(dx)-.55)/.45;
    return Math.hypot(ex,(dy-bend)*1.22);
  }
  return Math.hypot(dx,dy)/(1+.08*Math.sin(a*3+seed)+.045*Math.cos(a*5-seed));
}
function bendGrass(plants,body,food,dt,periodic=false){
 const offset=(d,n)=>periodic?((d+n/2)%n+n)%n-n/2:d;
 let contact=0;const blend=1-Math.exp(-dt*19),recover=Math.exp(-dt*3.7);
 const points=body.concat(food.filter(p=>p.type!=="pellet"));
 for(const p of plants){let bx=p.bx||0,by=p.by||0,nearest=null,d2=196;
 for(const q of points){const dx=offset(p.x-q.x,480),dy=offset(p.y-q.y,320),dist=dx*dx+dy*dy;if(dist<d2){nearest={dx,dy};d2=dist}}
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
  const axisDelta=(d,max)=>cfg.boundary==="wrap"?(d>max/2?d-max:d< -max/2?d+max:d):d;
  const distance=(a,b)=>Math.hypot(axisDelta(a.x-b.x,W),axisDelta(a.y-b.y,H));
  const solid=(x,y,pad=0)=>s.rocks.some(r=>{
    if(classic)return x>r.x-pad&&x<r.x+r.w+pad&&y>r.y-pad&&y<r.y+r.h+pad;
    if(Math.abs(x-r.x-r.w*.5)>r.w*.6+pad*1.2||Math.abs(y-r.y-r.h*.5)>r.h*.65+pad*1.2)return false;
    return rockField(r,x,y,pad)<1;
  });
  const dimensions=snakeDimensions(cfg.species);
  function headContact(x,y,a){
    const co=Math.cos(a),si=Math.sin(a);
    // Dense disc samples cover the rendered head; approximate rock dilation uses the same obstacle field.
    for(let i=0;i<=5;i++){
      const z=-dimensions.hl*i/5,rad=snakeRadius(cfg.species,z,1,[]),px=x-co*z,py=y-si*z;
      if(cfg.boundary!=="wrap"&&(px-rad<1||py-rad<1||px+rad>W-1||py+rad>H-1))return "Boundary collision";
      const sx=cfg.boundary==="wrap"?wrap(px,W):px,sy=cfg.boundary==="wrap"?wrap(py,H):py;
      if(solid(sx,sy,rad*1.12)){
        for(let j=0;j<12;j++){const t=j*Math.PI/6,xx=px+Math.cos(t)*rad,yy=py+Math.sin(t)*rad;if(solid(cfg.boundary==="wrap"?wrap(xx,W):xx,cfg.boundary==="wrap"?wrap(yy,H):yy,0))return "Obstacle collision";}
        if(solid(sx,sy,0))return "Obstacle collision";
      }
    }
    return "";
  }
  const wrap=(x,max)=>(x%max+max)%max;
  const delta=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
  function position(){for(let i=0;i<600;i++){let x=(Math.floor(rand()*28)+1)*C+8,y=(Math.floor(rand()*18)+1)*C+8;if(!solid(x,y,10)&&distance({x,y},s.head)>54&&!s.food.some(f=>distance(f,{x,y})<18)&&!s.body.some(p=>distance(p,{x,y})<13)&&!s.cells.some(p=>distance({x:p.x*C+8,y:p.y*C+8},{x,y})<14))return{x,y};}return null}
  function newFood(){let p=position();if(!p)return;let type=cfg.food==="pellets"?"pellet":cfg.food==="prey"?(cfg.habitat==="wetlands"?"frog":cfg.habitat==="desert"?"lizard":"mouse"):rand()<.42?"pellet":cfg.habitat==="wetlands"?"frog":cfg.habitat==="desert"?"lizard":"mouse";s.food.push({...p,type,a:rand()*TAU,t:rand()*2,panic:0,frame:0})}
  function seedWorld(){
    let n=cfg.habitat==="arcade"?Number(cfg.obstacles):Number(cfg.obstacles)+5;
    for(let i=0;i<n*5&&s.rocks.length<n;i++){let x=(2+Math.floor(rand()*26))*C,y=(2+Math.floor(rand()*16))*C,w=(1+Math.floor(rand()*2))*C,h=C;if(x<255&&x+w>55&&y<210&&y+h>110)continue;if(s.rocks.some(r=>x<r.x+r.w+16&&x+w+16>r.x&&y<r.y+r.h+16&&y+h+16>r.y))continue;s.rocks.push({x,y,w,h,...(!classic?{kind:obstacleKind({x,y,w,h},cfg.habitat)}:{})})}
    if(cfg.habitat!=="arcade")for(let i=0;i<110;i++){let x=8+rand()*464,y=8+rand()*304;if(!solid(x,y,5))s.plants.push({x,y,v:Math.floor(rand()*4),size:3+rand()*8})}
    for(let i=0;i<260;i++)s.trail.push({x:cfg.boundary==="wrap"?wrap(s.head.x-i*2,W):s.head.x-i*2,y:s.head.y,a:0});
    const extra=Math.max(0,Math.min(4,Math.floor(Number(cfg.initialSize)||5)-5));s.length+=extra*10;s.goal+=extra*10;
    for(let i=0;i<extra;i++){const p=s.cells.at(-1);s.cells.push({x:p.x-1,y:p.y})}
    for(let i=0;i<=Math.floor(s.length/5);i++)s.body.push({x:s.head.x-i*5,y:s.head.y});
    s.prevCells=s.cells.map(p=>({...p}));
    for(let i=0;i<(classic&&cfg.food==="pellets"?1:classic?3:7);i++)newFood();
  }
  if(!saved)seedWorld();
  if(!classic){for(const r of s.rocks)r.kind=obstacleKind(r,cfg.habitat);s.plants=s.plants.filter(p=>!solid(p.x,p.y,3));}
  // Backward-compatible transient animation state; saved games retain world and score.
  for(const f of s.food){f.phase=f.phase||0;f.z=f.z||0;f.motion=f.motion||0;f.v=f.v||0;}
  s.capture=s.capture||null;s.marks=Array.isArray(s.marks)?s.marks.filter(p=>p&&Number.isFinite(p.born)):[];s.markClock=Number(s.markClock)||0;
  // Populate local grass clusters without changing existing rock or prey spawn decisions.
  if(!saved&&cfg.habitat==="grassland"){const origins=s.plants.slice();for(let i=0;i<origins.length;i+=2){let p=origins[i];for(let k=0;k<3;k++){let a=rand()*TAU,d=5+rand()*15,x=p.x+Math.cos(a)*d,y=p.y+Math.sin(a)*d;if(x>4&&x<W-4&&y>4&&y<H-4&&!solid(x,y,4))s.plants.push({x,y,v:Math.floor(rand()*4),size:4+rand()*9,bx:0,by:0})}}}
  s.grassClock=Number.isFinite(s.grassClock)?clamp(s.grassClock,0,1/30):0;
  function mark(x,y,a,type){if(cfg.boundary==="wrap"){x=wrap(x,W);y=wrap(y,H)}if(cfg.habitat==="arcade"||x<0||y<0||x>=W||y>=H||solid(x,y,0))return;s.marks.push({x,y,a,type,born:s.age});if(s.marks.length>580)s.marks.splice(0,s.marks.length-580)}
  function emit(e){s.event=e}
  function die(reason){s.dead=reason;emit("death")}
  function eat(i){let f=s.food[i];if(!f)return;s.food.splice(i,1);s.capture={x:f.x,y:f.y,type:f.type,age:0,a:f.a||0,frame:f.frame||0};const prey=f.type!=="pellet",amount=prey?2:1;s.score+=prey?25:10;s.caught++;s.hunger=clamp(s.hunger+(prey?30:12),0,100);s.bolus.push({age:0,size:prey?1:.35});if(classic)s.pending+=amount;else s.goal+=amount*12;if(cfg.growth==="instant"&&!classic)s.length=s.goal;emit(prey?"prey":"eat");newFood()}
  function steer(x,y){if(Math.hypot(x,y)<.15)return;if(classic){let d=Math.abs(x)>Math.abs(y)?{x:Math.sign(x),y:0}:{x:0,y:Math.sign(y)},last=s.queue.at(-1)||s.dir;if(d.x===-last.x&&d.y===-last.y||d.x===last.x&&d.y===last.y)return;if(s.queue.length<2)s.queue.push(d)}else{s.target=Math.atan2(y,x)}}
  function preyStep(dt){
    const difficulty=cfg.difficulty==="easy"?.75:cfg.difficulty==="hard"?1.25:1;
    for(const f of s.food){
      if(f.type==="pellet")continue;
      f.t-=dt;const d=distance(f,s.head),fear=d<(cfg.difficulty==="hard"?120:cfg.difficulty==="easy"?55:85);
      f.panic=fear?1:Math.max(0,(f.panic||0)-dt*1.6);
      let desired=f.a;
      if(!classic){
        f.hideLeft=Math.max(0,(f.hideLeft||0)-dt);
        f.shelterTTL=Math.max(0,(f.shelterTTL||0)-dt);
        if(f.type==="frog"||f.shelterTTL===0&&f.shelter&&!f.shelter.legacy&&f.shelterTTLInitialized)f.shelter=null;
        if(f.shelter&&!f.shelterTTLInitialized){f.shelterTTL=3;f.shelterTTLInitialized=true;}
        if(d<32){f.hideLeft=0;f.shelter=null}
        if(f.shelter&&distance(f,f.shelter)<6&&d>38&&f.type!=="frog"){
          f.hideLeft=Math.max(f.hideLeft,.9+(f.type==="mouse"?.55:0));f.shelter=null;f.v=0;
        }
      }
      const hiding=!classic&&f.hideLeft>0&&d>32;
      if(fear&&!hiding){
        const away=Math.atan2(axisDelta(f.y-s.head.y,H),axisDelta(f.x-s.head.x,W));
        let best=null,bestScore=0;
        for(const p of s.plants){const pd=distance(p,f);if(pd>45||pd<8||distance(p,s.head)<d+10)continue;const a=Math.atan2(axisDelta(p.y-f.y,H),axisDelta(p.x-f.x,W)),score=(45-pd)*Math.max(0,Math.cos(delta(a,away)));if(score>bestScore){best=p;bestScore=score}}
        desired=best?away+delta(Math.atan2(axisDelta(best.y-f.y,H),axisDelta(best.x-f.x,W)),away)*.62:away;
        if(!classic){
          if(f.shelter&&(distance(f,f.shelter)>65||distance(f.shelter,s.head)<d-4||solid(f.shelter.x,f.shelter.y,5)))f.shelter=null;
          if(f.type!=="frog"&&!f.shelter&&best&&!solid(best.x,best.y,5)){f.shelter={x:best.x,y:best.y};f.shelterTTL=3;f.shelterTTLInitialized=true;}
          if(f.shelter&&d>40)desired=Math.atan2(axisDelta(f.shelter.y-f.y,H),axisDelta(f.shelter.x-f.x,W));
          // A stable side preference prevents frame-to-frame indecision and permits evasive turns.
          if(!f.escapeSide)f.escapeSide=((Math.floor(f.x)+Math.floor(f.y))%2?1:-1);
          desired+=Math.sin(s.age*4+f.x*.03)*.22*f.escapeSide;
        }
      }else if(f.t<=0){desired=f.a+(rand()-.5)*2.8;f.t=.8+rand()*2.4}
      if(!classic&&!fear&&!hiding&&!f.shelter)f.escapeSide=0;
      if(classic){
        f.a+=delta(desired,f.a)*Math.min(1,dt*8);
        f.frame+=dt;if(f.frame<(fear?.22:.65))continue;f.frame=0;
        let x=f.x+(Math.abs(Math.cos(f.a))>Math.abs(Math.sin(f.a))?Math.sign(Math.cos(f.a))*C:0),y=f.y+(Math.abs(Math.cos(f.a))<=Math.abs(Math.sin(f.a))?Math.sign(Math.sin(f.a))*C:0);
        if(x>=8&&x<W&&y>=8&&y<H&&!solid(x,y,4)&&!s.food.some(q=>q!==f&&q.x===x&&q.y===y)){f.x=x;f.y=y}else f.a+=Math.PI*.7;continue
      }
      const frog=f.type==="frog",lizard=f.type==="lizard";
      f.idleLeft=Math.max(0,(f.idleLeft||0)-dt);
      f.idleWait=(f.idleWait??(2+(f.x%7)*.45))-dt;
      if(hiding){f.idleLeft=0;f.activity="hide";f.idleWait=2}
      else if(fear){f.idleLeft=0;f.activity=f.shelter?"seek-cover":"escape";f.idleWait=2}
      else if(f.shelter){f.activity="seek-cover";desired=Math.atan2(axisDelta(f.shelter.y-f.y,H),axisDelta(f.shelter.x-f.x,W))}
      else if(f.idleLeft<=0&&f.idleWait<=0){f.activity=frog?"rest":lizard?"bask":rand()<.52?"groom":"sniff";f.idleLeft=.65+rand()*1.5;f.idleWait=3+rand()*4}
      else if(f.idleLeft<=0)f.activity="wander";
      const resting=hiding||(!fear&&f.idleLeft>0&&!f.shelter);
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
      if(resting){desired=f.a;if(hiding){f.v=0;continue}}
      let chosen=desired,best=-Infinity;
      for(const offset of [0,.4,-.4,.8,-.8,1.2,-1.2,1.7,-1.7,2.3,-2.3,Math.PI]){
        const a=desired+offset,co=Math.cos(a),si=Math.sin(a);
        const free=(dist)=>{let x=f.x+co*dist,y=f.y+si*dist;if(cfg.boundary==="wrap"){x=wrap(x,W);y=wrap(y,H)}else if(x<8||x>W-8||y<8||y>H-8)return false;return !solid(x,y,4)};
        if(!free(6)||!free(12))continue;
        const clear=free(20)&&free(28);
        const away=Math.atan2(axisDelta(f.y-s.head.y,H),axisDelta(f.x-s.head.x,W));
        const merit=-Math.abs(offset)*.7+(clear?.58:0)+(fear?Math.cos(delta(a,away))*(f.shelter&&d>40?.25:.85)+.06*Math.sign(offset)*(f.escapeSide||1):0);
        if(merit>best){best=merit;chosen=a}
      }
      f.a+=clamp(delta(chosen,f.a),-turn*dt,turn*dt);
      f.v=(f.v||0)+(speed-(f.v||0))*Math.min(1,dt*18);
      let x=f.x+Math.cos(f.a)*f.v*dt,y=f.y+Math.sin(f.a)*f.v*dt;
      if(cfg.boundary==="wrap"){x=wrap(x,W);y=wrap(y,H)}
      if((cfg.boundary!=="wrap"&&(x<8||x>W-8||y<8||y>H-8))||solid(x,y,4)){f.v=0;f.a+=clamp(delta(chosen,f.a),-dt*10,dt*10);continue}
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
    s.travelPhase=((s.travelPhase||0)+speed*dt*.083)%(Math.PI*2);
    const wave=cfg.reduced?0:Math.sin(s.travelPhase)*.075;
    let nx=h.x+Math.cos(h.a+wave)*speed*dt,ny=h.y+Math.sin(h.a+wave)*speed*dt;
    if(cfg.boundary==="wrap"){nx=wrap(nx,W);ny=wrap(ny,H)}
    const contact=headContact(nx,ny,h.a);if(contact){die(contact);return}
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
        body.push(place(px,py));want+=5;
      }
      along+=d;last=p;
    }
    for(let iter=0;iter<3;iter++)for(let i=1;i<body.length;i++){let a=body[i-1],b=body[i],dx=axis(b.x-a.x,W),dy=axis(b.y-a.y,H),d=Math.hypot(dx,dy);if(d>.01&&d<20){let q=(d-5)/d*.72;body[i]=place(b.x-dx*q,b.y-dy*q)}}
    // Apply the traveling muscular wave after guide constraints.
    const guide=body.map(p=>({...p})),amp=cfg.species==="python"?4.5:cfg.species==="viper"?5.4:6.6;
    if(!cfg.reduced)for(let i=1;i<body.length;i++){
      const p=guide[i],a=guide[i-1],b=guide[Math.min(i+1,guide.length-1)],dx=axis(b.x-a.x,W),dy=axis(b.y-a.y,H),d=Math.hypot(dx,dy)||1;
      const u=i/Math.max(1,body.length-1),r=snakeRadius(cfg.species,i*5,s.length,s.bolus),wave=Math.sin(s.travelPhase-i*.39)*amp*Math.sin(u*Math.PI/2)*Math.min(1,i/5);
      const valid=gain=>{const q=place(p.x-dy/d*wave*gain,p.y+dx/d*wave*gain),prev=body[i-1],mid=place(prev.x+axis(q.x-prev.x,W)*.5,prev.y+axis(q.y-prev.y,H)*.5);return (cfg.boundary==="wrap"||q.x>=r&&q.x<=W-r&&q.y>=r&&q.y<=H-r)&&!solid(q.x,q.y,r*.85)&&!solid(mid.x,mid.y,r*.72)};
      let gain=1;if(!valid(1)){let low=0,high=1;for(let k=0;k<5;k++){const mid=(low+high)*.5;if(valid(mid))low=mid;else high=mid}gain=low}
      s.waveClearance??=[];const old=s.waveClearance[i]??1;gain=Math.min(gain,old+dt*4);s.waveClearance[i]=gain;
      body[i]=place(p.x-dy/d*wave*gain,p.y+dx/d*wave*gain);
    }
    s.body=body;
    s.markClock+=dt;
    if(s.markClock>=.075){s.markClock=0;const p=body.at(-1),q=body.at(-2);if(p&&q)mark(p.x,p.y,Math.atan2(axis(q.y-p.y,H),axis(q.x-p.x,W)),"snake")}
    const mouth=place(h.x+Math.cos(h.a)*dimensions.hl*.8,h.y+Math.sin(h.a)*dimensions.hl*.8);
    let injury=false;
    for(let i=3;i<body.length;i++){
      const p=body[i],rad=snakeRadius(cfg.species,i*5,s.length,s.bolus);
      if(i>=8&&distance(p,mouth)<rad+dimensions.width*.56){die("Self collision");return}
      if(solid(p.x,p.y,rad*.82))injury=true;
      const prev=body[i-1],mid=place(prev.x+axis(p.x-prev.x,W)*.5,prev.y+axis(p.y-prev.y,H)*.5),mr=snakeRadius(cfg.species,(i-.5)*5,s.length,s.bolus);
      if(solid(mid.x,mid.y,mr*.82))injury=true;
      if(cfg.boundary!=="wrap"&&(p.x-rad<0||p.y-rad<0||p.x+rad>W||p.y+rad>H))injury=true;
    }
    if(injury){s.health-=dt*14;if(s.health<=0){die("Body injury");return}}
    const fi=s.capture&&s.capture.age<.34?-1:s.food.findIndex(f=>distance(f,mouth)<(f.type==="pellet"?7:9)&&(f.z||0)<5);if(fi>=0)eat(fi);
    if(cfg.mode!=="classic"){s.hunger=Math.max(0,s.hunger-dt*(cfg.difficulty==="hard"?2.1:cfg.difficulty==="easy"?.65:1.15));if(s.hunger===0){s.health-=dt*5;if(s.health<=0)die("Starvation")}}
  }
  function step(dt){if(s.dead)return;s.age+=dt;if(s.marks.length&&s.age-s.marks[0].born>10)s.marks=s.marks.filter(p=>s.age-p.born<=10);if(s.capture){s.capture.age+=dt;if(s.capture.age>.55)s.capture=null;}s.bolus=s.bolus.filter(b=>(b.age+=dt)<15);preyStep(dt);if(classic){s.acc+=dt;let period=gridPeriod();while(s.acc>=period&&!s.dead){s.acc-=period;gridStep()}if(!s.dead){let fi=s.food.findIndex(f=>Math.floor(f.x/C)===s.cells[0].x&&Math.floor(f.y/C)===s.cells[0].y);if(fi>=0)eat(fi)}}else{organicStep(dt);s.grassClock+=dt;if(s.grassClock>=1/30){if(cfg.habitat==="grassland"||cfg.habitat==="wetlands")s.grassContact=bendGrass(s.plants,s.body,s.food,s.grassClock,cfg.boundary==="wrap");s.grassClock=0}}}
  function gridPeriod(){return Math.max(.065,16/(Number(cfg.speed)+Math.min(85,s.score*.11)))}
  function visualBody(){if(!classic)return s.body;let t=clamp(s.acc/gridPeriod(),0,1);return s.cells.map((p,i)=>{let old=s.prevCells[i]||p,dx=p.x-old.x,dy=p.y-old.y;if(Math.abs(dx)>1||Math.abs(dy)>1)return{x:p.x*C+8,y:p.y*C+8};return{x:(old.x+dx*t)*C+8,y:(old.y+dy*t)*C+8}})}
  return {s,cfg,classic,step,steer,visualBody,gridPeriod,solid,headContact,consume:()=>{let e=s.event;s.event="";return e},serialize:()=>JSON.parse(JSON.stringify(s))};
}
