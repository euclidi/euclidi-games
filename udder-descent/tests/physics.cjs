const fs=require('fs'),vm=require('vm'),assert=require('assert');
let code=fs.readFileSync(__dirname+'/../game.js','utf8').split('\n').filter(line=>!line.startsWith('import(')).join('\n');
const elements=new Map();const cl={add(){},remove(){},toggle(){}};function element(id){if(!elements.has(id))elements.set(id,{id,checked:true,value:'Auto',textContent:'',classList:cl,addEventListener(){},setPointerCapture(){},getContext(){return {drawImage(){}}},getAttribute(){return ''}});return elements.get(id)}
const document={getElementById:element,createElement:()=>element('buffer'),querySelectorAll:()=>[],addEventListener(){},body:{classList:cl}};
class ImageStub{constructor(){this.complete=false;this.naturalWidth=0}}const sandbox={document,window:{addEventListener(){}},localStorage:{getItem(){return 'Auto'},setItem(){}},Image:ImageStub,performance:{now:()=>0},requestAnimationFrame(){},Math,console};vm.createContext(sandbox);vm.runInContext(code,sandbox);const run=s=>vm.runInContext(s,sandbox);
let results=[];function test(name,fn){fn();results.push(name)}
test('start creates three cows with full fuel',()=>{run('reset()');assert.equal(run('state.cows.length'),3);assert.equal(run('state.fuel'),100);assert.equal(run('playing'),true)});
test('thrust slows descent and consumes fuel',()=>{run('state.vy=100; keys.thrust=true; update(.05)');assert(run('state.vy')<100);assert(run('state.fuel')<100);run('keys.thrust=false')});
test('steering tilts and turns left',()=>{run('keys.left=true; for(let i=0;i<30;i++)update(.016)');assert(run('state.angle')<0);assert.equal(run('state.facing'),-1);assert(run('state.turn')<0);run('keys.left=false')});
test('beam collects an aligned cow',()=>{run('reset(); state.x=346; state.y=260; state.vx=0; state.vy=0; keys.beam=true; for(let i=0;i<40&&state.count===0;i++){clock+=.05;state.x=state.cows[0].x+Math.sin(clock*.7+state.cows[0].phase)*9;state.y=260;state.vy=0;update(.05)}');assert.equal(run('state.count'),1);assert.equal(run('state.cows[0].active'),false);run('keys.beam=false')});
test('safe landing wins',()=>{run('reset();state.x=800;state.y=353.9;state.vx=0;state.vy=1;update(.05)');assert.equal(run('state.won'),true);assert.equal(run('playing'),false)});
test('hard landing fails',()=>{run('reset();state.x=800;state.y=353.9;state.vx=0;state.vy=100;update(.05)');assert.equal(run('state.won'),false);assert.equal(run('playing'),false)});
test('landing outside pad fails',()=>{run('reset();state.x=500;state.y=353.9;state.vx=0;state.vy=1;update(.05)');assert.equal(run('state.won'),false);assert.equal(run('playing'),false)});
test('low beam capture never sinks a cow below the ground',()=>{run('reset();state.x=346;state.y=332;keys.beam=true;update(.05)');assert(run('state.cows[0].up')>=0)});
test('empty fuel cannot accelerate the pod',()=>{run('reset();state.fuel=0;keys.thrust=true;keys.right=true;update(.05)');assert(run('state.vy')>0);assert.equal(run('state.vx'),0)});
test('complete three-cow mission from spawn using only flight controls',()=>{
 run('reset();clock=0');
 for(let i=0;i<120*90&&run('playing');i++)run(`{const a=state,c=a.cows.find(c=>c.active),goalX=c?c.walk:813,dx=goalX-a.x,goalY=c?258:(Math.abs(dx)<16&&Math.abs(a.vx)<16?360:258),goalVx=Math.max(-80,Math.min(80,dx*1.9)),goalVy=Math.max(-45,Math.min(c?42:18,(goalY-a.y)*2));keys.right=a.vx<goalVx-3;keys.left=a.vx>goalVx+3;keys.thrust=a.vy>goalVy;keys.beam=!!c&&Math.abs(dx)<27&&a.y>188&&a.y<335;clock+=1/120;update(1/120)}`);
 assert.equal(run('state.count'),3);assert.equal(run('state.won'),true);assert(run('state.fuel')>0);
});
for(const r of results)console.log('PASS',r);console.log(`${results.length} physics and gameplay checks passed`);
