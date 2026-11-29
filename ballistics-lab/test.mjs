import assert from 'node:assert/strict';import {Gel} from './material.mjs';
const a=new Gel(),b=new Gel();assert.equal(a.n,1377);assert.equal(a.u.length,a.n*3);
a.strike([-1.2,0,0]);b.strike([-1.2,0,0]);for(let i=0;i<120;i++){a.step();b.step();}
assert.deepEqual(a.u,b.u);assert(a.damage.some(x=>x>0));assert(a.u.some(x=>Math.abs(x)>1e-6));
const prior=a.damage.slice();a.strike([-1.2,0,0]);assert(a.damage.some((x,i)=>x>prior[i]));assert(a.damage.every(x=>x>=0&&x<=1));
for(let i=0;i<1000;i++)a.step();assert(a.u.every(Number.isFinite));a.reset();assert(a.damage.every(x=>x===0)&&a.u.every(x=>x===0));console.log('Gel: dimensions, deterministic repeat, response, damage persistence, bounded damage, finite recovery, reset passed');
