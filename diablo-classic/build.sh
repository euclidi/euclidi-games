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
printf 'Upstream %s\nModified browser integration; noncommercial only.\n' "$pin" > "$work/out/BUILD.txt"
test -z "$(find "$work/out" -iname '*.mpq' -o -iname '*.sv')"
rm -rf dist
mv "$work/out" dist
du -sh dist
