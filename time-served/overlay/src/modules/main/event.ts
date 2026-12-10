import type {EventDefinition,RpgPlayer} from "@rpgjs/server";
import {state,update,transfer} from "./player";
import {act,advance,phase} from "./simulation.mjs";
import {defaults,graphicId} from "../appearance/recipe.mjs";
const npc=(name:string,color:string,skin:string)=>graphicId({...defaults,name,topColor:color,skin,bottomColor:"gray"});
export function Person(name:string,color:string,skin:string,question:string,options:[string,string][]):EventDefinition{return {name,onInit(){this.setGraphic(npc(name,color,skin))},async onAction(p){const s=state(p);if(!s)return;const choice=await p.showChoices(name+": "+question,options.map(([text,value])=>({text,value})).concat([{text:"Leave",value:"leave"}]),{typewriterEffect:false});if(!choice||choice.value==="leave")return;const result=act(s,choice.value);update(p,result.state);await p.showText(result.message,{typewriterEffect:false})}}}
export function Door(name:string,room:string):EventDefinition{return {name,async onAction(p){const s=state(p);if(!s)return;const c=await p.showChoices("Go to "+name+"?",[{text:"Enter",value:"go"},{text:"Stay",value:"stay"}],{typewriterEffect:false});if(c?.value==="go"){await transfer(p,advance(s,5),room)}}}}
export function Fixture(name:string,question:string,options:[string,string][]):EventDefinition{return {name,async onAction(p){const s=state(p);if(!s)return;const c=await p.showChoices(question,options.map(([text,value])=>({text,value})).concat([{text:"Cancel",value:"leave"}]),{typewriterEffect:false});if(c&&c.value!=="leave"){const result=act(s,c.value);update(p,result.state);await p.showText(result.message,{typewriterEffect:false})}}}}
export function CourtActor(name:string,color:string):EventDefinition{return {name,onInit(){this.setGraphic(npc(name,color,"light"))}}}
