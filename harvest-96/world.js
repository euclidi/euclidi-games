// Authored interaction locations, room geometry and decoration share coordinates with collision.
export const rooms={
 house:{bounds:[9,10,23,21],floor:[1,4],wall:[1,3],rug:[13,14,18,18],objects:[
  {x:11,y:12,tiles:[[2,2]],label:"Bed",action:"sleep"},
  {x:18,y:12,tiles:[[8,6],[9,6]],label:"Kitchen",action:"eat"},
  {x:14,y:16,tiles:[[8,7],[9,7]],label:"Table"},
  {x:20,y:12,tiles:[[3,6]],label:"Cabinet"},
  {x:20,y:18,tex:"farm",tiles:[[0,8]],label:"Chest",action:"Bag"}]},
 barn:{bounds:[8,10,26,22],floor:[2,4],wall:[2,3],objects:[
  {x:10,y:12,tex:"farm",tiles:[[0,7],[1,7],[2,7]],label:"Feed trough",action:"Animals"},
  {x:20,y:12,tex:"farm",tiles:[[0,7],[1,7],[2,7]],label:"Feed trough",action:"Animals"},
  {x:9,y:20,tex:"farm",tiles:[[3,6],[3,6]],label:"Feed storage",action:"Animals"}]},
 shop:{bounds:[9,10,23,21],floor:[1,4],wall:[1,3],rug:[12,16,19,19],objects:[
  {x:11,y:12,tex:"farm",tiles:[[3,6],[0,8],[3,7]],label:"Stock shelves"},
  {x:17,y:12,tex:"farm",tiles:[[0,8],[3,6],[0,8]],label:"Stock shelves"},
  {x:13,y:14,tiles:[[8,6],[9,6],[9,6],[8,6]],label:"Shop counter",action:"Market"},
  {x:20,y:18,tex:"farm",tiles:[[0,8]],label:"Stock crate"}]}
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
export function animalPosition(i){return {x:10+(i%8)*2,y:13+Math.floor(i/8)*2}}
// Decorative obstacles use a shared layout: avoid blocking fence gates or field work.
export const scenery={farm:[{x:8,y:13,frame:[4,0]},{x:8,y:17,frame:[3,0]},{x:8,y:21,frame:[4,0]},{x:27,y:14,frame:[4,0]},{x:27,y:18,frame:[3,0]},{x:27,y:22,frame:[4,0]},{x:14,y:10,frame:[4,0]},{x:22,y:10,frame:[3,0]}]};

