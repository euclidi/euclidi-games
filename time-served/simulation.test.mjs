import test from "node:test";import assert from "node:assert/strict";import {newState,act,advance,phase} from "./overlay/src/modules/main/simulation.mjs";
const s=()=>newState("Mira","Fraud","Mechanic");
test("fictional sentence and background",()=>{assert.equal(s().months,18);assert.equal(s().strength,3)});
test("meal once per day",()=>{let a=act(s(),"meal").state;assert(a.meal);assert.deepEqual(act(a,"meal").state,a)});
test("work requires assignment and pays once",()=>{assert.equal(act(s(),"work").state.cash,0);let a=act(act(s(),"job").state,"work").state;assert.equal(a.cash,5);assert.equal(a.energy,75);assert.equal(act(a,"work").state.cash,5)});
test("economy and inventory",()=>{let a=act({...s(),cash:5},"buy").state;assert.equal(a.cash,3);assert.equal(act(a,"eat").state.snacks,0)});
test("sleep resets daily flags",()=>{let a=act({...s(),meal:true,shift:true},"sleep").state;assert.equal(a.day,2);assert(!a.meal&&!a.shift)});
test("parole gated and sentence completion",()=>{assert(!act(s(),"parole").state.served);assert(act({...s(),day:270,officer:20},"parole").state.served);assert(act({...s(),day:540},"sleep").state.served)});
test("clock capped and lights out",()=>{assert.equal(advance(s(),5000).minute,1439);assert.equal(phase({...s(),minute:1250}),"Lights out")});
