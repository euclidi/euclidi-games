// Versioned, engine-independent appearance recipe. No URLs or executable data.
export const schemaVersion=1;
export const categories=Object.freeze([
  {group:"Body",key:"body",label:"Build",options:["male","female"]},
  {group:"Body",key:"species",label:"Ancestry",options:["human","elf","goblin"]},
  {group:"Body",key:"skin",label:"Complexion",options:["light","amber","olive","taupe","bronze","brown","black","green","blue","lavender"]},
  {group:"Head",key:"hair",label:"Hair style",options:["none","buzzcut","pixie","bob","long","ponytail","afro"]},
  {group:"Head",key:"hairColor",label:"Hair color",options:["black","dark_brown","chestnut","blonde","platinum","red","gray","blue","pink","green"]},
  {group:"Head",key:"eyes",label:"Eye color",options:["brown","blue","green","gray"]},
  {group:"Head",key:"beard",label:"Facial hair",options:["none","basic"]},
  {group:"Wardrobe",key:"top",label:"Top",options:["tee","longsleeve"]},
  {group:"Wardrobe",key:"topColor",label:"Top color",options:["white","black","gray","red","navy","green","tan","purple","teal"]},
  {group:"Wardrobe",key:"bottom",label:"Bottom",options:["pants","formal"]},
  {group:"Wardrobe",key:"bottomColor",label:"Bottom color",options:["black","brown","navy","gray","tan","green","red"]},
  {group:"Wardrobe",key:"feet",label:"Footwear",options:["shoes","boots","bare"]},
  {group:"Wardrobe",key:"feetColor",label:"Footwear color",options:["brown","black","tan","white"]},
  {group:"Accessories",key:"glasses",label:"Eyewear",options:["none","round"]},
  {group:"Accessories",key:"hat",label:"Headwear",options:["none","bandana"]},
  {group:"Accessories",key:"hatColor",label:"Headwear color",options:["red","navy","black","white","green"]},
  {group:"Equipment",key:"armor",label:"Armor",options:["none","leather"]},
  {group:"Equipment",key:"cape",label:"Cape",options:["none","solid"]},
  {group:"Equipment",key:"capeColor",label:"Cape color",options:["red","navy","black","purple","green","white"]},
  {group:"Equipment",key:"weapon",label:"Held item",options:["none","sword"]},
  {group:"Equipment",key:"shield",label:"Shield",options:["none","round"]}
]);
export const defaults=Object.freeze({version:1,name:"Explorer",body:"male",species:"human",skin:"light",hair:"pixie",hairColor:"chestnut",eyes:"brown",beard:"none",top:"tee",topColor:"navy",bottom:"pants",bottomColor:"brown",feet:"boots",feetColor:"brown",glasses:"none",hat:"none",hatColor:"red",armor:"none",cape:"none",capeColor:"red",weapon:"none",shield:"none"});
export const storageKey="euclidi-0a-rpg-appearance-v1", outfitKey="euclidi-0a-rpg-outfits-v1", variableKey="appearance.recipe.v1";
export function validateRecipe(value){
  if(!value || typeof value!=="object" || value.version!==1) return null;
  if(typeof value.name!=="string" || !value.name.trim() || value.name.trim().length>24 || /[\x00-\x1f\x7f]/.test(value.name)) return null;
  const result={version:1,name:value.name.trim()};
  for(const {key,options} of categories){if(!options.includes(value[key]))return null;result[key]=value[key];}
  return result;
}
export function graphicId(recipe){
  const r=validateRecipe(recipe);if(!r)throw Error("Invalid character recipe");
  // Name is not a visual feature and cannot grow the texture cache.
  return "lpc1:"+categories.map(c=>c.options.indexOf(r[c.key]).toString(36)).join(".");
}
export function recipeFromGraphic(id){
  if(typeof id!=="string"||!id.startsWith("lpc1:"))return null;
  const parts=id.slice(5).split(".");
  if(parts.length!==categories.length||parts.some(x=>! /^[0-9a-z]$/.test(x)))return null;
  const result={version:1,name:"Explorer"};
  for(let i=0;i<categories.length;i++){const {key,options}=categories[i];result[key]=options[parseInt(parts[i],36)];}
  return validateRecipe(result);
}
export function readRecipe(storage){
  try{return validateRecipe(JSON.parse(storage.getItem(storageKey)||"null"))}catch{return null}
}
export function writeRecipe(storage,recipe){
  const r=validateRecipe(recipe);if(!r)return false;
  try{storage.setItem(storageKey,JSON.stringify(r));return true}catch{return false}
}
export function readOutfits(storage){
  try{const raw=JSON.parse(storage.getItem(outfitKey)||"[]");return Array.from({length:4},(_,i)=>validateRecipe(raw?.[i]))}catch{return Array(4).fill(null)}
}
export function saveOutfit(storage,index,recipe){
  if(!Number.isInteger(index)||index<0||index>=4)return false;
  const r=validateRecipe(recipe);if(!r)return false;
  try{const a=readOutfits(storage);a[index]=r;storage.setItem(outfitKey,JSON.stringify(a));return true}catch{return false}
}
export function randomized(recipe=defaults,rng=Math.random){
  const r={...recipe};for(const c of categories)r[c.key]=c.options[Math.min(c.options.length-1,Math.floor(rng()*c.options.length))];
  return validateRecipe(r);
}
// Equipment systems can override only these visible fields, independently of stats.
export function equipmentAppearance(recipe,gear){
  return validateRecipe({...recipe,...Object.fromEntries(["armor","cape","weapon","shield"].filter(k=>gear?.[k]!==undefined).map(k=>[k,gear[k]]))});
}
// Direction rows in generated sheets: LPC Up, Left, Down, Right.
export const animations=Object.freeze({walk:{row:0,frames:9,fps:9},idle:{row:4,frames:2,fps:2},slash:{row:8,frames:6,fps:12},spellcast:{row:12,frames:7,fps:10}});
export function layers(r){
  const b=r.body,thin=b==="female"?"thin":"male", head=r.species==="goblin"?"goblin":b;
  return [
    r.cape!=="none"&&["cape-back",r.capeColor],
    r.weapon!=="none"&&["sword-back",null],
    r.hair==="ponytail"&&["hair-ponytail-back",r.hairColor],
    ["body-"+b,r.skin],["feet-"+r.feet+"-"+thin,r.feetColor],
    ["legs-"+r.bottom+"-"+thin,r.bottomColor],["top-"+r.top+"-"+b,r.topColor],
    r.armor!=="none"&&["armor-"+b,null],["head-"+head,r.skin],
    r.species==="elf"&&["ears",r.skin],["eyes-"+r.eyes,null],
    r.beard!=="none"&&["beard",r.hairColor],r.hair!=="none"&&[r.hair==="ponytail"?"hair-ponytail-front":"hair-"+r.hair,r.hairColor],
    r.glasses!=="none"&&["glasses",null],r.hat!=="none"&&["hat",r.hatColor],
    r.cape!=="none"&&["cape-front",r.capeColor],r.weapon!=="none"&&["sword-front",null],
    r.shield!=="none"&&["shield",null]
  ].filter(x=>x&&x[0]!== "feet-bare-"+thin);
}
