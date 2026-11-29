// Real browser text at device pixel ratio, never rasterized into pixel art.
export function makeWorldLabels(scene){
 const layer=document.createElement('div');layer.className='world-labels';layer.setAttribute('aria-hidden','true');
 const parent=document.getElementById('canvas');parent.append(layer);
 const items=new Set();
 function add(x,y,text,options={}){
  const el=document.createElement('span');el.className=options.sign?'world-sign':'world-tag';el.textContent=text;
  if(options.sign)el.style.setProperty('--sign-ink',options.color||'#393e3f');
  const q={x,y,el,options};items.add(q);layer.append(el);
  return {setPosition(x,y){q.x=x;q.y=y;return this},destroy(){items.delete(q);el.remove()}};
 }
 function refresh(){
  const c=scene.cameras.main;if(!scene.game.canvas||!c)return;
  const r=scene.game.canvas.getBoundingClientRect(),p=parent.getBoundingClientRect();
  layer.style.left=Math.round(r.left-p.left)+'px';layer.style.top=Math.round(r.top-p.top)+'px';
  layer.style.width=Math.round(r.width)+'px';layer.style.height=Math.round(r.height)+'px';
  const kx=c.zoom*r.width/scene.scale.width,ky=c.zoom*r.height/scene.scale.height;
  for(const q of items){
   const x=(q.x-c.worldView.x)*kx,y=(q.y-c.worldView.y)*ky;
   q.el.hidden=x< -160||x>r.width+160||y< -30||y>r.height+30;if(q.el.hidden)continue;
   if(q.options.sign){
    const width=Math.round(q.options.w*kx),font=Math.floor(Math.max(10,Math.min(25,9*kx,(width-10)/(q.el.textContent.length*.68))));
    q.el.style.width=width+'px';q.el.style.height=Math.max(16,Math.round(13*ky))+'px';q.el.style.fontSize=font+'px';
   }else q.el.style.fontSize=Math.round(Math.max(12,Math.min(18,8*kx)))+'px';
   q.el.style.left=Math.round(x-q.el.offsetWidth/2)+'px';q.el.style.top=Math.round(y-q.el.offsetHeight/2)+'px';
  }
 }
 scene.game.events.on('postrender',refresh);
 scene.events.once('shutdown',()=>{scene.game.events.off('postrender',refresh);items.clear();layer.remove()});
 return {add,refresh};
}
