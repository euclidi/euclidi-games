import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {Gel} from './material.mjs';
import {makeKernel} from './wasm-bridge.mjs';
const instance=(await WebAssembly.instantiate(await readFile(new URL('./wasm/gel_relaxation.wasm',import.meta.url)))).instance;
const attach=makeKernel(instance);
const a=new Gel(),b=new Gel(),step=attach(b);
a.strike([-1.2,0,0]);b.strike([-1.2,0,0]);
for(let i=0;i<120;i++){a.step();step();}
assert.equal(a.tick,b.tick);
assert.deepEqual(a.damage,b.damage);
assert(a.u.every((x,i)=>Math.abs(x-b.u[i])<1e-5));
assert(a.v.every((x,i)=>Math.abs(x-b.v[i])<1e-5));
for(let i=0;i<1000;i++)step();
assert(b.u.every(Number.isFinite));
b.reset();step();assert(b.u.every(x=>x===0));
console.log('WASM: six parity, finite-state and reset assertions passed');
