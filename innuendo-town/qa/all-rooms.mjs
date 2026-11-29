// Exercise all eight doors and paid job types via public controls.
// State initialization only: each isolated browser context starts just outside
// the selected open business. No job-completion or score mutation hooks.
import {chromium} from 'playwright';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const code=fs.readFileSync(new URL('../content.js',import.meta.url),'utf8');
const {SHOPS}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
const browser=await chromium.launch({headless:true});
const report=[];
try{
 for(const shop of SHOPS){
  const context=await browser.newContext({viewport:{width:1280,height:800}});
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  try{
   const start={version:3,cash:40,rep:0,calm:100,minute:(shop.open+45)%1440,day:0,x:(shop.x+Math.floor(shop.w/2)+.5)*16,y:(shop.y+shop.h+2.5)*16,look:0,style:'Witty',owned:[],home:false,relations:{},lastTalk:{},rumors:[],news:[],shifts:0};
   await page.addInitScript(s=>{if(!localStorage.getItem('euclidi.innuendo.v3'))localStorage.setItem('euclidi.innuendo.v3',JSON.stringify(s))},start);
   await page.goto('http://127.0.0.1:8080/innuendo-town/?qa=1');await page.locator('#boot').waitFor({state:'hidden',timeout:30000});
   const state=()=>page.evaluate(()=>window.townQA());
   await page.locator('#registerToggle').click();
   await page.locator('#panel .entry').nth(shop.id).getByRole('button',{name:'Go'}).click();
   await page.waitForFunction(id=>window.townQA().room===id,shop.id,{timeout:30000});
   await page.screenshot({path:'town-room-'+shop.id+'.png'});
   await page.keyboard.down('w');
   await page.waitForFunction(()=>window.townQA().player.y<130,null,{timeout:8000});
   await page.keyboard.up('w');await page.keyboard.press('e');
   await page.getByRole('button',{name:'Start shift'}).click({timeout:4000});
   if(shop.kind==='sort'){
    for(let i=0;i<3;i++){let v=(await page.locator('#dialogue p').nth(1).innerText()).replace('Requested: ','');await page.getByRole('button',{name:shop.verb+' '+v,exact:true}).click()}
   }else if(shop.kind==='timing'){
    for(let i=0;i<3;i++){await page.waitForFunction(()=>{let e=document.querySelector('#needle');return e&&parseFloat(e.style.left)>=64&&parseFloat(e.style.left)<=72});await page.getByRole('button',{name:'Perform',exact:true}).click()}
   }else if(shop.kind==='pressure'){
    for(const target of [60,75,45]){
     let v=Number((await page.locator('#dialogue p').nth(1).innerText()).match(/Gauge (\d+)/)[1]);while(v!==target){await page.getByRole('button',{name:v<target?'Increase +5':'Decrease −5',exact:true}).click();v+=v<target?5:-5}
     await page.getByRole('button',{name:'Test',exact:true}).click()
    }
   }else if(shop.kind==='wash'){
    for(const name of ['Hood','Roof','Left door','Right door','Trunk','Windshield'])await page.getByRole('button',{name,exact:true}).click();
    await page.getByRole('button',{name:'Finish',exact:true}).click();
   }else if(shop.kind==='cargo'){
    // Move to crate and delivery bay using the normal click navigation.
    async function go(x,y){
     const p=await page.evaluate(({x,y})=>window.townQAPoint(x,y),{x,y});
     await page.mouse.click(p.x,p.y);await page.waitForFunction(({x,y})=>{const p=window.townQA().player;return window.townQA().routeRemaining===0&&Math.hypot(p.x-x,p.y-y)<14},{x,y},{timeout:16000})
    }
    for(let i=0;i<3;i++){
     const crate=(await state()).cargo.find(c=>!c.carried);assert.ok(crate);
     let picked=false;
     for(let attempt=0;attempt<3&&!picked;attempt++){
      const latest=(await state()).cargo.find(c=>!c.carried);assert.ok(latest);
      const pos=await page.evaluate(({x,y})=>window.townQAPoint(x,y),latest);
      await page.mouse.click(pos.x,pos.y);
      try{await page.waitForFunction(()=>window.townQA().cargo.some(c=>c.carried),null,{timeout:12000});picked=true}catch(e){console.log('Retry cargo approach',JSON.stringify(await state()))}
     }
     assert.ok(picked,'Cargo was not picked up');
     await go(344,214);await page.keyboard.press('e');
     await page.waitForFunction(i=>window.townQA().cargo.length<3-i,i,{timeout:4000});
    }
   }
   await page.locator('#dialogue h2').filter({hasText:'SHIFT COMPLETE'}).waitFor({timeout:5000});
   const cash=Number((await page.locator('#cash').innerText()).replace('$',''));
   assert.ok(cash>40);assert.deepEqual(errors,[]);
   report.push({shop:shop.name,id:shop.id,kind:shop.kind,entry:'pass',shift:'pass',wage:cash-40});
   console.log('PASS',shop.name,cash-40)
  }catch(e){
   report.push({shop:shop.name,id:shop.id,kind:shop.kind,result:'fail',error:String(e),lastState:await page.evaluate(()=>window.townQA?.()).catch(()=>null)});
   await page.screenshot({path:'town-room-failure-'+shop.id+'.png'}).catch(()=>{});
   console.error('FAIL',shop.name,String(e));
  }finally{await context.close()}
 }
 fs.writeFileSync('town-all-rooms.json',JSON.stringify(report,null,2));
 assert.equal(report.filter(x=>x.shift==='pass').length,8,JSON.stringify(report));
}finally{await browser.close()}
