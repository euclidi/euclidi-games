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
for(const t of THEMES){if(t.id==='classic')continue;Object.assign(t,DIRECTIONS[t.id]);t.bg=mix('#000000',t.bg,.32);t.wall=readable(t.wall,mix(t.bg,t.wall,.07),3.7);t.hero=readable(t.hero,mix(t.bg,t.wall,.07),4);t.accent=readable(t.accent,mix(t.bg,t.wall,.07),4)}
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
export function mazeArt(c,t,rows){
 c.fillStyle=t.bg;c.fillRect(0,0,224,248);
 const wall=(x,y)=>x>=0&&x<28&&y>=0&&y<31&&rows[y][x]==='#';
 const ext=(x,y)=>y>=9&&y<=19&&y!==14&&(x<5||x>22)&&!wall(x,y);
 for(let y=0;y<248;y++)for(let x=0;x<224;x++){let tx=x>>3,ty=y>>3;if(!wall(tx,ty))continue;let d=999,e=999;
 for(let yy=ty-1;yy<=ty+1;yy++)for(let xx=tx-1;xx<=tx+1;xx++){if(wall(xx,yy))continue;let dx=Math.max(xx*8-x,0,x-(xx*8+7)),dy=Math.max(yy*8-y,0,y-(yy*8+7)),q=dx*dx+dy*dy;if(xx<0||xx>=28||yy<0||yy>=31||ext(xx,yy))e=Math.min(e,q);else d=Math.min(d,q)}
 if(d>=16&&d<26||e>=1&&e<5){let color=t.wall;if(t.style==='rainbow')color=rainbow[(Math.floor((x+y)/24)+t.i)%6];else if(t.style==='metal'&&(x+y)%19===0)color=t.accent;else if(t.style==='circuit'&&(x%32===0||y%32===0))color=t.accent;else if(t.style==='snow'&&(x*13+y*7)%37===0)color='#eaf6ff';c.fillStyle=color;c.fillRect(x,y,1,1)}
 }
 c.fillStyle=t.accent;c.fillRect(104,99,16,2);
}
const HOMAGE_ART={"dragon":[".......AA.......",".....AAAAAA.....","....AAAAAAAA....",".....AAAAAA.....",".....SSSSSS.....","....ASSSSSSA....",".....SSSSSS.....","......DDDD......","....DDDDDDDD....","...SDDDDDDDDS...","...SDDHHDDDDS...","....DDHHDDDD....",".....DD.DDD.....",".....DD.DDD.....","....HH...HHH....","................"],"ninja":[".....AAAAAA.....","....AAAAAAAA....","....HHHHHHHH....","....HSSSSSSH....","....SSSSSSSS....",".....SSSSSS.....","......DDDD......","...DDDDDDDDDD...","...SDDDDDDDDS...","....DDDHHDDD....",".....DDDDDD.....",".....DD.DDD.....",".....DD.DDD.....","....HH...HHH....","................","................"],"witch":["....HH....HH....","...HHHHAAHHHH...","....AAAAAAAA....","....ASSSSSSA....",".....SSSSSS.....","......DDDD......","....HHDDDDHH....","...SDDHHDDDDS...","....DDDDDDDD....","....DDDDDDDD....","...DDDDDDDDDD...","..DDDDDDDDDDDD..",".....SS..SS.....",".....HH..HH.....","................","................"],"tiny":["....AA....AA....","...AAAA..AAAA...","...AAAAAAAAAA...","..AAAAAAAAAAAA..","..AAAAAAAAAAAA..","..AAHAAAAHAAAA..","..AAAAAAAAAAAA..","...AAASSSAAA....","....AAAAAAA.....","....AAAAAAA.....","...AA.AAA.AA....",".....AAAAA......",".....AA.AA......","....AA...AA.....","................","................"],"alien":[".....AAAAAA.....","....AAAAAAAA....","....ASSSSSSA....",".....SSSSSS.....",".....SSSSSS.....","......DDDD......","....DDDDDDDD....","...SDDDHHDDDS...","...SDDDHHDDDS...","....DDDDDDDD....",".....DDDDDD.....",".....DD.DDD.....",".....DD.DDD.....","....AA...AAA....","................","................"],"plumber":[".....AAAAAA.....","....AAAAAAAA....","...AAAAAAAAAA...","...HHHHHHHHHH...",".....SSSSSS.....","....HSSSSSH.....",".....HHHHHH.....","....ADDDDDDA....","...SADDDDDDAS...","...SADHDDHDAS...","....DDDDDDDD....",".....DD.DDD.....",".....DD.DDD.....","....HH...HHH....","................","................"],"speed":["..AA....AAA.....","..AAAAAAAAA.....","...AAAAAAAAAA...","..AAAAAAAAAAA...","...AAHSSSSAA....","....AHSSSSS.....",".....AAAAAA.....","....AAASAAA.....","...SAAASAAAS....","...SAAASAAAS....",".....AAAAAA.....",".....AA.AAA.....",".....AA.AAA.....","....DD...DDD....","...DDDD.DDDD....","................"]};
Object.assign(HOMAGE_ART,{"steam":["......AA........",".....AAAA.......",".....AAAA.......","...DDDAADDD.....","..DAAAAAAAAD....",".DAAHHAAHHAAD...",".DAAAAAAAAAD....","..DAAAAAAAD.....","...DDDDDDD......","..DDDAAADDD.....",".DDDAAAAADDD....",".DAAHHAAHAAD....","..DAAAAAAAD.....","...DDDDDDD......","....DD.DD.......","................"],"cyber":[".....HHHHHH.....","....AAAAAAAA....","...AAAAAAAAAA...","...ADDDDDDDDA...","...ADHHHHHDDA...","...ADDDDDDDDA...","....AAAAAAAA....",".....DDDDDD.....","...AADDDDDDAA...","...ADDAAADDAA...","...ADDHHHDDDA...","....DDDDDDDD....",".....DD.DD......",".....DD.DD......","....HHH.HHH.....","................"],"psy":["......HHHH......","...HHHHAAHHHH...","..HHAAAAAAAHHH..",".HHAAAAAAAAAAHH.",".HAAADDDDDAAAAH.",".HAADHHHHHDAAAH.",".HAADHSSSHDAAAH.",".HAADHSSSHDAAAH.",".HAAADDDDDAAAAH.",".HHAAAAAAAAAAHH.","..HHAAAAAAAHHH..","...HHHHAAHHHH...","......HHHH......","................","................","................"],"vapor":["................","......AAAA......","....AAAAAAAA....","...AAAAAAAAAA...","..AAAAAAAAAAAA..","..AAAHHHHAAAAA..",".AAAHHHHHHAAAAA.",".AAAHHHHHHAAAAA.",".DDDDDDDDDDDDDD.",".AAAAAAAAAAAAAA.",".DDDDDDDDDDDDDD.","..AAAAAAAAAAAA..","..DDDDDDDDDDDD..","....AAAAAAAA....","......AAAA......","................"],"ocean":["................","...........AA...",".....AAA..AAA...","...AAAAAA.AAA...","..AAAAAAAAAAA...","..AHAAAAAAAADD..",".AASAAAAAAAADD..",".AAAAAAAAAAAAD..","..AAAAAAAAAADD..","...AAAAAA.AAA...",".....AAA..AAA...","...........AA...","................","................","................","................"],"space":[".......AA.......","......AAAA......",".....AAAAAA.....",".....AHHHHA.....",".....AHDDHA.....",".....AHHHHA.....",".....AAAAAA.....","....DAAAAAAD....","....DAAAAAAD....","...DDAAAAAADD...","...DDAAAAAADD...","...DDAAAAAADD...","......HHHH......",".......HH.......",".......HH.......","................"],"gothic":[".AA..........AA.",".AAA........AAA.",".AAAA......AAAA.",".AAAAAA..AAAAAA.",".AAAADAAAAADAAA.",".AAADDAAAADDAAA.","..AAAAHHAAAAAA..","...AAAHHAAAAA...","....AAAAAA......",".....AAAA.......","......AA........","................","................","................","................","................"],"candy":["AA............AA","AAA..........AAA","AAAA........AAAA",".AAA.DDDD..AAA..","..AADAAAADAA....","...DAHHHAD......","...DAHHHAD......","...DAAAAAD......","...DAAAAAD......","..AADAAAADAA....",".AAA.DDDD..AAA..","AAAA........AAAA","AAA..........AAA","AA............AA","................","................"],"western":["................",".....AAAAAA.....",".....AAAAAA.....","....AAAAAAAA....","...HHHHHHHHHH...","..AAAAAAAAAAAA..",".....SSSSSS.....","....HSSSSSH.....",".....SSSSSS.....","....DDDDDDDD....","...SDDHHDDDS....","....DDHHDDDD....",".....DD.DD......",".....DD.DD......","....HHH.HHH.....","................"],"forest":["......HH........",".....HHHH.......",".....AAAAAA.....","...AAAAAAAAAA...","..AAAAHHAAAAAA..",".AAAHHAAAAHHAAA.",".AAAAAAAAAAAAAA.","..AAAAAAAAAAAA..",".....DDDDDD.....",".....DDDDDD.....",".....DHHHHD.....","....DDHHHHDD....","....DDDDDDDD....","...HHH....HHH...","................","................"],"noir":["................",".....AAAAAA.....","....AAAAAAAA....","....ADDDDDDA....","...AAAAAAAAAA...","..AAAAAAAAAAAA..",".....SSSSSS.....","....HSSSSSH.....",".....SSSSSS.....","....DDDDDDDD....","...DDHHHHDDDD...","....DDHHDDDD....",".....DD.DD......",".....DD.DD......","....AAA.AAA.....","................"]});
function richSprite(c,t,art,d,f){let palette={A:t.hero,D:t.id==='plumber'?'#3266c8':t.id==='speed'?'#ef414d':mix(t.wall,t.hero,.35),H:t.accent,S:t.id==='tiny'?'#f8c9bc':'#f1c49d'};for(let y=0;y<16;y++)for(let x=0;x<16;x++){let v=art[y]?.[x];if(!palette[v])continue;let X=d===1?15-x:x,Y=y;if(f&&y>11)X+=(x<8?1:-1)*(f===2?1:-1);if(X<0||X>15)continue;c.fillStyle=palette[v];c.fillRect(X,Y,1,1)}}
// Arcade sprite grammar: 14-pixel bodies, one-pixel detail, flat limited palettes.
// Theme-specific motifs are integrated into silhouettes, not pasted over their faces.
const BODY=[6,10,12,12,14,14,14,14,14,14,12,12,10,6];
const FACE_SKIN='#ffd2a2';
const px=(c,x,y,color)=>{if(x>=0&&x<16&&y>=0&&y<16){c.fillStyle=color;c.fillRect(x,y,1,1)}};
function points(c,list,col){for(let [x,y] of list)px(c,x,y,col)}
function line(c,x,y,w,h,col){for(let j=0;j<h;j++)for(let i=0;i<w;i++)px(c,x+i,y+j,col)}
const playerStyles={
 dragon:'spikes',ninja:'band',witch:'bow',tiny:'ears',alien:'dial',plumber:'cap',speed:'quills',
 steam:'gear',cyber:'visor',psy:'spiral',vapor:'sun',ocean:'fin',space:'helmet',gothic:'wings',candy:'stripe',western:'hat',forest:'sprout',noir:'hat',
 newyear:'crown',mlk:'dove',lunar:'dragon',valentine:'heart',carnival:'crown',stpatrick:'clover',holi:'confetti',ramadan:'moon',eid:'star',spring:'ears','420':'sprout',earth:'earth',cincodemayo:'flower',memorial:'star',pride:'rainbow',juneteenth:'star',july4:'star',labor:'helmet',midautumn:'moon',halloween:'pumpkin',diwali:'flame',daydead:'skull',veterans:'star',thanksgiving:'feather',hanukkah:'star',christmas:'santa',kwanzaa:'flame',winter:'snow'
};
function mark(c,name,x,y,col){let p=patterns[name]||patterns.star;for(let j=0;j<8;j++)for(let i=0;i<8;i++)if(p[j][i]==='#')px(c,x+i,y+j,col)}
function faceDir(d){return [-Math.PI/2,Math.PI,Math.PI/2,0][d]}
export function drawPlayer(c,t,d,f){c.clearRect(0,0,16,16);let angle=faceDir(d),style=playerStyles[t.id]||'star',ink=t.hero,accent=t.accent,shade=mix(ink,t.bg,.38);
 for(let y=0;y<14;y++)for(let x=0;x<14;x++){if(x<(14-BODY[y])/2||x>=(14+BODY[y])/2)continue;let a=Math.atan2(y-6.5,x-6.5)-angle;a=Math.atan2(Math.sin(a),Math.cos(a));if(f&&Math.abs(a)<[0,.32,.73][f])continue;
 let color=ink;if(style==='rainbow')color=rainbow[Math.min(5,Math.floor(y*6/14))];else if(style==='pumpkin'&&[3,10].includes(x))color=shade;else if(style==='sun'&&[9,12].includes(y))color=shade;else if(style==='stripe'&&(x+y)%6<2)color=accent;else if(style==='earth'&&((x*5+y*3)%17<5))color='#5bc878';px(c,x+1,y+1,color)}
 // Face decorations remain within the classic silhouette or extend only into the one-pixel border.
 switch(style){
 case 'spikes':points(c,[[3,2],[4,1],[5,0],[6,1],[7,0],[8,1],[9,0],[10,1],[11,2]],ink);line(c,5,3,5,1,accent);break;
 case 'quills':points(c,[[1,4],[0,5],[1,7],[0,9],[2,10],[1,12]],ink);line(c,5,12,6,2,'#ef4a43');break;
 case 'band':line(c,4,3,8,2,'#4566ad');line(c,7,3,3,2,'#e3e5e4');break;
 case 'cap':line(c,4,2,8,2,'#e43a35');line(c,8,4,5,1,'#e43a35');line(c,4,5,3,1,FACE_SKIN);break;
 case 'santa':line(c,4,2,8,3,'#e63e3f');line(c,3,5,10,1,'#fff');px(c,10,0,'#fff');break;
 case 'bow':points(c,[[3,1],[4,2],[3,3],[5,2],[6,1],[6,3],[10,1],[11,2],[10,3],[12,2],[13,1],[13,3]],accent);break;
 case 'ears':line(c,3,1,3,4,ink);line(c,10,1,3,4,ink);line(c,4,1,1,2,accent);line(c,11,1,1,2,accent);break;
 case 'visor':line(c,4,4,8,2,'#151726');line(c,5,4,6,1,accent);break;
 case 'dial':line(c,4,4,8,6,'#1b2120');points(c,[[5,5],[6,6],[7,7],[8,7],[9,6],[10,5],[5,8],[6,7],[9,7],[10,8]],accent);break;
 case 'helmet':line(c,4,3,8,1,accent);line(c,3,4,1,5,accent);line(c,12,4,1,5,accent);break;
 case 'gear':points(c,[[3,2],[7,0],[8,0],[12,2],[0,7],[0,8],[3,13],[7,15],[8,15],[12,13],[15,7],[15,8]],ink);line(c,5,4,3,1,accent);break;
 case 'hat':line(c,4,2,7,2,shade);line(c,2,4,11,1,accent);break;
 case 'fin':points(c,[[1,5],[0,4],[1,6],[1,10],[0,11],[1,9]],accent);break;
 case 'wings':points(c,[[0,4],[1,5],[2,6],[0,9],[1,8],[2,7]],ink);break;
 case 'sprout':points(c,[[7,0],[7,1],[6,1],[5,0],[8,1],[9,0]],'#6ed75c');break;
 case 'flame':points(c,[[7,0],[6,1],[8,1],[5,2],[7,2],[9,2]],accent);break;
 case 'pumpkin':line(c,7,0,2,2,'#70ad4c');break;
 case 'feather':points(c,[[3,1],[2,2],[1,3],[1,4],[2,3],[3,2]],accent);break;
 case 'dragon':points(c,[[3,0],[4,1],[5,2],[10,2],[11,1],[12,0]],accent);break;
 case 'skull':line(c,5,3,2,2,shade);line(c,9,3,2,2,shade);line(c,7,5,2,1,shade);break;
 case 'spiral':points(c,[[4,3],[5,3],[6,3],[7,3],[7,4],[7,5],[6,5],[5,5],[5,4]],accent);break;
 case 'crown':points(c,[[4,1],[4,2],[5,2],[6,3],[7,1],[7,2],[8,3],[9,2],[10,2],[10,1]],accent);break;
 default:{let icon={dove:'dove',heart:'heart',clover:'clover',confetti:'spark',moon:'moon',flower:'flower',snow:'snow',star:'star'}[style];if(icon){let mask=patterns[icon];for(let j=0;j<4;j++)for(let i=0;i<4;i++)if(mask[j*2][i*2]==='#')px(c,5+i,2+j,accent)}}}
 // Preserve the mouth, including upward and downward facing variants.
 if(f){for(let y=1;y<15;y++)for(let x=1;x<15;x++){let a=Math.atan2(y-7.5,x-7.5)-angle;a=Math.atan2(Math.sin(a),Math.cos(a));if(Math.abs(a)<[0,.32,.73][f])c.clearRect(x,y,1,1)}}
}
const ghostWidth=[0,6,10,12,12,14,14,14,14,14,14,14,14,14,0,0];
function ghostBody(c,col,f){for(let y=0;y<14;y++){let w=ghostWidth[y];for(let x=(16-w)>>1;x<((16+w)>>1);x++){if(y===13&&((x+f*2)%5>=3))continue;px(c,x,y,col)}}}
export function drawEnemy(c,t,id,d,f,profile){c.clearRect(0,0,16,16);let col=id===7?profile.color:id===4?'#2121ff':id===6?'#ffffff':enemyColor(t,id%4);
 if(id!==5)ghostBody(c,col,f);
 if(id===4||id===6){let ink=id===4?'#ffb897':'#ff3333';line(c,4,6,2,2,ink);line(c,10,6,2,2,ink);for(let x=3;x<13;x++)px(c,x,10+((x>>1)&1),ink);return}
 if(id!==5&&id!==7){let name=t.roster?.[id]||t.enemy,pattern=patterns[name],dark=mix(col,t.bg,.62),light=mix(col,'#ffffff',.48);
 // small native-resolution crest, identity-specific lower hem and shoulder details
 for(let j=0;j<4;j++)for(let x=0;x<6;x++)if(pattern?.[j][x+1]==='#')px(c,x+5,j+1,light);
 if(id===0)points(c,[[2,3],[3,2],[12,2],[13,3]],light);
 if(id===1)line(c,3,11,10,1,dark);
 if(id===2)points(c,[[1,6],[2,7],[13,7],[14,6],[3,12],[12,12]],light);
 if(id===3)points(c,[[4,11],[5,12],[7,11],[8,12],[10,11],[11,12]],dark);
 }
 let dx=[0,-1,0,1][d],dy=[-1,0,1,0][d],shift=d===1?-1:d===3?1:0;
 for(let x of [4+shift,10+shift]){for(let y=4;y<10;y++)for(let u=x-1;u<=x+2;u++)if(!((y===4||y===9)&&(u===x-1||u===x+2)))px(c,u,y,'#fff');line(c,x+dx,6+dy,2,2,id===7?profile.pupil:'#2121ff')}
}
function arcadeBonus(c,t,name,col){let pat=patterns[name]||patterns.star;for(let y=0;y<14;y++)for(let x=0;x<14;x++){let sy=Math.floor(y*8/14),sx=Math.floor(x*8/14);if(pat[sy][sx]!=='#')continue;let edge=pat[sy]?.[sx-1]!=='#'||pat[sy]?.[sx+1]!=='#';let ink=(edge&&x<7)?mix(col,'#ffffff',.35):y>10?mix(col,t.bg,.25):col;px(c,x+1,y+1,ink)}}
export function applyTextureArt(sc,t,rows,profile){if(t.id==='classic')return;const edit=(k,draw)=>{let tex=sc.textures.get(k),c=tex.context;c.clearRect(0,0,c.canvas.width,c.canvas.height);draw(c);tex.refresh()};edit('maze',c=>mazeArt(c,t,rows));for(let d=0;d<4;d++){for(let f=0;f<3;f++)edit('p'+d+f,c=>drawPlayer(c,t,d,f));for(let id=0;id<8;id++)for(let f=0;f<2;f++)edit('g'+id+d+f,c=>drawEnemy(c,t,id,d,f,profile))}for(let f=0;f<13;f++)edit('death'+f,c=>{for(let j=0;j<8;j++){let a=j*Math.PI/4+t.i*.17,r=2+f*.65;c.fillStyle=j%2?t.hero:t.accent;let x=8+Math.cos(a)*r,y=8+Math.sin(a)*r;c.fillRect(x|0,y|0,f<7?2:1,f<7?2:1)}});edit('dot',c=>{c.fillStyle=t.accent;c.fillRect(0,0,2,2)});edit('power',c=>{let pat=patterns[t.item]||patterns.star;for(let y=0;y<8;y++)for(let x=0;x<8;x++)if(pat[y][x]==='#')px(c,x,y,t.hero)});for(let f=0;f<6;f++)edit('fruit'+f,c=>arcadeBonus(c,t,[t.bonus,t.ornament,t.item,t.player,t.roster[2],t.roster[3]][f],f%2?t.accent:t.hero))}
export function preview(c,t){c.fillStyle=t.bg;c.fillRect(0,0,80,48);for(let x=0;x<10;x++)for(let y=0;y<6;y++)if(y===0||y===5||x===0||x===9||y===2&&x>=3&&x<=6)motif(c,t,x*8,y*8,8,8);for(let x=10;x<70;x+=8){c.fillStyle=t.accent;c.fillRect(x,36,2,2)}if(t.id==='classic'){glyph(c,t.player,10,12,16,t.hero,t.bg);glyph(c,t.enemy,54,12,16,enemyColor(t,0),t.bg)}else{c.save();c.translate(9,10);drawPlayer(c,t,3,0);c.restore();c.save();c.translate(54,10);drawEnemy(c,t,0,1,0,{color:t.hero,pupil:t.bg});c.restore()}glyph(c,t.item,36,31,8,t.accent,null)}
// Independent original cue composition, with instrumentation, rhythm and intervals per pack.
const GENRES={festival:[132,4,[0,2,4,7,9],1,0],soul:[96,4,[0,3,5,7,10],4,1],waltz:[118,3,[0,2,4,7,11],2,1],brass:[124,4,[0,2,4,5,7,9],5,1],jig:[144,6,[0,2,4,5,7,9],3,2],night:[76,4,[0,2,3,7,10],2,0],pastoral:[94,3,[0,2,4,7,9],3,0],dub:[80,4,[0,3,5,7,10],6,2],solemn:[68,4,[0,2,4,7,9],2,0],dance:[138,4,[0,2,3,7,10],1,2],industrial:[110,4,[0,1,3,6,8],5,2],horror:[84,5,[0,1,3,6,8],7,0],bells:[120,3,[0,2,4,7,9,11],2,1],electro:[128,4,[0,2,3,5,7,10],1,2],ambient:[62,4,[0,2,5,7,11],0,0],western:[116,4,[0,2,4,7,10],3,1],jazz:[104,4,[0,3,5,6,7,10],4,1],battle:[150,4,[0,2,3,5,7,8,10],5,2]};
const CUES={dot1:[.085,[12,17,22]],dot2:[.10,[19,12,7]],power:[.30,[-8,-1,7,16]],ghost:[.36,[0,7,12,19,24]],fruit:[.44,[12,16,19,16,24]],extra:[.67,[0,4,7,12,16,19]],death:[1.12,[12,7,2,-4,-9,-16]],'skid-turn':[.075,[-8,-15]],'skid-reverse':[.14,[-4,-12,-22]],eyes:[.40,[12,19,24,19]],fright:[.84,[-15,-13,-15,-10]]};
function voice(a,v){let s=Math.sin(a);switch(v){case 0:return .85*s+.1*Math.sin(a*2.01);case 1:return Math.tanh(2.4*s)*.65;case 2:return .52*s+.22*Math.sin(a*2.76)+.1*Math.sin(a*5.41);case 3:return .75*s+.18*Math.sin(a*2)+.07*Math.sin(a*4);case 4:return .66*s+.22*Math.sin(a*3)+.08*Math.sin(a*5);case 5:return .48*s+.25*Math.sin(a*2)+.16*Math.sin(a*3)+.08*Math.sin(a*5);case 6:return .85*s+.12*Math.sin(a*2);default:return .55*s+.25*Math.sin(a*1.49)+.14*Math.sin(a*4.07)}}
export function themePCM(t,key,rate){let [bpm,meter,scale,instrument,drums]=GENRES[t.genre]||GENRES.festival;let root=57+t.key,score=key==='intro'||key==='intermission',siren=/^siren[1-5]$/.test(key),stage=siren?+key.slice(-1):0,cue=CUES[key]||CUES.dot1,beat=60/bpm,step=beat/2,duration=score?step*(key==='intro'?meter*4:meter*2):siren?1.02-stage*.105:cue[0],N=Math.round(rate*duration),out=new Float32Array(N);let phase=0,bass=0,harm=0,seed=(t.i+1)*17291,notes=Array.from({length:32},(_,j)=>scale[(j*(1+t.i%3)+Math.floor(j/meter)+t.i+(key==='intermission'?2:0))%scale.length]+(j%meter===meter-1?12:0));for(let i=0;i<N;i++){let time=i/rate,n,u,env,fx=0;if(score){let k=Math.floor(time/step);u=time/step-k;n=root+notes[k%notes.length];env=Math.min(1,u*20)*Math.pow(1-u,instrument===2?2.8:.75);let bar=Math.floor(time/(beat*meter));let chord=[0,5,7,0][bar%4];bass+=440*2**((root-17+chord-69)/12)/rate;harm+=440*2**((root+chord+scale[2]-69)/12)/rate;let b=time/beat%1;fx=.075*voice(2*Math.PI*bass,6)*Math.pow(1-b,.9)+.035*voice(2*Math.PI*harm,0);if(drums){seed=(Math.imul(seed,1664525)+1013904223)>>>0;fx+=(seed/2147483648-1)*.055*Math.exp(-b*(drums===2?28:42));if(drums===2)fx+=.065*Math.sin(2*Math.PI*(58*b*beat-18*b*b))*Math.exp(-b*13)}}else if(siren){u=time/duration;n=root-16+stage*2+7*(1-Math.abs(2*u-1));env=.7-.12*Math.cos(u*Math.PI*2)}else{let k=Math.min(cue[1].length-1,Math.floor(time/duration*cue[1].length));u=(time/duration*cue[1].length)%1;n=root+cue[1][k];env=Math.min(1,u*18)*Math.pow(1-u,key==='death'?.6:1.2);if(key.startsWith('skid')){seed=(Math.imul(seed,1664525)+1013904223)>>>0;fx=(seed/2147483648-1)*.10*Math.pow(1-time/duration,2)}}phase+=440*2**((n-69)/12)/rate;let fade=Math.min(1,i/(rate*.008),(N-i)/(rate*.012));out[i]=(.23*voice(2*Math.PI*phase,instrument)*env+fx)*fade}return out}
export function validateThemes(){const ids=new Set();for(const t of THEMES){if((t.id!=='classic'&&(!t.roster||new Set(t.roster).size!==4||!t.roster.every(x=>patterns[x])||!patterns[t.ornament]||!patterns[t.bonus]))||ids.has(t.id)||!patterns[t.player]||!patterns[t.enemy]||!patterns[t.item]||![t.bg,t.wall,t.hero,t.accent].every(x=>/^#[0-9a-f]{6}$/i.test(x)))throw Error('Invalid theme '+t.id);ids.add(t.id)}for(const [id,p] of Object.entries(patterns))if(p.length!==8||p.some(r=>r.length!==8))throw Error('Invalid pixel glyph '+id);return ids.size}
validateThemes();

export function atmosphere(c,t,rows,frame){if(t.id==='classic')return;let n=t.effect==='rain'?28:18;for(let i=0;i<n;i++){let a=(i*53+t.i*19)%224,b=(i*79+t.i*13)%248,vel=1+i%3,x=a,y=b;switch(t.effect){case 'rain':x=(a+frame*.2*vel)%224;y=(b+frame*.9*vel)%248;break;case 'snow':case 'petals':case 'leaves':x=(a+Math.sin(frame*.025+i)*7+224)%224;y=(b+frame*.16*vel)%248;break;case 'steam':case 'bubbles':x=(a+Math.sin(frame*.04+i)*3+224)%224;y=(b-frame*.25*vel%248+248)%248;break;case 'fog':case 'dust':x=(a+frame*.22*vel)%224;break;default:x=(a+Math.sin(frame*.03+i)*5+224)%224;y=(b+Math.cos(frame*.025+i)*5+248)%248}if(rows[y>>3]?.[x>>3]!=='#')continue;c.globalAlpha=.19+.16*(1+Math.sin(frame*.07+i));c.fillStyle=t.effect==='snow'||t.effect==='rain'?'#e8f2ff':t.accent;if(t.effect==='rain')c.fillRect(x|0,y|0,1,3);else if(t.effect==='fog'||t.effect==='steam')c.fillRect(x|0,y|0,4,1);else if(t.effect==='fireworks'||t.effect==='sparks'){c.fillRect(x|0,y|0,3,1);c.fillRect((x|0)+1,(y|0)-1,1,3)}else c.fillRect(x|0,y|0,1+(i%3===0?1:0),1)}c.globalAlpha=1}
