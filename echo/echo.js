import {segmentDecision} from './language-core.mjs?v=0.3.0';
'use strict';
(()=>{
 const $=id=>document.getElementById(id),prompt=$('prompt'),output=$('output'),transcript=$('transcript'),tail=$('tail'),theme=$('theme'),language=$('language');
 const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition, Audio=window.AudioContext||window.webkitAudioContext;
 const timeline=createTimeline(), reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let enabled=false,mode='auto',recognition=null,worker=null,stream=null,processor=null,input=null,silentGain=null,audio=null,frame=0,restart=0,failures=0,base='',session=[],speaking=false,epoch=0,tailTimer=0;
 let lastTone=0,pending=0,autoSpeech=false;
 const now=()=>performance.now(), join=(a,b)=>[a.trim(),b.trim()].filter(Boolean).join(' ');
 function message(text,retry=true){prompt.replaceChildren(document.createTextNode(text+' '));const c=document.createElement('span');c.id='promptCursor';c.textContent='_';c.setAttribute('aria-hidden','true');prompt.append(c);prompt.disabled=!retry;prompt.hidden=false;output.hidden=true;}
 function ready(){prompt.hidden=true;output.hidden=false;}
 function updateMode(){language.textContent=mode==='native'?'language: device · switch to auto':'language: auto · detecting';language.setAttribute('aria-label',mode==='native'?'Enable automatic language detection (model download)':'Switch to device language');if(!enabled)message(mode==='auto'?'tap to enable multilingual microphone':Recognition?'tap to enable microphone':'speech unavailable — switch to auto',mode==='auto'||!!Recognition);}
 function tone(kind){try{if(!audio||audio.state!=='running'||now()-lastTone<24)return;lastTone=now();const t=audio.currentTime,o=audio.createOscillator(),g=audio.createGain();o.type='sine';o.frequency.setValueAtTime(kind==='erase'?410:520,t);o.frequency.exponentialRampToValueAtTime(180,t+.052);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.022,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+.055);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.06);o.onended=()=>{o.disconnect();g.disconnect();};}catch{}}
 function paint(event){clearTimeout(tailTimer);tail.replaceChildren();transcript.textContent=event.value;
   if(!reduced.matches&&event.glyph){const glyph=document.createElement('span');glyph.textContent=event.glyph;
    if(event.kind==='type'){transcript.textContent=event.value.slice(0,-event.glyph.length);glyph.className='new-glyph';transcript.append(glyph);}
    else{glyph.className='fade-glyph';tail.append(glyph);tailTimer=setTimeout(()=>tail.replaceChildren(),90);}
   }
   if(event.kind==='erase'){base=event.value;session=[];if(recognition)recognition.floor=recognition.resultCount||0;tone(event.kind);}
   output.dataset.phase=event.kind==='erase'?'erase':'write';output.scrollTop=output.scrollHeight;
 }
 function loop(time){if(!enabled)return;const e=timeline.step(time);if(e)paint(e);else{const phase=timeline.snapshot().phase;if(output.dataset.phase!==phase)output.dataset.phase=phase;}frame=requestAnimationFrame(loop);}
 function beginSpeech(){if(!enabled)return;if(timeline.snapshot().phase==='erase'){base=timeline.snapshot().shown;session=[];if(recognition)recognition.floor=recognition.resultCount||0;}speaking=true;timeline.speak(now());}
 function quiet(){speaking=false;timeline.quiet(now());}
 function setText(value){timeline.set(value,now());if(!speaking)timeline.quiet(now());}
 function stop(text){enabled=false;epoch++;clearTimeout(restart);clearTimeout(tailTimer);cancelAnimationFrame(frame);const r=recognition;recognition=null;try{r?.abort();}catch{}worker?.terminate();worker=null;stream?.getTracks().forEach(t=>t.stop());stream=null;try{processor?.disconnect();input?.disconnect();silentGain?.disconnect();}catch{}processor=input=silentGain=null;audio?.close().catch(()=>{});audio=null;timeline.clear();transcript.textContent='';tail.replaceChildren();base='';session=[];speaking=autoSpeech=false;pending=0;if(text)message(text);language.disabled=false;}
 function native(){if(!enabled||recognition)return;const r=new Recognition();recognition=r;session=[];r.floor=0;r.resultCount=0;r.continuous=true;r.interimResults=true;r.lang=navigator.language||'en-US';
 r.onstart=()=>{if(recognition===r)ready();};
 r.onspeechstart=()=>{if(recognition===r){failures=0;beginSpeech();}};
 r.onspeechend=()=>{if(recognition===r)quiet();};
 r.onresult=e=>{if(recognition!==r||!enabled)return;failures=0;if(timeline.snapshot().phase==='erase'){beginSpeech();r.floor=e.resultIndex;}
  r.resultCount=e.results.length;
  session.length=e.results.length;for(let i=Math.max(r.floor,e.resultIndex);i<e.results.length;i++)session[i]=e.results[i][0].transcript;
  const phrase=session.slice(r.floor).filter(Boolean).join(' ');setText(join(base,phrase));};
 r.onerror=e=>{if(recognition!==r||e.error==='aborted'||e.error==='no-speech')return;stop(({'not-allowed':'microphone denied','service-not-allowed':'speech service denied','audio-capture':'microphone unavailable','network':'speech service unavailable','language-not-supported':'device language unsupported'}[e.error]||'recognition failed')+' — tap to retry');};
 r.onend=()=>{if(recognition!==r)return;recognition=null;base=timeline.snapshot().target;session=[];if(speaking)quiet();if(enabled){if(++failures>12){stop('speech service stopped — tap to retry');return;}restart=setTimeout(native,250);}};
 try{r.start();}catch{stop('microphone could not start — tap to retry');}}
 async function automatic(id){
  try{if(!navigator.mediaDevices?.getUserMedia||!Audio||!window.Worker)throw Error('automatic recognition unavailable');
   message('loading multilingual model…',false);const acquired=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,channelCount:1}});if(id!==epoch){acquired.getTracks().forEach(t=>t.stop());return;}stream=acquired;
   worker=new Worker('./whisper-worker.js?v=0.3.0',{type:'module'});let loaded=false,busy=false,queued=[],speechFrames=[],pre=[],voiced=0,silence=0,age=0;
   const maxQueued=8;
   const dispatch=()=>{if(busy||!loaded||!queued.length||id!==epoch)return;busy=true;const samples=queued.shift();worker.postMessage({type:'transcribe',samples},[samples.buffer]);};
   function flush(){if(!speechFrames.length)return;const size=speechFrames.reduce((n,a)=>n+a.length,0);if(size>=4800&&voiced>=3200){const samples=new Float32Array(size);let p=0;for(const a of speechFrames){samples.set(a,p);p+=a.length;}if(queued.length>=maxQueued){stop('device cannot keep up — use device language');return;}queued.push(samples);pending++;dispatch();}speechFrames=[];voiced=0;silence=0;age=0;}
   worker.onmessage=({data:m})=>{if(id!==epoch)return;if(m.type==='ready'){loaded=true;ready();dispatch();}else if(m.type==='progress'&&!loaded){message('loading multilingual model'+(Number.isFinite(m.progress)?' '+Math.round(m.progress)+'%':'')+'…',false);}else if(m.type==='result'){busy=false;pending=Math.max(0,pending-1);const s=m.text.trim();if(s){let name=m.language;try{name=new Intl.DisplayNames([navigator.language||'en'],{type:'language'}).of(m.language)||m.language;}catch{}language.textContent='auto · '+(m.confidence<.35?'uncertain':name);base=join(base,s);setText(base);}if(!autoSpeech&&pending===0)quiet();dispatch();}else if(m.type==='error')stop('auto language unavailable — tap to retry or switch mode');};
   worker.onerror=()=>{if(id===epoch)stop('auto language unavailable — tap to retry or switch mode');};
   worker.postMessage({type:'load'});
   input=audio.createMediaStreamSource(stream);processor=audio.createScriptProcessor(2048,1,1);silentGain=audio.createGain();silentGain.gain.value=0;input.connect(processor);processor.connect(silentGain);silentGain.connect(audio.destination);
   const rate=audio.sampleRate;let noise=.004,resampleCarry=0;
   processor.onaudioprocess=e=>{if(id!==epoch||!loaded)return;const raw=e.inputBuffer.getChannelData(0);let sum=0;for(const v of raw)sum+=v*v;const rms=Math.sqrt(sum/raw.length);const active=rms>Math.max(.009,noise*3.2);if(!autoSpeech&&!active)noise=noise*.98+rms*.02;
    const n=Math.floor((raw.length*16000+resampleCarry)/rate);resampleCarry=(raw.length*16000+resampleCarry)%rate;const a=new Float32Array(n);for(let i=0;i<n;i++){const pos=i*raw.length/n,k=Math.floor(pos),x=pos-k;a[i]=raw[k]*(1-x)+(raw[Math.min(k+1,raw.length-1)]||0)*x;}
    if(!autoSpeech){if(!active){pre.push(a);if(pre.length>5)pre.shift();return;}beginSpeech();autoSpeech=true;speechFrames=pre;pre=[];silence=0;age=0;}
    speechFrames.push(a);age+=n;if(active){voiced+=n;silence=0;}else silence+=n;
    const decision=segmentDecision(age,voiced,silence);if(decision==='end'){flush();autoSpeech=false;if(!pending)quiet();}
    else if(decision){flush();}
   };
  }catch(e){if(id===epoch)stop('automatic microphone unavailable — tap to retry or switch mode');}
 }
 function activate(){if(enabled)return;enabled=true;epoch++;failures=0;try{if(Audio){audio=new Audio();audio.resume().catch(()=>{});}}catch{}frame=requestAnimationFrame(loop);message('requesting microphone access…',false);if(mode==='auto')automatic(epoch);else native();}
 function setTheme(value){document.documentElement.dataset.theme=value;document.querySelector('meta[name=theme-color]').content=value==='light'?'#fafafa':'#080808';theme.setAttribute('aria-label','Switch to '+(value==='light'?'dark':'light')+' mode');theme.firstElementChild.className=value==='light'?'moon':'sun';try{localStorage.setItem('echo.theme',value);}catch{}}
 let saved;try{saved=localStorage.getItem('echo.theme');mode=localStorage.getItem('echo.mode.v3')==='native'?'native':'auto';}catch{}if(!Recognition)mode='auto';setTheme(saved==='light'?'light':'dark');theme.addEventListener('click',()=>setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark'));prompt.addEventListener('click',activate);
 language.addEventListener('click',()=>{if(enabled)stop();mode=mode==='native'?'auto':'native';try{localStorage.setItem('echo.mode.v3',mode);}catch{}updateMode();});
 updateMode();addEventListener('pagehide',()=>stop('tap to resume microphone'));document.addEventListener('visibilitychange',()=>{if(document.hidden&&enabled)stop('tap to resume microphone');});
})();
