"""Publish WRATH only from successful, revision-matched browser evidence."""
import hashlib,json,os,subprocess,sys
from pathlib import Path
from PIL import Image,ImageStat
ROOT=Path(__file__).resolve().parents[1]
qa=ROOT/"wrath-qa"
source=os.environ["TESTED_SOURCE"]
run=os.environ["RUN_ID"]
for device in ("desktop","mobile"):
    report=json.loads((qa/("wrath-"+device)/"report.json").read_text())
    assert report["status"]=="passed" and report["revision"]==source, (device,report.get("failure"))
    assert not report["errors"] and not report["network_errors"]
capture=qa/"wrath-desktop"/"destruction.png"
with Image.open(capture) as im:
    rgb=im.convert("RGB")
    assert min(rgb.size)>=180 and max(ImageStat.Stat(rgb).stddev)>=8 and rgb.entropy()>=2
    original=list(rgb.size)
    rgb.thumbnail((800,500),Image.Resampling.LANCZOS)
    out=Image.new("RGB",(800,500),(17,17,17))
    out.paste(rgb,((800-rgb.width)//2,(500-rgb.height)//2))
    cover=ROOT/"covers"/"wrath-gameplay.webp"
    out.save(cover,"WEBP",quality=88,method=6)
manifest=ROOT/"covers"/"manifest.json"
records=json.loads(manifest.read_text())
records["wrath"]={"file":"covers/wrath-gameplay.webp","kind":"gameplay","original_size":original,"route":"./wrath/","selector":"body","sha256":hashlib.sha256(cover.read_bytes()).hexdigest(),"source":source,"viewport":original,"note":"Actual desktop destruction checkpoint from successful WRATH browser playtest run "+run}
manifest.write_text(json.dumps(records,indent=2,sort_keys=True)+"\n")
index=ROOT/"index.html"
html=index.read_text()
card='<article class="game" data-category="Physics" data-name="wrath" style="--ink:#ddd;--cover:#191919"><a class="cover" href="./wrath/" aria-label="Open WRATH" data-cover-kind="gameplay"><img src="./covers/wrath-gameplay.webp" alt="Actual WRATH office destruction gameplay" width="800" height="500" loading="lazy" decoding="async"></a><div class="info"><div class="meta"><span>Physics</span><span>V0.1.0 · Development build</span></div><h2>WRATH</h2><p>Unrestricted first-person destruction: charge strikes, throw furniture, fracture objects and leave the debris behind.</p><div class="actions"><a class="play" href="./wrath/" aria-label="Play WRATH">Play</a></div></div><nav class="project-docs" aria-label="WRATH project documentation">'+''.join('<a href="https://github.com/euclidi/euclidi-games/blob/main/wrath/'+file+'.md">'+label+'</a>' for file,label in [('README','About'),('SPEC','Spec'),('ROADMAP','Roadmap'),('STATUS','Status')])+'</nav></article>'
if 'data-name="wrath"' not in html:
    marker='<article class="game"'
    assert marker in html
    html=html.replace(marker,card+marker,1)
    index.write_text(html)
subprocess.run([sys.executable,str(ROOT/"tools/publish-covers.py"),"--check"],check=True,cwd=ROOT)
status=ROOT/"wrath"/"STATUS.md"
s=status.read_text()
s+='\nBrowser evidence: desktop and mobile-emulated WRATH input profiles passed at '+source+' (GitHub Actions run '+run+'). Actual destruction checkpoint captured and validated for the catalog. Physical controllers, subjective fidelity and real-device performance remain unverified.\n'
status.write_text(s)
