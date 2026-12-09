import type { ItemObject, SkillObject } from "@rpgjs/server";
export const potion: ItemObject = {id:"foundation-potion",name:"Practice potion",price:10,hpValue:30,consumable:true};
export const pulse: SkillObject = {name:"Practice pulse",spCost:4,power:18};
export const database = {"foundation-potion":potion,"foundation-pulse":pulse};