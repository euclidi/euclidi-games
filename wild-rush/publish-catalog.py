"""Publish a real WILD RUSH browser capture; never use a placeholder cover."""
import hashlib, json, re, sys
from pathlib import Path
from PIL import Image, ImageStat
root=Path(__file__).resolve().parents[1]
capture,source=Path(sys.argv[1]),sys.argv[2]
assert re.fullmatch(r"[0-9a-f]{40}",source)
assert (root/"wild-rush/index.html").is_file()
with Image.open(capture) as image:
    rgb=image.convert("RGB")
    original=list(rgb.size)
    assert min(rgb.size)>=320 and max(ImageStat.Stat(rgb).stddev)>=8 and rgb.entropy()>=2
    ratio=min(800/rgb.width,500/rgb.height)
    scaled=rgb.resize((round(rgb.width*ratio),round(rgb.height*ratio)),Image.Resampling.LANCZOS)
    output=Image.new("RGB",(800,500),(17,17,17))
    output.paste(scaled,((800-scaled.width)//2,(500-scaled.height)//2))
    cover=root/"covers/wild-rush-gameplay.webp"
    output.save(cover,"WEBP",quality=88,method=6)
index=root/"index.html"
text=index.read_text()
route="./wild-rush/"
card='<article class="game" data-category="Arcade" data-name="wild rush" style="--ink:#d4b16d;--cover:#29251e"><a class="cover" href="./wild-rush/" aria-label="Open Wild Rush" data-cover-kind="gameplay"><img src="./covers/wild-rush-gameplay.webp" alt="Actual Wild Rush gameplay: cheetah pursuing prey through savanna grassland" width="800" height="500" loading="lazy" decoding="async"></a><div class="info"><div class="meta"><span>Arcade</span><span>0.2 · Development</span></div><h2>WILD RUSH</h2><p>Race through grasslands as a cheetah. Track, sprint, corner and pounce across five hunt modes.</p><div class="actions"><a class="play" href="./wild-rush/" aria-label="Play WILD RUSH">Play <span aria-hidden="true">▶</span></a></div></div><nav class="project-docs" aria-label="Wild Rush project documentation">'
for name,label in [('README','About'),('SPEC','Spec'),('ROADMAP','Roadmap'),('STATUS','Status')]:
    card+=f'<a href="https://github.com/euclidi/euclidi-games/blob/main/wild-rush/{name}.md">{label}</a>'
card+='</nav></article>'
pattern=r'<article\b[^>]*data-name="wild rush"[^>]*>[\s\S]*?</article>'
if re.search(pattern,text): text=re.sub(pattern,lambda _:card,text,count=1)
else:
    marker=re.search(r'<article\b[^>]*class="game"[^>]*>',text)
    assert marker, "Catalog markup changed"
    text=text[:marker.start()]+card+text[marker.start():]
manifest=root/"covers/manifest.json"
records=json.loads(manifest.read_text())
records["wild rush"]={"file":"covers/wild-rush-gameplay.webp","kind":"gameplay","route":route,"source":source,"selector":"body","viewport":original,"original_size":original,"sha256":hashlib.sha256(cover.read_bytes()).hexdigest(),"note":"Actual successful project Chromium test capture"}
index.write_text(text)
manifest.write_text(json.dumps(records,indent=2,sort_keys=True)+"\n")
readme=root/"README.md"
s=readme.read_text()
s=re.sub(r'(?m)^\| \[WILD RUSH\]\(wild-rush/README\.md\) \|[^\n]+', '| [WILD RUSH](wild-rush/README.md) | Browser-tested development 0.2 — [play](https://euclidi.github.io/euclidi-games/wild-rush/) | [Spec](wild-rush/SPEC.md) · [Roadmap](wild-rush/ROADMAP.md) · [Status](wild-rush/STATUS.md) |',s)
readme.write_text(s)
print("WILD RUSH catalog frame generated from",source)
