// Actual-asset isolated numeric regression. No WebGL or browser input is exercised here.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const window={__dollChunks:[]};
for(let i=0;i<18;i++)new Function('window',read('./mesh/'+String(i).padStart(2,'0')+'.js'))(window);
window.DOLL_ASSET=JSON.parse(window.__dollChunks.join(''));
let src=read('./game.js').split('const vs=`')[0]+`return {step,reset,get metrics(){return {mode,rootY:pelvis.p[1],proxyPenetration,surfaceDepth,maxSurfaceDepth,sweptHits,finite:points.every(p=>p.p.every(Number.isFinite))&&axial.every(l=>Number.isFinite(l.roll)),maxLinkError:Math.max(...links.map(l=>Math.abs(len(sub(l.a.p,l.b.p))-l.length))),mass:points.reduce((s,p)=>s+p.mass,0),up:unit(sub(chest.p,pelvis.p))[1],axial:axial.length,samples:surfaces.reduce((s,g)=>s+g.samples.length,0),peakRoll:Math.max(...axial.map(l=>Math.abs(l.roll)))}},throwBody(angle,axis,vel,spin,passive){active=!passive;const origin=pelvis.p.slice(),q=qa(axis,angle);for(const p of points)p.p=add(origin,qr(q,sub(p.p,origin)));const bottom=Math.min(...points.map(p=>p.p[1]-p.r));for(const p of points){p.p[1]+=.36-bottom;p.prev=sub(p.p,mul(add(vel,cross(spin,sub(p.p,pelvis.p))),DT));}stun=simTime+1.25;mode='limp';assist=0;settled=0;}};})();`;
src=src.replace("(()=>{'use strict';","return (()=>{'use strict';");
const sim=new Function('window','document',src)(window,{querySelector:()=>({getContext:()=>({}),setAttribute(){},textContent:''})});
const cases=[['back',Math.PI/2,[1,0,0],[0,0,0],[0,0,0],false],['front',-Math.PI/2,[1,0,0],[0,0,0],[0,0,0],false],['side',Math.PI/2,[0,0,1],[0,0,0],[0,0,0],false],['other side',-Math.PI/2,[0,0,1],[0,0,0],[0,0,0],false],['fast wall throw',Math.PI/2,[0,0,1],[5,2,.5],[0,0,3],true],['reverse high speed',-.7,[0,0,1],[-9,2,-1],[2,0,-5],true]];
for(const [name,angle,axis,vel,spin,passive] of cases){
 sim.reset();for(let i=0;i<120;i++)sim.step();const standing=sim.metrics;assert(standing.rootY>.85&&standing.finite);assert(Math.abs(standing.mass-68)<1e-6);assert.equal(standing.axial,13);assert(standing.samples>1000);
 sim.throwBody(angle,axis,vel,spin,passive);
 let first=null,peak=0,max=0,steps=0;
 for(let i=0;i<(passive?480:2400);i++){sim.step();steps++;const m=sim.metrics;assert(m.finite,name);if(i%12===0){peak=Math.max(peak,m.proxyPenetration);max=Math.max(max,m.maxLinkError);if(first===null&&m.rootY>.85&&m.up>.8&&m.mode==='idle'){first=(i+1)/120;break;}}}
 const final=sim.metrics;console.log(JSON.stringify({name,firstStanding:first,peakSampledProxyPenetration:peak,maxSampledLinkError:max,steps,final}));assert(max<.015,name+' link error');assert(peak<.02,name+' proxy overlap');assert(final.maxSurfaceDepth<.02,name+' sampled wall penetration');if(passive){assert(final.rootY<.55);assert(final.sweptHits>0);assert(final.peakRoll>.01);}else assert(first!==null,name+' failed to stand');
}
