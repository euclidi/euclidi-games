// Multilingual Whisper Tiny (not the English-only checkpoint). Audio stays inside this worker.
import {pipeline,env} from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1';
env.allowLocalModels=false;env.useBrowserCache=true;env.backends.onnx.wasm.numThreads=1;
let model;
self.onmessage=async({data:m})=>{try{
 if(m.type==='load'){model=await pipeline('automatic-speech-recognition','Xenova/whisper-tiny',{device:'wasm',dtype:'q8',progress_callback:p=>{if(p.status==='progress')self.postMessage({type:'progress',progress:p.progress});}});self.postMessage({type:'ready'});}
 if(m.type==='transcribe'&&model){const result=await model(m.samples,{task:'transcribe',language:null,return_timestamps:false});self.postMessage({type:'result',text:result.text||''});}
}catch(e){self.postMessage({type:'error',message:String(e.message||e)});}};
