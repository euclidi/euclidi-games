import { provideClientGlobalConfig, provideClientModules, Presets, withMobile } from "@rpgjs/client";
import { provideTiledMap } from "@rpgjs/tiledmap/client";
import { provideActionBattle } from "@rpgjs/action-battle/client";
import { provideMain } from "../modules/main";
import { resolveAppearance } from "../modules/appearance/compositor";
import { installCourt } from "../modules/main/court";
import { installPrisonHUD } from "../modules/main/hud";
import { installCreator } from "../modules/appearance/creator";
export default { providers: [
  provideTiledMap({basePath: "map"}), provideClientGlobalConfig(), provideMain(),
  provideClientModules([withMobile({buttons:{action:true,back:true,dash:true}}), {
    engine: { onStart(engine) {
      if (typeof document === "undefined") return;
      const panel=document.createElement("nav");
      panel.id="foundation-controls";
      panel.setAttribute("aria-label","Game controls");
      panel.style.cssText="position:fixed;top:8px;left:8px;z-index:10000;display:flex;gap:6px";
      const add=(id:string,label:string,action:string)=>{
        const button=document.createElement("button");button.id=id;button.textContent=label;button.type="button";
        button.style.cssText="font:12px system-ui;color:#eee;background:#202020;border:1px solid #777;padding:8px 12px;cursor:pointer";
        button.onclick=()=>{button.blur();engine.processAction({action});};panel.append(button);
      };
      const identity=document.createElement("span");identity.textContent="TIME SERVED";identity.style.cssText="align-self:center;font:12px system-ui;color:#eee;background:#202020;padding:8px";panel.append(identity);
      add("foundation-menu","Menu","escape");const credits=document.createElement("a");credits.href="https://stcrbcn.itch.io/furniture-office-set";credits.target="_blank";credits.rel="noopener";credits.textContent="Furniture: Antea";credits.style.cssText="font:10px system-ui;color:#ddd;background:#202020;padding:4px;align-self:center";panel.append(credits);
      add("foundation-interact","Interact","action");
      document.getElementById(panel.id)?.remove();document.body.append(panel);
      installCreator(engine,panel); installPrisonHUD(panel); installCourt(engine); if(!localStorage.getItem("euclidi-time-served-state-v1")){const wait=setInterval(()=>{if(document.documentElement.dataset.prisonReady==="true"){clearInterval(wait);document.getElementById("appearance-open")?.click();}},150); }
      document.addEventListener("keydown",e=>{if(e.code==="KeyM"&&!e.repeat&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!document.querySelector(".rpg-ui-main-menu")){e.preventDefault();engine.processAction({action:"escape"});}});
    } },
    spritesheetResolver: resolveAppearance,
    spritesheets: [
      {id:"hero",image:"spritesheets/hero.png",...Presets.RMSpritesheet(3,4)},
      {id:"female",image:"spritesheets/female.png",...Presets.RMSpritesheet(3,4)}
    ]
  }]), provideActionBattle()
] };