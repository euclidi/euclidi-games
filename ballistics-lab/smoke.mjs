import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const base=process.env.BALLISTICS_BASE||'http://127.0.0.1:8765/ballistics-lab/';
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
 for(const viewport of [{width:1280,height:800},{width:822,height:370}]){
  const mobile=viewport.width===822;
  const p=await browser.newPage({viewport,hasTouch:mobile,deviceScaleFactor:1});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')console.log('Browser console: '+m.text());});
  try{
  assert((await p.goto(base)).ok());
  await p.waitForFunction(()=>window.BallisticsLab?.snapshot().ready,null,{timeout:60000});
  assert.equal(await p.evaluate(()=>window.BallisticsLab.snapshot().revision),'0.9');
  assert.equal(await p.evaluate(()=>window.BallisticsLab.snapshot().gunAsset),'Stein AK47 FBX loaded');
  const asset=await p.evaluate(()=>window.BallisticsLab.snapshot());
  assert(asset.viewmodelMeshes>0);assert(asset.textureAudit.width>=64&&asset.textureAudit.height>=64&&asset.textureAudit.contrast>=8);
  assert.equal(asset.textureAudit.uvMeshes,asset.viewmodelMeshes);assert.equal(asset.textureAudit.texturedMeshes,asset.viewmodelMeshes);
  assert.equal(asset.displayYaw,Math.PI);console.log('Asset texture diagnostics',JSON.stringify(asset.textureAudit));
  if(process.env.REQUIRE_WASM==='1')assert.equal(await p.evaluate(()=>window.BallisticsLab.snapshot().materialBackend),'Rust/WASM');
  await p.waitForFunction(()=>window.BallisticsLab.snapshot().armAsset!=='loading',null,{timeout:30000});
  assert.equal(await p.evaluate(()=>window.BallisticsLab.snapshot().armAsset),'CC0 rig loaded');
  await p.locator('#weapon').click();await p.waitForTimeout(300);
  assert.equal(await p.evaluate(()=>window.BallisticsLab.snapshot().mode),'weapon');
  if(!mobile)await p.locator('#view canvas').screenshot({path:'ballistics-lab-rifle.png'});
  await p.locator('#range').click();await p.waitForTimeout(200);
  if(!mobile)await p.locator('#view canvas').screenshot({path:'ballistics-lab-viewmodel.png'});
  assert.equal(await p.evaluate(()=>window.BallisticsLab.snapshot().loaded),false);
  await p.locator('#cycle').click();
  await p.waitForFunction(()=>window.BallisticsLab.snapshot().loaded);
  await p.locator('#fire').click();
  await p.waitForFunction(()=>window.BallisticsLab.snapshot().damage[0]>0,null,{timeout:10000});
  assert.equal(await p.evaluate(()=>window.BallisticsLab.snapshot().ammo),4);
  assert.equal(await p.evaluate(()=>window.BallisticsLab.snapshot().loaded),true);
  for(let i=0;i<4;i++)await p.locator('#fire').click();
  assert.equal(await p.evaluate(()=>window.BallisticsLab.snapshot().ammo),0);
  assert(await p.locator('#fire').isDisabled());
  const before=await p.evaluate(()=>window.BallisticsLab.snapshot().shots);await p.keyboard.press('Space');assert.equal(await p.evaluate(()=>window.BallisticsLab.snapshot().shots),before);
  await p.locator('#cycle').click();await p.waitForFunction(()=>window.BallisticsLab.snapshot().loaded);
  await p.locator('#inspect').click();
  await p.locator('#tools').click();
  await p.locator('#display').selectOption('stress');
  await p.locator('#both').click();await p.locator('#right').click();await p.locator('#rotate').click();
  await p.waitForTimeout(200);
  await p.locator('#review').click();
  assert.equal(await p.evaluate(()=>window.BallisticsLab.snapshot().mode),'replay');
  assert(await p.locator('#rotate').isDisabled());
  await p.locator('#prev').click();await p.locator('#next').click();
  await p.locator('#save').click();await p.locator('#load').click();
  await p.locator('#inspect').click();assert(!(await p.locator('#rotate').isDisabled()));
  await p.locator('#display').selectOption('natural');
  assert.equal(await p.locator('[data-catalog-return]').getAttribute('href'),'../');
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),viewport.width);
  await p.locator('#view canvas').screenshot({path:mobile?'ballistics-lab-mobile.png':'ballistics-lab-gameplay.png'});
  assert.deepEqual(errors,[]);
  console.log('Browser smoke passed at '+viewport.width+'x'+viewport.height);
  }catch(e){await p.screenshot({path:'ballistics-lab-failure-'+viewport.width+'.png'}).catch(()=>{});throw e;}finally{await p.close();}
 }
}finally{await browser.close();}
