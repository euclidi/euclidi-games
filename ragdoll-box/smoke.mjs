// Run from repository root with a local HTTP server and playwright installed.
// URL can be overridden to test the deployed release.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {runTests} from './motion.mjs';
const url=process.env.RAGDOLL_URL||'http://127.0.0.1:8000/ragdoll-box/';
const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 console.log('Motion assertions:',runTests());
 for(const viewport of [{width:1100,height:700},{width:390,height:844}]){
 const page=await browser.newPage({viewport,hasTouch:viewport.width<500});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.ragdollBox?.metrics.frames>10,{},{timeout:60000});
 const metrics=()=>page.evaluate(()=>window.ragdollBox.metrics);
 const before=await metrics();assert.equal(before.parts,17);assert.equal(before.breaks,0);
 assert.equal(await page.locator('.buddy-tools').isVisible(),false);
 await page.waitForTimeout(3500);const idle=await metrics();assert(idle.simAge>before.simAge);assert.equal(idle.breaks,0);
 await page.locator('#buddy-menu').click();assert(await page.locator('.buddy-tools').isVisible());
 await page.getByRole('button',{name:'Push',exact:true}).click();assert.equal((await metrics()).interaction,'push');
 const c=await page.locator('canvas').boundingBox();assert(c);
 await page.mouse.move(c.x+c.width*.46,c.y+c.height*.62);await page.mouse.down();await page.waitForTimeout(350);await page.mouse.up();assert.equal((await metrics()).activeFields,0);
 await page.getByRole('button',{name:'Hand',exact:true}).click();
 await page.locator('#buddy-menu').click();
 await page.locator('#reset').click();await page.waitForTimeout(250);assert.equal((await metrics()).breaks,0);
 assert.equal((await metrics()).activeGrips,0);assert.equal(errors.length,0,errors.join('\n'));
 await page.screenshot({path:'ragdoll-'+viewport.width+'.png'});await page.close();
 }
}finally{await browser.close();}
