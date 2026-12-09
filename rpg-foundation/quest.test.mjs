import test from "node:test";
import assert from "node:assert/strict";
import {transition} from "./overlay/src/modules/main/quest.mjs";
test("declining changes nothing",()=>assert.deepEqual(transition("new","decline"),{state:"new",award:false,reward:false}));
test("cannot collect before acceptance",()=>assert.equal(transition("new","collect").award,false));
test("accept then collect then complete",()=>{const a=transition("new","accept");assert.equal(a.state,"accepted");const b=transition(a.state,"collect");assert.equal(b.award,true);const c=transition(b.state,"return");assert.equal(c.reward,true);assert.equal(c.state,"complete")});
test("no duplicate pickup or reward",()=>{assert.equal(transition("collected","collect").award,false);assert.equal(transition("complete","return").reward,false)});
test("invalid state rejected",()=>assert.throws(()=>transition("bad","accept")));