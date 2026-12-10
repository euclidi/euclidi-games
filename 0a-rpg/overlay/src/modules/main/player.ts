import { type RpgPlayerHooks, type RpgPlayer } from "@rpgjs/server";
import { restoreAppearance, applyAppearance } from "../appearance/server";
function readout(p:RpgPlayer, map?:string) {
  if(typeof document==="undefined" || !new URLSearchParams(location.search).has("qa")) return;
  const data=document.documentElement.dataset;
  data.foundationX=String(p.x());
  data.foundationY=String(p.y());
  data.foundationQuest=p.getVariable("foundation.quest.supply")||"new";
  if(map) data.foundationMap=map;
}
export const player:RpgPlayerHooks={
  async onConnected(p:RpgPlayer){
    p.initializeDefaultStats();
    p.name="Explorer";p.setGraphic("hero");restoreAppearance(p);
    await p.changeMap("simplemap",{x:300,y:300});
  },
  onJoinMap(p,map){
    readout(p,map.id);
    if(typeof document!=="undefined"&&new URLSearchParams(location.search).has("qa"))
      document.documentElement.dataset.foundationReady="true";
  },
  onMove(p){readout(p);},
  onLoad(p){restoreAppearance(p,true);readout(p); },
  onInput(p,{action,data}){
    if(action==="appearance:apply"){applyAppearance(p,data);return;}
    if(typeof document!=="undefined"&&new URLSearchParams(location.search).has("qa"))document.documentElement.dataset.foundationInput=String(action);
    if(action==="escape")p.callMainMenu();
  },
  async onDead(p){
    p.hp=p.param.maxHp;
    p.sp=p.param.maxSp;
    await p.changeMap("simplemap",{x:300,y:300});
  }
};