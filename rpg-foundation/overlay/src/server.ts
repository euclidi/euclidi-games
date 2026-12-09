import { createServer, provideServerModules, LocalStorageSaveStorageStrategy, provideSaveStorage } from "@rpgjs/server";
import { provideTiledMap } from "@rpgjs/tiledmap/server";
import { provideActionBattle } from "@rpgjs/action-battle/server";
import { provideMain } from "./modules/main";
import { database } from "./modules/main/database";
export default createServer({ providers: [
  provideMain(), provideSaveStorage(new LocalStorageSaveStorageStrategy({ key: "euclidi-rpg-foundation-v1" })),
  provideServerModules([{ database }]), provideTiledMap(), provideActionBattle({ preset: "classic" })
] });