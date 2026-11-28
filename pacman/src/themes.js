// Original bitmap theme packs; all coordinates stay on the existing gameplay grid.
// Art and musical motifs are authored here, not extracted from commercial games.
const spec = [
['classic','Classic','Original','#000000','#2121ff','#ffff00','#ffb897','arc','orb','ghost','dot',0,0],
['newyear','New Year','Calendar','#111025','#8674ce','#ffe48c','#ffffff','star','star','clock','spark',2,12],
['mlk','MLK Day','Calendar','#171922','#8d734d','#e9d7a0','#ffffff','stone','dove','lantern','spark',2,-2],
['lunar','Lunar New Year','Calendar','#290b15','#aa352b','#ffd067','#ff9b49','tile','dragon','lantern','coin',1,5],
['valentine','Valentine’s Day','Calendar','#300e27','#b52e61','#ff9aaa','#ffdae6','heart','heart','rose','heart',2,3],
['carnival','Carnival / Mardi Gras','Calendar','#261339','#9751c5','#ffdc4c','#50d88c','star','mask','crown','coin',1,7],
['stpatrick','St. Patrick’s Day','Calendar','#10271a','#3b9856','#a9e460','#ffda6b','leaf','clover','hat','coin',2,0],
['holi','Holi','Calendar','#272033','#c64dc2','#ffcf60','#5de9d8','confetti','flower','mask','spark',1,4],
['ramadan','Ramadan','Calendar','#101e35','#367b96','#ffe0a2','#acd7d2','tile','moon','lantern','star',2,-3],
['eid','Eid','Calendar','#163a32','#518e78','#f6df94','#e2f4df','tile','star','lantern','coin',2,2],
['spring','Spring / Easter','Calendar','#34394b','#b997d3','#fff1b7','#fbb4c9','flower','rabbit','egg','flower',2,5],
['420','420 / Greenhouse','Calendar','#152416','#527d39','#b7db60','#e4be79','leaf','leaf','mushroom','leaf',3,-5],
['earth','Earth Day','Calendar','#142a2c','#407b60','#8ee0af','#b0dfff','leaf','earth','flower','leaf',2,1],
['cincodemayo','Cinco de Mayo','Calendar','#332019','#d36c36','#f6da85','#7fe0ac','tile','flower','sun','star',1,5],
['memorial','Memorial Day','Calendar','#17232e','#657d9b','#f2eddf','#de8b89','stone','star','lantern','spark',2,-4],
['pride','Pride','Calendar','#22182d','#a35fc9','#fff0ac','#8bdefa','rainbow','heart','star','spark',1,7],
['juneteenth','Juneteenth','Calendar','#211a28','#cc4b48','#fff3dc','#7db5ea','star','star','lantern','spark',2,3],
['july4','Independence Day','Calendar','#111e3c','#3c69ae','#f1f2fc','#f87379','star','rocket','star','spark',1,6],
['labor','Labor Day','Calendar','#292825','#9a815c','#ffcf73','#e5a955','metal','gear','helmet','coin',0,-3],
['midautumn','Mid-Autumn Festival','Calendar','#222039','#876293','#ffd88a','#e7b7a5','tile','moon','rabbit','coin',2,2],
['halloween','Halloween','Calendar','#20142d','#784597','#ff9d38','#ebd5a4','stone','pumpkin','skull','star',3,-6],
['diwali','Diwali','Calendar','#311c2e','#ad6355','#ffe17f','#f99458','tile','lantern','flower','spark',2,5],
['daydead','Día de Muertos','Calendar','#25172c','#d55c95','#ffdc68','#70d6ce','flower','skull','flower','flower',1,2],
['veterans','Veterans Day','Calendar','#1c252b','#6a8066','#ded4ad','#b2cfda','stone','star','helmet','coin',2,-4],
['thanksgiving','Thanksgiving','Calendar','#301e18','#aa623b','#ffcf73','#e6a35b','leaf','turkey','pumpkin','leaf',2,-2],
['hanukkah','Hanukkah','Calendar','#142643','#527ccc','#f8eec8','#aedaff','tile','star','lantern','coin',2,2],
['christmas','Christmas','Calendar','#142b29','#a63b4a','#f6e6aa','#a8dcb2','snow','tree','gift','star',2,4],
['kwanzaa','Kwanzaa','Calendar','#261f1a','#b34c44','#f2c573','#a0ca77','tile','lantern','star','spark',1,-1],
['winter','Winter Solstice','Calendar','#17283b','#769db6','#e1f5ff','#a7d6e9','snow','snow','moon','star',2,-5],
['steam','Steampunk','Worlds','#251d19','#9e7443','#f0c77e','#c9a879','metal','gear','helmet','coin',0,-5],
['cyber','Cyberpunk','Worlds','#0b132a','#167a9d','#ff68cf','#63f5df','circuit','helmet','robot','spark',1,-3],
['psy','Psychedelic','Worlds','#251343','#db55c7','#faff85','#63f1c0','rainbow','eye','mushroom','flower',3,8],
['vapor','Vaporwave','Worlds','#281c46','#bb79ba','#8ff6e9','#f5b4dd','grid','sun','mask','spark',2,-4],
['ocean','Deep Sea','Worlds','#092332','#216a80','#7cf4da','#add4dd','wave','fish','jelly','spark',2,-7],
['space','Cosmic Observatory','Worlds','#11152d','#616bb9','#fae7a3','#a6bafa','star','rocket','alien','star',1,-2],
['gothic','Gothic Crypt','Worlds','#221922','#77616b','#e5e0d2','#ce8f80','stone','bat','skull','coin',3,-8],
['candy','Candyland','Worlds','#3c2943','#d687bd','#ffe9a4','#b9f2d1','heart','candy','jelly','heart',2,8],
['western','Wild West','Worlds','#352519','#a66a40','#ffe0a0','#dfb77b','stone','hat','skull','coin',0,-2],
['forest','Enchanted Forest','Worlds','#192c26','#5c8c66','#dceca3','#b6e0c0','leaf','mushroom','rabbit','leaf',2,-4],
['noir','Film Noir','Worlds','#1d2025','#858a96','#f1e9d8','#c8c8c8','grid','hat','mask','coin',0,-7],
['dragon','Dragon Aura (DBZ homage)','Homages','#272044','#ba713e','#ffd75c','#83e5ff','circuit','aura','alien','coin',1,7],
['ninja','Hidden Leaf (Naruto homage)','Homages','#242b24','#a67b40','#ff9d47','#9edb85','leaf','ninja','mask','leaf',1,2],
['witch','Magical Labyrinth (Madoka homage)','Homages','#38233f','#b56a9e','#ffc8ee','#e7d3ff','heart','ribbon','eye','star',2,5],
['tiny','Tiny Friends (Chiikawa homage)','Homages','#514451','#d5a4bc','#fff3ed','#bce7dd','flower','rabbit','cat','flower',2,9],
['alien','Alien Dial (Ben 10 homage)','Homages','#182824','#407d50','#a2ff4f','#d4f6ab','circuit','dial','alien','spark',1,-4],
['plumber','Mushroom Kingdom (Mario homage)','Homages','#263a50','#b65b37','#ff6b57','#ffe27b','brick','cap','mushroom','coin',1,4],
['speed','Blue Blur (Sonic homage)','Homages','#223c52','#5b9a55','#6ba9ff','#ffe373','checker','quill','robot','ring',1,9],
];
const patterns={
orb:['..####..','.######.','########','########','########','########','.######.','..####..'],
star:['...##...','...##...','########','.######.','..####..','.######.','.##..##.','.#....#.'],
spark:['...##...','...##...','..####..','########','########','..####..','...##...','...##...'],
heart:['.##..##.','########','########','########','.######.','..####..','...##...','........'],
flower:['...##...','.##..##.','########','..####..','########','.##..##.','...##...','........'],
leaf:['.....###','...#####','..######','.######.','######..','#####...','..##....','.##.....'],
clover:['.##..##.','########','.######.','..####..','.######.','########','.##..##.','...##...'],
moon:['...####.','..###...','.###....','###.....','###.....','.###....','..###...','...####.'],
lantern:['...##...','..####..','.######.','.#.##.#.','.#.##.#.','.######.','..####..','...##...'],
coin:['..####..','.######.','###..###','##.##.##','##.##.##','###..###','.######.','..####..'],
ring:['..####..','.##..##.','##....##','##....##','##....##','##....##','.##..##.','..####..'],
clock:['..####..','.######.','###.####','###.####','###...##','########','.######.','..####..'],
mask:['.##..##.','########','########','##.##.##','########','.######.','..####..','...##...'],
crown:['#..##..#','##.##.##','########','########','.######.','.######.','........','........'],
hat:['..####..','..####..','..####..','.######.','########','..####..','...##...','........'],
dragon:['#.....#.','##...##.','.######.','########','##.##.##','.######.','...####.','..###...'],
rabbit:['.#....#.','.##..##.','.##..##.','..####..','.######.','##.##.##','########','.######.'],
egg:['...##...','..####..','.######.','.######.','########','########','.######.','..####..'],
mushroom:['..####..','.######.','##.##.##','########','########','..####..','..####..','..####..'],
earth:['..####..','.##..##.','###..###','####.###','##...###','###..###','.######.','..####..'],
sun:['#..##..#','.######.','########','########','########','########','.######.','#..##..#'],
rocket:['...##...','..####..','..####..','..#..#..','..####..','.######.','###..###','...##...'],
gear:['..####..','##.##.##','########','##....##','##....##','########','##.##.##','..####..'],
helmet:['..####..','.######.','########','##....##','##....##','########','.######.','..####..'],
pumpkin:['...##...','.######.','########','##.##.##','########','##....##','.######.','..####..'],
skull:['..####..','.######.','########','##..#.##','########','.######.','..####..','..#.#...'],
turkey:['#..##..#','##.##.##','########','.######.','..####..','...###..','..####..','...#.#..'],
tree:['...##...','..####..','...##...','.######.','..####..','########','...##...','...##...'],
gift:['.#....#.','..####..','########','########','##.##.##','##.##.##','########','########'],
snow:['#..##..#','.######.','..####..','########','########','..####..','.######.','#..##..#'],
robot:['...##...','.######.','########','##.##.##','########','##....##','.######.','.#....#.'],
eye:['..####..','.######.','##....##','##.##.##','##.##.##','##....##','.######.','..####..'],
fish:['......#.','..###.#.','.######.','########','##.#####','.######.','..###.#.','......#.'],
jelly:['..####..','.######.','########','########','##.##.##','########','.#.#.#..','.#.#.#..'],
alien:['#......#','.#....#.','..####..','.######.','##.##.##','########','.######.','..#..#..'],
bat:['#......#','##....##','###..###','########','.######.','..####..','...##...','........'],
candy:['#......#','##.##.##','.######.','..####..','..####..','.######.','##.##.##','#......#'],
dove:['......#.','.....##.','#...###.','##.####.','#######.','.#####..','..###...','.#......'],
rose:['..####..','.######.','###..###','.######.','..####..','...##...','.####...','...##...'],
aura:['..#..#..','.##.###.','########','..####..','.######.','..####..','.######.','..#..#..'],
ninja:['..####..','.######.','########','##....##','########','..####..','.######.','..#..#..'],
ribbon:['##....##','###..###','########','.######.','...##...','..####..','..#..#..','.#....#.'],
cat:['##....##','###..###','########','########','##.##.##','########','.######.','..####..'],
dial:['..####..','.######.','##....##','###..###','###..###','##....##','.######.','..####..'],
cap:['..####..','.######.','########','########','..####..','..####..','.######.','..#..#..'],
quill:['#..##...','##.###..','#######.','.#######','########','.######.','..####..','..#..#..'],
ghost:['..####..','.######.','########','##.##.##','########','########','##.##.##','#..##..#'],
dot:['........','........','........','...##...','...##...','........','........','........']
};
export const THEMES=spec.map(([id,name,group,bg,wall,hero,accent,style,player,enemy,item,voice,key],i)=>({id,name,group,bg,wall,hero,accent,style,player,enemy,item,voice,key,i}));
const DIRECTIONS={"420":{"roster":["mushroom","leaf","flower","eye"],"ornament":"leaf","bonus":"mushroom","effect":"leaves","genre":"dub"},"newyear":{"roster":["clock","rocket","star","mask"],"ornament":"spark","bonus":"clock","effect":"confetti","genre":"festival"},"mlk":{"roster":["lantern","dove","star","flower"],"ornament":"dove","bonus":"flower","effect":"glimmer","genre":"soul"},"lunar":{"roster":["lantern","dragon","coin","mask"],"ornament":"lantern","bonus":"gift","effect":"lantern","genre":"festival"},"valentine":{"roster":["rose","heart","ribbon","cat"],"ornament":"rose","bonus":"candy","effect":"petals","genre":"waltz"},"carnival":{"roster":["crown","mask","star","lantern"],"ornament":"mask","bonus":"crown","effect":"confetti","genre":"brass"},"stpatrick":{"roster":["hat","clover","coin","mushroom"],"ornament":"clover","bonus":"coin","effect":"leaves","genre":"jig"},"holi":{"roster":["mask","flower","star","sun"],"ornament":"flower","bonus":"candy","effect":"confetti","genre":"festival"},"ramadan":{"roster":["lantern","moon","star","dove"],"ornament":"moon","bonus":"lantern","effect":"glimmer","genre":"night"},"eid":{"roster":["lantern","crown","flower","star"],"ornament":"star","bonus":"gift","effect":"lantern","genre":"festival"},"spring":{"roster":["egg","rabbit","flower","cat"],"ornament":"egg","bonus":"candy","effect":"petals","genre":"pastoral"},"earth":{"roster":["flower","earth","fish","dove"],"ornament":"earth","bonus":"leaf","effect":"leaves","genre":"pastoral"},"cincodemayo":{"roster":["sun","flower","mask","hat"],"ornament":"sun","bonus":"candy","effect":"confetti","genre":"brass"},"memorial":{"roster":["lantern","star","dove","rose"],"ornament":"star","bonus":"flower","effect":"petals","genre":"solemn"},"pride":{"roster":["star","heart","ribbon","crown"],"ornament":"heart","bonus":"candy","effect":"confetti","genre":"dance"},"juneteenth":{"roster":["lantern","star","dove","crown"],"ornament":"star","bonus":"flower","effect":"glimmer","genre":"soul"},"july4":{"roster":["star","rocket","clock","lantern"],"ornament":"rocket","bonus":"star","effect":"fireworks","genre":"brass"},"labor":{"roster":["helmet","gear","robot","clock"],"ornament":"gear","bonus":"helmet","effect":"sparks","genre":"industrial"},"midautumn":{"roster":["rabbit","moon","lantern","star"],"ornament":"moon","bonus":"egg","effect":"lantern","genre":"night"},"halloween":{"roster":["skull","bat","pumpkin","eye"],"ornament":"skull","bonus":"candy","effect":"fog","genre":"horror"},"diwali":{"roster":["flower","lantern","sun","star"],"ornament":"lantern","bonus":"gift","effect":"lantern","genre":"festival"},"daydead":{"roster":["flower","skull","rose","crown"],"ornament":"skull","bonus":"flower","effect":"petals","genre":"brass"},"veterans":{"roster":["helmet","star","dove","lantern"],"ornament":"star","bonus":"flower","effect":"glimmer","genre":"solemn"},"thanksgiving":{"roster":["pumpkin","turkey","leaf","hat"],"ornament":"pumpkin","bonus":"turkey","effect":"leaves","genre":"pastoral"},"hanukkah":{"roster":["lantern","star","gift","coin"],"ornament":"star","bonus":"gift","effect":"glimmer","genre":"waltz"},"christmas":{"roster":["gift","tree","snow","hat"],"ornament":"snow","bonus":"gift","effect":"snow","genre":"bells"},"kwanzaa":{"roster":["star","lantern","flower","leaf"],"ornament":"lantern","bonus":"candy","effect":"glimmer","genre":"soul"},"winter":{"roster":["moon","snow","star","rabbit"],"ornament":"snow","bonus":"star","effect":"snow","genre":"night"},"steam":{"roster":["helmet","gear","clock","robot"],"ornament":"gear","bonus":"clock","effect":"steam","genre":"industrial"},"cyber":{"roster":["robot","dial","helmet","eye"],"ornament":"dial","bonus":"gear","effect":"rain","genre":"electro"},"psy":{"roster":["mushroom","eye","flower","moon"],"ornament":"eye","bonus":"candy","effect":"trails","genre":"dub"},"vapor":{"roster":["mask","sun","clock","star"],"ornament":"sun","bonus":"coin","effect":"scan","genre":"electro"},"ocean":{"roster":["jelly","fish","eye","alien"],"ornament":"fish","bonus":"earth","effect":"bubbles","genre":"ambient"},"space":{"roster":["alien","rocket","moon","robot"],"ornament":"rocket","bonus":"earth","effect":"glimmer","genre":"ambient"},"gothic":{"roster":["skull","bat","eye","lantern"],"ornament":"bat","bonus":"moon","effect":"fog","genre":"horror"},"candy":{"roster":["jelly","candy","heart","egg"],"ornament":"candy","bonus":"candy","effect":"confetti","genre":"jig"},"western":{"roster":["skull","hat","gear","star"],"ornament":"hat","bonus":"coin","effect":"dust","genre":"western"},"forest":{"roster":["rabbit","mushroom","flower","bat"],"ornament":"mushroom","bonus":"leaf","effect":"leaves","genre":"pastoral"},"noir":{"roster":["mask","hat","clock","eye"],"ornament":"clock","bonus":"coin","effect":"rain","genre":"jazz"},"dragon":{"roster":["alien","aura","helmet","dragon"],"ornament":"aura","bonus":"orb","effect":"sparks","genre":"battle"},"ninja":{"roster":["mask","ninja","bat","dragon"],"ornament":"ninja","bonus":"leaf","effect":"leaves","genre":"battle"},"witch":{"roster":["eye","ribbon","mask","rose"],"ornament":"ribbon","bonus":"star","effect":"trails","genre":"waltz"},"tiny":{"roster":["cat","rabbit","egg","flower"],"ornament":"cat","bonus":"candy","effect":"petals","genre":"jig"},"alien":{"roster":["alien","robot","dial","eye"],"ornament":"dial","bonus":"dial","effect":"sparks","genre":"electro"},"plumber":{"roster":["mushroom","egg","cap","star"],"ornament":"mushroom","bonus":"coin","effect":"glimmer","genre":"jig"},"speed":{"roster":["robot","gear","rocket","helmet"],"ornament":"ring","bonus":"ring","effect":"sparks","genre":"dance"}};
const luminance=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
export function contrast(a,b){let x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
function readable(col,bg,ratio=3.5){for(let i=0;i<16&&contrast(col,bg)<ratio;i++)col=mix(col,'#ffffff',.12);return col}
for(const t of THEMES){if(t.id==='classic')continue;Object.assign(t,DIRECTIONS[t.id]);t.wall=readable(t.wall,mix(t.bg,t.wall,.07),3.7);t.hero=readable(t.hero,mix(t.bg,t.wall,.07),4);t.accent=readable(t.accent,mix(t.bg,t.wall,.07),4)}
export const getTheme=id=>THEMES.find(t=>t.id===id)||THEMES[0];
export const rainbow=['#f45f6b','#ffac55','#f5dd66','#65d59a','#69a8ef','#ba83e6'];
export function mix(a,b,t){let n=x=>parseInt(x.slice(1),16);let A=n(a),B=n(b);return '#'+[16,8,0].map(s=>Math.round((A>>s&255)*(1-t)+(B>>s&255)*t).toString(16).padStart(2,'0')).join('')}
export function glyph(c,name,x,y,size,col,detail,dir=3,frame=0){let rows=patterns[name]||patterns.star,step=size/8;for(let v=0;v<8;v++)for(let u=0;u<8;u++){if(rows[v][u]!== '#')continue;let X=dir===1?7-u:u;let color=(v===0||u===0)?mix(col,'#ffffff',.26):v>=6?mix(col,'#000000',.23):col;if(detail&&(v===3||v===4)&&(u===2||u===5)&&name!=='ring')color=detail;c.fillStyle=color;c.fillRect(Math.round(x+X*step),Math.round(y+v*step+(frame&&v>=6?1:0)),Math.ceil(step),Math.ceil(step));}}
export function enemyColor(t,i){let col=i===0?mix(t.hero,'#ff4545',.65):i===1?mix(t.accent,'#f794e9',.65):i===2?mix(t.wall,'#63e9ef',.7):mix(t.hero,'#ff9a46',.55);return t.id==='classic'?col:readable(col,mix(t.bg,t.wall,.07),4)}
function motif(c,t,x,y,w,h){let a=mix(t.bg,t.wall,.36),b=mix(t.bg,t.wall,.6);c.fillStyle=a;c.fillRect(x,y,w,h);c.fillStyle=b;
switch(t.style){
case 'brick':case 'stone':c.fillRect(x,y,w,1);c.fillRect(x+((y/8|0)%2)*3+2,y,1,h);break;
case 'metal':c.fillRect(x,y,w,1);c.fillRect(x+1,y+1,1,1);c.fillRect(x+w-2,y+h-2,1,1);break;
case 'circuit':c.fillRect(x+2,y,1,h);c.fillRect(x+2,y+3,w-2,1);c.fillStyle=t.accent;c.fillRect(x+2,y+3,1,1);break;
case 'rainbow':c.fillStyle=rainbow[((x/8|0)+(y/8|0))%6];c.fillRect(x,y,w,2);c.fillRect(x,y,2,h);break;
case 'grid':case 'checker':c.fillStyle=mix(a,t.wall,((x/8+y/8)&1)?.48:.15);c.fillRect(x,y,w,h);c.fillStyle=b;c.fillRect(x,y,w,1);break;
case 'wave':c.fillRect(x,y+2,w,1);c.fillRect(x+2,y+4,w-2,1);break;
default:{let icon={star:'star',leaf:'leaf',flower:'flower',heart:'heart',snow:'snow',confetti:'spark',tile:'ring'}[t.style]||'ring';glyph(c,icon,x+1,y+1,6,b,null);break;}
}}
export function mazeArt(c,t,rows){c.fillStyle=t.bg;c.fillRect(0,0,224,248);for(let y=0;y<31;y++)for(let x=0;x<28;x++){let X=x*8,Y=y*8;if(rows[y][x]==='#'){motif(c,t,X,Y,8,8);c.fillStyle=t.style==='rainbow'?rainbow[(x+y)%6]:t.wall;for(let [dx,dy,rx,ry,w,h] of [[0,-1,0,0,8,1],[0,1,0,7,8,1],[-1,0,0,0,1,8],[1,0,7,0,1,8]])if(rows[y+dy]?.[x+dx]!=='#')c.fillRect(X+rx,Y+ry,w,h)}else{c.fillStyle=mix(t.bg,t.wall,((x+y)%2)?0.07:0.03);c.fillRect(X,Y,8,8);if((x*17+y*31+t.i)%13===0){c.fillStyle=mix(t.bg,t.accent,.2);c.fillRect(X+6,Y+6,1,1)}}}c.fillStyle=t.accent;c.fillRect(104,99,16,2)}
export function drawPlayer(c,t,d,f){c.clearRect(0,0,16,16);glyph(c,t.player,0,0,16,t.hero,mix(t.bg,'#000000',.5),d,f===2?1:0);let dx=[0,-1,0,1][d],dy=[-1,0,1,0][d];c.fillStyle=t.accent;c.fillRect(7+dx*5,7+dy*5,2,2);if(f){c.clearRect(7+dx*7,7+dy*7,dx?2:3,dy?2:3)}}
export function drawEnemy(c,t,id,d,f,profile){c.clearRect(0,0,16,16);let col=id===7?profile.color:id===4?'#455ef1':id===6?'#f7f4ff':enemyColor(t,id%4);if(id!==5)glyph(c,id===4||id===6?'ghost':t.roster?.[id%4]||t.enemy,0,0,16,col,mix(col,'#000000',.7),d,f);let dx=[0,-1,0,1][d],dy=[-1,0,1,0][d];for(let x of [4,10]){c.fillStyle=id===4?t.accent:'#fff';c.fillRect(x-1,5,4,4);c.fillStyle=id===7?profile.pupil:'#192033';c.fillRect(x+dx,6+dy,2,2)}if(id===4||id===6){c.fillStyle=col;c.fillRect(2,11,12,2);c.fillStyle=t.accent;c.fillRect(4,11,2,1);c.fillRect(8,11,2,1)}}
export function applyTextureArt(sc,t,rows,profile){if(t.id==='classic')return;const edit=(k,draw)=>{let tex=sc.textures.get(k),c=tex.context;c.clearRect(0,0,c.canvas.width,c.canvas.height);draw(c);tex.refresh()};edit('maze',c=>{mazeArt(c,t,rows);for(let y=1;y<30;y++)for(let x=1;x<27;x++)if(rows[y][x]==='#'&&rows[y][x+1]==='#'&&rows[y+1][x]==='#'&&rows[y+1][x+1]==='#'&&(x*7+y*13+t.i)%9===0){glyph(c,t.ornament,x*8+2,y*8+2,12,mix(t.wall,t.accent,.28),t.bg)}});for(let d=0;d<4;d++){for(let f=0;f<3;f++)edit('p'+d+f,c=>drawPlayer(c,t,d,f));for(let id=0;id<8;id++)for(let f=0;f<2;f++)edit('g'+id+d+f,c=>drawEnemy(c,t,id,d,f,profile))}for(let f=0;f<13;f++)edit('death'+f,c=>{for(let j=0;j<8;j++){let a=j*Math.PI/4+t.i*.17,r=2+f*.65;c.fillStyle=j%2?t.hero:t.accent;let x=8+Math.cos(a)*r,y=8+Math.sin(a)*r;c.fillRect(x|0,y|0,f<7?2:1,f<7?2:1)}});edit('dot',c=>{c.fillStyle=t.accent;c.fillRect(0,0,2,2)});edit('power',c=>glyph(c,t.item,0,0,8,t.hero,null));for(let f=0;f<6;f++)edit('fruit'+f,c=>glyph(c,[t.bonus,t.ornament,t.item,t.player,t.roster[2],t.roster[3]][f],0,0,16,f%2?t.accent:t.hero,null))}
export function preview(c,t){c.fillStyle=t.bg;c.fillRect(0,0,80,48);for(let x=0;x<10;x++)for(let y=0;y<6;y++)if(y===0||y===5||x===0||x===9||y===2&&x>=3&&x<=6)motif(c,t,x*8,y*8,8,8);for(let x=10;x<70;x+=8){c.fillStyle=t.accent;c.fillRect(x,36,2,2)}glyph(c,t.player,10,12,16,t.hero,t.bg);glyph(c,t.roster?.[0]||t.enemy,54,12,16,enemyColor(t,0),t.bg);glyph(c,t.item,36,31,8,t.accent,null)}
// Independent original cue composition, with instrumentation, rhythm and intervals per pack.
const GENRES={festival:[132,4,[0,2,4,7,9],1,0],soul:[96,4,[0,3,5,7,10],4,1],waltz:[118,3,[0,2,4,7,11],2,1],brass:[124,4,[0,2,4,5,7,9],5,1],jig:[144,6,[0,2,4,5,7,9],3,2],night:[76,4,[0,2,3,7,10],2,0],pastoral:[94,3,[0,2,4,7,9],3,0],dub:[80,4,[0,3,5,7,10],6,2],solemn:[68,4,[0,2,4,7,9],2,0],dance:[138,4,[0,2,3,7,10],1,2],industrial:[110,4,[0,1,3,6,8],5,2],horror:[84,5,[0,1,3,6,8],7,0],bells:[120,3,[0,2,4,7,9,11],2,1],electro:[128,4,[0,2,3,5,7,10],1,2],ambient:[62,4,[0,2,5,7,11],0,0],western:[116,4,[0,2,4,7,10],3,1],jazz:[104,4,[0,3,5,6,7,10],4,1],battle:[150,4,[0,2,3,5,7,8,10],5,2]};
const CUES={dot1:[.085,[12,17,22]],dot2:[.10,[19,12,7]],power:[.30,[-8,-1,7,16]],ghost:[.36,[0,7,12,19,24]],fruit:[.44,[12,16,19,16,24]],extra:[.67,[0,4,7,12,16,19]],death:[1.12,[12,7,2,-4,-9,-16]],'skid-turn':[.075,[-8,-15]],'skid-reverse':[.14,[-4,-12,-22]],eyes:[.40,[12,19,24,19]],fright:[.84,[-15,-13,-15,-10]]};
function voice(a,v){let s=Math.sin(a);switch(v){case 0:return .85*s+.1*Math.sin(a*2.01);case 1:return Math.tanh(2.4*s)*.65;case 2:return .52*s+.22*Math.sin(a*2.76)+.1*Math.sin(a*5.41);case 3:return .75*s+.18*Math.sin(a*2)+.07*Math.sin(a*4);case 4:return .66*s+.22*Math.sin(a*3)+.08*Math.sin(a*5);case 5:return .48*s+.25*Math.sin(a*2)+.16*Math.sin(a*3)+.08*Math.sin(a*5);case 6:return .85*s+.12*Math.sin(a*2);default:return .55*s+.25*Math.sin(a*1.49)+.14*Math.sin(a*4.07)}}
export function themePCM(t,key,rate){let [bpm,meter,scale,instrument,drums]=GENRES[t.genre]||GENRES.festival;let root=57+t.key,score=key==='intro'||key==='intermission',siren=/^siren[1-5]$/.test(key),stage=siren?+key.slice(-1):0,cue=CUES[key]||CUES.dot1,beat=60/bpm,step=beat/2,duration=score?step*(key==='intro'?meter*4:meter*2):siren?1.02-stage*.105:cue[0],N=Math.round(rate*duration),out=new Float32Array(N);let phase=0,bass=0,harm=0,seed=(t.i+1)*17291,notes=Array.from({length:32},(_,j)=>scale[(j*(1+t.i%3)+Math.floor(j/meter)+t.i+(key==='intermission'?2:0))%scale.length]+(j%meter===meter-1?12:0));for(let i=0;i<N;i++){let time=i/rate,n,u,env,fx=0;if(score){let k=Math.floor(time/step);u=time/step-k;n=root+notes[k%notes.length];env=Math.min(1,u*20)*Math.pow(1-u,instrument===2?2.8:.75);let bar=Math.floor(time/(beat*meter));let chord=[0,5,7,0][bar%4];bass+=440*2**((root-17+chord-69)/12)/rate;harm+=440*2**((root+chord+scale[2]-69)/12)/rate;let b=time/beat%1;fx=.075*voice(2*Math.PI*bass,6)*Math.pow(1-b,.9)+.035*voice(2*Math.PI*harm,0);if(drums){seed=(Math.imul(seed,1664525)+1013904223)>>>0;fx+=(seed/2147483648-1)*.055*Math.exp(-b*(drums===2?28:42));if(drums===2)fx+=.065*Math.sin(2*Math.PI*(58*b*beat-18*b*b))*Math.exp(-b*13)}}else if(siren){u=time/duration;n=root-16+stage*2+7*(1-Math.abs(2*u-1));env=.7-.12*Math.cos(u*Math.PI*2)}else{let k=Math.min(cue[1].length-1,Math.floor(time/duration*cue[1].length));u=(time/duration*cue[1].length)%1;n=root+cue[1][k];env=Math.min(1,u*18)*Math.pow(1-u,key==='death'?.6:1.2);if(key.startsWith('skid')){seed=(Math.imul(seed,1664525)+1013904223)>>>0;fx=(seed/2147483648-1)*.10*Math.pow(1-time/duration,2)}}phase+=440*2**((n-69)/12)/rate;let fade=Math.min(1,i/(rate*.008),(N-i)/(rate*.012));out[i]=(.23*voice(2*Math.PI*phase,instrument)*env+fx)*fade}return out}
export function validateThemes(){const ids=new Set();for(const t of THEMES){if((t.id!=='classic'&&(!t.roster||new Set(t.roster).size!==4||!t.roster.every(x=>patterns[x])||!patterns[t.ornament]||!patterns[t.bonus]))||ids.has(t.id)||!patterns[t.player]||!patterns[t.enemy]||!patterns[t.item]||![t.bg,t.wall,t.hero,t.accent].every(x=>/^#[0-9a-f]{6}$/i.test(x)))throw Error('Invalid theme '+t.id);ids.add(t.id)}for(const [id,p] of Object.entries(patterns))if(p.length!==8||p.some(r=>r.length!==8))throw Error('Invalid pixel glyph '+id);return ids.size}
validateThemes();

export function atmosphere(c,t,rows,frame){if(t.id==='classic')return;let n=t.effect==='rain'?28:18;for(let i=0;i<n;i++){let a=(i*53+t.i*19)%224,b=(i*79+t.i*13)%248,vel=1+i%3,x=a,y=b;switch(t.effect){case 'rain':x=(a+frame*.2*vel)%224;y=(b+frame*.9*vel)%248;break;case 'snow':case 'petals':case 'leaves':x=(a+Math.sin(frame*.025+i)*7+224)%224;y=(b+frame*.16*vel)%248;break;case 'steam':case 'bubbles':x=(a+Math.sin(frame*.04+i)*3+224)%224;y=(b-frame*.25*vel%248+248)%248;break;case 'fog':case 'dust':x=(a+frame*.22*vel)%224;break;default:x=(a+Math.sin(frame*.03+i)*5+224)%224;y=(b+Math.cos(frame*.025+i)*5+248)%248}if(rows[y>>3]?.[x>>3]!=='#')continue;c.globalAlpha=.19+.16*(1+Math.sin(frame*.07+i));c.fillStyle=t.effect==='snow'||t.effect==='rain'?'#e8f2ff':t.accent;if(t.effect==='rain')c.fillRect(x|0,y|0,1,3);else if(t.effect==='fog'||t.effect==='steam')c.fillRect(x|0,y|0,4,1);else if(t.effect==='fireworks'||t.effect==='sparks'){c.fillRect(x|0,y|0,3,1);c.fillRect((x|0)+1,(y|0)-1,1,3)}else c.fillRect(x|0,y|0,1+(i%3===0?1:0),1)}c.globalAlpha=1}
