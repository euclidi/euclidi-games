// Theme stages preserve the native grid, house, tunnel, spawn and fruit lanes.
export function stageIndex(level){return (Math.max(1,level)-1)%3}
export function stageName(theme,level){return theme.stages?.[stageIndex(level)]||('STAGE '+level)}
function hash(s){let n=2166136261;for(let ch of s){n^=ch.charCodeAt(0);n=Math.imul(n,16777619)}return n>>>0}
export function levelRows(base,theme,level){if(!theme||theme.id==='classic')return base;let stage=stageIndex(level),a=base.map(r=>r.split('')),seed=hash(theme.id+':'+stage),choices=[];
const pass=(x,y)=>base[y]?.[x]==='.'||base[y]?.[x]==='o'||base[y]?.[x]===' ';
for(let y of [2,3,4,6,7,8,21,22,24,25,26,27,28])for(let x=2;x<13;x++){let mirror=27-x;if(base[y][x]!=='#'||base[y][mirror]!=='#')continue;
let vertical=pass(x,y-1)&&pass(x,y+1)&&base[y][x-1]==='#'&&base[y][x+1]==='#',horizontal=pass(x-1,y)&&pass(x+1,y)&&base[y-1][x]==='#'&&base[y+1][x]==='#';if(vertical||horizontal)choices.push({x,y,mirror,rank:hash(seed+':'+x+':'+y)})}
choices.sort((a,b)=>a.rank-b.rank);let selected=[];for(let q of choices){if(selected.some(p=>Math.abs(p.x-q.x)+Math.abs(p.y-q.y)<3))continue;selected.push(q);if(selected.length===2+stage)break}
for(let {x,y,mirror} of selected){a[y][x]='.';a[y][mirror]='.'}return a.map(r=>r.join(''))}
