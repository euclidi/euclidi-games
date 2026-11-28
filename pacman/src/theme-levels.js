// Theme stages preserve the native grid, house, tunnel, spawn and fruit lanes.
export function stageIndex(level){return (Math.max(1,level)-1)%3}
export function stageName(theme,level){return theme.stages?.[stageIndex(level)]||('STAGE '+level)}
function hash(s){let n=2166136261;for(let ch of s){n^=ch.charCodeAt(0);n=Math.imul(n,16777619)}return n>>>0}
export function levelRows(base,theme,level){if(!theme||theme.id==='classic')return base;let stage=stageIndex(level),a=base.map(r=>r.split('')),seed=hash(theme.id+':'+stage),choices=[];
const isPass=(x,y)=>base[y]?.[x]==='.'||base[y]?.[x]==='o'||base[y]?.[x]===' ';
const allowed=(x,y)=>x>=2&&x<=12&&(y>=2&&y<=8||y>=21&&y<=28);
for(let y=2;y<=28;y++)for(let x=2;x<=12;x++){if(!allowed(x,y)||!isPass(x,y))continue;for(let [dx,dy] of [[1,0],[0,1]]){let cells=[],xx=x+dx,yy=y+dy;while(allowed(xx,yy)&&base[yy][xx]==='#'&&cells.length<6){cells.push([xx,yy]);xx+=dx;yy+=dy}if(!cells.length||!isPass(xx,yy))continue;if(cells.some(([cx,cy])=>base[cy][27-cx]!=='#'))continue;
let rank=hash(seed+':'+x+':'+y+':'+dx);choices.push({cells,rank})}}
choices.sort((a,b)=>a.rank-b.rank);let selected=[];for(let q of choices){if(selected.some(p=>p.cells.some(([x,y])=>q.cells.some(([u,v])=>Math.abs(x-u)+Math.abs(y-v)<3))))continue;selected.push(q);if(selected.length===2+stage)break}
for(let {cells} of selected)for(let [x,y] of cells){a[y][x]='.';a[y][27-x]='.'}return a.map(r=>r.join(''))}
