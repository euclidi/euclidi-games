// Euclidi modification of DevilutionX browser integration; upstream license included in dist.
Module.preRun = Module.preRun || [];
Module.preRun.push(function () {
  Module.addRunDependency('euclidi-storage');
  (async function () {
    FS.mkdirTree('/libsdl/diasurgical/devilution');
    FS.mount(IDBFS, {}, '/libsdl/diasurgical');
    await new Promise((resolve,reject)=>FS.syncfs(true,e=>e?reject(e):resolve()));
    FS.mkdirTree('/libsdl/diasurgical/devilution');
    const path='/libsdl/diasurgical/devilution/diablo.ini';
    let previous='';
    try { previous=FS.readFile(path,{encoding:'utf8'}); } catch(e) { if(e.errno!==44) throw e; }
    FS.writeFile(path,window.EGDiablo.profileIni(previous,window.EGDiablo.profile));
    const a=window.EGDiablo.archive;
    FS.writeFile('/'+a.name,new Uint8Array(await a.blob.arrayBuffer()));
    window.EGDiablo.archive=null;
    let pending=Promise.resolve();
    Module.saveToIndexedDB=function () {
      pending=pending.catch(()=>{}).then(()=>new Promise((resolve,reject)=>FS.syncfs(false,e=>e?reject(e):resolve())));
      return pending;
    };
    window.EGDiablo.flush=()=>Module.saveToIndexedDB();
    await Module.saveToIndexedDB();
    Module.removeRunDependency('euclidi-storage');
  })().catch(e=>{window.EGDiablo.fail(e); /* keep run dependency: do not launch without data/saves */});
});
Module.postRun=Module.postRun||[];
Module.postRun.push(function(){
  const flush=()=>Module.saveToIndexedDB().catch(window.EGDiablo.fail);
  setInterval(flush,30000);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)flush();});
  window.EGDiablo.ready();
});
