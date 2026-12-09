import { type RpgPlayerHooks, type RpgPlayer } from "@rpgjs/server";
export const player:RpgPlayerHooks={
  async onConnected(p:RpgPlayer){
    p.name="Explorer";p.setGraphic("hero");await p.changeMap("simplemap",{x:300,y:300});
    if(typeof document!=="undefined"&&new URLSearchParams(location.search).has("qa")){
      document.documentElement.dataset.foundationReady="true";
      document.documentElement.dataset.foundationQuest=p.getVariable("foundation.quest.supply")||"new";
    }
  },
  onInput(p,{action}){
    if(typeof document!=="undefined"&&new URLSearchParams(location.search).has("qa"))document.documentElement.dataset.foundationInput=String(action);
    if(action==="escape")p.callMainMenu();
  }
};