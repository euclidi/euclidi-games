from pathlib import Path
import json, subprocess, sys, time
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parent.parent
server=subprocess.Popen([sys.executable,'-m','http.server','8765','--bind','127.0.0.1'],cwd=ROOT)
try:
    time.sleep(1)
    with sync_playwright() as p:
        browser=p.chromium.launch(args=['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
        for name,viewport in [('desktop',{'width':1280,'height':800}),('mobile',{'width':390,'height':844})]:
            page=browser.new_page(viewport=viewport)
            errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
            page.goto('http://127.0.0.1:8765/above-the-avenue/',wait_until='domcontentloaded',timeout=120000)
            page.wait_for_function('window.avenue?.ready === true',timeout=180000)
            page.wait_for_function('window.avenue.cars > 5 && window.avenue.people > 5',timeout=30000)
            page.get_by_role('button',name='Observe',exact=True).click()
            page.wait_for_function("window.avenue.mode === 'observer'")
            page.screenshot(path=str(ROOT/'above-the-avenue'/('qa-'+name+'.png')))
            page.get_by_role('button',name='Window',exact=True).click()
            page.get_by_role('button',name='Open window').click()
            page.get_by_role('button',name='Close window').wait_for()
            page.locator('#weather').select_option('Rain')
            page.wait_for_function("window.avenue.weather === 'Rain'")
            page.get_by_role('button',name='Pause',exact=True).click()
            page.get_by_role('button',name='Resume',exact=True).wait_for()
            assert not errors, errors
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            (ROOT/'above-the-avenue'/('qa-'+name+'.json')).write_text(json.dumps(page.evaluate('window.avenue'),indent=2))
            page.close()
        browser.close()
finally:
    server.terminate()
