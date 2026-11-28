
import {THEMES,getTheme,applyTextureArt,drawEnemy,drawPlayer,drawDot,drawPower,enemyColor,atmosphere,glyph,mix,mazeArt} from './themes.js?v=183';
import {levelRows,stageName,stageIndex} from './theme-levels.js?v=183';
import * as Phaser from './bitmap-runtime.js?v=157';
import {rows,engine,FRUIT_SITE} from './core.js?v=183';
import {arcadeAudio as audio} from './arcade-audio.js?v=183';
import {deathFrame,deathPixels,ghostBodyRow,ghostFrame,ghostMasks,DEATH_HOLD} from './fidelity.js?v=152';
import {CONTROL_MODES,nextControl,controlVector,drawStick} from './touch-controls.js?v=182';
import {SETTINGS,normalizeSettings,scoreKey,settingText} from './settings.js?v=146';
import {choosePad,createGInput,vibratePad} from './ginput.js?v=146';
import {GHOST_NAMES,GHOST_COLORS,CUSTOM_COLORS,PUPIL_COLORS,normalizeGhost,ghostName,ghostColor,ghostScoreKey} from './ghost-mode.js?v=158';
import {createFirstPerson,relativeDir,FP_W,FP_H,skidCue} from './first-person.js?v=182';
const $=id=>document.getElementById(id);let yellow='#ffff00',blue='#2121ff',peach='#ffb897',colors=['#ff0000','#ffb8ff','#00ffff','#ffb851'];
const font={A:'0E11111F111111',B:'1E11111E11111E',C:'0F10101010100F',D:'1E11111111111E',E:'1F10101E10101F',F:'1F10101E101010',G:'0E11101711110F',H:'1111111F111111',I:'0E04040404040E',J:'0702020212120C',K:'11121418141211',L:'1010101010101F',M:'111B1515111111',N:'11191915131311',O:'0E11111111110E',P:'1E11111E101010',Q:'0E11111115120D',R:'1E11111E141211',S:'0F10100E01011E',T:'1F040404040404',U:'1111111111110E',V:'11111111110A04',W:'11111115151B11',X:'11110A040A1111',Y:'11110A04040404',Z:'1F01020408101F','0':'0E11131519110E','1':'040C040404040E','2':'0E11010204081F','3':'1E01010E01011E','4':'02060A121F0202','5':'1F10101E01011E','6':'0E10101E11110E','7':'1F010204080808','8':'0E11110E11110E','9':'0E11110F01010E','!':'04040404040004',' ':'00000000000000','-':'0000001F000000'};
function p(c,x,y,col){c.fillStyle=col;c.fillRect(x,y,1,1)}
function word(c,t,x,y,col='#fff'){for(let i=0;i<t.length;i++){let g=font[t[i]]||font[' '];for(let j=0;j<7;j++){let n=parseInt(g.slice(j*2,j*2+2),16);for(let k=0;k<5;k++)if(n&(16>>k))p(c,x+i*8+k,y+j,col)}}}
function label(el,t,col='#fff'){let c=document.createElement('canvas');c.width=t.length*8-3;c.height=7;word(c.getContext('2d'),t,0,0,col);el.replaceChildren(c);el.setAttribute('aria-label',t);el.title=t}
const read=(k,d)=>{try{return localStorage.getItem(k)??d}catch{return d}},write=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
let theme=getTheme(read('maze-theme','classic'));document.body.dataset.mazeTheme=theme.id;
let mode=read('maze-mode','hybrid');if(!['authentic','advanced','hybrid'].includes(mode))mode='hybrid';let muted=read('maze-mute','0')==='1',paused=false,run,scene,acc=0,ti=0,menuActive=true,menuTime=0,selectedMode=mode,touchMode=read('maze-touch','pad');if(!CONTROL_MODES.includes(touchMode))touchMode='pad';
let settings=normalizeSettings((()=>{try{return JSON.parse(read('maze-settings','{}'))}catch{return {}}})()),activeRules={...settings},settingsOpen=false,settingsTab=0,settingsFocus=0,titleFocus=0,currentPad=null;const ginput=createGInput(),tabs=['GAME RULES','AUDIO','CONTROLS','DISPLAY','GAMEPAD'];
let ghostProfile=normalizeGhost((()=>{try{return JSON.parse(read('maze-ghost-profile','{}'))}catch{return {}}})()),activeGhost=null,ghostOpen=false,ghostFocus=0,ghostMenuTime=0;
let firstPerson=read('maze-camera','overhead')==='first',fpMap=read('maze-fp-map','1')!=='0',fpRenderer=null,viewLatch=false,mapLatch=false;
function unlock(){audio.configure(settings);audio.setMuted(muted);if(!muted)audio.unlock()}
function sound(e){if(e==='skid-turn'||e==='skid-reverse'){if(!muted)audio.play(e,0,'skid');return}if(e==='capture'){vibratePad(currentPad,'power',settings.rumble);return}if(e==='hunter-eaten'){vibratePad(currentPad,'death',settings.rumble);if(!muted)audio.play('ghost');return}if(['death','power','ghost','fruit','extra'].includes(e))vibratePad(currentPad,e,settings.rumble);if(muted)return;if(e==='dot')audio.play(ti++%2?'dot2':'dot1');else if(e==='power'){audio.play('power');audio.stopLoop()}else if(e==='death'){audio.stopAll();audio.play('death',DEATH_HOLD,'music')}else if(e==='clear')audio.stopAll();else if(e==='intermission'){audio.stopAll();audio.play('intermission',0,'music')}else if(['ghost','fruit','extra'].includes(e))audio.play(e)}
function siren(s){if(muted||paused||s.phase!=='play'){audio.stopLoop();audio.stopBed();return}audio.background(true);audio.ambient(s.fright?'fright':s.ghosts.some(g=>g.state==='eyes')?'eyes':'siren'+(Math.min(4,Math.floor(s.eaten/45))+1))}
function tex(sc,name,w,h,draw){let t=sc.textures.createCanvas(name,w,h);t.context.imageSmoothingEnabled=false;draw(t.context);t.refresh();return t}
function paintGhost(c,id,d,f,profile=ghostProfile,forceClassic=false){if(!forceClassic&&theme.id!=='classic'){drawEnemy(c,theme,id,d,f,profile);return}c.clearRect(0,0,16,16);
 // Face stays fixed relative to the centered ghost silhouette.
 const ink=(x,y,col)=>p(c,x,y,col);
 if(id!==5){for(let y=0;y<16;y++){let row=ghostBodyRow(y,f);for(let x=0;x<16;x++)if(row[x]==='1')p(c,x,y,id===4?'#2121ff':id===6?'#fff':id===7?profile.color:colors[id])}}
 if(id===4||id===6){let col=id===4?peach:'#ff0000';for(let a of [4,10]){ink(a,6,col);ink(a+1,6,col);ink(a,7,col);ink(a+1,7,col)}for(let x=3;x<13;x++)ink(x,10+((x>>1)&1),col);return}
 let dx=[0,-1,0,1][d],dy=[-1,0,1,0][d],shift=d===1?-1:d===3?1:0;
 for(let a of [4+shift,10+shift]){for(let y=4;y<10;y++)for(let x=a-1;x<=a+2;x++)if(!(y===4&&(x===a-1||x===a+2))&&!(y===9&&(x===a-1||x===a+2)))ink(x,y,'#fff');for(let y=6+dy;y<8+dy;y++)for(let x=a+dx;x<a+dx+2;x++)ink(x,y,id===7?profile.pupil:blue)}

}
function refreshCustomGhost(profile){if(!scene)return;for(let d=0;d<4;d++)for(let f=0;f<2;f++){let t=scene.textures.get('g7'+d+f);paintGhost(t.context,7,d,f,profile);t.refresh()}}
function textures(sc){
 yellow='#ffff00';blue='#2121ff';peach='#ffb897';colors=['#ff0000','#ffb8ff','#00ffff','#ffb851'];
tex(sc,'maze',224,248,c=>{c.fillStyle='#000';c.fillRect(0,0,224,248);const wall=(x,y)=>x>=0&&x<28&&y>=0&&y<31&&rows[y][x]==='#';const ext=(x,y)=>y>=9&&y<=19&&y!==14&&(x<5||x>22)&&!wall(x,y);for(let y=0;y<248;y++)for(let x=0;x<224;x++){let tx=x>>3,ty=y>>3;if(!wall(tx,ty))continue;let d=999,e=999;for(let yy=ty-1;yy<=ty+1;yy++)for(let xx=tx-1;xx<=tx+1;xx++){if(wall(xx,yy))continue;let dx=Math.max(xx*8-x,0,x-(xx*8+7)),dy=Math.max(yy*8-y,0,y-(yy*8+7)),q=dx*dx+dy*dy;if(xx<0||xx>=28||yy<0||yy>=31||ext(xx,yy))e=Math.min(e,q);else d=Math.min(d,q)}if(d>=16&&d<26||e>=1&&e<5)p(c,x,y,blue)}c.fillStyle='#ffb8de';c.fillRect(104,12*8+3,16,2)});
for(let d=0;d<4;d++)for(let f=0;f<3;f++)tex(sc,'p'+d+f,16,16,c=>{let widths=[6,10,12,12,14,14,14,14,14,14,12,12,10,6];for(let y=0;y<14;y++)for(let x=0;x<14;x++){if(x<(14-widths[y])/2||x>=(14+widths[y])/2)continue;let a=x-6.5,b=y-6.5,k=Math.atan2(b,a)-[-Math.PI/2,Math.PI,Math.PI/2,0][d];k=Math.atan2(Math.sin(k),Math.cos(k));if(f===0||Math.abs(k)>[0,.32,.73][f])p(c,x+1,y+1,yellow)}});
for(let f=0;f<13;f++)tex(sc,'death'+f,16,16,c=>{for(let [x,y] of deathPixels(f))p(c,x,y,yellow)});

for(let id=0;id<8;id++)for(let d=0;d<4;d++)for(let f=0;f<ghostMasks.length;f++)tex(sc,'g'+id+d+f,16,16,c=>paintGhost(c,id,d,f,ghostProfile,true));
tex(sc,'hunter-mark',7,4,c=>{for(let x=0;x<7;x++)p(c,x,0,'#fff');for(let x=1;x<6;x++)p(c,x,1,'#fff');for(let x=2;x<5;x++)p(c,x,2,'#fff');p(c,3,3,'#fff')});
tex(sc,'dot',theme.id==='classic'?2:3,theme.id==='classic'?2:3,c=>{c.fillStyle=peach;c.fillRect(0,0,2,2)});tex(sc,'power',8,8,c=>{for(let y=0;y<8;y++)for(let x=0;x<8;x++)if((x-3.5)**2+(y-3.5)**2<14)p(c,x,y,peach)});
const fruits=['..gg..gg......','...ggg.g......','....ggg.......','...g..gg......','..gg...gg.....','.rrrr..rrrr...','rrrrrr.rrrrrr.','rrrrrr.rrrrrr.','rrrrrr.rrrrrr.','.rrrr...rrrr..','..rr.....rr...'];
for(let i=0;i<6;i++)tex(sc,'fruit'+i,16,16,c=>{if(i===0){fruits.forEach((r,y)=>[...r].forEach((v,x)=>{if(v!=='.')p(c,x+1,y+2,v==='g'?'#00dd00':'#ff0000')}));p(c,3,8,'#fff');p(c,10,8,'#fff')}else{let col=['','#ff0000','#ffb851','#ff0000','#00ff00','#00ffff'][i];for(let y=0;y<13;y++)for(let x=0;x<14;x++)if((x-6.5)**2+(y-7)**2<34)p(c,x+1,y+2,col);for(let x=5;x<11;x++)p(c,x,3,'#00dd00')}});
 if(!sc.classicMaze){sc.classicMaze=document.createElement('canvas');sc.classicMaze.width=224;sc.classicMaze.height=248;sc.classicMaze.getContext('2d').drawImage(sc.textures.get('maze').getSourceImage(),0,0)}
 if(!sc.classicThumb){const thumb=document.createElement('canvas');thumb.width=224;thumb.height=248;const ctx=thumb.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.drawImage(sc.textures.get('maze').getSourceImage(),0,0);for(let y=0;y<31;y++)for(let x=0;x<28;x++)if(rows[y][x]==='.'||rows[y][x]==='o'){ctx.drawImage(sc.textures.get(rows[y][x]==='o'?'power':'dot').getSourceImage(),x*8+(rows[y][x]==='o'?0:3),y*8+(rows[y][x]==='o'?0:3))}ctx.drawImage(sc.textures.get('p32').getSourceImage(),104,176);for(let j=0;j<4;j++)ctx.drawImage(sc.textures.get('g'+j+'30').getSourceImage(),80+j*16,104);sc.classicThumb=thumb}
 applyTextureArt(sc,theme,run?.s.rows||rows,activeGhost?.slot===4?activeGhost:ghostProfile);
 if(theme.id!=='classic'){yellow=theme.hero;blue=theme.wall;peach=theme.accent;colors=Array.from({length:4},(_,i)=>enemyColor(theme,i))}
}

function largeWord(c,t,x,y,scale,col){for(let i=0;i<t.length;i++){let g=font[t[i]]||font[' '];for(let j=0;j<7;j++){let n=parseInt(g.slice(j*2,j*2+2),16);for(let k=0;k<5;k++)if(n&(16>>k)){c.fillStyle=col;c.fillRect(x+(i*8+k)*scale,y+j*scale,scale,scale)}}}}
function centered(c,t,y,col='#fff',scale=1){largeWord(c,t,Math.floor((224-(t.length*8-3)*scale)/2),y,scale,col)}
function drawTitle(sc,time){if(!settings.motion)time=0;
 const c=sc.title.context;c.fillStyle=theme.bg;c.fillRect(0,0,224,288);
 c.fillStyle=blue;for(let [x,y,w,h] of [[8,8,208,1],[8,279,208,1],[8,8,1,272],[215,8,1,272],[11,11,202,1],[11,276,202,1]])c.fillRect(x,y,w,h);
 centered(c,'MAZE ARCADE',23,peach);centered(c,'PAC-MAN',45,'#b24600',3);largeWord(c,'PAC-MAN',Math.floor((224-53*3)/2),42,3,yellow);
 centered(c,theme.id==='classic'?'1980':theme.name.split(' (')[0].toUpperCase().replace(/[^A-Z0-9 -]/g,' ').slice(0,26),72,theme.id==='classic'?'#fff':peach);
 const sprite=(k,x,y,size=16)=>c.drawImage(sc.textures.get(k).getSourceImage(),x,y,size,size);
 for(let i=0;i<4;i++)sprite('g'+i+'3'+ghostFrame(Math.floor(time*60/1000)),28+i*45,82,32);
 ['BLINKY','PINKY','INKY','CLYDE'].forEach((n,i)=>{let xx=44+i*45-Math.floor((n.length*6-2)/2); // compact bitmap names
 for(let j=0;j<n.length;j++){let g=font[n[j]];for(let y=0;y<7;y++){let a=parseInt(g.slice(y*2,y*2+2),16);for(let x=0;x<5;x++)if(a&(16>>x))p(c,xx+j*6+x,117+y,colors[i])}}});
 c.fillStyle=blue;c.fillRect(24,136,176,1);
 centered(c,'SELECT GAME MODE',148,peach);
 centered(c,selectedMode.toUpperCase(),163,yellow,2);
 centered(c,selectedMode==='authentic'?'CLASSIC TARGETING':selectedMode==='advanced'?'PREDICTIVE CHASE':'MIXED GHOST AI',186,'#fff');
 centered(c,'HIGH SCORE',207,peach);centered(c,String(Number(read(scoreKey(selectedMode,settings),0))),219,'#fff');
 let x=24+Math.floor(time/16)%176;for(let k=28;k<198;k+=8){if(k>x){c.fillStyle=peach;c.fillRect(k,242,2,2)}}sprite('p3'+[0,1,2,1][Math.floor(time/90)%4],x-8,234);
 centered(c,'PRESS START',260,Math.floor(time/450)%2===0?yellow:'#b7a900');
 sc.title.refresh();
}
function syncView(){let enabled=!menuActive&&firstPerson;document.body.classList.toggle('first-person',enabled);$('first-person').hidden=!enabled;$('view-map').hidden=!enabled;document.documentElement.dataset.camera=enabled?'first':'overhead'}
function toggleView(){firstPerson=!firstPerson;write('maze-camera',firstPerson?'first':'overhead');fpRenderer?.reset();syncView();labels();fit()}
function toggleMap(){fpMap=!fpMap;write('maze-fp-map',fpMap?'1':'0');labels()}
function syncMenu(){
 $('theme-select').hidden=!menuActive;
 document.documentElement.dataset.screen=menuActive?'menu':'game';
 document.body.classList.toggle('title-open',menuActive);
 $('resume').hidden=!(menuActive&&run&&run.s.phase!=='over');
 $('mode').hidden=!menuActive;$('pause').hidden=menuActive;$('menu').hidden=menuActive;$('settings').hidden=!menuActive;$('ghost-mode').hidden=!menuActive;
 if(scene?.titleImage)scene.titleImage.setVisible(menuActive);if(menuActive)scene?.hunterMark?.setVisible(false);
 syncView();syncTouch();labels();fit();if(menuActive)markTitle();
}
function openMenu(){ghostOpen=false;syncGhostPanel();menuActive=true;titleFocus=0;settingsOpen=false;syncSettingsPanel();clearTouch();paused=!!(run&&run.s.phase!=='over');audio.stopAll();syncMenu()}
function resumeGame(){if(!run||run.s.phase==='over')return;unlock();menuActive=false;paused=false;acc=0;syncMenu()}
function cycleMode(delta=1){let modes=['authentic','advanced','hybrid'];selectedMode=modes[(modes.indexOf(selectedMode)+delta+3)%3];write('maze-mode',selectedMode);labels();if(scene&&menuActive)drawTitle(scene,menuTime)}
function labels(){label($('theme-select'),'THEMES',yellow);label($('view'),firstPerson?'VIEW 3D':'VIEW 2D',yellow);label($('view-map'),fpMap?'MAP ON':'MAP OFF');label($('ghost-mode'),'GHOST MODE',yellow);label($('settings'),'SETTINGS',yellow);label($('start'),menuActive?'START GAME':run&&run.s.phase!=='over'?'RESTART':'PLAY AGAIN',yellow);label($('resume'),'RESUME GAME',yellow);label($('menu'),'MAIN MENU');label($('pause'),paused?'RESUME':'PAUSE');label($('mode'),'MODE '+selectedMode.toUpperCase());label($('sound'),muted?'MUTED':'SOUND');label($('crt'),$('screen').classList.contains('crt')?'CRT ON':'CRT OFF');label($('touch-toggle'),touchMode==='pad'?'CONTROL PAD':touchMode==='joystick'?'CONTROL STICK':'CONTROL OFF',yellow)}
function start(){launch(!menuActive&&activeGhost?activeGhost:null)}
function launch(profile){if(!scene)return;ghostOpen=false;syncGhostPanel();activeGhost=profile?normalizeGhost(profile):null;if(activeGhost?.slot===4)refreshCustomGhost(activeGhost);unlock();audio.stopAll();ti=0;mode=selectedMode;activeRules={...settings};menuActive=false;const runTheme=theme;run=engine(rows,mode,sound,12345,{...activeRules,themed:runTheme.id!=='classic',levelRows:(base,level)=>levelRows(base,runTheme,level),...(activeGhost?{ghostSlot:activeGhost.slot===4?0:activeGhost.slot}:{})});scene.lastHud=null;fpRenderer?.reset();run.s.timer=settings.intro&&settings.music?Math.max(4.3,audio.duration('intro')+.15):1.8;paused=false;acc=0;scene?.rebuild();syncMenu();if(settings.intro&&settings.music)audio.play('intro',0,'music')}
function direction(d){if(menuActive)return;unlock();if(run&&run.s.phase!=='over'){let a=run.s.ghostRole===null?run.s.player:run.s.ghosts[run.s.ghostRole];run.input(firstPerson?relativeDir(a.d,d):d)}}
function pause(){if(menuActive)return;if(run&&run.s.phase!=='over'){paused=!paused;audio.stopLoop();if(paused)audio.stopAll();labels()}}
class Arcade extends Phaser.Scene{
create(){scene=this;textures(this);fpRenderer=createFirstPerson($('first-person'),rows);this.add.image(112,148,'maze');this.atmosLayer=tex(this,'atmos-layer',224,248,()=>{});this.add.image(112,148,'atmos-layer');this.skidLayer=tex(this,'skid-layer',224,248,()=>{});this.add.image(112,148,'skid-layer');this.dots=new Map();this.actors=Array.from({length:5},()=>[this.add.image(0,0,'p10').setDepth(3),this.add.image(0,0,'p10').setDepth(3)]);this.hunterMark=this.add.image(0,0,'hunter-mark').setDepth(4).setVisible(false);this.fruit=this.add.image((FRUIT_SITE.x+.5)*8,FRUIT_SITE.y*8+28,'fruit0').setDepth(1);this.hud=tex(this,'hud',224,288,()=>{});this.add.image(112,144,'hud').setDepth(5);this.title=tex(this,'title',224,288,()=>{});this.titleImage=this.add.image(112,144,'title').setDepth(10);run=engine(rows,mode,sound);run.s.phase='over';this.rebuild();syncMenu();this.input.keyboard.on('keydown',e=>{if(themeDialog.open){if(e.code==='Escape'){e.preventDefault();closeThemes()}else if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();moveThemeFocus({ArrowUp:0,ArrowLeft:1,ArrowDown:2,ArrowRight:3}[e.key])}else if(e.code==='Enter'&&themeList.contains(document.activeElement)){e.preventDefault();applyCandidate()}return}if(ghostOpen){if(e.code==='Escape'){e.preventDefault();closeGhost()}else if(e.target?.tagName==='INPUT'){return}else if(e.key==='ArrowUp'||e.key==='ArrowLeft'||e.key==='ArrowDown'||e.key==='ArrowRight'){e.preventDefault();navGhost(e.key==='ArrowUp'||e.key==='ArrowLeft'?-1:1)}else if(e.code==='Enter'&&!e.target?.closest?.('button')){e.preventDefault();activateGhost()}return}if(settingsOpen){if(e.code==='Escape'){e.preventDefault();closeSettings()}else if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();navSettings(e.key==='ArrowUp'?-1:1)}else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();adjustFocused(e.key==='ArrowLeft'?-1:1)}else if(e.code==='PageUp'||e.code==='PageDown'){e.preventDefault();changeTab(e.code==='PageUp'?-1:1)}else if(e.code==='Enter'&&!e.target?.closest?.('button')){e.preventDefault();adjustFocused(1)}return}if(e.repeat&&(menuActive||firstPerson))return;if(e.code==='KeyV'){e.preventDefault();toggleView();return}if(e.code==='KeyM'&&!menuActive&&firstPerson){e.preventDefault();toggleMap();return}if(e.code==='Escape'){e.preventDefault();if(menuActive)resumeGame();else openMenu();return}if(menuActive){if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();navTitle(e.key==='ArrowUp'?-1:1)}else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();cycleMode(e.key==='ArrowLeft'?-1:1)}else if((e.code==='Space'||e.code==='Enter')&&!e.target?.closest?.('button')){e.preventDefault();activateTitle()}return}let d={ArrowUp:0,w:0,ArrowLeft:1,a:1,ArrowDown:2,s:2,ArrowRight:3,d:3}[e.key];if(d!==undefined){e.preventDefault();keyDirs.set(e.key,d);updateControlFeedback();direction(d)}if(e.code==='Space'){e.preventDefault();run.s.phase==='over'?start():pause()}});this.input.on('pointerdown',p=>{this.sx=p.x;this.sy=p.y;unlock()});this.input.on('pointermove',p=>{if(!p.isDown||!settings.swipe)return;let x=p.x-this.sx,y=p.y-this.sy;if(Math.max(Math.abs(x),Math.abs(y))>=5){direction(Math.abs(x)>Math.abs(y)?x>0?3:1:y>0?2:0);this.sx=p.x;this.sy=p.y}})}
rebuild(){let map=run.s.rows||rows;if(this.boardRows!==map){this.boardRows=map;let tex=this.textures.get('maze');if(theme.id!=='classic')mazeArt(tex.context,theme,map);else if(map===rows){tex.context.clearRect(0,0,224,248);tex.context.drawImage(this.classicMaze,0,0)}tex.refresh();fpRenderer=createFirstPerson($('first-person'),map);this.lastAtmos=null}for(let v of this.dots.values())v.destroy();this.dots.clear();for(let [k,v] of run.s.pellets)this.dots.set(k,this.add.image((k%28)*8+4,(k/28|0)*8+28,v==='o'?'power':'dot'));this.prev=run.s.pellets}
update(time,delta){if(!run)return;let pads=[];try{pads=navigator.getGamepads?.()||[]}catch{}currentPad=choosePad(pads,settings.padSlot);const state=ginput.poll(currentPad,settings,time);updatePadStatus();
if(menuActive){if(themeDialog.open){if(state.edge.back||state.edge.menu){closeThemes();return}if(state.nav!==null)moveThemeFocus(state.nav);if(state.edge.prev||state.edge.next)cycleThemeGroup(state.edge.prev?-1:1);if(state.edge.ok||state.edge.start)applyCandidate();return}if(ghostOpen){if(state.edge.back||state.edge.menu){closeGhost();return}if(state.edge.start){launch(ghostProfile);return}if(state.nav!==null)navGhost(state.nav===0||state.nav===1?-1:1);if(state.edge.ok)activateGhost();ghostMenuTime+=Math.min(delta,100);drawGhostPreview();return}if(settingsOpen){if(state.edge.back||state.edge.start||state.edge.menu){closeSettings();return}if(state.edge.prev)changeTab(-1);if(state.edge.next)changeTab(1);if(state.nav===0)navSettings(-1);if(state.nav===2)navSettings(1);if(state.nav===1)adjustFocused(-1);if(state.nav===3||state.edge.ok)adjustFocused(1);return}
 menuTime+=Math.min(delta,100);if(state.edge.start){start();return}if(state.edge.back){resumeGame();return}if(state.edge.menu){openSettings();return}if(state.nav===0||state.nav===1)navTitle(-1);if(state.nav===2||state.nav===3)navTitle(1);if(state.edge.ok){activateTitle();return}drawTitle(this,menuTime);return}
let viewPressed=!!currentPad?.buttons?.[3]?.pressed,mapPressed=!!currentPad?.buttons?.[5]?.pressed;if(viewPressed&&!viewLatch)toggleView();if(firstPerson&&mapPressed&&!mapLatch)toggleMap();viewLatch=viewPressed;mapLatch=mapPressed;let previousPadDir=gamepadDir;gamepadDir=state.dir;if(gamepadDir!==null&&(!firstPerson||gamepadDir!==previousPadDir))direction(gamepadDir);
if(state.edge.menu||state.edge.back){openMenu();return}if(state.edge.start){if(run.s.phase==='over'){openMenu();return}pause()}updateControlFeedback();
if(!paused){acc+=Math.min(delta,100);while(acc>=1000/60){run.tick();acc-=1000/60}}let s=run.s;if(this.prev!==s.pellets)this.rebuild();for(let [k,v] of this.dots){if(!s.pellets.has(k)){v.destroy();this.dots.delete(k)}else if(s.pellets.get(k)==='o')v.setVisible(!settings.blink||(s.frame/12|0)%2===0)}
let atmosKey=theme.id+':'+(settings.motion?Math.floor(s.frame/4):0);if(atmosKey!==this.lastAtmos){this.lastAtmos=atmosKey;let ac=this.atmosLayer.context;ac.clearRect(0,0,224,248);if(settings.motion)atmosphere(ac,theme,s.rows||rows,s.frame);this.atmosLayer.refresh()}let sc=this.skidLayer.context;sc.clearRect(0,0,224,248);
if(s.phase==='play')for(let mark of s.skids||[]){let cue=skidCue(mark,s.frame);if(!cue)continue;let x0=(cue.x0+.5)*8,y0=(cue.y0+.5)*8,x1=(cue.x1+.5)*8,y1=(cue.y1+.5)*8,nx=-cue.dy*.55,ny=cue.dx*.55;
sc.globalAlpha=cue.alpha;sc.fillStyle='#a69b82';
for(let offset of [-224,0,224]){if(Math.max(x0,x1)+offset<0||Math.min(x0,x1)+offset>224)continue;sc.beginPath();sc.moveTo(x0+offset,y0);sc.lineTo(x1+offset+nx,y1+ny);sc.lineTo(x1+offset-nx,y1-ny);sc.closePath();sc.fill()}}
sc.globalAlpha=1;this.skidLayer.refresh();
let actor=(a,i,key,visible)=>{let [x,y]=run.position(a),px=Math.round((x+.5)*8),py=Math.round(y*8+28);let pair=this.actors[i];pair[0].setTexture(key).setPosition(px,py).setVisible(visible);let other=px<8?px+224:px>216?px-224:null;pair[1].setTexture(key).setPosition(other??0,py).setVisible(visible&&a.y===14&&other!==null)};
let df=s.phase==='dead'?deathFrame(s.timer):-1;actor(s.player,0,df>=0?'death'+df:'p'+s.player.d+(s.phase==='dead'?0:s.player.p===0?0:[0,1,2,1][s.frame/3%4|0]),s.phase!=='intermission'||(s.frame/8|0)%2===0);
s.ghosts.forEach((g,i)=>{let id=g.state==='eyes'?5:g.state==='fright'?settings.blink&&s.fright<2&&(s.frame/6|0)%2===0?6:4:activeGhost?.slot===4&&i===s.ghostRole?7:i;actor(g,i+1,'g'+id+g.d+ghostFrame(s.ghostAnimTicks),(s.phase!=='dead'||df<0)&&s.phase!=='intermission' )});if(s.ghostRole!==null&&s.phase==='play'){let g=s.ghosts[s.ghostRole],[x,y]=run.position(g);this.hunterMark.setPosition(Math.round((x+.5)*8),Math.round(y*8+17)).setVisible(true)}else this.hunterMark.setVisible(false);this.fruit.setTexture('fruit'+Math.min(5,s.level-1)).setVisible(s.fruit>0&&s.phase==='play');
let key=activeGhost?ghostScoreKey(mode,activeRules):scoreKey(mode,activeRules),high=Math.max(Number(read(key,0)),s.score);if(high>Number(read(key,0)))write(key,high);let msg=paused?'PAUSED':s.phase==='ready'?'READY!':s.phase==='over'?s.lives===0?'GAME OVER':'PRESS START':s.phase==='clear'?'STAGE CLEAR':s.phase==='intermission'?'INTERMISSION':'';if(activeGhost){msg=paused?'PAUSED':s.phase==='over'?s.result==='win'?'YOU WIN':'PAC WINS':s.phase==='clear'?'PAC CLEARED':s.phase==='dead'?'PAC CAUGHT':s.phase==='ready'?'HUNT PAC!':''}let fruitPopup=!activeGhost&&s.phase==='play'&&s.fruitAwardTime>0?s.fruitAward:0;let h=[s.score,high,s.lives,s.level,msg,fruitPopup,s.catches,s.assists,s.ghostEaten,s.pacScore,activeGhost?.name].join('|');if(h!==this.lastHud){this.lastHud=h;let c=this.hud.context;c.clearRect(0,0,224,288);if(theme.id!=='classic'){c.fillStyle=theme.bg;c.fillRect(0,0,224,24);c.fillRect(0,272,224,16);c.fillStyle=theme.wall;c.fillRect(0,20,224,1);word(c,'L'+s.level,184,0,theme.accent)}word(c,activeGhost?'GHOST':'1UP',activeGhost?8:24,0,activeGhost?ghostColor(activeGhost):theme.id==='classic'?'#fff':theme.accent);word(c,'HIGH SCORE',72,0);word(c,String(s.score).padStart(5,' '),8,8);word(c,String(high).padStart(5,' '),88,8);if(activeGhost){word(c,'PAC '+s.lives,4,272);word(c,'HIT '+s.catches,68,272,ghostColor(activeGhost));word(c,'TEAM '+s.assists,132,272);word(c,ghostName(activeGhost),4,280,ghostColor(activeGhost));word(c,'EATEN '+s.ghostEaten,136,280)}else{for(let i=0;i<Math.min(6,Math.max(0,s.lives-1));i++)c.drawImage(this.textures.get('p12').getSourceImage(),16+i*16,272);for(let i=0;i<Math.min(7,s.level);i++)c.drawImage(this.textures.get('fruit'+Math.max(0,Math.min(5,s.level-1-i))).getSourceImage(),200-i*16,272)}if(fruitPopup){let t=String(fruitPopup),x=Math.round((FRUIT_SITE.x+.5)*8-(t.length*8-3)/2);word(c,t,x,FRUIT_SITE.y*8+25,'#ffb8ff')}if(theme.id!=='classic'&&s.phase==='intermission'){c.fillStyle=theme.bg;c.fillRect(20,88,184,104);c.fillStyle=theme.wall;c.fillRect(20,88,184,2);c.fillRect(20,190,184,2);for(let j=0;j<4;j++)c.drawImage(this.textures.get('g'+j+'30').getSourceImage(),36+j*43,111,24,24);centered(c,stageName(theme,s.level).slice(0,25),99,theme.accent);glyph(c,theme.bonus,104,138,16,theme.hero,null)}if(theme.id!=='classic'&&s.phase==='ready'){let st=stageName(theme,s.level).slice(0,25),x=Math.floor((224-(st.length*8-3))/2);c.fillStyle=theme.bg;c.fillRect(x-1,151,st.length*8,8);word(c,st,x,151,theme.accent)}if(msg){let x=Math.floor((224-(msg.length*8-3))/2);c.fillStyle=theme.bg;c.fillRect(x-1,164,msg.length*8,8);word(c,msg,x,164,msg==='GAME OVER'?'#ff0000':yellow)}this.hud.refresh()}if(firstPerson&&fpRenderer)fpRenderer.draw(run,{texture:key=>this.textures.get(key).getSourceImage(),actors:this.actors.map(pair=>pair[0]),word,blink:settings.blink,paused,map:fpMap,roleName:activeGhost?ghostName(activeGhost):'PAC-MAN',roleColor:activeGhost?ghostColor(activeGhost):yellow,customColor:activeGhost?.slot===4?activeGhost.color:null},paused?0:delta);siren(s);
}}
$('view').onclick=toggleView;$('view-map').onclick=toggleMap;$('start').onclick=start;$('pause').onclick=pause;$('mode').onclick=()=>cycleMode();$('menu').onclick=openMenu;$('resume').onclick=resumeGame;$('sound').onclick=()=>{muted=!muted;write('maze-mute',muted?'1':'0');audio.setMuted(muted);if(!muted)unlock();labels()};$('screen').classList.toggle('crt',read('maze-crt','0')==='1');$('crt').onclick=()=>{let a=$('screen').classList.toggle('crt');write('maze-crt',a?'1':'0');labels()};document.addEventListener('visibilitychange',()=>{if(settings.autoPause&&document.hidden&&run?.s.phase==='play'&&!paused)pause()});

const pad=$('pad'),stick=$('joystick'),stickCanvas=$('stick-art'),stickContext=stickCanvas.getContext('2d');
let held=null,touchDir=null,touchX=0,touchY=0,gamepadDir=null,lastVisual='',keyDirs=new Map();
function updateControlFeedback(){
 let dir=menuActive?null:touchDir??[...keyDirs.values()].at(-1)??gamepadDir;
 if(dir===null||!settings.feedback)delete pad.dataset.active;else pad.dataset.active=String(dir);
 let x=touchDir!==null?touchX:dir===null?0:[0,-1,0,1][dir],y=touchDir!==null?touchY:dir===null?0:[-1,0,1,0][dir];
 let k=[dir,Math.round(x*14),Math.round(y*14),settings.feedback].join(':');if(k!==lastVisual){lastVisual=k;drawStick(stickContext,x,y,settings.feedback?dir:null,theme)}
}
function clearTouch(){let previous=held;held=null;touchDir=null;touchX=touchY=0;if(previous){try{if(previous.el.hasPointerCapture?.(previous.id))previous.el.releasePointerCapture(previous.id)}catch{}}updateControlFeedback()}
function syncTouch(){const mode=menuActive?'off':touchMode;document.body.dataset.touchMode=mode;$('movement-slot').hidden=mode==='off';pad.hidden=mode!=='pad';stick.hidden=mode!=='joystick';document.body.classList.toggle('touch-off',mode==='off');updateControlFeedback()}
function moveControl(e,el){let r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;let v=controlVector(x,y,el===stick?{low:.17,normal:.11,high:.065}[settings.sensitivity]:.11,touchDir);let previous=touchDir;touchDir=v.dir;touchX=v.x;touchY=v.y;if(touchDir!==null&&(!firstPerson||previous!==touchDir))direction(touchDir);updateControlFeedback()}
function bindControl(el){el.addEventListener('pointerdown',e=>{if(menuActive||held||el.hidden||$('movement-slot').hidden||(el===pad?touchMode!=='pad':touchMode!=='joystick'))return;e.preventDefault();held={id:e.pointerId,el};el.setPointerCapture(e.pointerId);moveControl(e,el)});el.addEventListener('pointermove',e=>{if(held?.el===el&&held.id===e.pointerId)moveControl(e,el)});for(let n of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(n,e=>{if(held?.el===el&&held.id===e.pointerId)clearTouch()})}
bindControl(pad);bindControl(stick);
for(let b of pad.querySelectorAll('button'))b.addEventListener('click',e=>{if(e.detail===0&&!pad.hidden&&!$('movement-slot').hidden&&touchMode==='pad')direction(+b.dataset.dir)});
window.addEventListener('keyup',e=>{keyDirs.delete(e.key);updateControlFeedback()});window.addEventListener('blur',()=>{keyDirs.clear();gamepadDir=null;clearTouch()});
$('touch-toggle').onclick=()=>{clearTouch();touchMode=nextControl(touchMode);write('maze-touch',touchMode);syncTouch();labels();fit()};
syncTouch();
function applySettings(){audio.configure(settings);document.body.dataset.controlSize=settings.size;document.body.dataset.scan=settings.scan;updateControlFeedback();fit()}
function syncSettingsPanel(){document.body.classList.toggle('settings-open',settingsOpen);$('settings-panel').hidden=!settingsOpen}

function titleButtons(){return ['start','resume','mode','theme-select','sound','crt','touch-toggle','settings','ghost-mode','view'].map($).filter(b=>!b.hidden)}
function markTitle(){let all=titleButtons();titleFocus=Math.max(0,Math.min(titleFocus,all.length-1));all.forEach((b,i)=>{if(i===titleFocus)b.dataset.nav='true';else delete b.dataset.nav})}
function navTitle(d){let all=titleButtons();titleFocus=(titleFocus+d+all.length)%all.length;markTitle()}
function activateTitle(){titleButtons()[titleFocus]?.onclick?.()}
function tabRows(){return SETTINGS.filter(s=>s.group===tabs[settingsTab])}
function markSettings(){let rows=$('setting-rows').querySelectorAll('button[data-setting]');settingsFocus=Math.max(0,Math.min(settingsFocus,rows.length-1));for(let i=0;i<rows.length;i++){if(i===settingsFocus)rows[i].dataset.nav='true';else delete rows[i].dataset.nav}}
function navSettings(d){let count=tabRows().length;settingsFocus=(settingsFocus+d+count)%count;markSettings()}
function adjustSetting(s,d){settings[s.id]=s.values[(s.values.indexOf(settings[s.id])+d+s.values.length)%s.values.length];write('maze-settings',JSON.stringify(settings));applySettings();renderSettings()}
function adjustFocused(d){let s=tabRows()[settingsFocus];if(s)adjustSetting(s,d)}
function changeTab(d){settingsTab=(settingsTab+d+tabs.length)%tabs.length;settingsFocus=0;renderSettings()}
function updatePadStatus(){let e=$('pad-status');let msg=currentPad?'CONNECTED · '+String(currentPad.id||'Controller').slice(0,45):'NO CONTROLLER · PRESS ANY BUTTON';if(e.textContent!==msg)e.textContent=msg}
function renderSettings(){let root=$('setting-rows'),nav=$('setting-tabs');root.replaceChildren();nav.replaceChildren();for(let i=0;i<tabs.length;i++){let b=document.createElement('button');b.textContent=['GAME','AUDIO','TOUCH','VIDEO','PAD'][i];b.setAttribute('aria-pressed',String(i===settingsTab));b.onclick=()=>{settingsTab=i;settingsFocus=0;renderSettings()};nav.appendChild(b)}let rows=tabRows();settingsFocus=Math.min(settingsFocus,rows.length-1);for(let i=0;i<rows.length;i++){let s=rows[i],row=document.createElement('div');row.className='setting-row';let text=document.createElement('span');text.textContent=s.label;let b=document.createElement('button');b.dataset.setting=s.id;b.textContent=settingText(s,settings[s.id]);b.setAttribute('aria-label',s.label+': '+b.textContent);b.onclick=()=>{settingsFocus=i;adjustSetting(s,1)};row.appendChild(text);row.appendChild(b);root.appendChild(row)}$('pad-status').hidden=settingsTab!==4;$('settings-hint').textContent=settingsTab===0?'NEW GAMES ONLY':settingsTab===4?'LEGACY MAPPING: NONSTANDARD PADS':'CHANGES SAVE AUTOMATICALLY';markSettings();updatePadStatus()}
function openSettings(){if(!menuActive)return;settingsOpen=true;settingsTab=0;settingsFocus=0;renderSettings();syncSettingsPanel()}
function closeSettings(){settingsOpen=false;syncSettingsPanel();fit();markTitle()}

function syncGhostPanel(){document.body.classList.toggle('ghost-open',ghostOpen);$('ghost-panel').hidden=!ghostOpen}
function ghostButtons(){return [...GHOST_NAMES.map((_,i)=>$('ghost-choice-'+i)),...(ghostProfile.slot===4?[$('ghost-color'),$('ghost-pupil')]:[]),$('ghost-start'),$('ghost-back')]}
function markGhost(){let all=ghostButtons();ghostFocus=Math.min(ghostFocus,all.length-1);for(let i=0;i<all.length;i++){if(i===ghostFocus)all[i].dataset.nav='true';else delete all[i].dataset.nav}}
function navGhost(d){let a=ghostButtons();ghostFocus=(ghostFocus+d+a.length)%a.length;markGhost()}
function activateGhost(){ghostButtons()[ghostFocus]?.onclick?.()}
function drawGhostPreview(){let f=ghostFrame(settings.motion?Math.floor(ghostMenuTime*60/1000):0);for(let i=0;i<5;i++)paintGhost($('ghost-preview-'+i).getContext('2d'),i===4?7:i,3,f,ghostProfile)}
function renderGhost(){for(let i=0;i<5;i++)$('ghost-choice-'+i).setAttribute('aria-pressed',String(ghostProfile.slot===i));$('ghost-custom').hidden=ghostProfile.slot!==4;$('ghost-name').value=ghostProfile.name;$('ghost-color').textContent='BODY '+(CUSTOM_COLORS.indexOf(ghostProfile.color)+1)+' / '+CUSTOM_COLORS.length;$('ghost-color').style.borderColor=ghostProfile.color;$('ghost-pupil').textContent='EYES '+(PUPIL_COLORS.indexOf(ghostProfile.pupil)+1)+' / '+PUPIL_COLORS.length;drawGhostPreview();markGhost()}
function saveGhost(){ghostProfile=normalizeGhost(ghostProfile);write('maze-ghost-profile',JSON.stringify(ghostProfile));renderGhost()}
function openGhost(){if(!menuActive)return;ghostOpen=true;ghostFocus=ghostProfile.slot;ghostMenuTime=0;syncGhostPanel();renderGhost()}
function closeGhost(){ghostOpen=false;syncGhostPanel();fit();markTitle()}
$('ghost-mode').onclick=openGhost;$('ghost-back').onclick=closeGhost;$('ghost-start').onclick=()=>launch(ghostProfile);
for(let i=0;i<5;i++)$('ghost-choice-'+i).onclick=()=>{ghostProfile.slot=i;ghostFocus=i;saveGhost()};
$('ghost-color').onclick=()=>{ghostProfile.color=CUSTOM_COLORS[(CUSTOM_COLORS.indexOf(ghostProfile.color)+1)%CUSTOM_COLORS.length];saveGhost()};
$('ghost-pupil').onclick=()=>{ghostProfile.pupil=PUPIL_COLORS[(PUPIL_COLORS.indexOf(ghostProfile.pupil)+1)%PUPIL_COLORS.length];saveGhost()};
$('ghost-name').addEventListener('change',()=>{ghostProfile.name=$('ghost-name').value;saveGhost()});
$('settings').onclick=openSettings;$('settings-back').onclick=closeSettings;
$('settings-reset').onclick=()=>{settings=normalizeSettings({});write('maze-settings',JSON.stringify(settings));applySettings();renderSettings()};
$('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else $('fullscreen').textContent='Not supported'}catch{$('fullscreen').textContent='Unavailable'}};
document.addEventListener('fullscreenchange',()=>{$('fullscreen').textContent=document.fullscreenElement?'Exit fullscreen':'Fullscreen';fit()});
const themeButton=document.createElement('button');themeButton.id='theme-select';themeButton.textContent='THEMES';$('mode').after(themeButton);
const themeStyle=document.createElement('style');themeStyle.textContent=`
body[data-maze-theme]:not([data-maze-theme="classic"]){background:var(--theme-bg);color:var(--theme-hero)}
body[data-maze-theme]:not([data-maze-theme="classic"]) #screen{background:var(--theme-bg)}
body[data-maze-theme]:not([data-maze-theme="classic"]) button,body[data-maze-theme]:not([data-maze-theme="classic"]) .catalog-return{background:var(--theme-bg);border-color:var(--theme-wall);color:var(--theme-hero)}
body[data-maze-theme]:not([data-maze-theme="classic"]) #settings-panel,body[data-maze-theme]:not([data-maze-theme="classic"]) #ghost-panel{background:var(--theme-bg);border-color:var(--theme-wall)}
body[data-maze-theme]:not([data-maze-theme="classic"]) h1,body[data-maze-theme]:not([data-maze-theme="classic"]) h2{color:var(--theme-hero)!important}
body[data-maze-theme]:not([data-maze-theme="classic"]) #pad button,body[data-maze-theme]:not([data-maze-theme="classic"]) #pad i{background:var(--theme-bg);border-color:var(--theme-wall)}
body[data-maze-theme]:not([data-maze-theme="classic"]) #stick-art{filter:none}
body[data-maze-theme]:not([data-maze-theme="classic"]) #pad[data-active="0"] [data-dir="0"],body[data-maze-theme]:not([data-maze-theme="classic"]) #pad[data-active="1"] [data-dir="1"],body[data-maze-theme]:not([data-maze-theme="classic"]) #pad[data-active="2"] [data-dir="2"],body[data-maze-theme]:not([data-maze-theme="classic"]) #pad[data-active="3"] [data-dir="3"]{background:var(--theme-hero);border-color:var(--theme-hero);box-shadow:none}
body[data-maze-theme]:not([data-maze-theme="classic"]) #setting-tabs button[aria-pressed=true]{background:var(--theme-hero);color:var(--theme-bg);border-color:var(--theme-hero)}
body[data-maze-theme]:not([data-maze-theme="classic"]) #menu-help{color:var(--theme-accent)}
body[data-maze-theme]:not([data-maze-theme="classic"]) button[data-nav="true"],body[data-maze-theme]:not([data-maze-theme="classic"]) button:focus-visible{outline-color:var(--theme-hero)}
#theme-select{grid-column:1/-1;border-color:var(--theme-hero)}
#theme-dialog{box-sizing:border-box;background:#000;color:#fff;border:2px solid #3131ed;width:min(620px,calc(100vw - 16px));max-height:calc(100dvh - 16px);padding:10px;overflow:auto;font:12px/1.35 monospace;overscroll-behavior:contain}
#theme-dialog::backdrop{background:#000e}#theme-dialog header{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:0 0 8px;border-bottom:1px solid #2929ac}
#theme-dialog h2{color:#ff0!important;font-size:16px;margin:0;letter-spacing:.07em}
#theme-dialog button{background:#000!important;color:#fff!important;border:1px solid #3838bc!important;border-radius:0;min-height:36px;padding:5px;cursor:pointer;touch-action:manipulation;font:inherit}
#theme-dialog button:focus-visible{outline:2px solid #ff0!important;outline-offset:1px}
#theme-filters{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:3px;margin:7px 0}
#theme-filters button{font-size:10px;min-height:34px;padding:3px}
#theme-filters button[aria-pressed=true]{background:#21216b!important;color:#ff0!important;border-color:#ff0!important}
#theme-body{display:grid;grid-template-columns:minmax(100px, .75fr) minmax(0,1fr);gap:8px;align-items:stretch;min-height:0}
#theme-list{display:flex;flex-direction:column;gap:2px;overflow:auto;overscroll-behavior:contain;max-height:min(440px,48dvh);border:1px solid #212178;padding:3px;scrollbar-width:thin;scrollbar-color:#4444b1 #000}
#theme-list button{display:flex;justify-content:space-between;align-items:center;text-align:left;flex:none;gap:3px;padding:6px;min-height:36px;font-size:11px;border-color:transparent!important;white-space:normal}
#theme-list button[aria-pressed=true]{color:#ff0!important;background:#151542!important;border-color:#ff0!important}
#theme-list button small{font-size:9px;color:#b4b4ce;white-space:nowrap}
#theme-inspect{display:flex;flex-direction:column;align-items:center;gap:5px;min-width:0;justify-content:center}
#theme-preview{display:block;width:auto;height:auto;max-width:100%;max-height:min(360px,42dvh);image-rendering:pixelated;aspect-ratio:224/288;border:1px solid #3636a6}
#theme-name{font-size:12px;color:#ff0;text-align:center;margin:0;min-height:1.3em;overflow-wrap:anywhere}
#theme-current{font-size:10px;color:#b7b7d2;margin:5px 0}
#theme-actions{display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-top:7px}
#theme-apply{color:#ff0!important;border-color:#ff0!important}
#theme-dialog #theme-apply:disabled{opacity:.4}
#theme-hint{margin:5px 0 0;color:#8f8fb2;font-size:9px;text-align:center}
@media(max-height:440px) and (orientation:landscape){#theme-dialog{width:min(700px,calc(100vw - 16px));padding:6px}#theme-list{max-height:44dvh}#theme-preview{max-height:40dvh}#theme-dialog header{padding-bottom:3px}#theme-filters{margin:3px 0}#theme-filters button,#theme-dialog header button{min-height:26px}#theme-actions{margin-top:4px}#theme-hint{display:none}}
`;document.head.append(themeStyle);
const themeDialog=document.createElement('dialog');themeDialog.id='theme-dialog';themeDialog.setAttribute('aria-label','Select arcade theme');themeDialog.innerHTML='<header><h2>SELECT THEME</h2><button id="theme-close">BACK</button></header><div id="theme-filters" aria-label="Theme categories"></div><p id="theme-current"></p><div id="theme-body"><div id="theme-list" aria-label="Themes"></div><div id="theme-inspect"><canvas id="theme-preview" width="224" height="288" aria-label="Game preview"></canvas><p id="theme-name"></p></div></div><div id="theme-actions"><button id="theme-classic">CLASSIC</button><button id="theme-apply">APPLY THEME</button></div><p id="theme-hint">UP / DOWN: SELECT · LEFT / RIGHT: CATEGORY · A / ENTER: APPLY</p>';document.body.append(themeDialog);
const themeList=$('theme-list'),themeGroups=['Original','Calendar','Worlds','Homages'];let themeGroup='Original',candidate=theme;
const previews=new Map();
function buildThemePreview(t){if(previews.has(t.id))return previews.get(t.id);let cv=document.createElement('canvas');cv.width=224;cv.height=288;let ctx=cv.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.fillStyle=t.bg;ctx.fillRect(0,0,224,288);
 if(t.id==='classic'&&scene?.classicThumb)ctx.drawImage(scene.classicThumb,0,24);else{
 let map=levelRows(rows,t,1),maze=document.createElement('canvas');maze.width=224;maze.height=248;let mc=maze.getContext('2d');mazeArt(mc,t,map);ctx.drawImage(maze,0,24);
 const dot=document.createElement('canvas'),power=document.createElement('canvas');dot.width=dot.height=3;power.width=power.height=8;drawDot(dot.getContext('2d'),t);drawPower(power.getContext('2d'),t);for(let y=0;y<31;y++)for(let x=0;x<28;x++){if(map[y][x]==='.')ctx.drawImage(dot,x*8+3,y*8+27);else if(map[y][x]==='o')ctx.drawImage(power,x*8,y*8+24)}
 const sprite=document.createElement('canvas');sprite.width=sprite.height=16;const sc=sprite.getContext('2d');drawPlayer(sc,t,3,2);ctx.drawImage(sprite,104,200);for(let j=0;j<4;j++){drawEnemy(sc,t,j,3,0,ghostProfile);ctx.drawImage(sprite,80+j*16,128)}drawPlayer(sc,t,3,0);ctx.drawImage(sprite,16,272);ctx.drawImage(sprite,32,272);
 }word(ctx,'1UP',24,0,t.id==='classic'?'#fff':t.accent);word(ctx,'HIGH SCORE',72,0);word(ctx,'  000',8,8);word(ctx,'  000',88,8);previews.set(t.id,cv);return cv}
function showCandidate(t,focus=false){candidate=t;let cv=$('theme-preview'),ctx=cv.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.clearRect(0,0,224,288);ctx.drawImage(buildThemePreview(t),0,0);$('theme-name').textContent=t.name;$('theme-apply').disabled=t.id===theme.id;for(let b of themeList.querySelectorAll('button')){let selected=b.dataset.theme===t.id;b.setAttribute('aria-pressed',String(selected));if(selected&&focus){b.focus();b.scrollIntoView({block:'nearest'})}}}
function renderThemeList(focus=false){const filters=$('theme-filters');filters.replaceChildren();for(let group of themeGroups){let b=document.createElement('button');b.textContent={Original:'CLASSIC',Calendar:'HOLIDAYS',Worlds:'WORLDS',Homages:'HOMAGES'}[group];b.setAttribute('aria-pressed',String(group===themeGroup));b.onclick=()=>{themeGroup=group;renderThemeList(true)};filters.append(b)}
 const entries=THEMES.filter(t=>t.group===themeGroup);if(!entries.some(t=>t.id===candidate.id))candidate=entries.find(t=>t.id===theme.id)||entries[0];themeList.replaceChildren();$('theme-current').textContent='ACTIVE: '+theme.name+'  /  '+entries.length+' IN CATEGORY'+(run&&run.s.phase!=='over'?' / NEW RUN ON CHANGE':'');for(let t of entries){let b=document.createElement('button'),caption=document.createElement('span');caption.textContent=t.name.split(' (')[0];b.dataset.theme=t.id;b.append(caption);if(t.id===theme.id){let mark=document.createElement('small');mark.textContent='ON';b.append(mark)}b.onclick=()=>showCandidate(t);themeList.append(b)}showCandidate(candidate,focus)}
function cycleThemeGroup(delta){themeGroup=themeGroups[(themeGroups.indexOf(themeGroup)+delta+themeGroups.length)%themeGroups.length];renderThemeList(true)}
function moveThemeFocus(dir){if(dir===1||dir===3){cycleThemeGroup(dir===1?-1:1);return}let entries=THEMES.filter(t=>t.group===themeGroup),i=entries.findIndex(t=>t.id===candidate.id);showCandidate(entries[(i+(dir===0?-1:1)+entries.length)%entries.length],true)}
function applyCandidate(){if(candidate.id!==theme.id)setTheme(candidate);closeThemes()}
function themeCSS(){document.body.dataset.mazeTheme=theme.id;for(let [k,v] of [['bg',theme.bg],['wall',theme.wall],['hero',theme.hero],['accent',theme.accent]])document.body.style.setProperty('--theme-'+k,v)}
function setTheme(t){audio.stopAll();if(run&&run.s.phase!=='over'){run.s.phase='over';run.s.rows=rows;paused=false}theme=t;themeCSS();write('maze-theme',t.id);if(scene){textures(scene);scene.lastHud=null;scene.lastAtmos=null;scene.atmosLayer?.context.clearRect(0,0,224,248);drawTitle(scene,menuTime);fpRenderer?.reset()}syncMenu();labels();lastVisual='';updateControlFeedback()}
function closeThemes(){if(themeDialog.open)themeDialog.close();markTitle();themeButton.focus()}
themeDialog.addEventListener('cancel',e=>{e.preventDefault();closeThemes()});$('theme-close').onclick=closeThemes;$('theme-apply').onclick=applyCandidate;$('theme-classic').onclick=()=>{themeGroup='Original';candidate=THEMES[0];renderThemeList(true)};themeButton.onclick=()=>{if(!menuActive)return;themeGroup=theme.group;candidate=theme;themeDialog.showModal();renderThemeList(true)};themeCSS();
applySettings();
function fit(){
 const vv=window.visualViewport,w=Math.max(1,Math.floor(vv?.width||innerWidth)),h=Math.max(1,Math.floor(vv?.height||innerHeight)),body=document.body,wide=w>h&&h<650,land=!menuActive&&wide,fp=firstPerson&&!menuActive;
 body.classList.toggle('wide',wide);body.classList.toggle('land',land);
 body.style.setProperty('--vw',w+'px');body.style.setProperty('--vh',h+'px');
 const size={small:.82,normal:1,large:1.16}[settings.size]||1;
 const stickSize=Math.max(64,Math.floor(Math.min(land?w*.245:w*.54,land?h*.75:h*.29,220)*size));
 body.style.setProperty('--stick-size',stickSize+'px');body.style.setProperty('--rail-size',Math.round(Math.min(144,Math.max(92,w*.17)))+'px');
 const stage=$('stage'),screen=$('screen'),bw=fp?FP_W:224,bh=fp?FP_H:288;
 if(!stage.clientWidth||!stage.clientHeight)return;
 const border=fp?2:0,scale=Math.max(.01,Math.min((stage.clientWidth-border)/bw,(stage.clientHeight-border)/bh));
 screen.style.width=Math.floor(bw*scale+border)+'px';screen.style.height=Math.floor(bh*scale+border)+'px';
 const canvas=$('board').querySelector('canvas');if(canvas){canvas.style.width='100%';canvas.style.height='100%';canvas.style.margin='0'}
}
new Phaser.Game({type:Phaser.CANVAS,parent:'board',width:224,height:288,pixelArt:true,roundPixels:true,antialias:false,backgroundColor:'#000',scene:Arcade,scale:{mode:Phaser.Scale.NONE},fps:{target:60},callbacks:{postBoot:()=>{fit();requestAnimationFrame(fit)}}});window.addEventListener('resize',fit);window.visualViewport?.addEventListener('resize',fit);if(typeof ResizeObserver!=='undefined'){const ro=new ResizeObserver(()=>fit());ro.observe($('stage'))}fit();labels();
