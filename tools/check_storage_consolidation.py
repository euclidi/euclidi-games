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
