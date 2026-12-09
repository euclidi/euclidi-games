import { type EventDefinition, type RpgPlayer, ATK, PDEF, MAXHP } from "@rpgjs/server";
import { BattleAi, EnemyType } from "@rpgjs/action-battle/server";
import { transition } from "./quest.mjs";
const KEY="foundation.quest.supply";
const state=(p:RpgPlayer)=>p.getVariable(KEY)||"new";
function observe(p:RpgPlayer, event:string) {
  if(typeof document!=="undefined" && new URLSearchParams(location.search).has("qa")) {
    document.documentElement.dataset.foundationEvent=event;
    document.documentElement.dataset.foundationQuest=state(p);
  }
}
export function Guide(): EventDefinition {
  return {name:"Guide",onInit(){this.setGraphic("female")},async onAction(p) {
    observe(p,"guide");
    const current=state(p);
    if(current==="new"){
      const answer=await p.showChoices("Try the supply exercise?",[{text:"Accept exercise",value:"accept"},{text:"Not now",value:"decline"}],{typewriterEffect:false});
      const next=transition(current,answer?.value);
      p.setVariable(KEY,next.state);
      observe(p,"choice");
      await p.showText(next.state==="accepted"?"Visit the supply keeper to the east.":"Come back whenever you like.",{typewriterEffect:false});
    }else if(current==="collected"){
      const next=transition(current,"return");
      if(next.reward){p.learnSkill("foundation-pulse");p.setVariable(KEY,next.state);}
      observe(p,"complete");
      await p.showText("Exercise complete. Practice pulse learned.",{typewriterEffect:false});
    }else await p.showText(current==="accepted"?"The supply keeper is waiting.":"All done. Explore the training field.",{typewriterEffect:false});
  }};
}
export function Supplies(): EventDefinition {
  return {name:"Supply keeper",onInit(){this.setGraphic("female")},async onAction(p){
    const next=transition(state(p),"collect");
    if(next.award){p.addItem("foundation-potion",1);p.setVariable(KEY,next.state);}
    observe(p,"supplies");
    await p.showText(next.award?"Received one practice potion. Return to the guide.":"No new supplies available.",{typewriterEffect:false});
  }};
}
export function Travel(to:string,x:number,y:number):EventDefinition {
  return {name:"Travel attendant",onInit(){this.setGraphic("female")},async onAction(p){
    const choice=await p.showChoices("Travel to "+(to==="map"?"the training field":"the commons")+"?",[{text:"Travel",value:"go"},{text:"Stay",value:"stay"}],{typewriterEffect:false});
    if(choice?.value==="go"){await p.changeMap(to,{x,y});observe(p,"travel:"+to);}
  }};
}
export function Checkpoint():EventDefinition {
  return {name:"Save attendant",onInit(){this.setGraphic("female")},async onAction(p){
    const choice=await p.showChoices("Checkpoint slot 1",[{text:"Save",value:"save"},{text:"Load",value:"load"},{text:"Cancel",value:"cancel"}],{typewriterEffect:false});
    if(choice?.value==="save"){const result=await p.save(0);observe(p,"save");await p.showText(result.ok?"Checkpoint saved.":"Save failed.",{typewriterEffect:false});}
    if(choice?.value==="load"){const result=await p.load(0);observe(p,"load");await p.showText(result.ok?"Checkpoint restored.":"No checkpoint restored.",{typewriterEffect:false});}
  }};
}
export function Opponent():EventDefinition {
  return {name:"Practice opponent",onInit(){
    this.setGraphic("hero");this.param[MAXHP]=40;this.hp=40;this.param[ATK]=6;this.param[PDEF]=2;
    new BattleAi(this,{enemyType:EnemyType.Defensive,visionRange:100,attackRange:42,rewards:{exp:10,gold:2}});
  }};
}