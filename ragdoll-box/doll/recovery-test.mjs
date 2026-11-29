// Isolated actual-asset numeric regression. Does not exercise WebGL or real input.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const window={__dollChunks:[]};
for(let i=0;i<18;i++)new Function('window',read('./mesh/'+String(i).padStart(2,'0')+'.js'))(window);
window.DOLL_ASSET=JSON.parse(window.__dollChunks.join(''));
let src=read('./game.js').split('function decode(')[0]+`return {step,reset,get metrics(){return {mode,recoveryStage,rootY:pelvis.p[1],proxyPenetration,finite:points.every(p=>p.p.every(Number.isFinite)),maxLinkError:Math.max(...links.map(l=>Math.abs(len(sub(l.a.p,l.b.p))-l.length))),up:unit(sub(chest.p,pelvis.p))[1]}},drop(angle,axis){const origin=pelvis.p.slice(),q=qa(axis,angle);for(const p of points)p.p=add(origin,qr(q,sub(p.p,origin)));const bottom=Math.min(...points.map(p=>p.p[1]-p.r));for(const p of points){p.p[1]+=.32-bottom;p.prev=p.p.slice();}stun=simTime+.85;mode='limp';assist=0;settled=0;}};})();`;
src=src.replace("(()=>{'use strict';","return (()=>{'use strict';");
const sim=new Function('window','document',src)(window,{querySelector:()=>({getContext:()=>({}),setAttribute(){},textContent:''})});
for(const [name,angle,axis] of [['back',Math.PI/2,[1,0,0]],['front',-Math.PI/2,[1,0,0]],['side',Math.PI/2,[0,0,1]],['other side',-Math.PI/2,[0,0,1]]]){
 sim.reset();for(let i=0;i<120;i++)sim.step();sim.drop(angle,axis);let max=0,first=null,peak=0;
 for(let i=0;i<2400;i++){sim.step();const m=sim.metrics;assert(m.finite);max=Math.max(max,m.maxLinkError);peak=Math.max(peak,m.proxyPenetration);if(first===null&&m.rootY>.85&&m.up>.8&&m.mode==='idle')first=(i+1)/120;}
 console.log(JSON.stringify({name,firstStanding:first,maxLinkError:max,peakSampledProxyPenetration:peak,final:sim.metrics}));assert(first!==null,name+' failed to stand');assert(max<.015);assert(peak<.02);
}
