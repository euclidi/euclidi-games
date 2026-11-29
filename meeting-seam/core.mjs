export function createMine(seed=2401){
 const W=800,H=220,F=166,Q=2,C=W/Q,R=H/Q;
 let rng=seed;const rnd=()=>((rng=Math.imul(rng,1664525)+1013904223|0)>>>0)/4294967296;
 const density=new Uint8Array(C*R),material=new Uint8Array(C*R);
 const posts=[{x:30,d:1},{x:90,d:1},{x:710,d:-1},{x:770,d:-1}],lamps=[40,95,705,760],rail=new Uint8Array(50),piles=[],rubble=[],chips=[],risk=new Float32Array(100);
 const miners=[{name:"Arthur",d:1,x:85,cart:40,job:"plan",load:0,earned:0,stamina:100,phase:0,travel:0,level:1,cap:10},{name:"Elias",d:-1,x:715,cart:760,job:"plan",load:0,earned:0,stamina:100,phase:0,travel:0,level:1,cap:7}];
 const m={W,H,F,Q,C,R,density,material,posts,lamps,rail,piles,rubble,chips,risk,miners,time:0,credits:0,falls:0,removed:0,revision:1,linked:false,log:"Two miners begin work."};
 const idx=(x,y)=>Math.floor(y/Q)*C+Math.floor(x/Q);
 const solid=(x,y)=>x<0||x>=W||y<0||y>=H||density[idx(x,y)]>0;
 const open=x=>x>8&&x<W-8&&[12,32,52].every(v=>!solid(x,F-v));
 const roof=x=>{for(let y=F-10;y>24;y-=2)if(solid(x,y))return y+2;return 24};
 for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2){let i=idx(x,y),v=Math.sin(y*.11+Math.sin(x*.021)*2)+.42*Math.cos(x*.046);material[i]=v>.65?1:v<-.6?2:0;let edge=120+5*Math.sin(y*.31)+3*Math.cos(y*.13);density[i]=(x<edge||x>W-edge)&&y>F-104+3*Math.sin(x*.08)&&y<F?0:255}
 for(let i=0;i<7;i++){rail[i]=2;rail[49-i]=2}
 const railAt=x=>rail[Math.max(0,Math.min(49,Math.floor(x/16)))]===2;
 const railOccupied=i=>[miners[0].cart-10,miners[0].cart+10].some(x=>Math.floor(x/16)===i);
 const onTrack=x=>x>=12&&x<=W-12&&railAt(x-10)&&railAt(x+10)&&railAt(x);
 let pileId=0,rockId=0;
 const addPile=(x,n,v=n,mat=0,source=[],d=1)=>{
   let p=piles.find(p=>Math.abs(p.x-x)<13&&p.mat===mat);if(!p){p={x,n:0,v:0,mat,id:++pileId};piles.push(p)}
   p.n+=n;p.v+=v;
   const count=Math.max(1,Math.ceil(n*3.5)),weights=Array.from({length:count},()=>.25+rnd()**1.8*2.2),sum=weights.reduce((a,b)=>a+b,0);
   for(let i=0;i<count;i++){
     const mass=n*weights[i]/sum,r=Math.max(1.05,Math.min(4.4,Math.sqrt(mass)*4.6)),q=source[Math.floor(rnd()*source.length)]||{x:x+(rnd()-.5)*10,y:F-20-rnd()*14};
     let X=q.x-d*(r+2),Y=Math.min(F-r,q.y);
     for(let k=0;k<24&&solid(X,Y);k++)X-=d*2;
     if(solid(X,Y)){X=x;Y=F-r-2}
     rubble.push({id:++rockId,pile:p.id,mat,mass,r,x:X,y:Y,vx:-d*(9+rnd()*28)+(rnd()-.5)*14,vy:-8-rnd()*32,angle:rnd()*Math.PI*2,spin:(rnd()-.5)*7,shape:Math.floor(rnd()*12)});
   }
 };
 function takeRubble(p,n,x){
   let left=n;const parts=rubble.filter(q=>q.pile===p.id).sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x));
   for(let q of parts){if(left<=1e-9)break;let take=Math.min(left,q.mass);q.mass-=take;left-=take;if(q.mass>1e-9)q.r=Math.max(.6,q.r*Math.sqrt(q.mass/(q.mass+take)))}
   for(let i=rubble.length-1;i>=0;i--)if(rubble[i].mass<=1e-9)rubble.splice(i,1);
 }
 function terrainRock(q){
   if(q.y>F-q.r){q.y=F-q.r;if(q.vy>0)q.vy*=-.12;q.vx*=.78;q.spin*=.8}
   q.x=Math.max(q.r+1,Math.min(W-q.r-1,q.x));q.y=Math.max(q.r+2,q.y);
   for(let pass=0;pass<2;pass++)for(let j=0;j<8;j++){let a=j*Math.PI/4,dx=Math.cos(a),dy=Math.sin(a),r=q.r*.90;
     if(solid(q.x+dx*r,q.y+dy*r)){q.x-=dx*.85;q.y-=dy*.85;let dot=q.vx*dx+q.vy*dy;if(dot>0){q.vx-=dot*dx*1.14;q.vy-=dot*dy*1.14}}}
   q.y=Math.min(F-q.r,q.y);
 }
 function settleRubble(dt){
   if(!rubble.length)return;
   for(let q of rubble){q.ox=q.x;q.oy=q.y;q.vy=Math.min(95,q.vy+245*dt);q.vx*=.992;q.x+=q.vx*dt;q.y+=q.vy*dt;terrainRock(q)}
   for(let iter=0;iter<4;iter++){
     let buckets=new Map();
     for(let q of rubble){let key=Math.floor(q.x/10)+Math.floor(q.y/10)*128;if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(q)}
     for(let q of rubble){let ix=Math.floor(q.x/10),iy=Math.floor(q.y/10);for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)for(let b of buckets.get(ix+dx+(iy+dy)*128)||[]){
       if(b.id<=q.id)continue;let X=b.x-q.x,Y=b.y-q.y,d=Math.hypot(X,Y),r=(q.r+b.r)*.94;if(d>=r)continue;
       if(d<.00001){X=(q.id%2?1:-1);Y=.08;d=Math.hypot(X,Y)}
       let nx=X/d,ny=Y/d,pen=r-d,wa=b.mass/(q.mass+b.mass),wb=1-wa;
       q.x-=nx*pen*wa*.9;q.y-=ny*pen*wa*.9;b.x+=nx*pen*wb*.9;b.y+=ny*pen*wb*.9;
       let vn=(b.vx-q.vx)*nx+(b.vy-q.vy)*ny;
       if(vn<0){let j=-vn*1.08;q.vx-=nx*j*wa;q.vy-=ny*j*wa;b.vx+=nx*j*wb;b.vy+=ny*j*wb}
       if(Math.abs(nx)<.19&&Math.abs(ny)>.9&&pen>.06){let upper=q.y<b.y?q:b;upper.x+=(upper.id%2?1:-1)*Math.min(.17,pen*.15)}
     }}
     for(let q of rubble){q.y=Math.min(F-q.r,q.y);q.x=Math.max(q.r+1,Math.min(W-q.r-1,q.x))}
   }
   for(let q of rubble){terrainRock(q);let dx=q.x-q.ox,dy=q.y-q.oy;q.vx=(q.vx*.25+dx/dt*.75)*.92;q.vy=(q.vy*.25+dy/dt*.75)*.88;if(q.y>=F-q.r-.25){q.vx*=.74;if(Math.abs(q.vy)<12)q.vy=0}q.angle+=dx/Math.max(1,q.r)+q.spin*dt*.35;q.spin*=.91}
 }

 function dig(x,y,d,power=340,collapse=false){
 let n=0,v=0,byMat=[0,0,0],sources=[[],[],[]];for(let Y=Math.max(26,Math.floor((y-10)/2)*2);Y<Math.min(F,y+11);Y+=2)for(let X=Math.max(2,Math.floor((x-11)/2)*2);X<Math.min(W-2,x+12);X+=2){if(((X-x)/11)**2+((Y-y)/10)**2> .84+.28*Math.sin(X*1.7+Y*.8))continue;let i=idx(X,Y);if(!density[i])continue;let mat=material[i];density[i]=Math.max(0,density[i]-power/[1,1.5,.78][mat]);if(!density[i]){n++;byMat[mat]++;sources[mat].push({x:X,y:Y});v+=[1,2,3][mat];if(chips.length<400&&rnd()<.30){let size=.6+Math.pow(rnd(),2.2)*4.1;chips.push({x:X-d*2,y:Y,vx:-d*(12+rnd()*62)/(1+size*.09),vy:-15-rnd()*70,s:size,angle:rnd()*6.28,spin:(rnd()-.5)*12,life:2.0+rnd()*1.3,mat})}}}
 if(n){m.removed+=n;let drop=Math.max(8,Math.min(W-8,x-d*15));for(let k=0;k<36&&solid(drop,F-4);k++)drop-=d*2;drop=Math.max(8,Math.min(W-8,drop));byMat.forEach((count,mat)=>{if(count)addPile(drop,count*.055,count*.055*[1,2,3][mat],mat,sources[mat],d)})}m.revision++;return n
 }
 function face(a){let best=null;for(let y=F-94;y<=F-4;y+=6){for(let x=a.d>0?6:W-6;x>0&&x<W;x+=2*a.d){if(solid(x,y)){if(!best||a.d*(x-best.x)<0||(x===best.x&&Math.abs(y-(F-42))<Math.abs(best.y-(F-42))))best={x,y};break}}}return best}
 function span(x){if(!open(x))return 0;let L=x,R=x;for(let z=x;z>=Math.max(8,x-135);z-=3){L=z;if(!open(z)||posts.some(p=>Math.abs(p.x-z)<4))break}for(let z=x;z<=Math.min(W-8,x+135);z+=3){R=z;if(!open(z)||posts.some(p=>Math.abs(p.x-z)<4))break}return (R-L)/[.85,1.25,.72][material[idx(x,Math.max(0,roof(x)-4))]]}
 const side=(a,x)=>a.d*(x-W/2)<=12;
 const base=a=>a.d>0?40:W-40;
 // The runtime replaces these conservative defaults with the actual atlas sockets.
 const SWING_DURATION=1.44, STRIKE=.61, DRILL_DURATION=.84;
 let motion={mine:{x:32,y:-42},mine_high:{x:28,y:-66},mine_low:{x:31,y:-19}};
 const motionSamples={},drillMotion={mine:{x:38,y:-42},mine_high:{x:34,y:-65},mine_low:{x:32,y:-18}};
 function configureDrill(profile){for(let k of Object.keys(drillMotion)){let q=profile[k];if(Array.isArray(q)&&q.length>=24){let v=q[Math.floor(q.length*.53)];if(v&&v.x>12&&v.x<70&&v.y<0)drillMotion[k]=v}}}
 function configureMotion(profile){for(let k of Object.keys(motion)){let q=profile[k];if(Array.isArray(q)&&q.length>=24&&q.every(v=>Number.isFinite(v.x+v.y))){motionSamples[k]=q;let v=q[Math.floor(STRIKE*q.length)];if(v.x>8&&v.x<65&&v.y<0)motion[k]={...v};}else if(q&&Number.isFinite(q.x+q.y)&&q.x>8&&q.x<65&&q.y<0&&q.y>-115)motion[k]={x:q.x,y:q.y}}}
 function pickAt(clip,phase){let q=motionSamples[clip];if(!q)return null;let i=Math.max(0,Math.min(q.length-1,Math.floor(phase*q.length)));return q[i]}
 function selectContact(f){let opts=[];for(let [clip,q] of Object.entries(motionSamples))for(let i=Math.ceil(.49*q.length);i<=Math.floor(.62*q.length);i++){let v=q[i];if(v.x<15||v.x>60||v.y>=0)continue;opts.push({clip,tip:v,contact:(i+.25)/q.length,error:Math.abs(F+v.y-f.y)})}opts.sort((a,b)=>a.error-b.error||b.tip.x-a.tip.x);return opts[0]||null}
 function selectSwing(f){let exact=selectContact(f);if(exact)return exact;let k=Object.keys(motion).sort((a,b)=>Math.abs(motion[a].y-(f.y-F))-Math.abs(motion[b].y-(f.y-F)))[0];return {clip:k,tip:motion[k],contact:STRIKE}}
 function clearSwing(x,d,clip){let q=motionSamples[clip];if(q){for(let i=0;i<Math.ceil(q.length*.46);i++){let v=q[i];if(v.y>-60)continue;for(let dx of [-4,0,4])for(let dy of [-4,0]){let X=x+d*v.x+dx,Y=F+v.y+dy;if(solid(X,Y))return {x:X,y:Y}}}return null}for(let y=F-96;y<=F-64;y+=8)for(let dx=-15;dx<=12;dx+=6)if(solid(x+dx*d,y))return {x:x+dx*d,y};return null}

 function set(a,job,goal,data){a.job=job;a.goal=goal;a.data=data;a.phase=0;a.moving=false;a.struck=false;a.impactAt=null}
 function plan(a){
 const f=face(a),front=f?f.x:W/2;
 if(a.stamina<15){set(a,"rest",a.x);return}
 if(a.load>.01){set(a,"turn",a.cart+a.d*24);return}
 const pp=posts.filter(p=>a.d*(front-p.x)>0&&side(a,p.x)).sort((p,q)=>a.d*(q.x-p.x))[0];
 let last=pp?pp.x:base(a),goal=front-a.d*27;
 if(a.d*(front-last)>(a.d>0?64:76)&&open(goal)&&!posts.some(p=>Math.abs(p.x-goal)<16)){set(a,"support",goal);return}
 const loose=piles.filter(p=>p.n>.1&&side(a,p.x)&&a.d*(front-p.x)>-10).sort((p,q)=>Math.abs(p.x-a.x)-Math.abs(q.x-a.x));
 const total=loose.reduce((n,p)=>n+p.n,0);
 const gaps=[];for(let x=base(a);a.d*(front-x)>27;x+=a.d*16){let i=Math.floor(x/16);if(rail[i]<2&&open(i*16+8))gaps.push(i)}
 if(gaps.length&&(a.d>0||gaps.length>=3||!f)){set(a,"rail",gaps[0]*16+8,gaps[0]);return}
 if(loose.length&&(total>=a.cap*.75||!f)){set(a,"fetch",a.cart-a.d*24,loose[0]);return}
 if(open(goal)&&!lamps.some(x=>Math.abs(x-goal)<80)){set(a,"lamp",goal);return}
 if(!f){set(a,"idle",a.x);return}
 if(a.d>0){
 const swing=selectSwing(f),goal=Math.max(12,Math.min(W-12,front-a.d*swing.tip.x)),clear=clearSwing(goal,a.d,swing.clip);
 if(clear){set(a,"clearance",Math.max(12,Math.min(W-12,clear.x-a.d*18)),clear);return}
 // Choose the nearest surface height this swing can actually reach. Outlying roof/floor
 // material is trimmed with a short controlled chisel action before a full overhead strike.
 if(Math.abs(F+swing.tip.y-f.y)>14){set(a,"clearance",Math.max(12,Math.min(W-12,front-a.d*24)),f);return}
 set(a,"mine",goal,{...f,clip:swing.clip,tip:swing.tip,contact:swing.contact});
 }else {let clip=Object.keys(drillMotion).sort((u,v)=>Math.abs(F+drillMotion[u].y-f.y)-Math.abs(F+drillMotion[v].y-f.y))[0],tip=drillMotion[clip];set(a,"mine",Math.max(12,Math.min(W-12,front-a.d*tip.x)),{...f,clip,tip,contact:.53});}
 }
 function move(a,dt){let dx=a.goal-a.x,sgn=Math.sign(dx)||a.d,step=Math.min(Math.abs(dx),dt*(a.d>0?32:37)*(a.job==="haul"?.72:1)/(1+Math.min(12,piles.filter(p=>Math.abs(p.x-a.x)<12).reduce((n,p)=>n+p.n,0))*.04));a.x+=sgn*step;a.dir=sgn;a.travel+=step;a.moving=step>.001;return Math.abs(a.goal-a.x)<.05}
 function agent(a,dt){
 if(a.job==="plan"||a.job==="idle"){plan(a);return}
 if(a.job==="rest"){a.stamina=Math.min(100,a.stamina+dt*22);if(a.stamina>=95)set(a,"plan",a.x);return}
 if((a.job==="mine"||a.job==="clearance")&&!a.struck&&!solid(a.data.x,a.data.y)){set(a,"plan",a.x);return}
 let arrived;
 if(a.job==="push"||a.job==="haul"){
   const dir=a.job==="push"?a.d:-a.d,target=a.goal+dir*24,delta=target-a.cart;
   const speed=(a.d>0?25:29)*(a.job==="haul"?.78:1),next=a.cart+Math.sign(delta)*Math.min(Math.abs(delta),speed*dt);
   a.dir=dir;
   if(a.d>0&&!onTrack(next)){
     a.moving=false;a.phase=0;a.railWait=(a.railWait||0)+dt;
     if(a.railWait>=.48){a.railWait=0;for(let x of [next-10,next,next+10]){let i=Math.floor(x/16);if(i>=0&&i<rail.length&&!solid(i*16+8,F-5)&&!solid(i*16+8,F-19))rail[i]=2}}
     if(!onTrack(next)&&a.job==="push"&&Math.abs(a.data.x-a.cart)<32){a.goal=a.x;arrived=true}else return;
   }else{
     a.railWait=0;let moved=next-a.cart;a.cart=next;a.x=next-dir*24;a.travel+=Math.abs(moved);a.moving=Math.abs(moved)>.001;arrived=Math.abs(delta)<.06;
   }
 }else arrived=move(a,dt);
 if(!arrived)return;a.moving=false;a.phase+=dt;
 let dur=({mine:a.d>0?SWING_DURATION:DRILL_DURATION,clearance:.78,support:a.d>0?2.7:2.2,rail:.9,lamp:.8,fetch:.1,push:.65,haul:1,turn:.12,retreat:.1})[a.job]||1;
 if((a.job==="mine"||a.job==="clearance")&&!a.struck&&a.phase>=dur*(a.job==="clearance"?.68:a.d>0?(a.data.contact||STRIKE):.53)){
 a.struck=true;let power=(a.job==="clearance"?245:a.d>0?390:310)*(1+(a.level-1)*.24);
 let x=a.data.x,y=a.data.y;
 if(a.d>0&&a.job==="mine"){let tx=a.x+a.data.tip.x,ty=F+a.data.tip.y;
 // Prefer the closest solid cell around the measured contact socket; no strike through empty air.
 let best=null;for(let dy=-10;dy<=10;dy+=2)for(let dx=-6;dx<=6;dx+=2){let px=tx+dx,py=ty+dy;if(solid(px,py)){let score=dx*dx+dy*dy;if(!best||score<best.score)best={x:px,y:py,score}}}
 if(best){x=best.x;y=best.y}else power=0;
 }
 if(power){let mat=material[idx(x,y)]||0,removed=dig(x,y,a.d,power),energy=1;
 if(a.d>0&&a.job==="mine"){let q=motionSamples[a.data.clip],j=q?Math.floor((a.data.contact||STRIKE)*q.length):0;if(q&&j>0){let u=q[j],v=q[j-1];energy=Math.max(.65,Math.min(1.35,Math.hypot(u.x-v.x,u.y-v.y)/7));}a.impactAt=m.time;}
 m.lastImpact={x,y,time:m.time,strength:a.job==="clearance"?.42:a.d>0?1:.28,removed,clip:a.data.clip||null,contact:a.data.contact||null,mat,energy,dir:a.d};a.stamina-=a.d>0?2.5:1.4;}
 }
 if(a.phase<dur)return;
 switch(a.job){
 case "mine":case "clearance":break;
 case "support":posts.push({x:a.x,d:a.d});m.log=a.name+" installed a support.";break;
 case "rail":rail[a.data]=a.d>0?2:Math.min(2,rail[a.data]+1);break;
 case "lamp":lamps.push(a.x);break;
 case "fetch":set(a,"push",Math.max(12,Math.min(W-12,a.data.x-a.d*36)),a.data);return;
 case "turn":set(a,"haul",base(a)+a.d*24);return;
 case "push":{a.value=0;for(let p of piles.filter(p=>p.n>.01&&Math.abs(p.x-a.cart)<32)){let n=Math.min(a.cap-a.load,p.n),v=p.v*n/Math.max(.001,p.n);a.value+=v;a.load+=n;p.v-=v;p.n-=n;takeRubble(p,n,a.cart);if(a.load>=a.cap)break}break}
 case "haul":m.credits+=Math.round(a.value||0);a.earned+=a.load;a.load=0;break;
 }
 set(a,"plan",a.x)
 }
 let structural=0;
 function step(dt){m.time+=dt;miners.forEach(a=>agent(a,dt));settleRubble(dt);for(let i=chips.length-1;i>=0;i--){let p=chips[i];p.life-=dt;p.vy+=235*dt;let X=p.x+p.vx*dt,Y=p.y+p.vy*dt;if(solid(X,p.y)&&!solid(p.x,p.y)){p.vx*=-.28;X=p.x}if(Y>=F-p.s||(!solid(X,p.y)&&solid(X,Y))){Y=Math.min(F-p.s,p.y);p.vy=Math.abs(p.vy)<15?0:-Math.abs(p.vy)*.23;p.vx*=.64;p.spin*=.56}p.angle+=p.spin*dt;p.x=X;p.y=Y;if(p.life<=0)chips.splice(i,1)}structural+=dt;if(structural>.6){structural=0;for(let i=1;i<99;i++){let x=i*8,s=span(x);risk[i]=Math.max(0,risk[i]+(s>100?(s-100)*.015:-.2));if(risk[i]>1.5){risk[i]=0;if(dig(x,roof(x)-3,x<W/2?1:-1,650,true)){m.falls++;if(!railOccupied(Math.floor(x/16)))rail[Math.floor(x/16)]=0;m.log="Roof failure damaged the track.";for(let a of miners)if(Math.abs(a.x-x)<26)set(a,"retreat",Math.max(15,Math.min(W-15,a.x-a.d*25)));break}}}}
 m.linked=!face(miners[0]);}
 function act(tool,x,y){if(tool==="dig")dig(x,y,x<W/2?1:-1,430);if(tool==="support"){let i=posts.findIndex(p=>Math.abs(p.x-x)<11);if(i>=0)posts.splice(i,1);else if(open(x))posts.push({x,d:x<W/2?1:-1})}if(tool==="rail"&&open(x)){let i=Math.floor(x/16);if(!railOccupied(i))rail[i]=rail[i]===2?0:2}if(tool==="lamp"&&open(x)){let i=lamps.findIndex(p=>Math.abs(p-x)<12);if(i>=0)lamps.splice(i,1);else lamps.push(x)}if(tool==="rubble"&&open(x))addPile(x,8,0);if(tool==="clear")for(let p of piles)if(Math.abs(p.x-x)<20){takeRubble(p,p.n,x);p.n=p.v=0;}if(tool==="inspect")m.log=solid(x,y)?["Shale","Granite","Coal"][material[idx(x,y)]]:"Roof span index "+span(x).toFixed(1)}
 function upgrade(i){let a=miners[i],cost=a.level*12;if(m.credits>=cost){m.credits-=cost;a.level++;a.cap+=2}}
 return Object.assign(m,{step,act,upgrade,solid,open,roof,span,idx,face,onTrack,configureMotion,configureDrill,clearSwing,pickAt})
}
