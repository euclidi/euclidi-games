"""Exercise all five sectors via synthetic Gamepad API input (no state writes)."""
import json, math, os, time, threading
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
out=ROOT/"ferrovein-circuit";out.mkdir(exist_ok=True)
server=ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=str(ROOT)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f"http://127.0.0.1:{server.server_port}/ferrovein/"
report={"revision":os.getenv("GITHUB_SHA","local"),"sectors":[],"errors":[],"passed":False}
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"])
  page=browser.new_page(viewport={"width":1000,"height":650})
  page.on("pageerror",lambda e:report["errors"].append(str(e)))
  page.add_init_script("""window.testPad={connected:true,id:'Synthetic QA',index:0,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};Object.defineProperty(navigator,'getGamepads',{value:()=>[window.testPad]});""")
  page.goto(url);page.wait_for_function("typeof window.ferroveinReadout==='function' && window.ferroveinReadout().textureReady",timeout=60000)
  page.locator("#choices button").nth(3).click();page.locator("#go").click()
  def read():return page.evaluate("window.ferroveinReadout()")
  def pad(x=0,z=0,rt=0,lt=0,a=0):
   page.evaluate("([x,z,rt,lt,a])=>{testPad.axes=[x,z,0,0];for(const [i,v] of [[7,rt],[6,lt],[0,a]])testPad.buttons[i]={pressed:v>.5,value:v}}",[x,z,rt,lt,a])
  def steer(s,t,grip=0,flight=False):
   dx=t["x"]-s["x"];dz=t["z"]-s["z"];dist=math.hypot(dx,dz)
   gain=.8 if flight else 1.3
   x=max(-1,min(1,dx*gain-s["vx"]*.32));z=max(-1,min(1,dz*gain-s["vz"]*.32))
   pad(x,z,grip,1 if flight and dist<2 else (1 if not flight and dist<.9 else 0))
  for stage in range(5):
   assert read()["stage"]==stage
   deadline=time.monotonic()+180
   while time.monotonic()<deadline:
    s=read()
    if s["mode"]!="playing":break
    assert s["propCount"]==8 and math.isfinite(s["x"]) and math.isfinite(s["z"])
    if stage==0:steer(s,s["target"])
    elif stage==1:
     pad(max(-1,min(1,(s["lane"]-s["x"])*1.3)),0,1,0,1 if s["rpm"] and s["rpm"]>6700 and s["gear"]<4 else 0)
    elif stage==2:
     d=math.hypot(s["enemy"]["x"]-s["x"],s["enemy"]["z"]-s["z"])
     if d>2.15:steer(s,s["enemy"],1)
     else:pad(rt=1,lt=1)
    elif stage==3:
     if s["held"]>=0:
      t=s["cells"][s["held"]]["socket"]
      if math.hypot(t["x"]-s["x"],t["z"]-s["z"])<.65:pad()
      else:steer(s,t,1)
     else:
      t=next(c for c in s["cells"] if not c["done"]);steer(s,t,1)
    else:steer(s,s["target"],flight=True)
    page.wait_for_timeout(110)
   pad();s=read()
   assert s["mode"]==("won" if stage==4 else "between"),s
   assert s["completed"]==stage+1,s
   report["sectors"].append(s);page.screenshot(path=str(out/f"sector-{stage+1}.png"))
   if stage<4:page.locator("#go").click()
  assert not report["errors"],report["errors"]
  report["passed"]=True
  browser.close()
finally:
 server.shutdown();(out/"report.json").write_text(json.dumps(report,indent=2))
assert report["passed"]
