// Fictional game-space deformable gel. No physical units, real ammo data, or terminal predictions.
export class Gel {
 constructor(nx=17,ny=9,nz=9){this.nx=nx;this.ny=ny;this.nz=nz;this.n=nx*ny*nz;this.rest=new Float32Array(this.n*3);this.u=new Float32Array(this.n*3);this.v=new Float32Array(this.n*3);this.damage=new Float32Array(this.n);this.edges=[];this.tick=0;
 for(let z=0;z<nz;z++)for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){const i=this.index(x,y,z);this.rest.set([(x/(nx-1)-.5)*2.4,(y/(ny-1)-.5)*1.05,(z/(nz-1)-.5)*1.05],3*i);for(const [dx,dy,dz] of [[1,0,0],[0,1,0],[0,0,1],[1,1,0],[1,0,1],[0,1,1],[1,-1,0],[1,0,-1],[0,1,-1]])if(x+dx>=0&&x+dx<nx&&y+dy>=0&&y+dy<ny&&z+dz>=0&&z+dz<nz)this.edges.push([i,this.index(x+dx,y+dy,z+dz)]);}
 }
 index(x,y,z){return x+this.nx*(y+this.ny*z);}
 reset(){this.u.fill(0);this.v.fill(0);this.damage.fill(0);this.tick=0;}
 // Localized game impulse; not a projectile penetration model.
 strike(p,dir=[1,0,0]){for(let i=0;i<this.n;i++){const k=i*3,dx=this.rest[k]-p[0],dy=this.rest[k+1]-p[1],dz=this.rest[k+2]-p[2],r2=dx*dx+dy*dy+dz*dz;const w=Math.exp(-r2*12);if(w<.003)continue;this.v[k]+=(dir[0]*.55+dx*1.8)*w;this.v[k+1]+=(dir[1]*.55+dy*1.8)*w;this.v[k+2]+=(dir[2]*.55+dz*1.8)*w;this.damage[i]=Math.min(1,this.damage[i]+w*.44);}}
 step(){const u=this.u,v=this.v,dt=1/120;for(const [a,b] of this.edges){const f=22*(1-.55*Math.max(this.damage[a],this.damage[b]));for(let d=0;d<3;d++){const i=a*3+d,j=b*3+d,q=(u[j]-u[i])*f*dt;v[i]+=q;v[j]-=q;}}for(let i=0;i<this.n;i++){for(let d=0;d<3;d++){let k=3*i+d;v[k]=(v[k]-u[k]*11*dt)*.979;u[k]+=v[k]*dt; if(!Number.isFinite(u[k]))throw Error('Nonfinite material state');}if(this.rest[3*i+1]+u[3*i+1]<-.525){u[3*i+1]=-.525-this.rest[3*i+1];v[3*i+1]=Math.max(0,v[3*i+1]);}}this.tick++;}
 snapshot(){return {tick:this.tick,u:this.u.slice(),damage:this.damage.slice()};}
}
