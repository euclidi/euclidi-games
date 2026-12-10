"""Publish only a tested TIME SERVED build to its canonical branch-based Pages route."""
import argparse, hashlib, json, re, shutil
from pathlib import Path
from PIL import Image, ImageStat

ROOT=Path(__file__).resolve().parents[1]
PROJECT=ROOT/"time-served"
NAME="time-served"
ROUTE="./time-served/"
def main():
    p=argparse.ArgumentParser()
    p.add_argument("dist",type=Path)
    p.add_argument("qa",type=Path)
    p.add_argument("--source",required=True)
    args=p.parse_args()
    assert re.fullmatch(r"[0-9a-f]{40}",args.source)
    report=json.loads((args.qa/"report.json").read_text())
    assert report["revision"]==args.source and report["passed"] and not report["errors"]
    assert any(x["name"]=="authoritative keyboard movement" for x in report["checks"])
    html=(args.dist/"index.html").read_text()
    assert 'data-catalog-return' in html and '/euclidi-games/time-served/assets/' in html
    # The verified artifact is the only source of runtime output. No raw packs or caches.
    allowed={"index.html","assets","map","spritesheets"}
    assert {x.name for x in args.dist.iterdir()} <= allowed
    assert {"index.html","assets","map","spritesheets"} <= {x.name for x in args.dist.iterdir()}
    assert not any(f.is_symlink() for f in args.dist.rglob("*"))
    assert any(x["name"].startswith("character creator") and x["passed"] for x in report.get("scenarios",[]))
    assert any(x["name"]=="full prison daily loop" for x in report.get("scenarios",[]))
    assert any(x["name"]=="persistent inmate identity" and x["passed"] for x in report.get("scenarios",[]))
    capture=args.qa/"appearance-world.png"
    with Image.open(capture) as image:
        rgb=image.convert("RGB")
        original=list(rgb.size)
        assert min(rgb.size)>=100 and max(ImageStat.Stat(rgb).stddev)>8 and rgb.entropy()>2
        ratio=min(800/rgb.width,500/rgb.height)
        scaled=rgb.resize((round(rgb.width*ratio),round(rgb.height*ratio)),Image.Resampling.LANCZOS)
        cover=Image.new("RGB",(800,500),(17,17,17))
        cover.paste(scaled,((800-scaled.width)//2,(500-scaled.height)//2))
    index=ROOT/"index.html"
    catalog=index.read_text()
    manifest=ROOT/"covers/manifest.json"
    records=json.loads(manifest.read_text())
    pattern=re.compile(r'<article\b[^>]*\bdata-name="time-served"[^>]*>[\s\S]*?</article>')
    marker='<div class="games" id="games">'
    assert marker in catalog and len(pattern.findall(catalog))<=1
    assert records.get(NAME,{}).get("kind")!="box-art"
    # Only these explicit generated output directories may be replaced.
    for entry in args.dist.iterdir():
        target=PROJECT/entry.name
        if entry.is_dir():
            if target.exists(): shutil.rmtree(target)
            shutil.copytree(entry,target)
        else:
            shutil.copy2(entry,target)
    coverpath=ROOT/"covers/time-served-gameplay.webp"
    cover.save(coverpath,"WEBP",quality=88,method=6)
    records[NAME]={"kind":"gameplay","file":"covers/time-served-gameplay.webp","route":ROUTE,"source":args.source,"selector":"body","viewport":[1100,720],"original_size":original,"sha256":hashlib.sha256(coverpath.read_bytes()).hexdigest()}
    links="".join(f'<a href="https://github.com/euclidi/euclidi-games/blob/main/time-served/{doc}.md">{label}</a>' for doc,label in (("README","About"),("SPEC","Spec"),("ROADMAP","Roadmap"),("STATUS","Status")))
    card='<article class="game" data-category="Exploration" data-name="time-served" style="--ink:#ddd;--cover:#262626"><a class="cover" href="./time-served/" aria-label="Open TIME SERVED" data-cover-kind="gameplay"><img src="./covers/time-served-gameplay.webp" alt="Actual TIME SERVED gameplay" width="800" height="500" loading="lazy" decoding="async"></a><div class="info"><div class="meta"><span>Exploration</span><span>0.1 · Development</span></div><h2>TIME SERVED</h2><p>Create an inmate, receive your sentence and live through daily prison routines.</p><div class="actions"><a class="play" href="./time-served/" aria-label="Play TIME SERVED">Play</a></div></div><nav class="project-docs" aria-label="TIME SERVED documentation">'+links+'</nav></article>'
    catalog=pattern.sub(lambda _:card,catalog) if pattern.search(catalog) else catalog.replace(marker,marker+card,1)
    index.write_text(catalog)
    manifest.write_text(json.dumps(records,indent=2,sort_keys=True)+"\n")
    (PROJECT/"RELEASE.json").write_text(json.dumps({"source":args.source,"version":"0.1.0-dev","checks":report["checks"],"scenarios":report.get("scenarios",[]),"scope":"development browser launch gate; individual gameplay test outcomes are not release certification"},indent=2)+"\n")
    status=PROJECT/"STATUS.md"
    scenarios=report.get("scenarios",[])
    results="\n".join("- "+x["name"]+": "+("PASS" if x["passed"] else "FAIL — "+x.get("error","unknown")) for x in scenarios)
    status.write_text(status.read_text()+f"\n\n## Verified development release candidate\nSource {args.source}: production build and Chromium desktop movement launch gate passed; actual screenshot registered as cover. Gameplay regression outcomes (not certification):\n{results}\nPhysical controller and other untested features remain outstanding. This record describes a generated publication candidate, not proof of the live Pages response.\n")
    print("Prepared tested release",args.source)
if __name__=="__main__": main()
