// Optional acceleration of the fictional gel relaxation step.
export async function loadKernel(url=new URL('./wasm/gel_relaxation.wasm',import.meta.url)){
 const response=await fetch(url);if(!response.ok)throw Error('WASM HTTP '+response.status);
 return makeKernel((await WebAssembly.instantiate(await response.arrayBuffer())).instance);
}
export function makeKernel(instance){
 const e=instance.exports;
 if(!e.memory||!e.alloc_words||!e.relax)throw Error('Invalid material kernel exports');
 return function attach(gel){
  const n=gel.n,edges=Uint32Array.from(gel.edges.flat());
  const up=e.alloc_words(n*3),vp=e.alloc_words(n*3),rp=e.alloc_words(n*3),dp=e.alloc_words(n),ep=e.alloc_words(edges.length);
  const f=(p,len)=>new Float32Array(e.memory.buffer,p,len);
  f(rp,n*3).set(gel.rest);new Uint32Array(e.memory.buffer,ep,edges.length).set(edges);
  return function step(){
   f(up,n*3).set(gel.u);f(vp,n*3).set(gel.v);f(dp,n).set(gel.damage);
   const code=e.relax(up,vp,rp,dp,ep,n,edges.length/2);if(code!==0)throw Error('Material kernel status '+code);
   gel.u.set(f(up,n*3));gel.v.set(f(vp,n*3));gel.tick++;
  };
 };
}
