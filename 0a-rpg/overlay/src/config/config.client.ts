import { provideClientGlobalConfig, provideClientModules, Presets, withMobile } from "@rpgjs/client";
import { provideTiledMap } from "@rpgjs/tiledmap/client";
import { provideActionBattle } from "@rpgjs/action-battle/client";
import { provideMain } from "../modules/main";
import { resolveAppearance } from "../modules/appearance/compositor";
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
      const identity=document.createElement("span");identity.textContent="0a-Rpg";identity.style.cssText="align-self:center;font:12px system-ui;color:#eee;background:#202020;padding:8px";panel.append(identity);
      add("foundation-menu","Menu","escape");
      add("foundation-interact","Interact","action");
      document.getElementById(panel.id)?.remove();document.body.append(panel);
      installCreator(engine,panel);
      document.addEventListener("keydown",e=>{if(e.code==="KeyM"&&!e.repeat&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!document.querySelector(".rpg-ui-main-menu")){e.preventDefault();engine.processAction({action:"escape"});}});
    } },
    spritesheetResolver: resolveAppearance,
    spritesheets: [
      {id:"hero",image:"spritesheets/hero.png",...Presets.RMSpritesheet(3,4)},
      {id:"female",image:"spritesheets/female.png",...Presets.RMSpritesheet(3,4)}
    ]
  }]), provideActionBattle()
] };