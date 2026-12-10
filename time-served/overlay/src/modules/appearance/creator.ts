import { categories, defaults, readRecipe, validateRecipe, randomized, readOutfits, saveOutfit, animations, graphicId } from "./recipe.mjs";
import { compose } from "./compositor";
import "./creator.css";
const title=(s:string)=>s.replace(/_/g," ").replace(/^./,m=>m.toUpperCase());
export function installCreator(engine:any,panel:HTMLElement){
  if(document.getElementById("appearance-open"))return;
  const launch=document.createElement("button");launch.type="button";launch.id="appearance-open";launch.textContent="Character";
  launch.style.cssText="font:12px system-ui;color:#eee;background:#202020;border:1px solid #777;padding:8px 12px;cursor:pointer";
  panel.append(launch);
  let modal:HTMLDialogElement|null=null,recipe:any=null,rendered:HTMLCanvasElement|null=null,animation:keyof typeof animations="idle",direction=2,zoom=3,token=0,frameLoop=0,lastGamepad=0,wasStopped=false;
  let buttons:boolean[]=[], axisTime=0;
  const open=()=>{
    if(modal?.open)return;
    recipe={...(readRecipe(localStorage)||defaults)};rendered=null;animation="idle";direction=2;zoom=3;
    modal=document.createElement("dialog");modal.className="appearance";modal.id="appearance-creator";
    modal.innerHTML='<div class="appearance-shell"><header><div><small>TIME SERVED / INTAKE</small><h1>Inmate identity</h1></div><button id="appearance-close" aria-label="Close">×</button></header><div class="appearance-body"><section class="appearance-stage"><div class="appearance-stage-label"><span>LIVE SPRITE</span><span id="appearance-state" role="status">Loading layers…</span></div><canvas id="appearance-preview" width="192" height="192" aria-label="Animated character preview"></canvas><div class="appearance-rotate"><button id="appearance-left" aria-label="Rotate left">‹</button><output id="appearance-direction">Front</output><button id="appearance-right" aria-label="Rotate right">›</button></div><div class="appearance-motion" id="appearance-motion"></div><div class="appearance-zoom"><label>Zoom <input id="appearance-zoom" type="range" min="2" max="4" step="1" value="3"></label></div><small>Same layers in preview and world</small></section><section class="appearance-edit"><nav id="appearance-tabs" aria-label="Appearance categories"></nav><div id="appearance-fields"></div><div class="appearance-outfits"><h2>Saved outfits</h2><div id="appearance-slots"></div></div></section></div><footer><a href="spritesheets/appearance/CREDITS.txt" target="_blank" rel="noopener">Sprite credits</a><button id="appearance-random">Randomize</button><button id="appearance-reset">Reset</button><button id="appearance-apply" class="appearance-primary" disabled>Confirm identity</button></footer></div>';
    document.body.append(modal);
    const q=<T extends HTMLElement=HTMLElement>(id:string)=>modal!.querySelector<T>("#"+id)!;
    let active="Identity",clock=performance.now();
    const groups=["Identity","Body","Head","Wardrobe","Accessories"];
    const status=(s:string)=>{if(modal?.open)q("appearance-state").textContent=s;};
    const options=(key:string,list:string[])=>{const select=document.createElement("select");select.id="appearance-"+key;for(const item of list){const opt=document.createElement("option");opt.value=item;opt.textContent=title(item);select.append(opt);}select.value=recipe[key];select.onchange=()=>{recipe={...recipe,[key]:select.value};void refresh();};return select;};
    function fields(){
      const f=q("appearance-fields");f.replaceChildren();
      if(active==="Identity"){
        const label=document.createElement("label");label.textContent="Character name";const input=document.createElement("input");input.id="appearance-name";input.maxLength=24;input.value=recipe.name;
        input.oninput=()=>{recipe={...recipe,name:input.value};q<HTMLButtonElement>("appearance-apply").disabled=!validateRecipe(recipe)||!rendered;};label.append(input);f.append(label);
        const note=document.createElement("p");note.textContent="Your conviction sets the fictional sentence. Your background changes starting attributes.";f.append(note); for(const [key,label,values] of [["crime","Conviction",["Burglary","Fraud","Robbery","Vehicle theft"]],["background","Former occupation",["Street hustler","Mechanic","Office worker"]]] as const){const lab=document.createElement("label");lab.textContent=label;const sel=document.createElement("select");sel.id="prison-"+key;for(const value of values){const option=document.createElement("option");option.value=value;option.textContent=value;sel.append(option);}sel.value=(recipe[key]||values[0]);sel.onchange=()=>{recipe={...recipe,[key]:sel.value}};lab.append(sel);f.append(lab);}
      }else for(const c of categories.filter(c=>c.group===active)){const label=document.createElement("label");label.textContent=c.label;label.append(options(c.key,c.options));f.append(label);}
      if(active==="Equipment"){const p=document.createElement("p");p.textContent="Visual loadout only. Armor, weapons and shields do not change stats in this sandbox.";f.append(p);}
      for(const b of q("appearance-tabs").querySelectorAll("button")){b.setAttribute("aria-selected",String(b.textContent===active));}
    }
    function outfits(){const el=q("appearance-slots");el.replaceChildren();readOutfits(localStorage).forEach((saved:any,i:number)=>{const block=document.createElement("div");const load=document.createElement("button");load.textContent=saved?"Load "+(i+1):"Empty "+(i+1);load.disabled=!saved;load.onclick=()=>{recipe={...saved};fields();void refresh();};const save=document.createElement("button");save.textContent="Save";save.setAttribute("aria-label","Save outfit "+(i+1));save.onclick=()=>{status(saveOutfit(localStorage,i,recipe)?"Outfit saved":"Could not save outfit");outfits();};block.append(load,save);el.append(block);});}
    async function refresh(){
      const local=++token;rendered=null;q<HTMLButtonElement>("appearance-apply").disabled=true;status("Composing…");
      try{const r=validateRecipe(recipe);if(!r){status("Check character name");return}const c=await compose(r);if(local!==token||!modal?.open)return;rendered=c;q<HTMLButtonElement>("appearance-apply").disabled=false;status("Ready");q("appearance-preview").dataset.recipe=graphicId(r);}
      catch(e){if(local===token)status(String(e));}
    }
    for(const group of groups){const b=document.createElement("button");b.textContent=group;b.id="appearance-tab-"+group.toLowerCase();b.onclick=()=>{active=group;fields()};q("appearance-tabs").append(b);}
    for(const [key,label] of [["idle","Idle"],["walk","Walk"],["slash","Action"]]){const b=document.createElement("button");b.id="appearance-anim-"+key;b.textContent=label;b.setAttribute("aria-pressed",String(animation===key));b.onclick=()=>{animation=key as keyof typeof animations;clock=performance.now();for(const child of q("appearance-motion").querySelectorAll("button"))child.setAttribute("aria-pressed",String(child===b));};q("appearance-motion").append(b);}
    const rotate=(delta:number)=>{const order=[2,1,0,3];direction=order[(order.indexOf(direction)+delta+4)%4];q("appearance-direction").textContent=["Back","Left","Front","Right"][direction];};
    q("appearance-left").onclick=()=>rotate(-1);q("appearance-right").onclick=()=>rotate(1);
    q<HTMLInputElement>("appearance-zoom").oninput=e=>zoom=Number((e.target as HTMLInputElement).value);
    q("appearance-random").onclick=()=>{recipe={...randomized(recipe),crime:recipe.crime,background:recipe.background};fields();void refresh();};q("appearance-reset").onclick=()=>{recipe={...defaults};fields();void refresh();};
    const close=()=>{if(!modal)return;++token;cancelAnimationFrame(frameLoop);modal.close();modal.remove();modal=null;engine.stopProcessingInput=wasStopped;launch.focus();};
    q("appearance-close").onclick=close;
    modal.addEventListener("cancel",e=>{e.preventDefault();close();});
    modal.addEventListener("keydown",e=>{e.stopPropagation();if(e.code==="Escape"){e.preventDefault();close();}});
    q("appearance-apply").onclick=()=>{
      const r=validateRecipe(recipe);if(!r||!rendered)return;
      engine.stopProcessingInput=false;
      engine.processAction({action:"appearance:apply",data:{...r,crime:recipe.crime||"Burglary",background:recipe.background||"Street hustler"}});
      close();
    };
    const draw=(now:number)=>{
      if(!modal?.open)return;
      const c=q<HTMLCanvasElement>("appearance-preview"), ctx=c.getContext("2d")!;ctx.imageSmoothingEnabled=false;
      ctx.clearRect(0,0,c.width,c.height);
      if(rendered){const a=animations[animation], i=Math.floor((now-clock)*a.fps/1000)%a.frames;
        const cell=rendered.width/9, size=cell*(cell===128?Math.max(1,zoom-1):zoom);if(c.width!==size||c.height!==size){c.width=size;c.height=size;}ctx.imageSmoothingEnabled=false;
        ctx.drawImage(rendered,i*cell,(a.row+direction)*cell,cell,cell,0,0,size,size);
        c.dataset.frame=String(i);c.dataset.direction=String(direction);c.dataset.animation=animation;
      }
      frameLoop=requestAnimationFrame(draw);
    };
    wasStopped=!!engine.stopProcessingInput;engine.stopProcessingInput=true;
    modal.showModal();fields();outfits();void refresh();frameLoop=requestAnimationFrame(draw);q("appearance-tab-identity").focus();
  };
  launch.onclick=open;
  document.addEventListener("keydown",e=>{if(e.code==="KeyC"&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!modal?.open&&!["INPUT","TEXTAREA","SELECT"].includes((e.target as HTMLElement)?.tagName)){e.preventDefault();open();}});
  // Standard-mapped gamepads: Y opens, B closes, D-pad moves focus, A activates.
  const poll=(now:number)=>{
    const gp=Array.from(navigator.getGamepads?.()||[]).find(g=>g&&g.connected&&g.mapping==="standard");
    if(gp){
      const edge=(i:number)=>!!gp.buttons[i]?.pressed&&!buttons[i];
      if(edge(3)&&!modal?.open)open();
      else if(modal?.open){
        if(edge(1))modal.querySelector<HTMLButtonElement>("#appearance-close")?.click();
        else if(edge(0))(document.activeElement as HTMLElement)?.click();
        else {
          const focusable=Array.from(modal.querySelectorAll<HTMLElement>("button:not(:disabled),select,input,a[href]"));
          const i=focusable.indexOf(document.activeElement as HTMLElement), axis=gp.axes[1]||0;
          let move=edge(12)?-1:edge(13)?1:0;
          if(!move&&Math.abs(axis)>.65&&now-axisTime>230){move=Math.sign(axis);axisTime=now;}
          if(move&&focusable.length)focusable[(Math.max(0,i)+move+focusable.length)%focusable.length].focus();
          const select=document.activeElement as HTMLSelectElement;
          if(select?.tagName==="SELECT"&&(edge(14)||edge(15))){select.selectedIndex=(select.selectedIndex+(edge(14)?-1:1)+select.options.length)%select.options.length;select.dispatchEvent(new Event("change"));}
        }
      }
      buttons=gp.buttons.map(b=>b.pressed);
    }else buttons=[];
    lastGamepad=requestAnimationFrame(poll);
  };
  lastGamepad=requestAnimationFrame(poll);
}
