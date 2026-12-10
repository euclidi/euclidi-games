import type { RpgPlayer } from "@rpgjs/server";
import { graphicId, validateRecipe, variableKey, readRecipe, writeRecipe } from "./recipe.mjs";
export function restoreAppearance(p:RpgPlayer,fromSave=false){
  const saved=fromSave?validateRecipe(p.getVariable(variableKey)):null;
  const r=saved||(typeof localStorage!=="undefined"?readRecipe(localStorage):null);
  if(r)applyAppearance(p,r);
}
export function applyAppearance(p:RpgPlayer,value:unknown){
  const recipe=validateRecipe(value);if(!recipe)return false;
  p.setVariable(variableKey,recipe);
  p.name=recipe.name;
  const id=graphicId(recipe);p.setGraphic(id);
  if(typeof localStorage!=="undefined")writeRecipe(localStorage,recipe);
  if(typeof document!=="undefined"&&new URLSearchParams(location.search).has("qa")){
    document.documentElement.dataset.appearanceGraphic=id;
    document.documentElement.dataset.appearanceName=recipe.name;
  }
  return true;
}
