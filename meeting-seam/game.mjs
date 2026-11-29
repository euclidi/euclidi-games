import {createMine} from './core.mjs';
import {createArt} from './art.mjs';
import {MineAudio} from './audio.mjs';
const $=s=>document.querySelector(s),cv=$('#cave'),c=cv.getContext('2d');
let m=createMine(),rate=1,view=innerWidth<700?'west':'both',tool='inspect',paused=false,stress=false,sound=false,ac,views=[],lastRev=-1;
const audio=new MineAudio();
const S=2,layer=(scale=1)=>Object.assign(document.createElement('canvas'),{width:m.W*scale,height:m.H*scale}),terrain=layer(),world=layer(S),shade=layer(),actors=layer(S),actorShade=layer(S),mask=layer(),r=terrain.getContext('2d'),wg=world.getContext('2d'),ag=actors.getContext('2d'),as=actorShade.getContext('2d'),mg=mask.getContext('2d',{willReadFrequently:true}),l=shade.getContext('2d');
cv.width=800*S;cv.height=340*S;for(const ctx of [wg,ag,as,c]){ctx.scale(S,S);ctx.imageSmoothingEnabled=false}
let g=wg, silhouette=null;
const art=createArt();
const baked={miners:[null,null],props:{},status:'loading'};
const ASSET_REV='0.8';
const renderAudit={validFrames:0,invalidFrames:0,substitutions:0,actorDraws:0};
async function loadAtlas(name){let [meta,img]=await Promise.all([fetch('./assets/'+name+'.json?v='+ASSET_REV,{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error(name+' metadata unavailable');return r.json()}),new Promise((resolve,reject)=>{let img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src='./assets/'+name+'.png?v='+ASSET_REV})]);if(!meta.spritekiln||!meta.frames)throw Error(name+' invalid atlas');return {meta,img,frames:prepareFrames(meta,img)}}
function prepareFrames(meta,img){let result=new Map();for(let [id,e] of Object.entries(meta.frames)){let r=e.frame;if(!r||r.x<0||r.y<0||r.x+r.w>img.width||r.y+r.h>img.height){renderAudit.invalidFrames++;continue}let cv=document.createElement('canvas');cv.width=r.w;cv.height=r.h;let c=cv.getContext('2d',{willReadFrequently:true});c.drawImage(img,r.x,r.y,r.w,r.h,0,0,r.w,r.h);let d=c.getImageData(0,0,r.w,r.h).data,n=0;for(let i=3;i<d.length;i+=4)if(d[i]>64)n++;if(n<12){renderAudit.invalidFrames++;continue}result.set(id,cv);renderAudit.validFrames++}return result}
function frameOf(atlas,clip,dir,time,ratio){let k=atlas.meta.spritekiln,anim=k.animations[clip]||k.animations.idle,mirrored=!anim.directions[dir]&&!!k.mirrors?.[dir],v=anim.directions[dir]||anim.directions[k.mirrors?.[dir]]||Object.values(anim.directions)[0];if(!v?.frames?.length)return null;let n=v.frames.length,total=v.durations.reduce((a,b)=>a+b,0),t=((time%total)+total)%total,index=0;if(ratio!==undefined)index=Math.min(n-1,Math.floor(Math.max(0,ratio)*n));else while(index<n-1&&t>=v.durations[index])t-=v.durations[index++];let image=atlas.frames.get(v.frames[index]);if(!image){for(let j=1;j<n;j++){let z=(index+n-j)%n;image=atlas.frames.get(v.frames[z]);if(image){index=z;renderAudit.substitutions++;break}}}if(!image)return null;return {r:atlas.meta.frames[v.frames[index]].frame,image,p:k.pivot,mirror:mirrored,lamp:v.sockets?.lamp?.[index]}}
function swingRatio(a,duration){let phase=a.phase/duration;if(a.impactAt!=null&&a.data?.contact){let age=m.time-a.impactAt,hold=.064,blend=.14,anchor=a.data.contact;if(age<=hold)return anchor;if(age<hold+blend){let k=(age-hold)/blend;k=k*k*(3-2*k);return anchor+(phase-anchor)*k}}return Math.min(.999,phase)}
function bakedPerson(a,i){const atlas=baked.miners[i];if(!atlas)return null;let d=a.moving?(a.dir||a.d):['mine','clearance','support','rail','lamp'].includes(a.job)?a.d:(a.dir||a.d),clip=a.moving?'walk':a.job==='mine'?(a.data?.clip||'mine'):['support','rail','lamp','push','clearance'].includes(a.job)?'work':'idle',duration=i===0?1.44:.84,v=frameOf(atlas,clip,d>0?'e':'w',clip==='walk'?a.travel*1080/(i===0?32:37):m.time*1000,clip.startsWith('mine')?swingRatio(a,duration):undefined);if(!v)return null;let scale=i===0?.825:.73,x=a.x,y=m.F,sign=v.mirror?-1:1;g.save();g.translate(Math.round(x*2)/2,y);g.scale(sign,1);g.drawImage(v.image,-v.p.x*scale,-v.p.y*scale,v.r.w*scale,v.r.h*scale);renderAudit.actorDraws++;g.restore();let aim=clip.startsWith('mine')&&a.data?Math.atan2(a.data.y-(y-54),Math.max(12,Math.abs(a.data.x-x))):clip==='work'?.24:0;return v.lamp?[x+v.lamp[0]*scale*sign,y+v.lamp[1]*scale,d,aim]:[x+d*10,y-54,d,aim]}
function configureMotion(){let atlas=baked.miners[0];if(!atlas)return;let profile={};for(let k of ['mine','mine_high','mine_low']){let frames=atlas.meta.spritekiln.animations[k]?.directions.e?.sockets?.pick_tip;if(!frames?.length)continue;profile[k]=frames.map(v=>({x:v[0]*.825,y:v[1]*.825}))}m.configureMotion(profile);let east=baked.miners[1],drill={};if(east){for(let k of ['mine','mine_high','mine_low']){let q=east.meta.spritekiln.animations[k]?.directions.w?.sockets?.drill_tip;if(q?.length)drill[k]=q.map(v=>({x:-v[0]*.73,y:v[1]*.73}))}m.configureDrill(drill)}}
function cropProp(atlas){let v=frameOf(atlas,'idle','e',0);let out=document.createElement('canvas');out.width=v.r.w;out.height=v.r.h;let t=out.getContext('2d',{willReadFrequently:true});t.drawImage(v.image,0,0);let p=t.getImageData(0,0,out.width,out.height).data,L=out.width,R=-1,T=out.height,B=-1;for(let y=0;y<out.height;y++)for(let x=0;x<out.width;x++)if(p[(y*out.width+x)*4+3]>60){L=Math.min(L,x);R=Math.max(R,x);T=Math.min(T,y);B=Math.max(B,y)}if(R<L)throw Error('empty sprite');let c=document.createElement('canvas');c.width=R-L+1;c.height=B-T+1;c.getContext('2d').drawImage(out,L,T,c.width,c.height,0,0,c.width,c.height);return c}
Promise.allSettled(['arthur','elias','cart','barrow','fixture','rock','timber','steelpost','rail'].map(async(name,i)=>{let a=await loadAtlas(name);if(i<2)baked.miners[i]=a;else baked.props[name]=cropProp(a)})).then(results=>{let n=results.filter(r=>r.status==='fulfilled').length;baked.status=n===results.length?'baked':n?'partial':'legacy';configureMotion();document.documentElement.dataset.assetMode=baked.status;const tag=document.querySelector('#asset-status');if(tag)tag.textContent=n===results.length?'3D-BAKED BITMAP ATLAS · 9/9':n?'BAKED ATLAS '+n+'/9 · LEGACY FALLBACK':'LEGACY ART · BAKED ATLASES NOT AVAILABLE';draw()});
function propArt(name,legacy){return baked.props[name]||legacy}
function box(ctx,x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))}
function hash(x,y){let h=Math.imul(x+123,374761393)^Math.imul(y+17,668265263);return ((h^(h>>>13))>>>0)%1000/1000}
const colors=[[89,87,81],[112,108,100],[53,61,62]];
function noise(x,y,scale){let X=x/scale,Y=y/scale,i=Math.floor(X),j=Math.floor(Y),u=X-i,v=Y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return (hash(i,j)*(1-u)+hash(i+1,j)*u)*(1-v)+(hash(i,j+1)*(1-u)+hash(i+1,j+1)*u)*v}
function redraw(){const im=r.createImageData(m.W,m.H);for(let y=0;y<m.H;y++)for(let x=0;x<m.W;x++){const i=(y*m.W+x)*4,k=m.idx(x,y),p=colors[m.material[k]],solid=m.density[k]>0;let warp=noise(x,y,31)*16+noise(x,y,9)*4,fold=y+warp+Math.sin(x*.024)*6,bed=Math.sin(fold*.29),grain=(noise(x,y,3)-.5)*17,facet=(noise(x,y,13)-.5)*30,vein=bed>.91?10:bed<-.92?-13:0,fracture=Math.abs(noise(x+noise(x,y,20)*14,y,11)-.51)<.025?-19:0;
let light=grain+facet+vein+fracture+(hash(x,y)-.5)*6;if(solid){if(!m.solid(x,y-2))light+=25;else if(!m.solid(x,y+2))light-=24;if(!m.solid(x-2,y))light+=13;if(!m.solid(x+2,y))light-=17;}else{light=light*.65-7;if(m.solid(x,y-3)||m.solid(x-3,y)||m.solid(x+3,y))light-=9}
for(let j=0;j<3;j++)im.data[i+j]=solid?p[j]+light:Math.max(0,p[j]*.35+light);im.data[i+3]=255}r.putImageData(im,0,0);lastRev=m.revision}
function blockedActor(x,y){let X=Math.round(x),Y=Math.round(y);return silhouette&&X>=0&&X<m.W&&Y>=0&&Y<m.H&&silhouette[(Y*m.W+X)*4+3]>100}
function lamp(x,y,rad,d=0,own=false,aim=0){l.save();l.beginPath();let a=d<0?Math.PI-aim:aim,span=d?.43:Math.PI;if(d)l.moveTo(x,y);for(let i=0;i<=96;i++){let ang=a-span+2*span*i/96,X=x,Y=y,dx=Math.cos(ang),dy=Math.sin(ang),inside=own&&blockedActor(x,y);for(let t=1;t<=rad;t+=1.5){let nx=x+dx*t,ny=y+dy*t;if(m.solid(nx,ny)){X=nx+dx*3;Y=ny+dy*3;break}let hit=blockedActor(nx,ny);if(own&&t<25)hit=false;if(!hit)inside=false;else if(!inside){X=nx;Y=ny;break}X=nx;Y=ny}if(!d&&i===0)l.moveTo(X,Y);else l.lineTo(X,Y)}l.closePath();l.clip();l.globalCompositeOperation='destination-out';let gr=l.createRadialGradient(x,y,0,x,y,rad);gr.addColorStop(0,'#000');gr.addColorStop(.16,'rgba(0,0,0,.98)');gr.addColorStop(.55,'rgba(0,0,0,.64)');gr.addColorStop(.82,'rgba(0,0,0,.18)');gr.addColorStop(1,'rgba(0,0,0,0)');l.fillStyle=gr;l.fillRect(x-rad,y-rad,rad*2,rad*2);l.restore()}
function sprite(img,x,y,w=img.width,h=img.height){g.drawImage(img,Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function part(img,x,y,angle,ax,ay,w,h){g.save();g.translate(Math.round(x),Math.round(y));g.rotate(angle);sprite(img,-ax,-ay,w,h);g.restore()}
function person(a,i){
 const frame=bakedPerson(a,i);if(frame)return frame;
 let d=a.moving?a.dir:a.d,x=Math.round(a.x),F=m.F,phase=a.travel/31,work=a.job==='mine'&&!a.moving,working=!a.moving&&['support','rail','lamp','push'].includes(a.job);
 let bob=a.moving?Math.round(Math.abs(Math.sin(phase*Math.PI*2))*1.6):0, crouch=working?5:work?Math.round(Math.max(0,(a.data?.y-(F-30))*.12)):0;
 g.save();g.translate(x,F);g.scale(d,1);g.imageSmoothingEnabled=false;
 function leg(j){let p=(phase+j*.5)%1,st=.62,off=a.moving?(p<st?31*(st/2-p):31*(-st/2+st*(p-st)/(1-st))):j?4:-4;
 let lift=a.moving&&p>st?Math.sin((p-st)/(1-st)*Math.PI)*6:0,angle=Math.atan2(-off,19);
 part(art.legs[i],j?2:-2,-21+crouch-bob,angle,5,1,10,21-lift*.4)}
 leg(1);
 let sway=a.moving?Math.sin(phase*Math.PI*2)*.35:0;
 part(art.arms[i],-5,-38+crouch-bob,-sway,4,2,10,15);
 sprite(art.bodies[i],-13,-43+crouch-bob,26,23);
 leg(0);
 sprite(art.heads[i],-13,-62+crouch-bob,26,22);
 let shoulderX=6,shoulderY=-39+crouch-bob;
 if(work&&i===0){let p=Math.min(1,a.phase/1.05),theta=p<.55?-.5-p*2.1:-1.655+(p-.55)*5.8;
 part(art.arms[i],shoulderX,shoulderY,theta,4,2,10,15);
 let hx=shoulderX-Math.sin(theta)*11,hy=shoulderY+Math.cos(theta)*11;
 part(art.pick,hx,hy,theta+.6,6,29,36,34);
 }else if(work){part(art.arms[i],shoulderX,shoulderY,-1.03,4,2,10,15);sprite(art.drill,5,-36+crouch,39,14)}
 else if(a.moving&&['push','haul'].includes(a.job)){part(art.arms[i],shoulderX,shoulderY,.85,4,2,10,15)}
 else if(working){part(art.arms[i],shoulderX,shoulderY,-.8+Math.sin(a.phase*12)*.4,4,2,10,15)}
 else part(art.arms[i],shoulderX,shoulderY,sway,4,2,10,15);
 g.restore();return [x+d*10,F-54+crouch-bob,d]
}
function wallFixtures(){for(let x of m.lamps){let y=m.roof(x)+16;sprite(propArt('fixture',art.fixture),x-9,y-10,18,22)}}
function rockSprite(mat,x,y,w,h,angle,flip){g.save();g.translate(x,y);g.rotate(angle);g.scale(flip?-1:1,1);let img=mat===0?propArt('rock',art.rocks[0]):art.rocks[mat%3];g.drawImage(img,-w/2,-h/2,w,h);g.restore()}
const fragmentAtlas=Array.from({length:3},(_,mat)=>Array.from({length:12},(_,variant)=>{
 const cv=document.createElement('canvas');cv.width=cv.height=24;let ctx=cv.getContext('2d'),im=ctx.createImageData(24,24);
 const palette=[[112,105,91],[145,139,128],[64,72,73]][mat],verts=Array.from({length:7},(_,i)=>{let a=i*Math.PI*2/7,rad=8+hash(variant*19+i,mat+7)*3.5;return [12+Math.cos(a)*rad,12+Math.sin(a)*rad]});
 function inside(x,y){let hit=false;for(let i=0,j=verts.length-1;i<verts.length;j=i++){let [a,b]=verts[i],[c,d]=verts[j];if((b>y)!=(d>y)&&x<(c-a)*(y-b)/(d-b)+a)hit=!hit}return hit}
 for(let y=0;y<24;y++)for(let x=0;x<24;x++){if(!inside(x+.5,y+.5))continue;let k=(y*24+x)*4,edge=!inside(x-1,y)||!inside(x+1,y)||!inside(x,y-1)||!inside(x,y+1),facet=x+y*.6<13+hash(variant,8)*6?18:-15,grain=(hash(x+variant*31,y+mat*17)-.5)*20;for(let j=0;j<3;j++)im.data[k+j]=palette[j]+facet+grain-(edge?24:0);im.data[k+3]=255}
 ctx.putImageData(im,0,0);return cv
}));
function fragment(p){let size=p.r*2.15;g.save();g.translate(p.x,p.y);g.rotate(p.angle);g.drawImage(fragmentAtlas[p.mat][p.shape],-size/2,-size/2,size,size);g.restore()}
function props(){
 let F=m.F;
 for(let p of m.posts){let y=m.roof(p.x),a=p.d>0?propArt('timber',art.timber):propArt('steelpost',art.steel);if(baked.props[p.d>0?'timber':'steelpost'])sprite(a,p.x-5,y,10,F-y);else for(let j=y;j<F;j+=12){let h=Math.min(12,F-j);g.drawImage(a,0,0,a.width,h,Math.round(p.x-5),Math.round(j),10,h)}g.save();g.translate(p.x,y);g.rotate(Math.PI/2);sprite(a,-3,-15,7,30);g.restore()}
 for(let p of m.rubble)fragment(p);
 for(let a of m.miners){let x=a.cart,img=a.d>0?propArt('cart',art.cart):propArt('barrow',art.barrow);g.save();g.translate(Math.round(x),F-(a.d>0?4:0));g.scale(a.d,1);
   let h=a.d>0?Math.min(30,46*img.height/img.width):22;sprite(img,-23,-h,46,h);
   for(let i=0;i<Math.ceil(a.load*2);i++){let sz=2+Math.pow(hash(i,44),1.5)*6;rockSprite(i%3,-13+hash(i,8)*26,-h+4-Math.floor(i/7)*3-hash(i,6)*3,sz,sz*.7,hash(i,17)*2,!!(i%2))}
   g.restore()}
 for(let p of m.chips)rockSprite(p.mat,p.x,p.y,Math.max(1,p.s*2),Math.max(1,p.s*1.35),p.angle||0,p.vx<0);

}
function impactDust(){let e=m.lastImpact;if(!e)return;let t=m.time-e.time;if(t<0||t>.42)return;let n=Math.round(6+Math.min(12,e.removed*.24)*e.strength),mat=e.mat||0;g.save();for(let i=0;i<n;i++){let key=Math.floor(e.time*30)*53+i*19,v=12+hash(key,17)*34,u=(hash(key,23)-.5)*32,dx=-e.dir*v*t*(1-.7*t),dy=u*t+16*t*t,px=e.x+dx,py=e.y+dy;if(m.solid(px,py))continue;g.globalAlpha=(1-t/.42)*(.23+hash(key,29)*.23)*e.strength;g.fillStyle=['#9e9685','#b2a79b','#6b706e'][mat];let size=1+Math.floor(hash(key,11)*2+t*3);g.fillRect(Math.round(px),Math.round(py),size,size)}g.restore();}
function draw(){if(lastRev!==m.revision)redraw();g=wg;let F=m.F;g.drawImage(terrain,0,0);g.imageSmoothingEnabled=false;
for(let i=0;i<m.rail.length;i++)if(m.rail[i]){sprite(art.sleepers,i*16,F-4,16,8);if(m.rail[i]===2){box(g,i*16,F-7,16,2,'#34383a');box(g,i*16,F-7,16,1,'#85827a');box(g,i*16,F-4,16,2,'#474a49');box(g,i*16,F-4,16,1,'#a09b90')}}
// Depth order: mounted fixtures and structure are behind all foreground actors.
// Illumination is composited separately; it never redraws the fixture geometry.
wallFixtures();props();impactDust();
ag.clearRect(0,0,m.W,m.H);g=ag;let lights=m.miners.map(person);g=wg;mg.clearRect(0,0,m.W,m.H);mg.drawImage(actors,0,0,m.W,m.H);silhouette=mg.getImageData(0,0,m.W,m.H).data;l.clearRect(0,0,m.W,m.H);box(l,0,0,m.W,m.H,'rgba(4,7,10,.88)');for(let x of m.lamps){let y=m.roof(x)+16;lamp(x,y,77)}for(let [x,y,d,aim=0] of lights){lamp(x,y,137,d,true,aim);lamp(x,y,11,0,true)}g.drawImage(shade,0,0);as.clearRect(0,0,m.W,m.H);as.globalCompositeOperation='source-over';as.drawImage(actors,0,0,m.W,m.H);as.globalCompositeOperation='source-atop';as.fillStyle='rgba(11,13,14,.34)';as.fillRect(0,0,m.W,m.H);as.globalCompositeOperation='source-over';g.drawImage(actorShade,0,0,m.W,m.H);for(let [x,y] of lights){box(g,x-1,y-1,2,2,'#e4c890')}for(let x of m.lamps){box(g,x-1,m.roof(x)+14,2,3,'#c7a76e')}
if(stress)for(let x=8;x<m.W-8;x+=8)if(m.open(x)){let v=m.span(x);box(g,x,m.roof(x),8,3,v>100?'#d16b55':v>75?'#d6b56a':'#79ad8c')}
c.fillStyle='#111514';c.fillRect(0,0,800,340);c.imageSmoothingEnabled=false;views=[];
function vp(dx,dw,x,z,label){let sw=dw/z,sh=340/z,sx=Math.max(0,Math.min(m.W-sw,x-sw/2)),sy=Math.max(0,Math.min(m.H-sh,F-sh*.77));c.drawImage(world,sx*S,sy*S,sw*S,sh*S,dx,0,dw,340);views.push({dx,dw,sx,sy,sw,sh,dh:340});box(c,dx+8,8,label.length*8+12,22,'#252923');c.fillStyle='#e3d7b9';c.font='12px monospace';c.fillText(label,dx+14,23)}
if(view==='both'){vp(0,399,m.miners[0].x+20,2,'WEST');vp(401,399,m.miners[1].x-20,2,'EAST')}else if(view==='map'){c.drawImage(world,0,0,m.W,m.H);views.push({dx:0,dw:800,sx:0,sy:0,sw:800,sh:220,dh:220})}else{let a=m.miners[view==='west'?0:1];vp(0,800,a.x+a.d*30,2.6,a.name.toUpperCase())}
}
function setText(id,t){let e=$('#'+id),v=String(t);if(e.textContent!==v)e.textContent=v}
const jobs={plan:'Planning',mine:'Excavating',clearance:'Trimming roof',support:'Fitting support',rail:'Laying track',lamp:'Mounting lamp',fetch:'Fetching cart',push:'Loading',haul:'Hauling',turn:'Turning',rest:'Resting',retreat:'Retreating',idle:'Standing by'};
function hud(){m.miners.forEach((a,i)=>{setText('job'+i,a.moving?'Walking':jobs[a.job]||a.job);let stamina=Math.max(0,Math.round(a.stamina));$('#stamina'+i).value=stamina;setText('stamina-label'+i,stamina+'%');$('#load'+i).max=a.cap;$('#load'+i).value=a.load;setText('load-label'+i,a.load.toFixed(1)+'/'+a.cap);setText('delivered'+i,Math.floor(a.earned)+' delivered');setText('up'+i,'Upgrade · '+a.level*12);$('#up'+i).disabled=m.credits<a.level*12});setText('credits',m.credits);setText('excavated',m.removed);setText('supports',m.posts.length);setText('falls',m.falls);setText('clock',String(Math.floor(m.time/60)).padStart(2,'0')+':'+String(Math.floor(m.time)%60).padStart(2,'0'));setText('log',m.log+(m.linked?' · Breakthrough achieved.':''))}
const hints={inspect:'Inspect geology or roof stability.',dig:'Chip away at a selected rock face.',support:'Install or remove a support.',rail:'Lay or remove track.',lamp:'Mount or remove a tunnel lamp.',rubble:'Release loose stone.',clear:'Remove nearby loose material.'};document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===view));if(innerWidth<700)document.querySelector('.tools').removeAttribute('open');
for(let attr of ['view','speed','tool'])document.querySelectorAll('[data-'+attr+']').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-'+attr+']').forEach(q=>q.classList.toggle('active',q===b));if(attr==='view')view=b.dataset.view;if(attr==='tool'){tool=b.dataset.tool;setText('hint',hints[tool])}if(attr==='speed')rate=+b.dataset.speed;draw()});
$('#pause').onclick=()=>{paused=!paused;$('#pause').textContent=paused?'Resume':'Pause'};$('#reset').onclick=()=>{m=createMine(Date.now());audio.reset();configureMotion();lastRev=-1;draw();hud()};$('#stress').onclick=()=>{stress=!stress;$('#stress').classList.toggle('active',stress);draw()};
$('#up0').onclick=()=>m.upgrade(0);$('#up1').onclick=()=>m.upgrade(1);
$('#sound').onclick=async()=>{sound=!sound;try{await audio.enable(sound);setText('audio-status',audio.sampleCount+' decoded samples · spatial mix')}catch(e){sound=false;setText('audio-status','Audio unavailable')}setText('sound',sound?'Sound on':'Sound off');$('#sound').setAttribute('aria-pressed',String(sound))};for(let key of ['volume','effects','ambience','reverb'])$('#'+key).oninput=()=>audio.set(key,+$('#'+key).value/100);
cv.addEventListener('pointerdown',e=>{e.preventDefault();let b=cv.getBoundingClientRect(),X=(e.clientX-b.left)*800/b.width,Y=(e.clientY-b.top)*340/b.height,v=views.find(v=>X>=v.dx&&X<v.dx+v.dw&&Y<v.dh);if(v){m.act(tool,v.sx+(X-v.dx)/v.dw*v.sw,v.sy+Y/v.dh*v.sh);draw();hud()}});
window.meetingSeam={get state(){return m},get paused(){return paused},render:draw,art,baked,renderAudit,audio,layerOrder:['terrain','rail','wallFixtures','props','actorMask','foregroundActors','backgroundLighting','overlay']};draw();hud();document.documentElement.dataset.gameReady='true';let last=performance.now(),acc=0,render=0,old=0;
function loop(now){let dt=Math.min(.08,(now-last)/1000);last=now;if(!paused){acc+=dt*rate;while(acc>=1/30){m.step(1/30);if(sound)audio.observe(m,view);acc-=1/30}}if(sound)audio.update(m,view,paused);if(now-render>33){draw();hud();render=now}requestAnimationFrame(loop)}requestAnimationFrame(loop);
