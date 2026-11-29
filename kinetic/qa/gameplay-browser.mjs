import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
const out=new URL('./results/',import.meta.url);await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
try{
for(const viewport of [{width:1280,height:720},{width:412,height:915}]){
 const mobile=viewport.width<700,page=await browser.newPage({viewport,hasTouch:mobile});const errors=[],requests=[],checks=[];
 page.on('pageerror',e=>errors.push(String(e)));page.on('response',r=>{if(r.status()>=400)requests.push(r.status()+' '+r.url())});
 const check=(name,ok)=>{if(!ok)throw Error(name);checks.push(name)};
 try{
 await page.goto('http://127.0.0.1:8765/kinetic/qa/courtyard.html',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>['ready','failed'].includes(window.kineticPlay?.phase),{},{timeout:120000});
 check('scene initializes',(await page.evaluate(()=>window.kineticPlay.phase))==='ready');await page.locator('#begin').click();
 await page.waitForFunction(()=>window.kineticPlay.phase==='playing');
 check('mannequin and seven mapped animation groups',await page.evaluate(()=>window.kineticPlay.assets.some(a=>a.name==='quaternius-female-mannequin')&&Object.keys(window.kineticPlay.motionAudit).length===7&&Object.values(window.kineticPlay.motionAudit).every(a=>a.matched>=8&&a.matched/a.total>=.65)));
 check('starting bow and ammo',await page.evaluate(()=>window.kineticPlay.selected==='shortbow'&&window.kineticPlay.ammo===8));
 if(mobile){const b=await page.locator('#fire').boundingBox();await page.mouse.move(b.x+b.width/2,b.y+b.height/2);await page.mouse.down();await page.waitForFunction(()=>window.kineticPlay.charge>=.98,{},{timeout:15000});await page.mouse.up()}else{await page.keyboard.down('Space');await page.waitForFunction(()=>window.kineticPlay.charge>=.98,{},{timeout:15000});await page.keyboard.up('Space')}
 await page.waitForFunction(()=>window.kineticPlay.lastImpact!=null,{},{timeout:15000});
 check('manual release consumes ammunition',await page.evaluate(()=>window.kineticPlay.ammo===7&&window.kineticPlay.shots===1));
 check('physical target hit awards XP',await page.evaluate(()=>window.kineticPlay.hit===1&&window.kineticPlay.xp>0));
 await page.locator('#save').click();await page.waitForFunction(()=>document.querySelector('#notice').textContent==='Character saved');
 await page.locator('#load').click();await page.waitForFunction(()=>document.querySelector('#notice').textContent==='Character loaded');
 check('character XP survives reload',await page.evaluate(()=>window.kineticPlay.xp>0&&window.kineticPlay.ammo===7));
 await page.locator('#perspective').click();check('camera toggle',await page.evaluate(()=>window.kineticPlay.camera==='third'));
 await page.waitForFunction(()=>window.kineticPlay.bodyPose?.length>8);
 const pose=await page.evaluate(()=>window.kineticPlay.bodyPose);
 const start=await page.evaluate(()=>window.kineticPlay.position[2]);
 if(mobile){const b=await page.locator('[data-key=w]').boundingBox();await page.mouse.move(b.x+b.width/2,b.y+b.height/2);await page.mouse.down();await page.waitForFunction(z=>window.kineticPlay.position[2]>z+.35&&window.kineticPlay.motion.walk+window.kineticPlay.motion.jog>.2,start,{timeout:12000});await page.mouse.up()}else{await page.keyboard.down('w');await page.waitForFunction(z=>window.kineticPlay.position[2]>z+.35&&window.kineticPlay.motion.walk+window.kineticPlay.motion.jog>.2,start,{timeout:12000});await page.keyboard.up('w')}
 check('movement changes player location',await page.evaluate(z=>window.kineticPlay.position[2]>z+.1,start));
 check('animated joint rotations change',await page.evaluate(before=>window.kineticPlay.bodyPose.every(Number.isFinite)&&window.kineticPlay.bodyPose.some((x,i)=>Math.abs(x-before[i])>.015),pose));
 check('hand chains resolved',await page.evaluate(()=>Object.values(window.kineticPlay.rig).every(a=>a.length===3)&&window.kineticPlay.ik.left.every(Number.isFinite)&&window.kineticPlay.ik.right.every(Number.isFinite)));
 check('bow world extent bounded',await page.evaluate(()=>window.kineticPlay.visual.bowExtent>.8&&window.kineticPlay.visual.bowExtent<1.2));
 await page.waitForFunction(()=>window.kineticPlay.motion.idle>.95,{},{timeout:4000});
 await page.screenshot({path:new URL('courtyard-third-'+viewport.width+'.png',out).pathname});
 await page.locator('#perspective').click();await page.locator('#stone').click();check('stone acquisition',await page.evaluate(()=>window.kineticPlay.selected==='stone'));
 // Move into the real stall proximity before interacting with the existing world economy.
 if(mobile){const b=await page.locator('[data-key=a]').boundingBox();await page.mouse.move(b.x+b.width/2,b.y+b.height/2);await page.mouse.down();await page.waitForFunction(()=>window.kineticPlay.nearMarket,{},{timeout:16000});await page.mouse.up()}else{await page.keyboard.down('a');await page.waitForFunction(()=>window.kineticPlay.nearMarket,{},{timeout:16000});await page.keyboard.up('a')}
 const coins=await page.evaluate(()=>window.kineticPlay.coins);await page.locator('#delivery').click();check('market work pays wages',await page.evaluate(c=>window.kineticPlay.coins===c+6,coins));
 await page.locator('#buyArrows').click();check('market restocks ammunition',await page.evaluate(c=>window.kineticPlay.coins===c+3&&window.kineticPlay.ammo===10,coins));
 check('no runtime errors',errors.length===0&&requests.length===0);
 }finally{const state=await page.evaluate(()=>window.kineticPlay||null).catch(()=>null);await writeFile(new URL('gameplay-'+viewport.width+'.json',out),JSON.stringify({state,checks,errors,requests},null,2));await page.screenshot({path:new URL('courtyard-'+viewport.width+'.png',out).pathname}).catch(()=>{});await page.close()}
}
}finally{await browser.close()}
