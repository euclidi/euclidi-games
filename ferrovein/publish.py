"""Publish FERROVEIN only from successful, revision-matched browser evidence."""
import hashlib,json,os,subprocess,sys
from pathlib import Path
from PIL import Image,ImageStat
ROOT=Path(__file__).resolve().parents[1]
qa=ROOT/"ferrovein-qa"
source=os.environ["TESTED_SOURCE"]
run=os.environ["RUN_ID"]
for device in ("desktop","mobile"):
    report=json.loads((qa/("ferrovein-"+device)/"report.json").read_text())
    assert report["status"]=="passed" and report["revision"]==source, (device,report.get("failure"))
    assert not report["errors"] and not report["network_errors"]
circuit=json.loads((ROOT/"ferrovein-circuit"/"report.json").read_text())
assert circuit["passed"] and circuit["revision"]==source and len(circuit["sectors"])==5
capture=qa/"ferrovein-desktop"/"kinetic-resumed.png"
with Image.open(capture) as im:
    rgb=im.convert("RGB")
    assert min(rgb.size)>=180 and max(ImageStat.Stat(rgb).stddev)>=8 and rgb.entropy()>=2
    original=list(rgb.size)
    rgb.thumbnail((800,500),Image.Resampling.LANCZOS)
    out=Image.new("RGB",(800,500),(17,17,17))
    out.paste(rgb,((800-rgb.width)//2,(500-rgb.height)//2))
    cover=ROOT/"covers"/"ferrovein-gameplay.webp"
    out.save(cover,"WEBP",quality=88,method=6)
manifest=ROOT/"covers"/"manifest.json"
records=json.loads(manifest.read_text())
records["ferrovein"]={"file":"covers/ferrovein-gameplay.webp","kind":"gameplay","original_size":original,"route":"./ferrovein/","selector":"body","sha256":hashlib.sha256(cover.read_bytes()).hexdigest(),"source":source,"viewport":original,"note":"Actual desktop kinetic traversal checkpoint from successful FERROVEIN browser playtest run "+run}
manifest.write_text(json.dumps(records,indent=2,sort_keys=True)+"\n")
index=ROOT/"index.html"
html=index.read_text()
card='<article class="game" data-category="Arcade" data-name="ferrovein" style="--ink:#ddd;--cover:#191919"><a class="cover" href="./ferrovein/" aria-label="Open FERROVEIN" data-cover-kind="gameplay"><img src="./covers/ferrovein-gameplay.webp" alt="Actual FERROVEIN metallic sphere traversal gameplay" width="800" height="500" loading="lazy" decoding="async"></a><div class="info"><div class="meta"><span>Arcade</span><span>V0.4 · Development build</span></div><h2>FERROVEIN</h2><p>Recover five station cores through kinetic traversal, racing, armored duels, crane assembly and inertial docking.</p><div class="actions"><a class="play" href="./ferrovein/" aria-label="Play FERROVEIN">Play</a></div></div><nav class="project-docs" aria-label="FERROVEIN project documentation">'+''.join('<a href="https://github.com/euclidi/euclidi-games/blob/main/ferrovein/'+file+'.md">'+label+'</a>' for file,label in [('README','About'),('SPEC','Spec'),('ROADMAP','Roadmap'),('STATUS','Status')])+'</nav></article>'
if 'data-name="ferrovein"' not in html:
    marker='<article class="game"'
    assert marker in html
    html=html.replace(marker,card+marker,1)
    index.write_text(html)
subprocess.run([sys.executable,str(ROOT/"tools/publish-covers.py"),"--check"],check=True,cwd=ROOT)
status=ROOT/"ferrovein"/"STATUS.md"
s=status.read_text()
s+='\nBrowser evidence: desktop and mobile-emulated FERROVEIN input profiles and five-sector synthetic gamepad circuit passed at '+source+' (GitHub Actions run '+run+'). Actual kinetic traversal checkpoint captured and validated for the catalog. Physical controllers, subjective fidelity and real-device performance remain unverified.\n'
status.write_text(s)
