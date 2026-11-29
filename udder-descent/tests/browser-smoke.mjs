// Run with a separately served repository root and Playwright installed.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const base=process.env.UDDER_DESCENT_TEST_URL||'http://127.0.0.1:8765/udder-descent/';
const browser=await chromium.launch({headless:true});
try{const page=await browser.newPage({viewport:{width:390,height:844}});const errors=[];page.on('pageerror',e=>errors.push(e.message));assert((await page.goto(base)).ok());await page.locator('#start').click();await page.locator('#overlay').waitFor({state:'hidden'});await page.locator('#settings-tab').click();assert(await page.locator('#theme').isVisible());await page.locator('#back').click();assert(await page.locator('.scene').isVisible());assert.equal(await page.locator('[data-catalog-return]').getAttribute('href'),'../');assert.deepEqual(errors,[]);console.log('PASS Udder Descent mobile browser smoke');}finally{await browser.close()}
