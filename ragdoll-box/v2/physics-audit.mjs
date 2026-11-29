import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
const out='ragdoll-box/v2/qa-output';await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const reports=[];
for(const [name,viewport,touch] of [['desktop',{width:1280,height:800},false],['portrait',{width:390,height:844},true]]){
 const context=await browser.newContext({viewport,hasTouch:touch,isMobile:touch,recordVideo:{dir:out+'/'+name}});
 const page=await context.newPage(),errors=[],samples=[],events=[];
 await context.tracing.start({screenshots:true,snapshots:true,sources:true});
 page.on('pageerror',e=>errors.push(e.message));page.on('requestfailed',r=>errors.push(r.url()+' '+r.failure()?.errorText));
 const get=()=>page.evaluate(()=>window.ragdollBoxII.metrics);
 const record=async label=>{const m=await get();samples.push({label,...m});await page.screenshot({path:out+'/'+name+'-'+label+'.png'});assert.ok(m.finite,label+' nonfinite pose');assert.ok(m.bindOffsetError<1e-6,label+' bind offsets changed');return m;};
 try{
 await page.route('https://cdn.jsdelivr.net/npm/three@0.160.1/**',async route=>{const r=new URL(route.request().url()).pathname.split('three@0.160.1/')[1];await route.fulfill({path:resolve('node_modules/three',r),contentType:'text/javascript',headers:{'access-control-allow-origin':'*'}});});
 await page.goto('http://127.0.0.1:8765/ragdoll-box/v2/');
 await page.waitForFunction(()=>window.ragdollBoxII?.metrics?.steps>10,null,{timeout:120000});
 const first=await record('initial');assert.equal(first.nativeBones,65);assert.equal(first.segments,18);assert.ok(first.skinnedMeshes>0);assert.ok(first.clips.includes('walk'));
 const canvas=page.locator('canvas'),rect=await canvas.boundingBox();assert.ok(rect);
 const at=(x,y)=>({x:rect.x+rect.width*x,y:rect.y+rect.height*y});
 const target=at(.94,.20);events.push({input:'floor tap',...target});if(touch)await page.touchscreen.tap(target.x,target.y);else await page.mouse.click(target.x,target.y);
 await page.waitForFunction(()=>window.ragdollBoxII.metrics.walkRequests>0,null,{timeout:5000});const gait=[];for(let i=0;i<6;i++){await page.waitForTimeout(250);gait.push(await get());}const walking=await record('walk');const minHeight=Math.min(...gait.map(s=>s.rootHeight)),travel=Math.abs(walking.rootX-first.rootX);samples.push({label:'gait-window',minHeight,travel,walkSamples:gait.filter(s=>s.mode==='walk').length});assert.ok(minHeight>first.rootHeight*.75,'pelvis dropped below upright threshold: '+minHeight);assert.ok(travel>.20,'insufficient measured upright root travel: '+travel);assert.ok(gait.some(s=>s.mode==='walk'),'never entered walking state');
 const chest=walking.bodyPoints.spine_03,hit=at(chest.x,chest.y);assert.ok(chest.x>0&&chest.x<1&&chest.y>0&&chest.y<1,'character outside chamber');
 events.push({input:touch?'touch strike':'mouse hold and drag',...hit});
 if(touch){await page.touchscreen.tap(hit.x,hit.y);await page.waitForTimeout(120);}
 else{await page.mouse.move(hit.x,hit.y);await page.mouse.down();await page.waitForTimeout(250);await page.mouse.move(hit.x-rect.width*.12,hit.y-rect.height*.10,{steps:10});await page.waitForFunction(()=>window.ragdollBoxII.metrics.activeGrabs>0,null,{timeout:5000});await record('held');await page.mouse.up();}
 await page.waitForTimeout(700);await record('released');assert.equal((await get()).activeGrabs,0);
 await page.locator('#reset').click();await page.waitForFunction(()=>window.ragdollBoxII.metrics.steps>10);await record('reset');
 assert.equal(errors.length,0,errors.join('\n'));reports.push({name,passed:true,events,samples,errors});
 }catch(e){await page.screenshot({path:out+'/'+name+'-failure.png'}).catch(()=>{});reports.push({name,passed:false,events,samples,errors,error:String(e)});}
 finally{await context.tracing.stop({path:out+'/'+name+'-physics-trace.zip'});await context.close();}
}
await browser.close();await writeFile(out+'/physics-audit.json',JSON.stringify({revision:process.env.GITHUB_SHA,reports},null,2));assert.ok(reports.every(r=>r.passed),JSON.stringify(reports.map(({name,error})=>({name,error}))));
