'use strict';
(() => {
  const $=id=>document.getElementById(id), prompt=$('prompt'), output=$('output'), transcript=$('transcript'), theme=$('theme');
  const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
  const SILENCE=3000, ERASE=45;
  let enabled=false, recognition=null, speaking=false, stable='', interim='', displayed='', silenceTimer=0, eraseTimer=0, restartTimer=0, audio=null, failures=0;
  const join=(a,b)=>[a.trim(),b.trim()].filter(Boolean).join(' ');
  const render=value=>{displayed=value;transcript.textContent=value;};
  const cancel=()=>{clearTimeout(silenceTimer);clearTimeout(eraseTimer);silenceTimer=eraseTimer=0;};
  function tone(){try{if(!audio||audio.state!=='running')return;const t=audio.currentTime,o=audio.createOscillator(),g=audio.createGain();o.type='sine';o.frequency.setValueAtTime(510,t);o.frequency.exponentialRampToValueAtTime(260,t+.035);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.035,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+.04);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.045);}catch{}}
  function erase(){if(!enabled||speaking)return;stable=displayed;interim='';if(!displayed)return;const chars=Array.from(displayed);chars.pop();render(chars.join(''));stable=displayed;tone();if(displayed)eraseTimer=setTimeout(erase,ERASE);}
  function wait(){cancel();if(enabled&&!speaking&&displayed)silenceTimer=setTimeout(erase,SILENCE);}
  function showPrompt(message,retry=true){prompt.textContent=message;prompt.disabled=!retry;prompt.hidden=false;output.hidden=true;}
  function stop(message,retry=true){enabled=false;cancel();clearTimeout(restartTimer);speaking=false;const old=recognition;recognition=null;try{old?.abort();}catch{}stable=interim='';render('');if(message)showPrompt(message,retry);}
  function startRecognition(){if(!enabled||recognition)return;const r=new Recognition();recognition=r;r.continuous=true;r.interimResults=true;r.lang=navigator.language||'en-US';
    r.onstart=()=>{if(recognition!==r||!enabled)return;prompt.hidden=true;output.hidden=false;};
    r.onspeechstart=()=>{if(recognition!==r)return;failures=0;speaking=true;cancel();};
    r.onspeechend=()=>{if(recognition!==r)return;speaking=false;wait();};
    r.onresult=e=>{if(recognition!==r||!enabled)return;failures=0;cancel();let next='';for(let i=e.resultIndex;i<e.results.length;i++){const item=e.results[i],s=item[0].transcript;if(item.isFinal)stable=join(stable,s);else next=join(next,s);}interim=next;render(join(stable,interim));if(!speaking)wait();};
    r.onerror=e=>{if(recognition!==r)return;if(e.error==='no-speech'){failures=0;return;}if(e.error==='aborted')return;const messages={'not-allowed':'microphone denied — tap to retry','service-not-allowed':'speech service denied — tap to retry','audio-capture':'microphone unavailable — tap to retry','network':'speech service unavailable — tap to retry','language-not-supported':'speech language unsupported — tap to retry'};stop(messages[e.error]||'speech recognition failed — tap to retry');};
    r.onend=()=>{if(recognition!==r)return;recognition=null;stable=displayed;interim='';speaking=false;if(!silenceTimer&&!eraseTimer)wait();if(enabled){if(++failures>12){stop('speech service stopped — tap to retry');return;}restartTimer=setTimeout(startRecognition,250);}};
    try{r.start();}catch{stop('microphone could not start — tap to retry');}
  }
  function activate(){if(enabled||!Recognition)return;try{const Audio=window.AudioContext||window.webkitAudioContext;if(Audio){audio=audio||new Audio();audio.resume().catch(()=>{});}}catch{}enabled=true;failures=0;showPrompt('requesting microphone access…',false);startRecognition();}
  function setTheme(value){document.documentElement.dataset.theme=value;document.querySelector('meta[name=theme-color]').content=value==='light'?'#fafafa':'#080808';theme.setAttribute('aria-label','Switch to '+(value==='light'?'dark':'light')+' mode');theme.firstElementChild.className=value==='light'?'moon':'sun';try{localStorage.setItem('echo.theme',value);}catch{}}
  let saved;try{saved=localStorage.getItem('echo.theme');}catch{}setTheme(saved==='light'?'light':'dark');theme.addEventListener('click',()=>setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark'));
  prompt.addEventListener('click',activate);
  if(!Recognition)showPrompt('speech recognition unavailable — try Chrome or Edge',false);
  else {const cursor=$('promptCursor');cursor.style.animation='blink 1.1s steps(1,end) infinite';if(matchMedia('(prefers-reduced-motion: reduce)').matches)cursor.style.animation='none';}
  addEventListener('pagehide',()=>{stop('tap to resume microphone');audio?.close().catch(()=>{});audio=null;});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&enabled)stop('tap to resume microphone');});
})();
