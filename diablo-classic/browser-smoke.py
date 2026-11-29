# Browser integration smoke, no proprietary files. A synthetic signature is not a playable MPQ.
import pathlib, tempfile, subprocess, sys
from playwright.sync_api import sync_playwright
root=pathlib.Path(__file__).resolve().parent
with tempfile.TemporaryDirectory() as tmp:
    import shutil
    p=pathlib.Path(tmp)/'diablo-classic';p.mkdir()
    shutil.copy(root/'shell.html',p/'index.html')
    for f in ['bootstrap.mjs','core.mjs','coi-sw.js']: shutil.copy(root/f,p/f)
    server=subprocess.Popen([sys.executable,'-m','http.server','8765','--bind','127.0.0.1','--directory',tmp],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    try:
        import time, urllib.request
        for attempt in range(50):
            try:
                urllib.request.urlopen('http://127.0.0.1:8765/diablo-classic/',timeout=1).close()
                break
            except OSError:
                time.sleep(.1)
        else: raise RuntimeError('Local test server did not start')
        with sync_playwright() as pw:
            browser=pw.chromium.launch()
            page=browser.new_page(viewport={'width':390,'height':844})
            page.goto('http://127.0.0.1:8765/diablo-classic/',wait_until='networkidle')
            page.locator('#stored').get_by_text('No game data selected.').wait_for(timeout=30000)
            assert page.evaluate('crossOriginIsolated')
            assert page.locator('#launch').is_disabled()
            page.locator('#archive').set_input_files({'name':'DIABDAT.MPQ','mimeType':'application/octet-stream','buffer':b'bad'})
            page.get_by_text('Error: Not an MPQ archive.').wait_for()
            assert page.locator('#launch').is_disabled()
            page.locator('#archive').set_input_files({'name':'SPAWN.MPQ','mimeType':'application/octet-stream','buffer':b'MPQ\x1a'+bytes(60)})
            page.get_by_text('Archive saved locally.',exact=False).wait_for()
            assert page.locator('#launch').is_enabled()
            page.reload(wait_until='networkidle')
            page.locator('#stored').get_by_text('spawn.mpq',exact=False).wait_for()
            assert page.locator('#launch').is_enabled()
            assert page.locator('[data-catalog-return]').get_attribute('href')=='../'
            page.on('dialog',lambda d:d.accept())
            page.locator('#remove').click()
            page.get_by_text('No game data selected.').wait_for()
            assert page.locator('#launch').is_disabled()
            page.screenshot(path=str(root/'launcher-smoke.png'))
            browser.close()
    finally: server.terminate();server.wait()
