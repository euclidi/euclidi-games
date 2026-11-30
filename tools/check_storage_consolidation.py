#!/usr/bin/env python3
"""Regression checks for shared Quaternius textures and migrated routes."""
import hashlib, json
from pathlib import Path
from urllib.parse import unquote
root=Path("assets/resource-library/foundations-3d/quaternius/base-characters-standard")
record=json.loads((root/"source-record.json").read_text())
for x in record["storage_consolidation"]["removed_paths"]:
    assert not (root/x["previous"]).exists(), x
    assert (root/x["canonical"]).is_file(), x
models=list(root.rglob("*.gltf"))
assert len(models)==10, len(models)
count=0
for p in models:
    model=json.loads(p.read_text())
    for ref in model.get("images",[])+model.get("buffers",[]):
        q=(p.parent/unquote(ref["uri"])).resolve()
        assert q.is_file(), (p,q)
        assert q.is_relative_to(root.resolve()), q
        count+=1
    entry=next(x for x in record["included_files"] if x["path"]==p.relative_to(root).as_posix())
    assert entry["sha256"]==hashlib.sha256(p.read_bytes()).hexdigest(), p
    assert entry["bytes"]==p.stat().st_size, p
assert "url=../udder-descent/" in Path("earthbound/index.html").read_text()
assert Path("udder-descent/index.html").is_file()
assert not Path("earthbound/assets").exists()
assert not Path("earthbound/game.js").exists()
print(f"PASS: {len(models)} models, {count} image/buffer references, texture aliases, glTF checksums and migrated redirect")

for route in ["v4.html","v5.html","v6.html"]:
    assert "url=v7.html" in (Path("electrocute-stuff")/route).read_text()
assert Path("electrocute-stuff/v7.html").is_file()
assert Path("electrocute-stuff/index.html").is_file()
for p in ["draculas-crypt/index.html","guacamole/game.mjs","guacamole/vendor/GLTFLoader.js","guacamole/vendor/BufferGeometryUtils.js"]:
    assert "shared/vendor/three-r160/three.module.min.js" in Path(p).read_text()
shared=Path("shared/vendor/three-r160/three.module.min.js")
assert shared.stat().st_size==670681
assert hashlib.sha1(b"blob "+str(shared.stat().st_size).encode()+b"\0"+shared.read_bytes()).hexdigest()=="9807b610d02fd0a1833fa7ceae44239652c78f3c"
assert not Path("draculas-crypt/vendor/three.module.min.js").exists()
assert not Path("guacamole/vendor/three.module.min.js").exists()
assert Path("shared/vendor/three-r160/LICENSE.txt").is_file()
print("PASS: three intermediate preview redirects and shared pinned Three.js runtime")
