"""Optimize inherited static assets without changing pixels or depending on the parent game."""
import sys
from pathlib import Path
import xml.etree.ElementTree as ET
from PIL import Image
from fontTools.ttLib import TTFont
root=Path(sys.argv[1])
if sys.argv[2]=="maps":
    for path in root.glob("*.png"):
        target=path.with_suffix(".webp")
        with Image.open(path) as src:
            im=src.convert("RGBA")
            im.save(target,"WEBP",lossless=True,quality=100,method=6,exact=True)
            with Image.open(target) as output:
                assert output.convert("RGBA").tobytes()==im.tobytes(),path
        assert target.stat().st_size<path.stat().st_size,path
        print(f"{path.name}: {path.stat().st_size} -> {target.stat().st_size} bytes, exact pixels")
        for ts in root.glob("*.tsx"):
            xml=ET.parse(ts)
            changed=False
            for node in xml.iter("image"):
                if node.get("source")==path.name:
                    node.set("source",target.name);changed=True
            if changed:xml.write(ts,encoding="UTF-8",xml_declaration=True)
        path.unlink()
elif sys.argv[2]=="fonts":
    for path in root.glob("assets/*.ttf"):
        target=path.with_suffix(".woff2")
        font=TTFont(path)
        font.flavor="woff2"
        font.save(target)
        assert target.stat().st_size<path.stat().st_size,path
        print(f"{path.name}: {path.stat().st_size} -> {target.stat().st_size} bytes")
        for css in root.glob("assets/*.css"):
            text=css.read_text()
            text=text.replace(path.name,target.name).replace('format("truetype")','format("woff2")').replace("format('truetype')","format('woff2')").replace("format(truetype)","format(woff2)")
            css.write_text(text)
        path.unlink()
else:raise SystemExit("maps or fonts required")
