import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
const url=process.env.RPG_URL;
assert(url,"RPG_URL required");
await mkdir("rpg-qa",{recursive:true});
const browser=await chromium.launch({headless:true,args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
const errors=[];
try {
  const page=await browser.newPage({viewport:{width:1100,height:720},recordVideo:{dir:"rpg-qa"}});
  page.on("pageerror",e=>errors.push(e.message));
  page.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url())});
  await page.context().tracing.start({screenshots:true,snapshots:true});
  await page.goto(url+"?qa=1");
  await page.waitForSelector("html[data-foundation-ready=true]",{timeout:45000});
  await page.locator("canvas").first().waitFor({state:"visible"});
  await page.screenshot({path:"rpg-qa/initial.png"});
  await page.keyboard.down("ArrowDown");await page.waitForTimeout(450);await page.keyboard.up("ArrowDown");
  await page.waitForFunction(()=>document.documentElement.dataset.foundationInput?.length>0);
  await page.screenshot({path:"rpg-qa/after-input.png"});
  // Inputs must reach native RPGJS hooks; this is not yet a positional collision assertion.
  await page.keyboard.press("Escape");
  await page.waitForTimeout(600);
  await page.screenshot({path:"rpg-qa/menu-input.png"});
  assert.equal(await page.locator("[data-catalog-return]").getAttribute("href"),"../");
  assert.deepEqual(errors,[]);
  await page.context().tracing.stop({path:"rpg-qa/trace.zip"});
  await page.close();
} finally {await browser.close();}
