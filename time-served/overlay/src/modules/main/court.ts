// A discrete cutscene controller; a single final action commits the court decision.
export function installCourt(engine:any){
 let active=false,finished=false,buttonState:boolean[]=[];
 const poll=()=>{const d=document.documentElement.dataset;
 if(!active&&d.prisonCourt&&d.prisonMap==="court"){
 active=true;finished=false;let step=0,responsibility=false;
 const record=JSON.parse(d.prisonCourt);
 const shell=document.createElement("section");shell.id="prison-court";shell.className="prison-court";shell.setAttribute("role","dialog");shell.setAttribute("aria-label","Court sentencing");shell.setAttribute("aria-modal","true");
 shell.innerHTML='<header><small>CHAPTER I</small><span>COUNTY COURT / SENTENCING</span><output id="court-progress"></output></header><div id="court-speaker"></div><p id="court-line"></p><div id="court-actions"></div>';
 document.body.append(shell);engine.stopProcessingInput=true;
 const q=(s:string)=>shell.querySelector<HTMLElement>(s)!;
 const show=()=>{const steps=[["Clerk","All rise. The State versus "+record.name+"."],["Judge","You have been found guilty of "+record.crime.toLowerCase()+". Do you wish to address the court?"],["Judge","You are sentenced to "+record.months+" months in custody."],["Officer","On your feet. You are being transferred to the facility."]];q("#court-progress").textContent=String(step+1).padStart(2,"0")+" / 04";q("#court-speaker").textContent=steps[step][0];q("#court-line").textContent=steps[step][1];const actions=q("#court-actions");actions.replaceChildren();
 const button=(name:string,fn:()=>void)=>{const b=document.createElement("button");b.type="button";b.textContent=name;b.onclick=fn;actions.append(b);return b};
 const next=()=>{step++;show()};
 if(step===1){button("Accept responsibility",()=>{responsibility=true;next()});button("Remain silent",next)}
 else if(step===3){button("Enter facility",()=>{if(finished)return;finished=true;engine.stopProcessingInput=false;q("#court-line").textContent="Transferring to the facility…";q("#court-actions").replaceChildren();document.dispatchEvent(new CustomEvent("time-served:sentence",{detail:{responsibility}}))})}
 else button("Continue",next);
 (actions.firstElementChild as HTMLElement)?.focus();
 };
 shell.addEventListener("keydown",e=>{e.stopPropagation();if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();const b=Array.from(shell.querySelectorAll("button"));b[(b.indexOf(document.activeElement as HTMLButtonElement)+1)%b.length]?.focus()}});
 show();
 }
 if(active&&!d.prisonCourt&&d.prisonMap!=="court"){active=false;finished=false;document.getElementById("prison-court")?.remove();engine.stopProcessingInput=false}
 if(active&&finished&&d.prisonTransferError){const line=document.getElementById("court-line");if(line)line.textContent="Transfer failed. Reload to retry intake."}
 if(active&&!finished){const gp=Array.from(navigator.getGamepads?.()||[]).find(g=>g?.connected);if(gp){const b=Array.from(document.querySelectorAll<HTMLButtonElement>("#court-actions button"));const edge=(i:number)=>gp.buttons[i]?.pressed&&!buttonState[i];if(edge(14)||edge(15))b[(b.indexOf(document.activeElement as HTMLButtonElement)+1)%b.length]?.focus();if(edge(0)&&b.includes(document.activeElement as HTMLButtonElement))(document.activeElement as HTMLButtonElement).click();buttonState=gp.buttons.map(x=>x.pressed)}}
 requestAnimationFrame(poll);
 };requestAnimationFrame(poll)
}