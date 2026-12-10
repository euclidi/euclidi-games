"""Exercise the actual Last Transfer browser scene with synthetic pad and keyboard input.
No game-state setters: navigation reads diagnostic snapshots only.
"""
import json, math, os, time, heapq, threading, traceback
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/"last-transfer-interactions"
OUT.mkdir(exist_ok=True)
report={"revision":os.getenv("GITHUB_SHA","local"),"checks":[],"errors":[],"network_errors":[],"passed":False}
server=ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=str(ROOT)))
threading.Thread(target=server.serve_forever,daemon=True).start()
INIT="""window.__ltPad={axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0})),connected:true,mapping:'standard'};
Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[window.__ltPad]});"""
def wrap(a):return (a+math.pi)%(2*math.pi)-math.pi
def clamp(x,a=-1,b=1):return max(a,min(b,x))
def dist(a,b):return math.hypot(a[0]-b[0],a[2]-b[2])
with sync_playwright() as p:
 browser=p.chromium.launch(args=["--no-sandbox","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"])
 context=browser.new_context(viewport={"width":820,"height":500},record_video_dir=str(OUT))
 context.add_init_script(INIT)
 context.tracing.start(screenshots=True,snapshots=True,sources=True)
 page=context.new_page()
 page.on("pageerror",lambda e:report["errors"].append(str(e)))
 page.on("requestfailed",lambda r:report["network_errors"].append({"url":r.url,"failure":r.failure}))
 def snap():return page.evaluate("window.__LAST_TRANSFER__()")
 def pad(ax=0,az=0,lx=0,ly=0):page.evaluate("(a)=>window.__ltPad.axes=a",[ax,az,lx,ly])
 def frames(n=4):
  t=snap()["frameCount"]+n
  page.wait_for_function("(n)=>window.__LAST_TRANSFER__().frameCount>=n",arg=t,timeout=20000)
 def key(k):
  pad();page.keyboard.press(k);frames(2)
 def check(name,condition):
  report["checks"].append({"name":name,"passed":bool(condition),"state":snap()})
  print(name,"PASS" if condition else "FAIL",flush=True)
  assert condition,name
 def choose(kind,dest=None):
  s=snap(); candidates=[a for a in s["targets"] if a["type"]==kind and (dest is None or a["dest"]==dest)]
  assert candidates,(kind,dest,s["room"])
  return min(candidates,key=lambda a:dist(a["position"],s["player"]))
 def gridpath(s,goal,radius=1.65):
  step=.5; w=s["bounds"]["w"];d=s["bounds"]["d"];pos=s["player"]; solid=s["solids"]
  def point(q):return (q[0]*step,0,q[1]*step)
  def free(q):
   x,_,z=point(q)
   return abs(x)<w/2-.38 and abs(z)<d/2-.38 and not any(abs(x-b["x"])<b["w"]/2+.38 and abs(z-b["z"])<b["d"]/2+.38 for b in solid)
  start=(round(pos[0]/step),round(pos[2]/step))
  heap=[(0,0,start)];cost={start:0};prev={};end=None
  while heap:
   _,g,q=heapq.heappop(heap)
   if g!=cost[q]:continue
   if dist(point(q),goal)<=radius:end=q;break
   for dx,dz in [(1,0),(-1,0),(0,1),(0,-1)]:
    v=(q[0]+dx,q[1]+dz)
    if not free(v):continue
    ng=g+1
    if ng>=cost.get(v,1e9):continue
    cost[v]=ng;prev[v]=q;heapq.heappush(heap,(ng+dist(point(v),goal)/step,ng,v))
  if end is None:raise AssertionError(("path unavailable",s["room"],goal))
  path=[]
  while end!=start:path.append(point(end));end=prev[end]
  path.reverse()
  # Remove collinear nodes, retaining corridor corners.
  return [v for i,v in enumerate(path) if i==len(path)-1 or i==0 or (v[0]-path[i-1][0],v[2]-path[i-1][2])!=(path[i+1][0]-v[0],path[i+1][2]-v[2])]
 def walk(goal,origin):
  page.keyboard.down("Shift")
  try:
   for _ in range(180):
    s=snap()
    if s["room"]!=origin:return
    x,z=goal[0]-s["player"][0],goal[2]-s["player"][2];m=math.hypot(x,z)
    if m<.17:return
    # Movement axes transformed from world to local frame.
    c=math.cos(s["yaw"]);n=math.sin(s["yaw"])
    power=min(1,max(.22,m*1.5))
    pad(power*(c*x-n*z)/m,power*(n*x+c*z)/m);frames(3)
   raise AssertionError(("walk stalled",goal,snap()["player"]))
  finally:pad();page.keyboard.up("Shift")
 def aim(kind,dest=None):
  for _ in range(90):
   s=snap();a=choose(kind,dest);x,y,z=[a["position"][i]-s["player"][i] for i in range(3)]
   dy=wrap(math.atan2(-x,-z)-s["yaw"]);dp=math.atan2(y,math.hypot(x,z))-s["pitch"]
   if abs(dy)<.10 and abs(dp)<.10 and s["target"]==(dest or kind):pad();return
   def rate(v):
    if abs(v)<.06:return 0
    return math.copysign(max(.18,min(1,abs(v)*2.8)),v)
   pad(0,0,-rate(dy),-rate(dp));frames(2)
  pad();raise AssertionError(("aim failed",kind,dest,snap()["target"]))
 def approach(kind,dest=None,radius=1.65):
  for _ in range(12):
   s=snap();a=choose(kind,dest);pos=a["position"]
   if dist(pos,s["player"])<radius+.15:
    aim(kind,dest);return
   for w in gridpath(s,pos,radius):walk(w,s["room"])
  raise AssertionError(("approach failed",kind,dest))
 def use(kind,dest=None):
  approach(kind,dest);key("e")
 def visit(name):
  origin=snap()["room"];use("portal",name)
  check(origin+" -> "+name,snap()["room"]==name)
  page.screenshot(path=str(OUT/(name+".png")))
 try:
  page.goto("http://127.0.0.1:"+str(server.server_port)+"/last-transfer/",wait_until="domcontentloaded")
  page.wait_for_function("typeof window.__LAST_TRANSFER__==='function' && window.__LAST_TRANSFER__().frameCount>3",timeout=45000)
  page.locator("#start").click();frames(3)
  check("launch",snap()["started"] and snap()["version"]=="0.4")
  # Check real motion snapshots before interaction; no writes into game state.
  frames(12)
  check("rat forward alignment",all(r["forwardDot"]>.99 for r in snap()["rats"] if r["speed"]>.03))
  check("rat paw contact range",all(0<=r["footContact"]<=4 for r in snap()["rats"]))
  page.screenshot(path=str(OUT/"rat-walk.png"))
  # Fixed initial table: actual interaction input, not injected state.
  key("e");check("paper pickup",snap()["held"]=="paper")
  key("q");check("paper crumple",snap()["crumpled"])
  before=snap()["binned"];use("bin");check("bin disposal",snap()["binned"]==before+1 and snap()["held"] is None)
  use("pizza");check("pizza pickup",snap()["held"]=="pizza")
  before=snap()["fed"];use("rat");check("rat feeding",snap()["fed"]==before+1 and snap()["held"] is None)
  check("pizza retained in mouth",any(r["carriesPizza"] for r in snap()["rats"]))
  page.screenshot(path=str(OUT/"rat-pizza.png"))
  approach("rat");before=snap()["stuns"];key("r");check("rat stun",snap()["stuns"]==before+1)
  use("can");check("can pickup",snap()["held"]=="can")
  visit("concourse");check("carry through portal",snap()["held"]=="can")
  key("f");check("throw",snap()["held"] is None and snap()["throws"]>0)
  visit("cafe");visit("bath");visit("custodian")
  before=snap()["breakers"];use("switch");check("breaker switch",snap()["breakers"]==before+1)
  visit("stairs")
  s=snap()
  for w in gridpath(s,[0,0,-6],.6):walk(w,s["room"])
  check("stairs elevate camera",snap()["player"][1]>2)
  visit("lower")
  approach("bat",radius=1.8);before=snap()["stuns"];key("r");check("bat stun",snap()["stuns"]==before+1)
  visit("tunnel");visit("platform")
  check("eight areas and room cache",snap()["cachedRooms"]>=8)
  check("runtime errors",not report["errors"] and not report["network_errors"])
  report["passed"]=True
 except Exception as e:
  report["failure"]=str(e);report["traceback"]=traceback.format_exc();print(report["traceback"],flush=True)
  try:page.screenshot(path=str(OUT/"failure.png"))
  except Exception:pass
 finally:
  pad()
  context.tracing.stop(path=str(OUT/"trace.zip"));context.close();browser.close();server.shutdown()
  (OUT/"report.json").write_text(json.dumps(report,indent=2))
assert report["passed"],report.get("failure")
