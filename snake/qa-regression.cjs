function run(model,game,audio){
 const api=new Function(model+";return {createGame,rockField,snakeDimensions,snakeRadius,snakeModeConfig,bendGrass}")();
 new Function(game);new Function(audio);
 const base={mode:"organic",movement:"organic",food:"prey",habitat:"grassland",growth:"biological",boundary:"wall",obstacles:0,speed:80,sensitivity:1,difficulty:"normal",species:"grass",pattern:"diamond",reduced:false,classicArt:"8-bit"};
 const tests=[];function check(name,v){if(!v)throw Error("FAIL "+name);tests.push(name)}
 const make=c=>api.createGame({...base,...c},42);
 for(const species of ["grass","viper","python"]){
   let q=make({species,habitat:"arcade"}),d=api.snakeDimensions(species);
   check(species+" wall",q.headContact(480-d.hl+1,160,0)==="Boundary collision");
   check(species+" open",q.headContact(240,160,0)==="");
   q.s.rocks=[{x:240,y:150,w:24,h:20,kind:"rock"}];
   check(species+" rock",q.headContact(240-d.hl+3,160,0)==="Obstacle collision");
   check(species+" neck continuity",Math.abs(api.snakeRadius(species,-.0001,80)-api.snakeRadius(species,0,80))<.01);
 }
 let q=make({habitat:"arcade"});q.s.head={x:100,y:160,a:0};q.s.trail=Array.from({length:260},(_,i)=>({x:100-i*2,y:160,a:0}));q.s.food=[{type:"mouse",x:154,y:160,a:0,t:1,v:0,shelter:{x:155,y:160},frame:0}];q.step(1/120);
 check("shelter arrival",q.s.food[0].activity==="hide"&&q.s.food[0].v===0&&q.s.food[0].hideLeft>0);
 q.s.food[0].x=130;q.s.food[0].y=160;q.step(1/120);check("close predator interrupts hiding",q.s.food[0].hideLeft===0&&q.s.food[0].activity!=="hide");
 let p=make({boundary:"wrap"}),p2=make({boundary:"wrap"});
 for(let i=0;i<300;i++){p.steer(Math.cos(i/100),Math.sin(i/100));p2.steer(Math.cos(i/100),Math.sin(i/100));p.step(1/120);p2.step(1/120)}
 check("determinism",JSON.stringify(p.s)===JSON.stringify(p2.s));
 check("finite body",p.s.body.every(x=>Number.isFinite(x.x)&&Number.isFinite(x.y)));
 let old=p.serialize();delete old.marks;delete old.markClock;check("legacy saves",Array.isArray(api.createGame(base,1,old).s.marks));
 const src=game.slice(game.indexOf("  const pixels="),game.indexOf("  function render(g)"));
 const r=new Function("W","H","cfg","clamp","rockField","snakeDimensions","snakeRadius",src+";return {drawScene,pixels,depth,organicInk,organicSurface,organicOutline}")(480,320,{grid:.16,reduced:false},(x,a,b)=>Math.max(a,Math.min(b,x)),api.rockField,api.snakeDimensions,api.snakeRadius);
 for(const species of ["grass","viper","python"])for(const wrap of [false,true]){
   let z=make({species,habitat:"arcade",boundary:wrap?"wrap":"wall"}),x=wrap?4:240;
   z.s.body=Array.from({length:22},(_,i)=>({x:(x-42*Math.sin(i*.12)+480)%480,y:160+42*(1-Math.cos(i*.12))}));z.s.head={...z.s.body[0],a:0};z.s.food=[];z.s.rocks=[];r.drawScene(z);
   check(species+" "+(wrap?"wrapped":"curved")+" continuity",z.s.body.every(p=>r.depth[Math.round(p.y)*480+Math.round(p.x)%480]<=1));
 }
 for(const art of ["8-bit","16-bit","32-bit"]){
   let z=make({mode:"classic",movement:"grid",habitat:"arcade",food:"pellets",boundary:"wrap",classicArt:art});z.s.cells=[{x:0,y:10},{x:29,y:10},{x:28,y:10},{x:27,y:10},{x:26,y:10}];z.s.head={x:8,y:168,a:0};z.s.food=[];z.s.rocks=[];r.drawScene(z);
   check(art+" edge bridge",r.pixels[168*480+479]>80&&r.pixels[168*480]>80);
   z.step(.21);check(art+" grid movement",z.s.cells[0].x===1);
 }
 // Shelter lifecycle, wrapped prey, capture cadence and articulated raster.
 let frog=make({habitat:"arcade"});frog.s.food=[{type:"frog",x:350,y:160,a:0,t:1,v:0,shelter:{x:355,y:160},frame:0}];frog.step(1/120);
 check("frog clears stale shelter",!frog.s.food[0].shelter);
 let wrapPrey=make({boundary:"wrap",habitat:"arcade"});wrapPrey.s.head={x:180,y:168,a:0};wrapPrey.s.food=[{type:"mouse",x:479.8,y:70,a:0,t:1,v:48,frame:0,phase:1}];wrapPrey.step(1/120);
 check("prey wraps without sticking",wrapPrey.s.food[0].x<2);
 let feeding=make({habitat:"arcade",boundary:"wrap"});feeding.s.food=[{type:"mouse",x:181,y:168,a:0,t:1,v:0,frame:0},{type:"mouse",x:183,y:168,a:0,t:1,v:0,frame:0}];
 feeding.step(1/120);check("single capture begins feeding",feeding.s.caught===1&&feeding.s.capture.type==="mouse");feeding.step(1/120);check("feeding prevents duplicate rapid capture",feeding.s.caught===1);
 feeding.s.food=[];feeding.s.capture.age=.16;r.drawScene(feeding);const gape=r.pixels.reduce((a,b,i)=>(a+b*(i+1))>>>0,0);feeding.s.capture=null;r.drawScene(feeding);check("feeding changes actual raster",gape!==r.pixels.reduce((a,b,i)=>(a+b*(i+1))>>>0,0));
 let edge=make({boundary:"wrap",habitat:"arcade"});edge.s.body=[];edge.s.food=[{type:"mouse",x:1,y:80,a:0,frame:0,v:0}];edge.s.rocks=[];r.drawScene(edge);check("prey sprite crosses edge",r.pixels.slice(75*480,85*480).some((v,i)=>i%480>474&&v>100));
 const meshSigs=[];
 for(const art of ["64-bit","Modern"]){
   let z=make({mode:"classic",movement:"grid",habitat:"arcade",food:"pellets",boundary:"wrap",classicArt:art});
   z.s.cells=[{x:0,y:10},{x:29,y:10},{x:28,y:10},{x:27,y:10},{x:26,y:10}];z.s.head={x:8,y:168,a:0};z.s.food=[{x:240,y:160,type:"pellet"}];z.s.rocks=[];r.drawScene(z);
   check(art+" real triangle depth",r.depth.some(v=>v< -5));
   check(art+" edge continuity",r.pixels[168*480+479]>70&&r.pixels[168*480]>70);
   const sig=r.pixels.reduce((a,b,i)=>(a+b*(i+1))>>>0,0);meshSigs.push(sig);
   z.step(.21);check(art+" grid rules",z.s.cells[0].x===1);
   z.s.food=[];r.drawScene(z);check(art+" fruit mesh changed raster",r.pixels.reduce((a,b,i)=>(a+b*(i+1))>>>0,0)!==sig);
 }
 check("volumetric tiers distinct raster",new Set(meshSigs).size===2);
 let swim=make({habitat:"arcade",boundary:"wrap"}),still=make({habitat:"arcade",boundary:"wrap",reduced:true});
 let maxSway=0;for(let i=0;i<100;i++){swim.step(1/120);still.step(1/120);maxSway=Math.max(maxSway,Math.abs(swim.s.body.at(-1).y-still.s.body.at(-1).y))}
 const flat=still.s.body.at(-1);check("tail sway preserved",maxSway>3);
 check("reduced motion straight tail",Math.abs(flat.y-still.s.head.y)<.01);
 check("tail finite",swim.s.body.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)));
 const classicCfg=api.snakeModeConfig({...base,habitat:"desert",food:"prey"},"classic"),organicCfg=api.snakeModeConfig({...base,habitat:"arcade",food:"pellets"},"organic");
 check("classic preview uses launch rules",classicCfg.movement==="grid"&&classicCfg.food==="pellets"&&classicCfg.habitat==="arcade");
 check("organic preview uses launch rules",organicCfg.movement==="organic"&&organicCfg.food==="prey"&&organicCfg.habitat==="grassland");
 check("custom preview preserves choices",api.snakeModeConfig({...base,habitat:"desert",food:"mixed"},"custom").food==="mixed");
 let qslow=make({habitat:"arcade",boundary:"wrap",speed:45}),qfast=make({habitat:"arcade",boundary:"wrap",speed:90});for(let i=0;i<30;i++){qslow.step(1/120);qfast.step(1/120)}
 check("muscle phase follows travel speed",Math.abs(qfast.s.travelPhase-2*qslow.s.travelPhase)<.001);
 check("initial classic size applied by model",make({mode:"classic",movement:"grid",initialSize:9}).s.cells.length===9);
 check("initial organic size visible before stepping",make({initialSize:9}).s.body.length===25);
 // Periodic habitat continuity and save/resume simulation equivalence.
 const plant={x:2,y:2,size:8,v:0}, actor={x:478,y:318};
 const wrapped={...plant}, wall={...plant};
 api.bendGrass([wrapped],[actor],[],.05,true);api.bendGrass([wall],[actor],[],.05,false);
 check("grass bends across both wrap seams",wrapped.bx>0&&wrapped.by>0);
 check("solid-wall grass ignores opposite edge",wall.bx===0&&wall.by===0);
 let savedGame=make({boundary:"wrap",habitat:"grassland"});
 for(let i=0;i<3;i++)savedGame.step(1/120);
 let restored=api.createGame(savedGame.cfg,42,savedGame.serialize());
 for(let i=0;i<9;i++){savedGame.step(1/120);restored.step(1/120)}
 check("save resume preserves grass update phase",JSON.stringify(savedGame.s)===JSON.stringify(restored.s));
 let seam=make({habitat:"grassland",boundary:"wrap"});
 seam.s.body=[];seam.s.food=[];seam.s.rocks=[];seam.s.plants=[];seam.s.marks=[{x:1,y:160,a:0,type:"snake",born:0}];r.drawScene(seam);
 check("slither raster crosses horizontal seam",r.pixels[160*480+479]>50);
 seam.s.marks=[{x:240,y:1,a:Math.PI/2,type:"snake",born:0}];r.drawScene(seam);
 check("slither raster crosses vertical seam",r.pixels[319*480+240]>50);
 seam.s.marks=[];seam.s.plants=[{x:1,y:160,v:0,size:10,bx:-7,by:0}];r.drawScene(seam);
 check("grass raster crosses seam",r.pixels.slice(150*480,170*480).some((v,i)=>i%480>470&&v>75));
 seam.s.food=[{type:"mouse",x:100,y:1,a:0,t:1,v:48,frame:7.99,phase:1,idleWait:10}];seam.s.plants=[];seam.s.head={x:240,y:160,a:0};seam.s.trail=Array.from({length:260},(_,i)=>({x:(240-i*2+480)%480,y:160,a:0}));seam.step(1/120);
 check("terrain marks use canonical coordinates",seam.s.marks.length>0&&seam.s.marks.some(p=>p.type==="mouse"&&p.y>317)&&seam.s.marks.every(p=>p.x>=0&&p.x<480&&p.y>=0&&p.y<320));
 // Organic visual grammar and contact layering.
 check("world light upper left is lighter than lower right",r.organicSurface(155,-.6,-.6,.5)<r.organicSurface(155,.6,.6,.5));
 check("organic material uses shared indexed tones",Array.from({length:256},(_,i)=>r.organicInk(i)).every(v=>[0,16,28,40,56,72,88,104,120,136,152,168,184,200,216,232,248,255].includes(v)));
 check("organic outline is stronger on shadow edge",r.organicOutline(-.5,-.5)<r.organicOutline(.5,.5));
 let artScene=make({habitat:"grassland",boundary:"wall"});artScene.s.rocks=[];artScene.s.food=[];artScene.s.plants=[];artScene.s.age=.5;
 artScene.s.head={x:240,y:160,a:0};artScene.s.body=Array.from({length:20},(_,i)=>({x:240-i*5,y:160}));r.drawScene(artScene);const clean=Array.from(r.pixels),mask=Array.from(r.depth);
 artScene.s.plants=[{x:180,y:163,v:1,size:12,bx:2,by:-4}];r.drawScene(artScene);
 check("foreground grass does not overpaint snake surface",mask.every((v,i)=>v>1||r.pixels[i]===clean[i]));
 let tongue=make({habitat:"arcade",boundary:"wrap"});tongue.s.head={x:468,y:160,a:0};tongue.s.body=Array.from({length:16},(_,i)=>({x:468-i*5,y:160}));tongue.s.food=[];tongue.s.rocks=[];tongue.s.age=.04;r.drawScene(tongue);
 check("tongue crosses wrap seam",r.pixels[160*480]>180);
 for(const type of ["mouse","frog","lizard"]){let animal=make({habitat:"arcade",boundary:"wall"});animal.s.body=[];animal.s.food=[{type,x:240,y:160,a:0,frame:0,v:0}];animal.s.rocks=[];r.drawScene(animal);check(type+" shared silhouette raster",r.pixels.slice(145*480,175*480).some(v=>v===200||v===216));}
 return tests;
}
const fs=require("node:fs"),path=require("node:path");
const read=name=>fs.readFileSync(path.join(__dirname,name),"utf8");
const results=run(read("model.js"),read("game.js"),read("soundscape.js"));for(const name of results)console.log("PASS",name);console.log(results.length+" assertions passed");
