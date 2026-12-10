import test from "node:test";import assert from "node:assert/strict";import {newState,act,advance,phase} from "./overlay/src/modules/main/simulation.mjs";
const s=()=>newState("Mira","Fraud","Mechanic");
test("fictional sentence and background",()=>{assert.equal(s().months,18);assert.equal(s().strength,3)});
test("meal once per day",()=>{let a=act(s(),"meal").state;assert(a.meal);assert.deepEqual(act(a,"meal").state,a)});
test("work requires assignment and pays once",()=>{assert.equal(act(s(),"work").state.cash,0);let a=act(act(s(),"job").state,"work").state;assert.equal(a.cash,5);assert.equal(a.energy,75);assert.equal(act(a,"work").state.cash,5)});
test("economy and inventory",()=>{let a=act({...s(),cash:5},"buy").state;assert.equal(a.cash,3);assert.equal(act(a,"eat").state.snacks,0)});
test("sleep resets daily flags",()=>{let a=act({...s(),meal:true,shift:true},"sleep").state;assert.equal(a.day,2);assert(!a.meal&&!a.shift)});
test("parole gated and sentence completion",()=>{assert(!act(s(),"parole").state.served);assert(act({...s(),day:270,officer:20},"parole").state.served);assert(act({...s(),day:540},"sleep").state.served)});
test("clock capped and lights out",()=>{assert.equal(advance(s(),5000).minute,1439);assert.equal(phase({...s(),minute:1250}),"Lights out")});

import {visibility} from "./overlay/src/modules/main/light.mjs";
test("tile occluder stops direct light",()=>{const p=visibility(0,0,100,[[20,-10,10,20]]);const ray=p.find(a=>Math.abs(a.angle)<1e-8);assert(Math.abs(ray.x-20)<1e-6);assert(p.some(a=>a.x < -90))});
test("roll call cannot farm daily staff reputation",()=>{const a=act(s(),"roll").state;assert.equal(act(a,"roll").state.officer,1)});
test("all activities through daily reset",()=>{let a=s();for(const v of ["introduce","meal","job","work","exercise","chat","roll","buy","eat","sleep"])a=act(a,v).state;assert.equal(a.day,2);assert.equal(a.cash,3);assert.equal(a.energy,100);assert.equal(a.snacks,0);assert.equal(a.inmate,3);assert.equal(a.officer,3);assert.equal(a.strength,4)});
