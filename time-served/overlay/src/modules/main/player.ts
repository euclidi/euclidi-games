import type {RpgPlayer,RpgPlayerHooks} from "@rpgjs/server";
import {readRecipe} from "../appearance/recipe.mjs";
import {restoreAppearance,applyAppearance} from "../appearance/server";
import {load,persist,newState,sentences,phase} from "./simulation.mjs";
const K="prison.state";
export function state(p:RpgPlayer):any{return p.getVariable(K)||null}
export function update(p:RpgPlayer,s:any){p.setVariable(K,s);if(typeof localStorage!=="undefined")persist(localStorage,s);readout(p)}
export function readout(p:RpgPlayer,map?:string){if(typeof document==="undefined")return;const d=document.documentElement.dataset;d.prisonX=String(p.x());d.prisonY=String(p.y());if(map)d.prisonMap=map;const s=state(p);if(s){d.prisonState=JSON.stringify(s);d.prisonPhase=phase(s)}}
const spawn={x:384,y:352};
export const player:RpgPlayerHooks={
async onConnected(p){p.initializeDefaultStats();p.name="New inmate";p.setGraphic("hero");restoreAppearance(p);const s=typeof localStorage!=="undefined"?load(localStorage):null;if(s){p.setVariable(K,s);await p.changeMap(s.room,spawn)}else await p.changeMap("intake",spawn)},
onJoinMap(p,map){readout(p,map.id);if(typeof document!=="undefined")document.documentElement.dataset.prisonReady="true"},
onMove(p){readout(p)},
onLoad(p){restoreAppearance(p,true);readout(p)},
async onInput(p,{action,data}){if(action==="appearance:apply"){if(!applyAppearance(p,data))return;if(state(p))return;const d:any=data;const crime=Object.keys(sentences).includes(d.crime)?d.crime:"Burglary";const bg=["Street hustler","Mechanic","Office worker"].includes(d.background)?d.background:"Street hustler";const s=newState(d.name,crime,bg);await p.changeMap("court",spawn);await p.showText("CLERK: All rise. The State versus "+s.name+".",{typewriterEffect:false});const choice=await p.showChoices("JUDGE: Found guilty of "+crime+". Do you wish to address the court?",[{text:"Accept responsibility",value:"accept"},{text:"Remain silent",value:"silent"}],{typewriterEffect:false});if(choice?.value==="accept")s.officer++;await p.showText("JUDGE: You are sentenced to "+s.months+" months in custody.",{typewriterEffect:false});await p.showText("OFFICER: You're coming with me. Welcome to the facility.",{typewriterEffect:false});const recipe=readRecipe(localStorage);if(recipe)applyAppearance(p,{...recipe,top:"tee",topColor:"tan",bottom:"pants",bottomColor:"gray",hat:"none"});update(p,s);await p.changeMap("cell",spawn);return}if(action==="escape")p.callMainMenu()},
async onDead(p){p.hp=p.param.maxHp;await p.changeMap("cell",spawn)}
};