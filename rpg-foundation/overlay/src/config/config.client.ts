import { provideClientGlobalConfig, provideClientModules, Presets, withMobile } from "@rpgjs/client";
import { provideTiledMap } from "@rpgjs/tiledmap/client";
import { provideActionBattle } from "@rpgjs/action-battle/client";
import { provideMain } from "../modules/main";
export default { providers: [
  provideTiledMap({basePath: "map"}), provideClientGlobalConfig(), provideMain(),
  provideClientModules([withMobile({buttons:{action:true,back:true,dash:true}}), {
    spritesheets: [
      {id:"hero",image:"spritesheets/hero.png",...Presets.RMSpritesheet(3,4)},
      {id:"female",image:"spritesheets/female.png",...Presets.RMSpritesheet(3,4)}
    ]
  }]), provideActionBattle()
] };