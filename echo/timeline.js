/* Deterministic grapheme-based presentation state. */
function createTimeline(){
 const segmenter=typeof Intl.Segmenter==="function"?new Intl.Segmenter(undefined,{granularity:"grapheme"}):null;
 const split=s=>segmenter?Array.from(segmenter.segment(s),x=>x.segment):Array.from(s);
 let shown=[],target=[],phase="listen",due=Infinity,next=0;
 const snapshot=()=>({shown:shown.join(""),target:target.join(""),phase,due});
 function set(text,now){target=split(text);phase="write";due=Infinity;next=Math.min(next,now);}
 function speak(now){if(phase==="erase"){target=shown.slice();phase="listen";}due=Infinity;next=now;}
 function quiet(now){if(phase==="erase")return;due=now+3000;}
 function clear(){shown=[];target=[];phase="listen";due=Infinity;next=0;}
 function step(now){if(now<next)return null;let prefix=0;while(prefix<shown.length&&prefix<target.length&&shown[prefix]===target[prefix])prefix++;
  if(phase==="erase"){if(!shown.length){phase="listen";return null;}const removed=shown.pop();target=shown.slice();next=now+Math.max(26,65-Math.min(39,shown.length*.38));return{kind:"erase",value:shown.join(""),glyph:removed};}
  if(prefix<shown.length){const removed=shown.pop();next=now+24;return{kind:"correct",value:shown.join(""),glyph:removed};}
  if(shown.length<target.length){const glyph=target[shown.length];shown.push(glyph);const backlog=target.length-shown.length;next=now+Math.max(12,42-Math.min(30,backlog*.8))+(backlog<18&&/[.!?。！？]/u.test(glyph)?35:0);return{kind:"type",value:shown.join(""),glyph};}
  if(now>=due&&shown.length){phase="erase";next=now;return step(now);}
  phase="listen";return null;
 }
 return {set,speak,quiet,clear,step,snapshot};
}
