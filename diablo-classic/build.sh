#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
pin="$(cat upstream.lock)"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
git clone --no-checkout https://github.com/diasurgical/DevilutionX.git "$work/upstream"
git -C "$work/upstream" checkout --detach "$pin"
test "$(git -C "$work/upstream" rev-parse HEAD)" = "$pin"
git -C "$work/upstream" submodule update --init --recursive
cp engine-adapter.js "$work/upstream/Packaging/emscripten/emscripten_pre.js"
# Upstream CMake's web shell is copied to output; use our separately maintained shell.
emcmake cmake -S "$work/upstream" -B "$work/build" -G Ninja -DCMAKE_BUILD_TYPE=Release -DBUILD_TESTING=OFF -DNONET=ON -DBUILD_ASSETS_MPQ=OFF
cmake --build "$work/build" -j 2
mkdir -p "$work/out"
for f in devilutionx.js devilutionx.wasm devilutionx.data; do test -s "$work/build/$f"; cp "$work/build/$f" "$work/out/"; done
cp shell.html "$work/out/index.html"
cp bootstrap.mjs core.mjs coi-sw.js "$work/out/"
cp "$work/upstream/LICENSE.md" "$work/out/"
# Preserve all upstream top-level notices where present.
find "$work/upstream" -maxdepth 1 -type f \( -iname '*license*' -o -iname '*copying*' -o -iname '*notice*' -o -iname '*authors*' \) -exec cp {} "$work/out/" \;
# Include source/dependency license and notice files for the redistributed engine.
python3 - "$work/upstream" "$work/build" "$work/out" <<'PY'
import pathlib,shutil,sys
src,bld,out=map(pathlib.Path,sys.argv[1:])
dest=out/'NOTICES'
count=0
for root,label in ((src,'upstream'),(bld/'_deps','dependencies')):
    if not root.is_dir(): continue
    for p in root.rglob('*'):
        if not p.is_file() or p.is_symlink() or '.git' in p.parts: continue
        name=p.name.lower()
        if not name.startswith(('license','copying','copyright','notice','authors')): continue
        if p.stat().st_size>2_000_000 or p.suffix.lower() in ('.png','.jpg','.bin','.exe','.mpq','.sv'): continue
        target=dest/label/p.relative_to(root)
        target.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(p,target);count+=1
assert count>0,'No license/notice files found'
print('Preserved',count,'source/dependency notice files')
PY
printf 'Upstream %s\nModified browser integration; noncommercial only.\n' "$pin" > "$work/out/BUILD.txt"
test -z "$(find "$work/out" -iname '*.mpq' -o -iname '*.sv')"
python3 - "$work/out/devilutionx.js" <<'PY'
import pathlib,re,sys
s=pathlib.Path(sys.argv[1]).read_text()
paths=re.findall(r'filename:\s*"([^"]+)"\s*,\s*start:',s)
assert paths,'Packaged data manifest not found'
assert not any(p.lower().endswith(('.mpq','.sv','.hsv')) for p in paths), 'Original archive or save packaged'
print('Audited',len(paths),'preloaded data entries; no MPQ or character saves')
PY
rm -rf dist
mv "$work/out" dist
du -sh dist
