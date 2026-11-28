import {Gel} from './material.mjs';
import {loadKernel} from './wasm-bridge.mjs';
const gels=[new Gel(),new Gel()];let run=true,seq=0,backend='JS',steps=gels.map(g=>()=>g.step());
const pending=[];let initialized=false;
function command(m){if(m.type==='strike')gels[m.id]?.strike(m.point,m.dir);if(m.type==='reset')gels[m.id]?.reset();if(m.type==='pause')run=!m.value;if(m.type==='clear')gels.forEach(g=>g.reset());}
onmessage=({data:m})=>{if(initialized)command(m);else pending.push(m);};
try{const attach=await loadKernel();steps=gels.map(g=>attach(g));backend='Rust/WASM';}catch(e){console.warn('Material acceleration unavailable; JS reference solver active:',e.message);}
initialized=true;pending.splice(0).forEach(command);
setInterval(()=>{if(!run)return;for(const step of steps)for(let i=0;i<4;i++)step();const blocks=gels.map(g=>g.snapshot());postMessage({seq:++seq,backend,blocks},blocks.flatMap(g=>[g.u.buffer,g.damage.buffer]));},1000/30);
