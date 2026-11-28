import {Gel} from './material.mjs';
const gels=[new Gel(),new Gel()];let run=true,seq=0;
onmessage=({data:m})=>{if(m.type==='strike')gels[m.id]?.strike(m.point,m.dir);if(m.type==='reset')gels[m.id]?.reset();if(m.type==='pause')run=!m.value;if(m.type==='clear')gels.forEach(g=>g.reset());};
setInterval(()=>{if(!run)return;for(const g of gels){g.step();g.step();g.step();g.step();}const blocks=gels.map(g=>g.snapshot());postMessage({seq:++seq,blocks},blocks.flatMap(g=>[g.u.buffer,g.damage.buffer]));},1000/30);
