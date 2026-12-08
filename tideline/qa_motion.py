"""Browser sensor and presentation regression tests; synthetic events, not hardware certification."""
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
import threading,json,os,math
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
server=ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
out=Path("tideline-qa");out.mkdir(exist_ok=True)
results=[]
def state(page): return page.evaluate("window.tidelineState()")
def event(page,beta,gamma):
    page.evaluate("([b,g])=>window.dispatchEvent(new DeviceOrientationEvent('deviceorientation',{beta:b,gamma:g}))",[beta,gamma])
def mass_ok(a,b):
    return abs(b["waterMass"]-a["waterMass"])/a["waterMass"]<.002
try:
    with sync_playwright() as p:
        browser=p.chromium.launch()
        for width,height,angle in [(390,844,0),(844,390,90)]:
            context=browser.new_context(viewport={"width":width,"height":height},is_mobile=True,has_touch=True)
            page=context.new_page()
            page.add_init_script("Object.defineProperty(screen.orientation,'angle',{get:()=>"+str(angle)+"})")
            page.goto(f"http://127.0.0.1:{server.server_port}/tideline/")
            page.locator("#motion").click()
            event(page,0,0)
            page.wait_for_function("document.querySelector('#motion').textContent==='Recenter'")
            calm=state(page)
            assert abs(calm["tilt"])<.08,calm
            # Single change event models devices that only emit when orientation changes.
            event(page,24 if angle else 0,24 if not angle else 0)
            page.wait_for_function("window.tidelineState().edgeDelta > .7 && window.tidelineState().tilt > .18")
            page.wait_for_timeout(1700)
            right=state(page)
            assert right["edgeDelta"]>.7 and right["tilt"]>.18 and mass_ok(calm,right),right
            page.screenshot(path=str(out/f"tilt-right-{width}x{height}.png"))
            event(page,-24 if angle else 0,-24 if not angle else 0)
            page.wait_for_function("window.tidelineState().edgeDelta < -.7 && window.tidelineState().tilt < -.18",timeout=10000)
            page.wait_for_timeout(1300)
            left=state(page)
            assert left["edgeDelta"]<-.7 and left["tilt"]<-.18 and mass_ok(calm,left),left
            page.screenshot(path=str(out/f"tilt-left-{width}x{height}.png"))
            event(page,0,0)
            # Two settle samples remove residual filtering lag.
            page.wait_for_timeout(150);event(page,0,0)
            page.wait_for_function("Math.abs(window.tidelineState().tilt)<.05")
            results.append({"viewport":[width,height],"orientation_angle":angle,"neutral":calm,"right_held":right,"left_held":left,"returned":state(page),"volume_conserved":True})
            context.close()
        # DeviceMotion-only fallback and portrait/landscape axis transformation.
        context=browser.new_context(viewport={"width":844,"height":390},is_mobile=True,has_touch=True)
        page=context.new_page()
        page.add_init_script("Object.defineProperty(screen.orientation,'angle',{get:()=>90})")
        page.goto(f"http://127.0.0.1:{server.server_port}/tideline/")
        page.locator("#motion").click()
        page.evaluate("""() => {window.qaMotion=setInterval(()=>window.dispatchEvent(new DeviceMotionEvent('devicemotion',{accelerationIncludingGravity:{x:0,y:0,z:9.81},acceleration:{x:0,y:0,z:0}})),30)}""")
        page.wait_for_function("document.querySelector('#motion').textContent==='Recenter' && window.tidelineState().source==='accelerometer'")
        page.evaluate("""() => {clearInterval(window.qaMotion);window.qaMotion=setInterval(()=>window.dispatchEvent(new DeviceMotionEvent('devicemotion',{accelerationIncludingGravity:{x:0,y:4,z:8.96},acceleration:{x:0,y:0,z:0}})),30)}""")
        page.wait_for_function("window.tidelineState().edgeDelta > .7 && window.tidelineState().tilt > .15",timeout=10000)
        results.append({"fallback":"accelerometer","tilted":state(page)})
        page.evaluate("clearInterval(window.qaMotion)")
        context.close()
        # Fullscreen API, auto-hidden HUD and recovery on a real browser viewport.
        context=browser.new_context(viewport={"width":1280,"height":720})
        page=context.new_page()
        page.goto(f"http://127.0.0.1:{server.server_port}/tideline/")
        page.locator("#begin").click()
        page.wait_for_function("window.tidelineState().audioReady===3")
        page.locator("#fullscreen").click()
        supported=page.evaluate("document.fullscreenEnabled")
        if supported:
            page.wait_for_function("!!document.fullscreenElement && window.tidelineState().fullscreen")
        page.wait_for_function("window.tidelineState().hudHidden",timeout=14000)
        page.screenshot(path=str(out/"immersive.png"))
        page.locator("#reveal").click()
        page.wait_for_function("!window.tidelineState().hudHidden")
        if supported:
            page.locator("#fullscreen").click()
            page.wait_for_function("!document.fullscreenElement")
        results.append({"fullscreen_supported":supported,"entered_and_exited":bool(supported),"hud_hidden_and_reopened":True})
        context.close()
        browser.close()
finally:
    server.shutdown();server.server_close()
(out/"sensor-tests.json").write_text(json.dumps({"revision":os.getenv("GITHUB_SHA"),"synthetic":True,"results":results},indent=2))
print("PASS sustained left/right tilt moves bulk water; mass conservation, accelerometer fallback, fullscreen and HUD recovery")
