#!/usr/bin/env python3
"""Fetch only pinned, compatible LPC parts; normalize animation strips into one atlas per layer."""
import collections, concurrent.futures, csv, hashlib, io, json, re, sys, time, urllib.request
from pathlib import Path
from PIL import Image
PIN="5062450da9533a28e24c80fb5da959af3c225b82"
BASE=f"https://raw.githubusercontent.com/LiberatedPixelCup/Universal-LPC-Spritesheet-Character-Generator/{PIN}/"
OUT=Path(sys.argv[1]); OUT.mkdir(parents=True,exist_ok=True)
ANIMS=[("walk",9),("idle",2),("slash",6),("spellcast",7)]
parts={}
def part(id,path,material=None):
    parts[id]={"path":path,"material":material}
for b in ("male","female"):
    t="thin" if b=="female" else "male"
    part("body-"+b,f"body/bodies/{b}","skin")
    part("head-"+b,f"head/heads/human/{b}","skin")
    part("top-tee-"+b,f"torso/clothes/shortsleeve/tshirt/{b}","cloth")
    part("top-longsleeve-"+b,f"torso/clothes/longsleeve/longsleeve2/{b}","cloth")
    part("legs-pants-"+t,f"legs/pants/{t}","cloth")
    part("legs-formal-"+t,f"legs/formal/{t}","cloth")
    part("feet-shoes-"+t,f"feet/shoes/basic/{t}","cloth")
    part("feet-boots-"+t,f"feet/boots/basic/{t}","cloth")
    part("armor-"+b,f"torso/armour/leather/{b}")
part("head-goblin","head/heads/goblin/adult","skin")
part("ears","head/ears/elven/adult","skin")
for h in ("buzzcut","pixie","bob","long","afro"):part("hair-"+h,f"hair/{h}/adult","hair")
part("hair-ponytail-back","hair/ponytail/adult/bg","hair")
part("hair-ponytail-front","hair/ponytail/adult/fg","hair")
for e in ("brown","blue","green","gray"):part("eyes-"+e,"eyes/human/adult/default/{anim}/"+e+".png")
part("beard","beards/beard/basic","hair")
part("glasses","facial/glasses/round/adult")
part("hat","hat/cloth/bandana/adult","cloth")
part("cape-back","cape/solid/bg","cloth");part("cape-front","cape/solid/fg","cloth")
part("sword-back","weapon/sword/arming/{weapon}/bg.png")
part("sword-front","weapon/sword/arming/{weapon}/fg.png")
part("shield","shield/round")
def fetch(path):
    for i in range(4):
        try:
            with urllib.request.urlopen(BASE+path,timeout=30) as f:
                data=f.read()
            if not data:raise ValueError("empty")
            return data
        except Exception:
            if i==3:raise
            time.sleep(i+1)
palette_paths={
"skin":["body/body_ulpc.json","body/body_lpcr.json"],
"hair":["hair/hair_ulpc.json","hair/hair_lpcr.json"],
"cloth":["cloth/cloth_ulpc.json"]}
palettes={k:[json.loads(fetch("palette_definitions/"+p)) for p in paths] for k,paths in palette_paths.items()}
def rgb(h):return tuple(bytes.fromhex(h.lstrip("#")[:6]))
def normalize(im,n,path,cell=64):
    im=im.convert("RGBA");src=im.height//4
    assert src in (64,128) and im.height==src*4 and im.width%src==0 and src<=cell,(path,im.size,cell)
    assert im.width//src>=n,(path,im.size,n)
    if src==cell:return im.crop((0,0,n*cell,4*cell))
    result=Image.new("RGBA",(n*cell,4*cell));pad=(cell-src)//2
    for y in range(4):
        for x in range(n):
            result.paste(im.crop((x*src,y*src,(x+1)*src,(y+1)*src)),(x*cell+pad,y*cell+pad))
    return result
def load_part(item):
    id,rec=item;path=rec["path"];material=rec["material"]
    cell=128 if id.startswith("sword") else 64
    atlas=Image.new("RGBA",(9*cell,16*cell)); sources=[]; colors=collections.Counter()
    for row,(anim,n) in enumerate(ANIMS):
        # Shield has no dedicated idle/cast sheet; use its actual walk stand frame
        # for idle, and hide equipment without an authored casting animation.
        if (id.startswith("sword") or id=="shield") and anim=="spellcast":continue
        a="walk" if id=="shield" and anim=="idle" else anim
        if "{weapon}" in path:
            rel=path.format(weapon="attack_slash" if a=="slash" else "universal/"+a)
        elif "{anim}" in path:rel=path.format(anim=a)
        else:rel=path+"/"+a+".png"
        data=fetch("spritesheets/"+rel)
        raw=Image.open(io.BytesIO(data))
        im=normalize(raw,1 if id=="shield" and anim=="idle" else n,rel,cell)
        if id=="shield" and anim=="idle":
            tile=im;im=Image.new("RGBA",(128,256));im.paste(tile,(0,0));im.paste(tile,(64,0))
        atlas.paste(im,(0,row*4*cell))
        colors.update(p[:3] for p in im.getdata() if p[3]>0)
        sources.append({"file":rel,"sha256":hashlib.sha256(data).hexdigest()})
    assert colors,id
    result={"image":id+".png","cell":cell,"sources":sources}
    if material:
        candidates=[(sum(colors[rgb(c)] for c in set(ramp)),ramp) for p in palettes[material] for ramp in p.values() if isinstance(ramp,list) and all(isinstance(c,str) for c in ramp)]
        hits,source=max(candidates,key=lambda x:x[0])
        # Nonstandard source art (e.g. formal trousers) can have its own exact ramp.
        # Preserve rare trim and accents; adapt the dominant opaque colors by luminance.
        if hits < sum(colors.values()) * .5:
            dominant=[c for c,_ in colors.most_common(6)]
            dominant.sort(key=lambda c: .2126*c[0]+.7152*c[1]+.0722*c[2])
            source=["#%02x%02x%02x"%c for c in dominant]
            hits=sum(colors[c] for c in dominant)
            print(id,"custom source ramp",source,"coverage",round(hits/sum(colors.values()),3),flush=True)
        # Canonical targets all use the ULPC six-color ramps; LPC revised source
        # ramps are selected by exact pixel-match coverage rather than guessing.
        target=palettes[material][0]
        result["palette"]={"source":source,"targets":{k:[v[round(i*(len(v)-1)/max(1,len(source)-1))] for i in range(len(source))] for k,v in target.items() if isinstance(v,list) and v},"matchedPixels":hits,"opaquePixels":sum(colors.values())}
    atlas.save(OUT/(id+".png"),optimize=True)
    print(id,len(sources),"animation strips",flush=True)
    return id,result
# Human-only prison creator: do not fetch or distribute unused fantasy layers.
parts={k:v for k,v in parts.items() if not (k.startswith(("sword","cape","armor")) or k in ("shield","head-goblin","ears"))}
manifest={}; failures=[]
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
    jobs={pool.submit(load_part,item):item[0] for item in parts.items()}
    for future in concurrent.futures.as_completed(jobs):
        try:
            id,record=future.result();manifest[id]=record
        except Exception as e:
            failures.append((jobs[future],repr(e))); print("ASSET FAILURE",jobs[future],repr(e),flush=True)
if failures:raise RuntimeError(failures)
manifest=dict(sorted(manifest.items()))
# Include only relevant attribution rows, with a link to the original full CSV.
credits=fetch("CREDITS.csv").decode("utf-8-sig")
rows=list(csv.reader(io.StringIO(credits)))
paths={s["file"] for part in manifest.values() for s in part["sources"]}
def relevant(row):
    for cell in row:
        value=cell.strip().replace("\\","/").removeprefix("spritesheets/").rstrip("/")
        if "/" in value and not value.startswith("http") and any(p==value or p.startswith(value+"/") for p in paths):return True
    return False
selected=[r for r in rows[1:] if relevant(r)]
# If upstream changes its credits format, keep the full authoritative file.
if not selected: selected=rows[1:]
with (OUT/"CREDITS.csv").open("w",encoding="utf-8",newline="") as f:csv.writer(f).writerows([rows[0],*selected])
(OUT/"CREDITS.txt").write_text("Artwork: Liberated Pixel Cup contributors. Original source and individual art licenses: "+BASE+"CREDITS.csv\nPinned revision: "+PIN+"\nModified assets: normalized atlas layouts and palette-recolored composites, shared under CC-BY-SA 4.0 where applicable. See CREDITS.csv for authors and source URLs.\n")
(OUT/"manifest.json").write_text(json.dumps({"version":1,"source":PIN,"parts":manifest},separators=(",",":")))
print("Prepared",len(manifest),"layer atlases;",len(selected),"attribution records")
