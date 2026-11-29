import assert from 'node:assert/strict';
import {desiredWeights,smoothWeights} from '../src/motion-weights.mjs';

for(const crouch of [false,true])for(const speed of [0,.5,1.6,2,3,3.4,5.4,20]){const w=desiredWeights(speed,crouch);assert.ok(Object.values(w).every(x=>x>=0&&x<=1));assert.ok(Math.abs(Object.values(w).reduce((a,b)=>a+b,0)-1)<1e-9);}
assert.equal(desiredWeights(0).idle,1);assert.equal(desiredWeights(3.4).jog,1);assert.equal(desiredWeights(5.4).sprint,1);assert.equal(desiredWeights(1.6,true).crouchWalk,1);
let w=desiredWeights(0);for(let i=0;i<120;i++)w=smoothWeights(w,desiredWeights(3.4),1/60);assert.ok(w.jog>.999);assert.ok(w.idle<.001);console.log('Motion weight checks passed');
