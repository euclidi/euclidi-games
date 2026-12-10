"""Publish only revision-matched real Hollowbrook browser captures."""
import hashlib,json,os,subprocess,sys,runpy
from pathlib import Path
from PIL import Image,ImageStat
ROOT=Path(__file__).resolve().parents[1]
qa=ROOT/"hollowbrook-qa"
source=os.environ["TESTED_SOURCE"]
run=os.environ["RUN_ID"]
for device in ("desktop","mobile"):
    report=json.loads((qa/("hollowbrook-"+device)/"report.json").read_text())
    assert report["status"]=="passed" and report["revision"]==source, (device,report.get("failure"))
    assert not report["errors"] and not report["network_errors"]
capture=qa/"hollowbrook-desktop"/"settlement.png"
with Image.open(capture) as im:
    rgb=im.convert("RGB")
    assert min(rgb.size)>=180 and max(ImageStat.Stat(rgb).stddev)>=8 and rgb.entropy()>=2
    original=list(rgb.size)
    rgb.thumbnail((800,500),Image.Resampling.LANCZOS)
    out=Image.new("RGB",(800,500),(17,17,17))
    out.paste(rgb,((800-rgb.width)//2,(500-rgb.height)//2))
    cover=ROOT/"covers"/"hollowbrook-gameplay.webp"
    out.save(cover,"WEBP",quality=88,method=6)
manifest=ROOT/"covers"/"manifest.json"
records=json.loads(manifest.read_text())
# Preserve the global audit and require a strict pass for the new project plus zero new failures elsewhere.
audit=runpy.run_path(str(ROOT/"tools/publish-covers.py"))
original_html=(ROOT/"index.html").read_text()
baseline=set(audit["verify"](original_html,records))
records["hollowbrook"]={"file":"covers/hollowbrook-gameplay.webp","kind":"gameplay","original_size":original,"route":"./hollowbrook/","selector":"body","sha256":hashlib.sha256(cover.read_bytes()).hexdigest(),"source":source,"viewport":original,"note":"Actual browser playtest settlement checkpoint from run "+run}
manifest.write_text(json.dumps(records,indent=2,sort_keys=True)+"\n")
index=ROOT/"index.html"
html=index.read_text()
card='<article class="game" data-category="Exploration" data-name="hollowbrook" style="--ink:#ddd;--cover:#191919"><a class="cover" href="./hollowbrook/" aria-label="Open Hollowbrook" data-cover-kind="gameplay"><img src="./covers/hollowbrook-gameplay.webp" alt="Actual Hollowbrook woodland RPG gameplay" width="800" height="500" loading="lazy" decoding="async"></a><div class="info"><div class="meta"><span>Physics</span><span>V0.2.0 · Development</span></div><h2>Hollowbrook — Mall</h2><p>Live in a woodland settlement with physical objects, trading, jobs, NPC needs and relationships.</p><div class="actions"><a class="play" href="./hollowbrook/" aria-label="Play Hollowbrook">Play</a></div></div><nav class="project-docs" aria-label="Hollowbrook documentation">'+''.join('<a href="https://github.com/euclidi/euclidi-games/blob/main/hollowbrook/'+file+'.md">'+label+'</a>' for file,label in [('README','About'),('SPEC','Spec'),('ROADMAP','Roadmap'),('STATUS','Status')])+'</nav></article>'
if 'data-name="hollowbrook"' not in html:
    marker='<article class="game"'
    assert marker in html
    html=html.replace(marker,card+marker,1)
    index.write_text(html)
else:
    old=[c for c in audit["CARD"].findall(html) if audit["attr"](c,"data-name")=="hollowbrook"]
    assert len(old)==1
    html=html.replace(old[0],card,1)
    index.write_text(html)
cards=[c for c in audit["CARD"].findall(html) if audit["attr"](c,"data-name")=="hollowbrook"]
assert len(cards)==1
assert not audit["verify"](cards[0],records), "New project cover must pass the existing strict verification"
remaining=set(audit["verify"](html,records))
assert not remaining-baseline, "Catalog regression: "+str(remaining-baseline)
if remaining:
    print("GLOBAL COVER AUDIT REMAINS FAILED; existing unrelated failures preserved:", sorted(remaining))
else:
    print("Global cover audit passed")

status=ROOT/"hollowbrook"/"STATUS.md"
s=status.read_text()
evidence='\nBrowser evidence: desktop and mobile-emulated Hollowbrook input profiles passed at '+source+' (GitHub Actions run '+run+'). Real settlement checkpoint captured for catalog. Physical controller, full interaction coverage and physical-device performance remain unverified. Global cover audit existing unrelated failures: '+str(len(remaining))+'; Hollowbrook cover passed strict check.\n'
if evidence not in s: status.write_text(s+evidence)
