import { defineModule } from "@rpgjs/common";
import type { RpgServer } from "@rpgjs/server";
import { player } from "./player";
import { Guide, Supplies, Travel, Checkpoint, Opponent } from "./event";
export default defineModule<RpgServer>({player,maps:[
 {id:"simplemap",events:[
   {id:"guide",x:300,y:400,event:Guide()},
   {id:"supply",x:428,y:400,event:Supplies()},
   {id:"checkpoint",x:172,y:400,event:Checkpoint()},
   {id:"travel",x:428,y:300,event:Travel("map",300,300)}
 ]},
 {id:"map",events:[
   {id:"return",x:300,y:400,event:Travel("simplemap",300,300)},
   {id:"practice-opponent",x:500,y:300,event:Opponent()}
 ]}
]});