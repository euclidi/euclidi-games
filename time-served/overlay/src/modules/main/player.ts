import type {RpgPlayer,RpgPlayerHooks} from "@rpgjs/server";
import {readRecipe} from "../appearance/recipe.mjs";
import {restoreAppearance,applyAppearance} from "../appearance/server";
import {load,persist,newState,sentences,phase} from "./simulation.mjs";
const K="prison.state", PENDING="prison.pending";
export function state(p:RpgPlayer):any{return p.getVariable(K)||null}
export function update(p:RpgPlayer,s:any){p.setVariable(K,s);if(typeof localStorage!=="undefined")persist(localStorage,s);readout(p)}
export function readout(p:RpgPlayer,map?:string){if(typeof document==="undefined")return;const d=document.documentElement.dataset;d.prisonX=String(p.x());d.prisonY=String(p.y());if(map)d.prisonMap=map;const s=state(p);if(s){d.prisonState=JSON.stringify(s);d.prisonPhase=phase(s)}}
const spawn={x:384,y:352};
export const player:RpgPlayerHooks={
async onConnected(p){p.initializeDefaultStats();p.name="New inmate";p.setGraphic("hero");restoreAppearance(p);const s=typeof localStorage!=="undefined"?load(localStorage):null;if(s){p.setVariable(K,s);await p.changeMap(s.room,spawn)}else await p.changeMap("intake",spawn)},
onJoinMap(p,map){readout(p,map.id);if(typeof document!=="undefined")document.documentElement.dataset.prisonReady="true"},
onMove(p){readout(p)},
onLoad(p){restoreAppearance(p,true);readout(p)},
async onInput(p,{action,data}){if(action==="appearance:apply"){if(state(p)||p.getVariable(PENDING))return;if(!applyAppearance(p,data))return;const d:any=data;const crime=Object.keys(sentences).includes(d.crime)?d.crime:"Burglary";const bg=["Street hustler","Mechanic","Office worker"].includes(d.background)?d.background:"Street hustler";const s=newState(d.name,crime,bg);p.setVariable(PENDING,s);await p.changeMap("court",spawn);if(typeof document!=="undefined")document.documentElement.dataset.prisonCourt=JSON.stringify(s);return}
if(action==="prison:sentence"){const s=p.getVariable(PENDING) as any;if(!s||state(p))return;const d:any=data;if(d?.responsibility===true)s.officer++;const recipe=readRecipe(localStorage);if(recipe)applyAppearance(p,{...recipe,top:"tee",topColor:"tan",bottom:"pants",bottomColor:"gray",hat:"none"});update(p,s);p.setVariable(PENDING,null);await p.changeMap("cell",spawn);if(typeof document!=="undefined")delete document.documentElement.dataset.prisonCourt;return}
if(action==="escape")p.callMainMenu()},
async onDead(p){p.hp=p.param.maxHp;await p.changeMap("cell",spawn)}
};