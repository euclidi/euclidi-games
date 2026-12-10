import type {RpgPlayer,RpgPlayerHooks} from "@rpgjs/server";
import {readRecipe} from "../appearance/recipe.mjs";
import {restoreAppearance,applyAppearance} from "../appearance/server";
import {load,persist,newState,sentences,phase} from "./simulation.mjs";
const K="prison.state", PENDING="prison.pending";
let pending:any=null;let finishCourt:((responsibility:boolean)=>Promise<void>)|null=null;
let localListener:((e:Event)=>void)|null=null;
export function state(p:RpgPlayer):any{const raw=p.getVariable(K);if(typeof raw==="string"){try{return JSON.parse(raw)}catch{return null}}return raw||null}
export function update(p:RpgPlayer,s:any){p.setVariable(K,JSON.stringify(s));if(typeof localStorage!=="undefined")persist(localStorage,s);readout(p)}
export function readout(p:RpgPlayer,map?:string){if(typeof document==="undefined")return;const d=document.documentElement.dataset;d.prisonX=String(p.x());d.prisonY=String(p.y());if(map)d.prisonMap=map;const s=state(p);if(s){d.prisonState=JSON.stringify(s);d.prisonPhase=phase(s)}}
const spawn={x:384,y:352};
export const player:RpgPlayerHooks={
async onConnected(p){pending=null;finishCourt=async responsibility=>{if(!pending||state(p))return;const s={...pending,officer:pending.officer+(responsibility?1:0)};pending=null;p.setVariable(PENDING,null);const recipe=typeof localStorage!=="undefined"?readRecipe(localStorage):null;if(recipe)applyAppearance(p,{...recipe,top:"tee",topColor:"tan",bottom:"pants",bottomColor:"gray",hat:"none"});update(p,s);await p.changeMap("cell",spawn);if(typeof document!=="undefined")delete document.documentElement.dataset.prisonCourt;};if(typeof document!=="undefined"){if(localListener)document.removeEventListener("time-served:sentence",localListener);localListener=e=>{const detail=(e as CustomEvent).detail;void finishCourt?.(detail?.responsibility===true).catch(err=>{console.error("Prison transfer failed",err);document.documentElement.dataset.prisonTransferError=String(err)});};document.addEventListener("time-served:sentence",localListener);}p.initializeDefaultStats();p.name="New inmate";p.setGraphic("hero");restoreAppearance(p);const s=typeof localStorage!=="undefined"?load(localStorage):null;if(s){p.setVariable(K,JSON.stringify(s));await p.changeMap(s.room,spawn)}else await p.changeMap("intake",spawn)},
onJoinMap(p,map){readout(p,map.id);if(typeof document!=="undefined")document.documentElement.dataset.prisonReady="true"},
onMove(p){readout(p)},
onLoad(p){restoreAppearance(p,true);readout(p)},
async onInput(p,{action,data}){if(action==="appearance:apply"){if(state(p)||pending)return;if(!applyAppearance(p,data))return;const d:any=data;const crime=Object.keys(sentences).includes(d.crime)?d.crime:"Burglary";const bg=["Street hustler","Mechanic","Office worker"].includes(d.background)?d.background:"Street hustler";const s=newState(d.name,crime,bg);pending={...s};p.setVariable(PENDING,JSON.stringify(s));await p.changeMap("court",spawn);if(typeof document!=="undefined")document.documentElement.dataset.prisonCourt=JSON.stringify(s);return}
if(action==="prison:sentence"){await finishCourt?.((data as any)?.responsibility===true);return}
if(action==="escape")p.callMainMenu()},
async onDead(p){p.hp=p.param.maxHp;await p.changeMap("cell",spawn)}
};