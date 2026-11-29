import {archiveName,checkHeader,profileIni} from './core.mjs';
const $=id=>document.getElementById(id);
let db,archive,busy=true,started=false;
const status=s=>{$('status').textContent=s;};
function fail(e){status('Error: '+(e?.message||e));}
function controls(){ $('launch').disabled=!archive||busy||started; $('remove').disabled=!archive||busy||started; $('archive').disabled=busy||started;}
function openDb(){return new Promise((resolve,reject)=>{const r=indexedDB.open('euclidi-diablo-classic-archives-v1',1);r.onupgradeneeded=()=>r.result.createObjectStore('files');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
function operation(mode,fn){return new Promise((resolve,reject)=>{const tx=db.transaction('files',mode);const r=fn(tx.objectStore('files'));tx.oncomplete=()=>resolve(r.result);tx.onabort=tx.onerror=()=>reject(tx.error||r.error||Error('Storage transaction failed'));});}
function show(){ $('stored').textContent=archive?archive.name+' · '+Math.round(archive.blob.size/1048576)+' MiB stored on device':'No game data selected.';controls();}
async function choose(file){if(!file)return;busy=true;controls();try{const name=archiveName(file.name);checkHeader(new Uint8Array(await file.slice(0,4).arrayBuffer()),file.size);const candidate={name,blob:file};await operation('readwrite',s=>s.put(candidate,'archive'));archive=candidate;status('Archive saved locally. The engine validates game contents at launch.');show();}catch(e){fail(e);}finally{busy=false;controls();$('archive').value='';}}
$('archive').addEventListener('change',e=>choose(e.target.files[0]));
$('remove').onclick=async()=>{if(!confirm('Forget the imported archive? Character saves are kept.'))return;busy=true;controls();try{await operation('readwrite',s=>s.delete('archive'));archive=null;show();status('Local archive removed.');}catch(e){fail(e);}finally{busy=false;controls();}};
$('launch').onclick=()=>{if(!archive||started||busy)return;started=true;controls();const profile=$('profile').value;window.EGDiablo={archive,profile,profileIni,fail,ready(){status('Runtime storage ready. Save in-game, then flush before leaving.');$('flush').disabled=false;$('canvas').focus();}};window.Module={canvas:$('canvas'),print:console.log,printErr:console.error,setStatus:status,onAbort:fail,locateFile:p=>new URL(p,location.href).href};
$('setup').hidden=true;$('stage').style.display='block';$('canvas').style.setProperty('--ratio',profile==='enhanced'?16/9:4/3);status('Loading engine and local game data…');const script=document.createElement('script');script.src='./devilutionx.js';script.onerror=()=>fail(Error('Engine files are missing or could not be loaded.'));document.head.append(script);};
$('flush').onclick=async()=>{ $('flush').disabled=true;try{await window.EGDiablo.flush();status('Saved files flushed to browser storage.');}catch(e){fail(e);}finally{$('flush').disabled=false;}};
$('reload').onclick=async()=>{if(!confirm('Save your character in the game before returning. Continue?'))return;try{if(window.EGDiablo?.flush)await window.EGDiablo.flush();location.reload();}catch(e){fail(e);}};
async function ensureIsolation(){
 if(crossOriginIsolated){sessionStorage.removeItem('eg-diablo-coi-reload');return true;}
 if(!isSecureContext||!('serviceWorker' in navigator))throw Error('Threaded WASM requires HTTPS or localhost and service workers.');
 if(sessionStorage.getItem('eg-diablo-coi-reload'))throw Error('Cross-origin isolation unavailable after reload.');
 await navigator.serviceWorker.register('./coi-sw.js',{scope:'./'});
 await navigator.serviceWorker.ready;
 if(!navigator.serviceWorker.controller)await new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>reject(Error('Isolation worker did not take control.')),10000);
  navigator.serviceWorker.addEventListener('controllerchange',()=>{clearTimeout(timer);resolve();},{once:true});
  if(navigator.serviceWorker.controller){clearTimeout(timer);resolve();}
 });
 sessionStorage.setItem('eg-diablo-coi-reload','1');location.reload();return false;
}
(async()=>{try{controls();if(!await ensureIsolation())return;db=await openDb();archive=await operation('readonly',s=>s.get('archive'));busy=false;show();}catch(e){fail(e);$('stored').textContent='Runtime or local storage unavailable; launch disabled.';controls();}})();
