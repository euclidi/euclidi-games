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

  // Each gameplay exercise uses real keyboard / pointer input and observes server state.
  // Failed exercises are explicit report entries, never counted as launch successes.
  const runScenario=async(name,exercise)=>{
    try {
      await exercise();
      report.scenarios.push({name,passed:true});
    }catch(e){
      report.scenarios.push({name,passed:false,error:String(e),state:await read().catch(()=>null)});
      await page.screenshot({path:"rpg-qa/"+name.replace(/[^a-z0-9]+/gi,"-")+".png",timeout:5000}).catch(()=>{});
    }
  };
  const walk=async(key,ms)=>{
    await page.keyboard.down(key);
    try{await page.waitForTimeout(ms)}finally{await page.keyboard.up(key)}
    await page.waitForTimeout(160);
  };
  const axis=async(field,target)=>{
    const horizontal=field==="foundationX";
    for(let i=0;i<30;i++){
      const n=Number((await read())[field]);
      if(Math.abs(n-target)<=10)return;
      await walk(horizontal?(n<target?"ArrowRight":"ArrowLeft"):(n<target?"ArrowDown":"ArrowUp"),Math.min(250,Math.max(60,Math.abs(n-target)*3)));
    }
    throw Error("Could not reach "+field+" "+target);
  };
  const interact=async()=>{await page.locator("#foundation-interact").click();};
  const choice=async(label)=>{
    await page.locator(".rpg-ui-dialog-choice").filter({hasText:label}).first().click({timeout:5000});
  };
  const closeText=async()=>{
    const button=page.locator(".rpg-ui-dialog-continue").last();
    await button.click({timeout:5000});
    await page.locator(".rpg-ui-dialog-layer").waitFor({state:"hidden",timeout:5000});
    await page.waitForTimeout(250);
  };
  const quest=async(value)=>page.waitForFunction(v=>document.documentElement.dataset.foundationQuest===v,value,{timeout:5000});
  await runScenario("guide dialogue and branching quest",async()=>{
    await page.reload();
    await page.waitForFunction(()=>document.documentElement.dataset.foundationReady==="true",{},{timeout:45000});
    await axis("foundationY",360);
    await walk("ArrowDown",450);
    await interact();
    await choice("Not now");
    await quest("new");
    await closeText();
    await interact();
    await choice("Accept exercise");
    await quest("accepted");
    await closeText();
    await page.screenshot({path:"rpg-qa/guide-accepted.png"});
  });
  await runScenario("item pickup and completion",async()=>{
    await quest("accepted");
    await axis("foundationY",350);
    await axis("foundationX",428);
    await walk("ArrowDown",700);
    await interact();
    await quest("collected");
    await closeText();
    await interact();
    await quest("collected");
    await closeText();
    await axis("foundationY",350);
    await axis("foundationX",300);
    await walk("ArrowDown",700);
    await interact();
    await quest("complete");
    await closeText();
    await page.screenshot({path:"rpg-qa/quest-complete.png"});
  });
  await runScenario("map travel",async()=>{
    await axis("foundationY",300);
    await axis("foundationX",395);
    await walk("ArrowRight",250);
    await interact();
    await choice("Travel");
    await page.waitForFunction(()=>document.documentElement.dataset.foundationMap==="map",{},{timeout:8000});
    await page.screenshot({path:"rpg-qa/training-map.png"});
  });
  await runScenario("character creator preview, apply, reload and map travel",async()=>{
    await page.locator("#appearance-open").click();
    await page.locator("#appearance-creator").waitFor({state:"visible"});
    await page.locator("#appearance-body").selectOption("female");
    await page.locator("#appearance-skin").selectOption("olive");
    await page.locator("#appearance-tab-head").click();
    await page.locator("#appearance-hair").selectOption("bob");
    await page.locator("#appearance-hairColor").selectOption("platinum");
    await page.locator("#appearance-tab-wardrobe").click();
    await page.locator("#appearance-topColor").selectOption("red");
    await page.locator("#appearance-tab-equipment").click();
    await page.locator("#appearance-weapon").selectOption("sword");
    await page.locator("#appearance-tab-identity").click();
    await page.locator("#appearance-name").fill("Mira");
    await page.locator("#appearance-anim-walk").click();
    await page.waitForFunction(()=>document.querySelector("#appearance-preview")?.dataset.recipe&&!document.querySelector("#appearance-apply")?.disabled,{},{timeout:30000});
    const initial=await page.locator("#appearance-preview").getAttribute("data-frame");
    await page.waitForFunction(frame=>document.querySelector("#appearance-preview")?.getAttribute("data-frame")!==frame,initial);
    await page.locator("#appearance-right").click();
    await page.screenshot({path:"rpg-qa/appearance-creator.png"});
    const id=await page.locator("#appearance-preview").getAttribute("data-recipe");
    await page.getByRole("button",{name:"Save outfit 1",exact:true}).click();
    await page.locator("#appearance-apply").click();
    await page.waitForFunction(id=>document.documentElement.dataset.appearanceGraphic===id&&document.documentElement.dataset.appearanceTexture===id,id,{timeout:30000});
    await page.waitForTimeout(700);await page.screenshot({path:"rpg-qa/appearance-world.png"});
    await page.reload();await page.waitForFunction(id=>document.documentElement.dataset.foundationReady==="true"&&document.documentElement.dataset.appearanceGraphic===id&&document.documentElement.dataset.appearanceTexture===id,id,{timeout:30000});
    assert.equal((await read()).appearanceName,"Mira");
    await axis("foundationY",300);await axis("foundationX",395);await walk("ArrowRight",250);await interact();await choice("Travel");
    await page.waitForFunction(()=>document.documentElement.dataset.foundationMap==="map",{},{timeout:8000});
    assert.equal((await read()).appearanceGraphic,id);
    await page.screenshot({path:"rpg-qa/appearance-persisted.png"});
  });
  assert.equal(await page.locator("[data-catalog-return]").getAttribute("href"),"../");
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  assert.deepEqual(report.errors,[]);
  assert(report.scenarios.find(x=>x.name.startsWith("character creator"))?.passed,"Character creator regression failed");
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
