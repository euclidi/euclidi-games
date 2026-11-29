/* SNAKE LCD Organic v0.1 — direct WebGL 2 pixel renderer */
(function boot(){
  const $=id=>document.getElementById(id),W=480,H=320,version="0.1.15",key="snake-lcd-v1",clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),fmt=n=>String(Math.floor(n)).padStart(4,"0");
  const palettes={olive:["#aab77c","#25351f"],gameboy:["#9bbc0f","#0f380f"],graphite:["#c0c3bc","#252a28"],amber:["#ceba82","#4b341d"],ice:["#b5cdd5","#274353"],inverse:["#26332b","#b8d3af"]};
  const base={mode:"classic",classicArt:"8-bit",tracks:true,movement:"grid",food:"pellets",habitat:"arcade",growth:"instant",boundary:"wall",obstacles:0,speed:96,sensitivity:1,difficulty:"normal",species:"grass",pattern:"diamond",initialSize:5,palette:"auto",grid:.16,presentation:"auto",paper:"#aab77c",ink:"#25351f",contrast:1,ghost:.02,pixel:1,control:"pad",sound:true,music:true,organicAudio:true,ambience:true,preyAudio:true,volume:.35,reduced:matchMedia("(prefers-reduced-motion: reduce)").matches};
  let store={};try{store=JSON.parse(localStorage.getItem(key)||"{}")||{}}catch{}
  if(store.displayRevision!==2&&store.cfg?.ghost===.12)store.cfg.ghost=.02;
  if(!store.modePresentationRevision&&store.cfg?.palette==="olive")store.cfg.palette="auto";
  let cfg={...base,...store.cfg},best=store.best||{},saved=store.saved||null,game=null,running=false,paused=false,menu=true,failed=false,acc=0,last=0,saveAt=0,lastTone=0,ctx=null;
  const save=()=>{try{localStorage.setItem(key,JSON.stringify({cfg,best,saved,displayRevision:2,modePresentationRevision:1}))}catch{}};
  const snapshot=()=>{if(game&&!game.s.dead&&game.cfg.mode!=="classic"){saved={cfg:game.cfg,state:game.serialize()};save()}};
  let canvas=$("screen"),gl=null,program=null,u=null,tex=null,prev=null,soft=null,softImage=null,renderer="webgl2";
  try {
  gl=canvas.getContext("webgl2",{alpha:false,antialias:false,preserveDrawingBuffer:true});
  if(!gl)throw Error("WebGL2 unavailable");
  function shader(type,src){let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
  const vs=shader(gl.VERTEX_SHADER,"#version 300 es\nprecision highp float;out vec2 uv;void main(){vec2 p=vec2((gl_VertexID==1?3.:-1.),(gl_VertexID==2?3.:-1.));gl_Position=vec4(p,0,1);uv=vec2(p.x*.5+.5,.5-p.y*.5);}");
  const fs=shader(gl.FRAGMENT_SHADER,"#version 300 es\nprecision highp float;in vec2 uv;out vec4 col;uniform sampler2D cur;uniform sampler2D prev;uniform vec3 paper;uniform vec3 ink;uniform float ghost;uniform float contrast;uniform float cell;uniform vec2 outputSize;void main(){vec2 logical=vec2(480.,320.);vec2 p=floor(uv*logical/cell)*cell+floor(cell*.5);ivec2 i=ivec2(clamp(p,vec2(0.),logical-1.));float v=texelFetch(cur,i,0).r;float old=texelFetch(prev,i,0).r;v=clamp(max(v,old*ghost)*contrast,0.,1.);vec2 ratio=outputSize/logical*cell;vec2 pix=fract(uv*logical/cell);float grid=step(3.,min(ratio.x,ratio.y))*step(pix.x,0.075)*0.08;v=max(0.,v-grid*v);col=vec4(mix(paper,ink,v),1.);}");
  program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);gl.bindVertexArray(gl.createVertexArray());
  const uniform=n=>gl.getUniformLocation(program,n);u={cur:uniform("cur"),prev:uniform("prev"),paper:uniform("paper"),ink:uniform("ink"),ghost:uniform("ghost"),contrast:uniform("contrast"),cell:uniform("cell"),size:uniform("outputSize")};
  function texture(unit){gl.activeTexture(gl.TEXTURE0+unit);let t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,W,H,0,gl.RED,gl.UNSIGNED_BYTE,null);return t}
  tex=texture(0);prev=texture(1);gl.uniform1i(u.cur,0);gl.uniform1i(u.prev,1);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
  } catch(error) {
    console.warn("LCD GPU initialization failed; using identical pixel buffer in software:",error);
    const replacement=canvas.cloneNode(false);canvas.replaceWith(replacement);canvas=replacement;
    canvas.width=W;canvas.height=H;soft=canvas.getContext("2d",{alpha:false});
    if(!soft){$("message").textContent="Display unavailable in this browser. Settings remain available.";renderer="unavailable";}
    else {softImage=soft.createImageData(W,H);renderer="software-lcd";}
    gl=null;
  }
  const displayInfo=document.querySelector(".stats b");if(displayInfo)displayInfo.textContent=renderer==="webgl2"?"WEBGL 2 / LCD":renderer==="software-lcd"?"SOFTWARE / LCD":"DISPLAY UNAVAILABLE";
  const soundscape=makeSoundscape();let bootTime=0,previewMode="organic",previewGame=null,previewSignature="",previewLast=0,previewHistory=new Uint8Array(W*H),previewCanvas=$("previewCanvas"),previewContext=previewCanvas.getContext("2d",{alpha:false}),previewImage=previewContext?.createImageData(W,H);previewCanvas.width=W;previewCanvas.height=H;
  const pixels=new Uint8Array(W*H),history=new Uint8Array(W*H),depth=new Float32Array(W*H);
  const put=(x,y,v)=>{x|=0;y|=0;if(x>=0&&x<W&&y>=0&&y<H)pixels[y*W+x]=Math.max(pixels[y*W+x],v)};
  const replace=(x,y,v)=>{x|=0;y|=0;if(x>=0&&x<W&&y>=0&&y<H)pixels[y*W+x]=v};
  function rect(x,y,w,h,v){for(let j=0;j<h;j++)for(let i=0;i<w;i++)put(x+i,y+j,v)}
  function line(x,y,X,Y,v){let n=Math.max(Math.abs(X-x),Math.abs(Y-y),1);for(let k=0;k<=n;k++)put(Math.round(x+(X-x)*k/n),Math.round(y+(Y-y)*k/n),v)}
  // Authored indexed pixel masks. Digits are shade indices, not vector placeholders.
  const masks={
    mouse:["000000001100000","000000012210000","000001232321100","001123343443210","012344444434321","123444344444432","123444444443321","012344444433210","001123333321000","000011001100000"],
    frog:["000110000110000","001331001331000","013443113443100","012444444442100","123443333443210","134433443344310","013444444443100","003322222233000","013100000013100","120000000000210"],
    lizard:["00000000110000000","00000001221000000","00000123332100000","00112344443210000","12344444444332110","00112344443210000","00000123332100000","00000001221000000","00000000110000000"],
    grass:["000010000","010010100","001011000","001111010","100111100","011111000","001110100","000110000"],
    reed:["001000100","013001300","012001200","001010100","001111100","000111000","000111000","000010000"],
    cactus:["001100000","013310100","013313310","013313310","013333310","013331100","013310000","013310000","001100000"],
    pellet:["0011100","0123210","1234321","1344431","1234321","0123210","0011100"]
  };
  const shades=[0,65,120,185,240];
  function sprite(mask,x,y,a=0,scale=1,flip=false){let h=mask.length,w=mask[0].length,c=Math.cos(a),s=Math.sin(a);for(let j=0;j<h;j++)for(let i=0;i<w;i++){let v=Number(mask[j][i]);if(!v)continue;let xx=(i-(w-1)/2)*scale,yy=(j-(h-1)/2)*scale*(flip?-1:1);for(let oy=0;oy<scale;oy++)for(let ox=0;ox<scale;ox++)put(Math.round(x+c*xx-s*yy)+ox,Math.round(y+s*xx+c*yy)+oy,shades[v])}}
  function presentation(g){if(g.cfg.mode==="classic")return "classic";if(g.cfg.mode==="organic")return "organic";return g.cfg.presentation==="classic"||g.cfg.presentation==="organic"?g.cfg.presentation:g.classic?"classic":"organic"}
  function currentPalette(mode){let k=cfg.palette==="auto"?(mode==="classic"?(cfg.classicArt==="64-bit"?"graphite":cfg.classicArt==="Modern"?"ice":cfg.classicArt==="16-bit"?"amber":"gameboy"):"olive"):cfg.palette;return k==="custom"?[cfg.paper,cfg.ink]:palettes[k]||palettes.olive}
  // Draw only nearby periodic copies; avoid nine full renders per object.
  function terrainCopies(p,c,pad,draw){const xs=[0],ys=[0];if(c.boundary==="wrap"){if(p.x<pad)xs.push(W);if(p.x>W-pad)xs.push(-W);if(p.y<pad)ys.push(H);if(p.y>H-pad)ys.push(-H)}for(const dx of xs)for(const dy of ys)draw(dx||dy?{...p,x:p.x+dx,y:p.y+dy,sourceX:p.x}:p)}
  // Organic ink hierarchy: paper, substrate, contact, vegetation, living surfaces, accents.
  // Light is fixed in world space (upper-left); rotating a creature cannot rotate its light source.
  const organicTones=[0,16,28,40,56,72,88,104,120,136,152,168,184,200,216,232,248,255];
  function organicInk(v){let best=organicTones[0];for(const k of organicTones)if(Math.abs(k-v)<Math.abs(best-v))best=k;return best}
  function organicSurface(base,nx,ny,height){return organicInk(clamp(base+24*nx+36*ny-32*height,72,216))}
  function organicOutline(nx,ny){return organicInk(192+18*nx+22*ny)}
  function ground(s,c,style){pixels.fill(0);depth.fill(1e5);for(let i=0;i<4800;i++){let x=(i*137+Math.floor(i/11)*19)%W,y=(i*71+Math.floor(i/7)*29)%H;if(style!=="classic"&&c.habitat!=="arcade")put(x,y,10+(i%4)*4)}
    if(style!=="classic"&&c.habitat==="wetlands")for(let y=12;y<H;y+=13)for(let x=(y*13)%24;x<W;x+=24){line(x,y,x+7,y,24);put(x+9,y+1,20)}
    if(style!=="classic")for(const plant of s.plants)terrainCopies(plant,c,32,p=>{if(c.habitat==="desert"){sprite(masks.cactus,p.x,p.y,(p.v-1.5)*.19,1)}else{grassTuft(p,s.age,true);grassTuft(p,s.age,false)}});
    if(style!=="classic"&&cfg.tracks!==false)for(const p of s.marks||[]){
      const age=s.age-p.born,fade=clamp(1-age/10,0,1),ink=Math.round(fade*(c.habitat==="desert"?100:c.habitat==="wetlands"?83:73));
      if(ink<3)continue;const co=Math.cos(p.a),si=Math.sin(p.a);terrainCopies(p,c,8,p=>{
      if(p.type==="snake"){line(p.x-co*4,p.y-si*4,p.x+co*3,p.y+si*3,ink);for(const side of [-1,1])line(p.x-co*3-si*side*2,p.y-si*3+co*side*2,p.x+co*3-si*side*2,p.y+si*3+co*side*2,ink*.54)}
      else{put(p.x,p.y,ink);for(const side of [-1,0,1])put(p.x+co*1.6-si*side,p.y+si*1.6+co*side,ink*.83);if(p.type==="lizard"||p.type==="frog")put(p.x+co*3,p.y+si*3,ink*.65)}
      });
    }
    for(const r of s.rocks){
      if(style==="classic"&&volumetricArt(c))continue;
      if(c.mode==="classic"||c.movement==="grid"){for(let y=0;y<r.h;y++)for(let x=0;x<r.w;x++){let edge=x<2||y<2||x>=r.w-2||y>=r.h-2;let n=((x*19+y*43+r.x*7)^((x+y)*13))&15;put(r.x+x,r.y+y,edge?145:y<4?185:55+n*4)}continue}
      for(let y=r.y-4;y<=r.y+r.h+7;y++)for(let x=r.x-4;x<=r.x+r.w+7;x++)if(rockField(r,x-3,y-3)<1.05)put(x,y,44);
      for(let y=r.y-4;y<=r.y+r.h+4;y++)for(let x=r.x-4;x<=r.x+r.w+4;x++){
        const f=rockField(r,x,y);if(f>=1)continue;const lx=(x-r.x)/r.w,ly=(y-r.y)/r.h,n=((x*19+y*43+r.x*7)^((x+y)*13))&7;
        let shade=f>.88?organicOutline(lx-.5,ly-.5)-32:organicSurface(139,lx-.5,ly-.5,Math.sqrt(Math.max(0,1-f*f)))+(n%3-1)*8;
        if(r.kind==="log"||r.kind==="root"){shade=f>.88?192:104+Math.round(ly*55)+n*3;if(Math.abs(ly-.35-.11*Math.sin(lx*11))<.075||Math.abs(ly-.64-.07*Math.cos(lx*13))<.055)shade+=43;if(r.kind==="log"&&lx<.23)shade=125+Math.round(35*Math.cos(Math.hypot((lx-.05)*3,ly-.5)*19));}
        if((!r.kind||r.kind==="rock")&&f<.78&&Math.abs(ly-.30-.18*Math.sin(lx*7+r.y))<.07)shade-=31;
        if(c.habitat==="wetlands"&&ly>.62&&f<.87&&n<4)shade+=27;
        replace(x,y,organicInk(shade));
      }
    }
    if(style==="classic"){if(c.classicArt==="16-bit"||c.classicArt==="32-bit"){const rich=c.classicArt==="32-bit";for(let y=8;y<H;y+=16)for(let x=8;x<W;x+=16){if(((x+y)/16)%2===0)put(x-5,y-5,rich?28:17);if(rich&&((x*7+y*3)%29)<8){line(x+4,y+5,x+3,y+1,45);line(x+4,y+5,x+7,y+2,39);put(x+4,y+5,66)}else if(rich&&(x+y)%48===0){put(x-5,y+4,47);put(x-4,y+5,33);put(x-3,y+5,26)}}}const shade=Math.round(255*clamp(Number(cfg.grid??.16),0,.5)*(c.classicArt==="16-bit"?.32:.65));if(shade>0){for(let x=0;x<W;x+=16)line(x,0,x,H-1,shade);for(let y=0;y<H;y+=16)line(0,y,W-1,y,shade)}}
    if(c.boundary==="wall"){const ornate=style==="classic"&&c.classicArt==="32-bit";for(let x=0;x<W;x+=3){put(x,1,130);put(x,H-2,130);if(ornate){put(x,3,76);put(x,H-4,76)}}for(let y=0;y<H;y+=3){put(1,y,130);put(W-2,y,130);if(ornate){put(3,y,76);put(W-4,y,76)}}}
  }
  function grassTuft(p,time,shadow=false,front=false){
    const size=p.size||7,bx=p.bx||0,by=p.by||0;const blade=(x,y,X,Y,ink)=>{if(!front){line(x,y,X,Y,ink);return}const n=Math.max(Math.abs(X-x),Math.abs(Y-y),1);for(let k=0;k<=n;k++){const xx=Math.round(x+(X-x)*k/n),yy=Math.round(y+(Y-y)*k/n);if(xx>=0&&xx<W&&yy>=0&&yy<H&&depth[yy*W+xx]>1)put(xx,yy,ink)}};for(let i=0;i<5;i++){if(front&&i%2===0)continue;const a=(p.v||0)*.73+i*2.399,rootX=p.x+Math.cos(a)*1.9,rootY=p.y+Math.sin(a)*1.7,h=size*(.52+.11*i),sway=cfg.reduced?0:Math.sin(time*1.6+(p.sourceX??p.x)*.09+i)*.65,dx=Math.cos(a)*h*.54+bx+sway,dy=Math.sin(a)*h*.44-h*.57+by;let px=rootX,py=rootY;for(let t=1;t<=5;t++){let q=t/5,x=rootX+dx*q*q,y=rootY+dy*q;if(shadow){line(px+2,py+2,x+2+q*3,y+2+q*2,28+Math.round(q*15))}else{blade(px,py,x,y,organicInk((front?88:104)+i*8-q*24));if(t<3&&i%2===0&&!front)put(x+1,y,88)}px=x;py=y}}}
  function gridDelta(d,n,c){return c.boundary==="wrap"?((d+n/2)%n+n)%n-n/2:d}
  function gridCoord(x,n,c){return c.boundary==="wrap"?((x%n)+n)%n:x}
  function volumetricArt(c){return c.classicArt==="64-bit"||c.classicArt==="Modern"}
  // Actual 3D meshes, projected into the shared indexed LCD with a depth buffer.
  function classicVolume(g){
    const c=g.cfg,s=g.s,modern=c.classicArt==="Modern",sides=modern?16:6,step=modern?2:4;
    const wrap=c.boundary==="wrap",proj=v=>[v[0],v[1]-v[2]*.48,-v[2],v[3]];
    const ink=(nx,ny,nz,base)=>clamp(base+58*(nx*.40+ny*.52-nz*.75),45,245);
    function triangle(A,B,C,flat=false,pattern=0){
      const a=proj(A),b=proj(B),c0=proj(C),den=(b[1]-c0[1])*(a[0]-c0[0])+(c0[0]-b[0])*(a[1]-c0[1]);if(Math.abs(den)<.00001)return;
      const x0=Math.floor(Math.min(a[0],b[0],c0[0])),x1=Math.ceil(Math.max(a[0],b[0],c0[0])),y0=Math.floor(Math.min(a[1],b[1],c0[1])),y1=Math.ceil(Math.max(a[1],b[1],c0[1]));
      for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
        const u=((b[1]-c0[1])*(x-c0[0])+(c0[0]-b[0])*(y-c0[1]))/den,v=((c0[1]-a[1])*(x-c0[0])+(a[0]-c0[0])*(y-c0[1]))/den,w=1-u-v;
        if(u<-.0001||v<-.0001||w<-.0001)continue;
        const px=wrap?gridCoord(x,W,g.cfg):x,py=wrap?gridCoord(y,H,g.cfg):y;if(px<0||px>=W||py<0||py>=H)continue;const i=py*W+px,z=u*a[2]+v*b[2]+w*c0[2];
        if(z>=depth[i])continue;depth[i]=z;
        let shade=flat?Math.round((a[3]+b[3]+c0[3])/3/20)*20:u*a[3]+v*b[3]+w*c0[3];
        if(pattern&&modern)shade+=((px*13+py*7)%11===0?8:0);
        replace(px,py,clamp(Math.round(shade),0,255));
      }
    }
    function quad(a,b,c,d,pattern=0){triangle(a,b,c,!modern,pattern);triangle(a,c,d,!modern,pattern)}
    function ball(x,y,z,rx,ry,rz,base,rot=0){
      const rings=modern?8:4,N=modern?14:6,verts=[];
      for(let j=0;j<=rings;j++){const ph=Math.PI*j/rings,ring=[];for(let i=0;i<N;i++){const th=i*Math.PI*2/N,nx=Math.sin(ph)*Math.cos(th),ny=Math.sin(ph)*Math.sin(th),nz=Math.cos(ph),u=nx*rx,v=ny*ry;
        ring.push([x+u*Math.cos(rot)-v*Math.sin(rot),y+u*Math.sin(rot)+v*Math.cos(rot),z+nz*rz,ink(nx*Math.cos(rot)-ny*Math.sin(rot),nx*Math.sin(rot)+ny*Math.cos(rot),nz,base)]);}verts.push(ring);}
      for(let j=1;j<=rings;j++)for(let i=0;i<N;i++){let k=(i+1)%N;quad(verts[j-1][i],verts[j-1][k],verts[j][k],verts[j][i]);}
    }
    function shadow(x,y,r){for(const dx of wrap?[-W,0,W]:[0])for(const dy of wrap?[-H,0,H]:[0])if(x+dx>-16&&x+dx<W+16&&y+dy>-16&&y+dy<H+16)ellipse(x+dx+2,y+dy+2,r+1,r*.68,modern?48:58)}
    for(let y=4;y<H;y+=8)for(let x=4;x<W;x+=8){const n=((x*19+y*37)^(x*y))&31;if(modern){if(n<8){put(x,y,24+n);put(x+1,y+1,20+n)}if(n===12)line(x,y,x+2,y-3,35)}else if(n<9){rect(x,y,2,2,29+n);put(x+3,y,18)}}
    for(const r of s.rocks){const h=modern?6:8,x=r.x,y=r.y,w=r.w,l=r.h;const v=(x,y,z,k)=>[x,y,z,k];
      quad(v(x,y+l,0,160),v(x+w,y+l,0,160),v(x+w,y+l,h,175),v(x,y+l,h,175));
      quad(v(x+w,y,0,192),v(x+w,y+l,0,192),v(x+w,y+l,h,175),v(x+w,y,h,175));
      quad(v(x,y,h,105),v(x+w,y,h,121),v(x+w,y+l,h,142),v(x,y+l,h,124),1);
    }
    for(const f of s.food){shadow(f.x,f.y,5);const bob=c.reduced?0:Math.sin(s.age*4+f.x*.1)*.65;ball(f.x,f.y,5+bob,4.8,4.5,4.6,169);ball(f.x+1,f.y,10+bob,1,1,1.9,200);if(modern)ball(f.x+3,f.y-1,10+bob,2.5,.9,.55,142,.5)}
    const raw=g.classic?s.cells.map(p=>({x:p.x*16+8,y:p.y*16+8})):g.visualBody().filter((_,i)=>i%3===0);if(!raw.length)return;
    const path=[{...raw[0]}];for(let i=1;i<raw.length;i++){const q=path.at(-1),p=raw[i];path.push({x:q.x+gridDelta(p.x-raw[i-1].x,W,c),y:q.y+gridDelta(p.y-raw[i-1].y,H,c)})}
    const points=[path[0]];
    for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/step));for(let j=1;j<=n;j++)points.push({x:a.x+(b.x-a.x)*j/n,y:a.y+(b.y-a.y)*j/n})}
    for(let i=0;i<points.length;i++){const p=points[i],t=i/Math.max(1,points.length-1),r=5.4*Math.min(1,.28+(1-t)*4);shadow(gridCoord(p.x,W,c),gridCoord(p.y,H,c),r)}
    const rings=[];
    for(let i=0;i<points.length;i++){
      const p=points[i],before=points[Math.max(0,i-1)],after=points[Math.min(points.length-1,i+1)],a=Math.atan2(after.y-before.y,after.x-before.x),t=i/Math.max(1,points.length-1),r=5.5*Math.min(1,.26+(1-t)*4),ring=[];
      for(let k=0;k<sides;k++){const ph=k*Math.PI*2/sides,n=Math.cos(ph),nz=Math.sin(ph),z=r*.92+nz*r*.9,base=modern?158+((Math.floor(i/3)%5===0)?20:0):158+((Math.floor(i/2)%4===0)?24:0);ring.push([p.x-Math.sin(a)*n*r,p.y+Math.cos(a)*n*r,z,ink(-Math.sin(a)*n,Math.cos(a)*n,nz,base)])}
      rings.push(ring);
    }
    for(let j=1;j<rings.length;j++)for(let k=0;k<sides;k++){const l=(k+1)%sides;quad(rings[j-1][k],rings[j-1][l],rings[j][l],rings[j][k],1)}
    const head=path[0],a=s.head.a||0,co=Math.cos(a),si=Math.sin(a);ball(head.x+co*1.2,head.y+si*1.2,5,6.6,5.2,4.7,150,a);
    for(const side of [-1,1]){const x=head.x+co*3-si*side*3.2,y=head.y+si*3+co*side*3.2;ball(x,y,8,1.35,1.35,1.25,241);if(modern)ball(x+co*.55,y+si*.55,9,.65,.65,.5,68)}
  }
  function classicSnake(g){if(volumetricArt(g.cfg)){classicVolume(g);return}if((g.cfg.classicArt||"8-bit")!=="8-bit"){classicIllustrated(g);return}const pts=g.classic?g.s.cells.map(p=>({x:p.x*16+8,y:p.y*16+8})):g.visualBody().filter((_,i)=>i%3===0);for(let i=pts.length-1;i>=0;i--){let p=pts[i],x=Math.round(p.x)-6,y=Math.round(p.y)-6;rect(x,y,13,13,226);if(i>0&&g.classic){const q=pts[i-1],dx=gridDelta(q.x-p.x,W,g.cfg),dy=gridDelta(q.y-p.y,H,g.cfg);if(Math.abs(dx)+Math.abs(dy)===16){for(let k=0;k<=16;k++)for(let j=-3;j<=3;j++)put(gridCoord(Math.round(p.x+dx*k/16+(dy?j:0)),W,g.cfg),gridCoord(Math.round(p.y+dy*k/16+(dx?j:0)),H,g.cfg),226)}}if(i===0){const a=g.s.head.a||0;for(const sign of [-1,1]){const ex=Math.round(p.x+Math.cos(a)*3-Math.sin(a)*sign*3),ey=Math.round(p.y+Math.sin(a)*3+Math.cos(a)*sign*3);replace(ex,ey,0);replace(ex+1,ey,0)}}}}
  function classicRibbon(g){
    const s=g.s,c=g.cfg,pts=s.cells.map(p=>({x:p.x*16+8,y:p.y*16+8})),r=5.5;
    const plot=(x,y,v)=>replace(gridCoord(x,W,c),gridCoord(y,H,c),v);
    for(let i=1;i<pts.length;i++){
      const p=pts[i-1],q=pts[i],dx=gridDelta(q.x-p.x,W,c),dy=gridDelta(q.y-p.y,H,c),d=Math.hypot(dx,dy);if(!d||d>24)continue;
      for(let y=Math.floor(Math.min(p.y,p.y+dy)-7);y<=Math.ceil(Math.max(p.y,p.y+dy)+7);y++)for(let x=Math.floor(Math.min(p.x,p.x+dx)-7);x<=Math.ceil(Math.max(p.x,p.x+dx)+7);x++){
        const u=clamp(((x-p.x)*dx+(y-p.y)*dy)/(d*d),0,1),xx=x-p.x-u*dx,yy=y-p.y-u*dy,rr=r*(i===pts.length-1?1-.55*u:1),dist=Math.hypot(xx,yy)/rr,px=gridCoord(x,W,c),py=gridCoord(y,H,c);if(px<0||px>=W||py<0||py>=H||dist>1)continue;
        const k=py*W+px;if(dist>=depth[k])continue;depth[k]=dist;
        const side=(-xx*dy+yy*dx)/d/rr,band=(Math.floor((i*16+u*d)/4)%3===0);
        plot(x,y,dist>.87?218:side<-.45?85:side>.48?177:band?149:128);
      }
    }
    const p=pts[0],a=s.head.a||0,co=Math.cos(a),si=Math.sin(a);
    for(let y=-7;y<=7;y++)for(let x=-7;x<=7;x++){const u=x*co+y*si,v=-x*si+y*co;if(u>=-5&&u<=7&&Math.abs(v)<=Math.min(6,7-Math.max(0,u-3)))plot(p.x+x,p.y+y,Math.abs(v)>=5||u===7?239:v<-2?91:148)}
    for(const side of [-1,1]){const x=Math.round(p.x+co*3-si*side*3),y=Math.round(p.y+si*3+co*side*3);plot(x,y,28);plot(x+Math.round(co),y+Math.round(si),245)}
  }
  function classicIllustrated(g){
    if(g.cfg.classicArt==="16-bit"&&g.classic){classicRibbon(g);return}
    if(g.cfg.classicArt==="32-bit"&&g.classic){
      const s=g.s,c=g.cfg,points=[];
      // Grid rules remain exact; interpolate only the visual path along each occupied cell.
      for(let i=0;i<s.cells.length;i++){
        const p=s.cells[i],x=p.x*16+8,y=p.y*16+8;
        if(i===0)points.push({x,y});
        else{const q=points.at(-1),dx=gridDelta(x-q.x,W,c),dy=gridDelta(y-q.y,H,c);
          if(Math.hypot(dx,dy)>30){points.push({x,y});continue}
          for(let k=1;k<=4;k++)points.push({x:gridCoord(q.x+dx*k/4,W,c),y:gridCoord(q.y+dy*k/4,H,c)});
        }
      }
      if(points.length>1)snake(points,s.head.a,{...s,bolus:[],capture:null},{...c,species:"grass",pattern:"diamond",reduced:true,gridArt:true});
      return;
    }
    const advanced=g.cfg.classicArt==="32-bit",pts=g.classic?g.s.cells.map(p=>({x:p.x*16+8,y:p.y*16+8})):g.visualBody().filter((_,i)=>i%3===0),radius=advanced?6.6:6;
    for(let i=pts.length-1;i>=0;i--){
      const p=pts[i],q=pts[i-1],r=i===pts.length-1?radius*.77:radius;
      if(q){let dx=gridDelta(q.x-p.x,W,g.cfg),dy=gridDelta(q.y-p.y,H,g.cfg),n=Math.ceil(Math.hypot(dx,dy));if(n>0&&n<24)for(let j=0;j<=n;j++)ellipse(gridCoord(p.x+dx*j/n,W,g.cfg),gridCoord(p.y+dy*j/n,H,g.cfg),r-1,r-1,175)}
      if(advanced)ellipse(p.x+2,p.y+3,r+1,r,65);
      for(let y=Math.floor(p.y-r);y<=Math.ceil(p.y+r);y++)for(let x=Math.floor(p.x-r);x<=Math.ceil(p.x+r);x++){const d=Math.hypot(x-p.x,y-p.y)/r;if(d<=1)replace(x,y,d>.77?226:Math.round((advanced?120:155)+d*30+(y-p.y)*3))}
      if(i>0){if(advanced){for(let k=-3;k<=3;k+=3){put(p.x+k,p.y-2,195);put(p.x+k+1,p.y+1,195);put(p.x+k,p.y+3,195)}}else{line(p.x-3,p.y,p.x+3,p.y,199);put(p.x,p.y-2,227);put(p.x,p.y+2,227)}}
      else{const a=g.s.head.a||0,co=Math.cos(a),si=Math.sin(a);for(const side of [-1,1]){const x=p.x+co*2-si*side*3,y=p.y+si*2+co*side*3;ellipse(x,y,1.5,1.5,255);replace(Math.round(x),Math.round(y),12)}if(advanced){put(p.x+co*5-si,p.y+si*5+co,240);put(p.x+co*5+si,p.y+si*5-co,240)}}
    }
  }
  function classicFood(f,c){const x=Math.round(f.x),y=Math.round(f.y),art=c.classicArt||"8-bit";
    if(art==="8-bit"){rect(x-3,y-3,7,7,242);replace(x,y,0);return}
    if(art==="32-bit"){ellipse(x+2,y+3,6,4,70);ellipse(x,y,5,5,220);for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){const d=Math.hypot(i,j);if(d<3.8)replace(x+i,y+j,Math.round(125+d*13+j*5))}line(x,y-4,x+1,y-7,228);line(x+1,y-6,x+5,y-7,170);put(x-2,y-2,44);return}
    ellipse(x-2,y+1,4,4,222);ellipse(x+2,y+1,4,4,222);replace(x-3,y-1,90);replace(x-2,y-1,90);replace(x-3,y,110);
    line(x,y-3,x+1,y-6,220);line(x+1,y-5,x+4,y-6,158);
  }
  // Creature rasterizer: all shading is indexed into the existing LCD buffer.
  function ellipse(x,y,rx,ry,ink){
    for(let yy=Math.floor(y-ry);yy<=Math.ceil(y+ry);yy++)for(let xx=Math.floor(x-rx);xx<=Math.ceil(x+rx);xx++)
      if(((xx-x)/rx)**2+((yy-y)/ry)**2<=1)put(xx,yy,ink);
  }
  function prey(f,c){
    const copies=c.boundary==="wrap"?[-1,0,1].flatMap(i=>[-1,0,1].map(j=>({...f,x:f.x+i*W,y:f.y+j*H}))).filter(p=>p.x>-26&&p.x<W+26&&p.y>-26&&p.y<H+26):[f];
    for(const p of copies)preySprite(p,c);
  }
  function preySprite(f,c){
    const frog=f.type==="frog",mouse=f.type==="mouse",z=f.z||0,a=f.a||0,co=Math.cos(a),si=Math.sin(a),phase=(f.frame||0)*Math.PI*.5,pace=c.reduced?0:Math.min(1,(f.v||0)/40),cx=f.x,cy=f.y-z,scale=f.scale??1;
    const local=(u,v)=>[cx+(u*co-v*si)*scale,cy+(u*si+v*co)*scale];
    const dot=(u,v,k)=>{let [x,y]=local(u,v);replace(Math.round(x),Math.round(y),k)};
    const coverage=new Map();
    function shape(u,v,rx,ry,ink,tilt=0){
      rx*=scale;ry*=scale;const [x,y]=local(u,v),ang=a+tilt,cc=Math.cos(ang),ss=Math.sin(ang),rr=Math.ceil(Math.max(rx,ry)+1);
      for(let yy=Math.floor(y)-rr;yy<=Math.ceil(y)+rr;yy++)for(let xx=Math.floor(x)-rr;xx<=Math.ceil(x)+rr;xx++){
        const dx=xx-x,dy=yy-y,lu=dx*cc+dy*ss,lv=-dx*ss+dy*cc,k=(lu/rx)**2+(lv/ry)**2;
        if(k<=1&&xx>=0&&xx<W&&yy>=0&&yy<H){const key=yy*W+xx,nx=(lu/rx)*cc-(lv/ry)*ss,ny=(lu/rx)*ss+(lv/ry)*cc;coverage.set(key,{xx,yy,nx,ny});replace(xx,yy,organicSurface(ink,nx,ny,Math.sqrt(Math.max(0,1-k))))}
      }
    }
    function limb(u,v,ku,kv,fu,fv,ink=205){
      const p=local(u,v),k=local(ku,kv),q=local(fu,fv);
      line(...p,...k,ink);line(...k,...q,ink);ellipse(q[0],q[1],Math.max(.4,1.1*scale),Math.max(.4,.9*scale),216);
    }
    if(!f.swallowing)ellipse(f.x+3,f.y+3,frog?7:9,frog?5:3,z?32:49);
    if(mouse){
      let old=local(-7,0);for(let k=1;k<=10;k++){let q=local(-7-k*1.22,Math.sin(k*.42+phase*.30)*k*.38);line(...old,...q,135);old=q}
      for(const side of [-1,1]){let sw=Math.sin(phase+side*1.57)*pace;limb(-4,side*2,-5+sw*2,side*4,-7+sw*2,side*5);limb(3,side*2,3-sw*2,side*3,5-sw*2,side*4)}
      const breathe=c.reduced?0:Math.sin((f.phase||0)*5)*.28;shape(-2,0,f.activity==="hide"?6.2:7.2,(f.activity==="hide"?3.8:4.5)+breathe,145);shape(4+(f.activity==="sniff"&&!c.reduced?Math.sin((f.phase||0)*15)*.6:0),0,4.9,3.4,153);
      for(const side of [-1,1]){shape(1.7,side*3.1,2.1,2.3,112);dot(1.8,side*3.2,62);dot(6,side*1.9,255)}
      if(f.activity==="groom"&&!c.reduced){const side=f.x%2<1?-1:1,sw=Math.sin((f.phase||0)*26);limb(-3,side*2,0,side*5,1+sw*1.4,side*(3.5+sw*.7),235)}
      dot(8,0,246);for(const side of [-1,1]){line(...local(7,side),...local(10,side*3.2),88)}
      for(let i=0;i<5;i++)dot(-5+i*1.5,-1+(i%2),175);
    }else if(frog){
      const ext=z>0?Math.sin(Math.PI*clamp(z/8,0,1))*.7+.45:.08;
      for(const side of [-1,1]){
        shape(-3,side*4,4.5,2.5,151,side*.55);
        limb(-3,side*3,-6-ext*3,side*(5+ext*2),-3-ext*8,side*(7+ext*2));limb(4,side*2,5,side*4,7,side*5);
        for(let i=-1;i<=1;i++)line(...local(-3-ext*8,side*(7+ext*2)),...local(-4-ext*8+i,side*(8+ext*2)),154);
      }
      shape(-1,0,6.4,5.1+(c.reduced?0:Math.sin((f.phase||0)*5)*.35),140);shape(3,0,4.8,4.9,152);
      for(const side of [-1,1]){shape(5,side*3.6,2.5,2.3,176);dot(6,side*4,255);dot(5,side*3,54)}
      for(let i=0;i<6;i++)dot(-4+i*1.5,Math.sin(i*2.4)*2,207);
      line(...local(7,-2),...local(7,2),195);
    }else{
      let old=local(-5,0);for(let k=1;k<=13;k++){let q=local(-5-k*1.1,Math.sin(k*.37-phase*.42)*Math.min(4,k*.38));line(...old,...q,169);if(k<6)line(old[0],old[1]+1,q[0],q[1]+1,142);old=q}
      for(const side of [-1,1]){let sw=Math.sin(phase+side*1.57)*pace;limb(-4,side*2,-5+sw*3,side*5,-2+sw*3,side*6);limb(4,side*2,3-sw*3,side*5,6-sw*3,side*6);for(let i=0;i<3;i++)dot(6-sw*3+i,side*6,180)}
      shape(-1,0,8,3.2,142);shape(6,0,4.4,2.6,165);
      for(let i=0;i<10;i++)dot(-7+i*1.3,(i%2?1:-1),198);
      for(const side of [-1,1])dot(7,side*1.7,255);
      dot(10,0,228);
    }
    // Outline the combined silhouette, not each overlapping anatomical ellipse.
    for(const [key,p] of coverage){if(p.xx===0||p.xx===W-1||p.yy===0||p.yy===H-1)continue;if([key-1,key+1,key-W,key+W].some(k=>!coverage.has(k))&&pixels[key]<232)replace(p.xx,p.yy,organicOutline(p.nx,p.ny))}
  }
  function snake(points,angle,s,c){
    if(points.length<2)return;
    const wrapping=c.boundary==="wrap",axis=(d,m)=>wrapping?(d>m/2?d-m:d< -m/2?d+m:d):d,wrap=(v,m)=>(v%m+m)%m;
    const dims=snakeDimensions(c.species),{width,hw}=dims,hl=c.gridArt?Math.min(6.5,dims.hl):dims.hl;
    const h=points[0],co=Math.cos(angle),si=Math.sin(angle),viper=c.species==="viper";
    let total=0,seg=[];
    for(let i=1;i<points.length;i++){let a=points[i-1],b=points[i],dx=axis(b.x-a.x,W),dy=axis(b.y-a.y,H),d=Math.hypot(dx,dy);if(d>.01&&d<40){seg.push({a,dx,dy,d,along:total});total+=d}}
    const feeding=!c.gridArt&&s.capture&&s.capture.type!=="pellet"&&s.capture.age<.38&&!c.reduced;
    const gape=feeding?Math.sin(Math.PI*clamp(s.capture.age/.38,0,1)):0;
    const rawRadius=z=>snakeRadius(c.species,z<0?z*dims.hl/hl:z,total,s.bolus||[])+(z<0?gape*width*.42*Math.sin(Math.PI*clamp(-z/hl,0,1)):0);
    const step=.5,start=-hl,n=Math.ceil((total-start)/step)+2,radii=new Float32Array(n);
    for(let i=0;i<n;i++)radii[i]=rawRadius(start+i*step);
    const radius=z=>{const f=clamp((z-start)/step,0,n-1),i=Math.floor(f),t=f-i;return radii[i]*(1-t)+radii[Math.min(i+1,n-1)]*t};
    const snout={x:h.x+co*hl,y:h.y+si*hl};
    seg.unshift({a:snout,dx:-co*hl,dy:-si*hl,d:hl,along:-hl});
    function plot(x,y,v){if(wrapping){x=wrap(x,W);y=wrap(y,H)}replace(x,y,v)}
    for(const q of seg){const n=Math.max(1,Math.ceil(q.d/3));for(let k=0;k<=n;k++){const t=k/n,x=q.a.x+q.dx*t,y=q.a.y+q.dy*t,r=radius(q.along+q.d*t);terrainCopies({x:gridCoord(x+2,W,c),y:gridCoord(y+3,H,c)},c,r+2,p=>ellipse(p.x,p.y,r*.95+1,r*.70+1,40))}}
    for(let j=seg.length-1;j>=0;j--){
      let {a,dx,dy,d,along}=seg[j],rmax=Math.max(radius(along),radius(along+d*.25),radius(along+d*.5),radius(along+d*.75),radius(along+d))+2;
      for(let y=Math.floor(Math.min(a.y,a.y+dy)-rmax);y<=Math.ceil(Math.max(a.y,a.y+dy)+rmax);y++)for(let x=Math.floor(Math.min(a.x,a.x+dx)-rmax);x<=Math.ceil(Math.max(a.x,a.x+dx)+rmax);x++){
        let px=wrapping?wrap(x,W):x,py=wrapping?wrap(y,H):y;if(px<0||px>=W||py<0||py>=H)continue;
        const t=clamp(((x-a.x)*dx+(y-a.y)*dy)/(d*d),0,1),rx=x-a.x-t*dx,ry=y-a.y-t*dy,z=along+t*d,r=radius(z),rad=Math.hypot(rx,ry)/r,k=py*W+px;
        if(rad>1||rad>=depth[k])continue;depth[k]=rad;
        const lateral=clamp((-rx*dy+ry*dx)/d/r,-1,1),light=Math.sqrt(Math.max(0,1-rad*rad)),row=Math.floor((lateral+1)*2.4),sc=((z+10000+(row%2)*1.8)%3.6),patternBlend=clamp((z+width*.7)/(width*1.8),0,1);
        const nx=rx/r,ny=ry/r;
        let shade=c.gridArt?(rad>.89?220:155-light*37+lateral*24):(rad>.89?organicOutline(nx,ny):organicSurface(155,nx,ny,light));
        if(rad<.89){
          if(c.pattern==="diamond"&&Math.abs(lateral)<.69&&Math.abs((z%18)-9)<(1-Math.abs(lateral)/.69)*8)shade+=(viper?65:48)*patternBlend;
          if(c.pattern==="banded"&&z>=0&&z%18<6)shade+=63*patternBlend;
          if(c.pattern==="speckled"&&((Math.floor(z/3)*17+row*13)%7)<2)shade+=41*patternBlend;
          if(sc<.65&&Math.abs(lateral)>.10)shade+=16;
          if(sc>2.8&&rad<.5)shade-=12;
          if(z<0&&viper&&Math.abs(lateral)<.30)shade+=21*(1-patternBlend);
        }
        plot(x,y,c.gridArt?clamp(Math.round(shade),0,255):organicInk(clamp(shade,0,255)));
      }
    }
    const local=(u,v)=>[Math.round(h.x+u*co-v*si),Math.round(h.y+u*si+v*co)];
    const mark=(u,v,k)=>{let [x,y]=local(u,v);const px=wrapping?wrap(x,W):x,py=wrapping?wrap(y,H):y;if(px>=0&&px<W&&py>=0&&py<H&&depth[py*W+px]<=1)plot(x,y,k)};
    for(const side of [-1,1]){
      const eyeU=hl*(viper?.22:.28),eyeV=side*hw*(viper?.58:.60);
      mark(eyeU,eyeV,251);mark(eyeU-1,eyeV,245);mark(eyeU+1,eyeV,238);mark(eyeU,eyeV-side,53);
      if(viper)mark(eyeU+.4,eyeV+side,247);
      mark(hl*.73,side*hw*.19,245);
      if(viper)mark(hl*.48,side*hw*.31,212);
    }
    // A dark central gape and shaded jaw margins articulate during swallowing.
    if(feeding){
      for(let u=hl*.44;u<hl*.99;u+=.65){
        const opening=Math.max(.4,gape*hw*.46*Math.sin(Math.PI*(u/hl-.35)/.65));
        for(let v=-opening;v<=opening;v+=.7)mark(u,v,252);
        mark(u,-opening-1,105);mark(u,opening+1,151);
      }
    }
    const flick=!c.reduced&&((s.age*1.17)%1)<.11&&!s.capture;
    if(flick){let n=4+Math.sin((s.age*1.17%1)/.11*Math.PI)*6;const stroke=(a,b)=>{const count=Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]),1);for(let i=0;i<=count;i++)plot(Math.round(a[0]+(b[0]-a[0])*i/count),Math.round(a[1]+(b[1]-a[1])*i/count),216)};stroke(local(hl,0),local(hl+n,0));stroke(local(hl+n,0),local(hl+n+3,-2));stroke(local(hl+n,0),local(hl+n+3,2))}
    
  }
  function drawScene(g){
    const s=g.s,c=g.cfg,style=presentation(g);ground(s,c,style);
    for(const f of s.food){
      if(f.type==="pellet"||style==="classic"){
        if(style==="classic"){if(!volumetricArt(c))classicFood(f,c)}
        else sprite(masks.pellet,f.x,f.y,0,1);continue
      }
      prey(f,c);
      if(f.activity==="hide")for(const p of s.plants)if(Math.hypot(gridDelta(p.x-f.x,W,c),gridDelta(p.y-f.y,H,c))<8)terrainCopies(p,c,32,q=>grassTuft(q,s.age,false,true));
    }
    if(style==="classic")classicSnake(g);
    else{const pts=g.visualBody();
      if(!c.reduced&&s.capture&&s.capture.type!=="pellet"&&s.capture.age<.30){const f=s.capture,q=clamp(f.age/.30,0,1),d=snakeDimensions(c.species),mx=s.head.x+Math.cos(s.head.a)*d.hl*.8,my=s.head.y+Math.sin(s.head.a)*d.hl*.8;prey({...f,x:gridCoord(f.x+gridDelta(mx-f.x,W,c)*q,W,c),y:gridCoord(f.y+gridDelta(my-f.y,H,c)*q,H,c),scale:Math.max(.12,1-q),z:0,v:0,swallowing:true},c)}
      snake(pts,s.head.a,s,c);if(c.habitat==="grassland"||c.habitat==="wetlands")for(const p of s.plants)if(Math.abs(p.bx||0)+Math.abs(p.by||0)>.65&&Math.hypot(gridDelta(p.x-s.head.x,W,c),gridDelta(p.y-s.head.y,H,c))>snakeDimensions(c.species).hl+5)terrainCopies(p,c,32,q=>grassTuft(q,s.age,false,true))}
  }
  function render(g){drawScene(g);
    let p=currentPalette(presentation(g)),hex=h=>[parseInt(h.slice(1,3),16)/255,parseInt(h.slice(3,5),16)/255,parseInt(h.slice(5,7),16)/255];
    if(!gl){
      if(soft){const a=hex(p[0]),b=hex(p[1]),cell=Math.max(1,Number(cfg.pixel)||1),contrast=Number(cfg.contrast)||1,ghost=cfg.reduced?0:Number(cfg.ghost)||0,d=softImage.data;
        for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,k=Math.min(H-1,Math.floor(y/cell)*cell+Math.floor(cell/2))*W+Math.min(W-1,Math.floor(x/cell)*cell+Math.floor(cell/2)),v=clamp(Math.max(pixels[k],history[k]*ghost)/255*contrast,0,1);d[i*4]=Math.round(255*(a[0]+(b[0]-a[0])*v));d[i*4+1]=Math.round(255*(a[1]+(b[1]-a[1])*v));d[i*4+2]=Math.round(255*(a[2]+(b[2]-a[2])*v));d[i*4+3]=255;}
        soft.putImageData(softImage,0,0);
      }
      for(let i=0;i<history.length;i++)history[i]=Math.max(pixels[i],history[i]*.90);return;
    }
    const dpr=Math.min(4,devicePixelRatio||1),w=Math.max(1,Math.round(canvas.clientWidth*dpr)),h=Math.max(1,Math.round(canvas.clientHeight*dpr));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}gl.viewport(0,0,w,h);gl.useProgram(program);gl.uniform3fv(u.paper,hex(p[0]));gl.uniform3fv(u.ink,hex(p[1]));gl.uniform1f(u.ghost,cfg.reduced?0:Number(cfg.ghost));gl.uniform1f(u.contrast,Number(cfg.contrast));gl.uniform1f(u.cell,Number(cfg.pixel));gl.uniform2f(u.size,w,h);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,W,H,gl.RED,gl.UNSIGNED_BYTE,pixels);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,prev);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,W,H,gl.RED,gl.UNSIGNED_BYTE,history);gl.drawArrays(gl.TRIANGLES,0,3);for(let i=0;i<history.length;i++)history[i]=Math.max(pixels[i],history[i]*.90);
  }
  function applyPalette(){let p=currentPalette(settingOpen()?previewMode:game?presentation(game):"classic");document.documentElement.style.setProperty("--paper",p[0]);document.documentElement.style.setProperty("--ink",p[1]);$("pad").hidden=cfg.control!=="pad";$("stick").hidden=cfg.control!=="stick";$("sound").textContent=cfg.sound?"SOUND ON":"SOUND OFF";save()}
  function audio(){try{if(!ctx){let A=window.AudioContext||window.webkitAudioContext;if(A)ctx=new A()}if(ctx?.state==="suspended")ctx.resume().catch(()=>{})}catch(e){console.warn("Audio unavailable",e)}}
  function tone(event){if(!cfg.sound||!ctx||ctx.state!=="running")return;let notes=event==="death"?[220,165,82]:event==="prey"?[330,440,660]:event==="eat"?[660,880]:[196];let t=ctx.currentTime;notes.forEach((n,i)=>{let o=ctx.createOscillator(),gain=ctx.createGain();o.type=game&&presentation(game)==="organic"?"sine":game&&volumetricArt(game.cfg)?(game.cfg.classicArt==="Modern"?"sine":"triangle"):"square";o.frequency.value=n;gain.gain.setValueAtTime(.001,t+i*.075);gain.gain.exponentialRampToValueAtTime(Math.max(.001,Number(cfg.volume)*(event==="rustle"?.025:.085)),t+i*.075+.012);gain.gain.exponentialRampToValueAtTime(.001,t+i*.075+.085);o.connect(gain).connect(ctx.destination);o.start(t+i*.075);o.stop(t+i*.075+.09)})}
  function configFor(mode){return snakeModeConfig(cfg,mode)}
  function start(mode,resume=false){if(renderer==="unavailable"){$("message").textContent="Display unavailable. Try another browser or enable graphics support.";return}audio();let c=resume?{...base,...saved.cfg}:configFor(mode);game=createGame(c,Date.now()>>>0,resume?saved.state:null);history.fill(0);running=true;paused=false;failed=false;menu=false;acc=0;saveAt=0;$("overlay").hidden=true;$("pause").textContent="PAUSE";$("modeTitle").textContent=game.classic?"Classic / "+(game.cfg.classicArt||"8-bit"):"Organic / continuous";$("notes").textContent=game.classic?"Collect food. No reversing into your own body. Speed rises with score.":"Steer around obstacles, hunt moving prey, and keep hunger above zero.";bootTime=mode==="classic"&&!resume?(cfg.reduced?.35:1.15):0;$("classicBoot").hidden=bootTime===0;$("bootTitle").textContent="SNAKE";$("bootHint").textContent="INITIALIZING";applyPalette();tone("menu");updateHUD(true)}
  function openMenu(message="Classic arcade or living survival."){bootTime=0;$("classicBoot").hidden=true;soundscape.stop();snapshot();running=false;menu=true;paused=false;$("overlay").hidden=false;$("message").textContent=message;$("resume").hidden=!saved;$("pause").textContent="PAUSE";$("status").textContent="STANDBY"}
  function pause(){if(menu||failed)return;paused=!paused;running=!paused;$("pause").textContent=paused?"RESUME":"PAUSE";$("status").textContent=paused?"PAUSED":"ACTIVE";if(paused){soundscape.stop();snapshot()}}
  let hudAt=-1,hudState="";
  function updateHUD(force=false){if(!game)return;const state=[game.s.score,game.s.cells.length,Math.floor(game.s.hunger),Math.floor(game.s.health),Math.floor(game.s.age),running,paused,failed,Math.floor(game.s.length/5)].join("|");if(!force&&state===hudState&&hudAt===game.s.score)return;hudState=state;hudAt=game.s.score;let s=game.s;$("score").textContent="SCORE "+fmt(s.score);$("best").textContent="BEST "+fmt(best[game.cfg.mode]||0);$("length").textContent="LENGTH "+String(game.classic?s.cells.length:Math.floor(s.length/5)).padStart(2,"0");$("hunger").textContent=game.classic?"GRID / ARCADE":"HUNGER "+Math.floor(s.hunger)+" HP "+Math.floor(s.health);$("clock").textContent=String(Math.floor(s.age/60)).padStart(2,"0")+":"+String(Math.floor(s.age%60)).padStart(2,"0");$("status").textContent=paused?"PAUSED":running?"ACTIVE":failed?"GAME OVER":"STANDBY"}
  function finish(){failed=true;running=false;let s=game.s;best[game.cfg.mode]=Math.max(best[game.cfg.mode]||0,s.score);if(game.cfg.mode!=="classic")saved=null;save();tone("death");openMenu(s.dead+" / SCORE "+s.score);$("status").textContent="GAME OVER"}
  const groups=[
    ["Game", [["presentation","Presentation","select",["auto","classic","organic"]],["movement","Movement","select",["grid","organic"]],["food","Food","select",["pellets","prey","mixed"]],["habitat","Habitat","select",["arcade","grassland","desert","wetlands"]],["growth","Growth","select",["instant","biological"]],["boundary","Boundary","select",["wall","wrap"]],["obstacles","Extra obstacles","range",0,12,1],["difficulty","Difficulty","select",["easy","normal","hard"]],["speed","Speed","range",45,155,5]]],
    ["Snake", [["species","Species","select",["grass","viper","python"]],["pattern","Scale pattern","select",["diamond","banded","speckled","plain"]],["initialSize","Initial size","range",5,9,1]]],
    ["Display", [["classicArt","Classic art","select",["8-bit","16-bit","32-bit","64-bit","Modern"]],["palette","Palette","select",["auto",...Object.keys(palettes),"custom"]],["paper","Custom background","color"],["ink","Custom ink","color"],["contrast","Contrast","range",.6,1.7,.1],["ghost","Persistence","range",0,.75,.01],["pixel","Pixel size","select",[1,2,3]],["grid","Classic grid","range",0,.5,.05],["tracks","Terrain tracks","checkbox"]]],
    ["Controls", [["control","Touch control","select",["pad","stick","swipe"]],["sensitivity","Turn sensitivity","range",.6,1.5,.1],["reduced","Reduced motion","checkbox"]]],
    ["Sound", [["sound","Master audio","checkbox"],["music","Classic music","checkbox"],["organicAudio","Organic sounds","checkbox"],["ambience","Habitat ambience","checkbox"],["preyAudio","Prey proximity","checkbox"],["volume","Master volume","range",0,1,.05]]]
  ];
  const notes=["Applies when starting a new game. Custom mode uses all game choices.","Applies to the next game.","Classic art applies to the next game; other display settings are live.","Turn sensitivity applies to the next game.","Changes take effect immediately."];
  const displayNames={auto:"Mode default",classic:"Classic",grid:"Grid",organic:"Organic",pellets:"Pellets",prey:"Living prey",mixed:"Mixed",arcade:"Arcade",grassland:"Grassland",desert:"Desert",wetlands:"Wetlands",instant:"Instant",biological:"Biological",wall:"Solid walls",wrap:"Wraparound",grass:"Grass snake",viper:"Viper",python:"Python",pad:"D-pad",stick:"Joystick",swipe:"Swipe",gameboy:"Classic green",inverse:"Inverted"};
  let tabIndex=2,settingsPage=0,resumeAfterSettings=false,settingsOrigin=null,previewLabel="DISPLAY",launchMode=null,launchSnapshot=null;
  const settingOpen=()=>$("lcdSettings").hidden===false;
  function options(){
    const root=$("options"),tabs=$("settingsTabs");$("settingsPreview").hidden=tabIndex===4&&!launchMode;$("settingsWorkspace").classList.toggle("no-preview",tabIndex===4&&!launchMode);$("previewMode").hidden=!!launchMode;root.replaceChildren();tabs.replaceChildren();
    groups.forEach(([name],i)=>{if(launchMode&&launchMode!=="custom")return;let b=document.createElement("button");b.type="button";b.id="settings-tab-"+i;b.textContent=name.toUpperCase();b.setAttribute("role","tab");b.setAttribute("aria-controls","options");b.setAttribute("aria-selected",String(i===tabIndex));b.tabIndex=i===tabIndex?0:-1;b.onclick=()=>{tabIndex=i;settingsPage=0;options();$("settings-tab-"+i).focus()};b.onkeydown=e=>{if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();tabIndex=(i+(e.key==="ArrowRight"?1:groups.length-1))%groups.length;settingsPage=0;options();($("settings-tab-"+tabIndex)||$("settingsDone")).focus()}};tabs.append(b)});
    root.removeAttribute("aria-labelledby");if(!launchMode||launchMode==="custom")root.setAttribute("aria-labelledby","settings-tab-"+tabIndex);else root.setAttribute("aria-label","Game setup");$("settingsNote").textContent=launchMode?"Preview uses your selected game rules. Play starts a new game.":notes[tabIndex];$("previewLabel").textContent=launchMode?launchMode.toUpperCase():groups[tabIndex][0].toUpperCase();
    const all=groups.flatMap(v=>v[1]),pick=keys=>keys.map(k=>all.find(r=>r[0]===k));
    const rows=(launchMode==="classic"?pick(["classicArt","speed","boundary","palette"]):launchMode==="organic"?pick(["species","habitat","difficulty","pattern","speed"]):groups[tabIndex][1]).filter(([k])=>!["paper","ink"].includes(k)||cfg.palette==="custom");
    $("settingsPrev").hidden=$("settingsNext").hidden=$("settingsPage").hidden=true;$("reset").hidden=!!launchMode;
    $("settingsTabs").hidden=!!launchMode&&launchMode!=="custom";
    for(const [k,label,type,a,b,c] of rows){
      let row=document.createElement("div");row.className="lcd-setting-row";let title=document.createElement("span");title.textContent=label;row.append(title);
      if(type==="color"){let field=document.createElement("div");field.className="lcd-color";for(let i=0;i<3;i++){let lab=document.createElement("label");lab.textContent=["R","G","B"][i];let inp=document.createElement("input");inp.type="range";inp.min=0;inp.max=255;inp.value=parseInt(cfg[k].slice(1+i*2,3+i*2),16);inp.setAttribute("aria-label",label+" "+["red","green","blue"][i]);inp.oninput=()=>{previewLabel=label.toUpperCase();const val=Number(inp.value).toString(16).padStart(2,"0");cfg[k]=cfg[k].slice(0,1+i*2)+val+cfg[k].slice(3+i*2);applyPalette()};lab.append(inp);field.append(lab)}row.append(field);root.append(row);continue}
      const field=document.createElement("div");field.className="lcd-direct";
      function apply(value){cfg[k]=value;previewLabel=label.toUpperCase();if(["species","pattern","habitat","tracks"].includes(k))previewMode="organic";if(["classicArt","grid"].includes(k))previewMode="classic";if(k==="presentation"&&value!=="auto")previewMode=value;if(k==="movement"&&cfg.presentation==="auto")previewMode=value==="grid"?"classic":"organic";if(launchMode==="classic"||launchMode==="organic")previewMode=launchMode;applyPalette();}
      if(type==="range"){const inp=document.createElement("input"),out=document.createElement("output");inp.type="range";inp.min=a;inp.max=b;inp.step=c;inp.value=cfg[k];inp.setAttribute("aria-label",label);const show=()=>out.textContent=["ghost","volume","grid"].includes(k)?Math.round(cfg[k]*100)+"%":String(cfg[k]);inp.oninput=()=>{apply(Number(inp.value));show()};show();field.append(inp,out)}
      else{const vals=type==="checkbox"?[true,false]:a;for(const v of vals){if(launchMode==="organic"&&k==="habitat"&&v==="arcade")continue;const btn=document.createElement("button");btn.type="button";btn.textContent=type==="checkbox"?(v?"On":"Off"):displayNames[v]||String(v);btn.setAttribute("aria-pressed",String(cfg[k]===v));btn.onclick=()=>{apply(v);for(const child of field.children)child.setAttribute("aria-pressed",String(child===btn));if(k==="palette")options()};field.append(btn)}}
      row.append(field);root.append(row);

    }
  }
  function showSettings(mode=null){if(settingOpen())return;launchMode=typeof mode==="string"?mode:null;launchSnapshot=launchMode?{...cfg}:null;settingsOrigin=document.activeElement;previewMode=launchMode==="classic"?"classic":launchMode==="organic"?"organic":game?presentation(game):"organic";if(launchMode==="organic"&&cfg.habitat==="arcade")cfg.habitat="grassland";$("settingsTitle").textContent=launchMode?launchMode.toUpperCase()+" SETUP":"SETTINGS";$("settingsDone").textContent=launchMode?"PLAY":"DONE";$("settingsBack").hidden=!launchMode;tabIndex=launchMode==="custom"?0:launchMode==="classic"?2:launchMode==="organic"?1:2;previewSignature="";previewHistory.fill(0);resumeAfterSettings=running;if(running)pause();$("lcdSettings").hidden=false;applyPalette();$("overlay").inert=true;settingsPage=0;options();($("settings-tab-"+tabIndex)||$("settingsDone")).focus()}
  function closeSettings(resume=true,commit=false){if(!settingOpen())return;if(launchSnapshot&&!commit)cfg={...launchSnapshot};launchSnapshot=null;launchMode=null;$("lcdSettings").hidden=true;applyPalette();$("overlay").inert=false;if(resume&&resumeAfterSettings&&paused&&!menu&&!failed)pause();resumeAfterSettings=false;settingsOrigin?.focus();settingsOrigin=null}
  $("previewMode").onclick=()=>{previewMode=previewMode==="classic"?"organic":"classic";previewSignature="";previewHistory.fill(0);applyPalette()};$("settingsDone").onclick=()=>{const mode=launchMode;closeSettings(!mode,true);if(mode)start(mode)};$("settingsBack").onclick=()=>closeSettings(false);$("settingsPrev").onclick=()=>{settingsPage--;options()};$("settingsNext").onclick=()=>{settingsPage++;options()};
  addEventListener("resize",()=>{if(settingOpen())options()},{passive:true});
      $("classic").onclick=()=>showSettings("classic");$("organic").onclick=()=>showSettings("organic");$("custom").onclick=()=>showSettings("custom");$("resume").onclick=()=>{if(saved)start(saved.cfg.mode,true)};$("menu").onclick=()=>{if(settingOpen())closeSettings(false);openMenu()};$("pause").onclick=()=>{if(settingOpen())closeSettings();else pause()};$("sound").onclick=()=>{cfg.sound=!cfg.sound;audio();if(!cfg.sound)soundscape.stop();applyPalette()};$("settings").onclick=()=>showSettings();$("setup").onclick=()=>settingOpen()?closeSettings():showSettings();$("reset").onclick=()=>{for(const [k] of groups[tabIndex][1])cfg[k]=base[k];applyPalette();settingsPage=0;options()};
  function steer(x,y){if(!running||!game)return;game.steer(x,y);let a=Math.abs(x)>Math.abs(y)?[Math.sign(x),0]:[0,Math.sign(y)];document.querySelectorAll("[data-d]").forEach(b=>b.classList.toggle("active",b.dataset.d===a.join(",")))}
  const keys={ArrowUp:[0,-1],w:[0,-1],ArrowDown:[0,1],s:[0,1],ArrowLeft:[-1,0],a:[-1,0],ArrowRight:[1,0],d:[1,0]};let held=new Set();
  addEventListener("keydown",e=>{if(settingOpen()){if(e.key==="Escape"){e.preventDefault();closeSettings()}else if(e.key==="Enter"&&e.target===document.body){e.preventDefault();$("settingsDone").click()}return;}let k=e.key.length===1?e.key.toLowerCase():e.key;if(keys[k]){e.preventDefault();held.add(k);if(!game||game.classic)steer(...keys[k]);else heldDirection()}else if(!e.repeat&&(k==="Escape"||k==="p"||k===" ")){e.preventDefault();pause()}else if(!e.repeat&&k==="Enter"&&menu){showSettings("classic")}});addEventListener("keyup",e=>{held.delete(e.key.length===1?e.key.toLowerCase():e.key);if(game&&!game.classic)heldDirection()});function heldDirection(){let x=0,y=0;for(const k of held){x+=keys[k][0];y+=keys[k][1]}if(x||y)steer(x,y)}
  document.querySelectorAll("[data-d]").forEach(b=>{b.addEventListener("pointerdown",e=>{e.preventDefault();b.setPointerCapture(e.pointerId);steer(...b.dataset.d.split(",").map(Number))});b.addEventListener("pointerenter",e=>{if(e.buttons)steer(...b.dataset.d.split(",").map(Number))})});
  function mapped(element,e){return window.__snakeChassis?.map(element,e.clientX,e.clientY)||{x:e.offsetX/element.clientWidth,y:e.offsetY/element.clientHeight}}
  let touch=null;canvas.addEventListener("pointerdown",e=>{if(!running)return;canvas.setPointerCapture(e.pointerId);touch=mapped($("lcdPlane"),e);if(game&&!game.classic)steer(touch.x*W-game.s.head.x,touch.y*H-game.s.head.y)});canvas.addEventListener("pointermove",e=>{if(!touch)return;let p=mapped($("lcdPlane"),e),dx=(p.x-touch.x)*W,dy=(p.y-touch.y)*H;if(game&&!game.classic){const vx=p.x*W-game.s.head.x,vy=p.y*H-game.s.head.y;if(Math.hypot(vx,vy)>5)steer(vx,vy)}else if(Math.hypot(dx,dy)>12){steer(dx,dy);touch=p}});for(const e of ["pointerup","pointercancel"])canvas.addEventListener(e,()=>touch=null);
  const stick=$("stick"),knob=stick.firstElementChild;let stickId=null;function moveStick(e){let p=mapped(stick,e),x=(p.x-.5)*stick.clientWidth,y=(p.y-.5)*stick.clientHeight,d=Math.hypot(x,y),max=stick.clientWidth*.3;if(d>5){steer(x,y);knob.style.transform="translate("+x/Math.max(1,d/max)+"px,"+y/Math.max(1,d/max)+"px)"}else knob.style.transform=""}stick.onpointerdown=e=>{stickId=e.pointerId;stick.setPointerCapture(stickId);moveStick(e)};stick.onpointermove=e=>{if(e.pointerId===stickId)moveStick(e)};stick.onpointerup=stick.onpointercancel=()=>{stickId=null;knob.style.transform=""};
  let gpPrev=false;function gamepad(){const p=Array.from(navigator.getGamepads?.()||[]).find(Boolean);if(!p){gpPrev=false;return;}if(settingOpen()){const b=!!(p.buttons[9]?.pressed||p.buttons[0]?.pressed);if(b&&!gpPrev)$("settingsDone").click();gpPrev=b;return}let x=p.axes[0]||0,y=p.axes[1]||0;if(p.buttons[14]?.pressed)x=-1;if(p.buttons[15]?.pressed)x=1;if(p.buttons[12]?.pressed)y=-1;if(p.buttons[13]?.pressed)y=1;if(Math.hypot(x,y)>.3)steer(x,y);let b=p.buttons[9]?.pressed||p.buttons[0]?.pressed;if(b&&!gpPrev){if(menu)showSettings("classic");else pause()}gpPrev=b}
  addEventListener("pagehide",snapshot);document.addEventListener("visibilitychange",()=>{if(document.hidden){snapshot();if(running)pause()}});window.addEventListener("blur",()=>{held.clear()});
  applyPalette();$("resume").hidden=!saved;const idle=createGame({...base,mode:"organic",habitat:"grassland",food:"mixed"},19);idle.s.body=Array.from({length:39},(_,i)=>({x:290-i*5.1,y:155+Math.sin(i*.22)*27}));idle.s.head={x:290,y:155,a:Math.atan2(idle.s.body[0].y-idle.s.body[1].y,idle.s.body[0].x-idle.s.body[1].x)};idle.s.age=1;
  function renderPreview(ms){
    if(!previewContext||$("settingsPreview").hidden)return;
    $("previewMode").textContent=previewMode.toUpperCase();$("previewLabel").textContent=previewLabel;
    // Drive the same simulation used during play, not an unrelated animated mockup.
    const c=snakeModeConfig(cfg,launchMode||previewMode);
    const sig=JSON.stringify([c.mode,c.presentation,c.habitat,c.food,c.species,c.pattern,c.initialSize,c.obstacles,c.boundary,c.growth,c.movement,c.classicArt,c.speed,c.difficulty,c.reduced]);
    if(sig!==previewSignature||!previewGame||previewGame.s.dead){previewGame=createGame(c,1462);previewSignature=sig;previewHistory.fill(0);previewLast=ms}
    const g=previewGame,s=g.s,dt=cfg.reduced?0:Math.min(.05,Math.max(0,(ms-previewLast)/1000));
    if(!cfg.reduced){let remain=dt;while(remain>0&&!s.dead){
      const h=s.head;
      if(g.classic){const d=s.dir;if(d.x>0&&h.x>375)g.steer(0,1);else if(d.y>0&&h.y>245)g.steer(-1,0);else if(d.x<0&&h.x<100)g.steer(0,-1);else if(d.y<0&&h.y<75)g.steer(1,0)}
      else{const a=Math.atan2((160-h.y)*.5,(240-h.x)*.35)+Math.sin(s.age*.8)*.5;g.steer(Math.cos(a),Math.sin(a))}
      const step=Math.min(remain,1/120);g.step(step);remain-=step;
    }}
    previewMode=presentation(g);
    previewLast=ms;g.cfg.reduced=cfg.reduced;drawScene(g);const p=currentPalette(previewMode),a=p[0].match(/\w\w/g).map(x=>parseInt(x,16)),b=p[1].match(/\w\w/g).map(x=>parseInt(x,16)),d=previewImage.data,cell=Math.max(1,Number(cfg.pixel)||1),ghost=cfg.reduced?0:Number(cfg.ghost)||0,contrast=Number(cfg.contrast)||1;
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,k=Math.min(H-1,Math.floor(y/cell)*cell+Math.floor(cell/2))*W+Math.min(W-1,Math.floor(x/cell)*cell+Math.floor(cell/2)),v=clamp(Math.max(pixels[k],previewHistory[k]*ghost)/255*contrast,0,1);d[i*4]=a[0]+(b[0]-a[0])*v;d[i*4+1]=a[1]+(b[1]-a[1])*v;d[i*4+2]=a[2]+(b[2]-a[2])*v;d[i*4+3]=255}previewContext.putImageData(previewImage,0,0);for(let i=0;i<previewHistory.length;i++)previewHistory[i]=Math.max(pixels[i],previewHistory[i]*.84)
  }
  function frame(ms){requestAnimationFrame(frame);let dt=Math.min(.05,(ms-(last||ms))/1000);last=ms;gamepad();if(running&&game&&bootTime>0){bootTime=Math.max(0,bootTime-dt);$("bootTitle").textContent=bootTime>.48?"SNAKE":"READY";$("bootHint").textContent=bootTime>.48?"LCD-01 / CLASSIC":"GET READY";$("classicBoot").hidden=bootTime<=0;}else if(running&&game){acc+=dt;while(acc>=1/120){game.step(1/120);acc-=1/120;let event=game.consume();if(event&&event!=="death")tone(event);if(game.s.dead){finish();break}}if(running){best[game.cfg.mode]=Math.max(best[game.cfg.mode]||0,game.s.score);if(game.s.age-saveAt>4){saveAt=game.s.age;snapshot();save()}}updateHUD()}soundscape.update(ctx,game,cfg,running&&bootTime===0&&!settingOpen());if(settingOpen()&&!$("settingsPreview").hidden){if(ms-previewLast>32||!previewGame)renderPreview(ms)}else render(game||idle);window.__snake={version,mode:game?.cfg.mode,presentation:game?presentation(game):null,booting:bootTime>0,running,score:game?.s.score||0,state:game?.s,renderer}}
  requestAnimationFrame(frame);
  if(location.protocol==="https:"&&"serviceWorker"in navigator)navigator.serviceWorker.register("sw.js?v=0.1.15").catch(()=>{});
})();
