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
rm -f src/tiled/*.tmx src/tiled/*.tsx src/tiled/*.png
python3 "$HERE/generate-maps.py" src/tiled "$HERE/art/furniture-atlas.png" src/modules/main/light-geometry.json
# Adapt upstream regression to every actual project map; preserve root and subpath/theme assertions.
python3 - <<'PY'
from pathlib import Path
p=Path("test/production-preview.test.mjs")
s=p.read_text()
s=s.replace("await access(join(outDir, 'map', 'simplemap.tmx'))", "for (const map of ['intake','court','cell','block','mess','yard','laundry','commissary']) await access(join(outDir, 'map', map+'.tmx'))")
s=s.replace("const mapResponse = await fetch(new URL(`${variant.route}map/simplemap.tmx`, origin))", "for (const map of ['intake','court','cell','block','mess','yard','laundry','commissary']) { const mapResponse = await fetch(new URL(`${variant.route}map/${map}.tmx`, origin))").replace("assert.match(await mapResponse.text(), /<map\\b/)", "assert.match(await mapResponse.text(), /<map\\b/) }")
assert "simplemap.tmx" not in s
p.write_text(s)
PY
python3 - <<'PY'
from pathlib import Path
p=Path('index.html')
s=p.read_text().replace('<title>RPGJS Game</title>','<title>TIME SERVED</title>').replace('<div id="rpg"></div>','<div id="rpg"></div><a href="../" data-catalog-return aria-label="Back to game catalog" style="position:fixed;top:8px;right:8px;z-index:10000;background:#202020;color:#eee;padding:6px 10px;font:12px system-ui;text-decoration:none">Catalog</a>')
# Bundle local theme; avoid external font requests.
s='\n'.join(line for line in s.splitlines() if 'fonts.googleapis.com' not in line)
p.write_text(s)
PY
corepack pnpm@10.11.0 install --frozen-lockfile
corepack pnpm@10.11.0 run test:production
corepack pnpm@10.11.0 exec vite build --base=/euclidi-games/time-served/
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
assert all(u.startswith('/euclidi-games/time-served/') for u in p.urls), p.urls
print('Verified generated Pages asset paths:',p.urls)
PY
