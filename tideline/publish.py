"""Publish TIDELINE from revision-matched real browser evidence."""
import hashlib,json,os
from pathlib import Path
from PIL import Image,ImageStat
ROOT=Path(__file__).resolve().parents[1]
qa=ROOT/"tideline-qa"
source=os.environ["TESTED_SOURCE"]
run=os.environ["RUN_ID"]
for device in ("desktop","mobile"):
    report=json.loads((qa/("tideline-"+device)/"report.json").read_text())
    assert report["status"]=="passed" and report["revision"]==source, (device,report.get("failure"))
    assert not report["errors"] and not report["network_errors"]
capture=qa/"tideline-desktop"/"calm.png"
with Image.open(capture) as im:
    rgb=im.convert("RGB")
    assert min(rgb.size)>=180 and max(ImageStat.Stat(rgb).stddev)>=8 and rgb.entropy()>=2
    original=list(rgb.size)
    rgb.thumbnail((800,500),Image.Resampling.LANCZOS)
    out=Image.new("RGB",(800,500),(17,17,17))
    out.paste(rgb,((800-rgb.width)//2,(500-rgb.height)//2))
    cover=ROOT/"covers"/"tideline-gameplay.webp"
    out.save(cover,"WEBP",quality=88,method=6)
manifest=ROOT/"covers"/"manifest.json"
records=json.loads(manifest.read_text())
records["tideline"]={"file":"covers/tideline-gameplay.webp","kind":"gameplay","original_size":original,"route":"./tideline/","selector":"body","sha256":hashlib.sha256(cover.read_bytes()).hexdigest(),"source":source,"viewport":original,"note":"Actual calm desktop checkpoint from successful browser playtest run "+run}
manifest.write_text(json.dumps(records,indent=2,sort_keys=True)+"\n")
index=ROOT/"index.html"
html=index.read_text()
card='<article class="game" data-category="Physics" data-name="tideline" style="--ink:#ddd;--cover:#191919"><a class="cover" href="./tideline/" aria-label="Open TIDELINE" data-cover-kind="gameplay"><img src="./covers/tideline-gameplay.webp" alt="Actual TIDELINE sailboat on the ocean" width="800" height="500" loading="lazy" decoding="async"></a><div class="info"><div class="meta"><span>Physics</span><span>V0.3.0 · Development build</span></div><h2>TIDELINE</h2><p>Rock your phone to shape a living ocean around a small sailboat. Relax, or test its physical limits.</p><div class="actions"><a class="play" href="./tideline/" aria-label="Play TIDELINE">Play</a></div></div><nav class="project-docs" aria-label="TIDELINE project documentation">'+''.join('<a href="https://github.com/euclidi/euclidi-games/blob/main/tideline/'+file+'.md">'+label+'</a>' for file,label in [('README','About'),('SPEC','Spec'),('ROADMAP','Roadmap'),('STATUS','Status')])+'</nav></article>'
if 'data-name="tideline"' not in html:
    marker='<article class="game"'
    assert marker in html
    index.write_text(html.replace(marker,card+marker,1))
status=ROOT/"tideline"/"STATUS.md"
status.write_text(status.read_text()+'\nBrowser evidence: desktop and mobile-emulated input profiles passed at '+source+' (GitHub Actions run '+run+'). Actual calm checkpoint captured for catalog. Physical handset sensor response and subjective sound/visual quality remain unverified. See sensor-tests.json in CI evidence.\n')
