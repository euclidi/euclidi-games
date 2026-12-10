import type {RpgPlayer,RpgPlayerHooks} from "@rpgjs/server";
import {readRecipe} from "../appearance/recipe.mjs";
import {restoreAppearance,applyAppearance} from "../appearance/server";
import {load,persist,newState,sentences,phase} from "./simulation.mjs";
const K="prison.state", PENDING="prison.pending";
// Single-player simulation state belongs to the local session, independent of RPGJS map-variable resets.
let session:any=null;
let pending:any=null;let finishCourt:((responsibility:boolean)=>Promise<void>)|null=null;
let localListener:((e:Event)=>void)|null=null;
export function state(p:RpgPlayer):any{return session??(typeof localStorage!=="undefined"?load(localStorage):null)}
export function update(p:RpgPlayer,s:any){session=s;if(typeof localStorage!=="undefined")persist(localStorage,s);p.setVariable(K,JSON.stringify(s));readout(p)}
export function readout(p:RpgPlayer,map?:string){if(typeof document==="undefined")return;const d=document.documentElement.dataset;d.prisonX=String(p.x());d.prisonY=String(p.y());if(map)d.prisonMap=map;const s=state(p);if(s){d.prisonState=JSON.stringify(s);d.prisonPhase=phase(s)}}
const spawn={x:384,y:352};
// The local RPGJS engine's initial join works, but subsequent joins can resolve
// without changing the rendered scene. Persist the destination and reboot the
// single-player scene instead. Do not report the destination until onJoinMap.
export async function transfer(p:RpgPlayer,s:any,room:string){
 const next={...s,room};update(p,next);
 if(typeof document!=="undefined"&&typeof localStorage!=="undefined"){
  const saved=load(localStorage);if(!saved||saved.room!==room||saved.name!==next.name)throw new Error("Unable to save room transition");
  document.documentElement.dataset.prisonTransfer=room;
  const veil=document.createElement("div");veil.setAttribute("role","status");veil.textContent="TRANSFERRING / "+room.toUpperCase();
  veil.style.cssText="position:fixed;inset:0;display:grid;place-items:center;background:#101416;color:#e5ded0;font:14px monospace;letter-spacing:2px;z-index:30000";
  document.body.append(veil);
  window.location.reload();
  return;
 }
 await p.changeMap(room,spawn)
}
export const player:RpgPlayerHooks={
async onConnected(p){session=typeof localStorage!=="undefined"?load(localStorage):null;pending=null;finishCourt=async responsibility=>{if(!pending||state(p))return;const s={...pending,officer:pending.officer+(responsibility?1:0)};pending=null;p.setVariable(PENDING,null);const recipe=typeof localStorage!=="undefined"?readRecipe(localStorage):null;if(recipe)applyAppearance(p,{...recipe,top:"tee",topColor:"tan",bottom:"pants",bottomColor:"gray",hat:"none"});await transfer(p,s,"cell");};if(typeof document!=="undefined"){if(localListener)document.removeEventListener("time-served:sentence",localListener);localListener=e=>{const detail=(e as CustomEvent).detail;void finishCourt?.(detail?.responsibility===true).catch(err=>{console.error("Prison transfer failed",err);document.documentElement.dataset.prisonTransferError=String(err)});};document.addEventListener("time-served:sentence",localListener);}p.initializeDefaultStats();p.name="New inmate";p.setGraphic("hero");restoreAppearance(p);const s=session;if(s){await p.changeMap(s.room,spawn);update(p,s)}else await p.changeMap("intake",spawn)},
onJoinMap(p,map){if(session)p.setVariable(K,JSON.stringify(session));readout(p,map.id);if(typeof document!=="undefined")document.documentElement.dataset.prisonReady="true"},
onMove(p){readout(p)},
onLoad(p){session=typeof localStorage!=="undefined"?load(localStorage):session;restoreAppearance(p,true);readout(p)},
async onInput(p,{action,data}){if(action==="appearance:apply"){if(state(p)||pending)return;if(!applyAppearance(p,data))return;const d:any=data;const crime=Object.keys(sentences).includes(d.crime)?d.crime:"Burglary";const bg=["Street hustler","Mechanic","Office worker"].includes(d.background)?d.background:"Street hustler";const s=newState(d.name,crime,bg);pending={...s};p.setVariable(PENDING,JSON.stringify(s));await p.changeMap("court",spawn);if(typeof document!=="undefined")document.documentElement.dataset.prisonCourt=JSON.stringify(s);return}
if(action==="prison:sentence"){await finishCourt?.((data as any)?.responsibility===true);return}
if(action==="escape")p.callMainMenu()},
async onDead(p){p.hp=p.param.maxHp;const s=state(p);if(s)await transfer(p,s,"cell");else await p.changeMap("intake",spawn)}
};