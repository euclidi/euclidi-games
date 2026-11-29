import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
const out='ragdoll-box/v2/qa-output';await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:1280,height:800}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('https://cdn.jsdelivr.net/npm/three@0.160.1/**',async route=>{const relative=new URL(route.request().url()).pathname.split('three@0.160.1/')[1];if(!relative||relative.includes('..'))return route.abort();await route.fulfill({path:resolve('node_modules/three',relative),contentType:'text/javascript',headers:{'access-control-allow-origin':'*'}});});
 await page.goto('http://127.0.0.1:8765/ragdoll-box/v2/seam-preview.html');
 await page.waitForFunction(()=>!!window.ragdollSeams,undefined,{timeout:120000});
 const metrics=await page.evaluate(()=>window.ragdollSeams.metrics);
 assert.ok(metrics.clipNames.includes('Idle_Loop'));
 for(const filled of [false,true]){await page.evaluate(f=>window.ragdollSeams.inspect('Idle_Loop',.35,f),filled);await page.screenshot({path:out+'/idle-'+(filled?'filled':'original')+'.png'});}
 for(const name of ['Crouch_Idle_Loop','Walk_Loop','Push_Loop'])if(metrics.clipNames.includes(name)){await page.evaluate(n=>window.ragdollSeams.inspect(n,.5,true),name);await page.screenshot({path:out+'/'+name+'.png'});}
 const sweep=await page.evaluate(()=>window.ragdollSeams.sweep());
 await page.setViewportSize({width:390,height:844});await page.evaluate(()=>window.ragdollSeams.inspect('Idle_Loop',.35,true));await page.screenshot({path:out+'/portrait.png'});
 await page.setViewportSize({width:844,height:390});await page.screenshot({path:out+'/landscape.png'});
 const bad=sweep.rows.filter(r=>r.invalidBones.length||r.invalidFillers.length);
 const majorMissing=sweep.missing.filter(n=>!/\d/.test(n));
 await writeFile(out+'/native-audit.json',JSON.stringify({metrics,sweep,bad,majorMissing,errors},null,2));
 assert.equal(errors.length,0);assert.equal(bad.length,0);assert.equal(majorMissing.length,0,'major seam endpoints must resolve');assert.ok(sweep.rows.length>=metrics.clips*5);
 console.log(JSON.stringify({clips:metrics.clips,samples:sweep.rows.length,resolved:metrics.fillers,missing:sweep.missing}));
}finally{await browser.close();}
