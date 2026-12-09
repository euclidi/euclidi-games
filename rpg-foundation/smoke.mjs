import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
const url=process.env.RPG_URL;
assert(url,"RPG_URL required");
await mkdir("rpg-qa",{recursive:true});
const browser=await chromium.launch({headless:true,args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
const report={revision:process.env.GITHUB_SHA||"local",passed:false,errors:[],console:[],checks:[],scenarios:[]};
const context=await browser.newContext({viewport:{width:1100,height:720},recordVideo:{dir:"rpg-qa"}});
const page=await context.newPage();
page.on("pageerror",e=>report.errors.push(e.message));
page.on("console",m=>{if(["warning","error"].includes(m.type()))report.console.push(m.type()+": "+m.text())});
page.on("requestfailed",r=>report.errors.push(r.url()+" "+r.failure()?.errorText));
page.on("response",r=>{if(r.status()>=400)report.errors.push(r.status()+" "+r.url())});
await context.tracing.start({screenshots:true,snapshots:true,sources:true});
const read=()=>page.evaluate(()=>({...document.documentElement.dataset}));
try {
  const res=await page.goto(url+"?qa=1");
  assert.equal(res.status(),200);
  await page.waitForFunction(()=>document.documentElement.dataset.foundationReady==="true",{},{timeout:45000});
  await page.locator("canvas").first().waitFor({state:"visible"});
  const initial=await read();
  assert.equal(initial.foundationMap,"simplemap");
  assert(Number.isFinite(Number(initial.foundationX))&&Number.isFinite(Number(initial.foundationY)));
  await page.waitForTimeout(400);
  await page.screenshot({path:"rpg-qa/initial.png"});
  await page.keyboard.down("ArrowDown");await page.waitForTimeout(450);await page.keyboard.up("ArrowDown");
  await page.waitForFunction(start=>Math.hypot(Number(document.documentElement.dataset.foundationX)-Number(start.foundationX),Number(document.documentElement.dataset.foundationY)-Number(start.foundationY))>8,initial,{timeout:8000});
  const moved=await read();
  report.checks.push({name:"authoritative keyboard movement",initial,moved});
  await page.screenshot({path:"rpg-qa/after-input.png"});
  try {
  await page.locator("#foundation-menu").click();
  await page.locator(".rpg-ui-main-menu").waitFor({state:"visible",timeout:8000});
  await page.waitForTimeout(600);
  await page.screenshot({path:"rpg-qa/menu-input.png"});
  report.checks.push({name:"native main menu visible",state:await read()});
  await page.locator(".rpg-ui-main-menu .rpg-ui-close-button").click();
  await page.locator(".rpg-ui-main-menu").waitFor({state:"hidden",timeout:8000});
  report.checks.push({name:"native main menu closed"});
  report.scenarios.push({name:"native menu",passed:true});
  } catch(e) {
    report.scenarios.push({name:"native menu",passed:false,error:String(e)});
    await page.screenshot({path:"rpg-qa/menu-failure.png",timeout:5000}).catch(()=>{});
  }
  assert.equal(await page.locator("[data-catalog-return]").getAttribute("href"),"../");
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  assert.deepEqual(report.errors,[]);
  report.passed=true;
  // A passing launch gate is not certification of all gameplay systems.
} catch(e) {
  report.failure=String(e.stack||e);
  report.state=await read().catch(()=>null);
  report.html=(await page.content().catch(()=>"")).slice(0,5000);
  await page.screenshot({path:"rpg-qa/failure.png",timeout:5000}).catch(()=>{});
  throw e;
} finally {
  console.log(JSON.stringify(report,null,2));
  await writeFile("rpg-qa/report.json",JSON.stringify(report,null,2));
  await context.tracing.stop({path:"rpg-qa/trace.zip"}).catch(()=>{});
  await context.close();
  await browser.close();
}
