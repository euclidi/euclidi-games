import assert from 'node:assert/strict';
import * as core from './core.mjs';
const tests=[];
function check(name,fn){assert.ok(fn(),name);tests.push(name)}
check("four biomes and five modes",()=>Object.keys(core.biomes).length===4&&Object.keys(core.modes).length===5);
check("seed deterministic",()=>JSON.stringify(core.create({seed:3}).obstacles)===JSON.stringify(core.create({seed:3}).obstacles));
check("sprint accelerates and spends stamina",()=>{let s=core.create();for(let i=0;i<120;i++)core.step(s,{sprint:true,throttle:1});return s.p.speed>20&&s.p.stamina<.9});
check("brake decelerates",()=>{let s=core.create();s.p.speed=20;for(let i=0;i<60;i++)core.step(s,{brake:true});return s.p.speed<1});
check("steering changes heading",()=>{let s=core.create();core.step(s,{steer:1});return s.p.yaw>0});
check("pounce requires speed",()=>{let s=core.create();core.step(s,{pounce:true,throttle:0});return s.p.pounce===0});
check("capture ends quick hunt",()=>{let s=core.create();s.p.speed=15;s.prey.x=0;s.prey.z=1.4;s.prey.yaw=0;core.step(s,{pounce:true});return s.status==="won"&&s.captures===1});
check("circuit advances target",()=>{let s=core.create({mode:"circuit"});s.p.speed=15;s.prey.x=0;s.prey.z=1.4;s.prey.yaw=0;core.step(s,{pounce:true});return s.status==="running"&&s.stage===2&&s.captures===1});
check("endurance recovery remains limited",()=>{let s=core.create({mode:"endurance"});s.p.speed=15;s.p.stamina=.4;s.prey.x=0;s.prey.z=1.4;core.step(s,{pounce:true});return s.p.stamina<.6});
check("free roam unlimited",()=>{let s=core.create({mode:"free"});s.elapsed=1000;core.step(s,{});return s.status==="running"});
check("time limit",()=>{let s=core.create({mode:"time"});s.elapsed=120;core.step(s);return s.status==="lost"});
check("prey changes position",()=>{let s=core.create();let z=s.prey.z;for(let i=0;i<60;i++)core.step(s);return s.prey.z!==z});
check("gait weights sum to one",()=>[0,2,4,8,15,28].every(v=>{const g=core.gait(v);return Math.abs(g.idle+g.walk+g.trot+g.run+g.jump-1)<1e-8}));
check("stable finite state",()=>{let s=core.create({mode:"free",biome:"rocks"});for(let i=0;i<7200;i++)core.step(s,{steer:Math.sin(i*.03),sprint:i%100<60,pounce:i%180===0});return [s.p.x,s.p.z,s.p.speed,s.p.stamina,s.prey.x,s.prey.z].every(Number.isFinite)&&s.p.stamina>=0&&s.p.stamina<=1});
check("terrain varies by biome",()=>core.height(40,80,core.biomes.rocks)!==core.height(40,80,core.biomes.plains));
check("trot is distinct",()=>core.gait(8).trot>.9&&core.gait(8).run===0);
check("jump one-hot",()=>core.gait(20,true,true).jump===1);
check("all biome combinations stay finite",()=>Object.keys(core.modes).every(mode=>Object.keys(core.biomes).every(biome=>{const s=core.create({mode,biome});for(let i=0;i<300;i++)core.step(s,{steer:Math.sin(i/30),sprint:i<100});return Number.isFinite(s.p.x+s.prey.z+s.elapsed)})));
check("spawn near world edge stays inside",()=>{let s=core.create({mode:"circuit"});s.p.x=180;s.p.z=180;s.p.speed=15;s.prey.x=180;s.prey.z=181.4;s.prey.yaw=0;core.step(s,{pounce:true});return Math.max(Math.abs(s.prey.x),Math.abs(s.prey.z))<190});
console.log(tests.length+" WILD RUSH core checks passed");

import {adaptiveHunt} from './adaptive-hunt.mjs';
let runs=[];for(const biome of Object.keys(core.biomes))for(const mode of Object.keys(core.modes)){const r=adaptiveHunt(core,mode,biome);runs.push(r);if(mode==='free')assert.ok(r.captures>=3,JSON.stringify(r));else assert.equal(r.status,'won',JSON.stringify(r))}console.log('Adaptive pursuit matrix',JSON.stringify(runs));
