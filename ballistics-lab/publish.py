"""Register only Ballistics Lab after successful browser capture. Never invent a frame."""
import argparse, hashlib, json, re
from pathlib import Path
from PIL import Image, ImageStat
ROOT=Path(__file__).resolve().parents[1]
def main():
    p=argparse.ArgumentParser()
    p.add_argument("capture",type=Path)
    p.add_argument("--source",required=True)
    args=p.parse_args()
    if not re.fullmatch(r"[0-9a-f]{40}",args.source):
        raise ValueError("Expected tested source commit SHA")
    with Image.open(args.capture) as im:
        rgb=im.convert("RGB")
        original=list(rgb.size)
        if min(rgb.size)<100 or max(ImageStat.Stat(rgb).stddev)<8 or rgb.entropy()<2:
            raise ValueError("Capture is blank or too small")
        ratio=min(800/rgb.width,500/rgb.height)
        scaled=rgb.resize((round(rgb.width*ratio),round(rgb.height*ratio)),Image.Resampling.LANCZOS)
        output=Image.new("RGB",(800,500),(17,17,17))
        output.paste(scaled,((800-scaled.width)//2,(500-scaled.height)//2))
    index=ROOT/"index.html"
    html=index.read_text()
    manifest=ROOT/"covers/manifest.json"
    records=json.loads(manifest.read_text())
    route="./ballistics-lab/"
    name="ballistics lab"
    old=re.compile(r'<article\b[^>]*\bdata-name="ballistics lab"[^>]*>[\s\S]*?</article>')
    if name in records and records[name].get("kind")=="box-art":
        raise ValueError("Do not overwrite approved box art")
    marker='<div class="games" id="games">'
    if marker not in html or len(old.findall(html))>1:
        raise ValueError("Unexpected catalog structure")
    for doc in ("README.md","SPEC.md","ROADMAP.md","STATUS.md"):
        if not (ROOT/"ballistics-lab"/doc).is_file():
            raise ValueError("Missing project record: "+doc)
    dst=ROOT/"covers/ballistics-lab-gameplay.webp"
    output.save(dst,"WEBP",quality=88,method=6)
    records[name]={"kind":"gameplay","file":"covers/ballistics-lab-gameplay.webp","route":route,"source":args.source,"selector":"#view canvas","viewport":[1280,800],"original_size":original,"sha256":hashlib.sha256(dst.read_bytes()).hexdigest()}
    links="".join(f'<a href="https://github.com/euclidi/euclidi-games/blob/main/ballistics-lab/{doc}.md">{label}</a>' for doc,label in (("README","About"),("SPEC","Spec"),("ROADMAP","Roadmap"),("STATUS","Status")))
    card='<article class="game" data-category="Physics" data-name="ballistics lab" style="--ink:#e4c68d;--cover:#262a29"><a class="cover" href="./ballistics-lab/" aria-label="Open Ballistics Lab" data-cover-kind="gameplay"><img src="./covers/ballistics-lab-gameplay.webp" alt="Ballistics Lab actual gel inspection gameplay" width="800" height="500" loading="lazy" decoding="async"></a><div class="info"><div class="meta"><span>Physics</span><span>V0.5 · Development build</span></div><h2>Ballistics Lab</h2><p>Experiment with fictional projectile impacts and deformable gel, then inspect and replay material reactions.</p><div class="actions"><a class="play" href="./ballistics-lab/" aria-label="Play Ballistics Lab">Play</a></div></div><nav class="project-docs" aria-label="Ballistics Lab documentation">'+links+'</nav></article>'
    if old.search(html):
        html=old.sub(lambda _:card,html)
    else:
        html=html.replace(marker,marker+card,1)
    index.write_text(html)
    manifest.write_text(json.dumps(records,indent=2,sort_keys=True)+"\n")
    print("Prepared catalog entry and authentic cover for",args.source)
if __name__=="__main__":
    main()
