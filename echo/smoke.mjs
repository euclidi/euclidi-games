import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const browser=await chromium.launch();
try {
 const p=await browser.newPage({viewport:{width:360,height:740},reducedMotion:'reduce'});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{window.SpeechRecognition=class{constructor(){window.rec=this}start(){this.onstart()}abort(){}say(s,final=true){const a=[{transcript:s}];a.isFinal=final;this.onresult({resultIndex:0,results:[a]})}}});
 assert((await p.goto(process.env.ECHO_URL||'http://127.0.0.1:8765/euclidi-games/echo/')).ok());
 assert.equal(await p.locator('[data-catalog-return]').getAttribute('href'),'../');
 await p.locator('#theme').click();assert.equal(await p.locator('html').getAttribute('data-theme'),'light');
 await p.reload();assert.equal(await p.locator('html').getAttribute('data-theme'),'light');
 await p.locator('#prompt').click();assert(await p.locator('#output').isVisible());
 await p.evaluate(()=>{rec.onspeechstart();rec.say('I wonder what happens next',false)});
 assert.equal(await p.locator('#transcript').innerText(),'I wonder what happens next');
 await p.evaluate(()=>{rec.say('I wonder what happens next');rec.onspeechend()});
 await p.waitForTimeout(2800);assert.equal(await p.locator('#transcript').innerText(),'I wonder what happens next');
 await p.waitForTimeout(320);assert((await p.locator('#transcript').innerText()).length<26);
 await p.evaluate(()=>{rec.onspeechstart();rec.say('again',false)});assert((await p.locator('#transcript').innerText()).endsWith('again'));
 await p.waitForTimeout(350);assert((await p.locator('#transcript').innerText()).endsWith('again'));
 await p.evaluate(()=>{rec.say('again');rec.onspeechend()});await p.waitForTimeout(5000);assert.equal(await p.locator('#transcript').innerText(),'');
 await p.evaluate(()=>rec.onerror({error:'not-allowed'}));assert((await p.locator('#prompt').innerText()).includes('denied'));
 await p.locator('#prompt').click();await p.evaluate(()=>rec.onend());await p.waitForTimeout(400);assert(await p.locator('#output').isVisible());
 await p.evaluate(()=>{rec.onspeechstart();rec.say('a long phrase '.repeat(80))});assert(await p.evaluate(()=>document.documentElement.scrollWidth===innerWidth));assert.deepEqual(errors,[]);
 console.log('ECHO browser smoke passed (simulated recognition events)');
} finally {await browser.close()}
