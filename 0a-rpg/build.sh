#!/usr/bin/env bash
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="${1:?absolute staging directory required}"
[[ "$OUT" = /* && ! -e "$OUT" ]] || { echo 'Staging must be an absolute nonexistent directory'; exit 1; }
mkdir -p "$OUT"
git -C "$OUT" init -q
git -C "$OUT" remote add origin https://github.com/rpgjs/starter.git
git -C "$OUT" fetch --depth=1 origin 2f74f1f70c1f3ddbcefa95d4b123d3e877a0b07b
git -C "$OUT" checkout --detach FETCH_HEAD
cp -a "$HERE/overlay/." "$OUT/"
cd "$OUT"
python3 "$HERE/prepare-lpc.py" "$OUT/public/spritesheets/appearance"
# Keep only map dependencies used by the two game maps, and consolidate exact
# duplicate image bytes while preserving all TSX image-source semantics.
python3 - <<'PY'
from pathlib import Path
import hashlib, xml.etree.ElementTree as ET
root=Path('src/tiled')
maps=[root/'simplemap.tmx',root/'map.tmx']
keep=set(maps)
tilesets=set()
for mapfile in maps:
    for ts in ET.parse(mapfile).iter('tileset'):
        if ts.get('source'): tilesets.add(mapfile.parent/ts.get('source'))
keep.update(tilesets)
canonical={}
for ts in sorted(tilesets):
    tree=ET.parse(ts)
    changed=False
    for im in tree.iter('image'):
        if not im.get('source'): continue
        p=ts.parent/im.get('source')
        digest=hashlib.sha256(p.read_bytes()).hexdigest()
        if digest in canonical:
            other=canonical[digest]
            if p!=other:
                assert p.read_bytes()==other.read_bytes()
                im.set('source',other.name)
                changed=True
            keep.add(other)
        else:
            canonical[digest]=p
            keep.add(p)
    if changed: tree.write(ts,encoding='UTF-8',xml_declaration=True)
for f in root.iterdir():
    if f.is_file() and f.suffix in ('.tmx','.tsx','.png') and f not in keep:
        f.unlink()
print('Referenced Tiled files:',sorted(p.name for p in keep))
PY
python3 "$HERE/optimize-assets.py" src/tiled maps
python3 - <<'PY'
from pathlib import Path
p=Path('index.html')
s=p.read_text().replace('<title>RPGJS Game</title>','<title>0a-Rpg</title>').replace('<div id="rpg"></div>','<div id="rpg"></div><a href="../" data-catalog-return aria-label="Back to game catalog" style="position:fixed;top:8px;right:8px;z-index:10000;background:#202020;color:#eee;padding:6px 10px;font:12px system-ui;text-decoration:none">Catalog</a>')
# Bundle local theme; avoid external font requests.
s='\n'.join(line for line in s.splitlines() if 'fonts.googleapis.com' not in line)
p.write_text(s)
PY
corepack pnpm@10.11.0 install --frozen-lockfile
corepack pnpm@10.11.0 run test:production
corepack pnpm@10.11.0 exec vite build --base=/euclidi-games/0a-rpg/
python3 "$HERE/optimize-assets.py" dist fonts

python3 - <<'PY'
from pathlib import Path
from html.parser import HTMLParser
class Assets(HTMLParser):
    urls=[]
    def handle_starttag(self,tag,attrs):
        d=dict(attrs)
        if tag=='script' and d.get('src'): self.urls.append(d['src'])
        if tag=='link' and d.get('rel')=='stylesheet': self.urls.append(d.get('href',''))
p=Assets();p.feed(Path('dist/index.html').read_text())
assert any(u.endswith('.js') for u in p.urls), 'Missing bundled JavaScript'
assert all(u.startswith('/euclidi-games/0a-rpg/') for u in p.urls), p.urls
print('Verified generated Pages asset paths:',p.urls)
PY
