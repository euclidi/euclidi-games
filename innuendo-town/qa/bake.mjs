import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
const browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
try{
 const page=await browser.newPage({viewport:{width:1280,height:800}});
 page.on('console',m=>console.log('bake:',m.text()));page.on('pageerror',e=>console.error(e));
 await page.goto('http://127.0.0.1:8080/innuendo-town/qa/bake.html');
 await page.waitForFunction(()=>typeof window.bakeTown==='function',null,{timeout:30000});
 const output=path.resolve('innuendo-town/assets/reconstruction');fs.mkdirSync(output,{recursive:true});
 await page.exposeFunction('writeBakedFile',(name,data)=>{
   if(!/^[a-z0-9-]+\.(png|json)$/.test(name))throw Error('bad output path');
   if(name.endsWith('.png')){if(!data.startsWith('data:image/png;base64,'))throw Error(name);fs.writeFileSync(path.join(output,name),Buffer.from(data.split(',')[1],'base64'))}
   else fs.writeFileSync(path.join(output,name),data);
 });
 await page.evaluate(()=>window.bakeTown());
 console.log('Bitmap asset bake complete');
}finally{await browser.close()}
