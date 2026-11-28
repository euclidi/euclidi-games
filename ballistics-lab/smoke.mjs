import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const base=process.env.BALLISTICS_BASE||'http://127.0.0.1:8765/ballistics-lab/';
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{const p=await browser.newPage({viewport:{width:1280,height:800}});const errors=[];p.on('pageerror',e=>errors.push(e.message));
assert((await p.goto(base)).ok());await p.waitForFunction(()=>window.BallisticsLab?.snapshot().ready,null,{timeout:60000});
await p.locator('#fire').click();await p.waitForFunction(()=>window.BallisticsLab.snapshot().damage[0]>0,null,{timeout:10000});
await p.locator('#cycle').click();await p.waitForTimeout(800);
await p.locator('#inspect').click();await p.locator('#display').selectOption('stress');await p.locator('#both').click();
await p.locator('#review').click();assert.equal(await p.evaluate(()=>window.BallisticsLab.snapshot().mode),'replay');
assert.equal(await p.locator('[data-catalog-return]').getAttribute('href'),'../');assert.deepEqual(errors,[]);
await p.locator('#inspect').click();await p.locator('#display').selectOption('natural');await p.locator('#view canvas').screenshot({path:'ballistics-lab-gameplay.png'});console.log('Browser smoke passed; actual frame captured');
}finally{await browser.close();}
