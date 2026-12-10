// CPU world-space tile occlusion. Cached per lamp/map, not per frame.
export function visibility(x,y,r,blocks,steps=192){
 const nearby=blocks.filter(([a,b,w,h])=>a<x+r&&a+w>x-r&&b<y+r&&b+h>y-r);
 const rays=Array.from({length:steps},(_,i)=>i*Math.PI*2/steps);
 for(const [a,b,w,h] of nearby)for(const [u,v] of [[a,b],[a+w,b],[a,b+h],[a+w,b+h]]){const t=Math.atan2(v-y,u-x);rays.push(t-.0002,t,t+.0002)}
 const points=[];
 for(const t of rays){const dx=Math.cos(t),dy=Math.sin(t);let dist=r;
 for(const [a,b,w,h] of nearby){if(x>=a&&x<=a+w&&y>=b&&y<=b+h)continue;
 let near=0,far=dist;
 if(Math.abs(dx)<1e-9){if(x<a||x>a+w)continue}else{const u=(a-x)/dx,v=(a+w-x)/dx;near=Math.max(near,Math.min(u,v));far=Math.min(far,Math.max(u,v))}
 if(Math.abs(dy)<1e-9){if(y<b||y>b+h)continue}else{const u=(b-y)/dy,v=(b+h-y)/dy;near=Math.max(near,Math.min(u,v));far=Math.min(far,Math.max(u,v))}
 if(far>=near&&near>=0)dist=Math.min(dist,near)}
 points.push({angle:(t+Math.PI*4)%(Math.PI*2),x:x+dist*dx,y:y+dist*dy})}
 return points.sort((a,b)=>a.angle-b.angle);
}
