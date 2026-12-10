import { Animation, Direction } from "@rpgjs/common";
import { animations, layers, recipeFromGraphic, graphicId } from "./recipe.mjs";
const root=new URL("spritesheets/appearance/",document.baseURI);
let manifestPromise:Promise<any>|undefined;
const getManifest=()=>manifestPromise??=fetch(new URL("manifest.json",root)).then(r=>{if(!r.ok)throw Error("Appearance assets unavailable");return r.json()});
const images=new Map<string,Promise<HTMLImageElement>>();
const cache=new Map<string,HTMLCanvasElement>();
function loadImage(path:string){
  if(!images.has(path))images.set(path,new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error("Missing layer "+path));im.src=new URL(path,root).href;}));
  return images.get(path)!;
}
const canvas=()=>{const c=document.createElement("canvas");c.width=576;c.height=1024;return c;};
const color=(hex:string)=>parseInt(hex.replace("#",""),16);
async function layer(id:string,variant:string|null,manifest:any){
  const record=manifest.parts[id];if(!record)throw Error("Missing layer "+id);
  const im=await loadImage(record.image);
  if(!variant||!record.palette)return im;
  const palette=record.palette, target=palette.targets[variant];
  if(!target)throw Error("Unknown palette "+variant+" on "+id);
  const c=canvas(), ctx=c.getContext("2d",{willReadFrequently:true})!;
  ctx.drawImage(im,0,0);const data=ctx.getImageData(0,0,c.width,c.height);
  const map=new Map<number,number>(palette.source.map((s:string,i:number)=>[color(s),color(target[i])]));
  for(let i=0;i<data.data.length;i+=4){if(!data.data[i+3])continue;const k=(data.data[i]<<16)|(data.data[i+1]<<8)|data.data[i+2];const replacement=map.get(k);if(replacement!==undefined){data.data[i]=replacement>>16;data.data[i+1]=(replacement>>8)&255;data.data[i+2]=replacement&255;}}
  ctx.putImageData(data,0,0);return c;
}
export async function compose(recipe:any):Promise<HTMLCanvasElement>{
  const id=graphicId(recipe), existing=cache.get(id);
  if(existing){cache.delete(id);cache.set(id,existing);return existing;}
  const manifest=await getManifest();
  const parts=await Promise.all(layers(recipe).map(([id,variant])=>layer(id,variant,manifest)));
  const out=canvas(), ctx=out.getContext("2d")!;ctx.imageSmoothingEnabled=false;
  for(const part of parts)ctx.drawImage(part,0,0);
  cache.set(id,out);while(cache.size>12)cache.delete(cache.keys().next().value!);
  return out;
}
const directionRow=(d:number)=>({[Direction.Up]:0,[Direction.Left]:1,[Direction.Down]:2,[Direction.Right]:3}[d]??2);
export async function resolveAppearance(id:string|number){
  const recipe=recipeFromGraphic(id);if(!recipe)return undefined;
  const sheet=await compose(recipe);
  const tex=(anim:keyof typeof animations)=>{
    const a=animations[anim];
    return {offset:{x:0,y:a.row*64},framesWidth:a.frames,framesHeight:4,rectWidth:64,rectHeight:64,
      animations:({direction}:{direction:number})=>[Array.from({length:a.frames},(_,i)=>({time:i*Math.round(60/a.fps),frameX:i,frameY:directionRow(direction)})).concat([{time:a.frames*Math.round(60/a.fps)} as any])]};
  };
  if(new URLSearchParams(location.search).has("qa"))document.documentElement.dataset.appearanceTexture=String(id);
  return {id,image:sheet.toDataURL("image/png"),rectWidth:64,rectHeight:64,framesWidth:9,framesHeight:4,spriteRealSize:{width:40,height:48},textures:{[Animation.Stand]:tex("idle"),[Animation.Walk]:tex("walk"),[Animation.Attack]:tex("slash"),[Animation.Skill]:tex("spellcast")}};
}
