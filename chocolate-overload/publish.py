"""Publish only a successful revision-linked gameplay capture, never synthetic cover art."""
import os, json, hashlib, re
from pathlib import Path
from PIL import Image, ImageStat
root=Path(__file__).resolve().parents[1]
qa=root/"chocolate-overload"/"qa"
source=os.environ["TESTED_SOURCE"]
run_id=os.environ["RUN_ID"]
summary=json.loads((qa/"summary.json").read_text())
assert summary["passed"]==summary["total"]==2 and summary["failed"]==0, summary
folder=qa/"chocolate-overload-desktop"
report=json.loads((folder/"report.json").read_text())
assert report["revision"]==source and report["status"]=="passed"
capture=folder/"first-catch.png"
assert any(v["checkpoint"]=="first-catch" and v["sha256"]==hashlib.sha256(capture.read_bytes()).hexdigest() for v in report["visual"])
with Image.open(capture) as im:
    rgb=im.convert("RGB")
    assert rgb.width>=320 and rgb.height>=180 and max(ImageStat.Stat(rgb).stddev)>8
    original=list(rgb.size)
    rgb.thumbnail((800,500),Image.Resampling.LANCZOS)
    cover=Image.new("RGB",(800,500),(17,17,17))
    cover.paste(rgb,((800-rgb.width)//2,(500-rgb.height)//2))
    dst=root/"covers"/"chocolate-overload-gameplay.webp"
    cover.save(dst,"WEBP",quality=88,method=6)
manifest=root/"covers"/"manifest.json"
records=json.loads(manifest.read_text())
route="./chocolate-overload/"
records["chocolate overload"]={"kind":"gameplay","file":"covers/chocolate-overload-gameplay.webp","route":route,"source":source,"selector":"body","viewport":[1280,850],"original_size":original,"sha256":hashlib.sha256(dst.read_bytes()).hexdigest()}
manifest.write_text(json.dumps(records,indent=2,sort_keys=True)+"\n")
index=root/"index.html";s=index.read_text()
docs="".join(f'<a href="https://github.com/euclidi/euclidi-games/blob/main/chocolate-overload/{f}.md">{label}</a>' for f,label in [("README","About"),("SPEC","Spec"),("ROADMAP","Roadmap"),("STATUS","Status")])
card=f'<article class="game" data-category="Arcade" data-name="chocolate overload" style="--ink:#f6dba3;--cover:#492b35"><a class="cover" href="{route}" aria-label="Open Chocolate Overload" data-cover-kind="gameplay"><img src="./covers/chocolate-overload-gameplay.webp" alt="Actual Chocolate Overload factory gameplay" width="800" height="500" loading="lazy" decoding="async"></a><div class="info"><div class="meta"><span>Arcade</span><span>V0.3.0 · Development build</span></div><h2>Chocolate Overload</h2><p>Catch chocolate, dodge frosting and complete four increasingly chaotic factory challenges.</p><div class="actions"><a class="play" href="{route}" aria-label="Play Chocolate Overload">Play <span aria-hidden="true">▶</span></a></div></div><nav class="project-docs" aria-label="Chocolate Overload documentation">{docs}</nav></article>'
if 'data-name="chocolate overload"' in s:
    s,n=re.subn(r'<article\b[^>]*data-name="chocolate overload"[^>]*>[\s\S]*?</article>',lambda m:card,s)
    assert n==1
else:
    anchor='</div><p id="empty"'
    assert s.count(anchor)==1
    s=s.replace(anchor,card+anchor)
index.write_text(s)
status=root/"chocolate-overload"/"STATUS.md"
status.write_text(status.read_text()+f"\nVerified CI run {run_id} for source {source}: desktop and mobile-emulated shared scenarios passed (65-joint skin, motion mapping, first catch, synthetic stick movement, work action, pause/resume and frosting interaction); cover from actual desktop checkpoint. Catalog card generated; Pages request follows publication. Physical devices, all departments, animation fidelity and visual regression baseline remain unverified.\n")
readme=root/"README.md";readme.write_text(readme.read_text().replace("Development source v0.3.0 — browser verification pending","Development v0.3.0 — desktop/mobile smoke passed"))
# Audit the new card specifically; old pre-existing invalid covers are not silently repaired.
import importlib.util
spec=importlib.util.spec_from_file_location("covers_audit",root/"tools"/"publish-covers.py")
audit=importlib.util.module_from_spec(spec);spec.loader.exec_module(audit)
assert not audit.verify(card,records)
