import {defineModule} from "@rpgjs/common";
import type {RpgServer} from "@rpgjs/server";
import {player} from "./player";
import {Person,Door,Fixture,CourtActor} from "./event";
const e=(id:string,x:number,y:number,event:any)=>({id,x,y,event});
const back=()=>e("return",384,480,Door("A Block","block"));
export default defineModule<RpgServer>({player,maps:[
{id:"intake",events:[]},
{id:"court",events:[e("judge",384,160,CourtActor("Judge","black")),e("clerk",256,224,CourtActor("Clerk","navy")),e("officer",448,352,CourtActor("Officer","navy"))]},
{id:"cell",events:[e("milo",256,352,Person("Milo","tan","brown","First day? Food is down the hall.",[["Introduce yourself","introduce"],["Keep quiet","quiet"]])),e("bunk",160,256,Fixture("Bunk","End the day?",[["Sleep","sleep"]])),back()]},
{id:"block",events:[e("reed",384,224,Person("Officer Reed","navy","light","Follow the facility schedule.",[["Report for roll call","roll"],["Request parole review","parole"]])),e("cell-door",160,352,Door("Cell A-14","cell")),e("mess-door",256,480,Door("Mess hall","mess")),e("yard-door",512,480,Door("Yard","yard")),e("work-door",608,352,Door("Laundry","laundry")),e("shop-door",384,128,Door("Commissary","commissary"))]},
{id:"mess",events:[e("cook",384,224,Person("Cook","white","olive","Take a tray.",[["Collect meal","meal"]])),back()]},
{id:"yard",events:[e("dante",256,224,Person("Dante","tan","bronze","Make the best of your time.",[["Talk","chat"]])),e("exercise",576,352,Fixture("Weights","Train for thirty minutes?",[["Exercise","exercise"]])),back()]},
{id:"laundry",events:[e("supervisor",384,224,Person("Supervisor","gray","amber","Five dollars per shift.",[["Accept assignment","job"],["Work shift","work"]])),back()]},
{id:"commissary",events:[e("vendor",384,224,Person("Storekeeper","navy","taupe","Snacks cost two dollars.",[["Buy snack","buy"],["Eat snack","eat"]])),back()]}
]});