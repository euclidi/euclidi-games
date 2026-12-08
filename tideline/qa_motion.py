"""Synthetic browser sensor event tests, not physical handset certification."""
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
import threading,json,os
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
server=ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
out=Path("tideline-qa");out.mkdir(exist_ok=True)
results=[]
try:
    with sync_playwright() as p:
        browser=p.chromium.launch()
        for width,height in [(390,844),(844,390)]:
            context=browser.new_context(viewport={"width":width,"height":height},is_mobile=True,has_touch=True)
            page=context.new_page()
            page.goto(f"http://127.0.0.1:{server.server_port}/tideline/")
            page.locator("#motion").click()
            page.evaluate("""() => {window.qaSensor=setInterval(()=>window.dispatchEvent(new DeviceOrientationEvent('deviceorientation',{beta:0,gamma:0})),25)}""")
            page.wait_for_function("window.tidelineState().sensorCount >= 24 && document.querySelector('#motion').textContent==='Recenter'")
            calm=page.evaluate("window.tidelineState()")
            assert abs(calm["tilt"])<.08,calm
            page.evaluate("""() => {clearInterval(window.qaSensor);window.qaSensor=setInterval(()=>window.dispatchEvent(new DeviceOrientationEvent('deviceorientation',{beta:35,gamma:30})),25)}""")
            page.wait_for_function("Math.abs(window.tidelineState().tilt)>.22")
            tilted=page.evaluate("window.tidelineState()")
            assert tilted["source"]=="orientation" and tilted["sensorCount"]>calm["sensorCount"]
            page.evaluate("clearInterval(window.qaSensor)")
            page.wait_for_function("Math.abs(window.tidelineState().tilt)<.08")
            results.append({"viewport":[width,height],"calm":calm,"tilted":tilted,"stale_signal_returns_neutral":True})
            page.screenshot(path=str(out/f"sensor-{width}x{height}.png"))
            context.close()
        browser.close()
finally:
    server.shutdown();server.server_close()
(out/"sensor-tests.json").write_text(json.dumps({"revision":os.getenv("GITHUB_SHA"),"synthetic":True,"results":results},indent=2))
print("PASS synthetic orientation calibration, tilt response and stale signal neutralization in portrait and landscape")
