// Authored interaction locations, room geometry and decoration share coordinates with collision.
export const rooms={
 house:{bounds:[9,10,23,21],floor:[1,3],objects:[
  {x:11,y:12,tiles:[[3,6],[4,6]],label:"Bed",action:"sleep"},
  {x:18,y:12,tiles:[[2,2],[3,2]],label:"Kitchen",action:"eat"},
  {x:12,y:17,tiles:[[4,6],[5,6]],label:"Table"},
  {x:20,y:12,tiles:[[0,6],[1,6]],label:"Cabinet"},
  {x:20,y:18,tiles:[[3,7]],label:"Chest",action:"Bag"}]},
 barn:{bounds:[8,10,26,22],floor:[2,3],objects:[
  {x:10,y:12,tiles:[[3,6],[3,6],[3,6]],label:"Feed trough",action:"Animals"},
  {x:20,y:12,tiles:[[3,6],[3,6],[3,6]],label:"Feed trough",action:"Animals"},
  {x:10,y:19,tiles:[[4,6],[4,6]],label:"Storage",action:"Animals"}]},
 shop:{bounds:[9,10,23,21],floor:[1,3],objects:[
  {x:11,y:12,tiles:[[0,6],[1,6],[2,6]],label:"Shelves"},
  {x:17,y:12,tiles:[[0,6],[1,6],[2,6]],label:"Shelves"},
  {x:13,y:14,tiles:[[4,6],[4,6],[4,6],[4,6]],label:"Shop counter",action:"Market"},
  {x:20,y:18,tiles:[[3,7]],label:"Stock crate"}]}
};
export const sites={
 farm:[{x:6,y:7,label:"Farmhouse",action:"house"},{x:28,y:7,label:"Barn",action:"barn"},{x:18,y:13,label:"Shipping bin",action:"Shipping"},{x:18,y:9,label:"Village path",action:"village"},{x:9,y:25,label:"Woodland trail",action:"woods"}],
 village:[{x:17,y:7,label:"General store",action:"shop"},{x:15,y:24,label:"Farm path",action:"farm"},{x:5,y:9,label:"Market stall",action:"Market"}],
 woods:[{x:15,y:24,label:"Farm path",action:"farm"},{x:15,y:8,label:"Mountain trail",action:"lake"}],
 lake:[{x:15,y:24,label:"Woodland trail",action:"woods"}],
 meadow:[{x:15,y:24,label:"Farm path",action:"farm"}],
 house:[{x:15,y:21,label:"Exit farmhouse",action:"farm"}],
 barn:[{x:15,y:22,label:"Exit barn",action:"farm"}],
 shop:[{x:15,y:21,label:"Exit shop",action:"village"}]
};
export function spots(zone){return [...(sites[zone]||[]),...(rooms[zone]?.objects||[]).filter(o=>o.action)]}
export function nearSite(s,x=s.x,y=s.y){return spots(s.zone).map(o=>({o,d:Math.abs(x-o.x)+Math.abs(y-o.y)})).filter(v=>v.d<=1).sort((a,b)=>a.d-b.d)[0]?.o||null}
export function roomBlocked(zone,x,y){const r=rooms[zone];if(!r)return false;let [l,t,rr,b]=r.bounds;if(x===15&&y===b)return false;if(x<=l||x>=rr||y<=t||y>=b)return true;return r.objects.some(o=>y===o.y&&x>=o.x&&x<o.x+o.tiles.length)}
export function animalPosition(i){return {x:12+(i%5)*2,y:15+Math.floor(i/5)%3*2}}
