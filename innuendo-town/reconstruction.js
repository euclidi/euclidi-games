// v0.9: offline-rendered source bitmap library, no runtime Three.js.
import {characterFrame} from './sprite-art.js?v=051';
import {installEffects as legacyEffects} from './presentation.js?v=080';
import {streetPlan,shopSign,roomPlan} from './layout.js?v=0100';
export const ART_VERSION='0100',VEHICLES=['sedan','taxi','hatch','wagon','coupe','van'];
export const ACTOR_W=32,ACTOR_H=40,ACTOR_ROWS=9;
const COL={left:23,down:24,up:25,right:26};
export function actorFrame(look,dir,phase=0){return phase===0?characterFrame(look,dir,0):2700+look*270+Math.min(8,Math.floor(phase))*27+COL[dir]}
const prefix='./assets/reconstruction/';
export function preloadArt(scene){
 const files=['town','traffic','crate',...Array.from({length:9},(_,i)=>'room-'+i),...Array.from({length:16},(_,i)=>'npc-'+i),...Array.from({length:6},(_,i)=>'player-'+i)];
 for(const n of files)if(!scene.textures.exists('baked-'+n))scene.load.image('baked-'+n,prefix+n+'.png?v=0100');
}
function copy(scene,key,source,w,h){
 if(scene.textures.exists(key))return scene.textures.get(key);
 if(!scene.textures.exists(source))throw Error('Missing baked asset '+source);
 const tex=scene.textures.createCanvas(key,w,h),c=tex.getContext();c.imageSmoothingEnabled=false;c.drawImage(scene.textures.get(source).getSourceImage(),0,0);tex.refresh();tex.setFilter(Phaser.Textures.FilterMode.NEAREST);return tex;
}
export function installWorldBackdrop(scene,shops){
 scene.add.image(0,0,'baked-town').setOrigin(0).setDepth(0);
 for(const b of shops){scene.solid(b.x,b.y,b.w,b.h);const s=shopSign(b);scene.labels.add(s.x,s.y,s.text,{sign:true,w:s.w,color:['#813b32','#2b5364','#705137','#28645d','#76522e','#315c75','#674657','#713d50'][b.id]})}
 for(const p of streetPlan(shops).props)if(p.solid)scene.solid(p.x,p.y,p.w,p.h)
}
export function installRoomBackdrop(scene,room,shops,layouts){
 scene.add.image(0,0,'baked-room-'+room).setOrigin(0).setDepth(0);
 scene.solid(0,0,26,2);scene.solid(0,2,1,16);scene.solid(25,2,1,16);scene.solid(0,18,12,1);scene.solid(15,18,11,1);
 for(const p of roomPlan(room))scene.solid(p.x,p.y,p.w,p.h);
 if(shops[room])scene.labels.add(208,23,shops[room].sign,{sign:true,w:150,color:'#514537'})
}
export function installActor(scene,look,id=null){
 const src=id===null?'player-'+look:'npc-'+id,key='baked-actor-'+src+'-'+look;
 const tex=copy(scene,key,'baked-'+src,ACTOR_W*4,ACTOR_H*ACTOR_ROWS);
 ['left','down','up','right'].forEach((dir,i)=>{for(let row=0;row<ACTOR_ROWS;row++){let frame=actorFrame(look,dir,row);if(!tex.has(frame))tex.add(frame,0,i*ACTOR_W,row*ACTOR_H,ACTOR_W,ACTOR_H)}});
 return key
}
export function actorPortrait(scene,look,id){
 if(!scene.textures.exists('baked-npc-'+id))return '';
 const key=installActor(scene,look,id),c=document.createElement('canvas');c.width=32;c.height=40;c.getContext('2d').drawImage(scene.textures.get(key).getSourceImage(),32,0,32,40,0,0,32,40);return c.toDataURL('image/png')
}
export function installVehicles(scene){
 const key='baked-traffic-atlas',tex=copy(scene,key,'baked-traffic',48*6,28*2);
 VEHICLES.forEach((n,i)=>{for(let j=0;j<2;j++){let frame=n+(j?'-left':'-right');if(!tex.has(frame))tex.add(frame,0,i*48,j*28,48,28)}});return key
}
export function installCrate(scene){return 'baked-crate'}
export function installEffects(scene){return legacyEffects(scene)}
