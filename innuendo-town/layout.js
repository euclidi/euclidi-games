// Single spatial contract. All coordinates are 16px world cells, shared by
// scene baking, collision geometry, resident routes, map and regression tests.
export const STREET={cols:72,rows:42,vertical:[17,35,53],horizontal:[16,36],width:3};
export const streetSurface=(x,y)=>STREET.vertical.some(a=>x>=a&&x<a+3)||STREET.horizontal.some(a=>y>=a&&y<a+3);
export const shopDoor=b=>({x:b.x+Math.floor(b.w/2),y:b.y+b.h});
export const shopSign=b=>({x:(b.x+b.w/2)*16,y:(b.y+b.h)*16-28,w:Math.min(b.w*16-12,Math.max(86,b.sign.length*7+20)),text:b.sign});
const item=(pack,model,x,y,w,h,height,rotation=0,extra={})=>({pack,model,x,y,w,h,height,rotation,...extra});
const F=(model,x,y,w,h,height,rotation=0,extra={})=>item('furniture-kit',model,x,y,w,h,height,rotation,extra);
export function streetPlan(shops){
 const props=[],plots=[],parking=[],delivery=[],used=new Set();
 const build=(x,y)=>shops.some(b=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h);
 function add(p){
  for(let y=p.y;y<p.y+p.h;y++)for(let x=p.x;x<p.x+p.w;x++)if(x<0||y<0||x>=72||y>=42||streetSurface(x,y)||build(x,y)||used.has(y*72+x))return false;
  for(let y=p.y;y<p.y+p.h;y++)for(let x=p.x;x<p.x+p.w;x++)used.add(y*72+x);
  props.push(p);return true
 }
 for(const b of shops){
  const d=shopDoor(b),front=d.y,edge=b.id<4?16:36,depth=edge-front;
  plots.push({x:b.x,y:front,w:b.w,h:depth,door:d.x});
  if([4,5].includes(b.id)&&depth>=4){
   const x=b.x+1,y=edge-3;parking.push({x,y,w:3,h:3,roadY:edge});
   if(b.id===4)add(item('car-kit','van',x,y,2,2,1.12,0,{solid:true,uniform:true}));
  }
  const side=[4,5].includes(b.id)?b.x+b.w-3:b.x+1;
  add(F('bench',side,front+1,2,1,.78,0,{solid:true,uniform:true}));
  if(![4,5].includes(b.id))add(F('pottedplant',b.x+b.w-2,front+1,1,1,1.05,0,{solid:true,uniform:true}));
  if(depth>=4)add(item('city-kit-roads','light-square',b.x+b.w-1,edge-1,1,1,2.5,0,{solid:true,uniform:true}));
  if(b.id%2===0){const x=d.x-2,y=front+2;if(!used.has(y*72+x)&&!streetSurface(x,y)&&!build(x,y)&&!parking.some(p=>x>=p.x&&x<p.x+p.w&&y>=p.y&&y<p.y+p.h))delivery.push({x,y})}
 }
 for(const [x,y] of [[1,2],[14,4],[33,4],[50,3],[69,4],[1,25],[15,25],[33,24],[50,24],[69,25]])add(item('nature-kit','tree-default',x,y,2,2,2.9,0,{solid:true,uniform:true}));
 return {props,plots,parking,delivery:delivery.filter(p=>!used.has(p.y*72+p.x))};
}
export function streetBlocks(shops){
 const cells=new Set();for(const p of streetPlan(shops).props)if(p.solid)for(let y=p.y;y<p.y+p.h;y++)for(let x=p.x;x<p.x+p.w;x++)cells.add(y*72+x);return cells
}
const counter=()=>F('kitchenbar',10,4,6,1,1.0,0,{modular:true,stock:'register'});
const rear=(name,x,w=3,height=1.45)=>F(name,x,2,w,1,height,0,{modular:true});
const rack=(x,y,w=3,h=2)=>F('bookcaseopen',x,y,w,h,1.65,0,{modular:true});
export function roomPlan(i){
 const rooms=[
  [rear('kitchenfridgelarge',2,3,1.8),rear('kitchenfridgelarge',21,3,1.8),counter(),F('kitchenbar',2,5,5,2,1.05,0,{modular:true,stock:'meat'}),F('kitchenbar',19,5,5,2,1.05,0,{modular:true,stock:'meat'}),F('kitchencabinetdrawer',2,9,4,1,.95,0,{modular:true,stock:'meat'}),F('kitchenbar',19,10,4,2,1.0,0,{modular:true,stock:'meat'}),F('cardboardboxclosed',3,13,2,2,.8,0,{uniform:true})],
  [rear('bookcaseopenlow',2,4),rear('bookcaseopenlow',20,4),counter(),F('benchcushionlow',3,5,3,2,.65,0,{uniform:true,gym:true}),F('benchcushionlow',20,5,3,2,.65,0,{uniform:true,gym:true}),F('benchcushionlow',3,10,3,2,.65,0,{uniform:true,gym:true}),F('benchcushionlow',20,10,3,2,.65,0,{uniform:true,gym:true}),F('benchcushion',3,14,3,2,.65,0,{uniform:true,gym:true})],
  [rear('bookcaseopen',2,5,1.8),rear('bookcaseopen',19,5,1.8),counter(),rack(2,5,4,2),rack(2,9,4,2),rack(20,5,4,2),rack(20,9,4,2),F('loungechair',3,13,2,2,1,0,{uniform:true}),F('loungesofa',19,13,4,2,1,0,{uniform:true})],
  [rear('bookcaseopen',2,4,1.7),rear('bookcaseopen',20,4,1.7),counter(),F('kitchensink',2,5,4,2,1.0,0,{modular:true}),F('bathroomsinksquare',20,5,3,2,1.0,0,{uniform:true}),F('kitchencabinetdrawer',2,9,4,2,1.0,0,{modular:true,stock:'boxes'}),F('desk',19,9,5,2,1.0,0,{modular:true,stock:'boxes'}),F('cardboardboxclosed',3,13,2,2,.7,0,{uniform:true})],
  [rear('bookcaseopen',2,5,1.75),rear('bookcaseopen',19,5,1.75),counter(),rack(2,5,4,2),rack(20,5,4,2),F('desk',2,9,5,2,1.0,0,{modular:true,stock:'boxes'}),F('desk',19,9,5,2,1.0,0,{modular:true,stock:'boxes'})],
  [rear('kitchencabinet',2,4),rear('kitchencabinet',20,4),counter(),item('car-kit','sedan',2,5,5,5,1.20,0,{uniform:true}),item('car-kit','hatchback-sports',19,5,5,5,1.20,0,{uniform:true}),F('kitchensink',2,12,4,2,1.0,0,{modular:true}),F('dryer',21,12,2,2,1.1,0,{uniform:true})],
  [rear('bookcaseclosedwide',2,4),rear('bookcaseclosedwide',20,4),counter(),F('benchcushionlow',3,8,3,2,.65,0,{uniform:true}),F('benchcushionlow',20,8,3,2,.65,0,{uniform:true}),F('desk',2,12,4,2,.9,0,{modular:true}),F('desk',20,12,4,2,.9,0,{modular:true})],
  [rear('bookcaseclosedwide',2,4),rear('bookcaseclosedwide',20,4),counter(),F('kitchenbar',2,5,5,2,1.0,0,{modular:true,stock:'drinks'}),F('kitchenbar',19,5,5,2,1.0,0,{modular:true,stock:'drinks'}),F('loungesofa',2,10,4,2,1.0,0,{uniform:true}),F('loungesofa',20,10,4,2,1.0,0,{uniform:true}),F('loungechair',3,14,2,2,1.0,0,{uniform:true}),F('loungechair',21,14,2,2,1.0,0,{uniform:true})],
  [rear('bookcaseclosedwide',2,4),rear('cabinettelevision',19,5),F('beddouble',2,5,5,4,.9,0,{uniform:true}),F('loungesofa',19,6,5,2,1.0,0,{uniform:true}),F('kitchenbar',19,11,5,2,1.0,0,{modular:true}),F('desk',2,12,4,2,.9,0,{modular:true})]
 ];
 return rooms[i]||rooms[8];
}
