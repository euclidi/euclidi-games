"""Register Last Transfer with an authentic revision-matched gameplay capture."""
import hashlib,json,os,subprocess,sys
from pathlib import Path
from PIL import Image,ImageStat
ROOT=Path(__file__).resolve().parents[1]
qa=ROOT/"last-transfer-qa"
source=os.environ["TESTED_SOURCE"]
run=os.environ["RUN_ID"]
for device in ("desktop","mobile"):
    report=json.loads((qa/("last-transfer-"+device)/"report.json").read_text())
    assert report["status"]=="passed" and report["revision"]==source,(device,report.get("failure"))
    assert not report["errors"] and not report["network_errors"]
capture=qa/"last-transfer-desktop"/"platform-initial.png"
with Image.open(capture) as im:
    rgb=im.convert("RGB")
    assert min(rgb.size)>=180 and max(ImageStat.Stat(rgb).stddev)>=8 and rgb.entropy()>=2
    original=list(rgb.size)
    rgb.thumbnail((800,500),Image.Resampling.LANCZOS)
    out=Image.new("RGB",(800,500),(17,17,17))
    out.paste(rgb,((800-rgb.width)//2,(500-rgb.height)//2))
    cover=ROOT/"covers"/"last-transfer-gameplay.webp"
    out.save(cover,"WEBP",quality=88,method=6)
manifest=ROOT/"covers"/"manifest.json"
records=json.loads(manifest.read_text())
records["last-transfer"]={"file":"covers/last-transfer-gameplay.webp","kind":"gameplay","original_size":original,"route":"./last-transfer/","selector":"body","sha256":hashlib.sha256(cover.read_bytes()).hexdigest(),"source":source,"viewport":original,"note":"Actual desktop platform checkpoint from successful Last Transfer browser playtest run "+run}
manifest.write_text(json.dumps(records,indent=2,sort_keys=True)+"\n")
index=ROOT/"index.html"
html=index.read_text()
card='<article class="game" data-category="Exploration" data-name="last-transfer" style="--ink:#ddd;--cover:#191919"><a class="cover" href="./last-transfer/" aria-label="Open LAST TRANSFER" data-cover-kind="gameplay"><img src="./covers/last-transfer-gameplay.webp" alt="Actual Last Transfer subway gameplay" width="800" height="500" loading="lazy" decoding="async"></a><div class="info"><div class="meta"><span>Exploration</span><span>V0.4 · Development build</span></div><h2>LAST TRANSFER</h2><p>Wander an impossible abandoned NYC subway, manipulate litter, feed rats and find contradictory stairways.</p><div class="actions"><a class="play" href="./last-transfer/" aria-label="Play Last Transfer">Play</a></div></div><nav class="project-docs" aria-label="Last Transfer project documentation">'+''.join('<a href="https://github.com/euclidi/euclidi-games/blob/main/last-transfer/'+file+'.md">'+label+'</a>' for file,label in [('README','About'),('SPEC','Spec'),('ROADMAP','Roadmap'),('STATUS','Status')])+'</nav></article>'
if 'data-name="last-transfer"' not in html:
    marker='<article class="game"'
    assert marker in html
    index.write_text(html.replace(marker,card+marker,1))
subprocess.run([sys.executable,str(ROOT/"tools/publish-covers.py"),"--check"],check=True,cwd=ROOT)
status=ROOT/"last-transfer"/"STATUS.md"
status.write_text(status.read_text()+'\nDesktop and mobile-emulated smoke scenarios passed at '+source+' (GitHub Actions run '+run+'). Paper pickup, crumple, throw, flashlight, movement and synthetic gamepad input exercised; other interactions, physical gamepad, performance and subjective rendering remain unverified. Genuine platform screenshot published.\n')
