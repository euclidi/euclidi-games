export function graph(osm,origin=[-73.9832,40.7536]){
 const cos=Math.cos(origin[1]*Math.PI/180), project=(lon,lat)=>[(lon-origin[0])*111320*cos,(lat-origin[1])*111320];
 const nodes={}, edges=[],out={},incoming={},roads=[],signals={};
 const allowed=new Set(["primary","secondary","tertiary","residential","unclassified","service","living_street","primary_link","secondary_link","tertiary_link"]);
 for(const w of osm.elements.filter(e=>e.type==="way"&&allowed.has(e.tags?.highway)&&e.geometry?.length>1)){
  const tags=w.tags||{},points=w.geometry.map(p=>project(p.lon,p.lat));let one=tags.oneway==="yes"||tags.oneway==="1"||tags.junction==="roundabout",rev=tags.oneway==="-1";const width=Math.max(6,Math.min(18,(Number(tags.lanes)|| (one?2:2))*3.1+1));roads.push({points,width,name:tags.name||"",oneway:one||rev});
  for(let i=0;i<w.nodes.length;i++)nodes[w.nodes[i]]=points[i];
  function add(a,b){const p=nodes[a],q=nodes[b],len=Math.hypot(q[0]-p[0],q[1]-p[1]);if(len<.5)return;const e={id:edges.length,a:String(a),b:String(b),p,q,len,width,speed:Math.max(3,Math.min(13,Number.parseFloat(tags.maxspeed)*(.44704)||9)),name:tags.name||""};edges.push(e);(out[a]??=[]).push(e.id);(incoming[b]??=[]).push(e.id);}
  for(let i=1;i<w.nodes.length;i++){if(!rev)add(w.nodes[i-1],w.nodes[i]);if(!one)add(w.nodes[i],w.nodes[i-1]);}
 }
 for(const n of osm.elements.filter(e=>e.type==="node"&&e.tags?.highway==="traffic_signals"))signals[n.id]=true;
 for(const n in nodes)if((out[n]?.length||0)>=3&&(incoming[n]?.length||0)>=2)signals[n]=true;
 return {nodes,edges,out,incoming,roads,signals,origin};
}

export function route(g,start,goal){
 if(start===goal)return [];const queue=[start],seen=new Set([start]),prev={};let k=0;
 while(k<queue.length&&k<20000){const n=queue[k++];for(const id of g.out[n]||[]){const e=g.edges[id];if(seen.has(e.b))continue;seen.add(e.b);prev[e.b]=id;if(e.b===goal){let v=goal,path=[];while(v!==start){const edge=g.edges[prev[v]];path.push(edge.id);v=edge.a;}return path.reverse();}queue.push(e.b);}}return [];
}

export function signalGreen(g,e,t){if(!g.signals[e.b])return true;const angle=Math.atan2(e.q[1]-e.p[1],e.q[0]-e.p[0]);const group=Math.cos(2*(angle+.5))>0?0:1;const phase=(t+Number(e.b)%29)%64;return group===0?phase<29:phase>=32&&phase<61;}

export function trafficStep(g,agents,dt,t){
 const by=new Map();for(const a of agents){if(!by.has(a.edge))by.set(a.edge,[]);by.get(a.edge).push(a);}for(const a of by.values())a.sort((x,y)=>y.s-x.s);
 for(const a of agents){const e=g.edges[a.edge];if(!e)continue;const list=by.get(a.edge),i=list.indexOf(a),lead=list[i-1],gap=lead?lead.s-a.s-5:Infinity;const next=g.edges[a.path[a.pi+1]],nextLane=next?by.get(next.id):null;const exitBlocked=nextLane?.some(v=>v.s<8)||false;let limit=gap;const red=!signalGreen(g,e,t);if(red||exitBlocked)limit=Math.min(limit,e.len-a.s-3);const desired=Math.min(e.speed,Math.max(0,limit/1.3));a.v=Math.max(0,Math.min(desired,a.v+2*dt));a.s+=Math.min(a.v*dt,Math.max(0,limit));if(a.s>=e.len-.02&&!red&&!exitBlocked){if(next){a.pi++;a.edge=next.id;a.s=0;}else{a.done=true;a.s=e.len;}}}
 return agents;
}