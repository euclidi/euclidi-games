"""Publish only revision-matched real AFTER HOURS browser captures."""
import hashlib,json,os,subprocess,sys,runpy
from pathlib import Path
from PIL import Image,ImageStat
ROOT=Path(__file__).resolve().parents[1]
qa=ROOT/"after-hours-mall-qa"
source=os.environ["TESTED_SOURCE"]
run=os.environ["RUN_ID"]
for device in ("desktop","mobile"):
    report=json.loads((qa/("after-hours-mall-"+device)/"report.json").read_text())
    assert report["status"]=="passed" and report["revision"]==source, (device,report.get("failure"))
    assert not report["errors"] and not report["network_errors"]
capture=qa/"after-hours-mall-desktop"/"carrying.png"
with Image.open(capture) as im:
    rgb=im.convert("RGB")
    assert min(rgb.size)>=180 and max(ImageStat.Stat(rgb).stddev)>=8 and rgb.entropy()>=2
    original=list(rgb.size)
    rgb.thumbnail((800,500),Image.Resampling.LANCZOS)
    out=Image.new("RGB",(800,500),(17,17,17))
    out.paste(rgb,((800-rgb.width)//2,(500-rgb.height)//2))
    cover=ROOT/"covers"/"after-hours-mall-gameplay.webp"
    out.save(cover,"WEBP",quality=88,method=6)
manifest=ROOT/"covers"/"manifest.json"
records=json.loads(manifest.read_text())
# Preserve the global audit and require a strict pass for the new project plus zero new failures elsewhere.
audit=runpy.run_path(str(ROOT/"tools/publish-covers.py"))
original_html=(ROOT/"index.html").read_text()
baseline=set(audit["verify"](original_html,records))
records["after hours mall"]={"file":"covers/after-hours-mall-gameplay.webp","kind":"gameplay","original_size":original,"route":"./after-hours-mall/","selector":"body","sha256":hashlib.sha256(cover.read_bytes()).hexdigest(),"source":source,"viewport":original,"note":"Actual browser playtest carrying checkpoint from run "+run}
manifest.write_text(json.dumps(records,indent=2,sort_keys=True)+"\n")
index=ROOT/"index.html"
html=index.read_text()
card='<article class="game" data-category="Physics" data-name="after hours mall" style="--ink:#ddd;--cover:#191919"><a class="cover" href="./after-hours-mall/" aria-label="Open AFTER HOURS Mall" data-cover-kind="gameplay"><img src="./covers/after-hours-mall-gameplay.webp" alt="Actual AFTER HOURS clothing store gameplay" width="800" height="500" loading="lazy" decoding="async"></a><div class="info"><div class="meta"><span>Physics</span><span>V0.3.0 · Development</span></div><h2>AFTER HOURS — Mall</h2><p>Explore a rain-soaked abandoned shopping mall. Change outfits, carry objects, combine items, break glass and experiment with physical interactions.</p><div class="actions"><a class="play" href="./after-hours-mall/" aria-label="Play AFTER HOURS Mall">Play</a></div></div><nav class="project-docs" aria-label="AFTER HOURS Mall documentation">'+''.join('<a href="https://github.com/euclidi/euclidi-games/blob/main/after-hours-mall/'+file+'.md">'+label+'</a>' for file,label in [('README','About'),('SPEC','Spec'),('ROADMAP','Roadmap'),('STATUS','Status')])+'</nav></article>'
if 'data-name="after hours mall"' not in html:
    marker='<article class="game"'
    assert marker in html
    html=html.replace(marker,card+marker,1)
    index.write_text(html)
else:
    old=[c for c in audit["CARD"].findall(html) if audit["attr"](c,"data-name")=="after hours mall"]
    assert len(old)==1
    html=html.replace(old[0],card,1)
    index.write_text(html)
cards=[c for c in audit["CARD"].findall(html) if audit["attr"](c,"data-name")=="after hours mall"]
assert len(cards)==1
assert not audit["verify"](cards[0],records), "New project cover must pass the existing strict verification"
remaining=set(audit["verify"](html,records))
assert not remaining-baseline, "Catalog regression: "+str(remaining-baseline)
if remaining:
    print("GLOBAL COVER AUDIT REMAINS FAILED; existing unrelated failures preserved:", sorted(remaining))
else:
    print("Global cover audit passed")

status=ROOT/"after-hours-mall"/"STATUS.md"
s=status.read_text()
evidence='\nBrowser evidence: desktop and mobile-emulated AFTER HOURS Mall input profiles passed at '+source+' (GitHub Actions run '+run+'). Real carrying checkpoint captured for catalog. Physical controller, full interaction coverage and physical-device performance remain unverified. Global cover audit existing unrelated failures: '+str(len(remaining))+'; mall cover passed strict check.\n'
if evidence not in s: status.write_text(s+evidence)
