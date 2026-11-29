import {test} from 'node:test';import assert from 'node:assert/strict';import {archiveName,checkHeader,profileIni} from './core.mjs';
test('archive names normalized',()=>{assert.equal(archiveName('DIABDAT.MPQ'),'diabdat.mpq');assert.equal(archiveName('SPAWN.MPQ'),'spawn.mpq');});
test('reject unrelated or path-like names',()=>{for(const name of ['../diabdat.mpq','hellfire.mpq','test.zip',''])assert.throws(()=>archiveName(name));});
test('reject invalid header or size',()=>{assert.throws(()=>checkHeader(Uint8Array.of(77,80,81,26),12));assert.throws(()=>checkHeader(Uint8Array.of(0,0,0,0),100));});
test('accept standard and user data header signatures',()=>{for(const n of [26,27])assert.doesNotThrow(()=>checkHeader(Uint8Array.of(77,80,81,n),128));});
test('classic settings preserve other settings',()=>{const s=profileIni('[Graphics]\nWidth=800\nOther=1\n[Audio]\nMusic=17\n','classic');assert.match(s,/Width=640/);assert.match(s,/Height=480/);assert.match(s,/Other=1/);assert.match(s,/Music=17/);assert.equal((s.match(/^Width=/gm)||[]).length,1);});
test('enhanced profile changes only controlled keys',()=>{const s=profileIni('[Game]\nSpeed=99\n','enhanced');assert.match(s,/Width=960/);assert.match(s,/Height=540/);assert.match(s,/Per-pixel Lighting=1/);assert.match(s,/Speed=20/);assert.throws(()=>profileIni('','other'));});
