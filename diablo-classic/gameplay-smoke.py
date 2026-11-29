"""Actual shareware gameplay through the public browser UI; no data archives in evidence."""
import os,sys,pathlib,tempfile,shutil,subprocess,time,urllib.request,json,hashlib,io,traceback
from playwright.sync_api import sync_playwright
from PIL import Image,ImageStat,ImageChops
root=pathlib.Path(__file__).resolve().parent
fixture=pathlib.Path(sys.argv[1])
assert hashlib.sha256(fixture.read_bytes()).hexdigest()=='64427cd7c1ba904eaa2e0031c16a6b136d0ecef9abc888c5ff8344b459356e38'
out=root/'qa-gameplay';out.mkdir(exist_ok=True)
result={'revision':os.environ.get('GITHUB_SHA','local'),'fixture':'DevilutionX upstream shareware v5, SHA-256 verified','steps':[],'status':'failed','browser':'Chromium'}
with tempfile.TemporaryDirectory() as tmp:
    dest=pathlib.Path(tmp)/'diablo-classic';shutil.copytree(root/'dist',dest)
    server=subprocess.Popen([sys.executable,'-m','http.server','8766','--bind','127.0.0.1','--directory',tmp],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    url='http://127.0.0.1:8766/diablo-classic/'
    try:
        for i in range(100):
            try: urllib.request.urlopen(url,timeout=1).close();break
            except OSError:time.sleep(.1)
        else: raise RuntimeError('Server did not start')
        with sync_playwright() as pw:
            browser=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
            ctx=browser.new_context(viewport={'width':1280,'height':800},record_video_dir=str(out))
            ctx.tracing.start(screenshots=True,snapshots=False,sources=False)
            page=ctx.new_page();errors=[];requests=[]
            page.on('pageerror',lambda e:errors.append(str(e)))
            page.on('request',lambda r:requests.append({'method':r.method,'url':r.url}))
            page.on('console',lambda m:print('BROWSER',m.type,m.text[:400],flush=True) if m.type=='error' else None)
            def mark(name,**kw):
                result['steps'].append({'name':name,**kw});print('STEP',name,kw,flush=True)
            def capture(name):
                data=page.locator('#canvas').screenshot(path=str(out/(name+'.png')))
                im=Image.open(io.BytesIO(data)).convert('RGB')
                stat=max(ImageStat.Stat(im).stddev)
                mark(name,width=im.width,height=im.height,stddev=round(stat,2),entropy=round(im.entropy(),2))
                assert stat>5 and im.entropy()>1.5,'Canvas empty: '+name
                return im
            def key(k,wait=850):
                page.keyboard.press(k);mark('key',key=k);page.wait_for_timeout(wait)
            def click(x,y,wait=800):
                box=page.locator('#canvas').bounding_box()
                page.mouse.click(box['x']+box['width']*x,box['y']+box['height']*y)
                mark('click',x=x,y=y);page.wait_for_timeout(wait)
            def start(profile):
                page.locator('#profile').select_option(profile)
                page.locator('#launch').click()
                page.wait_for_function("window.EGDiablo?.saveInfo && !document.querySelector('#flush').disabled",timeout=60000)
                page.wait_for_function("document.querySelector('#canvas').width>=640",timeout=60000)
                page.locator('#canvas').focus();page.wait_for_timeout(2000)
                key('Escape',500);key('Escape',500)
                mark('runtime-ready',profile=profile,canvas=page.locator('#canvas').evaluate('(e)=>[e.width,e.height]'))
            try:
                page.goto(url,wait_until='domcontentloaded')
                page.locator('#stored').get_by_text('No game data selected.').wait_for(timeout=30000)
                assert page.evaluate('crossOriginIsolated')
                page.locator('#archive').set_input_files({'name':'SPAWN.MPQ','mimeType':'application/octet-stream','buffer':fixture.read_bytes()})
                page.wait_for_function("!document.querySelector('#launch').disabled",timeout=30000)
                mark('imported-shareware')
                start('classic')
                capture('01-main-menu')
                # Fresh browser context: Single Player opens class selector, then name, then Normal difficulty.
                click(.5, .445);capture('02-class-selection')
                key('Enter');capture('03-name-entry')
                page.keyboard.press('Control+A');page.keyboard.type('EuclidiQA',delay=70);mark('type-name')
                key('Enter',1400);capture('04-difficulty')
                key('Enter',3500)
                before=capture('05-town-before')
                page.wait_for_function("window.EGDiablo.saveInfo().some(s=>s.name.startsWith('spawn_')&&s.size>0)",timeout=30000)
                created=page.evaluate("window.EGDiablo.saveInfo().find(s=>s.name.startsWith('spawn_'))")
                mark('hero-created',file=created)
                click(.57,.40,1800)
                after=capture('06-town-after')
                assert ImageChops.difference(before,after).getbbox() is not None,'No rendered change after input'
                key('Escape');capture('07-pause-menu')
                key('Down');key('Enter',1500)
                saved=page.evaluate("window.EGDiablo.saveInfo().find(s=>s.name===%s)"%json.dumps(created['name']))
                assert saved and saved['size']>created['size'],('Expected saved world state to enlarge hero archive',created,saved)
                mark('world-saved',file=saved)
                page.locator('#flush').click()
                page.locator('#status').get_by_text('Saved files flushed to browser storage.').wait_for(timeout=30000)
                page.reload(wait_until='domcontentloaded')
                page.wait_for_function("!document.querySelector('#launch').disabled",timeout=30000)
                assert 'spawn.mpq' in page.locator('#stored').inner_text()
                start('enhanced')
                restored=page.evaluate("window.EGDiablo.restoredSaves.find(s=>s.name===%s)"%json.dumps(saved['name']))
                assert restored==saved,(restored,saved)
                mark('world-save-restored',file=restored)
                capture('08-enhanced-menu')
                key('Enter');capture('09-hero-list')
                key('Enter');capture('10-load-menu')
                key('Enter',3500);capture('11-restored-town')
                assert page.locator('#canvas').evaluate('(e)=>e.width')>=960
                assert not errors,errors
                assert all(r['method']=='GET' and r['url'].startswith(url) for r in requests if r['url'].startswith('http')),requests
                result['status']='passed'
            except Exception:
                result['failure']=traceback.format_exc();raise
            finally:
                result['errors']=errors;result['requests']=requests
                (out/'report.json').write_text(json.dumps(result,indent=2))
                try:page.screenshot(path=str(out/'final.png'))
                except Exception:pass
                ctx.tracing.stop(path=str(out/'trace.zip'));ctx.close();browser.close()
    finally: server.terminate();server.wait()
