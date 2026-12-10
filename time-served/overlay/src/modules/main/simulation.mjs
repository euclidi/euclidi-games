export const KEY="euclidi-time-served-state-v1";
export const sentences={"Burglary":24,"Fraud":18,"Robbery":48,"Vehicle theft":30};
export const rooms=["intake","court","cell","block","mess","yard","laundry","commissary"];
export const newState=(name,crime,background)=>({version:1,name,crime,background,months:sentences[crime]||24,day:1,minute:420,energy:100,hunger:35,cash:0,inmate:0,officer:0,strength:background==="Mechanic"?3:1,intellect:background==="Office worker"?3:1,charisma:background==="Street hustler"?3:1,met:false,meal:false,shift:false,job:false,room:"cell",snacks:0,served:false,rollDay:0,chatDay:0});
export const phase=s=>s.minute<480?"Roll call":s.minute<600?"Breakfast":s.minute<780?"Work period":s.minute<1020?"Recreation":s.minute<1200?"Evening":"Lights out";
export function advance(s,m){return {...s,minute:Math.min(1439,s.minute+m),hunger:Math.min(100,s.hunger+Math.floor(m/12))}}
export function act(s,a){if(!s||s.served)return {state:s,message:"Sentence complete."};let n={...s},message="";switch(a){
case "introduce":if(!s.met){n.met=true;n.inmate+=2;}message="Milo remembers your introduction.";break;
case "quiet":n.met=true;message="You keep your distance.";break;
case "meal":if(s.meal)return {state:s,message:"Today's meal is already collected."};n=advance(n,20);n.meal=true;n.hunger=Math.max(0,n.hunger-45);n.energy=Math.min(100,n.energy+15);message="Meal collected.";break;
case "job":n.job=true;message="Laundry assignment accepted.";break;
case "work":if(!s.job||s.shift||s.energy<25)return {state:s,message:"Assignment, energy and an unused shift are required."};n=advance(n,120);n.shift=true;n.energy-=25;n.cash+=5;n.officer+=2;message="Shift complete. Earned $5.";break;
case "exercise":if(s.energy<15)return {state:s,message:"Too exhausted to train."};n=advance(n,30);n.energy-=15;n.strength++;message="Strength improved.";break;
case "chat":n=advance(n,15);if(s.chatDay!==s.day){n.inmate++;n.charisma++;n.chatDay=s.day;}message="You build a connection.";break;
case "roll":if(s.rollDay===s.day)return {state:s,message:"Roll call already recorded today."};n=advance(n,15);n.rollDay=s.day;n.officer++;message="Roll call recorded.";break;
case "buy":if(s.cash<2)return {state:s,message:"You need $2."};n.cash-=2;n.snacks++;message="Snack purchased.";break;
case "eat":if(!s.snacks)return {state:s,message:"No snacks in your inventory."};n.snacks--;n.hunger=Math.max(0,n.hunger-25);message="Snack eaten.";break;
case "sleep":n.day++;n.minute=420;n.energy=100;n.hunger=35;n.meal=false;n.shift=false;if(n.day>n.months*30)n.served=true;message=n.served?"Sentence served.":"A new day begins.";break;
case "parole":if(s.day>=Math.ceil(s.months*15)&&s.officer>=20){n.served=true;message="Parole granted."}else message="Parole not yet available.";break;
default:message="Nothing happens."}return {state:n,message}}
export function load(storage){try{const s=JSON.parse(storage.getItem(KEY)||"null");return s&&s.version===1&&rooms.includes(s.room)&&Number.isInteger(s.day)&&s.day>0?s:null}catch{return null}}
export function persist(storage,s){try{storage.setItem(KEY,JSON.stringify(s))}catch{}}
